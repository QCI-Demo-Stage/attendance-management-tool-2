# Attendance Management Tool 2 (frontend)

This repository contains a **Vite + React + TypeScript** single-page application focused on an **accessible, responsive sign-in and sign-out experience** for both **employees** and **administrators**.

## Features

- **Role-aware sign-in** using an explicit “Sign in as” control (employee vs administrator) with distinct post-login destinations and visual treatment.
- **Client-side validation** for email and password, plus **server error feedback** surfaced in an `aria-live` region with `role="alert"` for failures.
- **REST integration** with `POST /api/auth/login` and `POST /api/auth/logout` (Bearer token), with `VITE_API_BASE_URL` support for non–same-origin APIs.
- **Session persistence** in `sessionStorage` (cleared on sign-out) so refreshes keep the user signed in during a browser session.

## Local development

```bash
npm install
npm run dev
```

Then open `http://localhost:5173/login`.

### Environment variables

Copy `.env.example` to `.env.local` and adjust as needed:

- `VITE_API_BASE_URL` — optional absolute origin for the backend (for example `https://api.example.com`). When empty, auth requests are sent to the **same origin** as the UI (useful with a dev proxy).

## Quality gates

```bash
npm test          # Jest + Testing Library
npm run build     # Typecheck + production bundle
npm run test:e2e  # Cypress + cypress-axe (starts Vite automatically)
```

See `docs/TESTING.md` for what is covered and how results are produced.

## API contract (expected backend)

The UI expects JSON responses shaped like:

```json
{
  "accessToken": "string",
  "user": { "id": "string", "email": "string", "role": "employee|administrator" }
}
```

Errors may return `{ "message": "..." }` with a non-2xx HTTP status.

## Accessibility notes

- Skip link to `#main-content`
- Visible, labeled controls with `aria-invalid` / `aria-describedby` wiring for validation errors
- Keyboard-friendly role selection and focus management after failed submission
