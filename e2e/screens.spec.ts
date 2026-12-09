import { expect, test } from '@playwright/test';
import { QA_DIR, VIEWPORTS, seedSession, waitScrambleDone } from './helpers';

for (const vp of VIEWPORTS) {
  test(`screenshots at ${vp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    const shot = async (name: string) => { await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({ path: `${QA_DIR}/${name}-${vp.name}.png` }); };

    await page.goto('/');
    await page.waitForTimeout(1500);
    await shot('home');

    await page.getByTestId('home-start').click();
    await page.waitForTimeout(800);
    await shot('setup');
    await page.getByTestId('setup-scramble').click();
    await page.getByTestId('speed-1.5').click();
    await page.waitForTimeout(1200);
    await shot('setup-scrambling');
    await waitScrambleDone(page);
    await page.waitForTimeout(800);
    await shot('setup-done');

    // Step 1 from a fresh session (seed fixed so the cube is deterministic).
    await page.evaluate(() =>
      localStorage.setItem('ease-rubik:session', JSON.stringify({ seed: 12345, stageIndex: 0 })),
    );
    await page.reload();
    await page.getByTestId('home-resume').click();
    await page.waitForTimeout(1200);
    await shot('step1-start');
    await page.getByTestId('speed-0.5').click();
    await page.getByTestId('control-play').click();
    await page.waitForTimeout(500);
    await shot('step1-mid-move');
    await page.getByTestId('control-play').click();
    await page.waitForTimeout(2500);
    await shot('step1-paused-arrow');

    // Color-blind toggle.
    if (vp.name === '360x740') {
      await page.getByRole('checkbox').check();
      await page.waitForTimeout(800);
      await shot('step1-colorblind');
      await page.getByRole('checkbox').uncheck();
    }

    // Later step: stage 5 of 8.
    await seedSession(page, 4);
    await page.goto('/');
    await page.getByTestId('home-resume').click();
    await page.waitForTimeout(1200);
    await shot('step5-start');
    await page.getByRole('button', { name: /não ficou igual/i }).click();
    await shot('step5-help');

    // Finish: play the last stage at 1.5x.
    await seedSession(page, 7);
    await page.goto('/');
    await page.getByTestId('home-resume').click();
    await page.getByTestId('speed-1.5').click();
    await page.getByTestId('control-play').click();
    await page.getByTestId('step-next-stage').waitFor({ timeout: 150_000 });
    await shot('step8-done');
    await page.getByTestId('step-next-stage').click();
    await expect(page.getByTestId('finish-restart')).toBeVisible();
    await page.waitForTimeout(1500);
    await shot('finish');
  });
}
