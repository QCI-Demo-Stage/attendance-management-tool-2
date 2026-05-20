# Automated testing — login and logout UI

This document summarizes the automated coverage for the authentication UI and how to run it.

## Tooling

| Layer | Tooling | Notes |
|-------|-----------|-------|
| Unit / component | Vitest + Testing Library | Deliberately Jest-compatible `describe` / `it` / `expect` usage; DOM assertions use `@testing-library/jest-dom`. |
| Accessibility (unit) | `jest-axe` | Runs axe checks against rendered markup for the login form smoke case. |
| End-to-end | Cypress + Testing Library commands + `cypress-axe` | Exercises real navigation, API interception, and axe scans on login and post-login dashboard views. |

## Suites

1. **`src/components/LoginForm.test.tsx`**
   - Client-side validation for empty fields, invalid email, and password length.
   - Successful employee and administrator submissions with mocked `loginApi`, asserting payloads include the selected role.
   - API failure messaging through the polite live region.
   - `jest-axe` regression for the initial login markup.

2. **`src/components/LogoutButton.test.tsx`**
   - Confirms `logoutApi` is invoked with the stored token, session storage is cleared, and the router returns to `/login`.

3. **`cypress/e2e/auth.cy.ts`**
   - Login screen `cy.checkA11y()` baseline.
   - Happy-path employee login + dashboard axe pass + logout round trip with network stubs.
   - Administrator role selection end state (badge + copy).
   - HTTP 401 path with JSON `message` surfaced to the user.

## Running tests

```bash
npm test                 # Vitest (headless)
npm run test:coverage    # Vitest + HTML/text coverage under coverage/
npm run test:e2e         # Dev server + Cypress run (requires a free 5173 port)
npm run cypress:open     # GUI runner — pair with `npm run dev`
```

## Latest results

The following was last observed in this repository’s CI workspace: Vitest unit tests **7 passed**; Cypress e2e **4 passed**; V8 statement coverage for instrumented `src/**` files was approximately **65%** (higher for `LoginForm` and auth context; routing and pages are covered primarily by Cypress rather than unit tests).

Execute the commands above in CI or locally before release. This repository does not commit historical run logs; treat the most recent local or pipeline output as authoritative.
