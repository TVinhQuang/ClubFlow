# ClubFlow PA4 assistant brief

## 2026-12-05 — Quang's kickoff

English translation of the request Quang sent after reviewing the team split:

> Okay, let's start our part now. What should we do first?

The preceding team split assigns Quang the Express foundation, campaign and interview setup (C1–C4), R1 and S1–S3. For PA5, Quang owns GitHub Actions and the rules timeline.

English translation of Quang's next instruction:

> I agree with the proposed direction. I think we also need to work on PA5 in parallel with PA4 to meet the assignment's intent.

## 2026-12-05 — Seed decision by Trần Vinh Quang

English translation of Quang's instruction to Codex:

> I approve the following seed. Preserve PA3 applications A01–A08. Add the studentB Applicant and a separate A09 application. Set A09 to rejected to preserve the current scheduling scenario. The first new application after seeding must receive A10 automatically, without hardcoding. Add a private screening note on A01 and record its exact text in BACKEND.md for S4. Only the Executive may read the note. Applicant and Interviewer responses must never contain the internalNote field. Every seeded application must have valid applicant and position relationships in PostgreSQL. Update affected API contracts, examples, statistics and Changes sections before implementing. Running npm run seed repeatedly must restore the same starting state. Record this as a team member's decision in the brief and AI log. Continue PA4 test-first and keep evidence for PA5.

## 2026-12-05 — Next step after the seed

Quang asked, “Okay, what should I do next?” (English translation). Codex proposed campaign publication rule R1 from the C1–C4 assignment and used the existing campaign API contract for the acceptance tests. Quang chose “Push to pa4/backend” so the team could collect CI evidence.

## 2026-12-05 — Share the dossiers and continue to C4

