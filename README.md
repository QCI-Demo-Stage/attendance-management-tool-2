# Attendance Management Tool 2 — authentication UI

This package contains the **accessible, responsive sign-in and sign-out experience** for the Attendance Management Tool 2. It targets employees and administrators with a clear portal choice, field-level validation, server error feedback, and a role-specific dashboard shell after authentication.

## Requirements

- Node.js 20+ (CI uses Node 22)

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Vite on `http://localhost:5173` |
| `npm run build` | Typecheck and production build |
| `npm run lint` | ESLint |
| `npm test` | Jest unit and component tests |
| `npm run test:coverage` | Jest with coverage report |
| `npm run test:e2e` | Start the dev server, then run Cypress headlessly |
| `npm run cypress:open` | Interactive Cypress (run `npm run dev` separately) |

## Configuration

Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` when the API is not served from the same origin (omit or leave empty to use same-origin `/api/...`).

During local development, `vite.config.ts` proxies `/api` to `http://localhost:3000` by default (override with `VITE_API_PROXY_TARGET` if needed).

## API contract (REST)

The UI expects the following JSON endpoints relative to `VITE_API_BASE_URL` (or the site origin):

### `POST /api/auth/login`

Request body:

```json
{
  "email": "user@company.example",
  "password": "string",
  "role": "employee | administrator"
}
```

Success `200` body:

```json
{
  "token": "string",
  "user": {
    "id": "string",
    "email": "string",
    "role": "employee | administrator"
  }
}
```

Error responses should include JSON `{ "message": "human-readable reason" }` when possible (for example `401`).

### `POST /api/auth/logout`

Called with header `Authorization: Bearer <token>`. Failures are treated as best-effort; the client session is always cleared after sign-out.

## Accessibility

- Skip link to `#main-content`
- Distinct copy and visual treatment for employee vs administrator portals
- Error summary with `role="alert"` and in-summary links to invalid fields
- `aria-invalid`, `aria-describedby`, and `aria-busy` where appropriate
- Keyboard-operable portal selector (`radiogroup`)

## Documentation

See `docs/TESTING.md` for automated test coverage and how results are produced.
