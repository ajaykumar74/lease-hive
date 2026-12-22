import { Browser } from '@playwright/test';
import { e2eConfig, storageStatePath } from '../support/e2e-config';

/** Deletes only the ID returned by this run's create request. Never searches or bulk-deletes records. */
export async function deleteCreatedLead(browser: Browser, id: number): Promise<void> {
  if (!e2eConfig.apiUrl) throw new Error('E2E_API_URL is required to clean up created E2E leads.');

  const context = await browser.newContext({ baseURL: e2eConfig.baseUrl, storageState: storageStatePath('tenant-admin') });
  try {
    const page = await context.newPage();
    await page.goto('/');
    const token = await page.evaluate(() => localStorage.getItem('jwt'));
    if (!token) throw new Error('The saved tenant-admin session does not contain a JWT for test-data cleanup.');

    const response = await context.request.delete(`${e2eConfig.apiUrl}/api/Leads/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok()) throw new Error(`Cleanup of E2E lead ${id} failed with HTTP ${response.status()}.`);
  } finally {
    await context.close();
  }
}
