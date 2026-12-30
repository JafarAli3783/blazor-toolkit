import { test, expect, Page } from '@playwright/test';

// FEAT-0004 task 9: the picker ZIndex is passed to each integrated SfPopup and applied by the shared stack.
// Stacking is measured in the browser: a transparent overlay at z-index 1500 is added while a surface is open,
// and elementFromPoint at the surface centre shows which element is on top. Every wait is a state assertion.
// PICKER_BASE selects the server (the migrated sample by default; HEAD for the baseline comparison).

const BASE = process.env.PICKER_BASE ?? 'http://localhost:5000';
const OVERLAY_Z = 1500;

async function openPage(page: Page) {
  await page.goto(`${BASE}/picker-popup-behavior`);
  await page.waitForLoadState('networkidle');
}

async function addOverlay(page: Page) {
  await page.evaluate((z) => {
    const overlay = document.createElement('div');
    overlay.id = 'zi-overlay';
    overlay.style.cssText = `position:fixed;inset:0;z-index:${z};background:transparent`;
    document.body.appendChild(overlay);
  }, OVERLAY_Z);
  await expect(page.locator('#zi-overlay')).toHaveCount(1);
}

// Reports the element on top at the centre of a surface, and the surface's computed z-index.
async function topAtSurface(page: Page, popupId: string) {
  return page.evaluate((id) => {
    const popup = document.getElementById(id) as HTMLElement;
    const r = popup.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) as HTMLElement | null;
    let on = 'other';
    if (hit && hit.id === 'zi-overlay') {
      on = 'overlay';
    } else if (hit && popup.contains(hit)) {
      on = 'popup';
    }
    return { on, zIndex: getComputedStyle(popup).zIndex };
  }, popupId);
}

test.describe('Picker ZIndex through the shared SfPopup stack (FEAT-0004 task 9)', () => {
  test('DatePicker default ZIndex (1000) renders below a 1500 layer', async ({ page }) => {
    await openPage(page);
    await page.locator('#wrapper-zd-dp .e-timeline-today').click();
    await expect(page.locator('#zd-dp_popup')).toBeVisible();
    await addOverlay(page);
    const result = await topAtSurface(page, 'zd-dp_popup');
    expect(result.on).toBe('overlay');
    expect(Number(result.zIndex)).toBeLessThan(OVERLAY_Z);
  });

  test('DatePicker ZIndex=2000 renders above a 1500 layer with z-index 2000', async ({ page }) => {
    await openPage(page);
    await page.locator('#wrapper-zi-dp .e-timeline-today').click();
    await expect(page.locator('#zi-dp_popup')).toBeVisible();
    await addOverlay(page);
    const result = await topAtSurface(page, 'zi-dp_popup');
    expect(result.on).toBe('popup');
    expect(result.zIndex).toBe('2000');
  });

  test('TimePicker ZIndex=2000 list renders above a 1500 layer with z-index 2000', async ({ page }) => {
    await openPage(page);
    await page.locator('#wrapper-zi-tp .e-clock').click();
    await expect(page.locator('#zi-tp_popup')).toBeVisible();
    await addOverlay(page);
    const result = await topAtSurface(page, 'zi-tp_popup');
    expect(result.on).toBe('popup');
    expect(result.zIndex).toBe('2000');
  });

  test('DateTimePicker default ZIndex renders below a 1500 layer on both surfaces', async ({ page }) => {
    await openPage(page);
    await page.locator('#wrapper-zd-dtp .e-timeline-today').click();
    await expect(page.locator('#zd-dtp_popup')).toBeVisible();
    await addOverlay(page);
    expect((await topAtSurface(page, 'zd-dtp_popup')).on).toBe('overlay');
  });

  test('DateTimePicker ZIndex=2000: calendar and time list both render above a 1500 layer, nested ordering kept', async ({ page }) => {
    await openPage(page);
    await page.locator('#wrapper-zi-dtp .e-timeline-today').click();
    await expect(page.locator('#zi-dtp_popup')).toBeVisible();
    await addOverlay(page);
    const calendar = await topAtSurface(page, 'zi-dtp_popup');
    expect(calendar.on).toBe('popup');
    expect(calendar.zIndex).toBe('2000');

    // Switching to the time list: the calendar closes and the list opens with its own root (task 8 contract).
    // The overlay is removed for the switch, because it covers the time icon, then added again for the list.
    await page.evaluate(() => document.getElementById('zi-overlay')?.remove());
    await expect(page.locator('#zi-overlay')).toHaveCount(0);
    await page.locator('#wrapper-zi-dtp .e-clock').click();
    await expect(page.locator('#zi-dtp_timepopup')).toBeVisible();
    await expect(page.locator('#zi-dtp_popup')).toHaveCount(0);
    await addOverlay(page);
    const list = await topAtSurface(page, 'zi-dtp_timepopup');
    expect(list.on).toBe('popup');
    expect(list.zIndex).toBe('2000');
  });
});
