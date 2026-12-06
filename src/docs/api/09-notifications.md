# Notifications

In-app notifications created when recruitment outcomes are published (C11). Each signed-in user reads and marks only their own notifications.

The examples run after the outcome for A01 is published in `08-outcomes.md`. Notifications are stored in PostgreSQL with IDs `notif-1`, `notif-2`, … in creation order, so a restart keeps them.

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

2026-12-06 — Thành (owner of C11): on Express, notifications are stored in PostgreSQL and numbered in creation order.

2026-11-30 — Reordered the examples to follow the assessed and published outcome.

2026-11-28 — Initial contract for in-app applicant result notifications (C11).
