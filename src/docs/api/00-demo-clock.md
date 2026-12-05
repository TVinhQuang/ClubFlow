# Demo clock

The seeded campaign opens on 20 November at 08:00, closes on 30 November at 22:00 and offers interviews on 1 December from 09:00 to 11:00. All times below are local to Vietnam. The clock stays at its chosen minute until the Executive advances it.

| Operation | Expected clock |
| --- | --- |
| Run `npm run seed` on Express | Reset to the configured `APP_TODAY`. The supplied demo value is `2026-11-30T12:00`. |
| Restart Express without seeding | Restore the last selected minute from PostgreSQL, including after a successful PATCH. |
| Restart the PA3 mock | Reset the in-memory clock to `2026-11-30T12:00`. |

`PATCH /api/demo/clock` is Executive-only and has no path or query parameters. The required JSON field `now` is a valid Vietnam-local date and time in `YYYY-MM-DDTHH:mm` format. The time may be kept or advanced. The response is `200` with `{now}`. Invalid or earlier time returns `400 VALIDATION` with `fields.now`. Invalid JSON returns `400 BAD_JSON`. Missing or invalid credentials return `401`. A different role returns `403`.

All roles observe the same business time through the ordinary endpoints. Refused writes leave it unchanged. Repeating a successful PATCH at the same minute succeeds. Express uses the shared clock to decide whether an application is open, a schedule may be confirmed or an assessment may be submitted. JWT expiration still uses real time.

On a fresh default seed, run these examples in order. They leave the clock at noon for the application examples. The walkthrough later advances the clock after screening in [04-applications](04-applications.md) and after a refused early assessment in [07-interviews](07-interviews.md).

```http
PATCH /api/demo/clock
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"now":"2026-11-30T12:00"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"now":"2026-11-30T12:00"}
```

```http
PATCH /api/demo/clock
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"now":"2026-11-30T11:59"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION","message":"…","fields":{"now":"…"}}}
```

```http
PATCH /api/demo/clock
Authorization: Bearer {{token:studentA}}
Content-Type: application/json

{"now":"2026-11-30T22:01"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"…","fields":{}}}
```

## Changes

2026-12-05 — Trần Vinh Quang approved the same Executive-only PATCH on Express. Seeding resets the clock to APP_TODAY and restarting Express preserves the last selected time. The examples show an idempotent update, a backwards request and a refused Applicant request on the default seed.

2026-11-30 — Introduced one explicit mock clock so the seeded workflow can be replayed without changing campaign or interview dates.
