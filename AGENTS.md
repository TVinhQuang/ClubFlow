# ClubFlow product and team rules

These rules apply to the whole PA2 repository and to work assisted by AI. ClubFlow is a Vietnamese club recruitment prototype with twelve implemented pages: public discovery, campaign details and timeline; sample-account selection and profile; campaign preparation, application review, interview scheduling and results; applicant submission and tracking; and interviewer assignments and assessment. Maintain this complete connected product. Do not replace implemented pages with placeholders or describe application review and scheduling as unfinished starter areas.

This is the standalone product, visual and implementation contract. The source map at the end helps locate implementation files; understanding the rules must not require another demo, screenshot, source folder or earlier conversation. Browser state can differ from generated sample HTML because publication, role and local storage affect the page.

## Ownership and collaboration

| Owner | Responsibility |
| --- | --- |
| Trần Vinh Quang — 24127523 (A) | Shared foundation, shell, shared styles/services, tooling, team rules, and screen 1: campaign preparation |
| Lê Tấn Thành — 24127540 (B) | Screen 2: application review and its feature module |
| Nguyễn Thái Cường — 24127336 (C) | Screen 3: interview scheduling and its feature module |

Preserve these responsibilities and the attribution recorded in `AI-LOG.md`. Integrated role/public pages do not transfer ownership of the original screens. Keep feature changes inside their modules where possible. Explain shared-contract and cross-owner changes in the handoff so the relevant owners can review them. Do not claim another member's implementation or approval.

The finalization request authorizes local integrated fixes and documentation updates within its stated scope, including necessary changes across these areas. On 2026-11-09, Quang reported checking and accepting the completed work and explicitly requested the final local commit. Ownership is a coordination rule, not a reason to leave an explicitly requested local fix incomplete. These requests do not authorize unrelated redesign, a new dependency, push or deployment. Publication authorization must come from the current conversation; old one-time push requests are not standing authorization.

## Product configuration and boundaries

- Use static HTML, custom CSS and vanilla JavaScript ES modules. Node.js 22 or newer runs the dependency-free scripts. Do not introduce a framework, CSS library or package dependency without a team decision.
- Use real relative `.html` links. Navigation loads another page, not a client router. All twelve pages must open directly through HTTP. Generated HTML must retain useful headings, content and links without JavaScript.
- Product UI stays in Vietnamese with correct Unicode and accents. Documentation is English. Describe the user's recruitment task in the task flow; keep development explanations in documentation, the shared prototype footer or relevant help such as the CV limitation.
- There is no backend, password, real authentication, email delivery or real applicant dataset. Account selection changes a local sample identity. Role checks are JavaScript presentation/workflow checks, not security over browser data. Do not promise account security, uploaded PDFs, server persistence or delivered email.
- Maintain one campaign in the active workflow. Draft and published snapshots are separate. Saving a draft does not publish it. Runtime public/applicant pages read only the published snapshot. Review/schedule screens may show sample campaign context before publication, but schedule confirmation still requires a published campaign.
- The editable campaign fixture is `campaign-media-2026`, “Tuyển thành viên mùa Thu 2026”, for “CLB Truyền thông HCMUS”, accepting applications from `2026-11-08T08:00` to `2026-11-20T23:00` Vietnam local time. These are fixture dates, not perpetual runtime status.
- Its stable position IDs are `position-content` (Sáng tạo nội dung, Ban Nội dung, quota 8), `position-design` (Thiết kế đồ họa, Ban Sáng tạo, quota 4), `position-photo` (Nhiếp ảnh, Ban Sáng tạo, quota 5), and `position-events` (Tổ chức sự kiện, Ban Sự kiện, quota 6): 23 places total. Positions and quotas remain editable before the workflow locks.
- The interview fixture is 23 November 2026, 08:00–11:00, 20 minutes per interview. Allowed durations are 15, 20 and 30 minutes. The room catalog is Phòng I.23 · Nhà I, Phòng I.24 · Nhà I and Phòng sinh hoạt CLB; the first two are initially selected. Rooms/interviewers come from catalogs, not creation forms.
- Interviewers are Võ Khánh Linh (`iv-linh`, Nội dung), Đặng Hoài Nam (`iv-nam`, Sáng tạo), and Lý Ngọc Trâm (`iv-tram`, Sự kiện). Initially Linh covers content 08:00–11:00; Nam covers design/photography 08:00–10:00; Trâm covers events 09:40–11:00. The executive can edit position assignments and availability before confirmation.
- Nine fixture applications represent eight students: three pending, five shortlisted and one rejected. HS-002 and HS-008 are the same student applying to different positions. Preserve this independent-application case and HS-009's long name as meaningful layout/scheduling examples. The initial schedule deliberately contains a real interviewer/room overlap and an unassigned application; resolve these states instead of hiding their badges.
- On a clean browser the campaign store contains the sample draft and no publication; schedule is an unconfirmed draft; assessments, final decisions and notifications start empty. Generated HTML uses readable sample snapshots. Runtime may truthfully replace sample public content with “not published” rather than displaying an unpublished campaign as live.

