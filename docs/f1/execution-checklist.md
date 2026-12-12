# Formative 1 – Execution checklist (Group 1, Subteam A)

Fill this in while running `test-cases.md` by hand. Use the steps and preconditions from that file. Run the seed again before each group that says "fresh seed". Screenshot name format: `TC-xx_pass.png` or `TC-xx_fail.png`.

Tester: ________   Date: ________   Browser/device: ________   Seed run at: ________

| Done | TC-ID | REQ-ID | Test data | Expected result | Actual result | Pass/Fail | Screenshot |
|---|---|---|---|---|---|---|---|
| [ ] | TC-01 | REQ-01, REQ-03 | `guard@cpu.edu.ph` / `<GUARD_PW>` | Button shows "Signing in…", then the URL is `/guard` and "Guard console" is shown. |  |  |  |
| [ ] | TC-02 | REQ-01, REQ-03 | `admin@cpu.edu.ph` / `<ADMIN_PW>` | URL is `/admin/dashboard` and the admin dashboard loads. |  |  |  |
| [ ] | TC-03 | REQ-02 | `guard@cpu.edu.ph` / `WrongPass-000` | Red message "Invalid credentials. Please try again." The URL stays `/login-page`. |  |  |  |
| [ ] | TC-04 | REQ-02 | `guard.cpu.edu.ph` / `<GUARD_PW>` | The browser blocks the submit with an email-format tooltip ("include an '@'"). The URL stays `/login-page`. |  |  |  |
| [ ] | TC-05 | REQ-10 | `norole@test.com` / `<NOROLE_PW>` | Red message "This account is not registered as guard or admin staff." The URL stays `/login-page`. |  |  |  |
| [ ] | TC-06 | REQ-10, REQ-04 | `norole@test.com` session | Each page redirects to `/login-page`. No guard or admin data is shown. |  |  |  |
| [ ] | TC-07 | REQ-04 | No session | "Opening the guard console" shows briefly, then the URL becomes `/login-page`. |  |  |  |
| [ ] | TC-08 | REQ-04 | `admin@cpu.edu.ph` session | Both redirect to `/login-page`. |  |  |  |
| [ ] | TC-09 | REQ-04 | `guard@cpu.edu.ph` session | Redirect to `/login-page`. |  |  |  |
| [ ] | TC-10 | REQ-11 | `guard@cpu.edu.ph` session | Step 1: the URL is `/login-page`. Step 2: redirect to `/login-page`, and the guard console is not shown. |  |  |  |
| [ ] | TC-11 | REQ-08 | Seeded lots A 59/100, B 60/100, C 85/100 | Test Lot A "41 free · 59/100" Available. Test Lot B "40 free · 60/100" Limited. Test Lot C "15 free · 85/100" Full. Pill "Campus limited · 68% full". "Campus open" 96, "of 300". |  |  |  |
| [ ] | TC-12 | REQ-08 | B = 84/100 | The Lot B card changes live to "16 free · 84/100" Limited. |  |  |  |
| [ ] | TC-13 | REQ-08 | A = 119/200 (59.5%) | "81 free · 119/200" **Limited** (rounded to 60%). |  |  |  |
| [ ] | TC-14 | REQ-08 | A = 0/0 | The lot is not shown as "Available", because it has no spaces. (The code shows "0 free · 0/0" Available.) |  |  |  |
| [ ] | TC-15 | REQ-09 | – | Step 1: `/guard/vehicle-tracking/scan` with title "Scan QR code". Step 3: `/guard/vehicle-tracking/generate` with title "Generate QR code". |  |  |  |
| [ ] | TC-16 | REQ-05 | `ABC1234` | The field shows `ABC-1234` with a green check. "Generate QR code" is enabled. |  |  |  |
| [ ] | TC-17 | REQ-05 | `ABC123` | The field shows `ABC-123`. Button disabled. Hint "Format: three letters, four digits — e.g. ABC-1234" is still shown. |  |  |  |
| [ ] | TC-18 | REQ-05 | `ABC12345` | The field stays `ABC-1234`, and the 5th digit does not appear. Button enabled. |  |  |  |
| [ ] | TC-19 | REQ-05 | `AB1234` | The field shows `AB`, and the digits do not appear. Button disabled. |  |  |  |
| [ ] | TC-20 | REQ-05 | `ABCD1234` | After `ABC` the dash appears, and `D` does not appear. Final value `ABC-1234`. Button enabled. |  |  |  |
| [ ] | TC-21 | REQ-05 | `1234ABC` | The input is not accepted as a valid plate: the button stays disabled. (The code reorders it to `ABC-1234` and enables the button.) |  |  |  |
| [ ] | TC-22 | REQ-06, REQ-07 | `TST1001` | Step 3: "Creating ticket…", then the result page shows "Ticket created and logged", a QR code, a Ticket ID of the form `GUEST-` + 6 digits, Plate `TST-1001`, and "Valid until" = the clock time + 12 h. Step 4: `qrId` = the shown ID, `status` "Not Parked", `location` "", and `expiresAt` − `time_stamp` = 12 h (± a few seconds). Step 5: a row exists with `status` "Not Parked". |  |  |  |
| [ ] | TC-23 | REQ-07 | `TEST-FRESH` / `TST-0004` | "Logged", "Vehicle TST-0004 is now Parked!". `TEST-LOT-A.occupied` goes from 59 to 60. |  |  |  |
| [ ] | TC-24 | REQ-07 | `TEST-AGE-1230` / `TST-0006` | "Action denied", "This QR ticket has expired. Generate a new ticket." Ticket status and `TEST-LOT-A.occupied` are unchanged. |  |  |  |
| [ ] | TC-25 | REQ-07 | `TEST-EXP-120000` / `TST-0002` | "This QR ticket has expired. Generate a new ticket." |  |  |  |
| [ ] | TC-26 | REQ-07 | `TEST-NO-EXPIRY` / `TST-0007` (13 h old) | Rejected as expired, because the ticket is older than 12 h. (The code accepts it: "Vehicle TST-0007 is now Parked!") |  |  |  |
| [ ] | TC-27 | REQ-07 | `TEST-PARKED-EXPIRED` / `TST-0008` | "This QR ticket has expired. Generate a new ticket." `TEST-LOT-C.occupied` stays 85. (Matches the code. See bug B-01: the car cannot be logged out.) |  |  |  |

Summary: Passed ___ / 27   Failed ___   Blocked ___
