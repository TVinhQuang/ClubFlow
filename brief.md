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

### Round 3 — React screens (2026-11-30)

```text
The mock is committed and answers every example in 06 and 07. I accept your extra rule (a successful confirm drops rows of applications that are no longer shortlisted). This round builds the React screens. docs/api/06-schedule.md and 07-interviews.md are the only endpoints you may call, with exactly their field names.

You may create only: client/src/features/schedule/ (routes.jsx, the page components, schedule.css) and client/src/features/interviews/ (routes.jsx, the page components, interviews.css).
You must NOT edit: docs/api/, mock/, shared/, checks/, client/src/main.jsx, client/src/shared/*, client/src/design/*, Quang's or Thành's feature folders, or package.json. Do not add any dependency. If you need an endpoint, a field or a shared function that does not exist, or a change to shared code: STOP AND TELL ME.

Reuse shared/schedule.js from the client (import it with a relative path, as client/src/pages/Setup.jsx imports shared/validation.js): settingsErrors, startTimes, evaluateRows, rowsErrors, blockingApplications, scheduleCsv, assessmentErrors, REASONS, WARNINGS, DURATIONS. Build the `entries` it needs from the GET answer's rows plus the working copy's placements. Any helper the screens need beyond that (for example a free-slot suggestion for Resolve) lives inside the feature folder and must use these functions, not a second copy of the rules.

Routes:
1. /executive/schedule — Executive, `step: 'C8'`, label "Xếp lịch phỏng vấn" (Thành's review page already links here). One page covers C8 and C9:
   - C8 form: date, windowStart, windowEnd, duration, pre-filled from `defaults` (or the saved `schedule.settings`) → button "Tạo lịch nháp". If a draft exists, the button says "Tạo lại lịch nháp" and asks for confirmation, because it replaces the draft.
   - Stat cards (Total, Proposed, Unassigned, Conflict) counted from the rows shown, never typed in. In empty mode they read 0.
   - The table: one row per application with time, room, interviewer, state, the reason, each conflict (which application and which kind) and each warning. Row buttons: "Sửa" (proposed), "Giải quyết" (conflict, pre-filled with a free combination when one exists), "+ Gán giờ" (unassigned).
   - The slot dialog: choose the start time (from startTimes), interviewer (only those assigned to the position), room; it previews the row's resulting state, conflicts and warnings as the choice changes, using evaluateRows on the working copy; "Bỏ xếp lịch" removes the placement. Changes stay in the working copy until "Lưu thay đổi" (PUT), which is enabled only when something changed. A 400 from the PUT shows its rows.<i>.<field> messages on the matching rows.
   - "Xuất CSV" downloads scheduleCsv of the rows shown, in the browser.
   - C9 section "Phê duyệt & xác nhận lịch": a summary (date, window, duration, rooms, interviews per interviewer, the stats); the blocking applications by ID with their reasons; the non-blocking warnings from `review` (awaitingReview, applicationsClosed). The confirm button is disabled while there are unsaved changes or blocking applications, with the reason shown next to it. A 409 SCHEDULE_NOT_READY shows exactly the applications in its fields.
   - After confirmation: a Confirmed notice, the table read-only, and generating, editing and saving disabled.
2. /interviewer/interviews — Interviewer, label "Buổi phỏng vấn của tôi". Before confirmation: a message that the schedule is not confirmed yet. Confirmed but empty: an empty message. Otherwise one card per interview, sorted as the API returns them, with its assessment status.
3. /interviewer/interviews/:applicationId — the detail (no label). A button opens the CV (GET /api/applications/:id/cv as a blob, in a new tab). The assessment form has exactly the contract's fields (rating 1–5, recommendation pass/fail, summary up to 1000 characters). Once submitted, show the assessment read-only with no form. 403/404/409 answers show the API's message with a link back to the list.

Mandatory rules (AGENTS.md + rubric):
- Call the API only through useSession().api() with relative /api/… paths. No business data hard-coded in components. No localStorage for data.
- Every screen that loads data uses Resource (loading / error with "Thử lại" / empty). One request per thing a screen loads; no repeated requests while waiting.
- Exactly one <h1> per page (use Page), no skipped heading levels. Actions are <button>, navigation is Link. Every input has a visible <label>; its error sits next to it and is tied with aria-describedby (use Field). After the first submit attempt, validate before sending with the shared functions. Keep what the user typed after an error. A submit button cannot send twice while a request is out.
- Dialogs use the native <dialog>: Escape closes it and focus returns to the button that opened it.
- On-screen text in Vietnamese. Use the CSS variables in client/src/design/tokens.css (light and dark themes). Prefix your classes (sch-, iv-). Follow the look of client/src/features/applications/ReviewPage.jsx. Standalone buttons at least 44px tall at 360px. No horizontal scroll at 360/768/1280px; below 768px the table becomes cards or scrolls inside its own wrapper.

Check, then report real results (say plainly what you could not check):
1. `npm run build` succeeds.
2. With `node mock/server.mjs` and `npm run dev`: walk the demo (shortlist A01 on /executive/applications, generate, move A01 to 10:00 in I.24, save, see confirmation refused naming A01 and A02, move A01 to 09:40 in I.23, save, confirm), then sign in as studentA, int-content and int-comms. Open every new route directly and reload it. Check 360/768/1280px, light and dark, and the four MOCK_MODE values (normal, slow, error, empty); for error, Retry must load the data after restarting the mock in normal mode.
3. `npm test` still has 0 FAIL, and `git diff --stat -- docs/api mock shared checks` is empty.

Do not commit. Stop and report.
```

