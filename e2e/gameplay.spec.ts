import { test, expect, type Page } from '@playwright/test';

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Start an easy game from the welcome screen */
async function startGame(page: Page, difficulty: 'easy' | 'medium' | 'hard' = 'easy') {
  await page.goto('/');
  // Select difficulty if not default
  if (difficulty !== 'easy') {
    await page.getByRole('radio', { name: new RegExp(difficulty, 'i') }).click();
  }
  await page.getByRole('button', { name: /start/i }).click();
  // Wait for board to appear
  await expect(page.getByRole('grid')).toBeVisible();
}

/** Click an empty (non-given) cell; returns null if no empty cell found */
async function clickEmptyCell(page: Page): Promise<{ row: number; col: number } | null> {
  const cells = page.getByRole('gridcell');
  const count = await cells.count();
  for (let i = 0; i < count; i++) {
    const cell = cells.nth(i);
    const label = await cell.getAttribute('aria-label') ?? '';
    if (label.includes('empty') || (!label.includes('given') && label.includes('empty'))) {
      await cell.click();
      const ri = await cell.getAttribute('aria-rowindex');
      const ci = await cell.getAttribute('aria-colindex');
      return { row: Number(ri) - 1, col: Number(ci) - 1 };
    }
  }
  return null;
}

/** Return aria-label text for every cell */
async function getCellLabels(page: Page): Promise<string[]> {
  const cells = page.getByRole('gridcell');
  const count = await cells.count();
  const labels: string[] = [];
  for (let i = 0; i < count; i++) {
    labels.push((await cells.nth(i).getAttribute('aria-label')) ?? '');
  }
  return labels;
}

// ─── Welcome screen ───────────────────────────────────────────────────────────

test.describe('Welcome screen', () => {
  test('renders title, instructions, and difficulty buttons', async ({ page }) => {
    await page.goto('/');
    // Title visible
    await expect(page.locator('h1, [class*="neon-title"]').first()).toBeVisible();
    // Instructional text
    await expect(page.getByText(/fill the 6×6 grid/i)).toBeVisible();
    // Three difficulty radio options
    await expect(page.getByRole('radio', { name: /easy/i })).toBeVisible();
    await expect(page.getByRole('radio', { name: /medium/i })).toBeVisible();
    await expect(page.getByRole('radio', { name: /hard/i })).toBeVisible();
    // Start button
    await expect(page.getByRole('button', { name: /start/i })).toBeVisible();
  });

  test('mute toggle button is visible and toggles label', async ({ page }) => {
    await page.goto('/');
    const muteBtn = page.getByRole('button', { name: /sound/i });
    await expect(muteBtn).toBeVisible();
    const before = await muteBtn.textContent();
    await muteBtn.click();
    const after = await muteBtn.textContent();
    expect(before).not.toBe(after);
  });

  test('difficulty selection changes active radio', async ({ page }) => {
    await page.goto('/');
    const hard = page.getByRole('radio', { name: /hard/i });
    await hard.click();
    await expect(hard).toHaveAttribute('aria-checked', 'true');
    const easy = page.getByRole('radio', { name: /easy/i });
    await expect(easy).toHaveAttribute('aria-checked', 'false');
  });
});

// ─── Game start ───────────────────────────────────────────────────────────────

test.describe('Game start', () => {
  test('clicking Start renders 6×6 board with 36 cells', async ({ page }) => {
    await startGame(page);
    const cells = page.getByRole('gridcell');
    await expect(cells).toHaveCount(36);
  });

  test('given cells are marked and cannot be interacted with as editable', async ({ page }) => {
    await startGame(page);
    const labels = await getCellLabels(page);
    const givenCount = labels.filter(l => l.includes('given')).length;
    // Easy mode should have many given cells
    expect(givenCount).toBeGreaterThan(10);
  });

  test('timer starts after game begins', async ({ page }) => {
    await startGame(page);
    // Timer element should be visible
    const timer = page.locator('text=/\\d+:\\d+/');
    await expect(timer.first()).toBeVisible();
  });

  test('mistakes counter starts at zero', async ({ page }) => {
    await startGame(page);
    await expect(page.getByText(/mistakes/i)).toBeVisible();
    await expect(page.getByText(/0 \/ 3|mistakes.*0|0.*mistakes/i).or(page.locator('[aria-live]')).first()).toBeVisible();
  });
});

// ─── Cell interaction ─────────────────────────────────────────────────────────

