# Applications

Covers steps C5 (application submission), C6 (applicant application tracking), C7 (executive CV screening).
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
  - The CSV uses the same search, status, position and sort. It exports all matching rows across pages.
  - `stats` counts `{ total, submitted, shortlisted, rejected, pass, fail, uniqueApplicants }` across all applications of the campaign. In the mock's empty mode, the list and CSV have no records and all counts are zero.
- **CV download (`GET /api/applications/:id/cv`)**:
  - Allowed for Executive, the owning Applicant, or the Interviewer assigned to that application's confirmed interview. Returns `application/pdf`.
  - The inline disposition includes the UTF-8 filename and an ASCII fallback based on the application ID.
- **Screening (`PATCH /api/applications/:id/screening`)**:
  - Executive only. Body: `{ status?: "submitted" | "shortlisted" | "rejected", internalNote?: string }`.
  - Updating the screening status or internal note after `confirmed: true` returns `409` (`LOCKED`). `internalNote` max 2000 chars.
Outcomes are defined in [08-outcomes](08-outcomes.md).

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

> `GET /api/applications/:id/cv` returns `200 OK` with `Content-Type: application/pdf` for Executive, the owning Applicant, or the Interviewer assigned to that specific confirmed interview. An Interviewer without that assignment receives `403`, including before schedule confirmation. The mock returns a readable sample CV.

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

The remaining demo applications need a screening decision before confirmation. A01 is already shortlisted by the earlier example. Mark A05, A07 and A08 as rejected for the complete walkthrough.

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
+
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
+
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
+
The final publication below closes the demo intake before the schedule examples.

```http
POST /api/campaigns/campaign-media-2026/publish
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"id":"campaign-media-2026","name":"Tuyển thành viên mùa Thu 2026","club":"CLB Truyền thông HCMUS","description":"Cùng kể những câu chuyện của sinh viên qua nội dung và truyền thông.","opensAt":"2026-11-20T08:00","closesAt":"2026-11-28T22:00","instructions":"Chọn vị trí phù hợp, chuẩn bị CV và đánh dấu khung giờ bạn có thể phỏng vấn.","departments":[{"id":"dept-content","name":"Ban Nội dung","positions":[{"id":"position-content","name":"Sáng tạo nội dung","quota":8,"description":"Viết và biên tập nội dung cho các kênh của CLB.","requirements":"Có khả năng viết tiếng Việt rõ ràng."}]},{"id":"dept-comms","name":"Ban Truyền thông","positions":[{"id":"position-comms","name":"Truyền thông","quota":6,"description":"Lên kế hoạch giới thiệu hoạt động của CLB.","requirements":"Biết phối hợp và làm việc theo nhóm."}]}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign":{"id":"campaign-media-2026","name":"Tuyển thành viên mùa Thu 2026","club":"CLB Truyền thông HCMUS","description":"Cùng kể những câu chuyện của sinh viên qua nội dung và truyền thông.","opensAt":"2026-11-20T08:00","closesAt":"2026-11-28T22:00","instructions":"Chọn vị trí phù hợp, chuẩn bị CV và đánh dấu khung giờ bạn có thể phỏng vấn.","departments":[{"id":"dept-content","name":"Ban Nội dung","positions":[{"id":"position-content","name":"Sáng tạo nội dung","quota":8,"description":"Viết và biên tập nội dung cho các kênh của CLB.","requirements":"Có khả năng viết tiếng Việt rõ ràng."}]},{"id":"dept-comms","name":"Ban Truyền thông","positions":[{"id":"position-comms","name":"Truyền thông","quota":6,"description":"Lên kế hoạch giới thiệu hoạt động của CLB.","requirements":"Biết phối hợp và làm việc theo nhóm."}]}]},"confirmed":false}
```

## Changes

2026-11-30 — Aligned both listing and CSV with the documented search and sorting. The empty-mode counts and CSV now reflect the empty application data.

2026-11-30 — Encoded PDF filenames in the response header so an uploaded name with accents can be opened.

2026-11-30 — Limited Interviewer CV access to their assigned, confirmed interviews and replaced the placeholder bytes with a readable PDF. Screening becomes read-only after confirmation. Outcome examples moved to 08-outcomes.md.

2026-11-28 — Initial contract for application submission, review, CV preview and Pass/Fail outcome publishing (C5–C7, C11).
