# Recruitment outcomes

The Executive records results per shortlisted application after the assigned Interviewer has submitted an assessment. The Applicant sees the outcome after publication. The examples run after `07-interviews.md`, which submits the assessment for A01.

## PATCH /api/applications/:id/outcome

Executive only. The path identifies an application. Accepts a JSON body containing `outcome`, required and one of `"pass"` or `"fail"`. No query parameters. Returns `{application}` including the updated outcome.

- `400 VALIDATION` for an invalid outcome or an application that did not pass screening. `fields.outcome` contains the issue.
- `400 BAD_JSON` for an invalid body, `401` for missing or invalid credentials, `403` for the wrong role, and `404` for an unknown application.
- `409 ASSESSMENT_REQUIRED` before the assessment and `409 OUTCOME_PUBLISHED` after publication.

## POST /api/applications/outcomes/publish

Executive only. Accepts a JSON object with optional `applicationIds`, an array of application ID strings (`400 VALIDATION` with `fields.applicationIds` otherwise). Omitting it publishes all saved, unpublished outcomes with assessments. The answer is `{publishedCount, applications}`. Each newly published application creates one in-app notification. Repeating the request leaves published records and their notifications as they were. Returns `400 BAD_JSON` for a malformed JSON object, `401` for missing or invalid credentials, and `403` for the wrong role.

```http
PATCH /api/applications/A01/outcome
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"outcome":"pass"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A01","assessment":{…},"outcome":"pass","outcomePublished":false, …}}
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

{"publishedCount":1,"applications":[{"id":"A01","outcome":"pass","outcomePublished":true, …}]}
```

```http
GET /api/applications/A01
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A01","outcome":"pass","outcomePublished":true, …}}
```

```http
GET /api/applications/A02
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A02","outcome":null,"outcomePublished":false, …}}
```

```http
PATCH /api/applications/A01/outcome
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"outcome":"fail"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"OUTCOME_PUBLISHED","message":"…","fields":{}}}
```

## Changes

2026-12-06 — Thành (owner of C11): a non-array `applicationIds` returns 400 with that field. The examples still follow 07-interviews.md on the same server, like 07 follows 06.

2026-11-30 — Moved the runnable outcomes examples after schedule confirmation and assessment. Require an assessment before recording the outcome and keep published outcomes read-only.
