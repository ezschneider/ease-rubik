import { expect, test, type Page } from '@playwright/test';
import { seedSession, waitSceneReady } from './helpers';

async function expectInViewport(page: Page, testId: string | null, selector?: string) {
  const loc = testId ? page.getByTestId(testId) : page.locator(selector!).first();
  const box = await loc.boundingBox();
  const vp = page.viewportSize()!;
  expect(box, `${testId ?? selector} has a box`).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(vp.width + 0.5);
  expect(box!.y + box!.height).toBeLessThanOrEqual(vp.height + 0.5);
}

for (const vp of [{ width: 360, height: 740 }, { width: 1440, height: 900 }]) {
  test(`step 1: canvas and play button inside first viewport at ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await seedSession(page, 0);
    await page.goto('/');
    await page.getByTestId('home-resume').click();
    await waitSceneReady(page);
    await expectInViewport(page, null, 'canvas');
    await expectInViewport(page, 'control-play');
    await expectInViewport(page, 'move-text');
  });

  test(`setup: canvas and play button inside first viewport at ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.goto('/');
    await page.getByTestId('home-start').click();
    await waitSceneReady(page);
    await expectInViewport(page, null, 'canvas');
    await expectInViewport(page, 'setup-scramble');
    await page.getByTestId('setup-scramble').click();
    await expectInViewport(page, null, 'canvas');
    await expectInViewport(page, 'control-play');
  });
}

const PHONE = { width: 360, height: 740 };

async function expectSingleLine(page: Page, testId: string) {
  const h = await page.getByTestId(testId).evaluate((el) => {
    const cs = getComputedStyle(el);
    const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
    return { height: el.getBoundingClientRect().height, lh, pad: parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth) };
  });
  // Content height (without padding/border) must be below two line-heights.
  expect(h.height - h.pad, `${testId} is single-line`).toBeLessThan(h.lh * 2);
}

test('step 8 end at 360x740: primary button inside viewport, nav buttons single-line', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await seedSession(page, 7);
  await page.goto('/');
  await page.getByTestId('home-resume').click();
  await waitSceneReady(page);
  await expectSingleLine(page, 'control-prev');
  await expectSingleLine(page, 'control-next');
  await page.getByTestId('speed-1.5').click();
  await page.getByTestId('control-play').click();
  await page.getByTestId('step-next-stage').waitFor({ timeout: 150_000 });
  await expectInViewport(page, 'step-next-stage');
  await expectInViewport(page, 'control-play');
  await expectSingleLine(page, 'control-prev');
  await expectSingleLine(page, 'control-next');
});

test('setup done at 360x740: ready button inside viewport', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/');
  await page.getByTestId('home-start').click();
  await page.getByTestId('setup-scramble').click();
  await page.getByTestId('speed-1.5').click();
  await page.getByTestId('setup-ready').waitFor({ timeout: 120_000 });
  await expectInViewport(page, 'setup-ready');
  await expectInViewport(page, null, 'canvas');
  await expectSingleLine(page, 'control-prev');
  await expectSingleLine(page, 'control-next');
});

test('focus moves to the h1 after every screen change', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await seedSession(page, 7);
  await page.goto('/');
  const h1Focused = () => page.evaluate(() => document.activeElement === document.querySelector('h1'));
  await page.getByTestId('home-start').click();
  await expect.poll(h1Focused).toBe(true); // setup
  await page.getByTestId('setup-scramble').click();
  await page.getByTestId('speed-1.5').click();
  await page.getByTestId('setup-ready').waitFor({ timeout: 120_000 });
  await page.getByTestId('setup-ready').click();
  await expect(page.getByTestId('step-title')).toBeVisible();
  await expect.poll(h1Focused).toBe(true); // step 1
  await page.reload();
  await page.getByTestId('home-resume').click();
  await expect.poll(h1Focused).toBe(true); // step 8
  await page.getByTestId('speed-1.5').click();
  await page.getByTestId('control-play').click();
  await page.getByTestId('step-next-stage').waitFor({ timeout: 150_000 });
  await page.getByTestId('step-next-stage').click();
  await expect(page.getByTestId('finish-restart')).toBeVisible();
  await expect.poll(h1Focused).toBe(true); // finish
});
