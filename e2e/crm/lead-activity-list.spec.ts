import { expect, Page, test } from '@playwright/test';
import { storageStatePath } from '../support/e2e-config';

interface LeadActivity {
  Id: number;
  LeadActivityId: string;
  LeadId: number | string;
  OpportunityId: number | string;
  ActivityType: string;
  RecordStatus: string;
}

interface ActivitySearchResult {
  Records: LeadActivity[];
  TotalRecords: number;
}

const activitySearchEndpoint = /\/api\/LeadActivitys\/search(?:\?.*)?$/i;

test.use({ storageState: storageStatePath('tenant-admin') });

async function waitForActivitySearch(page: Page): Promise<ActivitySearchResult> {
  const response = await page.waitForResponse(response =>
    response.request().method() === 'POST' && activitySearchEndpoint.test(response.url()),
  );
  expect(response.ok(), `Lead Activities search returned HTTP ${response.status()}.`).toBeTruthy();
  const body = await response.json() as { data?: ActivitySearchResult };
  expect(body.data, 'Lead Activities response did not contain data.').toBeTruthy();
  return body.data!;
}

async function openList(page: Page): Promise<ActivitySearchResult> {
  const search = waitForActivitySearch(page);
  await page.goto('/business/crm/activities');
  await expect(page.getByTestId('lead-activity-list')).toBeVisible();
  return search;
}

async function search(page: Page, value: string): Promise<ActivitySearchResult> {
  await page.getByTestId('lead-activity-search').fill(value);
  const response = waitForActivitySearch(page);
  await page.getByTestId('lead-activity-search-submit').click();
  return response;
}

async function clearSearch(page: Page): Promise<ActivitySearchResult> {
  const response = waitForActivitySearch(page);
  await page.getByTestId('lead-activity-search-clear').click();
  return response;
}

function requireActivityData(result: ActivitySearchResult): LeadActivity[] {
  expect(result.TotalRecords, 'QA activity data is required; the Lead Activities endpoint returned no records.').toBeGreaterThan(0);
  expect(result.Records, 'QA activity data is required; the first activity page was empty.').not.toHaveLength(0);
  return result.Records;
}

async function expectActivitiesRendered(page: Page, records: LeadActivity[]): Promise<void> {
  for (const record of records) {
    await expect(page.getByTestId('lead-activity-table')).toContainText(String(record.LeadActivityId));
  }
}

async function recordCount(page: Page): Promise<number> {
  const text = await page.getByTestId('lead-activity-record-count').locator('strong').textContent();
  return Number(text?.trim());
}

function visibleSidebarControl(page: Page, name: string) {
  return page.getByRole('button', { name, exact: true });
}

function requireMultiplePages(result: ActivitySearchResult): void {
  expect(result.TotalRecords, 'QA activity data must contain more than 10 matching records to validate pagination.').toBeGreaterThan(10);
}

function paginationButton(page: Page, name: RegExp) {
  return page.getByRole('button', { name });
}

test('TC-01 Navigate to Lead Activities: the page loads successfully', async ({ page }) => {
  await openList(page);
  await expect(page).toHaveURL(/\/business\/crm\/activities$/);
  await expect(page.getByTestId('lead-activity-list')).toBeVisible();
});

test('TC-02 Verify list loading: API records, columns, and count are displayed', async ({ page }) => {
  const result = await openList(page);
  const records = requireActivityData(result);

  for (const column of ['id', 'lead-id', 'opportunity-id', 'record-status']) {
    await expect(page.getByTestId(`lead-activity-column-${column}`)).toBeVisible();
  }
  await expect(recordCount(page)).resolves.toBe(result.TotalRecords);
  await expectActivitiesRendered(page, records);
});

test('TC-03 Search with valid text: matching Lead IDs are returned and displayed', async ({ page }) => {
  const records = requireActivityData(await openList(page));
  const term = String(records[0].LeadId);
  const result = await search(page, term);

  expect(result.TotalRecords).toBeGreaterThan(0);
  expect(result.Records.every(record => String(record.LeadId).includes(term))).toBeTruthy();
  await expectActivitiesRendered(page, result.Records);
});

test('TC-04 Search with partial text: relevant Lead IDs are returned and displayed', async ({ page }) => {
  const records = requireActivityData(await openList(page));
  const fullValue = String(records[0].LeadId);
  expect(fullValue.length, 'QA data must contain a Lead ID with at least two characters for partial-search coverage.').toBeGreaterThan(1);
  const term = fullValue.slice(0, -1);
  const result = await search(page, term);

  expect(result.TotalRecords).toBeGreaterThan(0);
  expect(result.Records.every(record => String(record.LeadId).includes(term))).toBeTruthy();
  await expectActivitiesRendered(page, result.Records);
});

