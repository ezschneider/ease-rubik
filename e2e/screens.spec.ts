import { expect, test } from '@playwright/test';
import { QA_DIR, VIEWPORTS, playStepToEnd, scrambleAll, seedSession, waitSceneReady } from './helpers';

// No scrolling before shots: the first viewport must already show cube + move text + controls.
for (const vp of VIEWPORTS) {
  test(`screenshots at ${vp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    const shot = async (name: string) => { await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({ path: `${QA_DIR}/${name}-${vp.name}.png` }); };

    await page.goto('/');
    await page.waitForTimeout(1500);
    await shot('home');

    await page.getByTestId('home-start').click();
    await waitSceneReady(page);
    await page.waitForTimeout(2000); // let the cube meshes render before the shot
    await shot('setup');
    await page.getByTestId('setup-scramble').click();
    await page.waitForTimeout(800);
    await shot('setup-mid');
    await page.getByTestId('control-prev').click();
    await expect(page.getByTestId('setup-scramble')).toHaveAttribute('aria-disabled', 'false');
    await scrambleAll(page);
    await page.waitForTimeout(800);
    await shot('setup-done');

    // Step 1 from a fixed session so the cube is deterministic.
    await seedSession(page, 0);
    await page.goto('/');
    await page.getByTestId('home-resume').click();
    await waitSceneReady(page);
    await page.waitForTimeout(2000); // let the cube meshes render before the shot
    await shot('step1-start');
    await page.getByTestId('control-next').click();
    await page.waitForTimeout(150);
    await shot('step1-mid-move');


    await seedSession(page, 4);
    await page.goto('/');
    await page.getByTestId('home-resume').click();
    await waitSceneReady(page);
    await page.waitForTimeout(2000); // let the cube meshes render before the shot
    await shot('step5-start');
    await page.getByRole('button', { name: /não ficou igual/i }).click();
    await shot('step5-help');

    await seedSession(page, 7);
    await page.goto('/');
    await page.getByTestId('home-resume').click();
    await waitSceneReady(page);
    await page.waitForTimeout(2000); // let the cube meshes render before the shot
    await playStepToEnd(page);
    await shot('step8-done');
    await page.getByTestId('step-next-stage').click();
    await expect(page.getByTestId('finish-restart')).toBeVisible();
    await page.waitForTimeout(1500);
    await shot('finish');
  });
}
