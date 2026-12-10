import type { Page } from '@playwright/test';

export const VIEWPORTS = [
  { name: '360x740', width: 360, height: 740 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '1440x900', width: 1440, height: 900 },
] as const;

export const SESSION_KEY = 'ease-rubik:session';
export const QA_DIR = 'docs/qa/5';

export async function seedSession(page: Page, stageIndex: number, seed = 12345): Promise<void> {
  await page.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    [SESSION_KEY, JSON.stringify({ seed, stageIndex })] as const,
  );
}

export async function waitScrambleDone(page: Page): Promise<void> {
  await page.getByTestId('setup-ready').waitFor({ timeout: 120_000 });
}

/** Plays the current step to its end, then returns the next-stage button click promise. */
export async function playStepToEnd(page: Page, timeout = 150_000): Promise<void> {
  // Some random scrambles leave a stage with zero moves: Play is disabled and "next stage" is already shown.
  const play = page.getByTestId('control-play');
  if (await play.isEnabled()) await play.click();
  await page.getByTestId('step-next-stage').waitFor({ timeout });
}

/** Waits until the WebGL canvas is visible. */
export async function waitSceneReady(page: Page): Promise<void> {
  await page.locator('canvas').first().waitFor({ state: 'visible' });
}

/** Starts the Setup scramble at 1.5x. Clicks immediately: the scramble-stall race is fixed. */
export async function startScramble(page: Page): Promise<void> {
  await page.getByTestId('setup-scramble').click();
  await page.getByTestId('speed-1.5').click();
}