test('TC-05 Search with non-existing text: an empty-state message is displayed', async ({ page }) => {
  const result = await openList(page);
  const noMatch = `E2E-NO-ACTIVITY-${Date.now()}`;
  const filtered = await search(page, noMatch);

  expect(filtered.TotalRecords).toBe(0);
  await expect(page.getByText('No lead activities found', { exact: true })).toBeVisible({ timeout: 5_000 });
  await expect(recordCount(page)).resolves.toBe(0);
  expect(result.TotalRecords).toBeGreaterThanOrEqual(0);
});

test('TC-06 Clear search: the default API result set is restored', async ({ page }) => {
  const initial = await openList(page);
  const records = requireActivityData(initial);
  await search(page, String(records[0].LeadId));
  const restored = await clearSearch(page);

  expect(restored.TotalRecords).toBe(initial.TotalRecords);
  await expect(recordCount(page)).resolves.toBe(restored.TotalRecords);
  await expectActivitiesRendered(page, restored.Records);
});

test('TC-07 Click Refresh: a fresh search response is rendered', async ({ page }) => {
  await openList(page);
  const refreshed = waitForActivitySearch(page);
  await page.getByRole('button', { name: 'Refresh', exact: true }).click();
  const result = await refreshed;

  await expect(recordCount(page)).resolves.toBe(result.TotalRecords);
  await expectActivitiesRendered(page, result.Records);
});

test('TC-08 Open filter panel: all configured filter controls are displayed', async ({ page }) => {
  await openList(page);
  await expect(visibleSidebarControl(page, 'Filter activities')).toBeVisible({ timeout: 5_000 });
  await visibleSidebarControl(page, 'Filter activities').click();
  await expect(page.getByLabel('Lead ID filter', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Activity Type filter', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Record Status filter', { exact: true })).toBeVisible();
});

test('TC-09 Apply individual filters: filtered results match the selected filter', async ({ page }) => {
  const records = requireActivityData(await openList(page));
  await visibleSidebarControl(page, 'Filter activities').click();
  const leadId = String(records[0].LeadId);
  await page.getByLabel('Lead ID filter', { exact: true }).fill(leadId);
  const response = waitForActivitySearch(page);
  await visibleSidebarControl(page, 'Apply filters').click();
  const result = await response;

  expect(result.TotalRecords).toBeGreaterThan(0);
  expect(result.Records.every(record => String(record.LeadId).includes(leadId))).toBeTruthy();
  await expectActivitiesRendered(page, result.Records);
});

test('TC-10 Apply multiple filters: results satisfy all selected filters', async ({ page }) => {
  const records = requireActivityData(await openList(page));
  const source = records.find(record => Boolean(record.ActivityType));
  expect(source, 'QA activity data must include an Activity Type to validate multiple filters.').toBeTruthy();
  await visibleSidebarControl(page, 'Filter activities').click();
  await page.getByLabel('Lead ID filter', { exact: true }).fill(String(source!.LeadId));
  await page.getByLabel('Activity Type filter', { exact: true }).fill(source!.ActivityType);
  const response = waitForActivitySearch(page);
  await visibleSidebarControl(page, 'Apply filters').click();
  const result = await response;

  expect(result.TotalRecords).toBeGreaterThan(0);
  expect(result.Records.every(record =>
    String(record.LeadId).includes(String(source!.LeadId)) && record.ActivityType.includes(source!.ActivityType),
  )).toBeTruthy();
});

test('TC-11 Clear filters: default list is restored', async ({ page }) => {
  const initial = await openList(page);
  const records = requireActivityData(initial);
  await visibleSidebarControl(page, 'Filter activities').click();
  await page.getByLabel('Lead ID filter', { exact: true }).fill(String(records[0].LeadId));
  let response = waitForActivitySearch(page);
  await visibleSidebarControl(page, 'Apply filters').click();
  await response;
  response = waitForActivitySearch(page);
  await visibleSidebarControl(page, 'Clear filters').click();
  const restored = await response;

  expect(restored.TotalRecords).toBe(initial.TotalRecords);
  await expect(recordCount(page)).resolves.toBe(restored.TotalRecords);
});

test('TC-12 Search with filters applied: results satisfy search and filters', async ({ page }) => {
  const records = requireActivityData(await openList(page));
  const source = records.find(record => Boolean(record.ActivityType));
  expect(source, 'QA activity data must include an Activity Type to validate combined search and filter coverage.').toBeTruthy();
  await visibleSidebarControl(page, 'Filter activities').click();
  await page.getByLabel('Activity Type filter', { exact: true }).fill(source!.ActivityType);
  let response = waitForActivitySearch(page);
  await visibleSidebarControl(page, 'Apply filters').click();
  await response;
  const result = await search(page, String(source!.LeadId));

  expect(result.TotalRecords).toBeGreaterThan(0);
  expect(result.Records.every(record =>
    String(record.LeadId).includes(String(source!.LeadId)) && record.ActivityType.includes(source!.ActivityType),
  )).toBeTruthy();
});

test('TC-13 Navigate to next page: the next result set is displayed', async ({ page }) => {
  const initial = await openList(page);
  requireMultiplePages(initial);
  const response = waitForActivitySearch(page);
  await paginationButton(page, /next page/i).click();
  const nextPage = await response;
  expect(nextPage.Records.map(record => record.Id)).not.toEqual(initial.Records.map(record => record.Id));
});

