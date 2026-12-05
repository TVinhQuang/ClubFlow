# ClubFlow AI log

## PA#5

### 2026-12-04 — Review the harness and dossier requirements alongside PA4

Tool: OpenAI Codex.
Asked for: Read the PA5 assignment, explain what the team must submit, and identify work it can do while building PA4.
Kept: Codex checked the rubric against the local Git history and the PA2 and PA3 submission ZIPs. The PA3 submission already contains the full PA2 log. The rubric requires real CI history, an independently runnable final build and a separate PA5 assessment.
Changed: Codex opened a six-criterion assessment draft and left the scores pending the team's evidence review.
Rejected: No rejection was recorded for this task. The local workflow history was inspected; the repository's hosted Actions runs still need verification.
By hand: The user chose to work on PA4 and PA5 together.

### 2026-12-04 — Organize the shared Git repository before PA4 and PA5

Tool: OpenAI Codex.
Asked for: Give GitHub the same side-by-side source and assignment directories as the team's workspace.
Kept: One Git history for the application and the milestone files. Working assessments live under each PA. Submission branches use the directory layout expected by the marking tools.
Changed: Codex moved the Git root up one level, restored the PA2 log and assessment from its submission ZIP, and updated the application instructions to work from its package directory.
Rejected: The user chose the side-by-side layout over keeping the application at the repository root on the development branch.
By hand: The user chose the development layout and the separate submission-branch format.

Verification: GitHub served the new development tree at `bbe4fb5` on both main and pa4/backend. Both submission branches started at `d6c471d` with the same client, API contract, mock and checks at the root. The working logs for PA1, PA4 and PA5 stayed local pending a public-sharing decision.

### 2026-12-05 — Recheck the final dossier and its evidence

Tool: OpenAI Codex.
Asked for: Reread PA4 and PA5 and explain what goes into each hand-in.
Kept: The rubric distinguishes the final gate output, the multi-milestone CI screenshot and the incident history. The PA5 ZIP also supplies the PA6 demo build.
Changed: No gates or evidence files were changed during this reading.
Rejected: No rejection recorded for this reading.
By hand: The user requested the comparison. The team has yet to score the dossier.

### 2026-12-05 — Propose owners for the gates and dossier

Tool: OpenAI Codex.
Asked for: Assign work on both milestones to the three named members.
Kept: The proposal assigns CI and the rules timeline to Quang, formatting, lint and log reconciliation to Thành, and the test command, incident review and final gate output to Cường.
Changed: Each contributor supplies the evidence for their own work even when a teammate compiles the dossier.
Rejected: No rejection was recorded for this task.
By hand: The user supplied the roster. The assignments are proposals and the evidence will come from actual work.

### 2026-12-05 — Start CI and the dossier during PA4

Tool: OpenAI Codex.
Asked for: Work on PA5 alongside PA4 so evidence is collected as the backend is built.
Kept: The existing mock and contract tests now run on pushes to the development branch. HARNESS.md links the workflow and the rules change to verified hosted runs.
Changed: Codex used the same npm test command locally and in CI and accounted for the different development and submission layouts. The first run covers the mock only. No backend test or formatter result is claimed.
Rejected: No rejection recorded for this task.
By hand: Quang asked to treat PA5 as ongoing work throughout PA4. Codex ran the checks and pushed the workflow and the rules on pa4/backend.

Evidence: `933efb4` passed in [run 47510596609](https://github.com/TVinhQuang/ClubFlow/actions/runs/47510596609). The next push, `b17d7fb`, passed in [run 47510653388](https://github.com/TVinhQuang/ClubFlow/actions/runs/47510653388).

### 2026-12-05 — Keep seed decision and PostgreSQL test evidence

Tool: OpenAI Codex.
Asked for: Record Quang's seed decision and retain test-first evidence for PA5 while implementing PA4.
Kept: The new CI gate installs with scripts disabled and runs the HTTP and relational checks on PostgreSQL 17.
Changed: The first attempt to test a foreign key changed all nine rows together. CI exposed a uniqueness failure. The corrected test isolates each relationship while retaining SQLSTATE 23503.
Rejected: The submitted status initially proposed for A09. Quang selected rejected before the contract commit.
By hand: Quang approved the seed contents, permissions and ID behavior. Codex wrote and ran the tests. HARNESS.md links the commits and CI runs.

### 2026-12-05 — Capture the R1 red and implementation runs

Quang selected the team branch for the R1 evidence. Codex pushed test `fb3f840` first and read the public PostgreSQL annotations. The first invalid publication returned HTTP 404 where the campaign contract required 400. Codex then pushed implementation `228c427` with the same tests and contract. The local mock suite passed 22/22, and nine Express permission requests returned their expected 401 or 403. GitHub supplies PostgreSQL 17 for the database-backed checks.

The [red run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516171890) failed only in Express/PostgreSQL. The [green run](https://github.com/TVinhQuang/ClubFlow/actions/runs/47516258856) passed both jobs. These runs cover the PA4 milestone.

### 2026-12-05 — Team dossier publication and the C4 test-first evidence

Quang authorized pushing the PA4 and PA5 working dossiers to `pa4/backend`. Codex scoped `1ec7f41` to the two PA folders. For C4, Codex used the existing two-job workflow. Commit `ceae6be` exposed the missing Express route with 404 instead of 400 for a 25-minute interview. Both jobs passed on implementation `4029621`. The generated schedule in the C4 test is a database fixture for Cường's handoff. The team has yet to demonstrate the C4-to-C8 flow through both real APIs. [Red CI](https://github.com/TVinhQuang/ClubFlow/actions/runs/47517510274) · [Green CI](https://github.com/TVinhQuang/ClubFlow/actions/runs/47517781959)
