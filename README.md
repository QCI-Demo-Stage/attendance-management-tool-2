# Attendance Management Tool 2 — Web client and reference auth API

React (Vite + TypeScript) frontend for the Attendance Management Tool 2, plus a
**reference Node.js authentication API** used for local development and as a
blueprint for production services.

## Features

### Web client

- Responsive sign-in screen with a clear **employee vs. administrator** choice,
  visible focus styles, skip link, labeled fields, hints, and `aria-live`
  announcements for server errors.
- Session handling via `sessionStorage`, bearer token on logout, optional
  **session refresh** via `GET /api/auth/session` after reload, and role-aware
  copy after sign-in.
- REST helpers for `POST /api/auth/login`, `POST /api/auth/logout`, and
  `GET /api/auth/session` (see `.env.example`).

### Reference authentication API (`server/`)

- **bcrypt** password hashing (`bcryptjs`, work factor 12), **JWT** access tokens
  (HS256, short-lived), and **server-side logout** via JWT `jti` revocation in
  SQLite.
- **Input validation** with Zod, **Helmet** security headers, **CORS** allowlist
  for dev origins, and **rate limiting** on login.
- **Parameterized SQL** only (`better-sqlite3`) to mitigate SQL injection.

Full endpoint contracts and threat notes live in
[`docs/AUTH_API.md`](docs/AUTH_API.md).

## Local development

1. Copy `.env.example` to `.env` and set at least `JWT_SECRET` (16+ characters).
2. Optionally set `SEED_*` variables so the first server start creates demo
   users (passwords must include uppercase, lowercase, and a digit, minimum 8
   characters, no leading/trailing spaces).
3. Run the API and the Vite dev server in two terminals:

```bash
npm run server   # http://localhost:3001
npm run dev      # http://localhost:5173 — proxies /api to the API
```

With an empty `VITE_API_BASE_URL`, the browser calls `/api/...` on the Vite
origin, which forwards to port **3001**.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Local Vite dev server (`http://localhost:5173`). |
| `npm run server` | Reference auth API (`http://localhost:3001`, reads `.env`). |
| `npm run build` | Typecheck and production bundle (client only). |
| `npm run lint` | ESLint across TypeScript sources. |
| `npm test` | Vitest (client + server suites). |
| `npm run test:watch` | Vitest watch mode. |
| `npm run test:coverage` | Vitest with V8 coverage report. |
| `npm run test:e2e` | Cypress end-to-end tests (starts Vite automatically). |

Testing notes and recent backend results live in [`docs/TESTING.md`](docs/TESTING.md).

## Visual design deliverables

Wireframes and high-fidelity mockups from the product design workstream should be
linked here once they are available in your design repository or Figma
workspace; implementation follows common WCAG-oriented patterns (contrast,
structure, keyboard support) in the meantime.
