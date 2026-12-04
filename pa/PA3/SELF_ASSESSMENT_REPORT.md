# PA3 self-assessment

Submitted by Nguyễn Thái Cường (24127336), Trần Vinh Quang (24127523) and Lê Tấn Thành (24127540).

**Final self-assessment: 97/100.** On 30 November 2026, Trần Vinh Quang (24127523) ran the web app again, reported that the features worked, and confirmed this self-assessment after reading it.

| Criterion | Max | Final score | Evidence |
| --- | ---: | ---: | --- |
| 1. Main flow | 25 | 25 | The Edge walkthrough in checks/browser-foundation.mjs covers C1–C11 with the demo accounts. It submits a CV, opens the existing A01 application from a duplicate position, keeps the review filter after closing the drawer, downloads both CSV files, resolves the A01/A02 overlap, verifies the confirmed schedule stays locked after reload, submits both assessments, and checks different results and two notifications. The API tests cover closed intake and CV assignment. |
| 2. Routing, sign-in and shared state | 10 | 10 | checks/browser-foundation.mjs passed four demo sign-ins, direct role routes, the original position query across reload, wrong-role redirects, return after sign-in and explicit sign-out from an interview detail. Confirmation, assessments and results remain keyed by application ID. |
| 3. API states | 10 | 10 | checks/browser-foundation.mjs tests all 16 data routes with slow, empty and error responses, then retries on the normal mock while checking the document has not reloaded. A three-character review search sends one application request and zero campaign requests. checks/applications.test.mjs verifies the empty list, zero counts and empty CSV export with a filter. |
| 4. Forms | 10 | 10 | The browser suite checks per-field 400 responses for sign-in, a quota on the second position, interview setup, application submission, screening notes, draft generation, an edited slot and assessment. It checks the outcome field on its own row. Valid input stays in the form after rejection. The application form rejects an invalid type, more than 5 MB or more than 300 words, and a double click sends one POST. The Node tests independently exercise the mock's validation. |
| 5. Contract and mock | 15 | 15 | The unmodified lecturer's checker passed 52/52 examples across 26 endpoints on a fresh normal mock. CSV export and PDF retrieval each have `200` and `403` examples. The checker reports two informational notes for the binary bodies. `npm test` verifies the JSON values and the actual CSV/PDF content. The resource contracts keep their change records and `docs/api/README.md` lists the endpoint roles and errors. |
| 6. Responsive, semantic and valid | 5 | 5 | The browser checks the data routes, review drawer, slot editor and form states at 360, 768 and 1280 px for document overflow, a main landmark, one h1, heading order, and visible form labels. It measures standalone controls at 360 px and tests focus restoration after Escape in the review drawer and slot editor. Nu passed 19 rendered route and interaction states. |
| 7. Brief and rules | 10 | 8 | `brief.md` includes Quang's original messages and final confirmation, his full attached review, the earlier English summaries and Cường's recorded C8–C10 prompts. The Vietnamese entries were checked against the project conversation. `AGENTS.md` gives the stack, contract-first sequence, API states and file rules. |
| 8. AI log | 10 | 9 | `AI-LOG.md` has one PA#3 heading and retains all prior PA#3 entries and the original PA#2 entries. The entries identify the tool, requests and checks that found problems and now include the latest timeline, inline CV and interview changes. |
| 9. Commit history | 5 | 5 | Quang's contract, mock and React commits are `0d61e35`, `834394f` and `3a5288b`. Thành's are `42c6878`, `c269c36` and `ba64f1e`. Cường's are `e7d832c`, `15a4fac` and `b541273`. Merge commits `a3dc88a` and `25f841d` preserve their authors. The follow-up contracts (`cce7a7a`, `82e1abb`) precede the mock changes (`89454e6`). |
| **Total** | **100** | **97** | |

## What we did not manage at this milestone

The mock serves a sample PDF for each attachment and resets time and data when restarted. The automated PDF check covers the response, inline frame, alternate link and URL cleanup. Visual rendering of PDF pages depends on the browser's viewer.

## Verification on 30 November 2026

The final Playwright run on the application at `9768dc2` passed C1–C11. W3C Nu reported zero errors on 19 rendered states and on the additional A02 applicant detail checks in light and dark themes. Chrome displayed the sample CV inside the A01 review drawer. Edge opened the PDF in a separate tab. Quang's subsequent manual check is recorded at the top of this report.

