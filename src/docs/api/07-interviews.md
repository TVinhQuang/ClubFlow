# Interviews and assessments

Covers step C10. Interviewer only: every endpoint returns `401` without a valid token and `403` for the Executive and Applicant roles. No query parameters. An Interviewer sees only **confirmed** interviews (after C9, `state.campaign.confirmed` is `true`) whose stored schedule row in `state.schedule.rows` has their own account ID as `interviewerId`. Answers never include the applicant's e-mail or the internal note. The CV of an interview is read through `GET /api/applications/:id/cv` ([04-applications](04-applications.md)).

Each application has at most one interview and one assessment. The assessment is stored on the application as `application.assessment`, so the Executive reads it through `GET /api/applications` (C11). Applicants never see it.

This file runs on its own from a fresh default seed. Its set-up examples below create the confirmed schedule through the API: the screening decisions and clock step of [04-applications](04-applications.md), then the draft of [06-schedule](06-schedule.md), saved and confirmed. After those two files they answer the same. This prepares A01 with a confirmed interview ending at 10:00 on 1 December. Keep that state for the early-assessment example below.

## Set-up from a fresh seed

The Executive shortlists A01, rejects A05, A07 and A08, advances the shared clock past the application deadline, generates the draft, saves it with A01 at 09:40 in I.23 and confirms it.

```http
PATCH /api/applications/A01/screening
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status":"shortlisted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A01","status":"shortlisted", …}}
```

```http
PATCH /api/applications/A05/screening
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status":"rejected"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A05","status":"rejected", …}}
```

```http
PATCH /api/applications/A07/screening
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status":"rejected"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A07","status":"rejected", …}}
```

```http
PATCH /api/applications/A08/screening
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status":"rejected"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A08","status":"rejected", …}}
```

```http
PATCH /api/demo/clock
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"now":"2026-11-30T22:01"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"now":"2026-11-30T22:01"}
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

{"schedule":{"settings":{"date":"2026-12-01","windowStart":"09:00","windowEnd":"11:00","duration":20},"savedAt":"…","confirmedAt":null,"needsRegeneration":false},"defaults":{…},"rows":[…],"rooms":[…],"interviewers":[…],"slots":[…],"review":{…},"confirmed":false}
```

