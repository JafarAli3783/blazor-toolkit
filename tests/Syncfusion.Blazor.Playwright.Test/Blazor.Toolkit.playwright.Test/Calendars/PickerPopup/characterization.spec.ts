import { test, expect, devices } from '@playwright/test';

// Characterization of picker popup surfaces on the untouched code (FEAT-0004 task 3).
// These describe current behavior and must keep passing after the SfPopup integration.
// Popups are located by the picker's own id (`<id>_popup`) so the assertions do not depend on match order.

const iPhone = devices['iPhone 13'];

test.describe('Picker popup characterization - desktop', () => {
  test('DatePicker calendar is a dialog without aria-modal', async ({ page }) => {
    await page.goto('http://localhost:5000/datepicker-test');
    await page.waitForLoadState('networkidle');
    await page.locator('#wrapper-dp-basic .e-timeline-today').click();
    const dialog = page.locator('#dp-basic_popup');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('role', 'dialog');
    await expect(dialog).not.toHaveAttribute('aria-modal', 'true');
  });

  test('TimePicker list is a dialog without aria-modal', async ({ page }) => {
    await page.goto('http://localhost:5000/timepicker-test');
    await page.waitForLoadState('networkidle');
    await page.locator('#wrapper-tp-basic .e-clock').click();
    const dialog = page.locator('#tp-basic_popup');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('role', 'dialog');
    await expect(dialog).not.toHaveAttribute('aria-modal', 'true');
  });
});

test.describe('Picker popup characterization - device', () => {
  test.use({
    viewport: iPhone.viewport,
    userAgent: iPhone.userAgent,
    isMobile: iPhone.isMobile,
    hasTouch: iPhone.hasTouch,
    deviceScaleFactor: iPhone.deviceScaleFactor,
  });

  test('DatePicker device calendar is a modal dialog', async ({ page }) => {
    await page.goto('http://localhost:5000/datepicker-test');
    await page.waitForLoadState('networkidle');
    await page.locator('#wrapper-dp-basic .e-timeline-today').click();
    const dialog = page.locator('#dp-basic_popup');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
  });

  test('DatePicker device calendar locks body scroll while open and restores the prior overflow on close', async ({ page }) => {
    await page.goto('http://localhost:5000/datepicker-test');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => { document.body.style.overflow = 'scroll'; });
    await page.locator('#wrapper-dp-basic .e-timeline-today').click();
    await expect(page.locator('#dp-basic_popup')).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('hidden');
    await page.locator('#dp-basic_popup .e-calendar .e-cell:not(.e-other-month)').first().click();
    await expect(page.locator('#dp-basic_popup')).toBeHidden();
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe('scroll');
  });

  test('TimePicker device list is a modal dialog', async ({ page }) => {
    await page.goto('http://localhost:5000/timepicker-test');
    await page.waitForLoadState('networkidle');
    await page.locator('#wrapper-tp-basic .e-clock').click();
    const dialog = page.locator('#tp-basic_popup');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
  });
});
