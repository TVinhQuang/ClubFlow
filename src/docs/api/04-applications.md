# Applications

Covers steps C5 (application submission), C6 (applicant application tracking), C7 (executive CV screening).
Each application belongs to one student and one position inside `campaign-media-2026`. Applying to two positions creates two independent application records (`A01`, `A02`). Screening or outcome changes on one never affect the other.
Dates and times are local Vietnam time (`YYYY-MM-DDTHH:mm`).

Quang's PA4 seed keeps A01–A08. Student B owns A09 for Content, already rejected. There are 9 applications from 8 applicants: 4 submitted, 3 shortlisted, 2 rejected, 0 pass and 0 fail. The first new submission receives A10 automatically; reseeding restores these counts and the allocator.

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
  - `cv` (PDF file upload, required, max 5 MB / 5,242,880 bytes). The server decides by content: the file must start with `%PDF-`. Its name and declared type are not trusted. It is stored under a name the server makes up inside `UPLOAD_DIR`, and only the base name of the upload is kept as `cvFileName` for display.
  - Returns `409` (`CAMPAIGN_CLOSED`) if no published campaign exists or current time is outside `[opensAt, closesAt]`.
  - Returns `409` (`DUPLICATE`) with `fields.positionId` naming the existing application (for Student A and Content, `A01`) if the signed-in applicant already submitted for that `positionId`.
  - Returns `400` (`VALIDATION`) with field-level messages for missing/invalid fields, >300 words, non-PDF or >5 MB CV.
