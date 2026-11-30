# Applications

Covers steps C5 (application submission), C6 (applicant application tracking), C7 (executive CV screening) and C11 (executive Pass/Fail recording and publishing).
Each application belongs to one student and one position inside `campaign-media-2026`. Applying to two positions creates two independent application records (`A01`, `A02`). Screening or outcome changes on one never affect the other.
Dates and times are local Vietnam time (`YYYY-MM-DDTHH:mm`).

## Fields and rules

- **Submission (`POST /api/applications`)**: Applicant role only (`403` for other roles). Accepts `multipart/form-data` with fields:
  - `positionId` (string, required): must belong to the published campaign.
  - `studentName` (string, required, 1–120 chars).
  - `studentId` (string, required, 1–40 chars).
  - `email` (string, required, valid email up to 254 chars).
  - `year` (string, required, 1–40 chars).
  - `major` (string, required, 1–120 chars).
  - `motivation` (string, required, 1–300 words).
  - `slotIds` (JSON array string or repeated fields, required, at least 1 valid slot ID from `campaign.slots`).
  - `cv` (PDF file upload, required, `.pdf` and `application/pdf`, max 5 MB / 5,242,880 bytes).
  - Returns `409` (`CAMPAIGN_CLOSED`) if no published campaign exists or current time is outside `[opensAt, closesAt]`.
  - Returns `409` (`DUPLICATE`) with `fields.positionId` if the signed-in applicant already submitted for that `positionId`.
  - Returns `400` (`VALIDATION`) with field-level messages for missing/invalid fields, >300 words, non-PDF or >5 MB CV.
