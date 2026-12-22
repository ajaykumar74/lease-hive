import { expect, Page, test } from '@playwright/test';
import { deleteCreatedActivities } from '../helpers/lead-activity-cleanup';
import { confirmDialog, selectFirstPrimeDropdownOption } from '../helpers/primeng';
import { e2eConfig, storageStatePath } from '../support/e2e-config';
import { uniqueLeadName } from '../support/test-data';

interface LeadActivityResponse {
  Id?: number;
  id?: number;
  data?: { Id?: number; id?: number };
}

const activityEndpoint = /\/api\/LeadActivitys$/i;
const createdIds: number[] = [];
let createdId: number | undefined;
let createdSubject = '';
let createdActivityIdentifier = '';
let createdLeadId: number | string | undefined;

test.use({ storageState: storageStatePath('tenant-admin') });
test.skip(!e2eConfig.mutationTestsEnabled, 'Set E2E_ENABLE_MUTATION_TESTS=true to run Lead Activity creation tests in a non-production environment.');

test.beforeAll(() => {
  e2eConfig.assertSafeEnvironment();
  if (!e2eConfig.apiUrl) throw new Error('E2E_API_URL is required for Lead Activity test-data cleanup.');
});

test.afterAll(async ({ browser }) => {
  await deleteCreatedActivities(browser, createdIds);
});

async function openList(page: Page): Promise<void> {
  await page.goto('/business/crm/activities');
  await expect(page.getByTestId('lead-activity-list')).toBeVisible();
}

async function openCreateForm(page: Page): Promise<void> {
  await openList(page);
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  await expect(page).toHaveURL(/\/business\/crm\/activities\/create$/);
  await expect(page.getByTestId('lead-activity-create-form')).toBeVisible();
}

async function waitForCreate(page: Page): Promise<LeadActivityResponse> {
  const response = await page.waitForResponse(response =>
    response.request().method() === 'POST' && activityEndpoint.test(response.url()),
  );
  expect(response.ok(), `Lead Activity create returned HTTP ${response.status()}.`).toBeTruthy();
  return response.json() as Promise<LeadActivityResponse>;
}

function createdResponseId(body: LeadActivityResponse): number | undefined {
  return body.Id ?? body.id ?? body.data?.Id ?? body.data?.id;
}

async function fillValidActivity(page: Page, subject: string): Promise<void> {
  await selectFirstPrimeDropdownOption(page, 'LeadId');
  await selectFirstPrimeDropdownOption(page, 'ActivityType');
  await selectFirstPrimeDropdownOption(page, 'AssignedUserId');
  await page.getByTestId('lead-activity-subject').fill(subject);
  await page.getByTestId('lead-activity-description').fill('Automated customer leasing requirement follow-up.');
  await page.getByTestId('lead-activity-notes').fill('Created by Playwright E2E.');
  await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeEnabled();
}

test('TC-01 Navigate to Lead Activities: activity list loads successfully', async ({ page }) => {
  await openList(page);
});

test('TC-02 Click New Activity: creation form opens correctly', async ({ page }) => {
  await openCreateForm(page);
});

test('TC-03 Verify default field values: date fields are populated', async ({ page }) => {
  await openCreateForm(page);
  await expect(page.locator('#ActivityDateTime')).not.toHaveValue('');
  await expect(page.locator('#DueDateTime')).not.toHaveValue('');
  await expect(page.locator('#CompletedOn')).not.toHaveValue('');
});

