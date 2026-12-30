import { test, expect, Page } from '@playwright/test';

// FEAT-0004 task 11: the DatePicker's desktop calendar, opened inside an RTL container, keeps focus on its input,
// sits below the input inside the viewport, and closes on Escape with focus still on the input. Every wait is a state assertion.
// The fixture is the visual baseline page; the RTL wrapper is #wrapper-rtl (dir="rtl").

const INPUT = '#vis-dp-rtl';
const POPUP = '#vis-dp-rtl_popup';
const OPEN_ICON = '#vis-dp-rtl-wrap .e-timeline-today';

async function openPage(page: Page) {
  await page.goto('http://localhost:5000/picker-visual-baseline');
  await page.waitForLoadState('networkidle');
}

test.describe('DatePicker RTL focus and placement (FEAT-0004 task 11)', () => {
  test('the RTL wrapper is right-to-left and the input is focusable there', async ({ page }) => {
    await openPage(page);
    await expect(page.locator('#wrapper-rtl')).toHaveAttribute('dir', 'rtl');

    await page.locator(INPUT).focus();

    await expect(page.locator(INPUT)).toBeFocused();
  });

  test('opening in RTL keeps focus on the input and places the calendar below it inside the viewport', async ({ page }) => {
    await openPage(page);

    await page.locator(OPEN_ICON).click();
    await expect(page.locator(POPUP)).toBeVisible();

    await expect(page.locator(INPUT)).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator(INPUT)).toBeFocused();
    await expect(page.locator(POPUP)).toHaveAttribute('dir', 'ltr');

    const geometry = await page.evaluate(({ input, popup }) => {
      const i = document.querySelector(input)!.getBoundingClientRect();
      const p = document.querySelector(popup)!.getBoundingClientRect();
      return {
        below: p.top >= i.bottom - 1,
        insideViewport: p.left >= 0 && p.right <= window.innerWidth && p.bottom <= window.innerHeight,
      };
    }, { input: INPUT, popup: POPUP });
    expect(geometry.below).toBe(true);
    expect(geometry.insideViewport).toBe(true);
  });

  test('Escape closes the RTL calendar and focus stays on the input', async ({ page }) => {
    await openPage(page);
    await page.locator(OPEN_ICON).click();
    await expect(page.locator(POPUP)).toBeVisible();

    await page.locator(INPUT).press('Escape');

    await expect(page.locator(POPUP)).toBeHidden();
    await expect(page.locator(INPUT)).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator(INPUT)).toBeFocused();
  });
});