- **Applicant reads (`GET /api/applications/mine`, `GET /api/applications/:id`)**:
  - Applicants see only their own applications (`403` when reading another applicant's application).
  - `internalNote` is omitted for Applicants.
  - `interview` is `null` until `confirmed` is `true`, after which confirmed slot/room details appear.
  - `outcome` (`"pass"` | `"fail"` | `null`) is hidden (`null`) from Applicants until `outcomePublished` is `true`.
- **Executive list & CSV (`GET /api/applications`, `GET /api/applications/export`)**:
  - Query params: `search` (matches name, studentId, id), `status` (`all` | `submitted` | `shortlisted` | `rejected`), `positionId` (`all` or position ID), `sort` (`newest` | `oldest` | `name`), `page` (int >= 1, default 1), `limit` (int 1–50, default 10).
  - `stats` counts `{ total, submitted, shortlisted, rejected, pass, fail, uniqueApplicants }` across all applications of the campaign.
- **CV download (`GET /api/applications/:id/cv`)**:
  - Allowed for Executive, the owning Applicant, or an Interviewer assigned to that application's `positionId`. Returns `application/pdf`.
- **Screening (`PATCH /api/applications/:id/screening`)**:
  - Executive only. Body: `{ status?: "submitted" | "shortlisted" | "rejected", internalNote?: string }`.
  - Changing `status` after `confirmed: true` returns `409` (`LOCKED`). `internalNote` max 2000 chars.
- **Outcome (`PATCH /api/applications/:id/outcome`, `POST /api/applications/outcomes/publish`)**:
  - Executive only. `outcome` must be `"pass"` or `"fail"` on a `shortlisted` application (`400` otherwise).
  - `POST /api/applications/outcomes/publish` accepts `{ applicationIds?: string[] }`, sets `outcomePublished: true`, and appends an in-app notification for each newly published application.

```http
GET /api/applications/mine
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applications":[{"id":"A01","campaignId":"campaign-media-2026","positionId":"position-content","positionName":"Sáng tạo nội dung","departmentName":"Ban Nội dung","applicantId":"u-studenta","studentName":"Student A","studentId":"24127001","email":"studenta@clubflow.test","year":"Năm 2","major":"Công nghệ thông tin","motivation":"…","cvFileName":"StudentA_Content_CV.pdf","slotIds":["slot-am1"],"status":"submitted","submittedAt":"…","interview":null,"outcome":null,"outcomePublished":false},{"id":"A02","campaignId":"campaign-media-2026","positionId":"position-comms","positionName":"Truyền thông","departmentName":"Ban Truyền thông","applicantId":"u-studenta","studentName":"Student A","studentId":"24127001","email":"studenta@clubflow.test","year":"Năm 2","major":"Công nghệ thông tin","motivation":"…","cvFileName":"StudentA_Comms_CV.pdf","slotIds":["slot-am2"],"status":"shortlisted","submittedAt":"…","interview":null,"outcome":null,"outcomePublished":false}],"confirmed":false}
```

```sh
curl -s -X POST \
  -H "Authorization: Bearer {{token:studentA}}" \
  -F "positionId=position-content" \
  -F "studentName=Student A" \
  -F "studentId=24127001" \
  -F "email=studenta@clubflow.test" \
  -F "year=Năm 2" \
  -F "major=Công nghệ thông tin" \
  -F "motivation=Mình muốn thử sức viết nội dung cho CLB." \
  -F 'slotIds=["slot-am1"]' \
  -F "cv=@{{file:cv.pdf:100KB}}" \
  /api/applications
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"DUPLICATE","message":"…","fields":{"positionId":"…"}}}
```

```sh
curl -s -X POST \
  -H "Authorization: Bearer {{token:studentA}}" \
  -F "positionId=position-content" \
  -F "studentName=Student A" \
  -F "studentId=24127001" \
  -F "email=studenta@clubflow.test" \
  -F "year=Năm 2" \
  -F "major=Công nghệ thông tin" \
  -F "motivation=Mình muốn thử sức viết nội dung cho CLB." \
  -F 'slotIds=["slot-am1"]' \
  -F "cv=@{{file:oversize.pdf:6MB}}" \
  /api/applications
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION","message":"…","fields":{"cv":"…"}}}
```

```http
POST /api/applications
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"positionId":"position-content"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"…","fields":{}}}
```

```http
GET /api/applications?status=submitted&sort=oldest&page=1&limit=5
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applications":[{"id":"A01","campaignId":"campaign-media-2026","positionId":"position-content","positionName":"Sáng tạo nội dung","departmentName":"Ban Nội dung","applicantId":"u-studenta","studentName":"Student A","studentId":"24127001","email":"studenta@clubflow.test","year":"Năm 2","major":"Công nghệ thông tin","motivation":"…","cvFileName":"StudentA_Content_CV.pdf","slotIds":["slot-am1"],"status":"submitted","internalNote":"…","submittedAt":"…","interview":null,"assessment":null,"outcome":null,"outcomePublished":false}, …],"total":…,"page":1,"limit":5,"totalPages":…,"stats":{"total":…,"submitted":…,"shortlisted":…,"rejected":…,"pass":…,"fail":…,"uniqueApplicants":…},"confirmed":false}
```

> `GET /api/applications/export` (Executive) returns `200 OK` with `Content-Type: text/csv; charset=utf-8` and `Content-Disposition: attachment; filename="clubflow-applications.csv"`. Calling as a non-Executive returns `403`:

```http
GET /api/applications/export
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"…","fields":{}}}
```

```http
GET /api/applications/A01
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A01","campaignId":"campaign-media-2026","positionId":"position-content","positionName":"Sáng tạo nội dung","departmentName":"Ban Nội dung","applicantId":"u-studenta","studentName":"Student A","studentId":"24127001","email":"studenta@clubflow.test","year":"Năm 2","major":"Công nghệ thông tin","motivation":"…","cvFileName":"StudentA_Content_CV.pdf","slotIds":["slot-am1"],"status":"submitted","submittedAt":"…","interview":null,"outcome":null,"outcomePublished":false}}
```

> `GET /api/applications/:id/cv` returns `200 OK` with `Content-Type: application/pdf` for Executive, the owning Applicant, or an Interviewer assigned to that position. An unassigned Interviewer receives `403`:

```http
GET /api/applications/A01/cv
Authorization: Bearer {{token:int-comms}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"…","fields":{}}}
```

```http
PATCH /api/applications/A01/screening
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status":"shortlisted","internalNote":"Văn phong rõ ràng, phù hợp ban nội dung."}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A01","campaignId":"campaign-media-2026","positionId":"position-content","positionName":"Sáng tạo nội dung","departmentName":"Ban Nội dung","applicantId":"u-studenta","studentName":"Student A","studentId":"24127001","email":"studenta@clubflow.test","year":"Năm 2","major":"Công nghệ thông tin","motivation":"…","cvFileName":"StudentA_Content_CV.pdf","slotIds":["slot-am1"],"status":"shortlisted","internalNote":"Văn phong rõ ràng, phù hợp ban nội dung.","submittedAt":"…","interview":null,"assessment":null,"outcome":null,"outcomePublished":false}}
```

```http
PATCH /api/applications/A01/outcome
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"outcome":"pass"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A01","campaignId":"campaign-media-2026","positionId":"position-content","positionName":"Sáng tạo nội dung","departmentName":"Ban Nội dung","applicantId":"u-studenta","studentName":"Student A","studentId":"24127001","email":"studenta@clubflow.test","year":"Năm 2","major":"Công nghệ thông tin","motivation":"…","cvFileName":"StudentA_Content_CV.pdf","slotIds":["slot-am1"],"status":"shortlisted","internalNote":"Văn phong rõ ràng, phù hợp ban nội dung.","submittedAt":"…","interview":null,"assessment":null,"outcome":"pass","outcomePublished":false}}
```

```http
POST /api/applications/outcomes/publish
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"applicationIds":["A01"]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"publishedCount":1,"applications":[{"id":"A01","campaignId":"campaign-media-2026","positionId":"position-content","positionName":"Sáng tạo nội dung","departmentName":"Ban Nội dung","applicantId":"u-studenta","studentName":"Student A","studentId":"24127001","email":"studenta@clubflow.test","year":"Năm 2","major":"Công nghệ thông tin","motivation":"…","cvFileName":"StudentA_Content_CV.pdf","slotIds":["slot-am1"],"status":"shortlisted","internalNote":"Văn phong rõ ràng, phù hợp ban nội dung.","submittedAt":"…","interview":null,"assessment":null,"outcome":"pass","outcomePublished":true}]}
```

## Changes

2026-11-28 — Initial contract for application submission, review, CV preview and Pass/Fail outcome publishing (C5–C7, C11).
