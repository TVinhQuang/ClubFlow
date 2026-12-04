# Interview setup
Executive only. No query parameters. Required :id is the active campaign ID or current. GET returns settings, catalogs, the working draft's departments and the confirmed flag. PUT accepts the complete settings object and returns the updated GET shape. A slot is an availability window; C8 can select interviews within it using the chosen duration. Use the shared interviewer user ID for C10.
The three settings fields are required. duration is integer 15, 20 or 30. roomIds is a nonempty list of unique strings from rooms. assignments is an array of zero or more assigned interviewers (unique interviewerId from the catalog). Each assignment requires nonempty unique positionIds from draft departments and slotIds from the slots catalog. Omitting an interviewer removes that assignment. Dates in one campaign share the same timeline.
Errors: 400 malformed JSON, unknown/duplicate selections or invalid duration; 401 missing or invalid token; 403 wrong role; 404 unknown campaign; 409 write after confirmation.
```http
GET /api/campaigns/campaign-media-2026/interview-setup
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"rooms":[{"id":"room-i23","name":"Phòng I.23 · Nhà I"},{"id":"room-i24","name":"Phòng I.24 · Nhà I"}],"interviewers":[{"id":"iv-content","name":"Võ Khánh Linh"},{"id":"iv-comms","name":"Đặng Hoài Nam"}],"slots":[{"id":"slot-am1","startsAt":"2026-12-01T09:00","endsAt":"2026-12-01T10:00"},{"id":"slot-am2","startsAt":"2026-12-01T10:00","endsAt":"2026-12-01T11:00"}],"settings":{"duration":20,"roomIds":["room-i23","room-i24"],"assignments":[{"interviewerId":"iv-content","positionIds":["position-content"],"slotIds":["slot-am1","slot-am2"]},{"interviewerId":"iv-comms","positionIds":["position-comms"],"slotIds":["slot-am1","slot-am2"]}]},"departments":[{"id":"dept-content","name":"Ban Nội dung","positions":[{"id":"position-content","name":"Sáng tạo nội dung","quota":8,"description":"Viết và biên tập nội dung cho các kênh của CLB.","requirements":"Có khả năng viết tiếng Việt rõ ràng."}]},{"id":"dept-comms","name":"Ban Truyền thông","positions":[{"id":"position-comms","name":"Truyền thông","quota":6,"description":"Lên kế hoạch giới thiệu hoạt động của CLB.","requirements":"Biết phối hợp và làm việc theo nhóm."}]}],"confirmed":false}
```

```http
PUT /api/campaigns/campaign-media-2026/interview-setup
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"duration":20,"roomIds":["room-i23","room-i24"],"assignments":[{"interviewerId":"iv-content","positionIds":["position-content"],"slotIds":["slot-am1","slot-am2"]},{"interviewerId":"iv-comms","positionIds":["position-comms"],"slotIds":["slot-am1","slot-am2"]}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"rooms":[{"id":"room-i23","name":"Phòng I.23 · Nhà I"},{"id":"room-i24","name":"Phòng I.24 · Nhà I"}],"interviewers":[{"id":"iv-content","name":"Võ Khánh Linh"},{"id":"iv-comms","name":"Đặng Hoài Nam"}],"slots":[{"id":"slot-am1","startsAt":"2026-12-01T09:00","endsAt":"2026-12-01T10:00"},{"id":"slot-am2","startsAt":"2026-12-01T10:00","endsAt":"2026-12-01T11:00"}],"settings":{"duration":20,"roomIds":["room-i23","room-i24"],"assignments":[{"interviewerId":"iv-content","positionIds":["position-content"],"slotIds":["slot-am1","slot-am2"]},{"interviewerId":"iv-comms","positionIds":["position-comms"],"slotIds":["slot-am1","slot-am2"]}]},"departments":[{"id":"dept-content","name":"Ban Nội dung","positions":[{"id":"position-content","name":"Sáng tạo nội dung","quota":8,"description":"Viết và biên tập nội dung cho các kênh của CLB.","requirements":"Có khả năng viết tiếng Việt rõ ràng."}]},{"id":"dept-comms","name":"Ban Truyền thông","positions":[{"id":"position-comms","name":"Truyền thông","quota":6,"description":"Lên kế hoạch giới thiệu hoạt động của CLB.","requirements":"Biết phối hợp và làm việc theo nhóm."}]}],"confirmed":false}
```

## Changes

2026-11-30 — C8 may also set the campaign's duration when generating a draft. Changing the duration, rooms or assignments here after generation makes the draft stale until regenerated. See [06-schedule](06-schedule.md).

2026-11-28 — Added the current alias for the setup editor.
2026-11-28 — Initial contract for the shared PA3 foundation.
