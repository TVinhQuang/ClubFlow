# Campaigns
No query parameters. For all paths with :id, use the active campaign ID or the alias current. This alias also works before publication. Unknown ID gives 404, protected routes require an Executive token (401/403). Writes after schedule confirmation give 409. Invalid JSON or fields give 400.
GET /api/campaigns/current returns the published campaign (null before the first publication), offered availability windows and the confirmation flag. It is public. Each slot has id, startsAt and endsAt. GET draft returns the editable campaign and confirmed. PUT draft saves without publishing. POST publish validates the submitted object atomically, and updates both snapshots on success. A failed publish preserves both. The request body for both writes is the campaign object below. The response includes the saved campaign and confirmed. Saving a draft prunes obsolete position IDs from interviewer assignments.
All keys in the example are required. An ID must be a stable identifier string (1–80 ASCII letters, digits, hyphens or underscores), unique among all department/position rows. New rows get new IDs. The campaign ID matches the path. name, club and row names are strings up to 120 characters. description, instructions and position descriptions/requirements are strings up to 2000. opensAt/closesAt are local date-time strings. departments/positions are arrays, quota is an integer 1–999 for publication. In a draft, text and dates can be empty, quota may be null, arrays can be empty. Publication requires nonblank fields, at least one department, at least one position per department, and closing later than opening. Provided dates and quota must be valid even on draft save.

Draft reads and both writes return `interviewStartsAt`, the first offered interview time (or `null` if none). Publication requires `closesAt` to precede that time. A violation returns a field error at `closesAt` and preserves both snapshots.

```http
GET /api/campaigns/current
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign":{"id":"campaign-media-2026","name":"Tuyển thành viên mùa Thu 2026","club":"CLB Truyền thông HCMUS","description":"Cùng kể những câu chuyện của sinh viên qua nội dung và truyền thông.","opensAt":"2026-11-20T08:00","closesAt":"2026-11-30T22:00","instructions":"Chọn vị trí phù hợp, chuẩn bị CV và đánh dấu khung giờ bạn có thể phỏng vấn.","departments":[{"id":"dept-content","name":"Ban Nội dung","positions":[{"id":"position-content","name":"Sáng tạo nội dung","quota":8,"description":"Viết và biên tập nội dung cho các kênh của CLB.","requirements":"Có khả năng viết tiếng Việt rõ ràng."}]},{"id":"dept-comms","name":"Ban Truyền thông","positions":[{"id":"position-comms","name":"Truyền thông","quota":6,"description":"Lên kế hoạch giới thiệu hoạt động của CLB.","requirements":"Biết phối hợp và làm việc theo nhóm."}]}]},"slots":[{"id":"slot-am1","startsAt":"2026-12-01T09:00","endsAt":"2026-12-01T10:00"},{"id":"slot-am2","startsAt":"2026-12-01T10:00","endsAt":"2026-12-01T11:00"}],"confirmed":false}
```

```http
GET /api/campaigns/campaign-media-2026/draft
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign":{"id":"campaign-media-2026","name":"Tuyển thành viên mùa Thu 2026","club":"CLB Truyền thông HCMUS","description":"Cùng kể những câu chuyện của sinh viên qua nội dung và truyền thông.","opensAt":"2026-11-20T08:00","closesAt":"2026-11-30T22:00","instructions":"Chọn vị trí phù hợp, chuẩn bị CV và đánh dấu khung giờ bạn có thể phỏng vấn.","departments":[{"id":"dept-content","name":"Ban Nội dung","positions":[{"id":"position-content","name":"Sáng tạo nội dung","quota":8,"description":"Viết và biên tập nội dung cho các kênh của CLB.","requirements":"Có khả năng viết tiếng Việt rõ ràng."}]},{"id":"dept-comms","name":"Ban Truyền thông","positions":[{"id":"position-comms","name":"Truyền thông","quota":6,"description":"Lên kế hoạch giới thiệu hoạt động của CLB.","requirements":"Biết phối hợp và làm việc theo nhóm."}]}]},"confirmed":false,"interviewStartsAt":"2026-12-01T09:00"}
```

```http
GET /api/campaigns/campaign-media-2026/draft
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{"error":{"code":"FORBIDDEN","message":"…","fields":{}}}
```