```http
PUT /api/campaigns/campaign-media-2026/schedule
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows":[{"applicationId":"A01","startsAt":"2026-12-01T09:40","roomId":"room-i23","interviewerId":"iv-content"},{"applicationId":"A02","startsAt":"2026-12-01T10:00","roomId":"room-i23","interviewerId":"iv-comms"},{"applicationId":"A03","startsAt":"2026-12-01T09:20","roomId":"room-i23","interviewerId":"iv-content"},{"applicationId":"A04","startsAt":"2026-12-01T09:00","roomId":"room-i24","interviewerId":"iv-comms"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"settings":{"date":"2026-12-01","windowStart":"09:00","windowEnd":"11:00","duration":20},"savedAt":"…","confirmedAt":null,"needsRegeneration":false},"defaults":{…},"rows":[…],"rooms":[…],"interviewers":[…],"slots":[…],"review":{…},"confirmed":false}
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

## Fields

- **Interview (list item)**: `applicationId`, `studentName`, `positionId`, `positionName`, `departmentName`, `startsAt`, `endsAt`, `roomId`, `roomName`, `cvFileName` (strings) and `assessment` (object or `null`).
- **Interview (detail)**: the list fields plus `year`, `major` and `motivation` (strings) and `canAssess` (boolean). The flag is true when the interview has ended and no assessment exists.
- **Assessment**: `interviewerId`, `interviewerName`, `rating` (integer 1–5), `recommendation` (`"pass"` | `"fail"`), `summary` (string) and `submittedAt` (local date-time).

## GET /api/interviews

Returns `{interviews, confirmed}`, with the signed-in Interviewer's confirmed interviews sorted by `startsAt`, then application ID. Before confirmation, `interviews` is `[]` and `confirmed` is `false`. Errors: `401`, `403`.

```http
GET /api/interviews
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"interviews":[{"applicationId":"A03","studentName":"Nguyễn Hoàng Bảo Ngọc","positionId":"position-content","positionName":"Sáng tạo nội dung","departmentName":"Ban Nội dung","startsAt":"2026-12-01T09:20","endsAt":"2026-12-01T09:40","roomId":"room-i23","roomName":"Phòng I.23 · Nhà I","cvFileName":"NguyenHoangBaoNgoc_CV.pdf","assessment":null},{"applicationId":"A01","studentName":"Student A","positionId":"position-content","positionName":"Sáng tạo nội dung","departmentName":"Ban Nội dung","startsAt":"2026-12-01T09:40","endsAt":"2026-12-01T10:00","roomId":"room-i23","roomName":"Phòng I.23 · Nhà I","cvFileName":"StudentA_Content_CV.pdf","assessment":null}],"confirmed":true}
```

```http
GET /api/interviews
Authorization: Bearer {{token:int-comms}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"interviews":[{"applicationId":"A04","studentName":"Phạm Quốc Bảo","positionId":"position-comms","positionName":"Truyền thông","departmentName":"Ban Truyền thông","startsAt":"2026-12-01T09:00","endsAt":"2026-12-01T09:20","roomId":"room-i24","roomName":"Phòng I.24 · Nhà I","cvFileName":"PhamQuocBao_CV.pdf","assessment":null},{"applicationId":"A02","studentName":"Student A","positionId":"position-comms","positionName":"Truyền thông","departmentName":"Ban Truyền thông","startsAt":"2026-12-01T10:00","endsAt":"2026-12-01T10:20","roomId":"room-i23","roomName":"Phòng I.23 · Nhà I","cvFileName":"StudentA_Comms_CV.pdf","assessment":null}],"confirmed":true}
```

## GET /api/interviews/:applicationId

Returns `{interview}` (detail fields). Path parameter: `applicationId`, an application ID.

Errors:
- `401`, `403` (wrong role, or a confirmed interview assigned to another interviewer).
- `404`: unknown application, the schedule is not confirmed yet, or the application has no confirmed interview.

```http
GET /api/interviews/A01
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"interview":{"applicationId":"A01","studentName":"Student A","positionId":"position-content","positionName":"Sáng tạo nội dung","departmentName":"Ban Nội dung","startsAt":"2026-12-01T09:40","endsAt":"2026-12-01T10:00","roomId":"room-i23","roomName":"Phòng I.23 · Nhà I","cvFileName":"StudentA_Content_CV.pdf","assessment":null,"canAssess":false,"year":"Năm 2","major":"Công nghệ thông tin","motivation":"Mình thích viết lách và kể lại những hoạt động sinh viên theo góc nhìn gần gũi. Mong muốn được học hỏi quy trình sản xuất nội dung chuyên nghiệp cùng Ban Nội dung."}}
```

```http
GET /api/interviews/A02
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"…","fields":{}}}
```

```http
GET /api/interviews/A99
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error":{"code":"NOT_FOUND","message":"…","fields":{}}}
```

## POST /api/interviews/:applicationId/assessment

Submits the one assessment for an interview assigned to the signed-in Interviewer. It returns `201` with `{interview}`, where `assessment` is filled in. `interviewerId` and `interviewerName` come from the token, and `submittedAt` is the current Vietnam time. Submission is allowed from the interview end time onward.

Body (JSON, all fields required):
- `rating`: integer 1–5.
- `recommendation`: `"pass"` or `"fail"`.
- `summary`: string, 1–1000 characters after trimming. It is stored trimmed.

Checks, in this order:
1. `404` `NOT_FOUND`: unknown application; or (once confirmed) an application with no confirmed interview; or (before confirmation) the signed-in Interviewer is not the `interviewerId` of the application's saved draft row in `state.schedule.rows`, including when the application has no saved row. This answer does not reveal whether a schedule exists or is confirmed.
2. `409` `NOT_CONFIRMED`: the schedule is not confirmed yet. Only the Interviewer of the application's saved draft row reaches this check.
3. `403` `FORBIDDEN`: the confirmed interview is assigned to another interviewer.
4. `409` `ALREADY_ASSESSED`: the interview already has an assessment.
5. `409` `INTERVIEW_IN_PROGRESS`: the mock time is earlier than the interview end time.
6. `400` `VALIDATION`, with `fields.rating`, `fields.recommendation` and/or `fields.summary`; or `400` `BAD_JSON`.

Also `401`.

```http
POST /api/interviews/A01/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"rating":4,"recommendation":"pass","summary":"Trình bày mạch lạc."}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"INTERVIEW_IN_PROGRESS","message":"…","fields":{}}}
```

Advance the shared demo clock to the scheduled end of A01 before validating and submitting its assessment. Use the same Executive request on Express and the mock.

```http
PATCH /api/demo/clock
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"now":"2026-12-01T10:00"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"now":"2026-12-01T10:00"}
```

```http
POST /api/interviews/A01/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"rating":6,"recommendation":"maybe","summary":""}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION","message":"…","fields":{"rating":"…","recommendation":"…","summary":"…"}}}
```

```http
POST /api/interviews/A01/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"rating":4,"recommendation":"pass","summary":"Trình bày mạch lạc, bài viết mẫu có góc nhìn riêng."}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"interview":{"applicationId":"A01","studentName":"Student A","positionId":"position-content","positionName":"Sáng tạo nội dung","departmentName":"Ban Nội dung","startsAt":"2026-12-01T09:40","endsAt":"2026-12-01T10:00","roomId":"room-i23","roomName":"Phòng I.23 · Nhà I","cvFileName":"StudentA_Content_CV.pdf","assessment":{"interviewerId":"iv-content","interviewerName":"Võ Khánh Linh","rating":4,"recommendation":"pass","summary":"Trình bày mạch lạc, bài viết mẫu có góc nhìn riêng.","submittedAt":"…"},"canAssess":false,"year":"Năm 2","major":"Công nghệ thông tin","motivation":"Mình thích viết lách và kể lại những hoạt động sinh viên theo góc nhìn gần gũi. Mong muốn được học hỏi quy trình sản xuất nội dung chuyên nghiệp cùng Ban Nội dung."}}
```

```http
POST /api/interviews/A01/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"rating":5,"recommendation":"pass","summary":"Gửi lại lần hai."}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"ALREADY_ASSESSED","message":"…","fields":{}}}
```

## The applicant's view after confirmation

Once the schedule is confirmed, the applicant's application read ([04-applications](04-applications.md)) shows the confirmed interview. The assessment and the internal note stay hidden. A01's outcome remains private until the publication examples in 08-outcomes.md.

```http
GET /api/applications/A01
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A01","campaignId":"campaign-media-2026","positionId":"position-content","positionName":"Sáng tạo nội dung","departmentName":"Ban Nội dung","applicantId":"u-studenta","studentName":"Student A","studentId":"24127001","email":"studenta@clubflow.test","year":"Năm 2","major":"Công nghệ thông tin","motivation":"Mình thích viết lách và kể lại những hoạt động sinh viên theo góc nhìn gần gũi. Mong muốn được học hỏi quy trình sản xuất nội dung chuyên nghiệp cùng Ban Nội dung.","cvFileName":"StudentA_Content_CV.pdf","slotIds":["slot-am1"],"status":"shortlisted","submittedAt":"2026-11-22T09:15","interview":{"startsAt":"2026-12-01T09:40","endsAt":"2026-12-01T10:00","roomName":"Phòng I.23 · Nhà I","interviewerName":"Võ Khánh Linh"},"outcome":null,"outcomePublished":false}}
```

## Changes

2026-12-07 — Before confirmation, an assessment from an Interviewer who is not the one in the application's saved draft row now answers `404 NOT_FOUND` before the `NOT_CONFIRMED` check, so it reveals nothing about the schedule. Reason: PA4 rubric S4, "As int-comms: … submit A01's assessment" must get 403 or 404 every time, and nothing changes. Before this change, int-comms got `409 NOT_CONFIRMED` for A01. The assigned Interviewer still gets `409 NOT_CONFIRMED`. Decided by Cường (owner of C10).

2026-12-07 — The file now creates its own state through the API from a fresh default seed: screening, the 22:01 clock step, generation, the valid save, the successful confirmation and the `409 LOCKED` save. The last two moved here from 06-schedule.md. Agreed by Cường (owner); Quang and Thành informed.

2026-12-05 — The 10:00 clock example also applies on Express. Interviewers read assessment eligibility at the Executive-selected time, including after an Express restart.

2026-12-05 — A09 starts rejected and never enters the draft schedule from the seed. The Executive's screening note on A01 must be absent, including the internalNote field itself, from every interviewer response before and after confirmation and assessment.

2026-11-30 — Assessment requires the interview to have ended. Detail exposes canAssess and the examples verify refusal before the scheduled end.

2026-11-30 — The example reads the confirmed interview before C11 publishes A01. Assessment submission rechecks the existing assessment after reading the request body.

2026-11-30 — Initial contract for interviewer schedules and assessments (C10).
