import { test, expect, Page } from '@playwright/test';

// FEAT-0004 task 4b: Tab handling while the DatePicker calendar is open.
// Forward Tab from the input moves focus to the calendar title; Shift+Tab and Tab with the calendar
// closed are left to the browser. These describe the existing behavior and must not change.

async function openFixed(page: Page) {
  await page.goto('http://localhost:5000/picker-popup-behavior');
  await page.waitForLoadState('networkidle');
  await page.locator('#wrapper-bh-fixed .e-timeline-today').click();
  await expect(page.locator('#bh-fixed')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#bh-fixed_popup')).toBeVisible();
}

test.describe('DatePicker Tab handling while open (FEAT-0004 task 4b)', () => {
  test('forward Tab from the input moves focus to the calendar title', async ({ page }) => {
    await openFixed(page);
    await page.locator('#bh-fixed').focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('#bh-fixed_popup .e-title').first()).toBeFocused();
    await expect(page.locator('#bh-fixed')).toHaveAttribute('aria-expanded', 'true');
  });

  test('Shift+Tab from the input is not intercepted and leaves the input for the previous control', async ({ page }) => {
    await openFixed(page);
    await page.locator('#bh-fixed').focus();
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('#bh-fixed_popup .e-title').first()).not.toBeFocused();
    await expect(page.locator('#bh-fixed')).not.toBeFocused();
  });

  test('Tab from the input with the calendar closed is not intercepted', async ({ page }) => {
    await page.goto('http://localhost:5000/picker-popup-behavior');
    await page.waitForLoadState('networkidle');
    await page.locator('#bh-fixed').focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('#bh-fixed_popup')).toHaveCount(0);
    expect(await page.evaluate(() => document.activeElement?.classList.contains('e-title') ?? false)).toBe(false);
    await expect(page.locator('#bh-fixed')).toHaveAttribute('aria-expanded', 'false');
  });

  test('after the calendar closes, Tab from the input is no longer intercepted', async ({ page }) => {
    await openFixed(page);
    await page.locator('#outside-target').click();
    await expect(page.locator('#bh-fixed')).toHaveAttribute('aria-expanded', 'false');
    await page.locator('#bh-fixed').focus();
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement?.classList.contains('e-title') ?? false)).toBe(false);
    await expect(page.locator('#bh-fixed')).not.toBeFocused();
  });
});
