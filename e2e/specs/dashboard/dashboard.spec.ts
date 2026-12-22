import { expect, test } from '@playwright/test';
import { storageStatePath } from '../../support/e2e-config';

test.use({ storageState: storageStatePath('tenant-admin') });

test('dashboard loads for an authenticated tenant administrator', async ({ page }) => {
  await page.goto('/business/crm/dashboard');

  await expect(page).toHaveURL(/\/business\/crm\/dashboard/);
  await expect(page.getByRole('heading', { name: 'CRM Dashboard' })).toBeVisible();
});
