# Sign in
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

2026-12-05 — Added the studentB applicant account, owner of A09, to the sign-in fixtures. The existing four account IDs are unchanged.

2026-11-28 — Initial contract for the shared PA3 foundation.
