import { expect, test } from '@playwright/test';
import { deleteCreatedLead } from '../../helpers/lead-cleanup';
import { confirmDialog, fillFormField, selectFirstPrimeDropdownOption, tableRowByText } from '../../helpers/primeng';
import { e2eConfig, storageStatePath } from '../../support/e2e-config';
import { uniqueLeadName } from '../../support/test-data';

test.use({ storageState: storageStatePath('tenant-admin') });
test.describe.configure({ mode: 'serial' });
test.skip(!e2eConfig.mutationTestsEnabled, 'Set E2E_ENABLE_MUTATION_TESTS=true to run data-changing CRM tests in a non-production environment.');

let createdLeadId: number | undefined;
let createdLeadName: string;

test.beforeAll(() => {
  e2eConfig.assertSafeEnvironment();
  if (!e2eConfig.apiUrl) throw new Error('E2E_API_URL is required for lead cleanup.');
  createdLeadName = uniqueLeadName();
});

test.afterAll(async ({ browser }) => {
  if (createdLeadId !== undefined) await deleteCreatedLead(browser, createdLeadId);
});

test('lead mandatory-field validation prevents saving an empty lead', async ({ page }) => {
  await page.goto('/business/crm/leads/create');

  await expect(page.getByTestId('lead-create-form')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeDisabled();
  await expect(page.getByLabel('Prospect Name', { exact: true })).toBeVisible();
});

test('create lead with valid data', async ({ page }) => {
  await page.goto('/business/crm/leads/create');
  await expect(page.getByTestId('lead-create-form')).toBeVisible();

  await selectFirstPrimeDropdownOption(page, 'OriginatingOrganisationId');
  await fillFormField(page, 'Prospect Name', createdLeadName);
  await fillFormField(page, 'Contact Name', 'E2E Test Contact');
  await fillFormField(page, 'Email', 'e2e-lead@example.invalid');
  await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeEnabled();

  const createResponse = page.waitForResponse(response =>
    response.request().method() === 'POST' && /\/api\/Leads$/i.test(response.url()),
  );
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await confirmDialog(page, 'Save');

  const response = await createResponse;
  expect(response.ok()).toBeTruthy();
  const body = await response.json() as { Id?: number; id?: number; data?: { Id?: number; id?: number } };
  createdLeadId = body.Id ?? body.id ?? body.data?.Id ?? body.data?.id;
  expect(createdLeadId, 'Lead create response must include the created ID for precise cleanup.').toBeTruthy();
});

test('created lead appears in the lead listing', async ({ page }) => {
  await page.goto('/business/crm/leads');
  await page.getByRole('searchbox', { name: 'Search leads' }).fill(createdLeadName);
  await page.getByRole('button', { name: 'Search', exact: true }).click();

  await expect(tableRowByText(page, 'lead-list-table', createdLeadName)).toBeVisible();
});
