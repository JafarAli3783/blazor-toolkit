import { test, expect, devices, Locator, Page } from '@playwright/test';

const BASE = process.env.PICKER_BASE ?? 'http://localhost:5000';
const iPhone = devices['iPhone 13'];

type Picker = {
  inputPrefix: string;
  popupSuffix: string;
};

const timePicker: Picker = { inputPrefix: 'tp-width', popupSuffix: '_popup' };
const dateTimePicker: Picker = { inputPrefix: 'dtp-width', popupSuffix: '_timepopup' };

async function open(page: Page, picker: Picker, variant: string) {
  await page.goto(`${BASE}/time-list-popup-width`);
  await page.waitForLoadState('networkidle');
  const inputId = `${picker.inputPrefix}-${variant}`;
  const popupId = `${inputId}${picker.popupSuffix}`;
  await page.locator(`#${inputId}`).locator('..').locator('.e-clock').click();
  const popup = page.locator(`#${popupId}`);
  await expect(popup).toBeVisible();
  return { input: page.locator(`#${inputId}`), popup };
}

async function containerWidth(input: Locator) {
  return input.evaluate((element) => element.parentElement!.getBoundingClientRect().width);
}

test.describe('Time-list popup width (desktop)', () => {
  for (const picker of [timePicker, dateTimePicker]) {
    test(`${picker.inputPrefix} default popup matches the input container`, async ({ page }) => {
      const { input, popup } = await open(page, picker, 'default');
      const [inputWidth, popupWidth] = await Promise.all([
        containerWidth(input),
        popup.evaluate((element) => element.getBoundingClientRect().width),
      ]);
      expect(popupWidth).toBeCloseTo(inputWidth, 0);
    });

    test(`${picker.inputPrefix} pixel width is preserved`, async ({ page }) => {
      const { popup } = await open(page, picker, 'pixel');
      await expect.poll(() => popup.evaluate((element) => element.getBoundingClientRect().width)).toBeCloseTo(220, 0);
    });

    test(`${picker.inputPrefix} percentage width uses the input container`, async ({ page }) => {
      const { input, popup } = await open(page, picker, 'percent');
      const [inputWidth, popupWidth] = await Promise.all([
        containerWidth(input),
        popup.evaluate((element) => element.getBoundingClientRect().width),
      ]);
      expect(popupWidth).toBeCloseTo(inputWidth / 2, 0);
    });

    test(`${picker.inputPrefix} calculated CSS width is preserved`, async ({ page }) => {
      const { popup } = await open(page, picker, 'calc');
      await expect.poll(() => popup.evaluate((element) => (element as HTMLElement).style.width)).toBe('calc(50% - 10px)');
    });
  }
});

test.describe('Time-list popup width (mobile)', () => {
  test.use({
    viewport: iPhone.viewport,
    userAgent: iPhone.userAgent,
    isMobile: iPhone.isMobile,
    hasTouch: iPhone.hasTouch,
    deviceScaleFactor: iPhone.deviceScaleFactor,
  });

  for (const picker of [timePicker, dateTimePicker]) {
    test(`${picker.inputPrefix} default popup matches the input and stays centered`, async ({ page }) => {
      const { input, popup } = await open(page, picker, 'default');
      const [inputWidth, popupBox, viewportWidth] = await Promise.all([
        containerWidth(input),
        popup.boundingBox(),
        page.evaluate(() => window.innerWidth),
      ]);
      expect(popupBox).not.toBeNull();
      expect(popupBox!.width).toBeCloseTo(inputWidth, 0);
      expect(popupBox!.x + popupBox!.width / 2).toBeCloseTo(viewportWidth / 2, 0);
    });

    test(`${picker.inputPrefix} pixel width is preserved`, async ({ page }) => {
      const { popup } = await open(page, picker, 'pixel');
      await expect.poll(() => popup.evaluate((element) => element.getBoundingClientRect().width)).toBeCloseTo(220, 0);
    });

    test(`${picker.inputPrefix} percentage width uses the input container`, async ({ page }) => {
      const { input, popup } = await open(page, picker, 'percent');
      const [inputWidth, popupWidth] = await Promise.all([
        containerWidth(input),
        popup.evaluate((element) => element.getBoundingClientRect().width),
      ]);
      expect(popupWidth).toBeCloseTo(inputWidth / 2, 0);
    });
  }
});
