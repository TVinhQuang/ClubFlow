# ClubFlow API
Base path `/api`. Send `Authorization: Bearer <token>` after sign-in. Public reads also work without credentials. All dates in the campaign are local Vietnam time in YYYY-MM-DDTHH:mm format. Identifiers are opaque strings. One active campaign has a working draft and an independent published snapshot. The mock shares state in memory. Express persists campaign data and the demo clock in PostgreSQL.
| Method | Path | Allowed roles | Resource |
|---|---|---|---|
| POST | `/api/auth/login` | Public | [01-auth](01-auth.md) |
| PATCH | `/api/demo/clock` | Executive | [00-demo-clock](00-demo-clock.md) |
| GET | `/api/campaigns/current` | Public | [02-campaigns](02-campaigns.md) |
| GET | `/api/campaigns/:id/draft` | Executive | [02-campaigns](02-campaigns.md) |
| PUT | `/api/campaigns/:id/draft` | Executive | [02-campaigns](02-campaigns.md) |
| POST | `/api/campaigns/:id/publish` | Executive | [02-campaigns](02-campaigns.md) |
| GET | `/api/campaigns/:id/interview-setup` | Executive | [03-interview-setup](03-interview-setup.md) |
| PUT | `/api/campaigns/:id/interview-setup` | Executive | [03-interview-setup](03-interview-setup.md) |
| GET | `/api/applications/mine` | Applicant | [04-applications](04-applications.md) |
| POST | `/api/applications` | Applicant | [04-applications](04-applications.md) |
| GET | `/api/applications` | Executive | [04-applications](04-applications.md) |
| GET | `/api/applications/export` | Executive | [04-applications](04-applications.md) |
| GET | `/api/applications/:id` | Executive, Applicant | [04-applications](04-applications.md) |
| GET | `/api/applications/:id/cv` | Executive, Applicant, Interviewer | [04-applications](04-applications.md) |
| PATCH | `/api/applications/:id/screening` | Executive | [04-applications](04-applications.md) |
| PATCH | `/api/applications/:id/outcome` | Executive | [08-outcomes](08-outcomes.md) |
| POST | `/api/applications/outcomes/publish` | Executive | [08-outcomes](08-outcomes.md) |
| GET | `/api/notifications` | Executive, Applicant, Interviewer | [09-notifications](09-notifications.md) |
| PATCH | `/api/notifications/:id/read` | Executive, Applicant, Interviewer | [09-notifications](09-notifications.md) |
| GET | `/api/campaigns/:id/schedule` | Executive | [06-schedule](06-schedule.md) |
| POST | `/api/campaigns/:id/schedule/generate` | Executive | [06-schedule](06-schedule.md) |
| PUT | `/api/campaigns/:id/schedule` | Executive | [06-schedule](06-schedule.md) |
| POST | `/api/campaigns/:id/schedule/confirm` | Executive | [06-schedule](06-schedule.md) |
| GET | `/api/interviews` | Interviewer | [07-interviews](07-interviews.md) |
| GET | `/api/interviews/:applicationId` | Interviewer | [07-interviews](07-interviews.md) |
| POST | `/api/interviews/:applicationId/assessment` | Interviewer | [07-interviews](07-interviews.md) |

JSON errors use `{"error":{"code":"VALIDATION","message":"…","fields":{"name":"…"}}}`. Every error has all three keys. Fields is empty for non-field errors. Indexed field paths use dots, e.g. `departments.0.positions.0.quota`. 200 success, 400 invalid fields or malformed JSON, 401 missing/invalid credentials, 403 wrong role, 404 unknown resource, 409 confirmed/locked, 500 server failure. Successful sign-in is available even in simulated error mode.

## Changes

2026-12-05 — The Executive clock endpoint also applies to Express. The seed takes its initial value from APP_TODAY; a server restart retains the current value. See [00-demo-clock](00-demo-clock.md) for the examples and lifecycle.

2026-12-05 — PA4 starts with nine applications from eight applicants. Student B owns rejected A09. The first successful submission from this state receives A10. Executive-only screening notes are omitted from every applicant and interviewer response.

2026-11-30 — Added the authenticated PA3 demo clock and binary success examples. The campaign deadline precedes the interview day, C4 and C8 share a duration, and assessments become available after an interview ends.

2026-11-30 — Schedule confirmation now checks the application deadline and pending screening decisions. Interviewer CV access follows the confirmed assignment for the specific application.

2026-11-30 — Added interview scheduling and confirmation (C8, C9) and interviewer schedule and assessment endpoints (C10). New error codes: NO_SHORTLISTED, NO_DRAFT, SCHEDULE_NOT_READY (409, fields keyed by application ID), NOT_CONFIRMED, ALREADY_ASSESSED. The schedule table is exported in the browser, with no endpoint.

2026-11-28 — Added application submission, review, outcome publishing and notification endpoints (C5–C7, C11).

2026-11-28 — Verified module responses for team integration. CSV responses keep their bytes and download headers. When empty mode changes a JSON body, the mock discards its old Content-Length so clients can finish reading the new body.

2026-11-28 — Initial contract for the shared PA3 foundation.
