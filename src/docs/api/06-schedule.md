# Interview schedule

Covers steps C8 (generate and adjust a draft schedule) and C9 (approve and confirm it). Executive only: every endpoint returns `401` without a valid token and `403` for the Applicant and Interviewer roles. No query parameters. For `:id`, use the active campaign ID or the alias `current`. Any other ID gives `404`. Dates and times are local Vietnam time. The schedule covers one interview date per campaign.

## Storage and computed fields

To replay this file from a fresh default seed, first run the examples in [04-applications](04-applications.md) against the same server. They finish screening and use the Executive account to advance the clock to `2026-11-30T22:01`, one minute after intake closes. Then run this file on that data. On Express the selected time survives a restart. [Demo clock](00-demo-clock.md)

- Only **placed rows** are stored, in `state.schedule.rows`, each as `{applicationId, startsAt, endsAt, roomId, interviewerId}`. `state.schedule` also keeps `settings` (`{date, windowStart, windowEnd, duration}` of the last generation, or `null`), `savedAt` and `confirmedAt`. The mock starts from `{settings: null, rows: [], savedAt: null, confirmedAt: null}`.
- Every answer lists **one row per Shortlisted application**, in ascending application ID. A Shortlisted application without a stored row is `unassigned`. `state`, `reason`, `conflicts` and `warnings` are **computed on every read** from the stored rows, the applications and the interview setup. They are never stored, so a later change to the applications or the setup shows up on the next read.
- A **successful confirmation** sets `confirmedAt` and `state.campaign.confirmed = true` in the same operation. From then on, writes to the campaign (C3), the interview setup (C4) and the schedule (generate, save, confirm) return `409` `LOCKED`, and the screening status of an application cannot change. A **refused confirmation changes nothing**.
- The schedule table is exported in the browser from the rows shown. There is no export endpoint.

## Row fields

| Field | Type | Meaning |
|---|---|---|
| `applicationId`, `applicantId`, `studentName`, `positionId`, `positionName` | string | From the application. Two applications of the same student share `applicantId`. |
| `slotIds` | string[] | Availability windows the applicant chose. |
| `startsAt`, `endsAt` | string `YYYY-MM-DDTHH:mm` or `null` | `endsAt` is `startsAt` plus the draft's `duration`. `null` when unassigned. |
| `roomId`, `roomName`, `interviewerId`, `interviewerName` | string or `null` | `null` when unassigned. |
| `state` | `"proposed"` \| `"unassigned"` \| `"conflict"` | `conflict` when `conflicts` is not empty. |
| `reason` | string or `null` | `null` for `proposed`. Otherwise one of the messages below. |
| `conflicts` | `{applicationId, kind}`[] | Every other placed row whose time overlaps this one and that shares the applicant (`kind: "applicant"`), the interviewer (`"interviewer"`) or the room (`"room"`). One entry per other row and kind, sorted by application ID, then in that order of kinds. Two interviews overlap when each one starts before the other ends; back-to-back interviews do not overlap. |
| `warnings` | `{kind, message}`[] | `applicant-availability` ("Ngoài khung giờ ứng viên đã chọn.") when the interview is not inside one of the applicant's windows. `interviewer-availability` ("Ngoài khung giờ rảnh của người phỏng vấn.") when it is not inside one of the interviewer's windows from C4. A warning requires correction before confirmation. Conflict labels are reserved for actual overlaps. |

`reason` messages:
- Conflict: one sentence per entry of `conflicts`, joined by a space: `Trùng ứng viên với A02.`, `Trùng người phỏng vấn với A04.`, `Trùng phòng với A03.`
- Unassigned, checked in this order:
  1. `Chưa có người phỏng vấn được phân công cho vị trí này.` when no assignment in C4 covers the position.
  2. `Chưa có lịch nháp. Hãy tạo lịch nháp.` when no draft has been generated (`settings` is `null`).
  3. `Không có khung giờ chung giữa ứng viên và người phỏng vấn trong khung giờ đã chọn.` when no start time of the draft fits inside one of the applicant's windows and one of an assigned interviewer's windows.
  4. `Còn khung giờ trống phù hợp; dùng + Gán giờ để xếp.` when at least one start time of the draft fits inside one of the applicant's windows and one of an assigned interviewer's windows, and at that time the interviewer, a C4 room and the applicant (any other application with the same `applicantId`) are all free, checked against the other stored rows. This happens, for example, after a saved draft leaves the application out.
  5. `Không còn người phỏng vấn hoặc phòng trống vào các khung giờ phù hợp.` when start times fit the windows (3 does not apply) but no free combination exists (4 does not apply).

