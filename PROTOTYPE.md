# ClubFlow - PA2 responsive prototype

## 1. Team

| Member | Student ID | Responsibility |
| --- | --- | --- |
| Trần Vinh Quang | 24127523 | Shared UI foundation, project rules and Screen 1: Create Recruitment Campaign |
| Lê Tấn Thành | 24127540 | Screen 2: Application Review |
| Nguyễn Thái Cường | 24127336 | Screen 3: Interview Scheduling; supplementary role/public pages and integration recorded in Git history |

## 2. How to open it

**Open index.html** from the extracted repository folder. **No network connection, dependency installation or build step is required.** HTML, CSS, icons, Inter fonts and images are local. With JavaScript disabled, all three scored screens show their full static sample content and relative page links work from the folder.

For interactive controls, install Node.js >=22, run npm run dev (npm.cmd run dev on Windows when needed), and open <http://127.0.0.1:4173/>. The interactive version uses ES modules and browser storage. It starts as the sample Executive; login.html switches sample roles. This enhancement does not replace the static PA2 pages.

## 3. Screens and navigation

The scored sequence is **Create Recruitment Campaign -> Application Review -> Interview Scheduling**, corresponding to the three ClubFlow screens in section 5 of the updated final-project brief. index.html is the first page.

| File | ClubFlow brief screen | User task | Page destinations |
| --- | --- | --- | --- |
| index.html | Screen 1: Create Recruitment Campaign | Enter campaign/club description, opening and closing date-times, instructions; manage departments, positions, quotas, descriptions and requirements; save a draft, preview and publish after validation | Main-flow CTA -> applications.html; workflow steps -> index.html, applications.html, schedule.html; breadcrumbs -> discover.html, index.html |
| applications.html | Screen 2: Application Review | See application statistics, applicants, positions, submission times and status; search/filter/sort/page/export; read CV/statement beside the list, add an internal note, shortlist or reject one application | Main-flow CTA -> schedule.html; workflow steps -> all three main-flow files; breadcrumbs -> discover.html, index.html |
| schedule.html | Screen 3: Interview Scheduling | Set date/window/duration, qualified interviewers/availability and rooms; generate/edit/resolve/assign/save/export; inspect genuine conflicts and unassigned reasons; review confirmation blockers and confirm only when eligible | Back -> applications.html; workflow steps -> all three files; breadcrumbs -> discover.html, index.html; confirmed-state results link -> results.html; issue links -> rows within this page |

Shared static navigation on every page: logo -> discover.html; navigation -> discover.html, recruitment.html, events.html; workspace CTA -> index.html. The static workflow links remain usable without JavaScript. Account menus and notifications are interactive enhancements.

The following supporting pages earn no additional PA2 marks. Their links are included for completeness:

| File | Purpose | Feature-specific page destinations |
| --- | --- | --- |
| discover.html | Public club overview, positions, FAQ and journey | recruitment.html and its position anchors; role-specific CTA -> index.html, apply.html, interviews.html, events.html or login.html |
| recruitment.html | Recruitment details and position cards | apply.html?position=<id>, login.html; internal position anchors |
| events.html | Recruitment timeline | Role/phase CTA -> recruitment, application, review, scheduling, personal tracking or results page as applicable |
| login.html | Select a provided sample account | Role landing destinations after selection; current-account link when signed in |
| profile.html | Current sample role and its tasks | Role-appropriate management, application or interview pages; login.html |
| apply.html | Fixed PDF/motivation/availability form | my-applications.html; login.html; position context from recruitment.html |
| my-applications.html | Applicant's own screening, interview and result states | apply.html and recruitment.html; internal existing-application anchors |
| interviews.html | Interviewer's assigned confirmed interviews and assessments | Account navigation; CV/assessment actions remain dialogs on this page |
| results.html | Executive's assessment review and final decisions | schedule.html; result publication is an action on this page |

Sample applications belong to the same campaign. Intake is **8 November 2026, 08:00 -> 20 November 2026, 23:00**, sample submissions are dated 8-9 November, and interviews are on **23 November 2026**. Scheduling includes a genuine applicant/interviewer/room overlap and an unassigned case. A deliberately long name, **Công Tằng Tôn Nữ Phương Thảo Nguyên**, demonstrates wrapping in review and scheduling.

## 4. Design choices and the PA1 exemption

The updated ClubFlow final-project brief states that the team's original PA1 proposal keeps its mark and nobody redoes PA1. The accompanying course notice confirms that the PA1 resubmission line does not apply. Accordingly this PA2 submission uses the new ClubFlow flow, excludes unrelated original-topic PA1 artifacts, and makes no claim to reproduce those screens. This section replaces the old rubric's PA1 comparison requirement.

