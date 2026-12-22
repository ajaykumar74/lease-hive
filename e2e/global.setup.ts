import { chromium, FullConfig } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { configuredRoles, credentialsFor, e2eConfig, storageStatePath } from './support/e2e-config';
import { login } from './support/login';

async function globalSetup(_config: FullConfig): Promise<void> {
  e2eConfig.assertSafeEnvironment();
  await mkdir('playwright/.auth', { recursive: true });
  // Validate secret configuration before launching a browser, so CI failures are actionable.
  const users = configuredRoles().map(role => ({ role, credentials: credentialsFor(role) }));

  const browser = await chromium.launch({ headless: true });
  try {
    for (const { role, credentials } of users) {
      const context = await browser.newContext({ baseURL: e2eConfig.baseUrl });
      const page = await context.newPage();
      await login(page, credentials.username, credentials.password);
      await context.storageState({ path: storageStatePath(role) });
      await context.close();
    }
  } finally {
    await browser.close();
  }
}

export default globalSetup;
