# Notifications

In-app notifications created when recruitment outcomes are published (C11). Each signed-in user reads and marks only their own notifications.

## Replay from a fresh seed

Run `node --test --test-name-pattern=09-notifications server/test/application-contract.test.mjs` from `src/` with a disposable PostgreSQL `DATABASE_URL`. This test starts its own Express server. It runs [07](07-interviews.md) to screen, schedule and assess A01 and [08](08-outcomes.md) to record and publish its outcome before the reads below.

To perform the same setup manually against a fresh disposable server, run these commands in order. In a full replay the preceding files have already created the notification, so do not repeat their writes.

```sh
node checks/contract-check.mjs --base http://localhost:3001 --only 07-interviews.md --strict-values
node checks/contract-check.mjs --base http://localhost:3001 --only 08-outcomes.md --strict-values
node checks/contract-check.mjs --base http://localhost:3001 --only 09-notifications.md --strict-values
```

## Notification requests

Publishing A01 creates `notif-1` for Student A. PostgreSQL assigns notification IDs in creation order and preserves them across restarts.

- `GET /api/notifications`: Returns `{ notifications: [...], unreadCount }` sorted newest first.
- `PATCH /api/notifications/:id/read`: Marks a notification owned by the signed-in user as `read: true`. Returns `404` if unknown and `403` if owned by another user.

```http
GET /api/notifications
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"notifications":[{"id":"notif-1","userId":"u-studenta","applicationId":"A01","title":"…","message":"…","outcome":"pass","read":false,"createdAt":"…"}, …],"unreadCount":…}
```

```http
PATCH /api/notifications/notif-1/read
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"notification":{"id":"notif-1","userId":"u-studenta","applicationId":"A01","title":"…","message":"…","outcome":"pass","read":true,"createdAt":"…"}}
```

## Changes

2026-12-26 — Added a fresh-database replay that creates the assessment and publishes A01 before checking the notification and marking it read.

2026-12-06 — Thành (owner of C11): on Express, notifications are stored in PostgreSQL and numbered in creation order.

2026-11-30 — Reordered the examples to follow the assessed and published outcome.

2026-11-28 — Initial contract for in-app applicant result notifications (C11).
