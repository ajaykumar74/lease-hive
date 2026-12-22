# LeaseHive Playwright E2E tests

This suite reuses the repository's existing `@playwright/test` dependency and runs Chromium by default. Tests are organised by user-facing module:

| Module | Coverage |
| --- | --- |
| `specs/auth` | successful login, rejected credentials, logout |
| `specs/dashboard` | authenticated CRM dashboard load |
| `specs/navigation` | menu navigation to lead listing |
| `specs/crm` | lead validation, creation, listing verification, exact-ID cleanup |

## Configure a non-production test environment

Copy `.env.e2e.example` to the ignored `.env.e2e`, place real credentials in a secret store or shell environment, and run Playwright. The framework automatically loads the local `.env.e2e` file with Node's built-in environment loader; CI can instead provide the same variables as protected environment secrets. Credentials are never committed.

At minimum set `E2E_BASE_URL`, `E2E_API_URL`, `E2E_ENVIRONMENT`, `E2E_TENANT_ADMIN_USERNAME`, and `E2E_TENANT_ADMIN_PASSWORD`. `E2E_AUTH_ROLES` may contain a comma-separated set of supported roles (`tenant-admin`, `sales-executive`, `credit-analyst`); setup saves one authenticated state per role under ignored `playwright/.auth/`.

Lead creation is disabled by default. Set `E2E_ENABLE_MUTATION_TESTS=true` only for local, development, test, or QA environments. The test captures the returned lead ID and deletes only that record in cleanup. The safety guard rejects a production environment name or a production-like hostname.

## Run

```powershell
npx playwright install chromium       # once on a developer/CI machine if the browser binary is absent
npm run e2e                           # full headless Chromium regression
npm run e2e:auth                      # authentication module
npm run e2e:navigation                # navigation module
npm run e2e:crm                       # CRM module
npm run e2e:ui                        # Playwright UI Mode
npm run e2e:report                    # latest HTML report
```

Set `E2E_HEADED=true` for local visual troubleshooting. Failures retain a screenshot, trace, video, and HTML report. See the repository-root `AGENTS.md` for locator, session, credential, and cleanup conventions.
