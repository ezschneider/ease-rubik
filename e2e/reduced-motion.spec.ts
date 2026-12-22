import { expect, test } from '@playwright/test';
import { seedSession } from './helpers';

test('reduced motion: step 1 first moves complete', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await seedSession(page, 0);
  await page.goto('/');
  await page.getByTestId('home-resume').click();
  await expect(page.getByTestId('step-title')).toBeVisible();
  const next = page.getByTestId('control-next');
  for (let i = 0; i < 3; i++) await next.click();
  await expect(next).toHaveAttribute('aria-disabled', 'false');
  await expect(page.locator('.card .hint').first()).toHaveText(/Giro 3 de/);
});
