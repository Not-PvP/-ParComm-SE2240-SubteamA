# Formative 1 – Traceability matrix (Group 1, Subteam A)

| REQ-ID | Requirement | Test case IDs |
|---|---|---|
| REQ-01 | Staff email/password sign-in | TC-01, TC-02 |
| REQ-02 | Invalid credentials rejected | TC-03, TC-04 |
| REQ-03 | Role redirect by email: guard to `/guard`, admin to `/admin/dashboard` | TC-01, TC-02 |
| REQ-04 | Gated pages redirect the wrong session to `/login-page` | TC-06, TC-07, TC-08, TC-09 |
| REQ-05 | Plate format `ABC-1234`, input auto-format, button disabled until complete | TC-16, TC-17, TC-18, TC-19, TC-20, TC-21 |
| REQ-06 | Valid plate creates a ticket and shows the QR result page | TC-22 |
| REQ-07 | Ticket expires 12 h after creation (scanner rejects at `expiresAt <= now`) | TC-22, TC-23, TC-24, TC-25, TC-26, TC-27 |
| REQ-08 | Guard dashboard shows live lot occupancy and status | TC-11, TC-12, TC-13, TC-14 |
| REQ-09 | Guard dashboard leads to the generator and scanner | TC-15 |
| REQ-10 | Valid account with no role is refused | TC-05, TC-06 |
| REQ-11 | Guard log out returns to login and re-blocks pages | TC-10 |

Every requirement is covered: 11 requirements, 27 test cases, no requirement without a test.

## Technique coverage

| Technique item | Test case IDs |
|---|---|
| DT 1: R1 / R2 / R3 / R4 | TC-03 / TC-02 / TC-01 / TC-05 |
| DT 2: R5 / R7 / R8 / R9 / R10 / R11 / R12 | TC-07 / TC-01 / TC-09 / TC-08 / TC-02 / TC-06 / TC-06 |
| DT 2: R6 (signed out opens `/admin/dashboard`) | Not run in Formative 1. Covered by draft TC-12 in `extra-test-cases.md`. |
| EP-01 to EP-18 | EP-01 TC-01; EP-02 TC-02; EP-03 TC-05; EP-04 TC-03; EP-05 TC-04; EP-06 TC-07, TC-10; EP-07 TC-08, TC-09; EP-08 to EP-10 TC-11; EP-11 TC-14; EP-12 TC-16, TC-22; EP-13 TC-17; EP-14 TC-19; EP-15 TC-21; EP-16 TC-23; EP-17 TC-24, TC-27; EP-18 TC-26 |
| BVA-01 | TC-17 (below), TC-16 (on), TC-18 (above) |
| BVA-02 | TC-19 (below), TC-16 (on), TC-20 (above) |
| BVA-03 | TC-11 (below and on) |
| BVA-04 | TC-12 (below), TC-11 (on) |
| BVA-05 | TC-13 |
| BVA-06 | TC-25 (on). Below and above need a fixed clock and are automated in Formative 2 (draft TC-44 and draft TC-45 in `extra-test-cases.md`). |
