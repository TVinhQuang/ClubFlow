# ClubFlow front end
## Team
| Name | Student ID | Work |
|---|---|---|
| Trần Vinh Quang | 24127523 | Shared foundation and C1–C4 |
| Lê Tấn Thành | 24127540 | C5–C7 and C11 |
| Nguyễn Thái Cường | 24127336 | C8–C10 |

## How to run it

Use Node 22.12 or newer for the client. Run these commands in two terminals at the root of the PA3 checkout.

**Terminal 1 — mock API**

```sh
node mock/server.mjs
```

**Terminal 2 — React app**

```sh
cd client
npm ci
npm run dev
```

Open the local URL printed by Vite. To check the production build, stop the dev server and run `npm run build`, then `npx vite preview` in `client/`. Both servers forward relative `/api` requests to port 3001. The client bundles its font and styles for offline use. In the course workspace, `src/` is the ClubFlow repository root. Its web entry is `client/index.html`, served by Vite.

On PowerShell, set `$env:MOCK_MODE='slow'` before starting the mock to see the loading state. Use `error` or `empty` the same way. To test Retry, restart the mock in `normal` mode and click **Thử lại** in the same browser tab. Restarting resets demo data; the same token still identifies the signed-in account.

## Demo accounts
| Name in examples | Role | E-mail | Password |
|---|---|---|---|
| exec | executive | exec@clubflow.test | exec-demo |
| studentA | applicant | studenta@clubflow.test | studenta-demo |
| int-content | interviewer | int-content@clubflow.test | int-content-demo |
| int-comms | interviewer | int-comms@clubflow.test | int-comms-demo |

## Routes

| Browser URL | Access | Steps | API calls |
| --- | --- | --- | --- |
| `/` | Public | C1 | GET `/api/campaigns/current` |
| `/login` | Public | C2 | POST `/api/auth/login` |
| `/executive` | Executive | C2 | GET `/api/campaigns/current` |
| `/applicant` | Applicant | C2 | GET `/api/campaigns/current` |
| `/interviewer` | Interviewer | C2 | GET `/api/campaigns/current` |
| `/executive/campaign` | Executive | C3 | GET and PUT `/api/campaigns/current/draft`, POST `/api/campaigns/current/publish` |
| `/executive/setup` | Executive | C4 | GET and PUT `/api/campaigns/current/interview-setup` |
| `/applicant/apply` | Applicant | C5 | GET `/api/campaigns/current`, GET `/api/applications/mine`, POST `/api/applications` |
| `/applicant/applications` | Applicant | C6, C11 | GET `/api/applications/mine`, GET `/api/notifications`, PATCH `/api/notifications/:id/read` |
| `/applicant/applications/:id` | Applicant | C5, C6, C11 | GET `/api/applications/:id`, GET `/api/applications/:id/cv` |
| `/executive/applications` | Executive | C7 | GET `/api/applications`, GET `/api/campaigns/current`, GET `/api/applications/export`, GET `/api/applications/:id/cv`, PATCH `/api/applications/:id/screening` |
| `/executive/results` | Executive | C11 | GET `/api/applications`, PATCH `/api/applications/:id/outcome`, POST `/api/applications/outcomes/publish` |
| `/executive/schedule` | Executive | C8, C9 | GET and PUT `/api/campaigns/current/schedule`, POST `/api/campaigns/current/schedule/generate`, POST `/api/campaigns/current/schedule/confirm`. The table is exported to CSV in the browser, with no request. |
| `/interviewer/interviews` | Interviewer | C10 | GET `/api/interviews` |
| `/interviewer/interviews/A01` | Interviewer (`int-content`) | C10 | GET `/api/interviews/:applicationId`, POST `/api/interviews/:applicationId/assessment`, GET `/api/applications/:id/cv`. Exists only after C9. Opened before that, it shows the API's message ("Hồ sơ này chưa có buổi phỏng vấn đã xác nhận.") with a link back to `/interviewer/interviews`. |

