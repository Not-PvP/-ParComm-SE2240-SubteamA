# Formative 1 – Test cases (Group 1, Subteam A)

Base URL: `http://localhost:3000` (`npm run dev`). All data comes from `scripts/seed-test-data.ts`. `<GUARD_PW>`, `<ADMIN_PW>` and `<NOROLE_PW>` are the `SEED_*_PASSWORD` values; never write the real passwords in the report.

**Shared preconditions** (used in the Precondition column):

- **P1**: The app is running, the seed has run, and the browser is a fresh private (incognito) window, so nobody is signed in.
- **P2**: P1, plus signed in as `guard@cpu.edu.ph` (do TC-01 first).
- **P3**: P1, plus signed in as `admin@cpu.edu.ph` (do TC-02 first).
- **P4**: P2, plus a **fresh seed** run just before, and `/guard` open. Firebase console is open on Firestore > `parking_areas`.
- **P5**: P2, with `/guard/vehicle-tracking/generate` open.
- **P6**: A **fresh seed** run just before. Device 1 (phone) is signed in as the guard on `/guard/vehicle-tracking/scan`, with "Park in" and "Test Lot A" selected. Device 2 is signed in as the guard and shows the ticket QR at `/guard/vehicle-tracking/generate/result?plate=<plate>&ticketId=<qrId>`.

Tests marked **(suspected bug)** state the behaviour the requirement intends. The code is expected to fail them; see `suspected-bugs.md`.

