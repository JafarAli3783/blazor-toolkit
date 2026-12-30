import { test, expect } from '@playwright/test';

test.describe('SfCalendar - Keyboard Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5000/calendar-test');
    await page.waitForLoadState('networkidle');
    await page.locator('#calendar-test').waitFor({ state: 'visible', timeout: 5000 });
  });

  test('arrow keys move focus and Enter selects', async ({ page }) => {
    const calendar = page.locator('#calendar-test');
    const currentMonthCells = calendar.locator('td.e-cell:not(.e-other-month)');
    await currentMonthCells.first().waitFor({ state: 'visible', timeout: 10_000 });
    const initialCell = currentMonthCells.first();
    const initialId = await initialCell.getAttribute('id');
    await initialCell.click();
    await expect(initialCell).toBeVisible();

    const table = calendar.locator('table').first();
    await table.focus().catch(() => {}); // focus may already be on a cell
    await page.keyboard.press('ArrowRight');

    await expect
      .poll(async () => {
        const focused = calendar.locator('td.e-focused-date').first();
        if (!(await focused.count())) return null;
        return focused.getAttribute('id');
      }, { timeout: 8_000, intervals: [100, 200, 400] })
      .not.toBe(initialId);

    const focused = calendar.locator('td.e-focused-date').first();
    await expect(focused).toBeVisible();

    const focusedIdBeforeEnter = await focused.getAttribute('id');
    expect(focusedIdBeforeEnter).toBeTruthy();

    await page.waitForTimeout(50);
    await page.keyboard.press('Enter');

    await expect
      .poll(
        async () => {
          if (!focusedIdBeforeEnter) return false;
          const cell = page.locator(`#calendar-test td[id="${focusedIdBeforeEnter}"]`);
          if (!(await cell.count())) return false;

          const cls = (await cell.getAttribute('class')) ?? '';
          const aria = await cell.getAttribute('aria-selected');
          return /e-selected/.test(cls) || aria === 'true';
        },
        { timeout: 15_000, intervals: [100, 250, 500, 1000] }
      )
      .toBe(true);

    const finalCell = page.locator(`#calendar-test td[id="${focusedIdBeforeEnter}"]`);
    await expect(finalCell).toHaveAttribute('aria-selected', 'true', { timeout: 5_000 });
  });
});