test('TC-04 Submit an empty form: mandatory validation is displayed', async ({ page }) => {
  await openCreateForm(page);
  await page.getByTestId('lead-activity-create-form').evaluate((form: HTMLFormElement) => form.requestSubmit());
  await expect(page.locator('.p-message-error').filter({ hasText: 'validation failed' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeDisabled();
});

test('TC-05 Select an existing Lead: lead selection and dependent opportunity control are available', async ({ page }) => {
  await openCreateForm(page);
  const lead = await selectFirstPrimeDropdownOption(page, 'LeadId');
  expect(lead, 'The designated test environment must contain an active Lead.').not.toBe('');
  await expect(page.locator('#OpportunityId')).toBeVisible();
});

test('TC-06 Select Activity Type: configured activity types are selectable', async ({ page }) => {
  await openCreateForm(page);
  const activityType = await selectFirstPrimeDropdownOption(page, 'ActivityType');
  expect(activityType, 'The designated test environment must configure at least one Activity Type picklist value.').not.toBe('');
});

test('TC-07 Enter basic activity details: supported fields accept valid values', async ({ page }) => {
  await openCreateForm(page);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const scheduledDate = `${String(tomorrow.getDate()).padStart(2, '0')}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getFullYear()).slice(-2)}`;
  await page.getByTestId('lead-activity-subject').fill('Playwright customer follow-up');
  await page.getByTestId('lead-activity-description').fill('Automated test for customer leasing requirement follow-up.');
  await page.getByTestId('lead-activity-notes').fill('Normal priority; scheduled for follow-up.');
  await page.locator('#ActivityDateTime').fill(scheduledDate);
  await expect(page.getByTestId('lead-activity-subject')).toHaveValue('Playwright customer follow-up');
  await expect(page.getByTestId('lead-activity-description')).toHaveValue('Automated test for customer leasing requirement follow-up.');
  await expect(page.locator('#ActivityDateTime')).toHaveValue(scheduledDate);
});

test('TC-08 Select assigned user: configured users are selectable', async ({ page }) => {
  await openCreateForm(page);
  const user = await selectFirstPrimeDropdownOption(page, 'AssignedUserId');
  expect(user, 'The designated test environment must contain an active application user.').not.toBe('');
});

test('TC-09 Save activity: API creates one activity and returns its ID', async ({ page }) => {
  await openCreateForm(page);
  createdSubject = `${uniqueLeadName()} Customer Follow-up`;
  await fillValidActivity(page, createdSubject);

  const createResponse = waitForCreate(page);
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await confirmDialog(page, 'Save');
  const body = await createResponse;
  createdId = createdResponseId(body);
  expect(createdId, 'Lead Activity create response must return the new ID for verification and cleanup.').toBeTruthy();
  createdIds.push(createdId!);
  await expect(page).toHaveURL(/\/business\/crm\/activities$/);
});

test('TC-10 Verify created activity in list: the new record appears for its selected Lead', async ({ page }) => {
  expect(createdId, 'TC-09 must create an activity before list verification.').toBeTruthy();
  const detailResponse = page.waitForResponse(response => response.request().method() === 'GET' && new RegExp(`/api/LeadActivitys/${createdId}(?:\\?|$)`, 'i').test(response.url()));
  await page.goto(`/business/crm/activities/view/${createdId}`);
  const detailBody = await (await detailResponse).json() as { data?: { LeadId: number | string; LeadActivityId: string } };
  expect(detailBody.data, 'The created Lead Activity detail API response is missing.').toBeTruthy();
  createdLeadId = detailBody.data!.LeadId;
  createdActivityIdentifier = detailBody.data!.LeadActivityId;

  const listResponse = page.waitForResponse(response =>
    response.request().method() === 'POST' && /\/api\/LeadActivitys\/search$/i.test(response.url()),
  );
  await openList(page);
  await listResponse;
  await page.getByTestId('lead-activity-search').fill(String(createdLeadId));
  const filteredResponse = page.waitForResponse(response =>
    response.request().method() === 'POST' && /\/api\/LeadActivitys\/search$/i.test(response.url()),
  );
  await page.getByTestId('lead-activity-search-submit').click();
  const listBody = await (await filteredResponse).json() as { data?: { Records?: Array<{ Id: number; LeadActivityId: string }> } };
  const created = listBody.data?.Records?.find(record => record.Id === createdId);
  expect(created, 'The created Lead Activity was not returned by the list API.').toBeTruthy();
  await expect(page.getByTestId('lead-activity-table')).toContainText(createdActivityIdentifier);
});

test('TC-11 Open created activity: saved values match the submitted subject', async ({ page }) => {
  expect(createdId, 'TC-09 must create an activity before detail verification.').toBeTruthy();
  const load = page.waitForResponse(response => response.request().method() === 'GET' && new RegExp(`/api/LeadActivitys/${createdId}(?:\\?|$)`, 'i').test(response.url()));
  await page.goto(`/business/crm/activities/view/${createdId}`);
  const response = await load;
  expect(response.ok()).toBeTruthy();
  await expect(page.getByText(createdSubject, { exact: true })).toBeVisible();
});

test('TC-12 Cancel activity creation: no create request is made and the form closes', async ({ page }) => {
  await openCreateForm(page);
  await page.getByTestId('lead-activity-subject').fill('Activity that must not be saved');
  let createRequests = 0;
  page.on('request', request => { if (request.method() === 'POST' && activityEndpoint.test(request.url())) createRequests++; });
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await confirmDialog(page, 'Yes');
  expect(createRequests).toBe(0);
  await expect(page).toHaveURL(/\/business\/crm\/activities$/);
});

test('TC-13 Verify duplicate submission prevention: one confirmation produces one create request', async ({ page }) => {
  await openCreateForm(page);
  await fillValidActivity(page, `${uniqueLeadName()} Duplicate prevention`);
  const responses: LeadActivityResponse[] = [];
  page.on('response', async response => {
    if (response.request().method() === 'POST' && activityEndpoint.test(response.url()) && response.ok()) {
      responses.push(await response.json() as LeadActivityResponse);
    }
  });
  await page.getByRole('button', { name: 'Save', exact: true }).dblclick();
  await confirmDialog(page, 'Save');
  await expect.poll(() => responses.length).toBe(1);
  const id = createdResponseId(responses[0]);
  expect(id, 'Duplicate-submission test create response must return an ID for cleanup.').toBeTruthy();
  createdIds.push(id!);
});

test('TC-14 Verify API and console errors: form loading has no failures', async ({ page }) => {
  const pageErrors: string[] = [];
  const apiFailures: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('response', response => {
    if (/\/api\/(Leads|ApplicationUsers|LeadActivitys)/i.test(response.url()) && response.status() >= 400) {
      apiFailures.push(`${response.status()} ${response.url()}`);
    }
  });
  await openCreateForm(page);
  expect(apiFailures, `Unexpected create-form API failures: ${apiFailures.join('; ')}`).toEqual([]);
  expect(pageErrors, `Unexpected browser runtime errors: ${pageErrors.join('; ')}`).toEqual([]);
});