| Command run from the repository root | Observed result |
| --- | --- |
| `node --test --test-name-pattern='draft is isolated\|demo clock advances\|uses one duration' checks/foundation.test.mjs checks/interviews.test.mjs` | Before applying the fixes, three assertions exposed an invalid deadline returning 200, a missing demo-clock route returning 404 and a 20-minute configuration after generating 15-minute slots. |
| `node --test checks/*.test.mjs` and `npm.cmd test` | 22 tests passed. Coverage includes the 15/20/30-minute durations, stale-draft rejection, the early assessment rejection and acceptance at the exact end minute. |
| `node ../pa/PA3/contract-check.mjs --base http://127.0.0.1:54725` | A new normal mock received 52 examples. All passed and all 26 endpoints had examples. Port 54725 was allocated for this run. |
| `npm.cmd run build` | Vite transformed 74 modules and wrote the production bundle to `client/dist/`. It reported two React Router module directives that the bundler ignored. |
| `node checks/browser-foundation.mjs` | Edge completed C1–C11 across four accounts and the four mock modes on 16 data routes. Responsive and semantic checks passed at 360, 768 and 1280 px. With `CLUBFLOW_VNU_JAR` set, Nu reported zero errors on 19 rendered states. |

One browser launch failed to resolve Playwright until its installed module path was supplied through `CLUBFLOW_PLAYWRIGHT`. The successful run used the installed Edge executable and local Nu JAR. Two initial attempts to launch the standalone checker stopped during setup, first on the working directory and then on parsing the mock's port banner. The completed checker run above used the port from the fresh mock.

The C7 browser test opened the drawer, simulated a failed CV fetch, retried, checked the PDF bytes and iframe, compared the fallback link with the iframe URL, then closed the drawer and checked URL release and the retained filter. The C8 test changed C4 after generating a draft and verified regeneration before confirmation. The C10 test opened an assigned interview early, advanced demo time and submitted the assessment. Student A then saw separate published results and notifications for A01 and A02.

### Files changed by the review

| Location | Files and reason |
| --- | --- |
| `docs/api/` | `README.md` lists the new endpoint. `00-demo-clock.md` defines the clock. `02-campaigns.md` specifies the intake deadline guard. `03-interview-setup.md` describes invalidation after setup edits. `04-applications.md` adds successful file responses and the end-of-intake step. `06-schedule.md` documents the shared duration and stale-draft error. `07-interviews.md` documents early rejection and eligibility at the end of an interview. |
| `mock/data/`, `shared/` | `mock/data/clock.json` seeds the demo time. `shared/validation.js` validates minute timestamps and the published deadline for both client and mock. |
| `mock/routes/` | `demo-clock.mjs` advances the clock. `campaigns.mjs` supplies the first interview time and checks publication. `applications.mjs` uses demo time for intake and recorded events. `setup.mjs` marks old drafts. `schedule.mjs` synchronizes duration and enforces freshness and closure. `interviews.mjs` checks assignment and end time before accepting an assessment. |
| `client/src/` | `pages/Campaign.jsx` shows deadline validation. In `features/applications/`, `ReviewPage.jsx` uses the preview, `CvPreview.jsx` loads and releases the PDF, and `applications.css` sizes the frame. `features/schedule/SchedulePage.jsx` shows the stale state and regeneration controls. `features/interviews/InterviewDetailPage.jsx` shows eligibility and refreshes the interview detail. |
| `checks/` | `foundation.test.mjs` checks the clock, invalid deadlines and contract values. `applications.test.mjs` runs the application and file-response checks against the replay timeline. `interviews.test.mjs` covers shared durations, stale drafts, assessment times and locks. `browser-foundation.mjs` exercises the revised flow, preview and form states in Edge. |
| Repository root | `AGENTS.md` describes the combined JSON and file checks. `FRONTEND.md` explains the demo and clock commands. `AI-LOG.md` consolidates PA3 entries and records the review. `SELF_ASSESSMENT_REPORT.md` updates evidence for the team. |

## Before submission

- The project includes the React source, mock, API contracts, tests, `FRONTEND.md`, `brief.md`, `AGENTS.md`, `AI-LOG.md` and this report. The local build generated `client/dist/`.
- The submission filename for the confirmed score is `24127336-24127523-24127540_97.zip`.
- Open the resulting archive and check that it includes the hidden `.git/` directory, `client/dist/` and the three submission Markdown files. Exclude `node_modules/` and local scratch files.
- One member submits the team's single ZIP from their `StudentID@student.hcmus.edu.vn` account by 22:00 on Monday, 30 November 2026, per the PA3 assignment.