### Round 4 — documentation (2026-11-30)

```text
The screens are committed. This last round only writes documentation. Do not edit client/src, mock/, shared/, checks/ or docs/api/. Do not commit.

1. FRONTEND.md (English), keeping the other members' rows and text as they are:
   - Routes table: add /executive/schedule (Executive, C8 and C9, its endpoints) and /interviewer/interviews (Interviewer, C10). Add /interviewer/interviews/A01 with a note that it exists only after C9 and, opened before that, shows the API's message with a link back.
   - "Product owner decisions": add our team decisions, saying no product-owner post covers them: (a) confirmation is refused only while a shortlisted application is Unassigned or in Conflict; applications awaiting review and an open application period are shown as non-blocking warnings, because the brief's stricter rule would block the graders' walk; (b) an interview outside the applicant's or interviewer's availability is a warning, not a Conflict, because the rubric requires a Conflict to be a real overlap; (c) a successful confirmation drops stored rows of applications that are no longer shortlisted.
   - "Not done": replace the sentence saying C8–C10 await Cường's modules with what is true now. Add what was not checked in the browser: the on-screen display of the 409 SCHEDULE_NOT_READY list and of the PUT's 400 rows.<i>.<field> messages (the UI prevents both, so they were only covered by checks/interviews.test.mjs), the "confirmed but no interviews" message, opening the CV PDF itself, and the W3C checker on the new screens.
   - Known gaps in other members' code, recorded only: GET /api/applications/:id/cv lets an interviewer read CVs by position, not by assigned interview; an outcome can be recorded before any assessment exists; the shared client ApiError does not expose error.code.
   - Under "Checks", add `node --test checks/interviews.test.mjs` for C8–C10.
2. AI-LOG.md: under "## PA#3", add one entry per round (rounds 0, 1, 1b, 2 and 3 of the C8–C10 work, plus this round 4), newest first like the existing entries. Each entry has Tool, Asked for, Changed, Rejected, Caught and fixed, and Verification, written from what actually happened in this conversation. Include at least these, each with the check that caught it and what was done:
   - Round 1: your plan had a CSV export endpoint; I rejected it because the contract checker fails a body-less answer under --strict-values (checks/contract-check.mjs, around line 563); the table is exported in the browser instead.
   - Round 1b: my review of the contract found a false unassigned reason (a draft missing a row would claim no free time was left) and review.closesAt written as a literal value that would break --strict-values if Quang moves the closing date; both were fixed in the contract before the mock existed.
   - Round 2: the edge case you found yourself (a row of an application rejected after scheduling would survive confirmation), how it was handled, and that I accepted it.
   - Round 3: at 360 px the position name fell into the label column of the cards and the dialog buttons were cramped (caught by the width check); the orphaned mock on port 3001 that forced the walk onto port 3002; what could not be checked.
   Do not invent anything. If a round had no problem, write "nothing went wrong" with the checks that were run.
3. Run `npm run build`, then `npm test` and `node --test checks/interviews.test.mjs checks/applications.test.mjs`, and paste the real summary lines.
4. Run `git diff --stat` and confirm that only FRONTEND.md and AI-LOG.md changed.

Report the files changed and the test results. Stop.
```

