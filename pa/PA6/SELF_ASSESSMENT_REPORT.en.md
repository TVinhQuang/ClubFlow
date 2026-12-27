# Self-assessment - PA#6 - 24127523-24127540-24127336

**Team total we claim**  **98 / 100**  (build 60 + workflow 38)

ClubFlow · CSC13008 · 24KTPM1 · 27 December 2026 · Demo commit [4c755a6](https://github.com/TVinhQuang/ClubFlow/commit/4c755a666fef0602b36cad05d2b2dcd86c23951a)

## 1. Who did what

| Student ID | Full name | Share (%) | What this member did (commits, files, log entries) |
| --- | --- | ---: | --- |
| 24127523 | Trần Vinh Quang | Pending | Developed sign-in, campaign publishing and interview setup on Express. Maintained CI and coordinated the PA6 fixes. [228c427](https://github.com/TVinhQuang/ClubFlow/commit/228c42727bdf96f26f45425deeccfcd8e60786b0) · [4029621](https://github.com/TVinhQuang/ClubFlow/commit/4029621d797d458b48ac441152d1334dba08c5d5) · [193da4d](https://github.com/TVinhQuang/ClubFlow/commit/193da4d6d69cb4ccb8aa098287961b9cf5e9b05d) |
| 24127540 | Lê Tấn Thành | Pending | Developed CV handling, screening, CSV export, results and notifications. Added lint checks. [828d466](https://github.com/TVinhQuang/ClubFlow/commit/828d466816db8949a9df26d60920f9e7a675ab87) · [fec909d](https://github.com/TVinhQuang/ClubFlow/commit/fec909d701f6981150b4f13be9254f12bed48a50) · [4516ea9](https://github.com/TVinhQuang/ClubFlow/commit/4516ea9ab6a4651c6040ce55b1a2c3a2dbaba564) |
| 24127336 | Nguyễn Thái Cường | Pending | Built schedule generation, conflict checks, confirmation and interviewer assessments. [2ea115e](https://github.com/TVinhQuang/ClubFlow/commit/2ea115ede6cc32dc9ad52df241b0f8d20851a8d1) · [1d810c2](https://github.com/TVinhQuang/ClubFlow/commit/1d810c239df07c78ca1fcd0c3c2bfedfc47b1d52) · [0576a48](https://github.com/TVinhQuang/ClubFlow/commit/0576a48b63ead75499a094d6617ccb1801dc0bb1) |

The team has yet to confirm each member’s share and approve this report.

## 2. The final build - 60

In our four-session walkthrough, one applicant created A10 and A11 for two positions. After the Executive resolved a scheduling conflict and both interviewers assessed the applicant, the Executive published one pass and one fail.

| # | Feature | Max | Points |
| --- | --- | ---: | ---: |
| F1 | **Published campaign page**. Visitors see dates, instructions, positions and quotas. Apply leads to sign-in. | 3 | 3 |
| F2 | **Sign-in and roles**. Each role has its own home. Sign-in restores a protected link. | 6 | 6 |
| F3 | **Create and publish a campaign**. Draft, preview and publish work. Invalid dates and missing fields are refused. | 6 | 6 |
| F4 | **Interview setup**. Executives assign interviewers, slots, rooms and a common duration. | 4 | 4 |
| F5 | **Apply**. An applicant uploaded a PDF CV for two positions. A duplicate reopened the original. | 7 | 7 |
| F6 | **My applications**. Applicants see their own status, confirmed interview details and published results. | 4 | 4 |
| F7 | **Application review**. Filters, paging, CSV and CV preview work. Screening preserves the edited note. | 7 | 7 |
| F8 | **Draft schedule**. The Executive generated a draft, resolved an applicant conflict and saved the new slot. | 8 | 8 |
| F9 | **Confirm the schedule**. Conflicts block confirmation. Confirmation locks the campaign and schedule. | 6 | 6 |
| F10 | **Interviews and assessments**. Interviewers see only assigned CVs and can submit one assessment per interview. | 5 | 5 |
| F11 | **Results**. Two different decisions produced two notifications. Read status survived reload. | 4 | 4 |
| | **Build total** | **60** | **60** |

## 3. Our LLM workflow - 40

### W1. One real change, through the whole workflow - 16

**The change we present**  An expired session left the Executive on the setup page. We fixed the redirect and the missing notice in [5a351ff](https://github.com/TVinhQuang/ClubFlow/commit/5a351ff63f9c122188edcd8e13818162e9bb404b) after committing the test in [15a228a](https://github.com/TVinhQuang/ClubFlow/commit/15a228a2c1e3268613bd44eda621a6a9fe56720f).

| # | What we show | Max | Points |
| --- | --- | ---: | ---: |
| W1.1 | **The brief**. Quang asked for a client-side fix for HTTP 401. After a rebuild, the unchanged test had to reach sign-in and show an expiry notice. [Repair brief](https://github.com/TVinhQuang/ClubFlow/blob/4c755a666fef0602b36cad05d2b2dcd86c23951a/pa/PA4/brief.md#L33-L37) · [Browser test](https://github.com/TVinhQuang/ClubFlow/blob/4c755a666fef0602b36cad05d2b2dcd86c23951a/src/checks/session-expiry.mjs#L21-L31) | 4 | 4 |
| W1.2 | **Before the handoff**. Quang committed the test in [15a228a](https://github.com/TVinhQuang/ClubFlow/commit/15a228a2c1e3268613bd44eda621a6a9fe56720f). The [diff to 5a351ff](https://github.com/TVinhQuang/ClubFlow/compare/15a228a2c1e3268613bd44eda621a6a9fe56720f...5a351ff63f9c122188edcd8e13818162e9bb404b) shows changes only to Login.jsx and session.jsx. | 2 | 2 |
| W1.3 | **How we checked it**. Before the fix, the test stayed on /executive/setup and exited with code 1. After the fix it reached /login, found the notice and exited with code 0. [Local replay](https://github.com/TVinhQuang/ClubFlow/blob/4c755a666fef0602b36cad05d2b2dcd86c23951a/pa/PA5/HARNESS.md#L117-L129) | 4 | 4 |
| W1.4 | **What we rejected**. The route guard redirected a second time and erased the notice. In [5a351ff](https://github.com/TVinhQuang/ClubFlow/commit/5a351ff63f9c122188edcd8e13818162e9bb404b) the session provider handles the redirect and preserves the original URL. | 4 | 4 |
| W1.5 | **The record**. The [PA4 AI log](https://github.com/TVinhQuang/ClubFlow/blob/4c755a666fef0602b36cad05d2b2dcd86c23951a/pa/PA4/AI-LOG.md#L94-L112) links both commits to Quang’s review. Its Changed and Rejected entries explain why the notice disappeared and how we fixed it. | 2 | 2 |
| | **W1 total** | **16** | **16** |

### W2. Checks that catch the assistant - 12

| # | What we show | Max | Points |
| --- | --- | ---: | ---: |
| W2.1 | **Tests on the demo commit**. Both jobs in [Actions run 51980272436](https://github.com/TVinhQuang/ClubFlow/actions/runs/51980272436) passed on [4c755a6](https://github.com/TVinhQuang/ClubFlow/commit/4c755a666fef0602b36cad05d2b2dcd86c23951a), including lint, mock contracts, PostgreSQL 17 and the [PA6 regressions](https://github.com/TVinhQuang/ClubFlow/blob/4c755a666fef0602b36cad05d2b2dcd86c23951a/src/checks/express-pa6.mjs) in Chromium. | 4 | 4 |
| W2.2 | **A failure caused by the assistant**. The assistant inserted invisible characters in [a220383](https://github.com/TVinhQuang/ClubFlow/commit/a22038302d1d911e80ec139b335477e1a3f412bb). Lint caught them at [4516ea9](https://github.com/TVinhQuang/ClubFlow/commit/4516ea9ab6a4651c6040ce55b1a2c3a2dbaba564). [ac3fd41](https://github.com/TVinhQuang/ClubFlow/commit/ac3fd418c35b729a5c353483b584cedde05de939) used escapes and preserved the assertions. | 4 | 4 |
| W2.3 | **Protection against weaker tests**. [AGENTS.md, lines 8 and 24](https://github.com/TVinhQuang/ClubFlow/blob/4c755a666fef0602b36cad05d2b2dcd86c23951a/AGENTS.md#L8-L24) requires review of test changes. We verified that the session test was identical in [15a228a](https://github.com/TVinhQuang/ClubFlow/commit/15a228a2c1e3268613bd44eda621a6a9fe56720f) and [5a351ff](https://github.com/TVinhQuang/ClubFlow/commit/5a351ff63f9c122188edcd8e13818162e9bb404b) by comparing Git object IDs. | 4 | 4 |
| | **W2 total** | **12** | **12** |

All 96 server tests, 22 mock tests and 10 PA6 regression tests passed. We also ran the full F1 to F11 flow against Express and PostgreSQL in four signed-in browser sessions.

### W3. Our instructions to the assistant - 6

| # | What we show | Max | Points |
| --- | --- | ---: | ---: |
| W3.1 | **Project-specific instructions**. [AGENTS.md](https://github.com/TVinhQuang/ClubFlow/blob/4c755a666fef0602b36cad05d2b2dcd86c23951a/AGENTS.md) specifies Node 22 and PostgreSQL 17, requires isolated test databases and limits screening notes to Executives. It forbids weakening tests to make them pass. | 2 | 2 |
| W3.2 | **A rule added after a failure**. The schedule and interview examples relied on earlier setup. After that [incident](https://github.com/TVinhQuang/ClubFlow/blob/4c755a666fef0602b36cad05d2b2dcd86c23951a/pa/PA5/HARNESS.md#L151-L157), [4eae1d4](https://github.com/TVinhQuang/ClubFlow/commit/4eae1d4870a260a52e41aec4d899b618436007a9) required strict replay of each file on a fresh seed. | 2 | 2 |
| W3.3 | **The rule in a later check**. Following [line 49](https://github.com/TVinhQuang/ClubFlow/blob/4c755a666fef0602b36cad05d2b2dcd86c23951a/AGENTS.md#L49), we ran files 08 and 09 alone. Only 1/5 and 0/2 examples passed. The tests in [bf3e3bf](https://github.com/TVinhQuang/ClubFlow/commit/bf3e3bf1bc484428ff2213dba268e3a5e54a6b7e) add the missing API setup. [Replay evidence](https://github.com/TVinhQuang/ClubFlow/blob/4c755a666fef0602b36cad05d2b2dcd86c23951a/pa/PA5/HARNESS.md#L169-L179) | 2 | 2 |
| | **W3 total** | **6** | **6** |

### W4. Decisions we kept for ourselves - 6

| # | What we show | Max | Points |
| --- | --- | ---: | ---: |
| W4.1 | **What we changed and rejected**. The assistant proposed marking A09 as “submitted”. Quang chose “rejected” to avoid adding a pending review. The [PA4 seed log](https://github.com/TVinhQuang/ClubFlow/blob/4c755a666fef0602b36cad05d2b2dcd86c23951a/pa/PA4/AI-LOG.md#L53-L59) records his decision before [1d2833d](https://github.com/TVinhQuang/ClubFlow/commit/1d2833d4ce07aeb93353e35f20819843c3c0bbd0). | 2 | 2 |
| W4.2 | **Who decided**. Quang approved the [seed contract](https://github.com/TVinhQuang/ClubFlow/commit/1d2833d4ce07aeb93353e35f20819843c3c0bbd0). Only Executives may see A01’s note. The next application must receive A10 automatically. [Decision record](https://github.com/TVinhQuang/ClubFlow/blob/4c755a666fef0602b36cad05d2b2dcd86c23951a/pa/PA4/brief.md#L15-L19) | 2 | 2 |
| W4.3 | **Work done without an assistant**. [HARNESS, section 6](https://github.com/TVinhQuang/ClubFlow/blob/4c755a666fef0602b36cad05d2b2dcd86c23951a/pa/PA5/HARNESS.md#L189-L211) records steps our members performed by hand. We have no verified “Tool: none” entry for a complete task, so we claim no points here. | 2 | 0 |
| | **W4 total** | **6** | **4** |

| Part | Max | Points |
| --- | ---: | ---: |
| Build total | 60 | 60 |
| Workflow total (W1-W4) | 40 | 38 |
| **Team total** | **100** | **98** |

## 4. What does not work yet

**F11 · Concurrent edits**  If a second Executive changes a decision after the final check but before publication, the applicant may receive the updated result. The API checks the application IDs but does not compare decision versions.

**API example replay**  The strict JSON checker cannot compare CSV and PDF bytes directly. Examples 08 and 09 require prior API requests. Separate [contract tests](https://github.com/TVinhQuang/ClubFlow/blob/4c755a666fef0602b36cad05d2b2dcd86c23951a/src/server/test/application-contract.test.mjs) verify the files and perform the setup.
