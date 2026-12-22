import { Browser } from '@playwright/test';
import { e2eConfig, storageStatePath } from '../support/e2e-config';

/** Removes only IDs returned by this test run's Lead Activity create requests. */
export async function deleteCreatedActivities(browser: Browser, ids: readonly number[]): Promise<void> {
  if (!ids.length) return;
  if (!e2eConfig.apiUrl) throw new Error('E2E_API_URL is required to clean up created Lead Activities.');

  const context = await browser.newContext({ baseURL: e2eConfig.baseUrl, storageState: storageStatePath('tenant-admin') });
  try {
    const page = await context.newPage();
    await page.goto('/');
    const token = await page.evaluate(() => localStorage.getItem('jwt'));
    if (!token) throw new Error('The saved tenant-admin session does not contain a JWT for test-data cleanup.');

    for (const id of [...new Set(ids)]) {
      const response = await context.request.delete(`${e2eConfig.apiUrl}/api/LeadActivitys/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok()) throw new Error(`Cleanup of E2E Lead Activity ${id} failed with HTTP ${response.status()}.`);
    }
  } finally {
    await context.close();
  }
}
