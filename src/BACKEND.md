# ClubFlow Express backend

## Seed and role checks

Quang approved A01–A08 from PA3, plus A09 for Student B (Content, rejected). The first successful new submission starts at A10. Student A owns A01 and A02. The initial screening note on A01 is exactly:

> A01 screening: verify the writing sample at interview.

For S4, sign in as `exec` and request `GET /api/applications/A01` to read that note. As `studentA` the same request succeeds and the key `internalNote` is absent. As `studentB`, `GET /api/applications/mine` returns A09 only and `GET /api/applications/A01` is forbidden. An interviewer only reads CVs belonging to their confirmed assignments. No applicant or interviewer response includes the screening note field or its value.

## Demo accounts

| Name in examples | Role | E-mail | Password |
| --- | --- | --- | --- |
| exec | executive | exec@clubflow.test | exec-demo |
| studentA | applicant | studenta@clubflow.test | studenta-demo |
| studentB | applicant | studentb@clubflow.test | studentb-demo |
| int-content | interviewer | int-content@clubflow.test | int-content-demo |
| int-comms | interviewer | int-comms@clubflow.test | int-comms-demo |