## Shared visual system

Use semantic tokens instead of arbitrary duplicated colors. Brand blue stays `#006bff` in both themes. Dark mode is a complete text/surface palette, not a filter.

| Purpose / token | Light | Dark |
| --- | --- | --- |
| Primary `--primary` | `#006bff` | `#006bff` |
| Primary hover / pressed | `#005de0` / `#0050c2` | `#005de0` / `#0050c2` |
| Link/accent text `--link` | `#0062eb` | `#8db9ff` |
| Main text `--ink` | `#181c31` | `#f5f6ff` |
| Secondary text `--muted` | `#5f6279` | `#b6b8ce` |
| Card/header/control `--surface` | `#ffffff` | `#1c2136` |
| Page background `--ground` | `#f5f7fb` | `#141828` |
| Quiet fill `--subtle` | `#f4f7fd` | `#232a42` |
| Blue tint `--mint` | `#edf4ff` | `#1f3050` |
| Strong tint `--mint-strong` | `#d6e6ff` | `#34527e` |
| Hairline `--line` | `#e3e8f1` | `#313852` |
| Control border `--line-strong` | `#cfd7e6` | `#434b69` |
| Success text / fill | `#087e65` / `#e6f6f0` | `#71d8b8` / `#173b37` |
| Warning text / fill | `#8a520a` / `#fff3dc` | `#f1c16e` / `#3d3324` |
| Error text / fill | `#b13b49` / `#fff0f1` | `#ff9aab` / `#402933` |
| Focus `--focus` | `#337ee9` | `#9cc5ff` |
| Text on primary `--on-primary` | `#ffffff` | `#ffffff` |

- Use a pale tinted page, bordered surface cards, clear headings and restrained elevation. Standard cards have a 1px border and 12px radius; small controls use 8px, dialogs/large panels 16px, desktop public hero 20px. Buttons and compact navigation chips may be pills. Do not introduce unrelated illustration systems, dense dashboards or side navigation.
- Light card shadow is `0 1px 2px rgba(24,28,49,.04), 0 2px 8px rgba(45,74,170,.04)`; hover is `0 2px 4px rgba(24,28,49,.05), 0 8px 24px rgba(45,74,170,.08)`. Dark card shadow is `0 1px 2px rgba(0,0,0,.2)`; hover is `0 4px 16px rgba(0,0,0,.28)`. Overlay shadow is `0 16px 48px rgba(24,28,49,.16)` in light, `0 16px 48px rgba(0,0,0,.45)` in dark. Menus/dialogs must remain visibly above cards.
- Locally hosted variable Inter covers Vietnamese/Latin, weights 100–900, with `font-display: swap`. Fallback is `"Segoe UI", sans-serif`. Root/body text is 16px; body line-height is 1.65. Do not fetch a replacement font from a CDN.
- Standard page headings are 36px/1.32, weight 700, letter-spacing `-.025em`; phone headings are 29px/1.4. Section headings are 23px/600, card headings usually 18–21px. Body copy is 16px, descriptive copy commonly line-height 1.8. Labels/main navigation are 16px. Metadata/pills are 13–14px; table names/roles are 15px. Public hero is 44px/1.2 at weight 750, reduced to 32px on phones; profile name is 32px/1.3. Statistics use 30–32px and tabular numerals; quotas use 29px. Preserve readable Vietnamese wrapping.
- Use the shared 4px spacing rhythm through `--space-N` where N is pixels divided by four: 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 56 and 72px. `--space-micro: 2px` is for compact metadata/optical gaps. Zero, +/-1px optical/screen-reader offsets and explicit negative alignment offsets are exceptions, not new layout scales. Margin/padding/gap should reference these tokens. The retained 20px and 28px steps are legitimate layout values.
- Shell/main maximum width is 1440px. Desktop main padding is `40px 36px 72px`, giving 1368px inner width at the maximum; phone padding is `28px 20px 48px`. Footer aligns to the content gutters with a top hairline. Never shrink required content to make a screenshot fit.
- Primary buttons are blue/white, secondary surface/ink with strong borders, quiet actions accent text, destructive actions error text/fill. Main buttons are at least 48px high, normally `12px 24px` padding, 16px/600 text and 8px icon gaps. Small/icon buttons are at least 44px high; icon buttons are 44px wide. Disabled buttons use quiet fill/muted text without active hover effects.
- Ordinary inputs/selects/textareas use surface fill, 1px strong border, 8px corners, 16px text, at least 54px height and 16px padding (phone vertical padding 12px). Search/filter/schedule controls are 48px high. Textareas resize vertically. Hover strengthens a usable control border; focus remains visible. Invalid controls use error border/fill plus written errors. Read-only identity fields use quiet fill.
- Icons are inline SVG with `currentColor`, rounded 1.7px strokes, normally 20px. Decorative icons are hidden from assistive technology. Initials use semantic tint pairs. In particular, the strong-blue `.avatar.mint` fill uses `--ink` text to preserve readable contrast; do not restore accent blue text on that stronger fill.
- Pointer feedback takes 150–200ms. Buttons press; navigation accents respond; clickable role/account/quick-link cards may lift 1–2px; static information cards only tint their border. Do not imply static cards are clickable. A brief entrance may run only on the first page of a browser session, not save/filter rerenders. Selected below-fold reading sections may reveal once. Public hero pointer light is limited to fine hover pointers. Reduced motion must reveal all content and avoid smooth scrolling/long animation; motion never gates access.

