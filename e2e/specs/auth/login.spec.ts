import { expect, test } from '@playwright/test';
import { credentialsFor } from '../../support/e2e-config';
import { expectLoginError, login } from '../../support/login';

test.describe('Authentication', () => {
  test('successful login', async ({ page }) => {
    const user = credentialsFor('tenant-admin');
    await login(page, user.username, user.password);
    await expect(page).toHaveURL(/\/(dashboard|business)\//);
  });

  test('invalid login credentials are rejected', async ({ page }) => {
    await page.goto('/auth/login');
    await page.getByTestId('login-username').fill(process.env.E2E_INVALID_USERNAME || 'invalid.e2e.user@example.invalid');
    await page.getByTestId('login-password').fill(process.env.E2E_INVALID_PASSWORD || 'not-a-valid-password');
    await page.getByTestId('login-submit').click();

    await expectLoginError(page);
    await expect(page).toHaveURL(/\/auth\/login/);
  });
});
