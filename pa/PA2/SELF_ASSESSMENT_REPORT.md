# Self-assessment - PA#2

Submitted by:

- 24127336 - Nguyễn Thái Cường
- 24127523 - Trần Vinh Quang
- 24127540 - Lê Tấn Thành

**Total we claim: 99 / 100**

Assignment: CSC13008, 24KTPM1, PA#2 responsive prototype. The updated ClubFlow brief and course requirement notice replace the original-topic/PA1 resubmission lines; the scored flow is the three new ClubFlow screens. Extra role/public pages are supporting work and receive no additional marks.

| Criterion | Max | We claim | Evidence |
| --- | ---: | ---: | --- |
| 1. Three linked ClubFlow screens | 20 | 20 | index.html -> applications.html -> schedule.html, relative HTML links without JavaScript; PROTOTYPE sections 3-4 explain the updated topic/exemption and all eight Fix these corrections; generated content includes the complete campaign/review/schedule features. |
| 2. Responsive at 360, 768 and 1280px | 25 | 25 | All nine screenshots/index-*.png, applications-*.png, schedule-*.png and capture-manifest.json; checks/browser-audit.json reports exact viewport/scrollWidth, no clipping outside permitted table wrappers. Long HS-009 name wraps; phone schedule cards and standalone targets >=44px. |
| 3. Semantic, valid HTML | 20 | 20 | checks/validator-<page>.txt and checks/nu-local/summary.json: final Nu checker 26.11.9, all 12 pages zero errors/warnings; earlier public W3C file-upload reports in checks/w3c/. Browser audit verifies landmarks, one h1, no skipped headings, visible-label associations and image alt. The final local method and earlier public-hash limits are explicit in checks/FINAL_REVIEW.md. |
| 4. Design that can be checked | 10 | 10 | AGENTS visual contract; src/styles/tokens.css shared spacing/palette; no framework/CDN or !important; 16px body/controls/statement text. checks/theme-contrast.json verifies normal and hover text contrast in light/dark on all three screens; screenshots show one main action and adaptive layouts. |
| 5. Brief and rules file | 10 | 9 | brief.md preserves actual task quotations and distinguishes current technical instructions from historical prompts; AGENTS.md explains stack, complete layouts, exact tokens, responsive states, semantics, relative links, ownership, data and never rules. One point reserved because early human handoff prompts did not enumerate every later verification constraint; we did not rewrite them after the fact. |
| 6. AI-LOG.md | 10 | 10 | Dated task entries name tools, retained/changed/rejected work and checks; concrete W3C favicon, storage-navigation, mobile table/time-field and contrast corrections can be matched to source/tests/history. The finalization entry distinguishes assistant fixes from member authorship and public/local validation. |
| 7. Commit history | 5 | 5 | Included hidden .git: 074f44f first rules commit; c428571 campaign; 916b664 application review; 2d0ba82 schedule; 3d8976d responsive pass; 16a87f2 team merge, followed by the user-approved local finalization commit. Original authors are retained; remote publication is not inferred from a local commit. |
| **Total** | **100** | **99** | Evidence is consolidated in checks/FINAL_REVIEW.md. |

## What we did not manage

No production backend, secure account/password system, real CV upload or email delivery is implemented; these are disclosed prototype limits rather than extra PA2 claims. Real-date confirmation is blocked until intake closes, so later eligible workflow paths are tested with injected dates. Full screen-reader/all-browser certification is not claimed. The final public W3C rerun was initially blocked pending upload consent; current files are validated locally by the same Nu checker, and earlier public uploads remain clearly labeled instead of being misrepresented as new results. Original handoff prompts are retained as written, including the limits reflected in criterion 5.

## What we would do differently

Include the complete browser/semantic/spacing acceptance checklist in the first handoff brief, and recheck persistence and stable position identity at each cross-screen integration. Keep page evidence and documentation synchronized at each milestone rather than correcting obsolete starter descriptions at finalization.

## Submission archive

24127336-24127523-24127540_99.zip. IDs are ascending and the filename score equals the table total. The archive contains the ClubFlow folder including .git, root pages, source/assets, required English documents, tests and evidence; it excludes node_modules and unrelated PA1 files.
