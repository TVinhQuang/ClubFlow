# PA3 self-assessment

Submitted by Nguyễn Thái Cường (24127336), Trần Vinh Quang (24127523) and Lê Tấn Thành (24127540).

| Criterion | Max | Claimed | Evidence |
| --- | ---: | ---: | --- |
| 1. Main flow | 25 | 24 | The walkthrough in FRONTEND.md covers C1–C11. The Edge suite in checks/browser-foundation.mjs passed the campaign publish, PDF submission, screening, A01/A02 overlap, correction and confirmation, both assessments and separate Pass/Fail results and notifications. |
| 2. Routing, sign-in and shared state | 10 | 10 | checks/browser-foundation.mjs passed four demo sign-ins, direct role routes, the original position query across reload, wrong-role redirects, return after sign-in and explicit sign-out from an interview detail. Confirmation, assessments and results remain keyed by application ID. |
| 3. API states | 10 | 9 | checks/foundation.test.mjs checks all four modes. checks/interviews.test.mjs checks empty schedule and interview responses. The browser suite checks slow loading, empty lists and Retry after restart without reloading the document. |
| 4. Forms | 10 | 9 | Browser scenarios cover a failed campaign publish, a missing application field and an invalid assessment. checks/applications.test.mjs covers PDF type and size, the 300-word limit, duplicate submissions and a closed campaign. checks/interviews.test.mjs exercises invalid schedule fields and row data. |
| 5. Contract and mock | 15 | 15 | The lecturer's checker passed all 48 examples with strict values on 25 documented endpoints using a fresh mock. docs/api/README.md lists the endpoint roles and common errors. Resource change logs cover the integration changes. |
| 6. Responsive, semantic and valid | 5 | 4 | checks/browser-foundation.mjs passed horizontal overflow and single-main-heading checks at 360, 768 and 1280 px on the tested routes. Nu passed 16 rendered routes, including review with the drawer, scheduling, results and both interview details. |
| 7. Brief and rules | 10 | 8 | brief.md records Quang's requests and Cường's detailed prompts. AGENTS.md gives the stack, contract-first sequence, API states and file rules. The earliest requests are represented by translated summaries. |
| 8. AI log | 10 | 9 | The PA#3 entries in AI-LOG.md record the tool, requests and checks that found incorrect sign-in redirects, transport framing, schedule confirmation and CV access. The PA#2 entries are retained above them. |
| 9. Commit history | 5 | 5 | Quang's contract, mock and React commits are 0d61e35, 834394f and 3a5288b. Thành's are 42c6878, c269c36 and ba64f1e. Cường's are e7d832c, 15a4fac and b541273. Merge commits a3dc88a and 25f841d preserve their authors. |
| **Total** | **100** | **93** | |

## What we did not manage at this milestone

The automated browser run covers the main flow and selected normal, slow, error and empty states. The review did not exhaust every screen in every mock mode, every tap target across drawer and dialog states, or visual rendering inside the browser's PDF viewer. The sample CV was parsed separately and API checks cover who can request it.