All prompts in this section were drafted with a second Claude Code session that I used as prompt writer and reviewer; I checked each round's report and the diff before sending the next prompt.

### Round 5 — review fixes (2026-11-30)

```text
The documentation round is committed (65069b0). A strict browser review of the C8–C10 screens found three small UI problems. Fix only these, editing only client/src/features/schedule/ (SchedulePage.jsx, planning.js, schedule.css). Do not edit docs/api/, mock/, shared/, checks/, client/src/shared/, client/src/design/, other members' features or FRONTEND.md; AI-LOG.md only for the entry asked below. Do not commit.

1. Focus is lost after "Hoàn tác" and after "Lưu thay đổi". Both buttons become disabled after a successful click, so keyboard focus falls back to <body>. (Seen with document.activeElement after clicking Hoàn tác.) After either action succeeds, move focus to the save-bar status message (give it tabIndex={-1} and focus it), so a keyboard user stays in the same place and hears the new status.
2. At 360 px the table cards give the label column too much width, so values wrap badly (for example "Phòng I.24 · Nhà" with a lone "I" on the next line, and the notes column becomes very narrow). Below 768 px, either put each cell's label above its value, or limit the label column to about 7.5rem so the value takes the rest. Keep the 44 px buttons and no horizontal scroll.
3. A conflict note says only "A02 · trùng ứng viên". Show the time of the other interview too, for example "A02 · trùng ứng viên (10:00–10:20)", taken from the other row in the rows already on screen. Use it in the table and in the slot dialog's preview. Do not change any rule; only the text shown.

Then check and report real results:
- At 360, 768 and 1280 px on /executive/schedule with a draft that has a Conflict, an Unassigned row and a warning: no horizontal scroll, no button under 44 px, values readable in the cards.
- Focus after Hoàn tác and after Lưu thay đổi (report document.activeElement).
- `npm run build`, `npm test` (0 FAIL) and `node --test checks/interviews.test.mjs checks/applications.test.mjs`.
- `git diff --stat` shows only files in client/src/features/schedule/, plus AI-LOG.md for the entry below and brief.md, which I edit myself.

Then add one short entry "Round 5: review fixes" at the top of the C8–C10 entries in AI-LOG.md, saying which check found each problem (the activeElement check, the 360 px card view, the conflict text compared with PA2 Screen 3, which showed the overlapping time) and what changed. Stop.
```

### Round 6 — rubric self-assessment, read and test only (2026-11-30)

