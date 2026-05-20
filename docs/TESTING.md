# Login / logout UI — automated testing

This document summarizes automated coverage for the authentication UI delivered in this story.

## Unit tests (Jest + Testing Library)

Command: `npm test`

Coverage highlights:

- **`src/api/authClient.test.ts`**: verifies JSON payloads, successful parsing, structured 401 errors, and bearer-token logout headers.
- **`src/components/LoginForm.test.tsx`**: validates required-field messaging, email format checks, password length checks, and ensures the selected role is included in the outbound login request body.
- **`src/pages/LoginPage.test.tsx`**: verifies post-login navigation for both employee and administrator roles.
- **`src/components/LogoutButton.test.tsx`**: verifies the logout request is issued with the stored bearer token and that the local session key is cleared afterward.

Supporting test infrastructure:

- **`jest.polyfills.ts`**: provides a minimal `Response` implementation for `new Response(...)` in tests (Jest’s jsdom runtime does not always ship it).
- **`jest.setup.ts`**: installs `@testing-library/jest-dom`, resets `global.fetch` as a Jest mock per test, and sets `__AMT2_API_BASE_URL_OVERRIDE__` so `getApiBaseUrl()` never evaluates bundler-only symbols during unit tests.

## End-to-end tests (Cypress + cypress-axe)

Command: `npm run test:e2e`

This uses `start-server-and-test` to boot Vite on `http://localhost:5173`, then runs Cypress headlessly.

Coverage highlights:

- **Axe checks** (`cy.injectAxe()` + `cy.checkA11y`) on the login screen and after navigation to the employee workspace.
- **Validation UX** for empty submission.
- **Happy path** employee login + logout with `cy.intercept` stubs for `/api/auth/login` and `/api/auth/logout`.
- **Administrator path** with a forced API error to confirm the alert region surfaces the server message.

## Build-time typecheck

Command: `npm run build`

Runs `tsc --noEmit` against application sources (test files are excluded from this project `tsconfig.json` to keep production typechecking focused), then `vite build`.

## Latest results (agent run)

- `npm test`: **pass**
- `npm run build`: **pass**
- `npm run test:e2e`: **pass** (4 Cypress tests)
