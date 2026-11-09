# PA2 Finalization Implementation Plan

> **For agentic workers:** Use subagent-driven-development for separate review/fix domains, and verification-before-completion before reporting success. Steps use checkboxes for tracking.

**Goal:** Deliver the completed team's ClubFlow implementation and an evidence-backed PA2 submission archive, synchronized with GitHub and preserving member ownership.

**Architecture:** Keep the existing static HTML, CSS and vanilla JavaScript modules. Apply only reproducible integration corrections; describe the implemented design in standalone rules. Generate static pages from the existing views, then verify the exact files to be packaged.

**Tech Stack:** Node.js >=22, dependency-free application scripts, custom CSS, local Inter fonts, browser localStorage/sessionStorage.

**Spec:** The user's 2026-11-09 finalization request; `../PA2/Requirement.txt`, `../PA2/PA2-rubric-responsive-prototype.pdf`, `../PA2/ClubFlow-final-project-brief.pdf` and the supplied business description. Paths here are relative to the repository root. The newer requirement notice and final brief supersede old PA1 resubmission/comparison requirements. No PA1 files are included.

## Global Constraints

- Preserve all three members' implementations and the shared blue/navy/Inter visual system; no framework migration or application dependency.
- Main flow remains `index.html` -> `applications.html` -> `schedule.html`, with relative HTML links and full static content with JavaScript disabled.
- Verify 360, 768 and 1280px layouts; keep full-page screenshots, W3C results, actual prompts, assistant log and English self-assessment.
- No fabricated validation, team approval, authorship, backend, email or secure authentication claims.
- Prepare locally in the existing requested `ClubFlow` checkout. Do not publish new changes without an explicit request; retain the real Git history in the archive.
- Omit expressly excluded conversation content; assessment claims must be justified by evidence.

## Review Focus

- Storage failures must not masquerade as durable saves or lose a new application on navigation.
- Changing roles or revisiting confirmed data must preserve ownership, internal-note privacy and read-only state.
- Campaign position identities and same-campaign eligibility must agree across review, scheduling and applicant pages.
- Static mobile content must remain readable without script, hidden overflow or an obscuring detail panel.
- Evidence files and archive contents must correspond to the final generated source, including .git and excluding tools/dependencies and PA1.

### Task 1: Synchronize and audit

**Files:** Existing `src/`, `scripts/`, `tests/`; no broad restructuring.
**Interfaces:** Preserve the services passed by `src/app.js` and all feature `mount(container, services)` contracts.

- [x] Fetch all remote branches and fast-forward the clean local checkout from `a12878d` to `16a87f2`; compare unmerged branch ancestry.
- [x] Run baseline tests, structural checks and build (50 tests passed, 12 pages checked).
- [x] Independently review main-flow and supplementary modules against the supplied brief.
- [x] For reproducible defects, add focused failing behavior tests, apply minimal corrections and rerun affected tests (66 tests passed).

### Task 2: Rules and submission documentation

**Files:** `AGENTS.md`, `README.md`, `PROTOTYPE.md`, `brief.md`, `AI-LOG.md`, `SELF_ASSESSMENT_REPORT.md`, `checks/`, `screenshots/README.md`.
**Interfaces:** Documentation must describe the final source and distinguish static PA2 behavior from optional interactive prototype behavior.

- [x] Rewrite detailed standalone rules from the actual palette, typography, shell, three screens, roles, responsive states and data contracts.
- [x] Correct obsolete handoff statements; document all six required PROTOTYPE sections with the PA2 topic-change exemption.
- [x] Preserve historical prompts/logs and append the current actual request, omitting expressly excluded content.
- [x] Write all seven PA2 scoring rows with concrete paths, screenshots, validation and commit evidence; explain practical limitations (99/100).

### Task 3: Final evidence and archive

**Files:** Final generated `*.html`, `checks/`, nine `screenshots/*.png`, submission ZIP outside the repository.

- [x] Run final generate, tests, check and build after fixes.
- [x] Browser-check all pages with script off at the three widths, main-flow links, labels/headings, clipping, target sizes and contrast; check key script-on interactions. Chrome accessibility tree has no unnamed controls in the 36 static cases.
- [x] Capture and inspect nine final screenshots; validate changed HTML using the local Nu checker (12 pages, zero errors/warnings). A new public W3C upload is deferred pending specific consent; previous public results are retained with honest hash comparisons.
- [x] Obtain independent source, visual and submission-document reviews; results in `checks/REVIEW_SIGNOFF.md`.

Final packaging runs after the source/document snapshot is frozen: create `24127336-24127523-24127540_99.zip` with the `ClubFlow/` root folder, `.git`, application and required PA2 documents; exclude node_modules and unrelated PA1 material. Reopen every entry, verify required names and bytes, and review Git state without pushing. The companion `.zip.verification.json` beside the archive records the actual result after this plan is included, avoiding a self-referential archive hash inside the ZIP.

On 2026-11-09, Quang accepted all completed work and requested the final local commit. Record that acceptance, rerun release checks, commit the final snapshot and refresh the same submission archive so its hidden `.git` includes the finalization commit. A GitHub push and a new public W3C upload remain separate actions.