```text
The review fixes are done. This round is a strict self-assessment of the whole app on this branch against the PA#3 rubric (the attached PA3-rubric-react-front-end.md) and the ClubFlow brief. Act as the grader, not as the developer.

READ AND TEST ONLY. Do not create, edit or delete any repository file, and do not commit. If you need a scratch file or a different port, put it outside the repository and say so. Stop every server you start before you finish, and do not stop processes you did not start.

How to run it, the way the graders do:
1. `npm run build`, then serve client/dist with `npx vite preview` (in client/) and the mock with `node mock/server.mjs`. If port 3001 or the preview port is taken by a process you did not start, tell me and stop; do not work around it silently.
2. Sign in through the sign-in screen as exec, studentA, int-content and int-comms (the Demo accounts table in FRONTEND.md).
3. Open every route in the FRONTEND.md Routes table directly, and after a reload, at 360, 768 and 1280 px. For each: horizontal scroll, tap targets under 44 px, one <h1>, skipped heading levels, inputs without a visible label, buttons vs links.
4. Walk C1 → C11 in order with the brief's example data (A01 and A02 of Student A), using only the app's own links and buttons: publish the campaign (C3, including a failed publish with a missing field), save the interview setup (C4), apply for a second position and try a duplicate (C5), My applications (C6), review with filters, drawer, note, shortlist A01, CSV (C7), the C8–C10 demo, then record and publish Pass/Fail and see the result and notification as Student A (C11). Check that a decision on A01 never changes A02.
5. Restart the mock in slow, error and empty modes and open every data screen: loading state, error with "Thử lại" that works after restarting in normal mode without a page reload, empty messages with counts at 0. Watch the mock's request log for repeated requests.
6. Run `npm test` and `node --test checks/interviews.test.mjs checks/applications.test.mjs`. Compare the requests in the mock log during your walk with docs/api/README.md: list any request the app makes that is not in the contract.
7. Check the "Fix these" list from the brief on every screen: one timeline, each screen's own title, drawer and list both readable, counts computed from the API, a Conflict that is a real overlap, no person who is both applicant and interviewer, nothing that says "verified", no template footer.
8. Read the history and documents for criteria 5, 7, 8 and 9: was each endpoint committed to docs/api before the first front-end commit that calls it (git log)? Does every later change to docs/api or mock have a ## Changes line? Does brief.md hold the prompts actually given? Does AI-LOG.md have one entry per task with Tool, Changed, Rejected and the check that caught each mistake? Are commit messages specific, and is each commit under the real author's name? Does FRONTEND.md have all seven sections the rubric lists? Is SELF_ASSESSMENT_REPORT.md filled in?

Report, in English, in this shape:
- A table with one row per rubric criterion (1–9): max points, the points you would give, and the evidence (route, file, contract example or commit) for that score.
- A table of steps C1–C11: works / partly / broken, with what you saw.
- Every problem found, most severe first, each with: where, how to reproduce, which criterion it costs, and who owns it (Quang: foundation and C1–C4; Thành: C5–C7 and C11; Cường: C8–C10; or team: zip, W3C, self-assessment).
- What you could not check, and why.
Say plainly what you did not test. Do not round scores up. Stop.
```

### Team integration request (2026-11-30, translated from Vietnamese)

The other two members of my team have pushed their code to GitHub. Sync their code down and merge it into mine to complete all PA3 requirements. Make sure it follows PA3 as closely as possible.

Please check again. Cường pushed about a minute ago, on the interviews branch.

## Yêu cầu gốc của Trần Vinh Quang (24127523)

Các tin nhắn dưới đây được chép theo thứ tự gửi. Phần đầu tài liệu có bản dịch tiếng Anh của một số yêu cầu. Phần này lưu lời nhắn tiếng Việt và nội dung góp ý Quang gửi kèm.

### 23/11/2026 — Đề PA3 và phân công nhóm

> tui muốn bạn hãy đọc kĩ các chi tiết yêu cầu có trong PA3 để nói lại cho tui biết thật chi tiết là nhóm tui cần làm những việc gì và nộp những gì

> oke giờ nhóm tui có 3 người, và giờ bạn cần bạn chia công việc cho 3 người giúp tui để tui tham khảo thử đi

Tệp nhóm gửi kèm: *Chốt nhiệm vụ thành viên.docx*.

> đây là các thành viên nhóm nha: Trần Vinh Quang (24127523), 24127540 - Lê Tấn Thành, 24127336 - Nguyễn Thái Cường, và đây là nhiệm vụ nhóm tui đã chọn của mỗi người nha

### 28/11/2026 — Hướng dẫn của giảng viên và nền tảng PA2

Tệp gửi kèm: *CSC13008_Session8_24KTPM1.pdf*. Phần tiếng Anh trong tin nhắn là hướng dẫn Quang chuyển tiếp từ giảng viên.