A signed-out visitor opening a protected URL returns to that URL after authorized sign-in. A visitor with the wrong role returns to their own home. The session survives a reload in the same tab and clears on sign-out.

## Product owner decisions

The foundation uses the assignment rubric and the instructor's sign-in clarification. No external product-owner ruling was used for C1–C4.

The following C8–C10 rules are **team decisions**. No product-owner post covers them.

- **(a) When confirmation is refused.** Approve & Confirm Schedule is refused only while a Shortlisted application is Unassigned or in Conflict. Applications still awaiting review and an application period that is still open are shown on the C9 summary as non-blocking warnings (`review.awaitingReview`, `review.applicationsClosed`). The brief (sections 3.2 step 5 and 4 item 5) also requires closed applications and every application reviewed. Applying that rule would block the graders' walk, which shortlists only A01/A02 while A05, A07 and A08 stay submitted.
- **(b) Availability is a warning.** An interview outside the applicant's chosen windows or the interviewer's C4 windows is a warning (`applicant-availability`, `interviewer-availability`), not a Conflict, and it never blocks confirmation. The rubric requires a Conflict to be a real overlap of applicant, interviewer or room.
- **(c) Confirmation drops stale rows.** A successful confirmation drops stored schedule rows of applications that are no longer Shortlisted. A row of an application rejected after scheduling therefore never reaches `interviewFor` or `/api/interviews`. A refused confirmation changes nothing.

## Libraries

- React and React DOM render the interface. Native form controls and shared validation functions provide field feedback.
- React Router DOM supplies BrowserRouter, links, direct URLs and the common role guard.
- Vite runs the development and preview servers and builds the client. The UI reuses PA2's local Inter font and CSS design tokens. The mock uses Node built-ins.

## Adding a team feature

Start your feature branch from the team's `pa3/foundation` commit. The C4 page is a working example. Its API contract, handler and browser route follow the same conventions as a new feature.

| Order | Files to contribute | What the foundation does |
| --- | --- | --- |
| 1. Contract | Add a resource Markdown file to `docs/api/` and its endpoint rows to `docs/api/README.md`. Commit before implementation. | The checker calls every example in filename order on the same freshly started mock. Keep earlier example state in mind. |
| 2. Mock | Add `mock/routes/<feature>.mjs`. Put initial records in `mock/data/<feature>.json` as needed. Commit the endpoints before their UI. | On restart the server imports every route module and exposes each JSON file as `state[filenameWithoutExtension]`. It applies authentication, allowed roles, simulated modes and request logging. |
| 3. React | Add feature components and `client/src/features/<feature>/routes.jsx`. Add the public browser URLs and their endpoints to the table above. | Vite discovers these route modules. The shell supplies the role guard and shows labelled, parameter-free routes on the role's home. Rebuild after adding a module. |

**For a mock endpoint**, copy the export shape in [mock/routes/setup.mjs](mock/routes/setup.mjs). Its default export is an array. Each entry has `method`, `path`, `roles` and `handle`. Use role names from the table above, or `[]` for a public endpoint. The handler receives `{request, url, params, user, state, json}`. Use `params.id` for path parameters, `url.searchParams` for filters, and `await json()` for a JSON object. The server has already resolved `user.id` from the token. Each feature checks ownership or assignment for its own records. Throw `ApiError` from `mock/http.mjs` for documented errors. Return a JSON value with an optional route-level `status` (default 200), or a Node `Response` to specify a PDF/CSV content type or individual response status. For a multipart upload use the incoming `request` stream and its content type.

**For a browser screen**, use the default export in [the working C4 route module](client/src/features/interview-setup/routes.jsx). Each entry supplies `{path, role, component, label}`; omit `label` for deep links. In a component, `useSession().api(path, options)` attaches the token and returns the decoded response. It accepts JSON or `FormData` as `body`; field errors are available on `err.fields`. The shared `Resource` component handles loading, request cancellation and Retry; the screen renders the empty state for its data.