## Shared shell and responsive behavior

- Keep a horizontal fixed header with surface fill, bottom hairline, z-index 40 and subtle shadow after scrolling. Its centered inner row is 100px high with `20px 36px` padding. Brand is a 35px blue rounded symbol, 25px bold ClubFlow text and accent period, linking to discovery.
- Middle navigation is Khám phá (`discover.html`), Đợt tuyển thành viên (`recruitment.html`), Lịch trình tuyển (`events.html`). Current public page has accent text, weight 600, 2px underline and `aria-current="page"`. These are ordinary links, distinct from management workflow.
- Right actions are theme toggle, signed-in notification bell, role CTA, avatar account trigger and mobile menu trigger when needed. Desktop avatar is 40px with account name/role beside it until 1279px. Its accessible name must survive hiding the visible label.
- Header CTA goes to role home: executive → `index.html` (Không gian CLB), applicant → `my-applications.html` (Hồ sơ của tôi), interviewer → `interviews.html` (Lịch phỏng vấn), visitor → `login.html` (Đăng nhập). Account menu offers profile and relevant work links, account switching, theme and sign-out. Executive also gets results, applicant gets tracking/submission, interviewer gets assignments.
- Account menu is right-aligned, 290px wide with viewport-safe maximum, 8px padding, 12px corners and overlay shadow. Notification panel is 340px, shows eight newest entries, unread state, timestamps and “mark all read”; count caps at `9+`. Visitors have no bell. Menus update `aria-expanded`, close each other/outside clicks, and close on Escape with focus returned to their trigger.
- Three management screens show breadcrumbs from discovery to management/current title and a desktop club identity. Results keeps the management breadcrumb but no three-step strip. Other pages show neither. Restricted-role notices also hide management context.
- Workflow is sticky immediately below the measured header at z-index 30. Its bordered surface panel has three equal columns: `01` Chuẩn bị đợt tuyển / Thông tin & vị trí → `index.html`; `02` Tìm người đồng hành / Hồ sơ & vòng CV → `applications.html`; `03` Sắp xếp cuộc gặp / Lịch & phỏng vấn → `schedule.html`. Desktop cells are at least 98px high, 24px padding, with 48px number circles, title/subtitle and trailing chevron. Active step has a blue circle, tinted fill, accent heading and 3px bottom rule. Preserve all three steps on phones.
- Runtime measures header/workflow heights for body padding, sticky panels and anchor/focus offsets. Do not introduce fixed offsets that hide content beneath the shell.
- At up to **1279px**: header gutters 28px; navigation/action gaps reduce; account text hides; workflow side padding 20px; page heading actions move below the title. Public role cards, login groups and quota cards become two columns.
- At up to **1023px**: header height 82px, padding `16px 28px`; navigation becomes a toggle-controlled dropdown below the header between 24px side margins. Open links stack with tinted current item. Club identity/workflow chevrons hide, circles become 40px. Do not remove destinations.
- At up to **767px**: header height 74px, padding `12px 20px`; brand text 23px, symbol 32px, avatar 36px. Header CTA/account chevron hide. Keep theme, bell, account and menu reachable. Notifications become fixed below the header with 16px side margins. Breadcrumb gutters are 20px; redundant current-title crumb hides. Workflow remains three columns, each at least 114px high with 34px circles, centered 14px titles and no subtitle. Main/footer gutters are 20px.
- Horizontal page overflow is a defect. Let the designated application table region scroll; transform schedule/results tables into labeled phone cards. Long names, departments, titles and filenames must wrap or truncate only where intended. Do not hide required fields/actions to conceal overflow.
- Without JavaScript the header is static, public navigation remains visible and wraps, workflow sticks at the top, and inactive theme/account/mobile controls hide. Static role fixtures demonstrate content, not an authenticated session.

## Screen 1: campaign preparation — `index.html`

