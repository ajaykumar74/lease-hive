import { expect, Page, test } from '@playwright/test';
import { storageStatePath } from '../../support/e2e-config';

test.use({ storageState: storageStatePath('tenant-admin') });

function sidebarMenuLink(page: Page, label: string) {
  return page.locator('app-menu a:visible').filter({ hasText: new RegExp(`^${label}$`) });
}

test('menu navigation opens the CRM lead listing', async ({ page }) => {
  await page.goto('/business/crm/dashboard');

  // The CRM dashboard route expands its ancestor menu. "Business" is a non-clickable section heading.
  for (const label of ['Leads & Activities', 'All Leads']) {
    const link = sidebarMenuLink(page, label);
    await expect(link, `Expected one sidebar menu link named '${label}'.`).toHaveCount(1);
    await link.click();
  }

  await expect(page).toHaveURL(/\/business\/crm\/leads$/);
  await expect(page.getByRole('heading', { name: 'Leads' })).toBeVisible();
});