## GET /api/campaigns/:id/schedule

Returns:
- `schedule`: `{settings, savedAt, confirmedAt, needsRegeneration}`. The flag marks an existing draft as stale when the C4 configuration changes. `defaults.duration` is the current campaign duration. The stale draft stays visible until regenerated.
- `defaults`: form values derived from C4. `date` is the date of the earliest slot. `windowStart` and `windowEnd` are the earliest start and latest end of the slots on that date. `duration` is the C4 duration.
- `rows`.
- `rooms`: the rooms chosen in C4, as `{id, name}`.
- `interviewers`: the assigned interviewers, as `{id, name, positionIds, slotIds}`.
- `slots`: the availability windows.
- `review`: the C9 screening and intake prerequisites. `awaitingReview` lists the IDs of applications still `submitted`. `closesAt` is the published closing time. `applicationsClosed` is `true` once the current Vietnam time is after `closesAt`.
- `confirmed`.

In empty mode every list is `[]`, so the screen counts Proposed, Unassigned and Conflict from `rows` and shows 0.

Errors: `401`, `403`, `404` unknown campaign.

```http
GET /api/campaigns/campaign-media-2026/schedule
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"settings":null,"savedAt":null,"confirmedAt":null,"needsRegeneration":false},"defaults":{"date":"2026-12-01","windowStart":"09:00","windowEnd":"11:00","duration":20},"rows":[{"applicationId":"A01","applicantId":"u-studenta","studentName":"Student A","positionId":"position-content","positionName":"Sáng tạo nội dung","slotIds":["slot-am1"],"startsAt":null,"endsAt":null,"roomId":null,"roomName":null,"interviewerId":null,"interviewerName":null,"state":"unassigned","reason":"Chưa có lịch nháp. Hãy tạo lịch nháp.","conflicts":[],"warnings":[]},{"applicationId":"A02","applicantId":"u-studenta","studentName":"Student A","positionId":"position-comms","positionName":"Truyền thông","slotIds":["slot-am2"],"startsAt":null,"endsAt":null,"roomId":null,"roomName":null,"interviewerId":null,"interviewerName":null,"state":"unassigned","reason":"Chưa có lịch nháp. Hãy tạo lịch nháp.","conflicts":[],"warnings":[]},{"applicationId":"A03","applicantId":"u-app-3","studentName":"Nguyễn Hoàng Bảo Ngọc","positionId":"position-content","positionName":"Sáng tạo nội dung","slotIds":["slot-am1","slot-am2"],"startsAt":null,"endsAt":null,"roomId":null,"roomName":null,"interviewerId":null,"interviewerName":null,"state":"unassigned","reason":"Chưa có lịch nháp. Hãy tạo lịch nháp.","conflicts":[],"warnings":[]},{"applicationId":"A04","applicantId":"u-app-4","studentName":"Phạm Quốc Bảo","positionId":"position-comms","positionName":"Truyền thông","slotIds":["slot-am1"],"startsAt":null,"endsAt":null,"roomId":null,"roomName":null,"interviewerId":null,"interviewerName":null,"state":"unassigned","reason":"Chưa có lịch nháp. Hãy tạo lịch nháp.","conflicts":[],"warnings":[]}],"rooms":[{"id":"room-i23","name":"Phòng I.23 · Nhà I"},{"id":"room-i24","name":"Phòng I.24 · Nhà I"}],"interviewers":[{"id":"iv-content","name":"Võ Khánh Linh","positionIds":["position-content"],"slotIds":["slot-am1","slot-am2"]},{"id":"iv-comms","name":"Đặng Hoài Nam","positionIds":["position-comms"],"slotIds":["slot-am1","slot-am2"]}],"slots":[{"id":"slot-am1","startsAt":"2026-12-01T09:00","endsAt":"2026-12-01T10:00"},{"id":"slot-am2","startsAt":"2026-12-01T10:00","endsAt":"2026-12-01T11:00"}],"review":{"awaitingReview":[],"closesAt":"2026-11-30T22:00","applicationsClosed":true},"confirmed":false}
```

