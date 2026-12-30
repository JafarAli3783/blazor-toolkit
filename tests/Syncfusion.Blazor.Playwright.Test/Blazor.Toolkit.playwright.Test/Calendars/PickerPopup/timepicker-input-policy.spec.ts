import { test, expect, Page } from '@playwright/test';

// FEAT-0004 task 10: the TimePicker's outside-click and keyboard policy reads its own open state, recorded when the
// SfPopup-rendered time list opens or closes, not a legacy popup instance. Every wait is a state assertion.
// PICKER_BASE selects the server (the migrated sample by default).

const BASE = process.env.PICKER_BASE ?? 'http://localhost:5000';
const INPUT = '#zi-tp';
const POPUP = '#zi-tp_popup';
const ICON = '#wrapper-zi-tp .e-clock';

async function openPage(page: Page) {
  await page.goto(`${BASE}/picker-popup-behavior`);
  await page.waitForLoadState('networkidle');
}

// Keeps the last keydown event for each key (capture phase, before any picker handler runs). defaultPrevented
// stays readable after dispatch, so it reports whether the picker's handlers cancelled the default action.
// A picker that stops propagation hides the event from document listeners, so the event is kept at window capture.
async function recordKeyEvents(page: Page) {
  await page.evaluate(() => {
    const events: Record<string, KeyboardEvent> = {};
    (window as unknown as { keyEvents: Record<string, KeyboardEvent> }).keyEvents = events;
    window.addEventListener('keydown', (e) => {
      events[e.key] = e;
    }, true);
  });
}

async function keyDefault(page: Page, key: string) {
  return page.evaluate((k) => (window as unknown as { keyEvents: Record<string, KeyboardEvent> }).keyEvents[k]?.defaultPrevented, key);
}

async function openList(page: Page) {
  await page.locator(ICON).click();
  await expect(page.locator(POPUP)).toBeVisible();
  await expect(page.locator(INPUT)).toHaveAttribute('aria-expanded', 'true');
}

test.describe('TimePicker outside-click and keyboard policy (FEAT-0004 task 10)', () => {
  test('TimePickerHover_MovesHoverClassBetweenItems', async ({ page }) => {
    await openPage(page);
    await openList(page);

    const items = page.locator(`${POPUP} .e-list-item:not(.e-disabled)`);
    const firstItem = items.nth(0);
    const secondItem = items.nth(1);
    await expect(firstItem).toBeVisible();
    await firstItem.hover();
    await expect(firstItem).toHaveClass(/e-hover/);
    await secondItem.hover();
    await expect(secondItem).toHaveClass(/e-hover/);
    await expect(firstItem).not.toHaveClass(/e-hover/);

    await page.locator(INPUT).press('Escape');
    await expect(page.locator(POPUP)).toBeHidden();
    await openList(page);

    await firstItem.hover();
    await expect(firstItem).toHaveClass(/e-hover/);
    await secondItem.hover();
    await expect(secondItem).toHaveClass(/e-hover/);
    await expect(firstItem).not.toHaveClass(/e-hover/);
  });

  test('a click outside the open time list closes it', async ({ page }) => {
    await openPage(page);
    await openList(page);

    await page.locator('body').click({ position: { x: 2, y: 2 } });

    await expect(page.locator(INPUT)).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator(POPUP)).toBeHidden();
  });

  test('a press inside the open time list keeps it open', async ({ page }) => {
    await openPage(page);
    await openList(page);

    await page.locator(POPUP).click({ position: { x: 4, y: 4 } });

    await expect(page.locator(INPUT)).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator(POPUP)).toBeVisible();
  });

  test('ArrowDown moves the active option only while the time list is open', async ({ page }) => {
    await openPage(page);
    await openList(page);

    await page.locator(INPUT).press('ArrowDown');
    await expect(page.locator(INPUT)).toHaveAttribute('aria-activedescendant', /zi-tp_\d+$/);
    const activeOpen = await page.locator(INPUT).getAttribute('aria-activedescendant');

    await page.locator('body').click({ position: { x: 2, y: 2 } });
    await expect(page.locator(INPUT)).toHaveAttribute('aria-expanded', 'false');

    await page.locator(INPUT).press('ArrowDown');
    await expect(page.locator(INPUT)).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator(INPUT)).not.toHaveAttribute('aria-activedescendant', /zi-tp_\d+$/);
    expect(activeOpen).toMatch(/zi-tp_\d+$/);
  });

  test('Enter prevents its default action while the time list is open', async ({ page }) => {
    await openPage(page);
    await recordKeyEvents(page);
    await openList(page);

    await page.locator(INPUT).press('Enter');

    expect(await keyDefault(page, 'Enter')).toBe(true);
  });
});
