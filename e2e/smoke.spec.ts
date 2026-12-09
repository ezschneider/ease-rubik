import { expect, test } from '@playwright/test';

test('home page renders the application name in pt-BR', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('ease-rubik');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.getByRole('heading', { name: 'ease-rubik' })).toBeVisible();
});
