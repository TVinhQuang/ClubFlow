# PA3 working brief
## Initial request (English translation of Quang's Vietnamese instruction)
Start my part now, building on our PA2 website. My part provides the shared foundation for the other team members to plug in their own endpoints. Give particular care to that integration and tell me if my input is needed.

## Previously agreed scope supplied to the assistant
Quang owns C1–C4, the React shell, session, guard, four demo accounts, campaign and interview setup, and the shared mock. Thành owns applications and results. Cường owns scheduling and assessment. The teaching update requires return to the intended authorized URL, persistence on reload, and redirecting a wrong-role visitor to their own home.
Follow docs/api/ before connecting screens. Use relative API paths, one shared session and the PA2 visual system. Document missing endpoints and coordinate changes before editing the contract or mock during UI work. Verify the build offline, all four modes, direct URLs, sign-in and the three rubric widths. Record actual checks in AI-LOG.md.

## Follow-up request (English translation)

The PA3 link works, but its layout is missing parts of PA2. The assignment directories have been reorganized. Move the PA2 source and the PA3 work into the workspace's src folder so the application is easier to develop.

## Repository consolidation request (English translation)

Combine the two setups into one. From PA3 onward, the team develops the full website as one project. Remove the duplicate checkout after consolidation.

## C8–C10 requests by Nguyễn Thái Cường (24127336)

The prompts below were given, in this order and word for word, to the coding assistant for C8–C10 on branch `pa3/cuong-interviews`. The attached files were the PA#3 rubric, the ClubFlow brief, the team task split, the contract-check README and the session handoff.

### Round 0 — read and plan (2026-11-30)

```text
You are the coding assistant for Nguyễn Thái Cường (student ID 24127336), member C of the ClubFlow team, course CSC13008, assignment PA#3. My part is steps C8, C9 and C10. The deadline is 30 November 2026, 22:00.

Repository: D:\học tập\26-27\kì 7\Phát triển úng dụng web\PA2\ClubFlow, branch pa3/cuong-interviews. This branch is based on origin/pa3/thanh-applications, NOT on pa3/foundation as the handoff file says. Reason: C8 needs the shortlisted applications that my teammate Thành built (mock/data/applications.json, mock/routes/applications.mjs), and foundation has none. Two statements in the handoff are outdated: the PA#3 assignment documents are the files I attached, and the current branch is not feature/c. The task-split document and the handoff are in Vietnamese; read them as well.

This round is READ AND PLAN ONLY. Do not create, edit or delete any file. Do not run git commit, push, stash or reset.

1. Read every attached file: the PA#3 rubric, the ClubFlow brief, the team task split, the contract-check README and the handoff.
2. In the repository, read: AGENTS.md, FRONTEND.md, docs/api/*.md, mock/server.mjs, mock/http.mjs, mock/routes/*.mjs, mock/data/*.json, shared/validation.js, client/src/main.jsx, client/src/shared/*, client/src/pages/Setup.jsx, client/src/features/*/routes.jsx, client/src/features/applications/ReviewPage.jsx (as the UI pattern to follow), and checks/*.test.mjs.
3. Run `npm test` and `node --test checks/applications.test.mjs` to get a baseline. Report the real results.
4. Answer me briefly:
   a. The data you found from Quang (state.setup: duration, roomIds, assignments, slots) and from Thành (state.applications: A01–A08 with status and slotIds; the interviewFor function that reads state.schedule.rows; the application.assessment field; OutcomesPage showing assessment.summary). Give the exact field names.
   b. The mock state AFTER the contract checker has run examples 01→05: which applications are shortlisted, and whether A01 already has an outcome. My examples will run right after them on the same mock.
   c. The endpoints you propose for C8, C9 and C10: method, path, role, body and error codes. The contract files will be docs/api/06-schedule.md and docs/api/07-interviews.md, so they run after 05.
   d. Storage: state.schedule = {settings, rows:[{applicationId, startsAt, endsAt, roomId, interviewerId}], savedAt, confirmedAt}, matching Thành's interviewFor. Assessments are stored on application.assessment. If you think another design is better, give the reason; do not change it on your own.
   e. The React routes and the endpoints each route calls.
   f. The questions I must decide (see "Decisions for me" below), each with your recommendation.

Decisions for me. Raise them; do NOT choose on your own:
- The brief (section 3.2 step 5 and section 4 item 5) says the schedule may be confirmed only after applications close AND every application has been reviewed. Rubric step C9 only says confirmation is refused while any application is Unassigned or in Conflict. The seed has A05, A07 and A08 still "submitted". If confirmation follows the brief, the graders' walk (which only shortlists A01/A02) may not be able to confirm. Propose options for me to choose from.
- An interview outside the applicant's chosen availability: Conflict (blocks confirmation) or only a warning?
- The Communications position has only one interviewer (iv-comms). Moving A02 to 09:00 for the demo may also make it overlap A04's interviewer or room. Propose how to keep the demo scenario clear.

Stop after answering. Wait for my approval before the next round.
```