We retain the team's horizontal header and sticky three-step workflow, blue/navy palette and Inter typography. Screen 1 places the campaign form beside a preview on a laptop; the preview stacks below 1100px and its duplicate sidebar hides on phones, where the complete student preview is accessible through Preview. Screen 2 keeps the detail panel beside the list on wider screens and below it on narrow screens, so it does not obscure the list. Screen 3 places configuration above the timetable and converts interviews to cards on phones. The list may scroll within its own table wrapper; the page itself fits the viewport.

The brief's **Fix these** list is addressed directly:

- One shared timeline replaces conflicting dates; interviews occur after intake closes.
- Screen 2 has its own application-review title and status.
- Its detail panel does not cover the list.
- Screen 3 statistics and total are derived from the same rows.
- The conflict is a real overlapping assignment, with affected people/room and reasons.
- Applicants and interviewers are separate sample people.
- There is no university-verification claim or verified badge.
- The footer identifies the ClubFlow prototype without the old template's copyright or policy/support links.

The real date is retained. On the submission date, confirmation correctly lists blockers because intake has not closed. There is no fake clock in the product. Tests inject time to verify the later valid confirmation, assessment and publication paths.

## 5. Not wired yet and prototype limits

- Accounts are provided samples, without passwords, secure authentication, registration or a backend access boundary. Role guards demonstrate the intended interface; all sample data remains client-side.
- Browser storage is local to this origin/profile. Another browser starts with sample data. Storage failures are reported honestly rather than claimed as durable success.
- PDF checks validate name/type/size, but files are not uploaded or retained; CV views are sample previews.
- Notifications remain inside this browser; no email or external message is sent.
- With JavaScript disabled, action controls (Draft, Preview, Publish, Shortlist/Reject, note save, filters, generation/editing/confirmation, CSV, theme and account selection) are static. The three screens and relative navigation remain complete.
- Confirmation is blocked until after 20 November 2026 and all review/scheduling conditions hold. Assessment requires a completed assigned interview; result publication requires assessments and final decisions. Later paths are behavior-tested with injected dates, not represented as live recruitment or email delivery.
- Public events content represents the recruitment timeline, not an event-management service.

## 6. CSS and responsive design

**Plain CSS**, no framework/CDN and no !important. Shared color, spacing, radius, elevation and motion tokens drive feature styles. The light palette uses blue #006bff, navy #181c31, muted text #5f6279, white surfaces and #f5f7fb page ground; dark mode uses #f5f6ff text, #1c2136 cards and #141828 ground. The exact visual contract is written in AGENTS.md.

Inter is self-hosted with Segoe UI/sans-serif fallback. Body and form controls start at 16px; captions and metadata use a smaller secondary hierarchy. Shared spacing follows a **4px rhythm: 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 56 and 72px**, exposed as --space-*; 2px is reserved for compact metadata/optical gaps. One-pixel clipping/alignment, borders, icon dimensions, font sizes and table column widths are separate from layout spacing.

The layout fits phones first in use, while inherited styles implement adaptations with **max-width** queries: **767px** for phone cards/single columns, **1099px** for stacked main layouts, **1439px** for wide campaign sizing; header/navigation adjustments also use **1023px** and **1279px**, and review-panel width uses **1199px**. Content is fluid within **1440px**. Standalone buttons/links have targets at least 44px tall; links inside sentences are exempt. Focus remains visible; labels, semantic landmarks, heading hierarchy and reduced-motion preferences are preserved.

## Evidence

| Requirement | Evidence |
| --- | --- |
| Nine full-page screenshots, JavaScript off | screenshots/index-{360,768,1280}.png, screenshots/applications-{360,768,1280}.png, screenshots/schedule-{360,768,1280}.png; method in screenshots/README.md |
| Browser layout/semantics/link checks | checks/browser-audit.json, checks/FINAL_REVIEW.md |
| Final HTML validation and earlier public file uploads | checks/validator-<page>.txt; final local Nu reports/hashes in checks/nu-local/summary.json; historical public W3C uploads in checks/w3c/summary.json (10 current hashes; applications/schedule changed and are covered by the final local run) |
| Test/build evidence and limitations | checks/FINAL_REVIEW.md; named tests under tests/ |
| Actual prompts, rules and assistant involvement | brief.md, AGENTS.md, AI-LOG.md |
| Criterion-by-criterion marks | SELF_ASSESSMENT_REPORT.md |
| Team history | Included .git; first rules commit 074f44f, campaign c428571, review 916b664, schedule 2d0ba82, responsive pass 3d8976d, merge 16a87f2 |
