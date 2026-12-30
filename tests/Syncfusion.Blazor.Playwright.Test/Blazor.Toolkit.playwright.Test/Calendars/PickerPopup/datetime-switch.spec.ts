import { test, expect, Page } from '@playwright/test';

// FEAT-0004 task 8: DateTimePicker calendar and time-list surfaces switch through their own SfPopup.
// The calendar root is `{ID}_popup`; the time list root is `{ID}_timepopup` (approved R15.8).
// Every wait is a state assertion (auto-waiting expect), never a fixed delay.

const CALENDAR = '#vis-dtp-ltr_popup';
const TIME = '#vis-dtp-ltr_timepopup';
const INPUT = '#vis-dtp-ltr';

async function openCalendar(page: Page) {
  await page.locator('#vis-dtp-ltr-wrap .e-timeline-today').click();
  await expect(page.locator(CALENDAR)).toBeVisible();
  await expect(page.locator(INPUT)).toHaveAttribute('aria-owns', 'vis-dtp-ltr_popup');
}

async function openTimeList(page: Page) {
  await page.locator('#vis-dtp-ltr-wrap .e-clock').click();
  await expect(page.locator(TIME)).toBeVisible();
  await expect(page.locator(INPUT)).toHaveAttribute('aria-owns', 'vis-dtp-ltr_timepopup');
}

test.describe('DateTimePicker surface switch (FEAT-0004 task 8)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5000/picker-visual-baseline');
    await page.waitForLoadState('networkidle');
  });

  test('activating the date icon while the time list is open closes the list and opens the calendar', async ({ page }) => {
    await openCalendar(page);
    await openTimeList(page);
    await expect(page.locator(CALENDAR)).toHaveCount(0);
    await page.locator('#vis-dtp-ltr-wrap .e-timeline-today').click();
    await expect(page.locator(CALENDAR)).toBeVisible();
    await expect(page.locator(TIME)).toHaveCount(0);
    await expect(page.locator(INPUT)).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator(INPUT)).toHaveAttribute('aria-owns', 'vis-dtp-ltr_popup');
  });

  test('activating the time icon while the calendar is open closes the calendar and opens the list', async ({ page }) => {
    await openCalendar(page);
    await openTimeList(page);
    await expect(page.locator(CALENDAR)).toHaveCount(0);
    await expect(page.locator(INPUT)).toHaveAttribute('aria-expanded', 'true');
  });

  test('switching from calendar to time list keeps input focus without extra focus or blur events', async ({ page }) => {
    await openCalendar(page);
    const input = page.locator(INPUT);
    await input.focus();
    await expect(input).toBeFocused();

    const focusCount = await page.locator('#vis-dtp-ltr-focus-count').textContent();
    const blurCount = await page.locator('#vis-dtp-ltr-blur-count').textContent();

    await page.locator('#vis-dtp-ltr-wrap .e-clock').click();
    await expect(page.locator(TIME)).toBeVisible();
    await expect(page.locator('#vis-dtp-ltr-focus-count')).toHaveText(focusCount ?? '');
    await expect(page.locator('#vis-dtp-ltr-blur-count')).toHaveText(blurCount ?? '');
    await expect(input).toBeFocused();
  });

  test('the full date, time, date, time sequence keeps exactly one surface open at each step, repeatedly', async ({ page }) => {
    for (let round = 0; round < 5; round++) {
      await openCalendar(page);
      await expect(page.locator(TIME)).toHaveCount(0);
      await openTimeList(page);
      await expect(page.locator(CALENDAR)).toHaveCount(0);
      await expect(page.locator(INPUT)).toHaveAttribute('aria-expanded', 'true');
    }
  });
});
