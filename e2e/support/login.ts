import { expect, Page } from '@playwright/test';

export async function login(page: Page, username: string, password: string): Promise<void> {
  await page.goto('/auth/login');
  await page.getByTestId('login-username').fill(username);
  await page.getByTestId('login-password').fill(password);
  await page.getByTestId('login-submit').click();
  try {
    await expect(page).not.toHaveURL(/\/auth\/login(?:\?|$)/, { timeout: 20_000 });
  } catch (error) {
    const errors = await page.locator('[role="alert"], .p-message-error, .p-toast-message-error')
      .allTextContents();
    const detail = errors.map(message => message.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | ');
    throw new Error(
      `Login did not leave /auth/login. Application message: ${detail || 'No visible error message was rendered.'}`,
      { cause: error },
    );
  }
}

export async function expectLoginError(page: Page): Promise<void> {
  await expect(page.locator('[role="alert"], .p-message-error, .p-toast-message-error').first()).toBeVisible();
}
