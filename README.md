# Attendance Management Tool 2 — Web client

React (Vite + TypeScript) frontend for the Attendance Management Tool 2. This
branch focuses on an **accessible login and logout experience** for both
employees and administrators, with REST integration points for backend
authentication.

## Features

- Responsive sign-in screen with a clear **employee vs. administrator** choice,
  visible focus styles, skip link, labeled fields, hints, and `aria-live`
  announcements for server errors.
- Session handling via `sessionStorage`, bearer token on logout, and role-aware
  copy after sign-in.
- REST clients targeting `POST {VITE_API_BASE_URL}/api/auth/login` and
  `POST {VITE_API_BASE_URL}/api/auth/logout` (see `.env.example`).

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Local Vite dev server (`http://localhost:5173`). |
| `npm run build` | Typecheck and production bundle. |
| `npm run lint` | ESLint across the workspace. |
| `npm test` | Vitest unit/integration tests. |
| `npm run test:e2e` | Cypress end-to-end tests (starts the dev server automatically). |

Testing notes and coverage guidance live in [`docs/TESTING.md`](docs/TESTING.md).

## Visual design deliverables

Wireframes and high-fidelity mockups from the product design workstream should be
linked here once they are available in your design repository or Figma
workspace; implementation follows common WCAG-oriented patterns (contrast,
structure, keyboard support) in the meantime.
