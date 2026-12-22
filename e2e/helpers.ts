import { expect, type Page } from '@playwright/test';

export const VIEWPORTS = [
  { name: '360x740', width: 360, height: 740 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '1440x900', width: 1440, height: 900 },
] as const;

export const SESSION_KEY = 'ease-rubik:session';
export const QA_DIR = 'docs/qa/7';

export async function seedSession(page: Page, stageIndex: number, seed = 12345): Promise<void> {
  await page.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    [SESSION_KEY, JSON.stringify({ seed, stageIndex })] as const,
  );
}

/** Taps through the current step, one turn at a time, until the next-stage button shows up. */
export async function playStepToEnd(page: Page): Promise<void> {
  const done = page.getByTestId('step-next-stage');
  const next = page.getByTestId('control-next');
  while (!(await done.isVisible())) {
    // The last tap swaps this button for the next-stage one, so wait for either.
    await expect(next.or(done)).toHaveAttribute('aria-disabled', 'false');
    if (await next.isVisible()) await next.click();
  }
  await expect(done).toHaveAttribute('aria-disabled', 'false');
}

/** Waits until the WebGL canvas is visible. */
export async function waitSceneReady(page: Page): Promise<void> {
  await page.locator('canvas').first().waitFor({ state: 'visible' });
}

/** Taps through the Setup scramble one turn at a time, until "Estou pronto" is shown. */
export async function scrambleAll(page: Page): Promise<void> {
  await page.getByTestId('setup-scramble').click();
  // Playwright waits while the button is aria-disabled (cube still turning).
  for (let i = 1; i < 22; i++) await page.getByTestId('control-next').click();
  await expect(page.getByTestId('setup-ready')).toHaveAttribute('aria-disabled', 'false');
}
