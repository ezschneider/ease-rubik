import { expect, test } from '@playwright/test';
import { QA_DIR, playStepToEnd, startScramble, waitScrambleDone } from './helpers';

test('full flow: home -> setup -> 8 steps -> finish', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.getByTestId('home-start').click();
  await startScramble(page);
  await waitScrambleDone(page);
  await page.getByTestId('setup-ready').click();

  for (let i = 0; i < 8; i++) {
    await expect(page.getByTestId('step-title')).toBeVisible();
    await page.getByTestId('speed-1.5').click();
    await playStepToEnd(page);
    if (i === 7) await page.screenshot({ path: `${QA_DIR}/flow-last-step-done-1440x900.png` });
    await page.getByTestId('step-next-stage').click();
  }
  await expect(page.getByTestId('finish-restart')).toBeVisible();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${QA_DIR}/flow-finish-1440x900.png` });
});

test('regression: scramble pressed immediately after entering Setup completes', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await page.getByTestId('home-start').click();
  await page.getByTestId('setup-scramble').click(); // no wait for the scene
  await page.getByTestId('speed-1.5').click();
  await page.getByTestId('setup-ready').waitFor({ timeout: 90_000 });
});