> nay ta có thêm 1 số yêu cầu nữa của thầy nè bạn hãy đọc xem là ta phải làm thêm gì nha: PA#3 (due Monday, November 30, 22:00) asks for sign-in with your demo accounts: each role lands on its own home and sees only its own screens, and a protected screen sends a signed-out user to sign-in and then back. Our session 8 spent that time on Express, so this part was not shown in our class.\
> Read slides 17 to 22 of the session 8 slides of the other CSC13008 class, in about 20 minutes (press o and pick slide 17). They continue the same shop, contract and mock you saw on November 17, with steps 31 to 33: sign-in from the contract, a protected route that brings you back where you were, a reload that keeps you signed in, and the red flags to look for in your assistant's diff. Slides 1 to 16 repeat our session 8. The class details on the first slides are not ours, and the "session 11" on slide 20 is our session 10, Tuesday, December 1.\
> The demo has one kind of user; ClubFlow has three roles. Use the same guard for each role, so that an Applicant who types an Executive address goes to their own home. Hiding a screen protects nothing: in PA#4 the server refuses it (S4).\
> Press f for fullscreen, d for dark mode.

> oke tui hiểu rồi giờ tui bắt đầu làm phần của mình nha thì ta sẽ lấy từ nền tẳng ta đã có web ở PA2 để phát triển tiếp nha nếu cần tui làm gì bạn hãy nói cho tui biết để tui làm nhé, với phần mình là dựng chung cho các thành viên trong nhóm chỉ up phần endpoint lên của họ luôn nên ta cần làm kĩ nha

> làm tiếp đi

### 28/11/2026 — Đăng nhập, bố cục và cách mở web

Kèm ảnh màn hình chọn tài khoản demo.

> này là các tài khoản demo cho tui xem các tính năng đúng ko

> ủa tui ko thấy chỗ nhập tài khoản mk nhỉ chỉ thấy các profie đăng nhập sẵn để click vô thoi nhờ

> ủa đâu sao tui vô đúng file code của PA3 phần login rồi bấm mà sao kì v

> ko tui vô link bạn thì đc rồi nhưng mà sao bố cục nó thiếu so với PA2 nhỉ hay là bạn chưa gộp code từ PA2 sang nhờ với giờ tui thấy cấu trúc thư mục ta kì quá vì code đang để trực tiếp trong cái PA v nên rất bất tiện để ta phát triển thêm nên tui nghĩ tui đã bố cục lại thư mục rõ ràng hơn rồi đó giờ bạn hãy dời các code có trong PA2 vô thư mục src và những gì phát triển từ PA3 nãy giờ gộp vô đó luôn cho gọn nha

> ủa là giờ tui chưa bấm vô đc cái index của src tổng hả

> ủa vậy bạn chia 2 cấu hình làm gì á giờ cứ gộp vô thành 1 cho tui đi vì từ PA3 trở đi ta ko làm lẻ nữa mà là phát triển web đầy đủ luôn rồi, sau khi gộp xong xóa phần dư thừa đi ko cần để lại làm gì đâu cho nó gọn

Kèm ảnh trang trắng khi mở index qua Live Server.

> tui đang thắc mắc sao tui bấm vô nó trắng tinh v

> là giờ chưa mở đc cái index.html hả

### 28/11/2026 — Quy ước làm việc và API dùng chung

> oke hiểu rồi giờ nha tui cần bạn viết thêm yêu cầu về agent giúp tui là đầu tiên cần giữ đúng giao diện hiện có để phát triển tiếp lên, tiếp đến là cần tuân theo những api đã chốt của ta nhằm khi tạo test hoặc code thì sẽ đồng nhất với nhau, tiếp đến là cấu trúc thư mục phải rõ ràng và tuân theo để giúp thống nhất bố cục luôn sau đó up lên github cho nhóm tui làm tiếp nhé

> làm tiếp đi

> cái thư mục shared có tác dụng gì v

> tui muốn hỏi xíu là cái api là bạn đã làm cho tất cả chưa hay chỉ làm cho phần tui thoi nhỉ

> oke tui cần bạn giảng lại cho tui những gì bạn đã làm để tui đọc hiểu nắm vững đi

### 30/11/2026 — Gộp phần của Thành và Cường

> oke thì nhóm tui 2 người còn lại đã push code của họ lên github rồi ấy bạn hãy đồng bộ code họ xuống rồi gộp vô code của tui để hoàn thành đầy đủ các yêu cầu của PA3 và đảm bảo đúng yêu cầu nhất của PA3 này nhé

