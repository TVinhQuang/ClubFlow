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
| `/applicant/apply?position=position-content` | Applicant | C5 | GET `/api/campaigns/current`, GET `/api/applications/mine`, POST `/api/applications`. Student A's seeded application A01 opens from this position. |
| `/applicant/applications` | Applicant | C6, C11 | GET `/api/applications/mine`, GET `/api/notifications`, PATCH `/api/notifications/:id/read` |
| `/applicant/applications/A01`, `/applicant/applications/A02` | Applicant | C5, C6, C11 | GET `/api/applications/:id`, GET `/api/applications/:id/cv` |
| `/executive/applications` | Executive | C7 | GET `/api/applications`, GET `/api/campaigns/current`, GET `/api/applications/export`, GET `/api/applications/:id/cv`, PATCH `/api/applications/:id/screening` |
| `/executive/results` | Executive | C11 | GET `/api/applications`, PATCH `/api/applications/:id/outcome`, POST `/api/applications/outcomes/publish` |
| `/executive/schedule` | Executive | C8, C9 | GET and PUT `/api/campaigns/current/schedule`, POST `/api/campaigns/current/schedule/generate`, POST `/api/campaigns/current/schedule/confirm`. The table is exported to CSV in the browser, with no request. |
| `/interviewer/interviews` | Interviewer | C10 | GET `/api/interviews` |
| `/interviewer/interviews/A01` | Interviewer (`int-content`) | C10 | GET `/api/interviews/:applicationId`, POST `/api/interviews/:applicationId/assessment`, GET `/api/applications/:id/cv`. Exists only after C9. Opened before that, it shows the API's message ("Hồ sơ này chưa có buổi phỏng vấn đã xác nhận.") with a link back to `/interviewer/interviews`. |
| `/interviewer/interviews/A02` | Interviewer (`int-comms`) | C10 | Same C10 endpoints for A02. Before C9, the page explains why the interview is unavailable and offers a link back. |

A signed-out visitor opening a protected URL returns to that URL after authorized sign-in. A visitor with the wrong role returns to their own home. The session survives a reload in the same tab and clears on sign-out.

## Product owner decisions

The team followed the assignment rubric, project brief and instructor's sign-in clarification. The team relied on no external product-owner ruling.

The following are team decisions:

- **Manual adjustments.** Automatic assignment uses both parties' selected time windows. Manual adjustments outside those windows display an availability warning and need correction before confirmation. A Conflict means an actual overlap by applicant, interviewer or room.
- **Schedule confirmation.** Close the published intake and review every application. Confirmation requires a saved, current draft with a conflict-free assignment for every shortlisted application. C8 generation updates the duration in C4. Changing the C4 setup after generation requires generating the draft again. A successful confirmation keeps only the rows of applications still shortlisted and locks the campaign, setup and schedule.
- **Results.** The assigned interviewer sends one assessment per confirmed interview once its end time has passed. After the assessment, the Executive records a decision, then publishes it to the applicant with an in-app notification.

## Demo walkthrough

The mock starts at 12:00 on 30 November 2026 in Vietnam. Intake opened at 08:00 on 20 November and closes at 22:00 on 30 November. The interview windows are on the morning of 1 December. Restarting the mock resets the demo time and data.

1. **C1–C4.** Open the public campaign, sign in with each role, and check the campaign draft and interview setup as Executive. In C3, an intake deadline at or after the first interview returns a field error. Keep the seeded dates to follow the demo below.
2. **C5–C6.** Student A already has A01 for Content and A02 for Communications. Click Apply on either position to open the existing record. To demonstrate a new upload, add and publish another position in C3 while intake is open, then apply with a PDF and open the new application in C6.
3. **C7.** Click **Xem hồ sơ** on A01 to open the drawer. Its CV preview loads automatically. Use **Mở PDF trong tab mới** to open the same file separately. Shortlist A01 and keep A02 shortlisted. Review A05, A07 and A08, plus the new application if you created one. You can reject these additional applications in the demo.
4. **C8–C9.** Generate a draft for the 1 December morning windows. Move A01 to 10:00, where it overlaps A02, then move it back to a valid window and save. Advance the mock to `2026-11-30T22:01` using the command below. Refresh the schedule if needed, then confirm. C9 requires both the passed deadline and a valid draft.
5. **C10–C11.** Open A01 as `int-content` and A02 as `int-comms`. Before their end times the interview details are visible and the assessment form is locked. Advance the mock to `2026-12-01T11:00` and click **Kiểm tra lại** if the page is already open. Submit both assessments, then return as Executive to publish one Pass and one Fail. Sign in as Student A to check both records and notifications.

Run this PowerShell setup in another terminal while the same mock is running. Call `Set-ClubFlowDemoTime` with each timestamp at the corresponding step above.