```http
PUT /api/campaigns/campaign-media-2026/draft
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"id":"campaign-media-2026","name":"Tuyển thành viên mùa Thu 2026","club":"CLB Truyền thông HCMUS","description":"Cùng kể những câu chuyện của sinh viên qua nội dung và truyền thông.","opensAt":"2026-11-20T08:00","closesAt":"2026-11-30T22:00","instructions":"Chọn vị trí phù hợp, chuẩn bị CV và đánh dấu khung giờ bạn có thể phỏng vấn.","departments":[{"id":"dept-content","name":"Ban Nội dung","positions":[{"id":"position-content","name":"Sáng tạo nội dung","quota":8,"description":"Viết và biên tập nội dung cho các kênh của CLB.","requirements":"Có khả năng viết tiếng Việt rõ ràng."}]},{"id":"dept-comms","name":"Ban Truyền thông","positions":[{"id":"position-comms","name":"Truyền thông","quota":6,"description":"Lên kế hoạch giới thiệu hoạt động của CLB.","requirements":"Biết phối hợp và làm việc theo nhóm."}]}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign":{"id":"campaign-media-2026","name":"Tuyển thành viên mùa Thu 2026","club":"CLB Truyền thông HCMUS","description":"Cùng kể những câu chuyện của sinh viên qua nội dung và truyền thông.","opensAt":"2026-11-20T08:00","closesAt":"2026-11-30T22:00","instructions":"Chọn vị trí phù hợp, chuẩn bị CV và đánh dấu khung giờ bạn có thể phỏng vấn.","departments":[{"id":"dept-content","name":"Ban Nội dung","positions":[{"id":"position-content","name":"Sáng tạo nội dung","quota":8,"description":"Viết và biên tập nội dung cho các kênh của CLB.","requirements":"Có khả năng viết tiếng Việt rõ ràng."}]},{"id":"dept-comms","name":"Ban Truyền thông","positions":[{"id":"position-comms","name":"Truyền thông","quota":6,"description":"Lên kế hoạch giới thiệu hoạt động của CLB.","requirements":"Biết phối hợp và làm việc theo nhóm."}]}]},"confirmed":false,"interviewStartsAt":"2026-12-01T09:00"}
```

```http
POST /api/campaigns/campaign-media-2026/publish
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"id":"campaign-media-2026","name":"","club":"CLB Truyền thông HCMUS","description":"Cùng kể những câu chuyện của sinh viên qua nội dung và truyền thông.","opensAt":"2026-11-20T08:00","closesAt":"2026-11-30T22:00","instructions":"Chọn vị trí phù hợp, chuẩn bị CV và đánh dấu khung giờ bạn có thể phỏng vấn.","departments":[{"id":"dept-content","name":"Ban Nội dung","positions":[{"id":"position-content","name":"Sáng tạo nội dung","quota":8,"description":"Viết và biên tập nội dung cho các kênh của CLB.","requirements":"Có khả năng viết tiếng Việt rõ ràng."}]},{"id":"dept-comms","name":"Ban Truyền thông","positions":[{"id":"position-comms","name":"Truyền thông","quota":6,"description":"Lên kế hoạch giới thiệu hoạt động của CLB.","requirements":"Biết phối hợp và làm việc theo nhóm."}]}]}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION","message":"…","fields":{"name":"…"}}}
```

```http
POST /api/campaigns/campaign-media-2026/publish
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"id":"campaign-media-2026","name":"Tuyển thành viên mùa Thu 2026","club":"CLB Truyền thông HCMUS","description":"Cùng kể những câu chuyện của sinh viên qua nội dung và truyền thông.","opensAt":"2026-11-20T08:00","closesAt":"2026-11-30T22:00","instructions":"Chọn vị trí phù hợp, chuẩn bị CV và đánh dấu khung giờ bạn có thể phỏng vấn.","departments":[{"id":"dept-content","name":"Ban Nội dung","positions":[{"id":"position-content","name":"Sáng tạo nội dung","quota":8,"description":"Viết và biên tập nội dung cho các kênh của CLB.","requirements":"Có khả năng viết tiếng Việt rõ ràng."}]},{"id":"dept-comms","name":"Ban Truyền thông","positions":[{"id":"position-comms","name":"Truyền thông","quota":6,"description":"Lên kế hoạch giới thiệu hoạt động của CLB.","requirements":"Biết phối hợp và làm việc theo nhóm."}]}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign":{"id":"campaign-media-2026","name":"Tuyển thành viên mùa Thu 2026","club":"CLB Truyền thông HCMUS","description":"Cùng kể những câu chuyện của sinh viên qua nội dung và truyền thông.","opensAt":"2026-11-20T08:00","closesAt":"2026-11-30T22:00","instructions":"Chọn vị trí phù hợp, chuẩn bị CV và đánh dấu khung giờ bạn có thể phỏng vấn.","departments":[{"id":"dept-content","name":"Ban Nội dung","positions":[{"id":"position-content","name":"Sáng tạo nội dung","quota":8,"description":"Viết và biên tập nội dung cho các kênh của CLB.","requirements":"Có khả năng viết tiếng Việt rõ ràng."}]},{"id":"dept-comms","name":"Ban Truyền thông","positions":[{"id":"position-comms","name":"Truyền thông","quota":6,"description":"Lên kế hoạch giới thiệu hoạt động của CLB.","requirements":"Biết phối hợp và làm việc theo nhóm."}]}]},"confirmed":false,"interviewStartsAt":"2026-12-01T09:00"}
```

## Changes

2026-11-30 — The publish example keeps the seeded deadline. The mock clock advances separately. Added the publish guard against an intake deadline at or after the first offered interview slot.

2026-11-30 — The successful publication example keeps the intake open for the C5 examples. A later example ends the intake before schedule confirmation.

2026-11-28 — Added the current alias so an Executive can open the editor before publication without a hard-coded id.
2026-11-28 — Initial contract for the shared PA3 foundation.