test('TC-14 Navigate to previous page: the previous result set is restored', async ({ page }) => {
  const initial = await openList(page);
  requireMultiplePages(initial);
  let response = waitForActivitySearch(page);
  await paginationButton(page, /next page/i).click();
  await response;
  response = waitForActivitySearch(page);
  await paginationButton(page, /previous page/i).click();
  const previousPage = await response;
  expect(previousPage.Records.map(record => record.Id)).toEqual(initial.Records.map(record => record.Id));
});

test('TC-15 Navigate to first and last page: pagination state is available', async ({ page }) => {
  const initial = await openList(page);
  requireMultiplePages(initial);
  let response = waitForActivitySearch(page);
  await paginationButton(page, /last page/i).click();
  const lastPage = await response;
  expect(lastPage.Records.length).toBeGreaterThan(0);
  response = waitForActivitySearch(page);
  await paginationButton(page, /first page/i).click();
  const firstPage = await response;
  expect(firstPage.Records.map(record => record.Id)).toEqual(initial.Records.map(record => record.Id));
});

test('TC-16 Change page size: a page-size selector is displayed', async ({ page }) => {
  await openList(page);
  const pageSize = page.getByTestId('lead-activity-paginator').getByRole('combobox');
  await expect(pageSize).toBeVisible();
  await pageSize.click();
  const response = waitForActivitySearch(page);
  await page.getByRole('option', { name: '20', exact: true }).click();
  const result = await response;
  expect(result.Records.length).toBeLessThanOrEqual(20);
});

test('TC-17 Verify total record count: UI count matches the API response', async ({ page }) => {
  const result = await openList(page);
  await expect(recordCount(page)).resolves.toBe(result.TotalRecords);
});

test('TC-18 Search from a later page: pagination resets or adjusts', async ({ page }) => {
  const initial = await openList(page);
  requireMultiplePages(initial);
  let response = waitForActivitySearch(page);
  await paginationButton(page, /next page/i).click();
  await response;
  const term = String(initial.Records[0].LeadId);
  const result = await search(page, term);
  expect(result.Records.every(record => String(record.LeadId).includes(term))).toBeTruthy();
  await expect(paginationButton(page, /previous page/i)).toBeDisabled();
});

test('TC-19 Sort supported columns: ID order matches the active sort direction', async ({ page }) => {
  const records = requireActivityData(await openList(page));
  const idColumn = page.getByTestId('lead-activity-column-id');
  const response = waitForActivitySearch(page);
  await idColumn.click();
  const sortedResponse = await response;
  await expect(idColumn).toHaveAttribute('aria-sort', /ascending|descending/);

  const direction = await idColumn.getAttribute('aria-sort');
  const expected = [...sortedResponse.Records]
    .sort((left, right) => direction === 'descending' ? right.Id - left.Id : left.Id - right.Id)
    .map(record => String(record.LeadActivityId));
  const actual = (await page.getByTestId('lead-activity-table').locator('tbody button').allTextContents())
    .map(value => value.trim())
    .filter(Boolean);
  expect(actual).toEqual(expected);
});

test('TC-20 Verify empty results: count is zero and no loading control is broken', async ({ page }) => {
  await openList(page);
  const result = await search(page, `E2E-NO-ACTIVITY-${Date.now()}`);

  expect(result.TotalRecords).toBe(0);
  await expect(recordCount(page)).resolves.toBe(0);
  await expect(page.getByText('No lead activities found', { exact: true })).toBeVisible();
  await expect(page.locator('p-progressspinner')).toHaveCount(0);
});

test('TC-21 Refresh with active filters: filter state is preserved or documented', async ({ page }) => {
  const records = requireActivityData(await openList(page));
  const leadId = String(records[0].LeadId);
  await visibleSidebarControl(page, 'Filter activities').click();
  await page.getByLabel('Lead ID filter', { exact: true }).fill(leadId);
  let response = waitForActivitySearch(page);
  await visibleSidebarControl(page, 'Apply filters').click();
  await response;
  response = waitForActivitySearch(page);
  await page.getByRole('button', { name: 'Refresh', exact: true }).click();
  const refreshed = await response;
  expect(refreshed.Records.every(record => String(record.LeadId).includes(leadId))).toBeTruthy();
});

test('TC-22 Verify API and console errors: activity loading has no failures', async ({ page }) => {
  const pageErrors: string[] = [];
  const apiFailures: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('response', response => {
    if (activitySearchEndpoint.test(response.url()) && response.status() >= 400) {
      apiFailures.push(`${response.status()} ${response.url()}`);
    }
  });

  await openList(page);
  expect(apiFailures, `Unexpected Lead Activities API failures: ${apiFailures.join('; ')}`).toEqual([]);
  expect(pageErrors, `Unexpected browser runtime errors: ${pageErrors.join('; ')}`).toEqual([]);
});