```http
GET /api/campaigns/campaign-media-2026/schedule
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"…","fields":{}}}
```

## POST /api/campaigns/:id/schedule/generate

Builds a new draft and saves it, replacing every stored row. Returns the GET shape.

Body (JSON, all fields required):
- `date`: string `YYYY-MM-DD`. A date that has at least one availability window.
- `windowStart`, `windowEnd`: strings `HH:mm` (24-hour). `windowEnd` is after `windowStart`, and the window is at least `duration` minutes long.
- `duration`: integer `15`, `20` or `30`. Every interview of the draft lasts this long. The form pre-fills `defaults.duration` from C4.

First-fit generation:
1. Take the Shortlisted applications in ascending ID.
2. The candidate start times are `windowStart`, `windowStart + duration`, and so on, while the interview still ends by `windowEnd`.
3. For each application, try the start times in order. At each time, try the interviewers assigned to its position in C4 order, then the C4 rooms in order.
4. Take the first combination that meets all of these:
   - the interview fits inside one of the applicant's windows;
   - it fits inside one of that interviewer's windows;
   - the interviewer, the room and the applicant (any other application with the same `applicantId`) are free.
5. An application with no such combination stays `unassigned` with its reason. Generation never creates a Conflict.

Errors:
- `400` `VALIDATION`, with `fields.date`, `fields.windowStart`, `fields.windowEnd` and/or `fields.duration`.
- `400` `BAD_JSON`.
- `401`, `403`, `404` unknown campaign.
- `409` `NO_SHORTLISTED` when no application is Shortlisted.
- `409` `LOCKED` after confirmation.

```http
POST /api/campaigns/campaign-media-2026/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date":"2026-12-01","windowStart":"11:00","windowEnd":"09:00","duration":20}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION","message":"…","fields":{"windowEnd":"…"}}}
```

```http
POST /api/campaigns/campaign-media-2026/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date":"2026-12-01","windowStart":"09:00","windowEnd":"11:00","duration":20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"settings":{"date":"2026-12-01","windowStart":"09:00","windowEnd":"11:00","duration":20},"savedAt":"…","confirmedAt":null,"needsRegeneration":false},"defaults":{…},"rows":[{"applicationId":"A01","applicantId":"u-studenta","studentName":"Student A","positionId":"position-content","positionName":"Sáng tạo nội dung","slotIds":["slot-am1"],"startsAt":"2026-12-01T09:00","endsAt":"2026-12-01T09:20","roomId":"room-i23","roomName":"Phòng I.23 · Nhà I","interviewerId":"iv-content","interviewerName":"Võ Khánh Linh","state":"proposed","reason":null,"conflicts":[],"warnings":[]},{"applicationId":"A02","applicantId":"u-studenta","studentName":"Student A","positionId":"position-comms","positionName":"Truyền thông","slotIds":["slot-am2"],"startsAt":"2026-12-01T10:00","endsAt":"2026-12-01T10:20","roomId":"room-i23","roomName":"Phòng I.23 · Nhà I","interviewerId":"iv-comms","interviewerName":"Đặng Hoài Nam","state":"proposed","reason":null,"conflicts":[],"warnings":[]},{"applicationId":"A03","applicantId":"u-app-3","studentName":"Nguyễn Hoàng Bảo Ngọc","positionId":"position-content","positionName":"Sáng tạo nội dung","slotIds":["slot-am1","slot-am2"],"startsAt":"2026-12-01T09:20","endsAt":"2026-12-01T09:40","roomId":"room-i23","roomName":"Phòng I.23 · Nhà I","interviewerId":"iv-content","interviewerName":"Võ Khánh Linh","state":"proposed","reason":null,"conflicts":[],"warnings":[]},{"applicationId":"A04","applicantId":"u-app-4","studentName":"Phạm Quốc Bảo","positionId":"position-comms","positionName":"Truyền thông","slotIds":["slot-am1"],"startsAt":"2026-12-01T09:00","endsAt":"2026-12-01T09:20","roomId":"room-i24","roomName":"Phòng I.24 · Nhà I","interviewerId":"iv-comms","interviewerName":"Đặng Hoài Nam","state":"proposed","reason":null,"conflicts":[],"warnings":[]}],"rooms":[…],"interviewers":[…],"slots":[…],"review":{…},"confirmed":false}
```

## PUT /api/campaigns/:id/schedule