- Executive only. Start with “Thiết kế đợt tuyển của bạn”, muted explanation, secondary Xem trước and primary application-review link. Show draft/published state, available publication time, unsaved/unpublished changes and a visible storage warning where applicable.
- Desktop is a large left form plus 370px preview with a 32px gap; preview is 390px at 1440px and wider. Left panels use 36px padding and 28px separation. A top-divided save/publish bar spans the form below.
- First panel order: name, organizing club, introduction, opening/closing date-time side by side, instructions. All other fields span both form columns. Use native `datetime-local`, Vietnam local-time help, visible required markers and connected help/error locations.
- Second panel is Vị trí đang tìm đồng đội plus Thêm vị trí. Positions are native `details`: number, name, department, quota and rotating chevron. First/unnamed positions start expanded. Inside: name, department, quota, description, requirements, destructive remove. Use stable IDs for inputs and records, not row numbers. Preserve expanded panels and meaningful focus through add/remove/save.
- Sticky preview clears header/workflow. Its “Ứng viên sẽ nhìn thấy” caption sits above a surface card with tinted invitation cover, club, campaign title/introduction, dates, position chips and instructions. Editing updates it without saving/publishing. Full preview dialog includes every position's description, requirements and quota, even for incomplete drafts.
- At 1099px and below, form/preview stack; preview becomes static, centered, at most 620px. On phones hide only this duplicate preview; Xem trước remains available. Panels use `28px 20px`, fields become one column, quota wraps onto a second summary row, position interiors lose left indent, bottom actions share width.
- Save draft accepts incomplete input and does not change publication. Publish requires name/club (max 120 characters each), introduction (1200), instructions (2000), valid local datetimes in years 2000–2100, closing strictly after opening, at least one position and unique valid IDs. Position name/department max 120; descriptions/requirements max 2000; quota positive safe integer; department plus position name cannot duplicate ignoring case.
- Failed publish retains values, links an error summary to fields, marks `aria-invalid`, opens affected accordions and focuses a useful error target. Removing requires confirmation and is blocked if any application references the position, both in the form and at publication. A draft must not silently replace a published snapshot or remove an occupied position.
- After schedule confirmation show the authoritative published campaign read-only; disable editing/add/remove/save/publish, retain preview/navigation and explain the lock. Session working edits must not override that locked published view.

## Screen 2: application review — `applications.html`

- Executive only. Keep heading/explanation, CSV export, campaign ribbon with deadline/real intake state, and four statistics: total with unique-student count, pending, shortlisted, rejected. Statistics describe the full dataset, not the filtered page.
- Desktop is a list plus 420px sticky detail, gap 28px, card padding 28px. Up to 1199px detail narrows to 370px/gap 20px; up to 1099px detail stacks and becomes static. Statistics become two columns up to 1099px and one on phones.
- List has count, visibly labeled search/sort/position controls, all/pending/shortlisted/rejected buttons with counts and `aria-pressed`, table, empty-filter state and pagination. Search ignores Vietnamese accents/case across name, student ID, application ID, role, department and major. Position filters use stable position IDs; labels resolve from the published campaign so a renamed position updates without rewriting applicant identity or conflating equal names in different departments. Combine all filters. Sort newest, oldest, Vietnamese given-name A–Z or position A–Z. Filter/sort changes reset page 1; paginate five records with real previous/next disabled states and announced page number.
- Table columns: candidate, position/department, submitted time, status, open-detail action. Candidate includes initials, full name, student ID and application ID. Selected row is tinted. Whole-row pointer selection supplements real keyboard buttons. On wider layouts names/IDs stay on one line; phone candidate content has at least 168px and wraps while the table region scrolls. Preserve HS-009's long name.
- Detail contains identity/contact/study facts, applied position/status, motivation, explicitly illustrative CV preview, internal notes, submission time and reject/shortlist actions. CV dialog displays metadata/text, not an actually stored PDF. Closing returns focus to the row; selecting on stacked layouts scrolls/focuses detail. Phone detail has return-to-list.
- Reject/shortlist update shared records, counts/table/detail immediately; current decision is disabled. Notes save during editing and never render for applicant/interviewer. A failed storage write keeps working review edits in the tab, shows a persistent storage notice, and must not label the note durably saved. CSV exports all filtered records in sort order, not just five visible rows, and includes internal notes; it stays an executive action.
- At 1279px search spans a row above the two selects. On phones all controls/decisions stack, cards use `20px 16px`, and bottom continuation fills width. Retain the internal-data explanation and scheduling link.
- Schedule confirmation locks CV decisions/notes. Keep searching, sorting, filters, pagination, viewing, CV preview and export. Handlers must enforce the lock as well as controls.

## Screen 3: interview scheduling — `schedule.html`

