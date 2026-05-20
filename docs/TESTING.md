# Testing (client, API, and end-to-end)

This project uses **Vitest** with Testing Library for the React client and
**Vitest in a Node environment** for the reference authentication API. Cypress
covers full login and logout journeys in a real browser.

## Commands

| Command | Purpose |
| --- | --- |
| `npm test` | Run all Vitest suites once (CI default). |
| `npm run test:watch` | Re-run tests on file changes during development. |
| `npm run test:coverage` | Run Vitest with V8 coverage (HTML report under `coverage/`). |
| `npm run test:e2e` | Start the dev server, run Cypress headless, then shut down. |
| `npm run cypress:open` | Open the Cypress interactive runner (manual debugging). |

## Client (Vitest + Testing Library)

- **API helpers:** parsing error bodies from failed authentication responses.
- **Login flow:** client-side validation (including password policy), successful
  employee and administrator logins (including navigation to the home route), and
  surfacing API errors in an `aria-live` region.
- **Logout:** invoking the logout endpoint with the stored bearer token and
  clearing the browser session.
- **Session bootstrap:** `AuthProvider` validates a restored token via
  `getSession` when `LogoutButton` tests preload `sessionStorage` (mocked
  network).

## Reference authentication API (Vitest, Node)

Suites under `server/` exercise the Express stack with **supertest** and an
in-memory SQLite database:

- **Unit:** password policy rules (`server/lib/validation.unit.test.mjs`).
- **Integration:** login success and failure envelopes, role mismatch handling
  (always `401` with a generic message), SQL-injection-shaped input rejected at
  validation, JWT session round-trip, and logout revocation blocking further
  `GET /api/auth/session` calls (`server/auth.integration.test.mjs`).

Security-related expectations are documented in [`docs/AUTH_API.md`](AUTH_API.md).

## Cypress (E2E)

Cypress exercises **login and logout** journeys against a running Vite server,
with `cypress-axe` checks on the login view (WCAG 2.0 Level A and AA rules) and
again after a successful employee login on the home view. Network calls are
stubbed with `cy.intercept`, including a 401 path with a JSON `message` field
to confirm error feedback.

## Latest results (branch `tymeline-aesecure-backend-authentication-fe0a`)

| Command | Result |
| --- | --- |
| `npm test` | 5 files, 18 tests, all passing. |
| `npm run test:e2e` | 1 Cypress spec, 4 tests, all passing (Electron, headless). |
| `npm run test:coverage` | Aggregate **~76%** statements / **~78%** lines (V8); server route module ~71% statements; `src/api/auth.ts` remains lower because most paths are covered via higher-level UI mocks rather than direct `fetch` tests. |

Re-run `npm run test:coverage` before release to refresh the HTML report under
`coverage/`.
