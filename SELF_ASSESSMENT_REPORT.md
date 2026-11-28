# PA3 self-assessment working draft

Submitted by Nguyễn Thái Cường (24127336), Trần Vinh Quang (24127523) and Lê Tấn Thành (24127540).

The team will assign scores and a total after integrating C5–C11. This foundation snapshot records evidence for that review.

| Criterion | Max | Claimed | Evidence available at the foundation handoff |
| --- | ---: | ---: | --- |
| 1. Main flow | 25 | Pending | C1–C4 are implemented. See the route table in FRONTEND.md. C5–C11 are pending. |
| 2. Routing, sign-in and shared state | 10 | Pending | checks/browser-foundation.mjs tests all four accounts, the requested position query through sign-in, reload, sign-out and wrong-role redirects. |
| 3. API states | 10 | Pending | Browser checks cover slow loading, empty lists and error-to-normal Retry in the same document. |
| 4. Forms | 10 | Pending | Campaign publish validation, draft/preview/publish and persisted interview duration are exercised by checks/browser-foundation.mjs and checks/foundation.test.mjs. |
| 5. Contract and mock | 15 | Pending | docs/api/README.md lists seven foundation endpoints. Ten executable examples pass with strict values. |
| 6. Responsive and semantic | 5 | Pending | The browser suite checks overflow at 360/768/1280 on the public, campaign and setup screens. Local Nu validation passed on eight rendered foundation routes, including the C5 handoff. |
| 7. Brief and rules | 10 | Pending | brief.md and AGENTS.md record Quang's scope, the shared stack and the contract-first sequence. |
| 8. AI log | 10 | Pending | The PA#3 section of AI-LOG.md records observed integration and redirect issues and how they were checked. |
| 9. Commit history | 5 | Pending | 0d61e35 and ca151ca (contract), 834394f (mock), 3a5288b (React), and subsequent integration commits. |

## What we did not manage at this milestone

Applicant submission/tracking, Executive review/results and interview scheduling/assessment still need their owners' modules and end-to-end checks. Update the evidence and total together before preparing the team's final ZIP.