- Executive only. Keep heading/CSV export and session ribbon, then configuration **above** the full-width board. The ribbon's date/time/duration updates with current configuration edits. Do not squeeze a seven-column timetable beside a sticky configuration sidebar or add a nested config scroll.
- Configuration has 32px padding; top grid is a wider date plus start/end/duration. Three interviewer cards contain identity, two-column position choices and available-from/to fields; room choices and Tạo lịch nháp follow. Checkbox labels are at least 44px. Up to 1099px configuration/interviewer grids become two columns; on phones one column, stacked time ranges, `24px 16px` config padding. Native time icons must not obscure values.
- Every shortlisted application has one derived row: proposed (blue), conflict (error), unassigned (warning), confirmed (success), each with text/icon. Four statistics and a written total equation reconcile. Conflict/unassigned alerts link to affected rows and explain the actual issue.
- Board uses 24px padding with time, candidate, position, interviewer, room, status/reason, action columns. Desktop minimum table width is 860px in a focusable scroll region. Row actions are Sửa, Giải quyết or Gán lịch. On phones board padding is 16px, rows become bordered vertical cards, semantic headers stay available, and `data-label` appears in a 104px label column. Names/IDs wrap; actions fill width. Conflict/unassigned left borders supplement written status.
- Interview date is valid and strictly after campaign closing date. Valid start/end must increase and fit a full interview; duration is 15/20/30. Require at least one assigned interviewer position and one room; each person's availability increases. Connect errors and focus the first relevant target.
- Auto generation orders by submission then ID and chooses the first available slot, qualified available interviewer and room. Respect applicant's whole selected availability, interviewer qualifications/availability, room occupancy and other applications from that student. Adjacent intervals may touch, never overlap. Prefer submitted availability over fixture fallback.
- Regeneration confirms replacement of existing/manual assignments. Changes remain dirty until Lưu thay đổi; saving removes assignments no longer shortlisted. CSV exports the evaluated current board, including reasons/issues.
- Edit/resolve/assign dialog shows applicant, slot, qualified interviewer and selected-room options with live conflict check. Allow cancel/unassign; apply to draft. A conflicting draft can remain visibly marked for correction but cannot pass final confirmation. Never silently omit an application.
- Final confirmation requires published **closed** intake, no pending reviews, valid configuration, at least one shortlisted application, and every row assigned without conflict. Show totals/all blockers, disable confirmation while blocked, and recheck immediately before freezing. It is separate from results publication and sends no email.
- After confirmation configuration/assignments are read-only, bottom bar links to results, campaign and CV notes/decisions lock, and each participant can see their official schedule. Retain truthful durable/in-memory messages and an unload warning while schedule changes are dirty.

## Executive results — `results.html`

- Executive only, with management breadcrumb and no workflow strip. Before confirmation show useful locked state/link to scheduling. Afterwards show quota cards, application assessment/decision rows and publication bar.
- Quota cards show position, passes/quota, interview count and labeled progress: four columns, two up to 1279px, one on phones. Over-quota adds error border and written blocker; color/progress alone are insufficient.
- Table shows candidate/assigned interview context, position, assessment score/recommendation/strengths, and two-button Đạt/Không đạt group with `aria-pressed`. Clicking the active decision clears it; assessment is required first. Desktop table minimum is 760px in a scroll region. Phone rows become labeled cards with equal-width decision buttons.
- Publication requires at least one confirmed interview, every assessment and decision, and no quota exceeded. Explain remaining work and disable blocked publication. Confirm pass/fail counts and immutable consequence. Afterwards show timestamp/read-only decisions, applicant-visible results and local notifications. No email delivery.

## Applicant submission — `apply.html`

- Applicant only. No published campaign gives an empty state/link to campaign details. Otherwise show campaign/deadline/existing-record link. Upcoming/closed intake explains the state and disables form; static open fixtures never authorize runtime submission.
- At-most-880px form has four numbered fieldsets: position; student details; CV/motivation; availability. Student details are name, read-only account student ID, email, year and major, prefilled where known. Reuse shared field grids/control/errors. Valid `?position=<id>` preselects the role from campaign details.
- Allow multiple positions, one record per student ID + position ID. Mark applied options. Duplicate error links to the existing record instead of creating another.
- Require published open intake, valid position, nonblank name/major, valid email, PDF at most 5 × 1024 × 1024 bytes, nonblank motivation at most 300 whitespace-separated words, and at least one availability block. Name max 120. Check extension and supplied MIME, not just picker `accept`. Store file name/size metadata only, never PDF bytes.
- Live word count marks over 300. Hour-long availability choices lie inside the configured interview window; adjacent selections merge for scheduling. Retain values, connect errors, show linked summary and focus it on failure.
- Recheck intake at submission time so a page left open past its deadline cannot submit. Successful local submission gets stable `HS-…` ID, pending status and empty internal note. Focus a success panel with its deep link and submit-another action. Add applicant receipt/executive new-application notices locally. If storage fails, retain the form for retry without creating the record or notifications; do not show a success receipt.

## Applicant tracking — `my-applications.html`