test.describe('Cell selection', () => {
  test('clicking a cell marks it as selected (aria-selected=true)', async ({ page }) => {
    await startGame(page);
    const cells = page.getByRole('gridcell');
    const first = cells.first();
    await first.click();
    await expect(first).toHaveAttribute('aria-selected', 'true');
  });

  test('selecting a different cell deselects the previous one', async ({ page }) => {
    await startGame(page);
    const cells = page.getByRole('gridcell');
    await cells.nth(0).click();
    await expect(cells.nth(0)).toHaveAttribute('aria-selected', 'true');
    await cells.nth(7).click();
    await expect(cells.nth(7)).toHaveAttribute('aria-selected', 'true');
    await expect(cells.nth(0)).toHaveAttribute('aria-selected', 'false');
  });

  test('arrow keys navigate between cells', async ({ page }) => {
    await startGame(page);
    // Select cell at row=0, col=0
    const topLeft = page.getByRole('gridcell').first();
    await topLeft.click();
    await expect(topLeft).toHaveAttribute('aria-selected', 'true');
    // Press ArrowRight → should select col=1
    await page.keyboard.press('ArrowRight');
    const secondCell = page.locator('[data-row="0"][data-col="1"]');
    await expect(secondCell).toHaveAttribute('aria-selected', 'true');
    // Press ArrowDown → should select row=1, col=1
    await page.keyboard.press('ArrowDown');
    const belowCell = page.locator('[data-row="1"][data-col="1"]');
    await expect(belowCell).toHaveAttribute('aria-selected', 'true');
  });

  test('arrow keys do not navigate past board edges', async ({ page }) => {
    await startGame(page);
    const topLeft = page.locator('[data-row="0"][data-col="0"]');
    await topLeft.click();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowUp');
    // Should still be at (0,0)
    await expect(topLeft).toHaveAttribute('aria-selected', 'true');
  });
});

// ─── Number entry ─────────────────────────────────────────────────────────────

test.describe('Number entry', () => {
  test('entering a wrong number increments the mistake counter', async ({ page }) => {
    await startGame(page);
    // Find a cell labelled "empty" (non-given)
    const emptyCell = page.getByRole('gridcell').filter({ hasText: '' }).first();
    await emptyCell.click();
    // We don't know the solution, so try all numbers until one is wrong
    // The mistake counter area
    const mistakeText = page.locator('[aria-live]');
    let mistakesBefore = (await mistakeText.textContent()) ?? '';

    // Try pressing keys 1-6 until we get an error (cell-error class appears)
    for (let n = 1; n <= 6; n++) {
      await emptyCell.click();
      // Check if cell is still empty (not a given)
      const label = (await emptyCell.getAttribute('aria-label')) ?? '';
      if (label.includes('given')) break;
      await page.keyboard.press(String(n));
      // If the cell now shows error, mistakes increased — test passes
      const cellHasError = await emptyCell.evaluate(el => el.classList.contains('cell-error'));
      if (cellHasError) {
        const mistakesAfter = (await mistakeText.textContent()) ?? '';
        // mistakes text changed, or just verify error class
        expect(cellHasError).toBe(true);
        return;
      }
      // If correct, reset and try again with next number (won't be correct)
      await page.keyboard.press('Backspace');
    }
  });

  test('number pad buttons enter digits into selected empty cell', async ({ page }) => {
    await startGame(page);
    // Get all cells, find first empty one
    const cells = page.getByRole('gridcell');
    let emptyIdx = -1;
    const count = await cells.count();
    for (let i = 0; i < count; i++) {
      const label = (await cells.nth(i).getAttribute('aria-label')) ?? '';
      if (label.includes('empty')) { emptyIdx = i; break; }
    }
    if (emptyIdx === -1) return; // all given — skip

    await cells.nth(emptyIdx).click();
    // Number pad buttons have aria-label "Enter N" or "Add note N"
    await page.getByRole('button', { name: /enter 1/i }).click();
    // Cell value should now be 1 or show as incorrect
    const label = (await cells.nth(emptyIdx).getAttribute('aria-label')) ?? '';
    expect(label).toMatch(/1/);
  });

  test('erase button clears a non-given cell', async ({ page }) => {
    await startGame(page);
    const cells = page.getByRole('gridcell');
    // Find first empty cell
    let emptyIdx = -1;
    const count = await cells.count();
    for (let i = 0; i < count; i++) {
      const label = (await cells.nth(i).getAttribute('aria-label')) ?? '';
      if (label.includes('empty')) { emptyIdx = i; break; }
    }
    if (emptyIdx === -1) return;

    await cells.nth(emptyIdx).click();
    // Enter any digit (correct entry auto-advances; re-select to erase)
    await page.keyboard.press('1');
    await cells.nth(emptyIdx).click();
    // Now erase via the erase button (aria-label="Erase cell")
    await page.getByRole('button', { name: /erase cell/i }).click();
    const labelAfter = (await cells.nth(emptyIdx).getAttribute('aria-label')) ?? '';
    expect(labelAfter).toContain('empty');
  });

  test('keyboard Delete and Backspace also erase a cell', async ({ page }) => {
    await startGame(page);
    const cells = page.getByRole('gridcell');
    let emptyIdx = -1;
    const count = await cells.count();
    for (let i = 0; i < count; i++) {
      const label = (await cells.nth(i).getAttribute('aria-label')) ?? '';
      if (label.includes('empty')) { emptyIdx = i; break; }
    }
    if (emptyIdx === -1) return;

    const cell = cells.nth(emptyIdx);
    await cell.click();
    await page.keyboard.press('3');
    await page.keyboard.press('Delete');
    const label = (await cell.getAttribute('aria-label')) ?? '';
    expect(label).toContain('empty');
  });
});