- **Applicant reads (`GET /api/applications/mine`, `GET /api/applications/:id`)**:
  - Applicants see only their own applications (`403` when reading another applicant's application).
  - Only Executive responses can include `internalNote`. Applicant and Interviewer responses omit both the key and its contents at every depth, even when a note is empty.
  - `interview` is `null` until `confirmed` is `true`, after which confirmed slot/room details appear.
  - `outcome` (`"pass"` | `"fail"` | `null`) is hidden (`null`) from Applicants until `outcomePublished` is `true`.
- **Executive list & CSV (`GET /api/applications`, `GET /api/applications/export`)**:
  - Query params: `search` (matches name, studentId, id), `status` (`all` | `submitted` | `shortlisted` | `rejected`), `positionId` (`all` or position ID), `sort` (`newest` | `oldest` | `name`), `page` (int >= 1, default 1), `limit` (int 1–50, default 10).
  - The CSV uses the same search, status, position and sort, with the same checks: an unsupported value returns `400` (`VALIDATION`) with that field. It exports all matching rows across pages in the list's order. With no match it holds only the header row. Cells that start with `=`, `+`, `-` or `@` are prefixed with `'` so a spreadsheet does not run them.
  - `stats` counts `{ total, submitted, shortlisted, rejected, pass, fail, uniqueApplicants }` across all applications of the campaign. In the mock's empty mode, the list and CSV have no records and all counts are zero.
- **CV download (`GET /api/applications/:id/cv`)**:
  - Allowed for Executive, the owning Applicant, or the Interviewer assigned to that application's confirmed interview. Returns `application/pdf` with `X-Content-Type-Options: nosniff`, never HTML.
  - The inline disposition includes the UTF-8 filename and an ASCII fallback based on the application ID.
- **Screening (`PATCH /api/applications/:id/screening`)**:
  - Executive only. Body: `{ status?: "submitted" | "shortlisted" | "rejected", internalNote?: string }`.
  - Updating the screening status or internal note after `confirmed: true` returns `409` (`LOCKED`). `internalNote` max 2000 chars.
Outcomes are defined in [08-outcomes](08-outcomes.md).

```http
GET /api/applications/mine
Authorization: Bearer {{token:studentB}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applications":[{"id":"A09","applicantId":"u-studentb","positionId":"position-content","status":"rejected", …}],"confirmed":false}
```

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

{"applications":[{"id":"A01","campaignId":"campaign-media-2026","positionId":"position-content","positionName":"Sáng tạo nội dung","departmentName":"Ban Nội dung","applicantId":"u-studenta","studentName":"Student A","studentId":"24127001","email":"studenta@clubflow.test","year":"Năm 2","major":"Công nghệ thông tin","motivation":"…","cvFileName":"StudentA_Content_CV.pdf","slotIds":["slot-am1"],"status":"submitted","internalNote":"A01 screening: verify the writing sample at interview.","submittedAt":"…","interview":null,"assessment":null,"outcome":null,"outcomePublished":false}, …],"total":4,"page":1,"limit":5,"totalPages":1,"stats":{"total":9,"submitted":4,"shortlisted":3,"rejected":2,"pass":0,"fail":0,"uniqueApplicants":8},"confirmed":false}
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

## Download examples

Run `node --test --test-name-pattern=04-applications server/test/application-contract.test.mjs` from `src/` with a disposable PostgreSQL `DATABASE_URL`. This starts a fresh Express instance, runs the examples in order and checks both file downloads byte for byte. The course checker treats a body in an HTTP answer block as JSON. Its `--strict-values` option reports a mismatch for each nonempty download even when the documented headers and bytes match.

```http
GET /api/applications/export?search=A01&sort=oldest
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: text/csv; charset=utf-8
Content-Disposition: attachment; filename="clubflow-applications.csv"
```

The body is UTF-8 with a leading `\uFEFF`, a single CRLF between the two rows and no trailing newline. At this point A01 has passed screening.

```csv
"Mã hồ sơ","Họ và tên","MSSV","Email","Ngành học","Vị trí","Ban","Trạng thái CV","Kết quả","Ngày nộp"
"A01","Student A","24127001","studenta@clubflow.test","Công nghệ thông tin","Sáng tạo nội dung","Ban Nội dung","Qua vòng CV","Chưa có","2026-11-22T09:15"
```

```http
GET /api/applications/A01/cv
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/pdf
Content-Disposition: inline; filename="A01.pdf"; filename*=UTF-8''StudentA_Content_CV.pdf
X-Content-Type-Options: nosniff
```

The response body is byte-for-byte identical to [the seeded PDF](../../mock/data/sample-cv.pdf), 1,637 bytes beginning with `%PDF-`.

## Submit and screen a second position

Student B can apply for a different position. This example runs while intake is open. Review the resulting application before continuing to the scheduling walkthrough.

```sh
curl -s -X POST \
  -H "Authorization: Bearer {{token:studentB}}" \
  -F "positionId=position-comms" -F "studentName=Student B" -F "studentId=24127002" \
  -F "email=studentb@clubflow.test" -F "year=Year 2" -F "major=Computing" \
  -F "motivation=I would like to help the club." -F "slotIds=slot-am1" \
  -F "cv=@{{file:student-b.pdf:1KB}}" /api/applications
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"application":{"id":"A10","applicantId":"u-studentb","positionId":"position-comms","status":"submitted", …}}
```

```http
PATCH /api/applications/A10/screening
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"status":"rejected"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A10","status":"rejected", …}}
```

After screening, the Executive advances the shared demo clock beyond the published application deadline before confirming the interview schedule. Use the same PATCH on Express and the mock.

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

## Changes

2026-12-26 — Added the exact CSV rows, a reference to the PDF bytes and a fresh-database replay command. The two GET requests still exercise real downloads.

2026-12-06 — Thành (owner of C5–C7): the server checks the CV by its first bytes, not its name or declared type, and serves it with `nosniff`. The CSV export checks its query like the list, keeps the list order across pages, holds only the header row when nothing matches and neutralizes formula cells. The duplicate answer names the existing application.

2026-12-05 — The 22:01 clock step applies on Express. Run this file from the default seed so that its application-submission examples start during intake.

2026-12-05 — Quang approved rejected A09 for Student B and a private note on A01. The examples start from the seed, create A10 through the API and review it so subsequent scheduling examples keep the original shortlist.

2026-11-30 — Added successful CSV and PDF examples while retaining their 403 cases. The demo advances the clock after screening and preserves the C3 dates.

2026-11-30 — Aligned both listing and CSV with the documented search and sorting. The empty-mode counts and CSV now reflect the empty application data.

2026-11-30 — Encoded PDF filenames in the response header so an uploaded name with accents can be opened.

2026-11-30 — Limited Interviewer CV access to their assigned, confirmed interviews and replaced the placeholder bytes with a readable PDF. Screening becomes read-only after confirmation. Outcome examples moved to 08-outcomes.md.

2026-11-28 — Initial contract for application submission, review, CV preview and Pass/Fail outcome publishing (C5–C7, C11).
