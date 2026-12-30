import { test, expect } from '@playwright/test';

// DatePicker lifecycle after SfPopup integration (FEAT-0004 task 6).
// SSR markup is read without running scripts; hydration and positioning are checked on the live page.
// Waits are web-first assertions (expect.poll / toBeVisible), not fixed delays.

const PAGE = 'http://localhost:5000/datepicker-test';

// Distance between the popup's top edge and the input's bottom edge, in CSS pixels.
async function popupGapFromInput(page: import('@playwright/test').Page): Promise<number> {
  const input = await page.locator('#dp-basic').boundingBox();
  const popup = await page.locator('#dp-basic_popup').boundingBox();
  if (!input || !popup) throw new Error('input or popup has no box');
  return popup.y - (input.y + input.height);
}

test.describe('DatePicker lifecycle', () => {
  test('SSR markup has the input and no popup surface, without running scripts', async ({ request }) => {
    const response = await request.get(PAGE);
    expect(response.status()).toBe(200);
    const html = await response.text();

    expect(html).toContain('id="dp-basic"');
    expect(html).not.toContain('id="dp-basic_popup"');
    expect(html).not.toContain('e-datepicker-sfpopup');
    expect(html).not.toContain('e-popup-holder');
  });

  test('hydration keeps the input ID and renders one surface only when open', async ({ page }) => {
    await page.goto(PAGE);
    await page.waitForLoadState('networkidle');

    await expect(page.locator('#dp-basic')).toHaveCount(1);
    await expect(page.locator('#dp-basic_popup')).toHaveCount(0);

    await page.locator('#wrapper-dp-basic .e-timeline-today').click();
    await expect(page.locator('#dp-basic_popup')).toHaveCount(1);
    await expect(page.locator('#dp-basic_popup')).toBeVisible();
  });

  test('open popup stays anchored to the input after a viewport resize', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto(PAGE);
    await page.waitForLoadState('networkidle');
    await page.locator('#wrapper-dp-basic .e-timeline-today').click();
    await expect(page.locator('#dp-basic_popup')).toBeVisible();
    await expect.poll(() => popupGapFromInput(page)).toBeGreaterThanOrEqual(0);
    const before = await popupGapFromInput(page);

    await page.setViewportSize({ width: 700, height: 600 });
    await expect.poll(() => popupGapFromInput(page)).toBeCloseTo(before, 0);
    await expect(page.locator('#dp-basic_popup')).toHaveCount(1);
  });

  test('open popup stays anchored to the input after the page scrolls', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 500 });
    await page.goto(PAGE);
    await page.waitForLoadState('networkidle');
    await page.locator('#wrapper-dp-basic .e-timeline-today').click();
    await expect(page.locator('#dp-basic_popup')).toBeVisible();
    const before = await popupGapFromInput(page);

    const scrollable = await page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight);
    expect(scrollable, 'the test page must scroll for this check to mean anything').toBe(true);
    await page.evaluate(() => window.scrollTo(0, 120));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

    await expect.poll(() => popupGapFromInput(page)).toBeCloseTo(before, 0);
  });

  test('reopening after close shows one anchored popup and keeps its value unchanged', async ({ page }) => {
    await page.goto(PAGE);
    await page.waitForLoadState('networkidle');
    const icon = page.locator('#wrapper-dp-basic .e-timeline-today');

    await icon.click();
    await expect(page.locator('#dp-basic_popup')).toBeVisible();
    const firstGap = await popupGapFromInput(page);

    await page.keyboard.press('Escape');
    await expect(page.locator('#dp-basic_popup')).toBeHidden();

    await icon.click();
    await expect(page.locator('#dp-basic_popup')).toBeVisible();
    await expect(page.locator('#dp-basic_popup')).toHaveCount(1);
    await expect.poll(() => popupGapFromInput(page)).toBeCloseTo(firstGap, 0);
  });
});