Save Changes. Edit, Resolve and + Assign Slot change a working copy in the browser, which rechecks it after each change with the same rules. This request replaces the stored rows with the complete list of placed rows. A Shortlisted application left out of the list becomes `unassigned`. `settings` stays as generated. `endsAt` is computed from `startsAt` and the draft's `duration`. Returns the GET shape.

An overlap is **accepted** and comes back as `conflict`, so that the Executive sees it. An interview outside an applicant's or interviewer's availability is accepted with a warning.

Body (JSON): `rows` is a required array, which may be empty. Each item has:
- `applicationId` (string, required): a Shortlisted application, at most once in the list.
- `startsAt` (string `YYYY-MM-DDTHH:mm`, required): on the draft's `date`, at `windowStart` plus a whole number of `duration` steps, with the interview ending by `windowEnd`.
- `roomId` (string, required): a room chosen in C4.
- `interviewerId` (string, required): an interviewer assigned in C4 to that application's position.

Errors:
- `400` `VALIDATION` with `fields.rows`, or with `fields["rows.<index>.applicationId"]`, `fields["rows.<index>.startsAt"]`, `fields["rows.<index>.roomId"]` and/or `fields["rows.<index>.interviewerId"]`.
- `400` `BAD_JSON`.
- `401`, `403`, `404` unknown campaign.
- `409` `NO_DRAFT` before the first generation.
- `409` `SCHEDULE_STALE` when the C4 configuration changed after generation.
- `409` `LOCKED` after confirmation.

Moving A01 to 10:00 in I.24 puts it at the same time as A02, the other application of Student A. Interviewer and room differ, yet both rows become `conflict`. A01 also gets a warning, because Student A chose only 09:00–10:00 for A01.

```http
PUT /api/campaigns/campaign-media-2026/schedule
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows":[{"applicationId":"A01","startsAt":"2026-12-01T10:00","roomId":"room-i24","interviewerId":"iv-content"},{"applicationId":"A02","startsAt":"2026-12-01T10:00","roomId":"room-i23","interviewerId":"iv-comms"},{"applicationId":"A03","startsAt":"2026-12-01T09:20","roomId":"room-i23","interviewerId":"iv-content"},{"applicationId":"A04","startsAt":"2026-12-01T09:00","roomId":"room-i24","interviewerId":"iv-comms"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"settings":{"date":"2026-12-01","windowStart":"09:00","windowEnd":"11:00","duration":20},"savedAt":"…","confirmedAt":null,"needsRegeneration":false},"defaults":{…},"rows":[{"applicationId":"A01","applicantId":"u-studenta","studentName":"Student A","positionId":"position-content","positionName":"Sáng tạo nội dung","slotIds":["slot-am1"],"startsAt":"2026-12-01T10:00","endsAt":"2026-12-01T10:20","roomId":"room-i24","roomName":"Phòng I.24 · Nhà I","interviewerId":"iv-content","interviewerName":"Võ Khánh Linh","state":"conflict","reason":"Trùng ứng viên với A02.","conflicts":[{"applicationId":"A02","kind":"applicant"}],"warnings":[{"kind":"applicant-availability","message":"Ngoài khung giờ ứng viên đã chọn."}]},{"applicationId":"A02","applicantId":"u-studenta","studentName":"Student A","positionId":"position-comms","positionName":"Truyền thông","slotIds":["slot-am2"],"startsAt":"2026-12-01T10:00","endsAt":"2026-12-01T10:20","roomId":"room-i23","roomName":"Phòng I.23 · Nhà I","interviewerId":"iv-comms","interviewerName":"Đặng Hoài Nam","state":"conflict","reason":"Trùng ứng viên với A01.","conflicts":[{"applicationId":"A01","kind":"applicant"}],"warnings":[]},{"applicationId":"A03","applicantId":"u-app-3","studentName":"Nguyễn Hoàng Bảo Ngọc","positionId":"position-content","positionName":"Sáng tạo nội dung","slotIds":["slot-am1","slot-am2"],"startsAt":"2026-12-01T09:20","endsAt":"2026-12-01T09:40","roomId":"room-i23","roomName":"Phòng I.23 · Nhà I","interviewerId":"iv-content","interviewerName":"Võ Khánh Linh","state":"proposed","reason":null,"conflicts":[],"warnings":[]},{"applicationId":"A04","applicantId":"u-app-4","studentName":"Phạm Quốc Bảo","positionId":"position-comms","positionName":"Truyền thông","slotIds":["slot-am1"],"startsAt":"2026-12-01T09:00","endsAt":"2026-12-01T09:20","roomId":"room-i24","roomName":"Phòng I.24 · Nhà I","interviewerId":"iv-comms","interviewerName":"Đặng Hoài Nam","state":"proposed","reason":null,"conflicts":[],"warnings":[]}],"rooms":[…],"interviewers":[…],"slots":[…],"review":{…},"confirmed":false}
```