Quang wrote, “Okay, push the PA4 and PA5 files as well so the team has everything, then continue” (English translation). This followed the proposed C4 test in which an Executive submits a duration of 25 minutes, receives HTTP 400 and reads the previous setting of 20 minutes. The existing interview-setup contract supplies the allowed durations, catalogs, role checks and confirmation lock. [Original wording of the two push decisions](https://github.com/TVinhQuang/ClubFlow/blob/418cf2a/pa/PA4/brief.md)

## 2026-12-05 — Merge team rules and prepare the next handoff

Quang supplied an additional AGENTS.md and asked Codex to merge its PA4/PA5 guidance into the repository rules and continue the unfinished work so the other members could proceed. Quang also asked whether local PostgreSQL setup was necessary. Codex recommended the existing PostgreSQL 17 CI service and prepared the foundation tests for team review.

## 2026-12-05 — Repair C2 after review

Quang confirmed that he had reviewed and committed the C2 test separately. He asked Codex to fix frontend handling of HTTP 401, keep the test unchanged, rerun it and record red and green evidence for both PAs.

Quang then confirmed that he had reviewed, approved and committed the implementation. He asked Codex to check the commit and continue the handoff.

## 2026-12-05 — Shared demo clock for Express

The PA3 clock page limited the route to the mock, while the application and interview examples use it to cross real business deadlines. Codex asked which behavior Thành and Cường should implement against. Trần Vinh Quang chose the following as a team decision (English translation):

> Use the same route on Express. Only the Executive may advance time. Seeding resets the clock to APP_TODAY. Restarting keeps the time that was selected.

The route is `PATCH /api/demo/clock`. The approved examples and lifecycle are in the [API contract](../../src/docs/api/00-demo-clock.md).

Quang then confirmed that he had reviewed and committed the contract and asked Codex to verify it and continue. His commit `114e8a3` contains the five API documents. The next deliverable for his review is the Express HTTP test diff.

Quang subsequently confirmed his review, commit and push of the clock tests and asked Codex to continue. The test commit is `703909b`. Its PostgreSQL CI job failed before implementation. [Test run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47536011339)

After reviewing the backend repair, Quang confirmed that he had pushed it and asked Codex to verify the result and continue the handoff. Both GitHub jobs completed successfully on `cde3f69`. [Implementation run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47537856238)

## 2026-12-05 — Foundation handoff for one member review

Quang confirmed the push and asked Codex to finish the remaining work in one batch so he could review it together. He authorized small intermediate commits. When asked to define the scope, he chose “Finish Quang's part and hand it over to Thành and Cường” (English translation). The resulting handoff covers C1–C4, the shared seed and clock, R1, S1–S3 on the available routes and the CI evidence. Each recipient's first task and the data exchanged between modules are in the [PA4 team handoff](README.md).

## 2026-12-05 — Final foundation audit

Quang requested a rules-only commit delegating small commits on the assigned branch, a real HTTP review of S1 and JWT, reruns on PostgreSQL 17 and a reconciliation of the PA4/PA5 evidence with Git and CI. He explicitly authorized pushes to `pa4/backend`. He reserved business decisions, API contract and schema changes, cross-owner changes and irreversible actions for human review. He asked for green-first regressions to be recorded as such and for the submitted PA2/PA3 logs to be preserved. He made attribution of any independent ChatGPT review conditional on corroborating evidence.

## 2026-12-06 — Team rules, documentation language and S1

Quang asked for the root working agreement to apply to all three members, for regression coverage of the PA4 S1 inputs on implemented endpoints and for Thành to own CSV export verification. He requested a review and a push to the team branch, with the first observed test result recorded honestly. He clarified the translation scope in a follow-up: “English for the documentation only. There is no need to translate the interface” (English translation). [Team rules](../../AGENTS.md) · [S1 coverage and remaining checks](../../src/BACKEND.md#reproduce-s1s3)

## 2026-12-06 — Thành's applications, outcomes and notifications

Lê Tấn Thành asked Claude (Claude app, repository folder connected), after pulling Quang's foundation: “giúp tôi làm PA4, PA5 theo phân công trong README” (“help me do PA4 and PA5 according to the assignment in the README”). Earlier the same day he chose to commit under his own name and set aside an earlier full-server draft so that each owner builds their own module. The work follows the README roster and the [team working agreement](../../AGENTS.md): C5–C7 and C11, R2–R4, S4–S5, outcome publication under R8 and S1 for CSV export on branch `pa4/thanh`; format and lint checks, log reconciliation and human gates for PA5. Contract and schema changes are recorded for review by the affected owners before merging.

## 2026-12-07 — Cường: scheduling and assessments (C8–C10)

Nguyễn Thái Cường gave these prompts to Claude Code in this order, on branch `pa4/cuong-schedule`. Each block is pasted verbatim. Prompt B1 went to a separate QA session that did not write the code. The headings are added here; the text inside each block is unchanged.

### Prompt 1 — R5/R6 tests first (red)

```text
You are working in the ClubFlow repository at
D:\học tập\26-27\kì 7\Phát triển úng dụng web\PA2\ClubFlow
on branch pa4/cuong-schedule. I am Nguyễn Thái Cường, owner of scheduling and
assessments (C8–C10). In PA4 I own rules R5, R6, R7, the assessment part of R8
and the interviewer part of S4 on the Express server in src/server/.

READ FIRST (do not skip):
- AGENTS.md (team working agreement — follow it).
- pa/PA4/README.md (handoff from Quang: "Nguyễn Thái Cường" row).
- src/docs/api/06-schedule.md (the contract you are testing — the source of truth).
- src/docs/api/04-applications.md (how screening and the 22:01 clock step are done),
  src/docs/api/00-demo-clock.md, src/docs/api/03-interview-setup.md.
- src/shared/schedule.js and src/mock/routes/schedule.mjs (PA3 mock behaviour).
- src/server/test/http-fixture.mjs and src/server/test/interview-setup.test.mjs
  (the test style to copy: real HTTP, a fresh seed before each test).

TASK — TESTS ONLY, NO SERVER CODE.
Create src/server/test/schedule.test.mjs with real HTTP tests (node:test, the
existing fixture) for the endpoints GET /api/campaigns/:id/schedule,
POST /api/campaigns/:id/schedule/generate and PUT /api/campaigns/:id/schedule.
These endpoints do not exist yet on Express, so every test must FAIL now for the
right reason (404 / wrong body), not because of a broken test.

Set-up inside the tests, through the API only (never write to the database
directly): sign in as exec, shortlist A01 and reject A05, A07, A08 with
PATCH /api/applications/:id/screening as in 04-applications.md, then
PATCH /api/demo/clock to 2026-11-30T22:01. Put this in a helper.

Each test name starts with its rule id. Cover at least:
1. "R5 generate places only Shortlisted applications with an assigned interviewer,
   a free room and the campaign duration" — generate with
   {"date":"2026-12-01","windowStart":"09:00","windowEnd":"11:00","duration":20}
   returns 200 and exactly the four rows A01–A04 of the contract example
   (startsAt, endsAt, roomId, interviewerId, state "proposed"); rejected and
   submitted applications never appear.
2. "R5 generate never puts the same student in two overlapping interviews" —
   A01 and A02 (both Student A) do not overlap.
3. "R5 an application that cannot be placed is Unassigned with its reason" —
   choose a narrow window so at least one row is "unassigned" with one of the
   exact reason strings from the contract; it is still Shortlisted (not rejected).
4. "R5 generate refuses an invalid window or duration with 400 per field" —
   windowEnd before windowStart → fields.windowEnd; duration 25 → fields.duration;
   pair it with a successful generate in the same test.
5. "R6 moving A01 and A02 both to 09:00–09:20 makes both Conflict naming each
   other" — PUT after generate; A01 conflicts contain {applicationId:"A02",
   kind:"applicant"} and vice versa; reason "Trùng ứng viên với A02." /
   "Trùng ứng viên với A01.". Interviewer and room differ.
6. "R6 one interviewer given two interviews at once makes both Conflict" (kind
   "interviewer") and "R6 one room given two interviews at once makes both
   Conflict" (kind "room").
7. "R6 PUT refuses an interviewer of another position, an unknown room and a
   start off the draft grid with 400 per row field"
   (fields["rows.<i>.interviewerId"], ...), paired with a valid PUT that returns 200.
8. "R6 PUT before any generation returns 409 NO_DRAFT".
9. "S4 only the Executive reaches the schedule endpoints" — no token → 401;
   studentA, int-content → 403 on GET, generate and PUT; exec → 200.
10. "R6 a saved schedule survives a server restart" — PUT, restartServer()
    WITHOUT reseeding, GET returns the same rows.

Compare against the contract's exact field names and strings. Use the error shape
{"error":{"code","message","fields"}}.

HARD RULES:
- Do not create or edit anything under src/server/src/, src/docs/api/,
  src/shared/, src/mock/, the seed or any other test file.
- If the contract looks wrong or ambiguous, or a test cannot be written without
  changing it, STOP and tell me — never adjust the contract or seed to fit.
- No .skip, .only or todo.
- Do not commit and do not push. I commit after review.

ENVIRONMENT (already prepared, do not change it):
- PostgreSQL 17 runs in Docker container "clubflow-pg" on 127.0.0.1:5432
  (trust auth). Demo DB "clubflow" is in src/server/.env; tests use the
  separate DB "clubflow_test". Packages are installed. Never print or commit .env.
- Baseline on this machine: npm test = 33 tests, 31 pass, 2 fail. The 2 failures
  ("Foundation replays 01-auth.md" and "... 03-interview-setup.md") are a Node 24
  on Windows crash when the contract-check child process exits
  (exit code 3221226505, "UV_HANDLE_CLOSING"); their output says "0 FAIL".
  CI uses Node 22 on Linux. Ignore these two; do not try to fix them.

CHECK AND REPORT:
- Run from src/server (PowerShell):
  $env:DATABASE_URL='postgresql://postgres@127.0.0.1:5432/clubflow_test'; node --env-file-if-exists=.env --test test/schedule.test.mjs; Remove-Item Env:DATABASE_URL
- Then run the whole suite the same way with npm test, to show the other
  test files are still green.
- Report: the list of test names; for each, the failing assertion observed
  (expected vs actual, e.g. "expected 200, got 404"); the output of
  git status --short and git diff --stat; and any question about the contract.
```

### Prompt 1b — answers to the contract questions, one more test

```text
Review of src/server/test/schedule.test.mjs: accepted. Answers to your questions:

1. Same-student test with the seed data: keep test 2 as it is. Do not change the
   seed or the contract. The same-student clash is proved over HTTP by the R6
   test (A01 and A02 at 09:00–09:20), and test 2 keeps the generic
   "no two overlapping rows share applicant, interviewer or room" property.
2. Duration written to C4: yes, add one test, in the same file:
   "R5 every interview of a draft lasts the one campaign duration, which generate
   writes to C4" — generate with duration 30 on 2026-12-01 09:00–11:00; every
   placed row has endsAt = startsAt + 30 minutes; schedule.settings.duration and
   defaults.duration are 30; schedule.needsRegeneration is false; and
   GET /api/campaigns/campaign-media-2026/interview-setup as exec reports
   duration 30. Then generate again with 20 and check the rows match the
   contract example again.
3. A08 back to submitted in test 1: keep it.

Same hard rules as before: only src/server/test/schedule.test.mjs may change,
nothing else; no commit. Run the single file and report the new test's name and
its failing assertion (expected vs actual), plus git status --short.
```

### Prompt 2 — implement GET / generate / PUT (make R5/R6 green)

```text
The R5/R6 tests in src/server/test/schedule.test.mjs are committed and red.
Now implement the three schedule endpoints on Express so they pass:
GET /api/campaigns/:id/schedule, POST /api/campaigns/:id/schedule/generate,
PUT /api/campaigns/:id/schedule — exactly as src/docs/api/06-schedule.md says.
Do NOT implement POST .../schedule/confirm yet (that is the next step).

READ FIRST: AGENTS.md; src/docs/api/06-schedule.md; src/mock/routes/schedule.mjs
(the PA3 mock — the same behaviour, in memory); src/shared/schedule.js (the rules:
settingsErrors, generateRows, evaluateRows, rowsErrors, placeRows,
blockingApplications); src/server/src/campaigns.mjs (campaign lookup with the
"current" alias, the LOCKED check, interview setup, and how a C4 change sets
schedule_draft.needsRegeneration); src/server/src/schema.sql;
src/server/src/start.mjs; src/server/src/auth.mjs (allow()).

DESIGN (follow it; if something here cannot work, stop and tell me):
- New module src/server/src/schedule.mjs with an Express Router, mounted in
  start.mjs. Keep data access and route handling readable and split into small
  functions; reuse the existing db pool, ApiError and allow('executive').
- Reuse src/shared/schedule.js for generation, evaluation (state, reason,
  conflicts, warnings) and row validation, so Express and the mock answer the
  same way. Do not copy its logic into the server.
- Storage: the draft lives in campaigns.schedule_draft (jsonb object), with the
  shape Quang's C4 code already expects: {settings, rows, savedAt,
  needsRegeneration}. rows hold only placed rows
  {applicationId, startsAt, endsAt, roomId, interviewerId}. state, reason,
  conflicts and warnings are computed on every read, never stored.
  The interviews table is for CONFIRMED interviews only — do not write to it here.
  No schema change should be needed; if you think one is, stop and ask first.
- Generate: validate the body (400 VALIDATION per field), 409 NO_SHORTLISTED when
  no application is Shortlisted, then in ONE transaction (lock the campaign row
  with SELECT ... FOR UPDATE): build the draft, store it with
  needsRegeneration=false, and write the chosen duration into the C4 setup
  (contract change 2026-11-30).
- PUT: 409 NO_DRAFT before the first generation, 409 SCHEDULE_STALE when
  needsRegeneration is true, 400 VALIDATION with fields "rows" or
  "rows.<i>.<field>"; overlaps are accepted and come back as conflict; endsAt is
  computed from startsAt and the draft duration; settings stay as generated.
  Same transaction + row lock.
- Both writes return 409 LOCKED when campaigns.confirmed is true (check it inside
  the transaction).
- Auth: 401 without a valid token, 403 FORBIDDEN for applicant and interviewer,
  404 for an unknown campaign id ("current" is an alias).
- Unknown body fields are ignored and never stored. Every SQL value is a
  parameter ($1, $2 ...) — no string-built SQL. No stack traces in answers.
- review: awaitingReview = IDs still "submitted"; closesAt from the PUBLISHED
  campaign; applicationsClosed uses the demo clock minute from PostgreSQL
  (see src/server/src/demo-clock.mjs), not the real date.

HARD RULES:
- Do not edit any file in src/server/test/, src/docs/api/, src/shared/,
  src/mock/, src/client/ or the seed. If a test or the contract seems wrong,
  STOP and tell me which assertion and why — never change it to pass.
- No new npm package.
- Do not commit or push.

CHECK AND REPORT (PowerShell, from src/server):
  $env:DATABASE_URL='postgresql://postgres@127.0.0.1:5432/clubflow_test'; node --env-file-if-exists=.env --test test/schedule.test.mjs; npm test; Remove-Item Env:DATABASE_URL
Also from src/: npm test (mock + contracts must stay green).
Known on this machine: the two "Foundation replays 01-auth.md / 03-interview-setup.md"
tests crash with exit code 3221226505 (Node 24 on Windows) while reporting 0 FAIL —
ignore only those two.
Report: pass/fail counts for each run; any test still failing with its
assertion; git status --short; git diff --stat; and
git diff HEAD -- src/server/test src/docs/api src/shared src/mock (must be empty).
```

### Prompt 3 — R7 confirmation tests first (red)

```text
Review of src/server/src/schedule.mjs: accepted and committed. Keeping the copied
campaign lookup is fine for now (do not edit Quang's campaigns.mjs).

Next: tests for R7 and for the refusals you said have no Express test yet.
TESTS ONLY — no server code.

READ: src/docs/api/06-schedule.md (POST /api/campaigns/:id/schedule/confirm, and
the "Storage" paragraph about the lock), src/docs/api/02-campaigns.md,
03-interview-setup.md, 04-applications.md (screening LOCKED), 07-interviews.md
(GET /api/interviews), and the existing src/server/test/schedule.test.mjs
(reuse its helpers by copying the few you need — do not edit that file).

Create src/server/test/schedule-confirm.test.mjs (real HTTP, the existing
fixture, setup through the API only, same screenAndCloseIntake steps).
Each name starts with its rule id. Cover at least:

1. "R7 confirmation is refused while a Conflict remains, naming the applications,
   and nothing changes" — generate, PUT A01 and A02 at 09:00–09:20 (contract
   style), confirm → 409 SCHEDULE_NOT_READY with fields keys exactly A01 and A02;
   then GET shows confirmed false, confirmedAt null and the same rows;
   int-content GET /api/interviews lists nothing. Then PUT the contract's valid
   rows (A01 09:40 room-i23) and confirm → 200 (pair the refusal with success).
2. "R7 confirmation is refused for an Unassigned application or an availability
   warning" — narrow window leaves A02/A03 unassigned → SCHEDULE_NOT_READY naming
   them; a PUT that puts A01 outside Student A's window (10:20) → SCHEDULE_NOT_READY
   naming A01. Then a valid schedule confirms.
3. "R7 confirmation is refused while applications are open" — do NOT advance the
   clock (seed time 2026-11-30T12:00): 409 APPLICATIONS_OPEN; advance to 22:01,
   confirm succeeds.
4. "R7 confirmation is refused while an application awaits review" — set A08 back
   to submitted: 409 REVIEW_INCOMPLETE and the message contains "A08"; reject A08,
   confirm succeeds.
5. "R7 confirmation is refused for a stale draft" — after generate, change the C4
   configuration with PUT /api/campaigns/campaign-media-2026/interview-setup
   (e.g. remove one room) → confirm and PUT schedule both 409 SCHEDULE_STALE;
   generate again → confirm succeeds.
6. "R7 a successful confirmation stores the interviews and survives a restart" —
   the contract walk ends 200 with confirmed true and confirmedAt set;
   int-content GET /api/interviews lists exactly A01 and A03, int-comms exactly A02
   and A04 (startsAt/endsAt/roomId as the schedule); studentA GET
   /api/applications/A01 shows interview {startsAt:"2026-12-01T09:40",
   endsAt:"2026-12-01T10:00", ...}; after restartServer() without reseed all of
   this is still true.
7. "R7 after confirmation the campaign, the setup, the applications and the
   schedule are locked" — after a successful confirm, each of these returns 409
   LOCKED and changes nothing: POST generate, PUT schedule, POST confirm again,
   PUT /api/campaigns/campaign-media-2026/draft, POST .../publish,
   PUT .../interview-setup, PATCH /api/applications/A03/screening.
   Read the data back to prove nothing changed.
8. "S4 only the Executive can confirm the schedule" — no token 401; studentA,
   int-content 403, and the campaign stays unconfirmed; then exec confirms 200.
Regression tests for refusals that already exist (they may pass on the first run
— that is expected; say so in the report):
9. "R5 generate with no Shortlisted application returns 409 NO_SHORTLISTED"
   (screen A01–A04 so none is shortlisted), paired with a successful generate
   after shortlisting one again.
10. "R6 broken JSON on generate and PUT returns 400 BAD_JSON, not 500".

Use the contract's exact codes, field keys and request bodies. Error shape
{"error":{"code","message","fields"}}.

HARD RULES: only the new file src/server/test/schedule-confirm.test.mjs may be
created. Do not edit any other file (server code, existing tests, contract,
shared, mock, seed). If the contract is unclear, STOP and ask. No .skip/.only/
todo. No commit, no push.

CHECK AND REPORT (PowerShell, from src/server):
  $env:DATABASE_URL='postgresql://postgres@127.0.0.1:5432/clubflow_test'; node --env-file-if-exists=.env --test test/schedule-confirm.test.mjs; Remove-Item Env:DATABASE_URL
Report a table: test name | first failing request | expected vs actual. Mark
which tests already PASS (expected only for 9 and 10). Then git status --short.
```

### Prompt 4 — implement confirm (make R7 green)

```text
Review of src/server/test/schedule-confirm.test.mjs: accepted and committed
(8 red on 404, tests 9 and 10 green from the start). Your notes on the
applicant "interview" shape and confirmedAt are fine — keep the tests as they are.

Now implement POST /api/campaigns/:id/schedule/confirm in
src/server/src/schedule.mjs so that schedule-confirm.test.mjs passes, exactly
as src/docs/api/06-schedule.md says.

READ: the confirm handler in src/mock/routes/schedule.mjs (follow its ORDER of
checks: campaign/LOCKED → NO_DRAFT / SCHEDULE_STALE → NO_SHORTLISTED →
SCHEDULE_NOT_READY with blockingApplications() from shared/schedule.js →
APPLICATIONS_OPEN → REVIEW_INCOMPLETE whose message lists the IDs);
src/server/src/interviews.mjs and the applicant view in
src/server/src/applications.mjs (they already read the interviews table when
campaigns.confirmed is true); src/server/src/schema.sql (interviews table).

DESIGN:
- Executive only (same allow('executive')), body must be a JSON object ({}).
- ONE transaction with the campaign row locked (SELECT ... FOR UPDATE, reuse
  loadCampaign(client, id, true) so an already confirmed campaign gets 409 LOCKED).
  Inside it: evaluate the stored draft with evaluateRows (fresh applications,
  fresh C4 setup), refuse with the contract codes, and on success:
  1. drop stored rows whose application is no longer Shortlisted (as the mock);
  2. DELETE then INSERT one interviews row per placed row
     (application_id, interviewer_id, room_id, starts_at, ends_at,
     assessment NULL). Interviewer ids in C4 ("iv-content", "iv-comms") are
     the users.id values of the interviewer accounts — check this in the seed;
     if they are not, STOP and tell me;
  3. set schedule_draft.confirmedAt to the demo clock minute and
     campaigns.confirmed = true.
  A refused confirmation must change nothing (the transaction rolls back).
- Return the GET shape with confirmed: true.
- Parameterized SQL only. No schema change, no new package.
- Do not touch campaigns.mjs or applications.mjs: their LOCKED checks already
  read campaigns.confirmed. If a lock test still fails because of their code,
  STOP and tell me which request and why — do not edit their files or the test.

HARD RULES: do not edit anything in src/server/test/, src/docs/api/,
src/shared/, src/mock/, src/client/ or the seed. Never change a test to pass —
stop and explain. No commit, no push.

CHECK AND REPORT (PowerShell, from src/server):
  $env:DATABASE_URL='postgresql://postgres@127.0.0.1:5432/clubflow_test'; node --env-file-if-exists=.env --test test/schedule-confirm.test.mjs test/schedule.test.mjs; npm test; Remove-Item Env:DATABASE_URL
and from src/: npm test.
(Ignore only the two known "Foundation replays 01-auth.md / 03-interview-setup.md"
crashes, exit code 3221226505.)
Report pass/fail counts per run, any failing assertion, git status --short,
git diff --stat, and git diff HEAD -- src/server/test src/docs/api src/shared src/mock
(must be empty).
```

### Prompt 5 — R8 assessment + S4 interviewer tests first (red)

```text
Review of the confirm handler: accepted and committed. You were right about
NO_DRAFT — my brief was wrong, the contract has no NO_DRAFT on confirm; keep
SCHEDULE_NOT_READY.

Next: tests for the assessment part of R8 and the interviewer part of S4.
TESTS ONLY — no server code.

READ: src/docs/api/07-interviews.md (GET /api/interviews, GET
/api/interviews/:applicationId, POST /api/interviews/:applicationId/assessment —
its numbered order of checks, the exact 201 body, the clock step to
2026-12-01T10:00); 04-applications.md (the executive application view with
"assessment", the CV endpoint, the A01 internal note text);
src/server/src/interviews.mjs and the CV route in src/server/src/applications.mjs
(what exists already); src/server/test/schedule-confirm.test.mjs (copy the
helpers you need to reach a confirmed schedule: screen, close intake, generate,
PUT the contract rows with A01 at 09:40 room-i23, confirm).
The PA4 rubric (S4) says: as int-comms read A01 or its CV, submit A01's
assessment → 403 or 404 and nothing changes; lists return only the caller's
assigned interviews; the A01 screening note appears in no answer to an
applicant or an interviewer, before and after confirmation and after an
assessment.

Create src/server/test/interviews-assessment.test.mjs. Names start with the
rule id. Cover at least:
1. "R8 the assigned interviewer submits one assessment after the interview ends"
   — after confirmation (clock 22:01 on 30 Nov): int-content POST A01 → 409
   INTERVIEW_IN_PROGRESS; exec PATCH /api/demo/clock {"now":"2026-12-01T10:00"};
   invalid body {"rating":6,"recommendation":"maybe","summary":""} → 400 with
   fields rating, recommendation, summary; valid body → 201 equal to the
   contract example (submittedAt only checked as YYYY-MM-DDTHH:mm, summary
   stored trimmed — send it with surrounding spaces); second POST → 409
   ALREADY_ASSESSED and the first assessment is unchanged.
2. "R8 no assessment before the schedule is confirmed" — clock already past the
   interview end, schedule saved but not confirmed: int-content POST A01 →
   409 NOT_CONFIRMED and nothing stored; then exec confirms and the same POST
   → 201.
3. "S4 int-comms cannot read or assess A01" — after confirmation and the clock
   step: int-comms GET /api/interviews/A01 → 403 or 404, GET
   /api/applications/A01/cv → 403 or 404, POST A01 assessment → 403 FORBIDDEN
   (contract check 3); int-content GET /api/interviews/A01 shows
   assessment null; then int-content POST → 201 (the pairing success).
4. "S4 an interviewer lists only the interviews assigned to them" — before
   confirmation both interviewers get an empty list; after it int-content
   gets exactly A01, A03 and int-comms exactly A02, A04; int-content can open
   the CV of A01 (200, Content-Type application/pdf, body starts with %PDF-)
   but not before confirmation (403 or 404).
5. "R8 an applicant or a missing token cannot submit an assessment" —
   no token 401; studentA 403; nothing stored; then int-content 201.
6. "R8 an unknown or unscheduled application returns 404" — POST
   /api/interviews/A99/assessment and /api/interviews/A05/assessment (A05 is
   rejected, so has no interview) as int-content → 404 NOT_FOUND; paired with a
   201 on A01.
7. "R8 the assessment survives a restart and reaches the Executive" — after
   201, restartServer() without reseeding: int-content GET /api/interviews/A01
   still shows it with canAssess false; exec GET /api/applications/A01 shows
   the same assessment (as 04-applications.md specifies the executive view);
   studentA GET /api/applications/A01 does NOT contain the assessment.
8. "S4 the A01 screening note never reaches an applicant or an interviewer" —
   read the exact note text as exec from GET /api/applications/A01 (do not
   hard-code a guess); then, as studentA, int-content and int-comms, call
   every GET of the contract each role may call (applications/mine,
   applications/A01, interviews, interviews/A01, interviews/A03, campaigns/current,
   and any other GET in docs/api that role can call) at three moments:
   before confirmation, after confirmation, after the A01 assessment.
   Assert the raw response text never contains the note text (and never
   contains "internalNote"). Pair with a successful 201 assessment in the
   same test.

Some read checks may already pass because GET routes exist; each test must still
contain the POST assessment that cannot succeed today, so that every test fails
now. Report any test that passes on the first run.

HARD RULES: only create src/server/test/interviews-assessment.test.mjs. Do not
edit server code, other tests, the contract, shared, mock or the seed. If the
contract is unclear or a rubric line contradicts it, STOP and ask. No
.skip/.only/todo. No commit, no push.

CHECK AND REPORT (PowerShell, from src/server):
  $env:DATABASE_URL='postgresql://postgres@127.0.0.1:5432/clubflow_test'; node --env-file-if-exists=.env --test test/interviews-assessment.test.mjs; Remove-Item Env:DATABASE_URL
Report a table: test | first failing request | expected vs actual; list any test
that passes; git status --short.
```

### Prompt 6 — implement POST assessment (make R8/S4 green)

```text
Review of src/server/test/interviews-assessment.test.mjs: accepted and committed
(8 red on 404). Both of your decisions are right: notifications belong to Thành,
so keep test 8 status-agnostic there; the applicant view must not have an
"assessment" key.

Now implement POST /api/interviews/:applicationId/assessment in
src/server/src/interviews.mjs, exactly as src/docs/api/07-interviews.md says, so
that interviews-assessment.test.mjs passes.

READ: 07-interviews.md (checks in this exact order: 404 NOT_FOUND → 409
NOT_CONFIRMED → 403 FORBIDDEN → 409 ALREADY_ASSESSED → 409 INTERVIEW_IN_PROGRESS
→ 400 VALIDATION / BAD_JSON; the 201 body); src/server/src/interviews.mjs (the
existing GET routes and their select); src/shared/schedule.js assessmentErrors
and MAX_SUMMARY (reuse them); src/mock/routes/interviews.mjs (same behaviour in
memory); src/server/src/demo-clock.mjs (the demo minute in PostgreSQL).

DESIGN:
- Interviewer role only, as the router already does (401 / 403 for others).
- ONE transaction: SELECT the interview row joined to its application and
  campaign with FOR UPDATE on the interviews row, so two concurrent submissions
  cannot both succeed. 404 when the application does not exist or (once
  confirmed) has no interview; 409 NOT_CONFIRMED when the campaign is not
  confirmed; 403 when interviewer_id is not the token's user id; 409
  ALREADY_ASSESSED when assessment is not null; 409 INTERVIEW_IN_PROGRESS when
  the demo minute is before ends_at; then validate the body with
  assessmentErrors.
- Store assessment = {interviewerId, interviewerName (from the users table, by
  the token's id — never from the body), rating, recommendation,
  summary (trimmed), submittedAt (demo minute)}. Only these fields; unknown body
  fields are ignored.
- Answer 201 {interview} in the same shape as GET /api/interviews/:applicationId
  (reuse its query so canAssess is false now).
- Parameterized SQL only. No schema change, no new package.
- Do not touch applications.mjs, campaigns.mjs or schedule.mjs. If a test fails
  because of their code, STOP and tell me which request and why.

HARD RULES: do not edit anything in src/server/test/, src/docs/api/,
src/shared/, src/mock/, src/client/ or the seed. Never change a test to pass —
stop and explain. No commit, no push.

CHECK AND REPORT (PowerShell, from src/server):
  $env:DATABASE_URL='postgresql://postgres@127.0.0.1:5432/clubflow_test'; node --env-file-if-exists=.env --test test/interviews-assessment.test.mjs; npm test; Remove-Item Env:DATABASE_URL
and from src/: npm test.
(Ignore only the two known "Foundation replays 01-auth.md / 03-interview-setup.md"
crashes, exit code 3221226505.)
Report pass/fail counts per run, any failing assertion, git status --short,
git diff --stat, and git diff HEAD -- src/server/test src/docs/api src/shared src/mock
(must be empty).
```

### Prompt 7 — red test for the GET detail 403 (contract mismatch you found)

```text
Review of the assessment route: accepted and committed. Gap 1 (broken JSON
answered 400 before the other checks by express.json) — leave it; it is the
shared middleware and still answers 400 in the error shape.

Gap 2 must be fixed, because the marker sends every contract example: 
07-interviews.md says GET /api/interviews/A02 as int-content → 403 FORBIDDEN
("a confirmed interview assigned to another interviewer"), while Express answers
404. The contract keeps 404 for an unknown application, a schedule not yet
confirmed, or an application with no confirmed interview.

TEST FIRST. Add ONE new test to the END of
src/server/test/interviews-assessment.test.mjs (do not change the existing 8):
"S4 opening another interviewer's confirmed interview returns 403 FORBIDDEN"
— after confirmation: int-content GET /api/interviews/A02 → 403 FORBIDDEN in
the error shape, and int-comms GET /api/interviews/A01 → 403; GET
/api/interviews/A99 as int-content → 404; GET /api/interviews/A05 (rejected,
no interview) → 404; before confirmation, int-content GET /api/interviews/A01
→ 404 (contract); pair with int-content GET /api/interviews/A01 → 200 after
confirmation.

Run only that file and show this new test fails on the 403 assertion (got 404)
while the other 8 still pass. Do not change server code yet. No commit.
Report the failing assertion and git diff --stat (only the test file changed,
additions only — show git diff to prove no existing line changed).
```

### Prompt 7b — fix GET detail, then replay contracts 06 and 07 on Express

```text
The 403 test is committed and red. Now:

PART A — fix src/server/src/interviews.mjs GET /:id so the new test passes:
same 404 cases as the contract; 403 FORBIDDEN when the campaign is confirmed and
the interview exists but interviewer_id is not the token's user. The
interviewer must still never receive another interviewer's data. Do not edit
tests. Run interviews-assessment.test.mjs and the whole npm test (from
src/server, DATABASE_URL = clubflow_test as before), and npm test from src/.

PART B — replay the contract examples against a real seeded server, the way the
marker does (AGENTS.md "Acceptance and packaging"). From src/server, with the
demo database in .env (postgresql://postgres@127.0.0.1:5432/clubflow):
  1. Check first that port 3001 is free: netstat -ano | findstr LISTENING | findstr :3001
     If something listens there, STOP and tell me (do not kill it).
  2. npm run seed, then start the server in the background (npm start).
  3. From src/ run, in this order on the SAME server (06 needs the state that
     04 creates, 07 needs the confirmed schedule from 06 — see the
     "Storage" paragraph of 06-schedule.md):
       node checks/contract-check.mjs --base http://localhost:3001 --only 04-applications.md
       node checks/contract-check.mjs --base http://localhost:3001 --only 06-schedule.md
       node checks/contract-check.mjs --base http://localhost:3001 --only 07-interviews.md
     (read checks/ for the exact path and flags if they differ; add
     --strict-values if Quang's foundation tests use it).
  4. Stop the server you started.
Report every FAIL line verbatim. For each failure in 06 or 07 (my endpoints),
explain the cause and propose the fix, but DO NOT fix it yet. Failures in 04
belong to Thành — just list them. If the Node 24 / Windows exit crash
(3221226505) appears, say so and whether the output reported 0 FAIL.

HARD RULES: only src/server/src/interviews.mjs may change. Do not edit tests,
contract, shared, mock, seed or other server files. No commit, no push.
Report: test counts, contract-check summaries, git status --short, git diff --stat.
```

### Prompt 8 — red test: 06 and 07 must replay alone on a fresh seed

```text
Review of the GET 403 fix: accepted and committed.

PROBLEM FOUND BY MY OWN CHECK. The PA4 rubric (step 5 of marking) says: "Before
each contract file and each check we stop the server, seed again and start it.
So each file of docs/api/ and each check works on its own, on a fresh seed:
where it needs a state the seed does not have, it starts with the requests that
create it through the API, and the file says so in a line under its
## Changes." Your replay ran 04 → 06 → 07 on one server, which the marker never
does. I replayed each file ALONE after a fresh seed (--strict-values):
  06-schedule.md   2/9 examples answered as written; 7 FAIL
  07-interviews.md 2/11 examples answered as written; 9 FAIL
because on the seed A01 is still "submitted", A05/A07/A08 await review, the
clock is 12:00 on 30 Nov, and (for 07) nothing is confirmed.

STEP 1 (this prompt) — TEST FIRST, NO CONTRACT OR CODE CHANGE.
Create src/server/test/schedule-contract.test.mjs, copying the pattern of the
"Foundation replays <file> against a freshly seeded Express server" tests in
src/server/test/foundation-contract.test.mjs (http-fixture reseeds before each
test; run checks/contract-check.mjs with --base, --only <file>,
--strict-values; assert the "N/N examples answered as written; 0 FAIL" line):
  "R5 R6 R7 replay 06-schedule.md against a freshly seeded Express server"
  "R8 S4 replay 07-interviews.md against a freshly seeded Express server"
Run that file alone and show both fail with the FAIL counts above.
Also read src/checks/foundation.test.mjs and tell me how the MOCK test replays
the contracts (I believe: all files in order, one shared in-memory state) and
what will break there if 06 and 07 start with their own set-up requests
(e.g. a second confirm answering 409 LOCKED, a clock PATCH to an earlier time).
Read src/checks/contract-check.mjs / its README for any option that helps
(per-file reset, a seed endpoint on the mock, skipping set-up blocks, etc.).
Then PROPOSE the smallest change that makes BOTH true:
  (a) each of 06 and 07 passes alone on a fresh Express seed;
  (b) src/ npm test (the mock sequential replay) stays green.
Do not implement the proposal yet.

HARD RULES: only create src/server/test/schedule-contract.test.mjs. Do not edit
the contract, checks/, mock/, shared/, seed, server code or other tests.
No commit. Report: the two failing assertions, git status --short, and your
proposal with the exact files it would touch.
```

### Prompt 8b — make 06 and 07 self-contained (contract change only)

```text
Your proposal is approved by me (Cường, owner of 06-schedule.md and
07-interviews.md): 06 sets up its own screening and clock and stops before the
successful confirm; 07 sets up screening, clock, generate, the valid PUT, the
successful confirm and the 409 LOCKED PUT. The red replay test
src/server/test/schedule-contract.test.mjs is committed. I will inform Quang
and Thành; record that in the Changes lines as "agreed by Cường (owner);
Quang and Thành informed".

DO IT IN THIS ORDER:
1. Try the change on COPIES first, outside the repo (contract-check --repo, as
   you suggested), against:
   (a) a fresh Express seed, 06 alone, then reseed + 07 alone (--strict-values);
   (b) the mock sequential replay of ALL files, the way
       src/checks/foundation.test.mjs runs it.
   Iterate on the copies until both are clean.
2. Only then copy the final text into src/docs/api/06-schedule.md and
   src/docs/api/07-interviews.md:
   - set-up requests at the top of each file, written as normal contract
     examples (request + expected answer) so the checker sends them;
   - update the "Storage" replay paragraph of 06 and the replay sentence of 07;
   - one dated line (2026-12-07) under ## Changes of each file saying the file
     now creates its own state through the API from a fresh seed, which
     examples moved from 06 to 07, and the agreement line above.
   Keep every other example byte-for-byte; keep every endpoint documented with
   at least one example (README table).
3. Run, and paste the summary lines:
   - from src/server (DATABASE_URL=clubflow_test as before):
     node --env-file-if-exists=.env --test test/schedule-contract.test.mjs   → 2/2 pass
     npm test   → only the two known Node 24 crashes may fail
   - from src/: npm test   → 22/22
   - the two manual alone-on-fresh-seed replays on port 3001 with the demo
     database (check the port first; stop the server after; reseed at the end
     so the demo DB is back to the seed).

HARD RULES: only src/docs/api/06-schedule.md and src/docs/api/07-interviews.md
may change in the repo (plus temporary copies outside it, deleted at the end).
Do not touch checks/, mock/, shared/, server code, the seed or any test —
if (a) and (b) cannot both pass without that, STOP and tell me why.
No commit, no push.
Report: the summaries above, git status --short, git diff --stat, and
git diff -- src/docs/api (I will read it).
```

### Prompt A1 — line-by-line audit of my modules (report only)

```text
Before the documentation, I want a hard audit of everything we wrote for
C8–C10. REPORT ONLY — do not change any file, do not commit.

Scope (read every line): src/server/src/schedule.mjs,
src/server/src/interviews.mjs, the parts of src/shared/schedule.js they call,
src/server/src/start.mjs, and the code of OTHER modules that reads or writes
the same data: campaigns.mjs (C4 setup, needsRegeneration, LOCKED),
applications.mjs (screening, applicant view with "interview", CV access for
interviewers), schema.sql, seed.mjs, demo-clock.mjs. Also read Thành's branch
without checking it out: git show origin/pa4/thanh:src/server/src/outcomes.mjs
(it reads interviews.assessment for C11) and
git diff origin/main...origin/pa4/thanh -- src/server/src/schema.sql src/server/src/seed.mjs.

For each of these, say SAFE or BUG/RISK, with the line and a concrete request
sequence that would show it:
1. Malformed input that could reach a 500 or be stored: rows not an array,
   rows items null / string / number, missing fields, extra fields, very long
   strings, 10 000 rows, duplicate applicationId, startsAt "2026-12-01T9:00",
   duration "20" (string), 20.5, windowStart "24:00", date on a day with no
   slot; assessment rating "4", 4.5, 0, null; summary 1001 chars, non-string,
   only spaces; path ids like ' OR '1'='1, %00, very long.
2. Data flows across modules:
   - application shortlisted → rejected (or back to submitted) AFTER generate
     / AFTER PUT: what GET, PUT and confirm do; can a rejected application end
     up in the interviews table?
   - C4 change after generate: interviewer removed from a position, room
     removed, duration changed, slot changed → needsRegeneration, SCHEDULE_STALE
     on PUT and confirm.
   - screening PATCH and generate/PUT/confirm at the same time: are they
     serialized by the same campaign row lock (FOR UPDATE OF c)?
   - two confirms or two assessments at the same time.
   - demo clock: string comparison of "YYYY-MM-DDTHH:mm" values, boundary
     minutes (assessment exactly at ends_at; intake at closesAt and +1).
   - after confirm: every write path of every module that changes campaign,
     setup, applications or schedule answers 409 LOCKED (list each route
     and whether it checks campaigns.confirmed inside its transaction).
   - confirmed interviews → applicant view, interviewer CV access, Thành's
     outcomes (does outcomes.mjs need anything from us that we do not write,
     e.g. interviewer name, submittedAt format?).
   - restart without reseed: is anything kept only in memory?
3. Security: S1 (any SQL built from strings or with sort/filter names from the
   request), S4 (any GET that returns another interviewer's data, the A01
   note, or an assessment to an applicant), errors leaking stack traces or SQL.
4. Mock vs Express parity for the same request (same codes, same messages
   where the contract fixes them).
5. Anything in the existing tests that would pass even if the code were wrong
   (weak assertions).

Report as a table: # | severity (High/Medium/Low) | file:line | what happens |
request sequence to reproduce | suggested fix. Then the list of things you
checked and found SAFE. Do not fix anything yet.
```

### Prompt F1a — tests for the audit findings (red first)

```text
Good audit. Decisions (Cường):
- FIX now, in my code: #1 (NUL in path ids → 404 on my routes), #2 (NUL in
  the assessment summary → 400 fields.summary; do it in assessmentErrors in
  src/shared/schedule.js — I own that function, so the mock answers the same),
  #3 (BAD_JSON before LOCKED on generate and PUT), #4 (more rows than
  Shortlisted applications → 400 fields.rows, one message, no per-row flood),
  #8 (ORDER BY id).
- ADD tests: #11 (rejected after save is not confirmed into interviews),
  #12 (parallel confirms / parallel assessments: exactly one succeeds),
  #10 (make the refused() helper require a non-null, non-array fields object).
- DOCUMENT only (no change): #5, #6, #7, #14. I will tell Quang and Thành about
  NUL in their routes (applications.mjs screening, campaigns.mjs lookup,
  internalNote); do not touch their files.

STEP 1 — TESTS ONLY, no server or shared code yet.
Create src/server/test/schedule-hardening.test.mjs (copy the helpers you need;
do not edit the four existing test files EXCEPT the refused() helper change of
#10, which must only make the check stricter — show its diff). Names start with
the rule id:
  "S1 a NUL byte in a schedule or interview path id returns 404, not 500"
     (GET /api/campaigns/%00/schedule as exec, GET /api/interviews/%00 and
     POST /api/interviews/%00/assessment as int-content → 404 NOT_FOUND;
     paired with a 200 on /api/campaigns/current/schedule)
  "R8 a NUL character in the assessment summary returns 400 per field"
     (→ 400 VALIDATION fields.summary, nothing stored; then a valid 201)
  "R6 a body that is not an object returns 400 BAD_JSON even after confirmation"
     (generate and PUT with [] after confirm → 400 BAD_JSON; a valid PUT → 409 LOCKED)
  "R6 more rows than Shortlisted applications is refused with one rows error"
     (PUT 10 000 copies of the A01 row → 400 with fields.rows only, answer
     under 10 KB; then a valid PUT → 200)
  "R7 an application rejected after the draft was saved is not confirmed"
     (save, reject A04, confirm 200; int-comms lists only A02; A04 has no
     interview in any view; int-comms CV of A04 refused)
  "R7 two confirmations at the same time: exactly one succeeds"
     (Promise.all of two confirms → one 200, one 409 LOCKED; interviews list
     has no duplicates)
  "R8 two assessments at the same time: exactly one is stored"
     (Promise.all → one 201, one 409 ALREADY_ASSESSED; stored assessment equals
     the 201 body's)
Run the new file and the four existing files. Expected: the first four new
tests fail for the right reason (500 instead of 404/400, 409 instead of 400,
many fields instead of one); the last three may pass from the start — say so.
The existing tests must still pass with the stricter helper.

HARD RULES: no change to server code, shared, mock, contract or seed in this
step. No .skip/.only/todo. No commit.
Report: table test | result | failing assertion; the diff of the refused()
helpers; git status --short; git diff --stat.
```

### Prompt F1b — fix the audit findings

```text
The hardening tests are committed (4 red). Now fix, and only this:
- #1: one router.param (or equivalent) in schedule.mjs and interviews.mjs that
  answers 404 NOT_FOUND for an id that does not match /^[A-Za-z0-9_-]{1,80}$/
  (same rule as Thành's outcomes.mjs), before any SQL. "current" must still work.
- #2: in src/shared/schedule.js assessmentErrors, refuse a summary containing
  "\u0000" with a fields.summary message (Vietnamese, like the other messages).
- #3: requireObject(req.body) before the transaction in generate and PUT.
- #4: in schedule.mjs PUT, before rowsErrors: if rows is an array longer than
  the number of Shortlisted applications → 400 VALIDATION with only
  fields.rows. Do not change shared rowsErrors.
- #8: ORDER BY id in interviews.mjs.
- Add short code comments for #6 (DELETE before INSERT is safe only because a
  confirmed campaign answers LOCKED) and #7 (C4 interviewer ids must be user ids).

HARD RULES: do not edit any test, the contract, mock, seed, or other members'
files. Never weaken a test — stop and explain instead. No commit.
CHECK: from src/server (DATABASE_URL=clubflow_test): the 5 schedule/interview
test files, then npm test; from src/: npm test (mock must stay 22/22 and 70/70
examples). Report counts, any failure, git status --short, git diff --stat,
git diff HEAD -- src/server/test src/docs/api src/mock (must be empty), and the
full diff of src/shared/schedule.js.
```

### Prompt A2 — integration build with Thành's branch (local only)

```text
Next: check that my branch and Thành's work together, the way the team will
merge them. Work in a SEPARATE worktree so my checkout stays on
pa4/cuong-schedule:

  cd "D:\học tập\26-27\kì 7\Phát triển úng dụng web\PA2\ClubFlow"
  git fetch origin
  git worktree add -b integration/cuong-thanh ..\ClubFlow-integration HEAD
  cd ..\ClubFlow-integration
  git merge --no-ff origin/pa4/thanh

There is one expected conflict in src/server/src/start.mjs (both branches
add a router mount). Resolve it by keeping BOTH mounts (schedule and outcomes)
in a sensible order; if any other conflict appears, STOP and tell me.
Do NOT push this branch and do not merge anything into my branch.

Then in the worktree:
- copy src/server/.env from the main checkout (it is git-ignored; never print
  it); install: npm ci --ignore-scripts in src/, src/server/ and src/client/.
- run from src/: npm run lint, npm run format:check, npm test.
  Thành added ESLint and Prettier gates to CI — report every lint error in MY
  files (schedule.mjs, interviews.mjs, my three test files) separately.
- run from src/server with DATABASE_URL=postgresql://postgres@127.0.0.1:5432/clubflow_test:
  npm test (report all failures; the two Node 24 "Foundation replays" crashes
  with exit 3221226505 and "0 FAIL" in their output are known).
- replay EVERY contract file ALONE on a fresh seed of the demo database
  (postgresql://postgres@127.0.0.1:5432/clubflow), the way the marker does:
  for each of 00..09: check port 3001 is free, npm run seed, start the server,
  node checks/contract-check.mjs --base http://localhost:3001 --only <file> --strict-values,
  stop the server. Report one line per file (N/M, FAIL lines verbatim).
  Finally reseed.
- build the client (npm run build from src/) and say whether it succeeds.

Report: merge result, lint/format results, test counts, the 10-file replay
table, build result, and git -C ..\ClubFlow-integration log --oneline -3.
Do not fix anything yet; do not commit anything except the merge commit in the
integration worktree.
```

### Prompt L1 — lint fix after A2

```text
A2 accepted. One fix on MY branch (pa4/cuong-schedule, main checkout, not the
integration worktree): remove the unused import `get` from
src/server/test/schedule-confirm.test.mjs line 6. Change nothing else in that
file (no assertion, no formatting). Then, from src/ of the main checkout, run
`npx eslint server/src/schedule.mjs server/src/interviews.mjs shared/schedule.js
server/test/schedule*.test.mjs server/test/interviews-assessment.test.mjs`
(install dev deps only if eslint is missing: it exists on Thành's branch, not
on mine — if so, run the same eslint command inside ..\ClubFlow-integration
after copying the one-line change there by hand, and do not commit there).
Run schedule-confirm.test.mjs once (DATABASE_URL=clubflow_test) to show it still
passes. No commit. Report: git diff (must be one removed line), eslint result,
test result.
```

### Prompt F2 — QA-05: refresh the schedule after a refused confirmation

```text
An independent QA session tested the merged build (pa4/cuong-schedule +
pa4/thanh). Everything in C8–C10 passed (R5 143/143, R6 15/15, R7 40/40,
R8 67/67, S4 75/75, persistence 16/16, 10 parallel confirms/assessments →
exactly one). One defect is mine:

QA-05 (Low, criterion 3, C9 UI): page /executive/schedule is open on a valid
draft; the stored draft is changed behind it (A01 and A02 saved at 09:00
through the API); clicking "Phê duyệt & xác nhận lịch" shows the server's
refusal text correctly, but the table and counters still say
"4 đề xuất · 0 xung đột" until a reload.

Fix in src/client/src/features/schedule/SchedulePage.jsx, confirm(): on a 409
WITH fields (SCHEDULE_NOT_READY), keep setNotReady(err.fields) AND reload the
stored schedule with the existing refresh(), so rows/counters show the server's
state. Check that refresh()/load() does not clear the notReady list or the
message, and that it cannot drop unsaved edits (confirm is only enabled when
there are none — verify that in the code and say so). Change nothing else.

On MY branch (main checkout, pa4/cuong-schedule). Do not touch server code,
tests, contract, mock or other members' files. No commit.
CHECK: from src/: npm test (22/22) and npm run build. Then verify in a browser
against Express on port 3001 with the demo DB (check the port first; reseed;
stop the server and the preview afterwards; reseed at the end): reproduce the
QA-05 steps and report what the table shows after the refusal.
Report: git diff, test/build results, the browser observation.
```

### Prompt B1 — given to a separate QA session

```text
You are an independent QA/QC tester for the ClubFlow PA4 Express back end.
You did not write this code. Your job is to FIND DEFECTS, not to fix them.
You must not edit, create or delete any file inside the repository, and must
not run git commands that change anything (no commit, checkout, switch, merge,
stash, reset, push). Throw-away scripts go in a folder OUTSIDE the repo, e.g.
D:\học tập\26-27\kì 7\Phát triển úng dụng web\PA2\QA-scratch\ .

SYSTEM UNDER TEST: the integration worktree
  D:\học tập\26-27\kì 7\Phát triển úng dụng web\PA2\ClubFlow-integration
(my branch pa4/cuong-schedule merged with Thành's pa4/thanh; already installed).
Focus: scheduling and assessments (C8–C10, rules R5, R6, R7, R8-assessment,
S4-interviewer), and how they interact with screening (C7), interview setup
(C4) and outcomes/notifications (C11).

ENVIRONMENT — use ONLY these, so you never disturb the other session:
- PostgreSQL 17 in Docker container "clubflow-pg" on 127.0.0.1:5432 (trust).
  Your demo DB: postgresql://postgres@127.0.0.1:5432/clubflow_qa
  Your test DB: postgresql://postgres@127.0.0.1:5432/clubflow_qa_test
  Never use the databases clubflow or clubflow_test.
- Run the server on PORT 3101 (never 3001 or 5173). Pass variables on the
  command line / PowerShell $env: for your process only; do not edit .env.
  JWT_SECRET: generate a random 64-hex value yourself. APP_TODAY and
  UPLOAD_DIR: as in src/server/.env.example (UPLOAD_DIR may point to your
  scratch folder).
- Seed: from src/server, `node src/seed.mjs` with those variables.
- Demo accounts: <name>@clubflow.test / <name>-demo for exec, studenta,
  studentb, int-content, int-comms.
- Known, ignore: on Node 24 / Windows the "Foundation replays 01-auth.md /
  03-interview-setup.md" tests crash with exit code 3221226505 while
  reporting 0 FAIL.

READ FIRST: D:\học tập\26-27\kì 7\Phát triển úng dụng web\PA2\DOCUMENT_PA4\PA4-rubric-express-back-end.md
(the marker's procedure, R1–R8, S1–S5 tables), the worktree's AGENTS.md,
src/docs/api/README.md, 03-interview-setup.md, 04-applications.md,
06-schedule.md, 07-interviews.md, 08-outcomes.md, 09-notifications.md.

TEST PLAN (do all, record evidence: request, status, body excerpt):
1. Marker procedure: npm test in src/server against clubflow_qa_test (fresh);
   then for each of 06, 07, 08, 09: reseed clubflow_qa, start on 3101,
   node checks/contract-check.mjs --base http://localhost:3101 --only <file> --strict-values, stop.
2. R5: generate only Shortlisted; interviewer of the right position; free room;
   one duration (15/20/30, try each); same student never overlapping;
   Unassigned with reason, never rejected. Try windows that leave some
   applications unassigned and check every reason string against 06.
3. R6: the rubric's exact case (A01 and A02 both 09:00–09:20 → both Conflict
   naming each other); same interviewer twice; same room twice; back-to-back
   is NOT a conflict.
4. R7: every refusal of confirm (409, names the applications, NOTHING changes
   — verify by reading back schedule, interviews list, applicant view); then a
   successful confirm; then EVERY write of the contract (campaign draft,
   publish, interview setup, screening, schedule generate/PUT/confirm,
   application submit) → 409 and nothing changed.
5. R8 assessment: only the assigned interviewer, once, after confirmation,
   not before the interview end (exact minute boundary), validation per field;
   then Executive records Pass/Fail and publishes per application (08), the
   applicant sees the result on that application and a notification (09),
   the other application of the same student is unchanged.
6. S4 (rubric list): as studentB read A01, its CV, list applications; as
   int-comms read A01 / its CV / submit its assessment; as studentA shortlist,
   reject, edit or confirm the schedule, record a result; no token on a CV;
   and as studentA, int-content, int-comms call EVERY GET they may call before
   confirmation, after confirmation and after an assessment, searching the raw
   body for the A01 internal note text (read it as exec first) → never found.
7. S1 on my endpoints: ' OR '1'='1 and '; DROP TABLE users; -- in every path
   id, body field and query of 06/07 → no 500, no extra data.
8. Robustness: broken JSON, wrong types, null, arrays instead of objects,
   huge arrays, unknown fields (never stored), 10 parallel confirms or
   assessments (exactly one succeeds), a screening PATCH racing a confirm.
   ANY 500 is a defect.
9. Persistence: after the walk, restart the server WITHOUT reseeding; schedule,
   confirmation, assessment, outcome and notification are all still there.
10. Front end (criterion 3): build is in src/client/dist of the worktree. Serve
   it with `npx vite preview --port 4173` from src/client. Its /api proxy is
   fixed to http://localhost:3001 (vite.config.js — do NOT edit it), so for
   THIS step only: check `netstat -ano | findstr LISTENING | findstr :3001`
   is empty, then run the server on PORT 3001 with your clubflow_qa database,
   and stop it afterwards. If 3001 is busy, stop and report. Walk C8–C10 in the browser as
   exec and the interviewers: the Unassigned reason, the Conflict at
   09:00–09:20 and a refused confirmation must appear on screen with the
   server's text; after restarting the server with a DIFFERENT JWT_SECRET,
   opening a page must send the user to sign-in with a message.

At the end stop every process you started and leave ports 3001/3101/4173 free.

REPORT FORMAT (this goes back to the developer, keep it exact):
- Summary: counts of tests run / passed / failed per area 1–10.
- Defects table: ID (QA-01…) | Severity (Blocker/High/Medium/Low) | Rule
  (R5…S4/C#) | Endpoint | Steps (exact requests) | Expected (quote contract or
  rubric line) | Actual (status + body excerpt) | Owner guess (Cường /
  Thành / Quang).
- Not a defect but risky: list.
- What you could not test and why.
```

### Prompt 9 — documentation for C8–C10 (BACKEND.md, AI-LOG, HARNESS, brief)

```text
The self-contained 06/07 contract is committed; schedule-contract.test.mjs is
green. My code work for PA4 is done. Now the documentation, in English, from
the real history only (read `git log --oneline origin/main..HEAD` and the
diffs; quote real commit hashes, test names and outputs — invent nothing).
The independent QA session's report is in
D:\học tập\26-27\kì 7\Phát triển úng dụng web\PA2\QA-scratch\QA-REPORT-B1.md
— use its numbers as evidence (do not copy the scratch scripts into the repo).

READ: the PA4 rubric sections "What BACKEND.md must contain", criterion 8
(brief) and 9 (AI-LOG) — the rubric text is in
D:\học tập\26-27\kì 7\Phát triển úng dụng web\PA2\DOCUMENT_PA4\PA4-rubric-express-back-end.md;
AGENTS.md "Tests and evidence"; the existing entries in pa/PA4/AI-LOG.md,
pa/PA4/brief.md, pa/PA5/HARNESS.md and src/BACKEND.md (copy their style).

1. src/BACKEND.md
   - "Rules and checks" table: replace the "pending" rows R5, R6, R7 and the
     assessment part of R8 and the interviewer part of S4 with: the file that
     enforces it (server/src/schedule.mjs, server/src/interviews.mjs,
     shared/schedule.js), the exact names of the tests that prove it (test
     file + test name), and keep Thành's parts of R8 and S4 as they are.
   - Add a section "Reproduce R5–R8 and S4 (scheduling and assessments)" with
     the requests that show each rule, written like the contract examples
     (http request/answer pairs). Each check starts from a fresh seed, so it
     must begin with the set-up requests (screening A01/A05/A07/A08, clock
     22:01, generate ... as needed) — refer to the "Set-up from a fresh seed"
     sections of 06/07 instead of repeating them where that is enough.
     Required: R5 generate rows + one Unassigned reason; R6 A01 and A02 both at
     09:00–09:20 → both Conflict naming each other; R7 refused confirm 409
     naming applications, successful confirm, then 409 LOCKED on PUT schedule
     and on PUT interview-setup; R8 409 INTERVIEW_IN_PROGRESS, 201, 409
     ALREADY_ASSESSED; S4 int-comms GET /api/interviews/A01 → 403 and POST
     A01 assessment → 403, studentA POST confirm → 403.
   - "Data model": describe campaigns.schedule_draft
     ({settings, rows, savedAt, confirmedAt, needsRegeneration}) and the
     interviews table (written once, in the confirm transaction; assessment
     jsonb), and that state/reason/conflicts/warnings are computed on read.
   - "Open handoff items": remove the C8–C10 items that are done; add that
     06 and 07 now replay alone on a fresh seed, and list for Thành (as found
     by our replay, not fixed by us): GET /api/applications/export and
     GET /api/notifications are missing on Express.
     Also add these, found in my manual browser test on 2026-12-07 (not fixed
     by us; owner in brackets):
       - [Thành] the applicant notification panel shows "Endpoint not found."
         because GET /api/notifications answers 404;
       - [Thành] the applicant's application detail page does not show the
         interviewer name, although the API sends interview.interviewerName;
       - [Thành] the Executive UI does not show an assessment's rating,
         recommendation or interviewer: the applications drawer shows none,
         /executive/results shows the summary only, and a 1000-character
         summary stretches the results table row (needs truncation);
       - [Quang] a malformed JSON body answers "Invalid JSON." in English
         while every other message is Vietnamese;
       - [Cường, UX, not fixed for PA4] "Phê duyệt & xác nhận lịch" has no
         confirmation dialog although "Tạo lại lịch nháp" has one; in the
         stale state a row whose room was removed still shows "Đề xuất".
   - Add a short "Manual end-to-end check (C8–C10)" paragraph: on
     2026-12-07 Cường ran C8–C10 through the React build (vite preview) on
     Express + PostgreSQL 17, then restarted the server WITHOUT reseeding:
     the confirmed schedule, the four interviews, the assessments and the demo
     clock were unchanged (10 API responses byte-identical before and after
     the restart). Restarting with a different JWT_SECRET made every old token
     answer 401 UNAUTHORIZED and the UI returned to /login with "Phiên đăng
     nhập đã hết hạn. Vui lòng đăng nhập lại.", then back to the same page
     after signing in. Keep it to facts; the scripts stay outside the repo.
2. pa/PA4/AI-LOG.md — append dated (2026-12-07) entries under ## PA#4, one
   per task, fields Tool / Asked for / Kept / Changed / Rejected / By hand.
   Tool: write your own tool name for the coding session, and "Claude Code
   (prompt writing and review)" where Claude reviewed. Entries, one each:
   R5/R6 tests; R5/R6 implementation; R7 tests; R7 confirm; R8/S4 tests; R8
   assessment; S4 GET 403; contract replay alone + contract change; code
   audit (A1) and hardening (806c11a red → a54ceac: NUL ids/summary 500 → 404/400,
   BAD_JSON before LOCKED, PUT row cap); integration build with pa4/thanh (A2:
   lint gate caught the unused import → 6658be6); independent QA session (B1:
   tool name of that session, results per area, defects QA-01..QA-05 and their
   owners — QA-01..04 handed to Thành/Quang, QA-05 fixed by us, e0ed635);
   manual browser test of C8–C10 (Tool: "Claude Code (browser pane and
   PowerShell checks)"; By hand: Cường restarted the server, including once
   with a different JWT_SECRET; results: more than 280 API edge cases in 14
   scripts kept outside the repo, 0 defects in the C8–C10 code, data kept
   after a restart without reseeding, expired-session redirect confirmed; the
   UI gaps listed in "Open handoff items" were handed to their owners).
   Make these at least as specific as the rubric example:
   - Rejected/Changed: "GET /api/interviews/A02 as int-content answered 404;
     07-interviews.md:63 expects 403; our new test (commit bc2206f) failed
     'expected 403, got 404'; asked for 403 only when a confirmed interview
     belongs to another interviewer" (+ fix commit hash).
   - Rejected: the reviewer's brief asked for NO_DRAFT on confirm; the
     assistant refused because the contract has no such error; we kept
     SCHEDULE_NOT_READY.
   - Caught: replay of 04 → 06 → 07 in sequence was 0 FAIL, but each file
     alone on a fresh seed gave 2/9 and 2/11 (commit 4ba491d red); fixed by a
     contract change, not by code (contract commit hash).
   - How tests were protected: after every request we ran
     git diff HEAD -- src/server/test src/docs/api src/shared src/mock and it
     was empty for every implementation step; the one test change (403) was
     additions only (15 lines, 0 removed).
   - By hand: Cường ran the commits, decided the contract questions, set up
     PostgreSQL 17 in Docker.
3. pa/PA5/HARNESS.md — add the two incidents (403 mismatch; replay only in
   sequence) in the existing incident style: the check that caught it, failing
   commit, repair commit, and the team rule that follows (e.g. "replay every
   contract file alone on a fresh seed before handing in"). Add the new test
   files to the command table if there is one.
4. pa/PA4/brief.md — append a section "## 2026-12-07 — Cường: scheduling and
   assessments (C8–C10)" and paste, IN ORDER AND VERBATIM, every prompt block
   (the text inside the ```text fences) from
   D:\học tập\26-27\kì 7\Phát triển úng dụng web\PA2\PA4-CUONG-PROMPTS.md:
   Prompt 1, 1b, 2, 3, 4, 5, 6, 7, 7b, 8, 8b, A1, F1a, F1b, A2, L1, F2, and
   B1 (marked as "given to a separate QA session") and this Prompt 9. Do not
   reword them. Do not copy the Vietnamese notes outside the fences.

HARD RULES: only these four files may change: src/BACKEND.md,
pa/PA4/AI-LOG.md, pa/PA5/HARNESS.md, pa/PA4/brief.md. Do not change code,
tests, contracts or SELF_ASSESSMENT_REPORT.md (the team scores it together).
Do not remove or rewrite other members' entries. No secrets, no .env values.
No commit, no push.
Report: git status --short, git diff --stat, and the new R5–R8/S4 rows of the
BACKEND.md table so I can review them.
```
