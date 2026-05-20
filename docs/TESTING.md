# Login and logout UI testing

This project uses **Vitest** with Testing Library for unit and integration-style
tests. Vitest exposes a Jest-compatible assertion API and works directly with the
Vite toolchain, which keeps configuration aligned with production builds.

## Commands

| Command | Purpose |
| --- | --- |
| `npm test` | Run all Vitest suites once (CI default). |
| `npm run test:watch` | Re-run tests on file changes during development. |
| `npm run test:coverage` | Run Vitest with V8 coverage (HTML report under `coverage/`). |
| `npm run test:e2e` | Start the dev server, run Cypress headless, then shut down. |
| `npm run cypress:open` | Open the Cypress interactive runner (manual debugging). |

## What is covered

- **API helpers:** parsing error bodies from failed authentication responses.
- **Login flow:** client-side validation, successful employee and administrator
  logins (including navigation to the home route), and surfacing API errors in
  an `aria-live` region.
- **Logout:** invoking the logout endpoint with the stored bearer token and
  clearing the browser session.

Cypress exercises full **login and logout** journeys against a running Vite
server, with `cypress-axe` checks on the login view (WCAG 2.0 Level A and AA
rules) and again after a successful employee login on the home view. Network
calls are stubbed with `cy.intercept`, including a 401 path with a JSON `message`
field to confirm error feedback.

## Latest results (local)

- `npm test` — all Vitest specs passing.
- `npm run test:e2e` — all Cypress specs passing (Electron, headless).

Re-run `npm run test:coverage` before release to refresh the numeric coverage
summary and HTML report. The most recent run on this branch reported roughly
**81% line coverage** overall (Vitest + V8), with the highest density on UI
components and pages; the raw `fetch` helpers in `src/api/auth.ts` are only
partially exercised because network calls are mocked in higher-level tests.
