# Formative 1 – Extra test cases (Group 1, Subteam A)

Not run in Formative 1; candidates for automation in Formatives 2 and 3.

These cases and partitions were in the first draft and were cut so `docs/f1` matches the report.

- **Test cases keep their original draft IDs** (TC-03, TC-05, …). These IDs are **not** the same as the TC-IDs in `test-cases.md`. For example, draft TC-03 here is not report TC-03.
- **Dropped partitions and boundaries are labelled "draft EP-xx" / "draft BVA-xx"**, so they cannot be mixed up with the report IDs in `test-design.md`.
- A plain ID with no "draft" in front (EP-06, EP-16, BVA-06, R5–R7) points to `test-design.md`.
- Preconditions P1–P6 are defined at the top of `test-cases.md`. `<GUARD_PW>` is the `SEED_GUARD_PASSWORD` value; never write the real password.

## Dropped equivalence partitions

| EP-ID | Input / condition | Partition | Valid / Invalid | Representative test data | Expected behaviour (from code) | REQ |
|---|---|---|---|---|---|---|
| draft EP-05 | Login credentials | Unregistered email | Invalid | `nobody@cpu.edu.ph` / `WrongPass-000` | "Invalid credentials. Please try again." | REQ-02 |
| draft EP-06 | Login credentials | Empty password | Invalid | `guard@cpu.edu.ph` / (empty) | Browser blocks submit ("Please fill out this field.") | REQ-02 |
| draft EP-08 | Login email case | Role email typed in upper case | Valid | `GUARD@CPU.EDU.PH` / `<GUARD_PW>` | Redirect to `/guard` (email is lower-cased) | REQ-03 |
| draft EP-10 | Plate | Lower case letters | Valid | type `abc1234` | Field shows `ABC-1234` | REQ-05 |
| draft EP-11 | Plate | Space instead of dash | Valid | type `ABC 1234` | Field shows `ABC-1234` | REQ-05 |
| draft EP-14 | Plate | Characters outside A–Z/0–9 | Invalid | type `ÑBC1234` | `Ñ` removed, field shows `BC`, button disabled | REQ-05 |
| draft EP-15 | Plate | Empty | Invalid | (nothing) | Button disabled, no ticket | REQ-05 |
| draft EP-26 | Session on a gated page | Signed in with the right role | Valid | guard opens `/guard` | Page shown | REQ-04 |

## Dropped boundary values

| BVA-ID | Boundary | Value | Side | Test data | Expected (from code) | REQ |
|---|---|---|---|---|---|---|
| draft BVA-07 | `parsePlate` min length 3 | 2 chars | Below | `parsePlate("AB")` | `TOO_SHORT`, "Plate number is too short." (unit level, Formative 2; cannot be reached in the UI) | REQ-05 |
| draft BVA-08 | `parsePlate` min length 3 | 3 chars | On | `parsePlate("ABC")` | `INVALID_FORMAT` (unit level, Formative 2) | REQ-05 |
| draft BVA-12 | Ticket age = 12 h (manual margin) | 11:30:00 | Below | `TEST-AGE-1130`, scanned within 30 min of seeding | Accepted | REQ-07 |
| draft BVA-13 | Ticket age = 12 h (manual margin) | 12:30:00 | Above | `TEST-AGE-1230` | Expired | REQ-07 |
| draft BVA-18 | Range minimum 0 % | 0 % | On | Lot A set to 0/100 | Available, 100 free | REQ-08 |
| draft BVA-19 | Range maximum 100 % | 100 % | On | Lot C set to 100/100 | Full, 0 free | REQ-08 |
| draft BVA-21 | Rounding at 60 % | 59.0 % | Below | Lot A set to 118/200 | 59, so Available | REQ-08 |

## Dropped test cases (original draft IDs)

