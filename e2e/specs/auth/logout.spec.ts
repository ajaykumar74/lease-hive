import { expect, test } from '@playwright/test';
import { credentialsFor } from '../../support/e2e-config';
import { login } from '../../support/login';

test('logout returns the user to the login page', async ({ page }) => {
  const user = credentialsFor('tenant-admin');
  await login(page, user.username, user.password);

  await page.getByTestId('profile-menu').click();
  await page.getByTestId('sign-out').click();

  await expect(page).toHaveURL(/\/auth\/login/);
  await expect(page.getByTestId('login-submit')).toBeVisible();
});