- Applicant only, filtered by active student ID before rendering. Heading/identity and submit action precede at-most-960px cards; empty state links to submission.
- Card shows position/department/ID/time/CV status; four-step submitted → CV → interview → result strip has checks and accessible completion text. Interview/result body is two columns. Padding `24px 32px`; phones `24px 16px`, one body column, two-by-two steps.
- Pending/rejected/shortlisted explanations must be accurate. Interview time/room/person appear only after schedule confirmation; final pass/fail only after publication. Different positions remain independent. Do not expose draft schedules, draft final decisions or internal notes.
- `#app-<id>` links land on/focus the card after rendering with visible target treatment and header-safe scroll offset.

## Interviewer assignments — `interviews.html`

- Interviewer only. Show title, assigned position scope and after confirmation date/assignment/completed-assessment counts. Distinguish waiting-for-confirmation and confirmed-with-no-assignment states.
- Render only rows matching the active interviewer ID. List max 1040px. Desktop card has 96px tinted time tile, flexible candidate/position/ID/room and right actions, with 24px gap/padding. Phones use one column, 16px padding, inline time tile and flexible width actions.
- Candidate dialog shows study facts, motivation and illustrative CV metadata, never internal review notes. Assess only at or after the scheduled interview end on Vietnam time, after confirmation. Existing assessments are viewable, immutable and cannot be resubmitted.
- Assessment contains integer 1–5 score radios, required strengths max 1000 characters, optional concerns max 1000, and one recommendation: Đề xuất đạt / Cần cân nhắc / Không đề xuất. Use legends, connected errors, useful first-error focus. Valid submission locally notifies executive, returns focus to view-assessment and reports persistence honestly. Recommendation does not replace the executive's final decision.

## Account pages — `login.html`, `profile.html`

- Login is a sample selector without passwords. Three labeled groups are executive/applicant/interviewer. Real buttons show avatar/initials, name/title and current state. Seven choices are Quang; applicants Trần Gia Huy, Nguyễn Hoàng Bảo Ngọc, Bùi Đăng Khoa; interviewers Linh, Nam, Trâm. Max width 1200px; three columns, two up to 1279px, one on phones. Choosing stores ID and navigates to role home.
- Profile identity card has 88px avatar, role eyebrow, 32px name, title/email/study facts; then summary stats and two-column quick links. Phones stack identity/links. Executive sees campaign intake, application/review counts, schedule/results states and four management destinations. Applicant sees their submission/CV/interview totals with tracking/submission links. Interviewer sees position scope, availability and their confirmed count with assignments link. Visitor gets a sign-in invitation.
- With no choice the default is executive. Sign-out stores explicit visitor and returns to discovery; switching does not clear recruitment data. If the selected account/visitor cannot be persisted, show the storage warning, retain the existing identity and do not navigate into a misleading session. Public/profile/login have no role requirement. Restricted routes render a single-heading notice with switch-account/role-home links instead of mounting the feature and hide management context.

## Public pages — `discover.html`, `recruitment.html`, `events.html`

- Open to all roles. Published campaign, intake, confirmation and results determine content; never show an unsaved working copy. Intake is draft without publication, upcoming before open, open until but excluding close, then closed. Vietnam time drives status; fixture dates must not imply a past campaign is currently open.
- **Discovery:** section order is tinted hero, open roles, four-step applicant journey, FAQ, closing CTA. Desktop hero is 1.2:1 copy/card columns, 48px padding, 40px gap, 20px corners. Right surface summary has intake/campaign/deadline/interview date/position count/total quota and live deadline progress. Up to 1099px stack with `40px 32px`; phones `32px 16px`, 24px gap, 12px corners.
- Whole-link role cards show department/name/three-line description/quota/detail affordance, four columns → two at 1279px → one on phones, deep-linking to position details. Journey is four columns → two at 1099px → one on phones, with actual current/done text/icons/semantics. Native-details FAQ covers multiple roles, CV/motivation, schedule, results and visibility. Closing CTA repeats hero action, navy/light-text in light mode and blue-tinted/light-text/bordered in dark.
- Hero/closing actions: executive → manage; interviewer → own interviews; open-intake applicant → submit with tracking secondary; visitor → roles/login. Applicants/visitors without published campaign go to timeline, not an empty roles anchor. Missing campaign summary says not published.
- **Campaign details:** club eyebrow, title/description, eligible apply action while open, date/interview/status/progress ribbon, non-open explanation, count/quota heading, pill jump links, full position cards, instructions panel. Cards have department/quota/job/requirements, two columns → one at 1099px, target/focus emphasis and safe anchor offset. Open applicant per-role link is `apply.html?position=<id>`; visitor goes to login; executive/interviewer do not get applicant submit buttons. Hide apply after close.
- **Timeline:** recruitment milestones, not general events. Five entries: open, close, confirm schedule, interview day, publish results. Derive dates/state from stores, never fabricate confirmation/results dates. Between confirmation and interview start, describe waiting for interview day rather than saying intake has not opened. Current/next summary is two cards above max-760px vertical timeline. Entries have 48px status circle/connector, surface body, title/date/explanation and role action for current stage. Success marks done, blue marks current. Phone summary stacks; timeline remains vertical/readable.
- Countdown progress is elapsed share of intake clamped 0–100 with written deadline and labeled native progress. Phase labels are computed at page mount. Generated snapshots omit time-relative countdown/current-phase text; they are not live clocks. Empty campaigns have useful explanation/links, not blank canvas.

