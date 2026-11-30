# PA3 self-assessment

Submitted by Nguyễn Thái Cường (24127336), Trần Vinh Quang (24127523) and Lê Tấn Thành (24127540).

| Criterion | Max | Claimed | Evidence |
| --- | ---: | ---: | --- |
| 1. Main flow | 25 | 25 | The Edge walkthrough in checks/browser-foundation.mjs covers C1–C11 with the demo accounts. It submits a CV, opens the existing A01 application from a duplicate position, keeps the review filter after closing the drawer, downloads both CSV files, resolves the A01/A02 overlap, verifies the confirmed schedule stays locked after reload, submits both assessments, and checks different results and two notifications. The API tests cover closed intake and CV assignment. |
| 2. Routing, sign-in and shared state | 10 | 10 | checks/browser-foundation.mjs passed four demo sign-ins, direct role routes, the original position query across reload, wrong-role redirects, return after sign-in and explicit sign-out from an interview detail. Confirmation, assessments and results remain keyed by application ID. |
| 3. API states | 10 | 10 | checks/browser-foundation.mjs tests all 16 data routes with slow, empty and error responses, then retries on the normal mock while checking the document has not reloaded. A three-character review search sends one application request and zero campaign requests. checks/applications.test.mjs verifies the empty list, zero counts and empty CSV export with a filter. |
| 4. Forms | 10 | 10 | The browser suite checks per-field 400 responses for sign-in, a quota on the second position, interview setup, application submission, screening notes, draft generation, an edited slot and assessment. It checks the outcome field on its own row. Valid input stays in the form after rejection. The application form rejects an invalid type, more than 5 MB or more than 300 words, and a double click sends one POST. The Node tests independently exercise the mock's validation. |
| 5. Contract and mock | 15 | 15 | The lecturer's checker passed all 48 examples with strict values on 25 documented endpoints using a fresh mock. docs/api/README.md lists the endpoint roles and common errors. Resource change logs cover the integration changes. |
| 6. Responsive, semantic and valid | 5 | 5 | The browser checks the data routes, review drawer, slot editor and form states at 360, 768 and 1280 px for document overflow, a main landmark, one h1, heading order, and visible form labels. It measures standalone controls at 360 px and tests focus restoration after Escape in the review drawer and slot editor. Nu passed 19 rendered route and interaction states. |
| 7. Brief and rules | 10 | 8 | brief.md records Quang's requests and Cường's detailed prompts. AGENTS.md gives the stack, contract-first sequence, API states and file rules. The earliest requests are represented by translated summaries. |
| 8. AI log | 10 | 9 | The PA#3 entries in AI-LOG.md record the tool, requests and checks that found incorrect sign-in redirects, transport framing, schedule confirmation and CV access. The PA#2 entries are retained above them. |
| 9. Commit history | 5 | 5 | Quang's contract, mock and React commits are 0d61e35, 834394f and 3a5288b. Thành's are 42c6878, c269c36 and ba64f1e. Cường's are e7d832c, 15a4fac and b541273. Merge commits a3dc88a and 25f841d preserve their authors. |
| **Total** | **100** | **97** | |

## What we did not manage at this milestone

The mock serves a sample PDF for the interview. The browser checks the response and the fixture was parsed separately. The test does not inspect rendering in the embedded PDF viewer. Some early prompts survive as translated summaries, so criteria 7 and 8 retain deductions.
