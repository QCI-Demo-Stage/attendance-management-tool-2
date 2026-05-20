# Login / logout UI — automated testing

## Unit tests (Vitest)

**Location:** `src/**/*.test.tsx`

**Scope:**

- `LoginForm`: empty-submit validation messages; successful submit calls `login` with email, password, and selected `portal` (`employee` | `administrator`).
- `LogoutButton`: invokes `logout` with the stored token, clears session storage, and navigates to `/login`.

**Command:** `npm test`

**Runner:** Vitest uses the same `describe` / `it` / `expect` style as Jest, with `@testing-library/react` and `jsdom` for component behavior.

## End-to-end tests (Cypress)

**Location:** `cypress/e2e/auth.cy.ts`

**Scope:**

- Login validation messages (empty fields).
- `axe-core` checks via `cypress-axe` on the login view (with `color-contrast` disabled in CI to reduce false positives from the marketing-style palette while keeping structural rules enabled).
- Administrator portal selection: intercepted `POST **/api/auth/login` returns a user whose `role` matches `portal`; post-login badge and sign-out flow; `POST **/api/auth/logout` intercepted.
- API error surface: `401` with `{ "message": "Invalid credentials" }` is shown in a live region (`role="alert"`).

**Command:** `npm run e2e` (starts Vite, runs Cypress headless).

## Latest results (local)

- Vitest: all component tests passing.
- Cypress: all specs in `auth.cy.ts` passing against intercepted network calls (no live backend required for CI-style runs).
