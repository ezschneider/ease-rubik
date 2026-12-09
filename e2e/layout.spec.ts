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

for (const theme of ['candy', 'storybook', 'bold']) for (const vp of [{ width: 360, height: 740 }, { width: 1440, height: 900 }]) {
  test(`step 1 [${theme}]: canvas and play button inside first viewport at ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await seedSession(page, 0);
    await page.goto(`/?theme=${theme}`);
    await page.getByTestId('home-resume').click();
    await waitSceneReady(page);
    await expectInViewport(page, null, 'canvas');
    await expectInViewport(page, 'control-play');
    await expectInViewport(page, 'move-text');
  });

  test(`setup [${theme}]: canvas and play button inside first viewport at ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.goto(`/?theme=${theme}`);
    await page.getByTestId('home-start').click();
    await waitSceneReady(page);
    await expectInViewport(page, null, 'canvas');
    await expectInViewport(page, 'setup-scramble');
    await page.getByTestId('setup-scramble').click();
    await expectInViewport(page, null, 'canvas');
    await expectInViewport(page, 'control-play');
  });
}
