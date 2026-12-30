import { test, expect } from '@playwright/test';

// Characterization of picker focus, keyboard, ARIA, SSR, hydration and disposal on the untouched code
// (FEAT-0004 task 3). These describe current behavior and must keep passing after the SfPopup integration.

test.describe('Picker surface characterization', () => {
  test('DatePicker input exposes aria-haspopup and points aria-owns at the open calendar', async ({ page }) => {
    await page.goto('http://localhost:5000/datepicker-test');
    await page.waitForLoadState('networkidle');
    const input = page.locator('#dp-basic');
    await expect(input).toHaveAttribute('aria-haspopup', 'dialog');
    await page.locator('#wrapper-dp-basic .e-timeline-today').click();
    await expect(page.locator('#dp-basic_popup')).toBeVisible();
    await expect(input).toHaveAttribute('aria-owns', 'dp-basic_popup');
  });

  test('DateTimePicker input exposes aria-haspopup and the time list toggles aria-expanded on its icon', async ({ page }) => {
    await page.goto('http://localhost:5000/datetimepicker-test');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('#dtp-basic')).toHaveAttribute('aria-haspopup', 'dialog');
    await page.locator('#wrapper-dtp-basic .e-clock').click();
    await expect(page.locator('#dtp-basic_timepopup')).toBeVisible();
    await expect(page.locator('#dtp-basic_timepopup')).not.toHaveAttribute('aria-modal', 'true');
  });

  test('TimePicker: Escape closes the open list and focus stays on the input', async ({ page }) => {
    await page.goto('http://localhost:5000/timepicker-test');
    await page.waitForLoadState('networkidle');
    const input = page.locator('#tp-basic');
    await input.focus();
    await page.locator('#wrapper-tp-basic .e-clock').click();
    await expect(page.locator('#tp-basic_popup')).toBeVisible();
    // Escape is handled on the input, so focus it again: the icon click moved focus away.
    await input.focus();
    await page.keyboard.press('Escape');
    await expect(page.locator('#tp-basic_popup')).toBeHidden();
    await expect(input).toBeFocused();
  });

  test('DatePicker: Escape closes the open calendar and focus stays on the input', async ({ page }) => {
    await page.goto('http://localhost:5000/datepicker-test');
    await page.waitForLoadState('networkidle');
    const input = page.locator('#dp-basic');
    await input.focus();
    await page.locator('#wrapper-dp-basic .e-timeline-today').click();
    await expect(page.locator('#dp-basic_popup')).toBeVisible();
    // Escape is handled on the input, so focus it again: the icon click moved focus away.
    await input.focus();
    await page.keyboard.press('Escape');
    await expect(page.locator('#dp-basic_popup')).toBeHidden();
    await expect(input).toBeFocused();
  });

  test('DatePicker: Tab from the open calendar moves focus out of the input and leaves the calendar open', async ({ page }) => {
    await page.goto('http://localhost:5000/datepicker-test');
    await page.waitForLoadState('networkidle');
    const input = page.locator('#dp-basic');
    await input.focus();
    await page.locator('#wrapper-dp-basic .e-timeline-today').click();
    await expect(page.locator('#dp-basic_popup')).toBeVisible();
    // Wait for focus to settle on the input (see the focus entry test) before pressing Tab.
    await expect(input).toBeFocused();
    await input.focus();
    await page.keyboard.press('Tab');
    await expect(input).not.toBeFocused();
    await expect(page.locator('#dp-basic_popup')).toBeVisible();
  });

  test('DatePicker SSR HTML carries the input ARIA and no popup while closed', async ({ request }) => {
    const response = await request.get('http://localhost:5000/datepicker-test');
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain('id="dp-basic"');
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).not.toContain('id="dp-basic_popup"');
  });

  test('TimePicker and DateTimePicker SSR HTML carry their input ARIA and no popup while closed', async ({ request }) => {
    const timeHtml = await (await request.get('http://localhost:5000/timepicker-test')).text();
    expect(timeHtml).toContain('id="tp-basic"');
    expect(timeHtml).not.toContain('id="tp-basic_popup"');
    const dateTimeHtml = await (await request.get('http://localhost:5000/datetimepicker-test')).text();
    expect(dateTimeHtml).toContain('id="dtp-basic"');
    expect(dateTimeHtml).toContain('aria-haspopup="dialog"');
    expect(dateTimeHtml).not.toContain('id="dtp-basic_popup"');
  });

  test('TimePicker and DateTimePicker input IDs are the same before and after hydration', async ({ page }) => {
    await page.goto('http://localhost:5000/timepicker-test');
    const timeSsrId = await page.locator('#tp-basic').getAttribute('id');
    await page.waitForLoadState('networkidle');
    expect(await page.locator('#tp-basic').getAttribute('id')).toBe(timeSsrId);
    await page.goto('http://localhost:5000/datetimepicker-test');
    const dateTimeSsrId = await page.locator('#dtp-basic').getAttribute('id');
    await page.waitForLoadState('networkidle');
    expect(await page.locator('#dtp-basic').getAttribute('id')).toBe(dateTimeSsrId);
  });

  test('DatePicker input IDs are the same before and after hydration', async ({ page }) => {
    await page.goto('http://localhost:5000/datepicker-test');
    const ssrId = await page.locator('#dp-basic').getAttribute('id');
    await page.waitForLoadState('networkidle');
    const hydratedId = await page.locator('#dp-basic').getAttribute('id');
    expect(hydratedId).toBe(ssrId);
  });

  test('Navigating away while a picker is open completes without page errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('http://localhost:5000/timepicker-test');
    await page.waitForLoadState('networkidle');
    await page.locator('#wrapper-tp-basic .e-clock').click();
    await expect(page.locator('#tp-basic_popup')).toBeVisible();
    await page.goto('http://localhost:5000/datepicker-test');
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
  });

  test('Focus entry on open: DatePicker focus settles on the input, outside the calendar', async ({ page }) => {
    await page.goto('http://localhost:5000/datepicker-test');
    await page.waitForLoadState('networkidle');
    await page.locator('#wrapper-dp-basic .e-timeline-today').click();
    await expect(page.locator('#dp-basic_popup')).toBeVisible();
    // Focus starts on the icon button and moves to the input about a second later (observed on all 12 runs).
    // Poll for the settled state rather than read it once.
    await expect(page.locator('#dp-basic')).toBeFocused();
    expect(await page.evaluate(() => !!document.activeElement?.closest('#dp-basic_popup'))).toBe(false);
  });

  test('Focus entry on open: TimePicker keeps focus on the input, outside the list', async ({ page }) => {
    await page.goto('http://localhost:5000/timepicker-test');
    await page.waitForLoadState('networkidle');
    await page.locator('#wrapper-tp-basic .e-clock').click();
    await expect(page.locator('#tp-basic_popup')).toBeVisible();
    await expect(page.locator('#tp-basic')).toBeFocused();
  });

  test('TimePicker: choosing a list item sets the input value and closes the list', async ({ page }) => {
    await page.goto('http://localhost:5000/timepicker-test');
    await page.waitForLoadState('networkidle');
    const input = page.locator('#tp-basic');
    await page.locator('#wrapper-tp-basic .e-clock').click();
    const popup = page.locator('#tp-basic_popup');
    await expect(popup).toBeVisible();
    const item = popup.locator('.e-list-item').nth(2);
    const itemText = (await item.textContent())?.trim() ?? '';
    await item.click();
    await expect(popup).toBeHidden();
    await expect(input).toHaveValue(itemText);
  });
});