## Shared data, services and persistence

Features export `mount(container, services)` and cleanup. App supplies `ui`, `session`, `notifications`, `campaignStore`, `applicationsStore`, `scheduleStore`, `assessmentsStore`, `resultsStore`, `getApplications`, `refreshNotifications`. Share data through stores, not another feature's DOM or duplicate dataset.

```js
Campaign = {
  id, name, club, description, instructions,
  open, close, // Vietnam local YYYY-MM-DDTHH:mm
  positions: [{ id, department, name, quota, description, requirements }]
}
Application = {
  id, studentId, name, email, initials, color,
  positionId, role, department, submitted, year, major,
  sop, cv, cvSize, availability: [{ from, to }], status, note
}
ScheduleConfig = {
  date, start, end, duration,
  interviewers: [{ id, positionIds, from, to }], roomIds
}
Assignment = { applicationId, start, interviewerId, roomId }
Assessment = {
  applicationId, interviewerId, score, strengths, concerns,
  recommendation, submittedAt
}
// Results decisions map application IDs to "pass" / "fail"; publishedAt freezes them.
```

- IDs are stable relation keys. Never persist row indexes, labels or translated display text as identity. Several applications can share one student; decisions are per application, scheduling overlap checks per student.
- `createCampaignStore(storage, { now, getApplications })` exposes `getDraft`, `getPublished`, `saveDraft`, `publish`, `getMeta`. Campaign/schedule envelopes use `schemaVersion: 1`. Copies protect snapshots from accidental mutation. Stores alone are not the full workflow rule engine: confirmation/publication callers must check all prerequisites too.
- Campaign distinguishes in-memory `savedAt` from last durable `persistedSavedAt`. Session working edits apply only to the same campaign/durable baseline, are not an explicit saved draft, and must not resurrect stale data or override confirmed publication.
- Storage can be absent, malformed, blocked or full. Retain a useful in-memory fallback without crashing, overwriting unreadable data on load, or claiming durable success for tab-only state. Campaign/schedule/application stores expose persistence metadata; honor it in notices and save messages. New application records and sample-account switches require successful persistence before presenting success/navigation. Notifications report write success but remain local. Explain inability to persist instead of promising survival across navigation.
- Calendar inputs/comparisons use Vietnam local strings; `localNow`/intake use `Asia/Ho_Chi_Minh`. Audit timestamps are ISO instants. User dates use Vietnamese formatting; UTC timestamps display in Vietnam time. Keep closing and assessment-end boundaries consistent.
- Other roles use the shared evaluated schedule snapshot. Row status derives from assignments/availability/conflicts/confirmation, never a stored decorative badge. Notes remain internal in rendering even though local storage itself is not secure.
- Notifications are user-scoped local records: new application → applicant/executive; assessment → executive; published results → matching applicants. Do not invent email/push or schedule-confirmation notices. CSV is quoted UTF-8 with BOM downloaded in-browser, not uploaded.

| Storage | Key | Meaning |
| --- | --- | --- |
| localStorage | `clubflow.pa2.campaign.v1` | Draft/publication, timestamps, schema |
| sessionStorage | `clubflow.pa2.campaign.working.v1` | Unsaved edits tied to durable baseline |
| localStorage | `clubflow.pa2.applications.v1` | Applications, CV decisions, internal notes |
| localStorage | `clubflow.pa2.schedule.v1` | Config, assignments, saved/confirmed times |
| localStorage | `clubflow.pa2.assessments.v1` | One immutable assessment per application |
| localStorage | `clubflow.pa2.results.v1` | Final decisions and publication time |
| localStorage | `clubflow.pa2.session.v1` | Sample user ID; `null` means visitor |
| localStorage | `clubflow.pa2.notifications.v1` | User notices/read state |
| localStorage | `clubflow.theme` | Light/dark preference |
| sessionStorage | `clubflow.entered` | One-session entrance state |

## Accessibility and interaction

