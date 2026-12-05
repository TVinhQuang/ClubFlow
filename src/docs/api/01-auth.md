# Sign in
Express issues a 12-hour HS256 session. Protected routes use wall-clock time and require a signed session with an issue time and expiry, valid for at most 24 hours from issue. An invalid session receives the existing HTTP 401 error shape. For example, after the signing key changes the Executive signs in again to reopen the saved interview setup. Moving the recruitment clock does not extend a session.

POST /api/auth/login is public with no path or query parameters. Required JSON strings: email (1–254 characters after trimming), password (1–128 characters, exact). Returns a token and a user with id, name and role (executive, applicant, interviewer). 400 invalid input or JSON, 401 credentials do not match. The five demo accounts are listed in FRONTEND.md. The Express server signs tokens with JWT_SECRET.

```http
POST /api/auth/login
Content-Type: application/json

{"email":"studenta@clubflow.test","password":"studenta-demo"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"token":"…","user":{"id":"u-studenta","name":"Student A","role":"applicant"}}
```

```http
POST /api/auth/login
Content-Type: application/json

{"email":"studenta@clubflow.test","password":"wrong"}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"error":{"code":"UNAUTHORIZED","message":"…","fields":{}}}
```

## Changes

2026-12-05 — Documented the Express session lifetime and when a protected route requests a new sign-in.

2026-12-05 — Added the studentB applicant account, owner of A09, to the sign-in fixtures. The existing four account IDs are unchanged.

2026-11-28 — Initial contract for the shared PA3 foundation.
