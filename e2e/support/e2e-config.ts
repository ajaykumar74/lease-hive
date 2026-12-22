import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

export type TestRole = 'tenant-admin' | 'sales-executive' | 'credit-analyst';

const supportedEnvironments = new Set(['local', 'development', 'test', 'qa']);
const environmentFile = resolve(process.cwd(), '.env.e2e');

// Node 22 provides this natively, avoiding another dependency and keeping secrets out of source control.
if (existsSync(environmentFile)) process.loadEnvFile(environmentFile);

function value(name: string): string | undefined {
  const candidate = process.env[name]?.trim();
  return candidate || undefined;
}

function normalizeUrl(url: string): string {
  return url.replace(/\/$/, '');
}

function assertSafeEnvironment(): void {
  const environment = value('E2E_ENVIRONMENT') || 'local';
  if (!supportedEnvironments.has(environment.toLowerCase())) {
    throw new Error(`E2E_ENVIRONMENT=${environment} is not permitted. E2E tests may only run in local, development, test, or qa.`);
  }

  const hostname = new URL(e2eConfig.baseUrl).hostname;
  if (/(^|[.-])(prod|production)([.-]|$)/i.test(hostname)) {
    throw new Error(`Refusing to run E2E tests against production host ${hostname}.`);
  }
}

export const e2eConfig = {
  baseUrl: normalizeUrl(value('E2E_BASE_URL') || 'http://localhost:4200'),
  apiUrl: value('E2E_API_URL') ? normalizeUrl(value('E2E_API_URL')!) : undefined,
  environment: value('E2E_ENVIRONMENT') || 'local',
  mutationTestsEnabled: value('E2E_ENABLE_MUTATION_TESTS') === 'true',
  assertSafeEnvironment,
};

const credentialsByRole: Record<TestRole, { usernameVariable: string; passwordVariable: string }> = {
  'tenant-admin': { usernameVariable: 'E2E_TENANT_ADMIN_USERNAME', passwordVariable: 'E2E_TENANT_ADMIN_PASSWORD' },
  'sales-executive': { usernameVariable: 'E2E_SALES_EXECUTIVE_USERNAME', passwordVariable: 'E2E_SALES_EXECUTIVE_PASSWORD' },
  'credit-analyst': { usernameVariable: 'E2E_CREDIT_ANALYST_USERNAME', passwordVariable: 'E2E_CREDIT_ANALYST_PASSWORD' },
};

export function configuredRoles(): TestRole[] {
  const configured = (value('E2E_AUTH_ROLES') || 'tenant-admin')
    .split(',')
    .map(role => role.trim())
    .filter(Boolean);

  for (const role of configured) {
    if (!(role in credentialsByRole)) {
      throw new Error(`Unsupported E2E role '${role}'. Supported roles: ${Object.keys(credentialsByRole).join(', ')}.`);
    }
  }
  return configured as TestRole[];
}

export function credentialsFor(role: TestRole): { username: string; password: string } {
  const variables = credentialsByRole[role];
  const username = value(variables.usernameVariable);
  const password = value(variables.passwordVariable);
  if (!username || !password) {
    throw new Error(`Missing credentials for ${role}. Set ${variables.usernameVariable} and ${variables.passwordVariable}.`);
  }
  return { username, password };
}

export function storageStatePath(role: TestRole): string {
  return `playwright/.auth/${role}.json`;
}