- Each page/runtime access/success state has one `h1`. Use semantic headings, landmarks, real buttons/links, fieldsets/legends, table headers, native details/dialog. Skip link focuses `#main`. Keep Vietnamese language and useful titles.
- Shared focus is 3px semantic outline with 4px offset, adjusted inside controls where needed. Targets clear header/workflow. Do not suppress focus without equivalent treatment. Whole-row pointer interactions retain real keyboard controls.
- Targets should be at least 44 × 44px. Editable text stays readable, preferably at least 16px on phones. Every input has a visible label; groups have legends; help/errors use `aria-describedby`; invalid fields use `aria-invalid` and written errors. Status never relies only on color. Long Vietnamese text must wrap without losing accents or expanding the page.
- Use `aria-expanded` for menus, `aria-pressed` for filters/decisions/theme, `aria-current` for navigation/steps, `aria-sort` for sorted columns, labeled progress, polite status/toast announcements and alert/focus error summaries. Hide visual decoration from assistive technology.
- Native dialog max width 720px, 16px viewport gutters, max height `100dvh - 40px`, 16px corners, overlay shadow/dim backdrop; visible heading, named close, modal keyboard focus, Escape and focus restoration. Informational dialogs may close on genuine backdrop click. Form dialogs retain input and close with cancel/close/Escape. Phone dialog padding reduces and actions flex/wrap.
- Escape/cancel must not commit data. Rerenders preserve logical focus and do not jump to page top or replay entrance animations. Error links focus/scroll the field; never hide an invalid accordion field.
- Escape user strings before HTML interpolation, including filenames/labels/errors/account/application facts. Reuse shared icon/dialog/toast/CSV utilities. Avatar images may have empty alternatives when adjacent text names the person.
- Respect reduced motion and both themes. Do not claim contrast, screen-reader, keyboard, zoom or responsive compliance without checking the current relevant UI. No CSS `!important`.

## Implementation, verification and handoff

1. Read rules/affected code. Preserve source/generated separation: edit shared layout or relevant feature view, then regenerate. Do not hand-maintain divergent root HTML. Keep tokens/base/shell/common shared and feature rules scoped.
2. Run `npm run dev`, open `http://127.0.0.1:4173/`. No dependency install. Windows may use `npm.cmd` if PowerShell blocks `npm.ps1`; do not change execution policy. Files can show static HTML directly; interactive modules require HTTP.
3. After markup changes run `npm run generate`. Before handing off implementation changes run `npm test`, `npm run check`, `npm run build`; report actual outcomes/limitations. Build regenerates all pages and copies HTML/source/assets to `dist/`. Documentation-only edits do not require generation.
4. Tests are Node suites. Local check validates generated references, one `h1`, unique IDs, label targets, replacement characters, CSS braces and no `!important`. It does not establish browser rendering, accessibility or W3C validity.
5. Where available, gather actual browser evidence for affected desktop/tablet/phone routes, themes, direct/deep links, keyboard/menu/dialog focus, long content, draft/publication separation, storage failure, roles, conflicts/locks and results. Distinguish generated fixture, runtime and deliberately prepared test state. Do not silently alter dates/clock just to claim eligibility.
6. `npm run validate:w3c` separately uses a network HTML validator. Check reports/hashes before calling validation current. Old HTML reports do not cover new output, CSS, interaction, accessibility or responsive behavior. Record unavailable checks; never invent screenshots/manual acceptance.
7. Update `PROTOTYPE.md`, `AI-LOG.md`, `brief.md` and evidence notes as appropriate, preserving truthful scope/attribution/remaining work. Remove contradictory starter/review-gate claims when updating status. Do not infer owner approval or publication authority from local completion.

## Source map (secondary navigation)

| Concern | Implementation |
| --- | --- |
| Page inventory/static snapshots | `scripts/generate.mjs`; twelve root `.html` files |
| Shell markup/assets/page attributes | `src/templates/layout.js` |
| Services/mounting/role guard/header interaction | `src/app.js` |
| Icons/escaping/dates/CSV/dialog/toast | `src/shared/ui.js` |
| Accounts/session/menu/notifications | `src/shared/accounts.js`, `session.js`, `shell.js`, `notifications.js` |
| Tokens/controls/shell/shared utilities | `src/styles/tokens.css`, `base.css`, `shell.css`, `common.css` |
| Campaign (A) | `src/features/campaign/{seed,model,store,view,controller}.js`; `campaign.css` |
| Application review (B) | `src/features/applications/{seed,model,store,view,index}.js`; `applications.css` |
| Schedule (C)/evaluated snapshot | `src/features/schedule/{seed,model,store,view,index,snapshot}.js`; `schedule.css` |
| Results | `src/features/results/{store,view,index}.js`; `results.css` |
| Interviews/assessments | `src/features/interviews/{store,view,index}.js`; `interviews.css` |
| Applicant submission/tracking | `src/features/applicant/{model,view,index}.js`; `applicant.css` |
| Login/profile | `src/features/account/{view,index}.js`; `account.css` |
| Discovery/details/timeline | `src/features/public/{view,index}.js`; `public.css` |
| Feature CSS paths | All feature CSS above is under `src/styles/` |
| Fonts/assets | `assets/fonts/fonts.css`, local Inter WOFF2 files, `assets/images/`, `assets/favicon.svg` |
| Tests/evidence | `tests/`, `scripts/`, `checks/`, `screenshots/` |