## POST /api/campaigns/:id/schedule/confirm

Approve & Confirm Schedule. Body: an empty JSON object `{}`. It checks the stored draft, so the screen saves its changes first. To confirm, every Shortlisted application must be assigned inside both parties' availability without conflicts, the published application period must have ended, and every application must have a screening decision. On success it returns the GET shape with `confirmed: true`.

Errors:
- `400` `BAD_JSON`.
- `401`, `403`, `404` unknown campaign.
- `409` `SCHEDULE_NOT_READY`: `fields` has one key per application to fix (its ID), with the reason. Nothing changes.
- `409` `APPLICATIONS_OPEN` when the application period has yet to end or the campaign has not been published.
- `409` `SCHEDULE_STALE` when the C4 configuration changed after generation.
- `409` `REVIEW_INCOMPLETE` when the application period has ended and some applications still await review. The message includes their IDs.
- `409` `NO_SHORTLISTED`.
- `409` `LOCKED` when already confirmed.

```http
POST /api/campaigns/campaign-media-2026/schedule/confirm
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"SCHEDULE_NOT_READY","message":"…","fields":{"A01":"…","A02":"…"}}}
```

Moving A01 to 09:40 in I.23 removes the overlap. A03 ends at 09:40 in the same room with the same interviewer. 09:40–10:00 is inside Student A's window for A01. The successful confirm example uses the clock and screening decisions from `04-applications.md`.

```http
PUT /api/campaigns/campaign-media-2026/schedule
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows":[{"applicationId":"A01","startsAt":"2026-12-01T09:40","roomId":"room-i23","interviewerId":"iv-content"},{"applicationId":"A02","startsAt":"2026-12-01T10:00","roomId":"room-i23","interviewerId":"iv-comms"},{"applicationId":"A03","startsAt":"2026-12-01T09:20","roomId":"room-i23","interviewerId":"iv-content"},{"applicationId":"A04","startsAt":"2026-12-01T09:00","roomId":"room-i24","interviewerId":"iv-comms"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"settings":{"date":"2026-12-01","windowStart":"09:00","windowEnd":"11:00","duration":20},"savedAt":"…","confirmedAt":null,"needsRegeneration":false},"defaults":{…},"rows":[{"applicationId":"A01","applicantId":"u-studenta","studentName":"Student A","positionId":"position-content","positionName":"Sáng tạo nội dung","slotIds":["slot-am1"],"startsAt":"2026-12-01T09:40","endsAt":"2026-12-01T10:00","roomId":"room-i23","roomName":"Phòng I.23 · Nhà I","interviewerId":"iv-content","interviewerName":"Võ Khánh Linh","state":"proposed","reason":null,"conflicts":[],"warnings":[]},{"applicationId":"A02","applicantId":"u-studenta","studentName":"Student A","positionId":"position-comms","positionName":"Truyền thông","slotIds":["slot-am2"],"startsAt":"2026-12-01T10:00","endsAt":"2026-12-01T10:20","roomId":"room-i23","roomName":"Phòng I.23 · Nhà I","interviewerId":"iv-comms","interviewerName":"Đặng Hoài Nam","state":"proposed","reason":null,"conflicts":[],"warnings":[]},{"applicationId":"A03","applicantId":"u-app-3","studentName":"Nguyễn Hoàng Bảo Ngọc","positionId":"position-content","positionName":"Sáng tạo nội dung","slotIds":["slot-am1","slot-am2"],"startsAt":"2026-12-01T09:20","endsAt":"2026-12-01T09:40","roomId":"room-i23","roomName":"Phòng I.23 · Nhà I","interviewerId":"iv-content","interviewerName":"Võ Khánh Linh","state":"proposed","reason":null,"conflicts":[],"warnings":[]},{"applicationId":"A04","applicantId":"u-app-4","studentName":"Phạm Quốc Bảo","positionId":"position-comms","positionName":"Truyền thông","slotIds":["slot-am1"],"startsAt":"2026-12-01T09:00","endsAt":"2026-12-01T09:20","roomId":"room-i24","roomName":"Phòng I.24 · Nhà I","interviewerId":"iv-comms","interviewerName":"Đặng Hoài Nam","state":"proposed","reason":null,"conflicts":[],"warnings":[]}],"rooms":[…],"interviewers":[…],"slots":[…],"review":{…},"confirmed":false}
```

