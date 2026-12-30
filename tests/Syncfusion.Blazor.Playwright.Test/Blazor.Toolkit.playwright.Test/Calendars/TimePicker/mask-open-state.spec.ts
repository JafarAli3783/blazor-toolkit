import { test, expect, Page } from '@playwright/test';

// FEAT-0004 task 10: a masked TimePicker's mask reads the open state that the picker records when its SfPopup-rendered
// time list opens or closes. The flag is read from the component instance (DataId is the component Id). Every wait is a state assertion.

const INPUT = '#tp-mask';
const POPUP = '#tp-mask_popup';
const ICON = '#wrapper-tp-mask .e-clock';

async function openPage(page: Page) {
  await page.goto('http://localhost:5000/timepicker-test');
  await page.waitForLoadState('networkidle');
}

async function maskOpenFlag(page: Page) {
  return page.evaluate(
    (id) => (window as unknown as { sfBlazorToolkit: { base: { getCompInstance(i: string): { maskObj: { isPopupOpen: unknown } } } } })
      .sfBlazorToolkit.base.getCompInstance(id).maskObj.isPopupOpen,
    'tp-mask',
  );
}

async function openList(page: Page) {
  await page.locator(ICON).click();
  await expect(page.locator(POPUP)).toBeVisible();
  await expect(page.locator(INPUT)).toHaveAttribute('aria-expanded', 'true');
}

test.describe('TimePicker mask open state (FEAT-0004 task 10)', () => {
  test('the mask flag is true while the time list is open and false after an outside click closes it', async ({ page }) => {
    await openPage(page);
    expect(await maskOpenFlag(page)).not.toBe(true);

    await openList(page);
    expect(await maskOpenFlag(page)).toBe(true);

    await page.locator('body').click({ position: { x: 2, y: 2 } });
    await expect(page.locator(INPUT)).toHaveAttribute('aria-expanded', 'false');
    expect(await maskOpenFlag(page)).toBe(false);
  });

  test('a masked, open time list still moves its active option with ArrowDown', async ({ page }) => {
    await openPage(page);
    await openList(page);

    await page.locator(INPUT).press('ArrowDown');

    await expect(page.locator(INPUT)).toHaveAttribute('aria-activedescendant', /tp-mask_\d+$/);
    await expect(page.locator(INPUT)).toHaveAttribute('aria-expanded', 'true');
  });
});
