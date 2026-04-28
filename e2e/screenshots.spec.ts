import { test } from '@playwright/test';
import path from 'path';

const OUT = path.resolve('e2e/shots');

test('capture welcome screen', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(600); // let particles settle
  await page.screenshot({ path: `${OUT}/01-welcome.png`, fullPage: false });
});

test('capture playing state', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /start/i }).click();
  await page.getByRole('grid').waitFor();
  await page.waitForTimeout(400);
  // Select a cell to show the highlight
  await page.locator('[data-row="0"][data-col="0"]').click();
  await page.screenshot({ path: `${OUT}/02-playing.png`, fullPage: false });
});

test('capture notes mode', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /start/i }).click();
  await page.getByRole('grid').waitFor();
  // Toggle notes on, click an empty cell, add a couple candidates
  await page.getByRole('button', { name: /notes/i }).click();
  const cells = page.getByRole('gridcell');
  const count = await cells.count();
  for (let i = 0; i < count; i++) {
    const lbl = (await cells.nth(i).getAttribute('aria-label')) ?? '';
    if (lbl.includes('empty')) {
      await cells.nth(i).click();
      await page.keyboard.press('1');
      await page.keyboard.press('3');
      await page.keyboard.press('5');
      break;
    }
  }
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${OUT}/03-notes-mode.png`, fullPage: false });
});

test('capture win screen', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /start/i }).click();
  await page.getByRole('grid').waitFor();
  const cells = page.getByRole('gridcell');
  const hintBtn = page.getByRole('button', { name: /hint/i });
  // Use hints to solve the whole puzzle
  for (let attempt = 0; attempt < 36; attempt++) {
    let found = false;
    const n = await cells.count();
    for (let i = 0; i < n; i++) {
      const lbl = (await cells.nth(i).getAttribute('aria-label')) ?? '';
      if (lbl.includes('empty')) {
        await cells.nth(i).click();
        await hintBtn.click();
        found = true;
        break;
      }
    }
    if (!found) break;
  }
  await page.getByRole('dialog').waitFor({ timeout: 5000 });
  await page.waitForTimeout(600); // let confetti spawn
  await page.screenshot({ path: `${OUT}/04-win.png`, fullPage: false });
});