```powershell
$mock = 'http://localhost:3001'
$loginBody = @{ email = 'exec@clubflow.test'; password = 'exec-demo' } | ConvertTo-Json -Compress
$exec = Invoke-RestMethod -Method Post -Uri "$mock/api/auth/login" -ContentType 'application/json' -Body $loginBody

function Set-ClubFlowDemoTime([string]$now) {
    $clockBody = @{ now = $now } | ConvertTo-Json -Compress
    Invoke-RestMethod -Method Patch -Uri "$mock/api/demo/clock" -Headers @{ Authorization = "Bearer $($exec.token)" } -ContentType 'application/json' -Body $clockBody
}
```

Run `Set-ClubFlowDemoTime '2026-11-30T22:01'` before C9 and `Set-ClubFlowDemoTime '2026-12-01T11:00'` before submitting the C10 assessments. This control belongs to the mock and requires the demo Executive account. It advances time in the same run, so the applications, review decisions and saved draft remain available.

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

**For a mock endpoint**, copy the export shape in [mock/routes/setup.mjs](../../src/mock/routes/setup.mjs). Its default export is an array. Each entry has `method`, `path`, `roles` and `handle`. Use role names from the table above, or `[]` for a public endpoint. The handler receives `{request, url, params, user, state, json}`. Use `params.id` for path parameters, `url.searchParams` for filters, and `await json()` for a JSON object. The server has already resolved `user.id` from the token. Each feature checks ownership or assignment for its own records. Throw `ApiError` from `mock/http.mjs` for documented errors. Return a JSON value with an optional route-level `status` (default 200), or a Node `Response` to specify a PDF/CSV content type or individual response status. For a multipart upload use the incoming `request` stream and its content type.

**For a browser screen**, use the default export in [the working C4 route module](../../src/client/src/features/interview-setup/routes.jsx). Each entry supplies `{path, role, component, label}`; omit `label` for deep links. In a component, `useSession().api(path, options)` attaches the token and returns the decoded response. It accepts JSON or `FormData` as `body`; field errors are available on `err.fields`. The shared `Resource` component handles loading, request cancellation and Retry; the screen renders the empty state for its data.

On the primary Executive routes for review and scheduling, set the optional `step` property to `'C7'` or `'C8'` to enable that link in the workflow bar.

### Shared data between the three parts

- **Quang → Thành.** GET `/api/campaigns/current` supplies the published snapshot and availability windows. Read the selected position from the `position` query parameter. Register `/applicant/apply` to replace the handoff page automatically. Seed A01 and A02 for the same `u-studenta`, using `position-content` and `position-comms` in `campaign-media-2026`.
- **Quang → Cường.** Use `state.setup.settings` for the duration, chosen rooms and interviewer assignments. Availability IDs refer to windows in `state.setup.slots`. Interviewer account IDs `iv-content` and `iv-comms` are the IDs used in the assignments. Vietnam-local dates and times are shared across the flow.
- **Thành ↔ Cường.** Join shortlisted applications, confirmed interviews, assessments and results on the application ID. Student A's two applications can have different statuses, interview times and outcomes. Agree the record shape in the resource contracts before writing the two modules.
- **Cường → Quang.** Once the C9 handler has validated and saved the schedule, set `state.campaign.confirmed = true` in the same successful operation. The C3/C4 reads then return the read-only flag, and their writes return 409. Failed confirmation leaves the flag untouched.

### Checks

From the repository root run `npm test` for the foundation, application and interview checks. The suites start fresh mocks to check contract values, the four modes, the demo conflict, the locks after confirmation, access and results. To run the lecturer's checker directly, restart the mock in normal mode and run `node checks/contract-check.mjs --base http://localhost:3001`. The two `200 OK` binary examples show headers and omit the body in the checker block. The checker reports those bodies as informational notes. `checks/applications.test.mjs` checks the CSV/PDF headers and bytes from the mock.

For the optional browser check, build the client, free port 3001, and run `node checks/browser-foundation.mjs`. It starts and stops its own preview and mocks. It needs Playwright and a Chromium browser on the test machine. Set `CLUBFLOW_PLAYWRIGHT` to an installed Playwright module entry and `CLUBFLOW_BROWSER` to a browser executable when using local tools. Set `CLUBFLOW_VNU_JAR` to a local Nu checker JAR to check rendered HTML in the same run.

The browser suite uses the real mock to exercise 16 data routes in normal, slow, error and empty modes. It also walks C1–C11, checks the actual CSV downloads, and checks labels, heading order and 44 px targets at the rubric widths. It intercepts selected writes with the contract's 400 response shape to verify field placement and retained values. The Node tests and contract checker independently exercise the real mock's responses.

## Not done

- The mock returns a readable sample CV for every attachment. Uploaded CV bytes and long-term data persistence are outside PA3.
- The browser suite checks that the inline frame and new-tab link use the authenticated PDF response, that the drawer handles Retry and that it releases the temporary URL on close. The sample file was parsed separately. The browser test leaves visual rendering of PDF pages to the browser's PDF viewer.