On the primary Executive routes for review and scheduling, set the optional `step` property to `'C7'` or `'C8'` to enable that link in the workflow bar.

### Shared data between the three parts

- **Quang → Thành.** GET `/api/campaigns/current` supplies the published snapshot and availability windows. Read the selected position from the `position` query parameter. Register `/applicant/apply` to replace the handoff page automatically. Seed A01 and A02 for the same `u-studenta`, using `position-content` and `position-comms` in `campaign-media-2026`.
- **Quang → Cường.** Use `state.setup.settings` for the duration, chosen rooms and interviewer assignments. Availability IDs refer to windows in `state.setup.slots`. Interviewer account IDs `iv-content` and `iv-comms` are the IDs used in the assignments. Vietnam-local dates and times are shared across the flow.
- **Thành ↔ Cường.** Join shortlisted applications, confirmed interviews, assessments and results on the application ID. Student A's two applications can have different statuses, interview times and outcomes. Agree the record shape in the resource contracts before writing the two modules.
- **Cường → Quang.** Once the C9 handler has validated and saved the schedule, set `state.campaign.confirmed = true` in the same successful operation. The C3/C4 reads then return the read-only flag, and their writes return 409. Failed confirmation leaves the flag untouched.

### Checks

From the repository root run `node --test checks/foundation.test.mjs` for a fresh mock, strict contract comparison and the four mock modes. Run `node --test checks/interviews.test.mjs` for C8–C10. It covers the shared scheduling rules in `shared/schedule.js`, and runs the demo walk, the locks after confirmation, the PUT and role errors, and empty mode against a fresh mock. To run the lecturer's tool directly, restart the mock in normal mode and run `node checks/contract-check.mjs --base http://localhost:3001 --strict-values`.

For the optional browser check, build the client, free port 3001, and run `node checks/browser-foundation.mjs`. It starts and stops its own preview and mocks. It needs Playwright and a Chromium browser on the test machine. Set `CLUBFLOW_PLAYWRIGHT` to an installed Playwright module entry and `CLUBFLOW_BROWSER` to a browser executable when using local tools. Set `CLUBFLOW_VNU_JAR` to a local Nu checker JAR to check rendered HTML in the same run.

## Not done

This branch covers the shared foundation (C1–C4), Thành's application workflows (C5–C7, C11) and Cường's scheduling and interview steps (C8–C10). The `Tiếp tục xếp lịch phỏng vấn` link opens `/executive/schedule`. Interview times on A01/A02 stay empty until C9 confirms the schedule, then appear on the applicant's rows. Rebuild `client/dist/` after final team integration.

The C8–C10 screens were walked in a browser: the demo, three roles, 360/768/1280 px, light and dark, and the four mock modes. These parts were **not checked in the browser**:

- The on-screen list for a 409 `SCHEDULE_NOT_READY`, and the PUT's 400 `rows.<i>.<field>` messages. The UI prevents both: confirm is disabled while any row blocks, and the slot dialog only offers valid choices and validates before sending. Both answers are covered only by `checks/interviews.test.mjs`.
- The "confirmed but no interviews" message on `/interviewer/interviews`.
- Opening the CV PDF itself. The request returned 200, but the browser used for the walk cannot display a blob PDF.
- The W3C checker on the rendered HTML of the new screens.

Known gaps in other members' code, recorded only (not changed by C8–C10):

- `GET /api/applications/:id/cv` lets an interviewer read CVs by assigned position, not by assigned interview. For example, `int-content` can open A05's CV.
- An outcome can be recorded (`PATCH /api/applications/:id/outcome`) before any assessment exists.
- The shared client `ApiError` (`client/src/shared/api.js`) does not expose `error.code`. The C8/C9 screen tells 409 answers apart by whether `fields` is empty.
