import { expect, test } from '@playwright/test';
import { seedSession } from './helpers';

test('reduced motion: step 1 first moves complete', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await seedSession(page, 0);
  await page.goto('/');
  await page.getByTestId('home-resume').click();
  await expect(page.getByTestId('step-title')).toBeVisible();
  await page.getByTestId('speed-1.5').click();
  await page.getByTestId('control-play').click();
  // Wait for at least 3 completed moves ("Movimento 3 de N" or similar).
  await expect.poll(async () => (await page.locator('.card .hint').first().textContent()) ?? '', {
    timeout: 120_000,
  }).toMatch(/Giro ([3-9]|\d{2,}) de/);
  await page.getByTestId('control-play').click(); // pause
  await expect(page.getByTestId('control-play')).not.toContainText(/pausar/i);
});
