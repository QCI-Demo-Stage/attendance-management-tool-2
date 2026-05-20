# Attendance Management Tool 2 (frontend)

Production-oriented React client for secure sign-in and sign-out flows. The interface distinguishes **employees** and **administrators**, surfaces validation and API errors accessibly, and calls REST endpoints under `/auth/login` and `/auth/logout`.

## Requirements

- Node.js 20 or newer

## Configuration

| Variable | Description |
|----------|-------------|
| `VITE_API_BASE_URL` | Optional origin for the API (no trailing slash). When empty, requests use the same origin as the app (for example proxied `/auth/*` routes). |

Copy `.env.example` to `.env.local` for local overrides.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Vite dev server |
| `npm run build` | Typecheck and production bundle |
| `npm run preview` | Preview the production build |
| `npm run lint` | ESLint |
| `npm test` | Vitest unit/component tests |
| `npm run test:coverage` | Vitest with V8 coverage |
| `npm run test:e2e` | Starts the dev server, runs Cypress headlessly |
| `npm run cypress:open` | Interactive Cypress runner (start `npm run dev` separately) |

## Authentication API contract

The UI expects JSON responses shaped like:

```json
{
  "token": "jwt-or-session-token",
  "user": {
    "id": "string",
    "email": "user@example.com",
    "role": "employee | administrator",
    "displayName": "Human-readable name"
  }
}
```

Error responses should include `{ "message": "Reason the user can understand" }` when possible.

See `TESTING.md` for automated test coverage notes.
