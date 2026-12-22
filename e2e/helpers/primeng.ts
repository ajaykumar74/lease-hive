import { expect, Locator, Page } from '@playwright/test';

/** Selects a PrimeNG dropdown by its stable input id, never generated overlay ids. */
export async function selectPrimeDropdown(page: Page, inputId: string, option: string | RegExp): Promise<void> {
  const dropdown = page.locator(`#${inputId}`);
  await expect(dropdown).toBeVisible();
  await dropdown.click();
  await page.getByRole('option', { name: option, exact: typeof option === 'string' }).click();
}

export async function selectFirstPrimeDropdownOption(page: Page, inputId: string): Promise<string> {
  const dropdown = page.locator(`#${inputId}`);
  await expect(dropdown).toBeVisible();
  await dropdown.click();
  const option = page.getByRole('option').first();
  await expect(option).toBeVisible();
  const text = (await option.textContent())?.trim() || '';
  await option.click();
  return text;
}

export async function fillFormField(page: Page, label: string, value: string): Promise<void> {
  await page.getByLabel(label, { exact: true }).fill(value);
}

export async function fillPrimeDatePicker(page: Page, label: string, value: string): Promise<void> {
  const input = page.getByLabel(label, { exact: true });
  await input.fill(value);
  await input.press('Tab');
}

export function dialog(page: Page, name?: string | RegExp): Locator {
  return page.getByRole('dialog', name ? { name } : undefined);
}

export async function confirmDialog(page: Page, action: string): Promise<void> {
  const confirmation = dialog(page);
  await expect(confirmation).toBeVisible();
  await confirmation.getByRole('button', { name: action, exact: true }).click();
}

export async function expectNotification(page: Page, message: string | RegExp): Promise<void> {
  await expect(page.locator('[role="alert"], .p-toast-message, .p-message').filter({ hasText: message }).first()).toBeVisible();
}

export function tableRowByText(page: Page, testId: string, text: string): Locator {
  return page.getByTestId(testId).locator('tr').filter({ hasText: text });
}
