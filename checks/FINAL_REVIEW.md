# Final PA2 review - 9 November 2026

## Scope and synchronization

Reviewed the supplied PA2 rubric, updated ClubFlow final-project brief, business description and course Requirement notice. The updated brief/notice supersede the rubric's obsolete original-topic and PA1 resubmission/comparison lines. No PA1 current-tree artifacts are included. The three scored screens remain index.html -> applications.html -> schedule.html; supporting pages do not earn extra marks.

Fetched the remote and fast-forwarded a clean local checkout from a12878d to 16a87f2. Both origin/feature/b-applications and origin/feature/c are ancestors of that integrated baseline. Original ownership/commit attribution is retained. On 2026-11-09, Quang reported checking and accepting all completed work and requested the final local commit. The finalization snapshot is recorded in local Git history; no new push, deployment or acceptance by other owners is inferred. The submission archive is refreshed after the commit so its hidden .git contains that snapshot.

## Verification performed

| Check | Actual result |
| --- | --- |
| npm.cmd run generate | 12 static HTML pages generated |
| npm.cmd test | 66 tests passed; zero failed, skipped or cancelled |
| npm.cmd run check | 12 pages: local references, one h1, unique IDs, label targets and CSS structure |
| npm.cmd run build | Static dist output created; no application dependency/install needed |
| Static browser audit | Chrome, direct file:// pages, JavaScript disabled; all 12 pages at 360/768/1280px: viewport equals scrollWidth, no right-edge content outside allowed table wrappers, no missing label/alt/landmark, no heading skip; Chrome accessibility-tree extraction reports no unnamed controls; checks/browser-audit.json |
| Main-flow navigation | Relative links point to existing HTML files; folder opening requires no server or script |
| Standalone targets | At least 44px on the three scored screens; the three short schedule notice links are inside sentences and exempt. The login current-account link is also inside a sentence, on an unscored page |
| Contrast | Settled computed colors including alpha compositing on the 3 scored screens, light/dark and primary-hover states: zero failures against 4.5:1 normal text / 3:1 large text; checks/theme-contrast.json. Disabled controls excluded; this is an automated color check, not screen-reader certification |
| Interactive browser checks | 16 passed, no browser page errors; checks/interactive-audit.json |
| Screenshots | Nine full-page Chrome captures, file://, JavaScript disabled, deviceScaleFactor 1; measured page widths and HTML/image hashes in screenshots/capture-manifest.json |
| Final HTML grammar | Nu Html Checker 26.11.9 (524d973), entirely local Java CLI, actual HTML bytes on stdin: 12 pages, zero errors and zero warnings; checks/nu-local/summary.json |
| Earlier public W3C file uploads | Retained checks/w3c/summary.json and raw responses; 12 pages, zero errors/warnings. Current hashes still match 10 pages; applications.html and schedule.html changed and are covered by the final local Nu run |

The public W3C rerun was blocked by automatic approval review pending specific consent to upload the displayed names/emails/sample records to that public destination. No upload workaround was used. A separately downloaded validator executable checked HTML locally without transmitting documents. Per-page validator-<page>.txt files clearly distinguish final local results from earlier public uploads. Browser/CSS behavior is verified separately and is not certified by Nu.

The interactive pass checked the keyboard skip link; invalid publish and linked errors; preview dialog Escape/focus restoration; published persistence; position-ID filtering; independent selected-record note/decision updates; CSV download; immediate schedule ribbon changes; confirmation blockers; applicant role denial; actual text/PDF retention on failed save; successful subsequent submission; private-note exclusion; theme persistence; and 360px interactive menu/layout.

## Integration corrections and regression evidence

| Correction | Evidence |
| --- | --- |
| Confirmed campaign ignores unsaved session copy | tests/main-flow-controllers.test.js |
| Failed note/decision writes report tab-only state; new submissions require durable success | tests/applications.test.js, tests/main-flow-controllers.test.js, tests/supplementary-regressions.test.js |
| Schedule ribbon updates with date/window/duration | tests/main-flow-controllers.test.js |
| Equal/renamed position labels use stable position-ID filtering and current labels across review, schedule and role snapshots | tests/applications.test.js, tests/main-flow-controllers.test.js |
| Applicant rechecks intake at submit, preserves controls on failure | tests/supplementary-regressions.test.js; real browser file/text check |
| Assessments unlock at interview end | tests/roles-pages.test.js, tests/supplementary-regressions.test.js |
| Correct waiting phase after confirmation and before interviews | tests/supplementary-regressions.test.js |
| Failed account switch retains current session; malformed notifications cannot crash header | tests/supplementary-regressions.test.js |
| Result-decision feedback reports failed persistence | tests/supplementary-regressions.test.js |
| Shared spacing system, readable avatar/badge and dark-hover contrast; statement/CV/note text 16px | src/styles/tokens.css, applications.css and shared feature styles; browser measurements and screenshots |

Sixteen new behavioral tests were added to the original fifty; failures were observed before fixes. Temporary review tools live outside the application repository and are excluded from the submission.

## Requirement mapping

| PA2 requirement | Implementation/evidence |
| --- | --- |
| Three complete screens and relative navigation | index.html, applications.html, schedule.html; PROTOTYPE section 3; generated static views |
| Responsive 360/768/1280, long content, no hidden overflow | Nine screenshots; browser-audit.json; long HS-009 name; table wrappers/phone schedule cards |
| Semantic/valid HTML, visible labels, heading outline, alt | Generated pages; browser-audit.json; Nu local + historical public reports |
| Checkable design, 16px body, one scale, contrast, no !important/framework clash | AGENTS visual contract; tokens.css and feature CSS; theme-contrast.json |
| Brief and rules | brief.md actual preserved requests and issued technical boundaries; AGENTS.md standalone contract |
| AI declaration with real corrections/rejections | AI-LOG.md dated entries, tests and Git changes |
| Team history | .git; 074f44f rules, c428571 campaign, 916b664 review, 2d0ba82 schedule, 3d8976d responsive, 16a87f2 merge |
| Required English documents/evidence and correct archive | PROTOTYPE.md, brief.md, AI-LOG.md, SELF_ASSESSMENT_REPORT.md, screenshots/, checks/; archive contents verified separately |
| No PA1 resubmission | Updated ClubFlow brief page 1 and Requirement notice; exemption explained in PROTOTYPE section 4 |

All eight Fix these items from brief sections 5-6 are explicitly mapped in PROTOTYPE section 4: unified dates, correct Screen 2 title, readable list/detail, consistent schedule counts, genuine conflicts, separate applicant/interviewer people, no verified claims, and non-template footer.

## Practical limits

This is a PA2 static prototype with optional local interaction, not a production service. Password authentication, backend authorization, actual PDF uploads/shared database, email/external delivery are absent and disclosed. Client-side role guards do not protect browser storage. On the hand-in date, schedule confirmation is correctly blocked until intake closes; later confirmation/assessment/result paths use injected-time behavior tests rather than changing the product clock. No real applicant recruitment is claimed. Full assistive-technology, all-device and all-browser certification is not claimed. Earlier development notes in checks/README.md are historical, not pending work in the current three-screen submission.
