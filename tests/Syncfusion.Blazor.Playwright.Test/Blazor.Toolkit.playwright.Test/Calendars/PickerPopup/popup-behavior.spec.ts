import { test, expect, Page } from '@playwright/test';

// FEAT-0004 task 4a: outside-click, clicks within the input and popup, day selection and Today.
// These run on the desktop viewport (default) and describe the picker's own policy, which must
// not change when the popup surface moves to SfPopup.

async function openFixed(page: Page) {
  await page.goto('http://localhost:5000/picker-popup-behavior');
  await page.waitForLoadState('networkidle');
  await page.locator('#wrapper-bh-fixed .e-timeline-today').click();
  await expect(page.locator('#bh-fixed')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#bh-fixed_popup')).toBeVisible();
}

test.describe('DatePicker popup behavior (FEAT-0004 task 4a)', () => {
  test('a click outside the input and popup closes the open calendar', async ({ page }) => {
    await openFixed(page);
    await page.locator('#outside-target').click();
    await expect(page.locator('#bh-fixed')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#bh-fixed_popup')).toBeHidden();
  });

  test('a click on the input keeps the calendar open', async ({ page }) => {
    await openFixed(page);
    await page.locator('#bh-fixed').click();
    await expect(page.locator('#bh-fixed')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#bh-fixed_popup')).toBeVisible();
  });

  test('a click inside the popup, outside any day, keeps the calendar open', async ({ page }) => {
    await openFixed(page);
    await page.locator('#bh-fixed_popup .e-calendar').click({ position: { x: 2, y: 2 } });
    await expect(page.locator('#bh-fixed')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#bh-fixed_popup')).toBeVisible();
  });

  test('choosing a day that is not selected sets the value', async ({ page }) => {
    await openFixed(page);
    const day = page.locator('#bh-fixed_popup .e-calendar .e-cell:not(.e-other-month):not(.e-selected):not(.e-disabled)').first();
    await day.click();
    await expect(page.locator('#bh-fixed')).not.toHaveValue('05/15/2024');
    await expect(page.locator('#bh-fixed')).toHaveValue(/^\d{2}\/\d{2}\/2024$/);
  });

  test('choosing the already selected day closes the calendar and keeps the value (untouched behavior)', async ({ page }) => {
    // Characterization: documentHandler returns 'selectedDay' for this span and HEAD hides the popup. HEAD's
    // outcome is racy (measured 5 of 10 runs open, 5 closed), so the test asserts the deterministic source
    // behaviour: closed, with the value unchanged.
    await openFixed(page);
    await page.locator('#bh-fixed_popup .e-calendar .e-cell.e-selected .e-day').first().click();
    await expect(page.locator('#bh-fixed')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#bh-fixed')).toHaveValue('05/15/2024');
  });

  test('the Today button sets the value to today and closes the calendar (untouched behavior)', async ({ page }) => {
    // Characterization: choosing a date changes the value, and the value change closes the open calendar in the
    // untouched picker (HEAD measured 7 of 10 runs open and 3 closed, so the outcome was racy; the current source
    // closes deterministically, as HEAD's value-change path does).
    await page.goto('http://localhost:5000/picker-popup-behavior');
    await page.waitForLoadState('networkidle');
    await page.locator('#wrapper-bh-today .e-timeline-today').click();
    await expect(page.locator('#bh-today')).toHaveAttribute('aria-expanded', 'true');
    const today = page.locator('#bh-today_popup .e-footer-container .e-today');
    await expect(today).toBeVisible();
    await today.click();
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    await expect(page.locator('#bh-today')).toHaveValue(`${mm}/${dd}/${now.getFullYear()}`);
    await expect(page.locator('#bh-today')).toHaveAttribute('aria-expanded', 'false');
  });
});