### Round 1 — API contract (2026-11-30)

```text
I approve your plan (sections 4a–4f), with these decisions and corrections.

My decisions:
1. Confirmation: option C. Refuse confirmation only while a shortlisted application is Unassigned or in Conflict. The C9 summary also shows, as visible warnings that do not block, the number of applications still awaiting review and whether applications have closed. This is a team decision (no product-owner post covers it); it will be recorded in FRONTEND.md in a later round.
2. An interview outside the applicant's chosen availability is a warning only, never a Conflict and never a 400.
3. Demo: use your proposal. Generate 09:00–11:00, then move A01 to 10:00–10:20 in room I.24 so it collides only with A02 (same Student A), then fix it by moving A01 to 09:40 in room I.23.
4. Empty seed (mock/data/schedule.json = {settings:null, rows:[], savedAt:null, confirmedAt:null}) and real first-fit generation in a shared module.

Corrections to your plan:
- Do NOT add GET /api/campaigns/:id/schedule/export. Under --strict-values the checker fails an example whose answer block has no body while the real answer has one (checks/contract-check.mjs, around line 563); Thành hit this with his CSV export. The schedule table is exported in the browser from the rows shown, through a function in shared/schedule.js. No endpoint is needed.
- Keep your field names (windowStart, windowEnd, state, kind, rating, summary, SCHEDULE_NOT_READY, ALREADY_ASSESSED, NOT_CONFIRMED). From now on the contract is the source of truth; later rounds must follow it exactly.
- The extra example in 07 calling Thành's GET /api/applications/A01 as studentA is fine, because that endpoint is already in the table. Do not change his contract file.

This round writes the CONTRACT ONLY. You may create or edit exactly three files: docs/api/06-schedule.md, docs/api/07-interviews.md and docs/api/README.md. Do not touch mock/, shared/, client/ or any other file. Do not commit.

Requirements:
1. Write in English, following the tone and format of docs/api/03-interview-setup.md and 04-applications.md.
2. README.md: add one row per new endpoint (method, path, role, file) and one line under `## Changes` dated 2026-11-30.
3. For every endpoint, state: who may call it; path and query parameters; the body (each field's type, whether it is required, its limits); the success answer; and every error that can happen (400 with field names, 401, 403, 404, 409). Use the shared error shape {"error":{"code","message","fields"}}.
4. Every endpoint has at least one example, in the order you planned (GET exec → GET studentA 403 → generate 400 → generate 200 → PUT A01 to 10:00 I.24 → confirm 409 naming A01 and A02 → PUT A01 to 09:40 I.23 → confirm 200 → PUT 409 LOCKED; then 07: interviews for int-content and int-comms, 403, 404, assessment 400, 201, 409, and studentA's GET /api/applications/A01 showing the interview). Write tokens as {{token:exec}}, {{token:studentA}}, {{token:int-content}}, {{token:int-comms}}.
5. Clock-dependent values (savedAt, confirmedAt, the assessment's submittedAt) are written as "…". Every other value must be the REAL value the mock will return after examples 01→05 (A01–A04 shortlisted; A01 already has a published pass outcome). Repeated context lists (rooms, interviewers) in later examples may be written as […].
6. In the description, state that: state, reason and conflicts are COMPUTED on every read and never stored; only placed rows are stored, in state.schedule.rows; a successful confirmation sets state.campaign.confirmed = true in the same operation; after that, writes to C3, C4 and the schedule return 409 LOCKED; a refused confirmation changes nothing.
7. An Interviewer sees only CONFIRMED interviews assigned to their own account. Do not return the applicant's e-mail or the internal note (internalNote).

When done: list the files you changed and summarise each endpoint. There is no mock yet, so `npm test` will FAIL on the new examples. Report that as it is; do NOT write a mock to make it pass. Stop.
```

### Round 1b — contract review fixes (2026-11-30)

```text
I reviewed 06-schedule.md and 07-interviews.md. Good work. Fix two things before I commit, still editing only docs/api/06-schedule.md (and 07 only if something there depends on it):

1. A missing unassigned reason. If the Executive saves a draft without a row for a Shortlisted application (for example A03 is removed), reason 4 says "Không còn người phỏng vấn hoặc phòng trống vào các khung giờ phù hợp." even when a free combination still exists. That message would be false. Add a reason between 3 and 4: when at least one start time of the draft has the applicant available, an assigned interviewer available and free, a room free, and the applicant free (checked against the other stored rows), the reason is `Còn khung giờ trống phù hợp; dùng + Gán giờ để xếp.` Reason 4 then applies only when no such combination exists. Keep the order of the checks explicit in the list.
2. `review.closesAt` is written as the literal "2026-11-30T22:00". That value belongs to Quang's campaign data and may change today, which would break the example under --strict-values. Write it as "…" in the GET example, like `applicationsClosed`.

Do not change anything else. Report the lines you changed. Do not commit.
```

### Round 2 — mock, shared rules and tests (2026-11-30)

```text
The contract is committed (docs/api/06-schedule.md, 07-interviews.md, README.md). This round makes the mock answer every example in 06 and 07 exactly as written. The contract is the source of truth: field names, codes, messages and order must match it.

You may create or edit only: shared/schedule.js, mock/routes/schedule.mjs, mock/routes/interviews.mjs, mock/data/schedule.json, checks/interviews.test.mjs.
You must NOT edit docs/api/, Quang's or Thành's mock routes (auth, campaigns, setup, applications, notifications), their data files, mock/server.mjs, mock/http.mjs or package.json. If the contract looks wrong or incomplete, or a test can only pass by changing someone else's file: STOP AND TELL ME. Do not change the contract to match the code.

Requirements:
1. shared/schedule.js: pure functions with no imports, used by the mock now and by the React client in the next round. Port the logic from PA2 (git show b297635:src/features/schedule/model.js) where it helps, adapted to the contract. It must cover: validation of {date, windowStart, windowEnd, duration}; candidate start times; the first-fit generation exactly as written in 06; per-row evaluation (state, reason with the five unassigned reasons in the contract's order, conflicts with kind applicant|interviewer|room sorted as the contract says, warnings applicant-availability and interviewer-availability); the list of applications blocking confirmation; validation of the PUT rows (rows.<i>.<field>); CSV text with a UTF-8 BOM for the browser export; validation of {rating, recommendation, summary}.
2. mock/data/schedule.json = {"settings":null,"rows":[],"savedAt":null,"confirmedAt":null}.
3. Routes follow the shape of mock/routes/setup.mjs. Use requireCampaign(state, id, true) for 409 LOCKED and ApiError/validate from mock/http.mjs. Store only placed rows in state.schedule.rows as {applicationId, startsAt, endsAt, roomId, interviewerId}, so Thành's interviewFor reads them. A successful confirmation sets confirmedAt and state.campaign.confirmed = true in the same handler; a refused one changes nothing. Store the assessment on application.assessment with exactly the contract's fields (its summary is what Thành's OutcomesPage shows). review.applicationsClosed compares the current Vietnam time with the published closesAt.
4. Empty mode must still answer with the documented shapes (lists become []).
5. checks/interviews.test.mjs (node:test, starting its own mock with PORT=0 like checks/applications.test.mjs):
   - Unit tests for shared/schedule.js: settings errors; first-fit never double-books one student; each conflict kind; back-to-back interviews do not overlap; each of the five unassigned reasons; warnings never make a Conflict; CSV starts with the BOM.
   - The demo on a fresh mock: shortlist A01 → generate 09:00–11:00 → PUT with A01 at 10:00 in I.24 → confirm 409 SCHEDULE_NOT_READY naming A01 and A02 → GET still has confirmed false → PUT with A01 at 09:40 in I.23 → confirm 200 → generate, PUT, PUT campaign draft, PUT interview-setup and PATCH screening all return 409 → Student A sees two separate interviews in GET /api/applications/mine → int-content sees A03 and A01 only; int-comms gets 403 for /api/interviews/A01 and for A01's CV → assessment 201, then 409 ALREADY_ASSESSED → the Executive sees application.assessment, the Applicant does not.
   - Before confirmation: GET /api/interviews answers [] with confirmed false, and an assessment answers 409 NOT_CONFIRMED.
   - PUT errors: 409 NO_DRAFT before generation; 400 with rows.<i>.<field>; wrong roles 403; empty mode.
6. Run and report REAL results: `npm test` (must have 0 FAIL with --strict-values) and `node --test checks/interviews.test.mjs checks/applications.test.mjs`. If an example fails, fix the MOCK. If you believe the contract itself is wrong, stop and tell me the line and why.
7. Finally run `git diff --stat -- docs/api` and confirm it is empty.

Do not commit. Stop and report: files changed, test results, and anything you were unsure about.
```