> bạn kiểm tra lại nha cường mới push lên cách đây 1 phút trước nhanh interview á

### 30/11/2026 — Tự chấm và kiểm tra lại

> oke bạn hãy bắt đầu làm nha, cứ tự tin chấm điểm nếu phần nào thiếu sót cứ nói lại ta sẽ làm cải thiện hơn rồi đầy đủ căn cứ chấm điểm nha ko cần lo gì hết nếu đủ điều kiện thì cứ chấm điểm cao thoi

> làm tiếp đi

> bạn có cần tui làm gì ko

### 30/11/2026 — Góp ý chi tiết và yêu cầu triển khai

> oke tui vừa kiểm tra các nội dung bạn làm và cũng cho chatgpt tui đánh giá và cũng đồng tình với tui là ta còn sai và thiếu sót vài và gpt đề xuất rằng ta nên làm những công việc sau trong đoạn text tui gửi thì bạn nghĩ sao

**Nội dung tệp góp ý Quang gửi kèm trong lượt trên**

```text
Hãy đóng vai trò là một lập trình viên React cấp cao (Senior React Developer), kỹ sư kiểm thử phần mềm (QA Engineer) và chuyên gia đánh giá mã nguồn (Code Reviewer) cho đồ án ClubFlow PA3.
Trước khi thực hiện bất kỳ thay đổi nào, hãy đọc kỹ toàn bộ:
•	Rubric PA3 chính thức của giảng viên.
•	ClubFlow final project brief.
•	File AGENTS.md.
•	Các API Contract hiện có.
•	Mã nguồn Mock Server.
•	Mã nguồn React Frontend.
•	Các bộ kiểm thử.
•	Các tài liệu phục vụ việc nộp bài.
Sản phẩm hiện tại đã tương đối hoàn chỉnh. Không được viết lại toàn bộ kiến trúc hoặc bổ sung các thư viện không cần thiết.
GIAI ĐOẠN 1 — KIỂM TRA VÀ LẬP KẾ HOẠCH
Hãy đối chiếu những nhận xét dưới đây với mã nguồn hiện tại để xác định tính chính xác của từng vấn đề.
Phân biệt rõ:
•	Những lỗi đã được xác nhận.
•	Những vấn đề tiềm ẩn.
•	Những nội dung đã đáp ứng đúng yêu cầu.
Không chỉnh sửa những chức năng đang hoạt động tốt nếu không thực sự cần thiết.
GIAI ĐOẠN 2 — KHẮC PHỤC CÁC THIẾU SÓT
1. Timeline của chiến dịch tuyển dụng
•	Đảm bảo toàn bộ luồng C1–C11 vẫn có thể được kiểm thử và trình diễn sau thời hạn nộp PA3.
•	Đảm bảo ngày mở đơn, ngày đóng đơn, thời gian rảnh của ứng viên và ngày phỏng vấn nhất quán với nhau.
•	Loại bỏ các kịch bản kiểm thử thiếu thực tế, chẳng hạn như ngày đóng đơn diễn ra sau ngày phỏng vấn. Thay thế bằng những kịch bản hợp lệ và được mô tả rõ ràng trong tài liệu.
•	Giữ nguyên các điều kiện kiểm tra chiến dịch đã đóng và các điều kiện xác nhận lịch phỏng vấn.
•	Không được bỏ qua hoặc vô hiệu hóa validation chỉ để bộ kiểm thử hay công cụ chấm điểm đạt kết quả PASS.
2. Duyệt hồ sơ ứng tuyển — C7
•	Bổ sung chức năng xem trước CV dạng PDF trực tiếp bên trong drawer duyệt hồ sơ, sử dụng API có xác thực.
•	Giữ lại chức năng mở PDF trong tab mới để làm phương án dự phòng.
•	Xử lý đầy đủ trạng thái tải dữ liệu, lỗi và giải phóng Blob URL khi không còn sử dụng.
•	Đảm bảo bộ lọc hiện tại được giữ nguyên khi đóng drawer.
•	Duy trì các quy tắc phân quyền truy cập theo từng hồ sơ ứng tuyển.
•	Đảm bảo giao diện sử dụng tốt ở cả ba kích thước màn hình 360 px, 768 px và 1280 px.
3. Đồng bộ thời lượng phỏng vấn — C4 và C8
•	Đảm bảo toàn bộ chiến dịch tuyển dụng sử dụng một thời lượng phỏng vấn thống nhất.
•	Hỗ trợ đầy đủ ba giá trị 15, 20 và 30 phút.
•	Giữ nguyên khả năng lựa chọn thời lượng tại C8 theo yêu cầu của rubric.
•	Ngăn chặn tình trạng cấu hình thời lượng không nhất quán hoặc lịch nháp sử dụng cấu hình đã lỗi thời.
•	Đảm bảo các chức năng liên quan chuyển sang trạng thái chỉ đọc sau khi lịch phỏng vấn được xác nhận.
4. Đánh giá ứng viên sau phỏng vấn — C10
•	Kiểm tra điều kiện về thời điểm gửi assessment dựa trên yêu cầu chính thức trong ClubFlow final project brief.
•	Nếu hành vi hiện tại là một sự đơn giản hóa có chủ đích của Mock Server trong phạm vi PA3, hãy mô tả chính xác điều này trong tài liệu.
•	Không được làm gián đoạn khả năng trình diễn và kiểm thử toàn bộ luồng C1–C11.
5. Hoàn thiện API Contract
•	Bổ sung các ví dụ request và response thành công cho chức năng xuất CSV và xem CV dạng PDF.
•	Giữ nguyên các ví dụ kiểm tra lỗi phân quyền hiện có.
•	Cập nhật mục ## Changes trong các file API Contract mỗi khi có thay đổi hợp lệ đối với đặc tả.
•	Tuyệt đối không chỉnh sửa file contract-check.mjs do giảng viên cung cấp.
•	Không được thay đổi API Contract chỉ nhằm che giấu những lỗi trong phần triển khai mã nguồn.
GIAI ĐOẠN 3 — KIỂM THỬ VÀ XÁC MINH
Sau khi sửa chữa, hãy thực hiện đầy đủ các công việc sau:
•	Chạy lại toàn bộ Node.js test hiện có.
•	Bổ sung các bài kiểm thử hồi quy (regression test) cho những lỗi đã được xác nhận và sửa chữa.
•	Chạy công cụ contract-check chính thức của giảng viên trên Mock Server vừa được khởi động lại.
•	Build lại frontend để cập nhật thư mục client/dist.
•	Chạy toàn bộ bộ kiểm thử trình duyệt Playwright hiện có.
•	Kiểm tra đầy đủ bốn chế độ của Mock Server: normal, slow, error và empty.
•	Xác minh toàn bộ 11 chức năng C1–C11 theo rubric PA3.
•	Kiểm tra responsive và semantic HTML ở cả ba kích thước màn hình 360 px, 768 px và 1280 px.
•	Chạy kiểm định W3C Nu nếu môi trường có đầy đủ công cụ cần thiết.
•	Báo cáo chính xác các câu lệnh đã chạy, kết quả thực tế, những bài kiểm thử thất bại và những giới hạn còn tồn tại.
GIAI ĐOẠN 4 — HOÀN THIỆN TÀI LIỆU
FRONTEND.md
•	Cập nhật hướng dẫn chạy và trình diễn sản phẩm một cách chính xác.
•	Ghi rõ những hạn chế còn tồn tại trong sản phẩm.
AI-LOG.md
•	Gom các heading PA3 đang bị trùng lặp thành một phần thống nhất.
•	Không được thay đổi các sự kiện đã xảy ra trong lịch sử thực hiện đồ án.
•	Giữ nguyên toàn bộ nội dung ghi chép của PA2.
brief.md
•	Không được tự tái tạo những prompt trong quá khứ đã bị thất lạc.
•	Không được sáng tác hoặc bổ sung những cuộc tương tác với AI chưa từng diễn ra.
SELF_ASSESSMENT_REPORT.md
•	Chỉ cập nhật các bằng chứng phục vụ tự đánh giá dựa trên những kết quả đã thực sự được xác minh.
•	Không được tuyên bố những bài kiểm thử chưa được chạy là đã PASS.
CÁC QUY ĐỊNH NGHIÊM NGẶT VỀ TÍNH TRUNG THỰC HỌC THUẬT
Trong toàn bộ quá trình thực hiện, phải tuân thủ tuyệt đối các nguyên tắc sau:
1.	Không được viết lại, làm giả hoặc thay đổi thời gian trong lịch sử Git.
2.	Không được tạo giả ảnh chụp màn hình, kết quả kiểm thử, prompt hoặc bằng chứng phục vụ việc tự đánh giá.
3.	Không được bổ sung mã nguồn có khả năng nhận diện công cụ chấm điểm của giảng viên để trả về kết quả đặc biệt nhằm vượt qua bài kiểm thử.
4.	Không được xóa các bài kiểm thử đang thất bại chỉ nhằm đạt được kết quả PASS.
5.	Giữ nguyên thông tin tác giả và quyền ghi nhận đóng góp của từng thành viên trong nhóm.
6.	Việc quyết định điểm tự đánh giá cuối cùng thuộc về các thành viên trong nhóm, không phải AI.
BÁO CÁO SAU KHI HOÀN THÀNH
Sau khi hoàn thành toàn bộ công việc, hãy cung cấp một báo cáo chi tiết bao gồm:
1. Các vấn đề đã được xác nhận
Liệt kê những lỗi và thiếu sót thực sự tồn tại trong sản phẩm.
2. Các file đã chỉnh sửa
Liệt kê từng file được chỉnh sửa và lý do thực hiện thay đổi.
3. Kết quả kiểm thử
Cung cấp các câu lệnh kiểm thử đã thực sự chạy và kết quả tương ứng.
4. Những hạn chế còn tồn tại
Nêu rõ những vấn đề chưa được giải quyết, những bài kiểm thử chưa thực hiện được hoặc những chức năng chưa thể xác minh đầy đủ.
5. Đối chiếu với rubric PA3
Cung cấp các bằng chứng thực tế tương ứng với từng tiêu chí trong chín tiêu chí chấm điểm chính thức:
•	Tiêu chí 1: Toàn bộ luồng chức năng bằng React.
•	Tiêu chí 2: Routing, đăng nhập và trạng thái dùng chung.
•	Tiêu chí 3: Dữ liệu từ API, trạng thái loading, error và empty.
•	Tiêu chí 4: Biểu mẫu và validation.
•	Tiêu chí 5: API Contract và Mock Server.
•	Tiêu chí 6: Responsive, semantic và tính hợp lệ của HTML.
•	Tiêu chí 7: Brief và rules file.
•	Tiêu chí 8: AI-LOG.md.
•	Tiêu chí 9: Lịch sử commit Git.
6. Checklist nộp bài cuối cùng
Cung cấp danh sách những việc đã hoàn thành và những việc nhóm cần thực hiện trước khi đóng gói và nộp sản phẩm.
```

> oke hãy triển khai để bổ sung đầy đủ những cái trên nha

### 30/11/2026 — Đóng gói, chạy web và cập nhật brief

> bạn chưa đóng gói sản phẩm nộp mới đúng ko

> hãy đóng gói bản mới đi rồi tui kiểm tra luôn ở đó

> giờ tui muốn chạy lại web thì làm sao

> hình như file brief đang thiếu các promp gần đây ta yêu cầu bổ sung sửa đúng ko bạn hãy bổ sung đầy đủ các prompt tui đã gửi để cho đầy đủ và nhất quán đi

### 30/11/2026 — Kiểm thử cuối và xác nhận bản nộp

> oke giờ tui muốn bạn thực hiện nốt browser test và W3C để cho đầy đủ xong tui kiểm tra là có thể nộp nha

> bản vừa kiểm tra đưa vô bản nộp luôn rồi đúng ko

> oke tui vừa đã chạy lại web và các tính năng đều oke và cũng đọc bản tự chấm ròi nha hãy cập nhật xác nhận này của tui là chốt nha
