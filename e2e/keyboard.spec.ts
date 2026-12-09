import { expect, test } from '@playwright/test';
import { seedSession } from './helpers';

test('keyboard only: Tab focus, Space, arrows, Enter', async ({ page }) => {
  await seedSession(page, 0);
  await page.goto('/');

  // Tab until the start button is focused; focus ring must be visible.
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    if (await page.getByTestId('home-start').evaluate((el) => el === document.activeElement)) break;
  }
  await expect(page.getByTestId('home-start')).toBeFocused();
  const outline = await page.evaluate(() => {
    const cs = getComputedStyle(document.activeElement as Element);
    return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth), shadow: cs.boxShadow };
  });
  expect((outline.style !== 'none' && outline.width > 0) || outline.shadow !== 'none').toBe(true);

  // Resume to jump straight to a step (the scramble flow is covered in flow.spec.ts).
  await page.getByTestId('home-resume').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('step-title')).toBeVisible();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

  const moveOf = async () => (await page.getByTestId('move-text').textContent()) ?? '';
  const initial = await moveOf();

  await page.keyboard.press('ArrowRight');
  await expect.poll(moveOf).not.toBe(initial);
  const afterOne = await moveOf();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(moveOf, { timeout: 10_000 }).toBe(initial);
  expect(afterOne).not.toBe('');

  // Space plays, Space pauses.
  await page.keyboard.press('Space');
  await expect(page.getByTestId('control-play')).toContainText(/pausar/i);
  await page.keyboard.press('Space');
  await expect(page.getByTestId('control-play')).not.toContainText(/pausar/i);

  // Speed up and play to the end with the keyboard, then Enter for next step.
  await page.getByTestId('speed-1.5').click();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press('Space');
  await page.getByTestId('step-next-stage').waitFor({ timeout: 150_000 });
  const title = await page.getByTestId('step-title').textContent();
  await page.keyboard.press('Enter');
  await expect.poll(async () => page.getByTestId('step-title').textContent()).not.toBe(title);
});