| TC-ID | REQ-ID | Technique | Precondition | Steps | Test data | Expected result |
|---|---|---|---|---|---|---|
| TC-03 | REQ-03 | EP (draft EP-08) | P1 | Same steps as TC-01. | `GUARD@CPU.EDU.PH` / `<GUARD_PW>` | URL is `/guard` (the email is matched case-insensitively). |
| TC-05 | REQ-02 | EP (draft EP-05) | P1 | Same steps as TC-01. | `nobody@cpu.edu.ph` / `WrongPass-000` | "Invalid credentials. Please try again." The URL stays `/login-page`. |
| TC-06 | REQ-02 | EP (draft EP-06) | P1 | Steps 1–3 of TC-01, leave Password empty, click "Log in". | `guard@cpu.edu.ph` / (empty) | The browser shows its "Please fill out this field." tooltip on Password. No red app message. The URL stays `/login-page`. |
| TC-11 | REQ-04 | DT (R5), EP (EP-06) | P1 | Open each URL in turn: `/guard/vehicle-tracking`, `/guard/vehicle-tracking/generate`, `/guard/vehicle-tracking/scan`, `/guard/vehicle-tracking/generate/result?plate=TST-0004&ticketId=TEST-FRESH`. | No session | Each page shows "Verifying guard access", then goes to `/login-page`. |
| TC-12 | REQ-04 | DT (R6), EP (EP-06) | P1 | Open `/admin/dashboard`. | No session | "Verifying admin access", then `/login-page`. |
| TC-15 | REQ-04 | DT (R7), EP (draft EP-26) | P2 | Open `/guard/vehicle-tracking`, `/guard/vehicle-tracking/generate`, `/guard/vehicle-tracking/scan` by URL. | `guard@cpu.edu.ph` session | Each page loads: "Vehicle tracking", "Generate QR code", "Scan QR code". No redirect. |
| TC-16 | REQ-04 | EP | P1 | Open `/admin`. | No session | Redirect to `/login-page`. |
| TC-20 | REQ-08 | BVA (draft BVA-18) | P4 | Set `TEST-LOT-A.occupied` = 0. | A = 0/100 | "100 free · 0/100" Available. |
| TC-21 | REQ-08 | BVA (draft BVA-19) | P4 | Set `TEST-LOT-C.occupied` = 100. | C = 100/100 | "0 free · 100/100" Full. |
| TC-23 | REQ-08 | BVA (draft BVA-21) | P4 | Set `TEST-LOT-A.capacity` = 200 and `occupied` = 118. | A = 118/200 (59%) | "82 free · 118/200" Available. |
| TC-25 | REQ-08 | EP | P4 | Click "Test Lot C" in the lot picker. | Seeded lots | The gauge shows "85 of 100 taken" and "85% full". "Open spaces" shows 15. The Lot C card is highlighted. |
| TC-27 | REQ-09 | EP | P2 | 1) Open `/guard/vehicle-tracking`. 2) Click "QR code generator", then go back. 3) Click "QR code scanner", then go back. 4) Click the back arrow in the header. | – | Step 1 shows both tiles. Step 2 opens `/guard/vehicle-tracking/generate`. Step 3 opens `/guard/vehicle-tracking/scan`. Step 4 opens `/guard`. |
| TC-29 | REQ-05 | EP (draft EP-10) | P5 | Type one by one. | `abc1234` | The field shows `ABC-1234`. Button enabled. |
| TC-30 | REQ-05 | EP (draft EP-11) | P5 | Type one by one, including the space. | `ABC 1234` | The field shows `ABC-1234` (the space is ignored). Button enabled. |
| TC-35 | REQ-05 | EP (draft EP-14) | P5 | Paste the text with Ctrl+V. | `ÑBC1234` | `Ñ` is removed and the field shows `BC`. Button disabled. |
| TC-36 | REQ-05 | EP (draft EP-15) | P5 | 1) Leave the field empty. 2) Click in it and press Enter. | (empty) | Button disabled. Nothing happens on Enter, and the URL stays on `/generate`. No ticket is created (`tickets` count unchanged). |
| TC-39 | REQ-06 | EP | Result page of TC-22 in `test-cases.md` open | Click "Generate another". | – | `/guard/vehicle-tracking/generate` opens with an empty plate field and the button disabled. |
| TC-41 | REQ-07 | BVA (draft BVA-12) | P6, within 30 min of seeding | Scan the QR. | `TEST-AGE-1130` / `TST-0005` | "Vehicle TST-0005 is now Parked!" |
| TC-44 | REQ-07 | BVA (BVA-06 above) | P6 | Scan the QR. | `TEST-EXP-120001` / `TST-0003` | "This QR ticket has expired. Generate a new ticket." |
| TC-45 | REQ-07 | BVA (BVA-06 below, on, above) | Fresh seed | In the console, open tickets `TEST-EXP-115959`, `TEST-EXP-120000`, `TEST-EXP-120001` and `test_meta/seed`. Compare the timestamps. | Seeded boundary tickets | For each ticket, `expiresAt` − `time_stamp` = exactly 12:00:00. `TEST-EXP-120000.expiresAt` = `seededAt`. 115959 expires 1 s after `seededAt`, and 120001 expires 1 s before it. (The exact `<=` decision is automated with a fixed clock in Formative 2.) |
| TC-48 | REQ-07 | EP (EP-16) | P6, then select "Test Lot C", then "Exit out" | Scan the QR. | `TEST-PARKED-VALID` / `TST-0009` | "Vehicle TST-0009 is now Exited!" `TEST-LOT-C.occupied` goes from 85 to 84. |

Total: 21 extra test cases.
