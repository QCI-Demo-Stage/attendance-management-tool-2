# Automated testing — login and logout UI

This document records **what is covered**, **which tools run the checks**, and **how to reproduce** the latest results locally.

## Tooling

| Layer | Tool | Scope |
| --- | --- | --- |
| Unit / component | Jest + Testing Library | Validation helpers, HTTP client parsing, `LoginPage` behaviour with mocked network |
| End-to-end | Cypress + `@testing-library/cypress` + `cypress-axe` | Full sign-in and sign-out flows against a running Vite dev server, including axe checks on the initial login view |

## How to run

```bash
npm test
npm run test:e2e
```

`test:e2e` uses `start-server-and-test` to boot `npm run dev`, wait for `http://localhost:5173`, then run `cypress run`.

## Latest Jest coverage (statements)

Captured with `npm run test:coverage` on the development branch. Figures fluctuate slightly as components grow; re-run the command for an up-to-date table.

| Area | Approx. statement coverage |
| --- | ---: |
| All tracked sources | ~68% |
| `authClient.ts` | ~77% |
| `LoginPage.tsx` | ~92% |
| `loginValidation.ts` | ~93% |
| `AuthContext.tsx` | ~76% |

Several files (for example `App.tsx`, `ProtectedRoute.tsx`, and `DashboardPage.tsx`) are exercised primarily in Cypress rather than Jest, which keeps the Jest coverage aggregate lower while still protecting critical paths end-to-end.

## Cypress scenarios

The `cypress/e2e/login.cy.ts` spec includes:

1. **Empty submit** — validation summary and axe scan (critical / serious only) on `/login`.
2. **Employee session** — successful login intercept, administrator vs employee UI copy on the dashboard, then logout intercept and return to `/login`.
3. **Administrator session** — portal-specific heading and status region after login.
4. **Server error** — `401` with JSON `message` surfaced in the alert region.

## Notes

- Jest runs `src/api/authClient.test.ts` under the **Node** environment so `fetch` and `Response` match Node’s implementation; component tests continue to use **jsdom**.
- Vite-only `import.meta.env` reads live in `src/config/viteImportMetaEnv.ts`; Jest maps that module to `src/test/mocks/viteImportMetaEnv.ts` so tests do not need a bundler shim.