| TC-ID | REQ-ID | Technique | Precondition | Steps | Test data | Expected result |
|---|---|---|---|---|---|---|
| TC-01 | REQ-01, REQ-03 | DT (R3), EP (EP-01) | P1 | 1) Open `/login-page`. 2) Click "Sign in as guard or admin". 3) Type the email. 4) Type the password. 5) Click "Log in". | `guard@cpu.edu.ph` / `<GUARD_PW>` | Button shows "Signing in…", then the URL is `/guard` and "Guard console" is shown. |
| TC-02 | REQ-01, REQ-03 | DT (R2), EP (EP-02) | P1 | Same steps as TC-01. | `admin@cpu.edu.ph` / `<ADMIN_PW>` | URL is `/admin/dashboard` and the admin dashboard loads. |
| TC-03 | REQ-02 | DT (R1), EP (EP-04) | P1 | Same steps as TC-01. | `guard@cpu.edu.ph` / `WrongPass-000` | Red message "Invalid credentials. Please try again." The URL stays `/login-page`. |
| TC-04 | REQ-02 | EP (EP-05) | P1 | Same steps as TC-01. | `guard.cpu.edu.ph` / `<GUARD_PW>` | The browser blocks the submit with an email-format tooltip ("include an '@'"). The URL stays `/login-page`. |
| TC-05 | REQ-10 | DT (R4), EP (EP-03) | P1 | Same steps as TC-01. | `norole@test.com` / `<NOROLE_PW>` | Red message "This account is not registered as guard or admin staff." The URL stays `/login-page`. |
| TC-06 | REQ-10, REQ-04 | DT (R11, R12) | TC-05 just done, same window | 1) Type `/guard` in the address bar and press Enter. 2) Type `/admin/dashboard` and press Enter. | `norole@test.com` session | Each page redirects to `/login-page`. No guard or admin data is shown. |
| TC-07 | REQ-04 | DT (R5), EP (EP-06) | P1 | Type `/guard` in the address bar and press Enter. | No session | "Opening the guard console" shows briefly, then the URL becomes `/login-page`. |
| TC-08 | REQ-04 | DT (R9), EP (EP-07) | P3 | Open `/guard`, then `/guard/vehicle-tracking/generate`. | `admin@cpu.edu.ph` session | Both redirect to `/login-page`. |
| TC-09 | REQ-04 | DT (R8), EP (EP-07) | P2 | Open `/admin/dashboard`. | `guard@cpu.edu.ph` session | Redirect to `/login-page`. |
| TC-10 | REQ-11 | EP (EP-06) | P2, on `/guard` | 1) Click "Log out" (top right). 2) Type `/guard` in the address bar and press Enter. | `guard@cpu.edu.ph` session | Step 1: the URL is `/login-page`. Step 2: redirect to `/login-page`, and the guard console is not shown. |
| TC-11 | REQ-08 | EP (EP-08, EP-09, EP-10), BVA (BVA-03 below, BVA-03 on, BVA-04 on) | P4 | Read the three cards under "All parking areas" and the campus pill and tiles. | Seeded lots A 59/100, B 60/100, C 85/100 | Test Lot A "41 free · 59/100" Available. Test Lot B "40 free · 60/100" Limited. Test Lot C "15 free · 85/100" Full. Pill "Campus limited · 68% full". "Campus open" 96, "of 300". |
| TC-12 | REQ-08 | BVA (BVA-04 below) | P4 | 1) In the console set `TEST-LOT-B.occupied` = 84. 2) Look at `/guard` **without reloading**. | B = 84/100 | The Lot B card changes live to "16 free · 84/100" Limited. |
| TC-13 | REQ-08 | BVA (BVA-05) | P4 | Set `TEST-LOT-A.capacity` = 200 and `occupied` = 119. | A = 119/200 (59.5%) | "81 free · 119/200" **Limited** (rounded to 60%). |
| TC-14 | REQ-08 | EP (EP-11) **(suspected bug)** | P4 | Set `TEST-LOT-A.capacity` = 0 and `occupied` = 0. | A = 0/0 | The lot is not shown as "Available", because it has no spaces. (The code shows "0 free · 0/0" Available.) |
| TC-15 | REQ-09 | EP | P2, on `/guard` | 1) Click "Scan QR". 2) Press the browser Back button. 3) Click "Generate QR". | – | Step 1: `/guard/vehicle-tracking/scan` with title "Scan QR code". Step 3: `/guard/vehicle-tracking/generate` with title "Generate QR code". |
| TC-16 | REQ-05 | EP (EP-12), BVA (BVA-01 on, BVA-02 on) | P5 | Click the plate field and type the characters one by one. Do not submit. | `ABC1234` | The field shows `ABC-1234` with a green check. "Generate QR code" is enabled. |
| TC-17 | REQ-05 | EP (EP-13), BVA (BVA-01 below) | P5 | Type one by one. | `ABC123` | The field shows `ABC-123`. Button disabled. Hint "Format: three letters, four digits — e.g. ABC-1234" is still shown. |
| TC-18 | REQ-05 | BVA (BVA-01 above) | P5 | Type one by one. | `ABC12345` | The field stays `ABC-1234`, and the 5th digit does not appear. Button enabled. |
| TC-19 | REQ-05 | EP (EP-14), BVA (BVA-02 below) | P5 | Type one by one. | `AB1234` | The field shows `AB`, and the digits do not appear. Button disabled. |
| TC-20 | REQ-05 | BVA (BVA-02 above) | P5 | Type one by one. | `ABCD1234` | After `ABC` the dash appears, and `D` does not appear. Final value `ABC-1234`. Button enabled. |
| TC-21 | REQ-05 | EP (EP-15) **(suspected bug)** | P5 | Paste the text with Ctrl+V. | `1234ABC` | The input is not accepted as a valid plate: the button stays disabled. (The code reorders it to `ABC-1234` and enables the button.) |
| TC-22 | REQ-06, REQ-07 | EP (EP-12) | P5 | 1) Type `TST1001`. 2) Note the clock time. 3) Click "Generate QR code". 4) In the console, open `tickets` and find the doc with `plate_number` = TST-1001. 5) Open `activity_log` and find the doc with the same `qrId`. | `TST1001` | Step 3: "Creating ticket…", then the result page shows "Ticket created and logged", a QR code, a Ticket ID of the form `GUEST-` + 6 digits, Plate `TST-1001`, and "Valid until" = the clock time + 12 h. Step 4: `qrId` = the shown ID, `status` "Not Parked", `location` "", and `expiresAt` − `time_stamp` = 12 h (± a few seconds). Step 5: a row exists with `status` "Not Parked". |
| TC-23 | REQ-07 | EP (EP-16) | P6 | Show the QR on device 2 and scan it with device 1. | `TEST-FRESH` / `TST-0004` | "Logged", "Vehicle TST-0004 is now Parked!". `TEST-LOT-A.occupied` goes from 59 to 60. |
| TC-24 | REQ-07 | EP (EP-17) | P6 | Scan the QR. | `TEST-AGE-1230` / `TST-0006` | "Action denied", "This QR ticket has expired. Generate a new ticket." Ticket status and `TEST-LOT-A.occupied` are unchanged. |
| TC-25 | REQ-07 | BVA (BVA-06 on) | P6 | Scan the QR. | `TEST-EXP-120000` / `TST-0002` | "This QR ticket has expired. Generate a new ticket." |
| TC-26 | REQ-07 | EP (EP-18) **(suspected bug)** | P6 | Scan the QR. | `TEST-NO-EXPIRY` / `TST-0007` (13 h old) | Rejected as expired, because the ticket is older than 12 h. (The code accepts it: "Vehicle TST-0007 is now Parked!") |
| TC-27 | REQ-07 | EP (EP-17) | P6, then on device 1 select "Test Lot C", then "Exit out" | Scan the QR. | `TEST-PARKED-EXPIRED` / `TST-0008` | "This QR ticket has expired. Generate a new ticket." `TEST-LOT-C.occupied` stays 85. (Matches the code. See bug B-01: the car cannot be logged out.) |

For Formatives 2 and 3: the emails, plates, qrIds and lot values above are fixed by the seed script, so automated tests can reuse them unchanged. Where the steps say "type one by one", automate with keystroke typing (Playwright `pressSequentially`), not a single `fill`. The field reformats on every keystroke, so a paste and typed keys can give different results (compare TC-20 and TC-21).

Dropped draft cases and partitions are in `extra-test-cases.md`.

Total: 27 test cases
