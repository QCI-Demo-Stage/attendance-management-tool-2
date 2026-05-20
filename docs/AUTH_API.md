# Authentication API specification

This document defines the RESTful authentication surface consumed by the
Attendance Management Tool 2 web client and describes security constraints,
request/response schemas, and error handling.

## Base path and versioning

All endpoints are relative to the origin that serves the API. The reference
implementation mounts routes under `/api/auth`. Breaking changes should bump a
`/v2` prefix when multiple incompatible clients must coexist; today the client
targets the unversioned paths below.

## Transport and content type

- **HTTPS required in production.** Local development may use plain HTTP.
- **JSON only:** requests and responses use `application/json` unless noted.
- **UTF-8** encoding for all payloads.

## CORS and credentials

The browser client sends `credentials: "include"` so that future cookie-based
features (for example refresh tokens) can be adopted without CORS changes. For
Bearer-only flows the client stores the access token in `sessionStorage` and
sends `Authorization: Bearer <access_token>` on protected calls.

- **Allowed methods:** `GET`, `POST`, `OPTIONS` for the documented routes.
- **Allow credentials:** `true` when cookie-based auth is enabled; otherwise
  harmless if the API does not issue `Set-Cookie`.

## Authentication model

- **Access token:** short-lived JWT (default 15 minutes in the reference server).
- **Logout:** server-side revocation of the token `jti` (JWT ID) so replay after
  logout fails even before natural expiry.
- **Password storage:** bcrypt hashes at work factor 12 in the reference server
  (`bcryptjs` for portability). Argon2id is an acceptable alternative where
  native bindings are available.

## Endpoints

### `POST /api/auth/login`

Authenticates a user by email and password and returns an access token plus a
minimal user profile. The selected **role** in the body must match the user’s
stored role (employees cannot claim administrator, and vice versa).

**Request body**

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `email` | string | yes | Case-insensitive match after trim; RFC 5322 subset validation. Max 254 characters. |
| `password` | string | yes | Plaintext only in transit over TLS; max 128 characters before policy checks. |
| `role` | string | yes | One of `employee`, `administrator`. |

**Successful response `200 OK`**

```json
{
  "token": "<JWT>",
  "user": {
    "id": "<uuid>",
    "email": "user@example.com",
    "role": "employee",
    "displayName": "Optional Name"
  }
}
```

**Error responses**

| Status | Condition | Body shape |
| --- | --- | --- |
| `400` | Validation failure (email format, missing fields, password policy, role mismatch) | `{ "message": "...", "errors"?: [{ "path", "message" }] }` |
| `401` | Unknown user or wrong password | `{ "message": "Invalid credentials." }` — generic wording to avoid account enumeration |
| `429` | Too many failed attempts from this client (rate limit) | `{ "message": "Too many login attempts. Try again later." }` |

The server must never echo whether an email exists in `401` bodies.

### `POST /api/auth/logout`

Revokes the presented access token’s `jti`. Subsequent calls with the same token
must be rejected until a new login is performed.

**Request headers**

| Header | Required | Notes |
| --- | --- | --- |
| `Authorization` | yes | `Bearer <access_token>` |

**Successful response `204 No Content`** — empty body.

**Error responses**

| Status | Condition | Body |
| --- | --- | --- |
| `401` | Missing/invalid/expired/revoked token | `{ "message": "..." }` |

### `GET /api/auth/session`

Validates the current access token and returns the user profile. Used by the
client after a browser refresh to confirm the stored token is still valid.

**Request headers**

| Header | Required | Notes |
| --- | --- | --- |
| `Authorization` | yes | `Bearer <access_token>` |

**Successful response `200 OK`**

Same `user` object as login (`id`, `email`, `role`, optional `displayName`).
No token is returned.

**Error responses**

| Status | Condition |
| --- | --- |
| `401` | Invalid, expired, or revoked token |

## Password policy (server-enforced)

Aligned with OWASP ASVS-style baseline for workforce applications:

- Minimum **8** characters, maximum **128**.
- At least one **uppercase** Latin letter, one **lowercase**, and one **digit**.
- Reject leading/trailing whitespace in stored passwords (trim before verify).

The web client mirrors these rules in the sign-in form for immediate feedback.

## Security requirements summary

| Topic | Requirement |
| --- | --- |
| SQL injection | Use parameterized statements / ORM bindings for all queries. |
| XSS | API returns JSON only; set `Content-Type: application/json`. Prefer `Content-Security-Policy` on HTML hosts; API should avoid reflecting unsanitized user input into headers. |
| CSRF | Bearer tokens in `Authorization` are not automatically sent by the browser and are not subject to classic CSRF. Any future cookie session must use `SameSite` (prefer `Strict` or `Lax`) and anti-CSRF tokens for mutating cookie-authenticated routes. |
| Transport | TLS in production; HSTS at the-edge recommended. |
| Rate limiting | Aggressive limit on `POST /api/auth/login` per client IP. |
| Headers | Use hardening headers (`Helmet`-style): `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, etc. |
| Secrets | `JWT_SECRET` (or equivalent KMS-backed key) must be strong and never committed. |
| Logging | Never log passwords, refresh tokens, or raw JWTs. |

## Error envelope

Unless `204 No Content`, error bodies use JSON:

```json
{
  "message": "Human-readable summary",
  "errors": [
    { "path": "email", "message": "Invalid email format." }
  ]
}
```

The `errors` array is optional and used for validation detail. Clients may show
`message` in global banners and field-level text when `path` matches a form
control.

## Compatibility with the web client

Environment variable `VITE_API_BASE_URL` must point at the API origin (no
trailing slash). In local development, Vite proxies `/api` to the API port so
`VITE_API_BASE_URL` can be left empty for same-origin calls.
