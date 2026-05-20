# Attendance Management Tool 2 — frontend

React (Vite + TypeScript) client for secure sign-in and sign-out, with role-aware UI for **employees** and **administrators**, accessible form patterns, and REST integration with backend auth endpoints.

## API contract

Configure the API root with `VITE_API_BASE_URL` (see `.env.example`). Default when unset: `/api`.

| Method | Path | Body | Notes |
|--------|------|------|--------|
| `POST` | `/auth/login` | `{ "email": string, "password": string, "portal": "employee" \| "administrator" }` | Returns `{ "token": string, "user": { "id", "email", "role" } }`. Errors: JSON `{ "message": string }` or `{ "error": string }`. |
| `POST` | `/auth/logout` | _(none)_ | Sends `Authorization: Bearer <token>`. |

The `portal` field reflects the UI choice so the server can validate role-specific accounts; the returned `user.role` drives post-login UI.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Dev server (`127.0.0.1:5173`) |
| `npm run build` | Typecheck + production bundle |
| `npm test` | Vitest unit tests (Jest-compatible API) |
| `npm run e2e` | Dev server + Cypress headless |
| `npm run cypress:open` | Interactive Cypress |

## Documentation

- [Testing coverage and results](./docs/TESTING.md)
