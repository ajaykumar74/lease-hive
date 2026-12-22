# E2E testing conventions

Playwright tests live under `e2e/specs/<module>/`. Keep one business area per folder and name tests for observable user outcomes.

## Safe execution

- Use only a local, development, test, or QA environment. The E2E configuration rejects `production` environments and production-like hostnames.
- Never point `E2E_BASE_URL` at production. Do not run destructive, financial, or irreversible scenarios against production data.
- Credentials belong in CI secret variables or the ignored `.env.e2e` file. Use `.env.e2e.example` only as a variable-name template; do not hardcode passwords.
- `E2E_ENABLE_MUTATION_TESTS=true` is required for data-changing tests. Every created lead has a unique `E2E Lead` marker and is deleted by its exact API-returned ID in `afterAll`.

## Locators and helpers

- Prefer role, label, and visible text locators. Never use generated PrimeNG IDs such as `pn_id_675`, CSS implementation details, or `nth()` unless no semantic alternative exists.
- Add a narrowly scoped `data-testid` only when the UI has no stable accessible identity. Test IDs are stable contracts, not styling hooks.
- Reuse `e2e/helpers/primeng.ts` for PrimeNG dropdowns, dialogs, forms, date fields, tables, and notifications. Extend it before duplicating component-specific waiting logic.

## Sessions and roles

- `global.setup.ts` logs in each role named in `E2E_AUTH_ROLES` once and stores an ignored state file in `playwright/.auth`.
- Reuse a session with `test.use({ storageState: storageStatePath('<role>') })`. Add new roles in `e2e/support/e2e-config.ts` and map them to explicit environment-variable names.
- The dedicated successful-login and logout tests may perform their own login; ordinary authenticated tests must reuse stored state.

## Commands

- `npm run e2e` — complete Chromium regression, headless by default.
- `npm run e2e:auth`, `npm run e2e:navigation`, `npm run e2e:crm` — module runs.
- `npm run e2e:ui` — Playwright UI Mode.
- `npm run e2e:report` — open the latest HTML report.

Use `E2E_HEADED=true` only for local troubleshooting. Failures retain screenshots, traces, videos, and the HTML report under ignored Playwright output folders.
