# PA3 demo clock

The mock starts at 12:00 Vietnam time on 30 November 2026. The seeded campaign opens on 20 November at 08:00, closes on 30 November at 22:00 and offers interviews on 1 December from 09:00 to 11:00. The time starts at the same point on each mock restart. Changes to the clock affect the same in-memory campaign, applications and interviews.

`PATCH /api/demo/clock` is Executive-only and has no path or query parameters. The required JSON field `now` is a valid Vietnam-local date and time in `YYYY-MM-DDTHH:mm` format. The time may be kept or advanced. The response is `200` with `{now}`. Invalid or earlier time returns `400 VALIDATION` with `fields.now`. Invalid JSON returns `400 BAD_JSON`. Missing or invalid credentials return `401`. A different role returns `403`.

The walk advances after screening in [04-applications](04-applications.md) and after a rejected early assessment in [07-interviews](07-interviews.md). The frontend uses the ordinary business endpoints to read status. This operation is for the PA3 mock.

## Changes

2026-11-30 — Introduced one explicit mock clock so the seeded workflow can be replayed without changing campaign or interview dates.