```http
POST /api/campaigns/campaign-media-2026/schedule/confirm
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"settings":{"date":"2026-12-01","windowStart":"09:00","windowEnd":"11:00","duration":20},"savedAt":"…","confirmedAt":"…","needsRegeneration":false},"defaults":{…},"rows":[{"applicationId":"A01","applicantId":"u-studenta","studentName":"Student A","positionId":"position-content","positionName":"Sáng tạo nội dung","slotIds":["slot-am1"],"startsAt":"2026-12-01T09:40","endsAt":"2026-12-01T10:00","roomId":"room-i23","roomName":"Phòng I.23 · Nhà I","interviewerId":"iv-content","interviewerName":"Võ Khánh Linh","state":"proposed","reason":null,"conflicts":[],"warnings":[]},{"applicationId":"A02","applicantId":"u-studenta","studentName":"Student A","positionId":"position-comms","positionName":"Truyền thông","slotIds":["slot-am2"],"startsAt":"2026-12-01T10:00","endsAt":"2026-12-01T10:20","roomId":"room-i23","roomName":"Phòng I.23 · Nhà I","interviewerId":"iv-comms","interviewerName":"Đặng Hoài Nam","state":"proposed","reason":null,"conflicts":[],"warnings":[]},{"applicationId":"A03","applicantId":"u-app-3","studentName":"Nguyễn Hoàng Bảo Ngọc","positionId":"position-content","positionName":"Sáng tạo nội dung","slotIds":["slot-am1","slot-am2"],"startsAt":"2026-12-01T09:20","endsAt":"2026-12-01T09:40","roomId":"room-i23","roomName":"Phòng I.23 · Nhà I","interviewerId":"iv-content","interviewerName":"Võ Khánh Linh","state":"proposed","reason":null,"conflicts":[],"warnings":[]},{"applicationId":"A04","applicantId":"u-app-4","studentName":"Phạm Quốc Bảo","positionId":"position-comms","positionName":"Truyền thông","slotIds":["slot-am1"],"startsAt":"2026-12-01T09:00","endsAt":"2026-12-01T09:20","roomId":"room-i24","roomName":"Phòng I.24 · Nhà I","interviewerId":"iv-comms","interviewerName":"Đặng Hoài Nam","state":"proposed","reason":null,"conflicts":[],"warnings":[]}],"rooms":[…],"interviewers":[…],"slots":[…],"review":{…},"confirmed":true}
```

After confirmation the schedule is read-only:

```http
PUT /api/campaigns/campaign-media-2026/schedule
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows":[{"applicationId":"A01","startsAt":"2026-12-01T09:40","roomId":"room-i23","interviewerId":"iv-content"},{"applicationId":"A02","startsAt":"2026-12-01T10:00","roomId":"room-i23","interviewerId":"iv-comms"},{"applicationId":"A03","startsAt":"2026-12-01T09:20","roomId":"room-i23","interviewerId":"iv-content"},{"applicationId":"A04","startsAt":"2026-12-01T09:00","roomId":"room-i24","interviewerId":"iv-comms"}]}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"LOCKED","message":"…","fields":{}}}
```

## Changes

2026-12-05 — Use the shared Executive clock for the intake-closed check on both backends. Advancing time satisfies only the time condition; screening and placement still have their own checks.

2026-11-30 — Generation writes the chosen duration to C4 and C8 together. Save and confirm refuse a draft built for an earlier C4 configuration with `409 SCHEDULE_STALE`. The examples advance the shared mock clock without changing the deadline.

2026-11-30 — Confirmation now also requires valid availability windows, a closed published campaign and a screening decision for every application, as specified in the project brief.

2026-11-30 — Initial contract for interview scheduling and confirmation (C8, C9).
