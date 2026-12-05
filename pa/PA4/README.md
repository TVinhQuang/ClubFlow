# PA4 · Express backend

The shared application lives in [src/](../../src/README.md). This directory contains the PA4 brief, AI log and self-assessment. See the [submission branch layout](../../README.md#submission-branches) when preparing the marking checkout.

## Foundation handoff to Thành and Cường

Use `origin/pa4/backend` as the starting point. If you already have a working branch, run `git fetch origin` and integrate that branch there. From `src/`, run `npm test` for the mock. Express tests use a dedicated PostgreSQL 17 database and create their own schema and seed. The [backend guide](../../src/BACKEND.md) lists installation commands, environment variables, accounts and focused tests.

| Owner | First task | Handoff and acceptance |
| --- | --- | --- |
| **Lê Tấn Thành** | Sign in as Student A and Student B. Use A01/A02 for independent positions, A09 for ownership and A10 for ID allocation. Add HTTP tests for the remaining C5–C7 and C11 work against the [applications](../../src/docs/api/04-applications.md), [outcomes](../../src/docs/api/08-outcomes.md) and [notifications](../../src/docs/api/09-notifications.md) contracts. | Pass shortlisted application IDs to Cường. Verify note and CV access, notifications and S1 for CSV export. Add format/lint commands to CI and [HARNESS](../PA5/HARNESS.md) together once they run on a clean checkout. |
| **Nguyễn Thái Cường** | Read C4 settings. Use Thành's shortlist to test schedule generation, edits, confirmation and assessments against the [schedule](../../src/docs/api/06-schedule.md) and [interview](../../src/docs/api/07-interviews.md) contracts. | Commit the schedule and the confirmed flag in one transaction. Check that C3/C4 return `409 LOCKED` after actual C9 confirmation, then return assessments by `applicationId` for C11. Record evidenced failures and fixes in HARNESS. |

**CSV export acceptance (Thành).** When the Express handler is ready, verify `GET /api/applications/export` as Executive. Compare exported application IDs and order with the filtered list across all pages. Check the CSV content type, filename, header-only empty results and refusal for a non-Executive. Record the S1 coverage and the first observed result in [BACKEND.md](../../src/BACKEND.md#reproduce-s1s3). The existing mock download check has its own evidence.

Both owners can start from the seed. After integration the three owners run C1–C11 against Express together. The team controls the final tag, CI screenshot, clean-checkout transcript and self-assessment scores.

## Seed and integration details

| Data | PA3 baseline | PA4 handoff |
| --- | --- | --- |
| Accounts and applications | Four demo accounts. Student A owns A01 (Content) and A02 (Communications). The seed ends at A08. | Student B owns the rejected Content application A09. Only the Executive can see the A01 screening note. The next successful submission receives A10 automatically. See the [exact note and seed instructions](../../src/BACKEND.md). |
| Scheduling | Campaign `campaign-media-2026`, interviewers `iv-content` and `iv-comms`, rooms `room-i23` and `room-i24`, slots `slot-am1` and `slot-am2`. | These IDs carry through to the [setup contract](../../src/docs/api/03-interview-setup.md). As Executive, Cường can read the draft rooms, slots and positions from `GET /api/campaigns/current/interview-setup`. |
| Demo time | The scenario starts at noon on 30 November 2026, Vietnam time. | The starting value in `.env.example` supports intake at 22:00 and refusal at 22:01. Use the same [clock](../../src/docs/api/00-demo-clock.md) for confirmation and assessment. |

The seed ran twice on PostgreSQL 17. All five accounts signed in through `POST /api/auth/login`, and an incorrect password returned 401. Use `npm run migrate` from `src/server/` when upgrading an existing database. Consult the [brief](brief.md) for the seed, clock and handoff decisions and [HARNESS](../PA5/HARNESS.md) for their test history.

At `cde3f69`, Express/PostgreSQL 17 and the mock passed. The C10 test checked `canAssess` on a preconfigured confirmed interview. Cường owns the assessment write during integration. [Clock integration run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47537856238)

The hosted C1–C4 browser check covered an Executive-only draft, publication to the public page, saving a 30-minute interview duration and signing in again after Express changed its key. The published campaign and saved duration persisted across restart. [Browser handoff run, step 8](https://github.com/TVinhQuang/ClubFlow/actions/runs/47540522034/job/145737526201)
