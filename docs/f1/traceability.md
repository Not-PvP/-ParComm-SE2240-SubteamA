# Formative 1 – Traceability matrix (Group 1, Subteam A)

| REQ-ID | Requirement | Test case IDs |
|---|---|---|
| REQ-01 | Staff email/password sign-in | TC-01, TC-02 |
| REQ-02 | Invalid credentials rejected | TC-04, TC-05, TC-06, TC-07 |
| REQ-03 | Role redirect by email: guard to `/guard`, admin to `/admin/dashboard` | TC-01, TC-02, TC-03 |
| REQ-04 | Gated pages redirect the wrong session to `/login-page` | TC-09, TC-10, TC-11, TC-12, TC-13, TC-14, TC-15, TC-16 |
| REQ-05 | Plate format `ABC-1234`, input auto-format, button disabled until complete | TC-28, TC-29, TC-30, TC-31, TC-32, TC-33, TC-34, TC-35, TC-36, TC-37 |
| REQ-06 | Valid plate creates a ticket and shows the QR result page | TC-38, TC-39 |
| REQ-07 | Ticket expires 12 h after creation (scanner rejects at `expiresAt <= now`) | TC-38, TC-40, TC-41, TC-42, TC-43, TC-44, TC-45, TC-46, TC-47, TC-48 |
| REQ-08 | Guard dashboard shows live lot occupancy and status | TC-18, TC-19, TC-20, TC-21, TC-22, TC-23, TC-24, TC-25 |
| REQ-09 | Guard dashboard leads to the generator and scanner | TC-26, TC-27 |
| REQ-10 | Valid account with no role is refused | TC-08, TC-09 |
| REQ-11 | Guard log out returns to login and re-blocks pages | TC-17 |

Every requirement is covered: 11 requirements, 48 test cases, no requirement without a test.

## Technique coverage

| Technique item | Test case IDs |
|---|---|
| DT 1: R1 / R2 / R3 / R4 | TC-04 / TC-02 / TC-01 / TC-08 |
| DT 2: R5 / R6 / R7 / R8 / R9 / R10 / R11 / R12 | TC-10, TC-11 / TC-12 / TC-15 / TC-14 / TC-13 / TC-02 / TC-09 / TC-09 |
| EP-01 to EP-26 | Every EP row is used by at least one test case (see the Technique column in `test-cases.md`) |
| BVA-01 to BVA-06, BVA-09 to BVA-21 | TC-28 to TC-34, TC-18 to TC-23, TC-41 to TC-45 |
| BVA-07, BVA-08 | Unit level only (the `parsePlate` messages cannot be reached in the UI). Planned for Formative 2. |