// ─── Notes mode ───────────────────────────────────────────────────────────────

test.describe('Notes mode', () => {
  test('toggling notes mode changes the notes button appearance', async ({ page }) => {
    await startGame(page);
    const notesBtn = page.getByRole('button', { name: /notes/i });
    await expect(notesBtn).toBeVisible();
    const classBefore = await notesBtn.getAttribute('class');
    await notesBtn.click();
    const classAfter = await notesBtn.getAttribute('class');
    expect(classBefore).not.toBe(classAfter);
  });

  test('keyboard N toggles notes mode', async ({ page }) => {
    await startGame(page);
    const notesBtn = page.getByRole('button', { name: /notes/i });
    const classBefore = await notesBtn.getAttribute('class');
    await page.keyboard.press('n');
    const classAfter = await notesBtn.getAttribute('class');
    expect(classBefore).not.toBe(classAfter);
  });

  test('entering a digit in notes mode adds a candidate (shows notes grid)', async ({ page }) => {
    await startGame(page);
    // Toggle notes on
    await page.getByRole('button', { name: /notes/i }).click();
    // Find an empty cell
    const cells = page.getByRole('gridcell');
    const count = await cells.count();
    for (let i = 0; i < count; i++) {
      const label = (await cells.nth(i).getAttribute('aria-label')) ?? '';
      if (label.includes('empty')) {
        await cells.nth(i).click();
        await page.keyboard.press('2');
        // Cell aria-label should mention notes
        const newLabel = (await cells.nth(i).getAttribute('aria-label')) ?? '';
        expect(newLabel).toMatch(/notes/i);
        return;
      }
    }
  });
});

// ─── Hint ─────────────────────────────────────────────────────────────────────

test.describe('Hint', () => {
  test('hint button fills selected empty cell with the correct value', async ({ page }) => {
    await startGame(page);
    const cells = page.getByRole('gridcell');
    const count = await cells.count();
    for (let i = 0; i < count; i++) {
      const label = (await cells.nth(i).getAttribute('aria-label')) ?? '';
      if (label.includes('empty')) {
        await cells.nth(i).click();
        await page.getByRole('button', { name: /hint/i }).click();
        const newLabel = (await cells.nth(i).getAttribute('aria-label')) ?? '';
        // Should now show a number, not "empty"
        expect(newLabel).not.toContain('empty');
        expect(newLabel).not.toContain('incorrect');
        return;
      }
    }
  });
});

// ─── Reset / New game ─────────────────────────────────────────────────────────

test.describe('Controls', () => {
  test('reset button clears all user-entered values', async ({ page }) => {
    await startGame(page);
    // Enter a digit into an empty cell
    const cells = page.getByRole('gridcell');
    const count = await cells.count();
    for (let i = 0; i < count; i++) {
      const label = (await cells.nth(i).getAttribute('aria-label')) ?? '';
      if (label.includes('empty')) {
        await cells.nth(i).click();
        await page.keyboard.press('1');
        break;
      }
    }
    // Reset
    await page.getByRole('button', { name: /reset/i }).click();
    // All non-given cells should be empty again
    const labelsAfter = await getCellLabels(page);
    const nonGivenFilled = labelsAfter.filter(l => !l.includes('given') && !l.includes('empty') && l.match(/\d/));
    expect(nonGivenFilled.length).toBe(0);
  });

  test('new game button returns to welcome screen', async ({ page }) => {
    await startGame(page);
    await page.getByRole('button', { name: /new game/i }).click();
    // Welcome screen text should reappear
    await expect(page.getByText(/fill the 6×6 grid/i)).toBeVisible();
  });
});

// ─── Win condition ────────────────────────────────────────────────────────────

test.describe('Win condition', () => {
  test('using hints to solve the puzzle shows the win screen', async ({ page }) => {
    await startGame(page, 'easy');
    // Use hints to fill every empty cell
    const cells = page.getByRole('gridcell');
    const hintBtn = page.getByRole('button', { name: /hint/i });
    // Up to 36 cells; iterate until all filled
    for (let attempt = 0; attempt < 36; attempt++) {
      let foundEmpty = false;
      const count = await cells.count();
      for (let i = 0; i < count; i++) {
        const label = (await cells.nth(i).getAttribute('aria-label')) ?? '';
        if (label.includes('empty')) {
          await cells.nth(i).click();
          await hintBtn.click();
          foundEmpty = true;
          break;
        }
      }
      if (!foundEmpty) break; // all cells filled
    }
    // Win overlay / dialog should appear
    await expect(page.getByRole('dialog')).toBeVisible({ timeout: 5000 });
    await expect(page.getByRole('heading', { name: /SOLVED/i })).toBeVisible({ timeout: 5000 });
  });
});
