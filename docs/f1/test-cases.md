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
| TC-03 | REQ-03 | EP (EP-08) | P1 | Same steps as TC-01. | `GUARD@CPU.EDU.PH` / `<GUARD_PW>` | URL is `/guard` (the email is matched case-insensitively). |
| TC-04 | REQ-02 | DT (R1), EP (EP-04) | P1 | Same steps as TC-01. | `guard@cpu.edu.ph` / `WrongPass-000` | Red message "Invalid credentials. Please try again." The URL stays `/login-page`. |
| TC-05 | REQ-02 | EP (EP-05) | P1 | Same steps as TC-01. | `nobody@cpu.edu.ph` / `WrongPass-000` | "Invalid credentials. Please try again." The URL stays `/login-page`. |
| TC-06 | REQ-02 | EP (EP-06) | P1 | Steps 1–3 of TC-01, leave Password empty, click "Log in". | `guard@cpu.edu.ph` / (empty) | The browser shows its "Please fill out this field." tooltip on Password. No red app message. The URL stays `/login-page`. |
| TC-07 | REQ-02 | EP (EP-07) | P1 | Same steps as TC-01. | `guard.cpu.edu.ph` / `<GUARD_PW>` | The browser blocks the submit with an email-format tooltip ("include an '@'"). The URL stays `/login-page`. |
| TC-08 | REQ-10 | DT (R4), EP (EP-03) | P1 | Same steps as TC-01. | `norole@cpu.edu.ph` / `<NOROLE_PW>` | Red message "This account is not registered as guard or admin staff." The URL stays `/login-page`. |
| TC-09 | REQ-10, REQ-04 | DT (R11, R12) | TC-08 just done, same window | 1) Type `/guard` in the address bar and press Enter. 2) Type `/admin/dashboard` and press Enter. | `norole@cpu.edu.ph` session | Each page redirects to `/login-page`. No guard or admin data is shown. |
| TC-10 | REQ-04 | DT (R5), EP (EP-24) | P1 | Type `/guard` in the address bar and press Enter. | No session | "Opening the guard console" shows briefly, then the URL becomes `/login-page`. |
| TC-11 | REQ-04 | DT (R5), EP (EP-24) | P1 | Open each URL in turn: `/guard/vehicle-tracking`, `/guard/vehicle-tracking/generate`, `/guard/vehicle-tracking/scan`, `/guard/vehicle-tracking/generate/result?plate=TST-0004&ticketId=TEST-FRESH`. | No session | Each page shows "Verifying guard access", then goes to `/login-page`. |
| TC-12 | REQ-04 | DT (R6), EP (EP-24) | P1 | Open `/admin/dashboard`. | No session | "Verifying admin access", then `/login-page`. |
| TC-13 | REQ-04 | DT (R9), EP (EP-25) | P3 | Open `/guard`, then `/guard/vehicle-tracking/generate`. | `admin@cpu.edu.ph` session | Both redirect to `/login-page`. |
| TC-14 | REQ-04 | DT (R8), EP (EP-25) | P2 | Open `/admin/dashboard`. | `guard@cpu.edu.ph` session | Redirect to `/login-page`. |
| TC-15 | REQ-04 | DT (R7), EP (EP-26) | P2 | Open `/guard/vehicle-tracking`, `/guard/vehicle-tracking/generate`, `/guard/vehicle-tracking/scan` by URL. | `guard@cpu.edu.ph` session | Each page loads: "Vehicle tracking", "Generate QR code", "Scan QR code". No redirect. |
| TC-16 | REQ-04 | EP | P1 | Open `/admin`. | No session | Redirect to `/login-page`. |
| TC-17 | REQ-11 | EP (EP-24) | P2, on `/guard` | 1) Click "Log out" (top right). 2) Type `/guard` in the address bar and press Enter. | `guard@cpu.edu.ph` session | Step 1: the URL is `/login-page`. Step 2: redirect to `/login-page`, and the guard console is not shown. |
| TC-18 | REQ-08 | EP (EP-20, EP-21, EP-22), BVA (BVA-14, BVA-15, BVA-17) | P4 | Read the three cards under "All parking areas" and the campus pill and tiles. | Seeded lots A 59/100, B 60/100, C 85/100 | Test Lot A "41 free · 59/100" Available. Test Lot B "40 free · 60/100" Limited. Test Lot C "15 free · 85/100" Full. Pill "Campus limited · 68% full". "Campus open" 96, "of 300". |
| TC-19 | REQ-08 | BVA (BVA-16) | P4 | 1) In the console set `TEST-LOT-B.occupied` = 84. 2) Look at `/guard` **without reloading**. | B = 84/100 | The Lot B card changes live to "16 free · 84/100" Limited. |
| TC-20 | REQ-08 | BVA (BVA-18) | P4 | Set `TEST-LOT-A.occupied` = 0. | A = 0/100 | "100 free · 0/100" Available. |
| TC-21 | REQ-08 | BVA (BVA-19) | P4 | Set `TEST-LOT-C.occupied` = 100. | C = 100/100 | "0 free · 100/100" Full. |
| TC-22 | REQ-08 | BVA (BVA-20) | P4 | Set `TEST-LOT-A.capacity` = 200 and `occupied` = 119. | A = 119/200 (59.5%) | "81 free · 119/200" **Limited** (rounded to 60%). |
| TC-23 | REQ-08 | BVA (BVA-21) | P4 | Set `TEST-LOT-A.capacity` = 200 and `occupied` = 118. | A = 118/200 (59%) | "82 free · 118/200" Available. |
| TC-24 | REQ-08 | EP (EP-23) **(suspected bug)** | P4 | Set `TEST-LOT-A.capacity` = 0 and `occupied` = 0. | A = 0/0 | The lot is not shown as "Available", because it has no spaces. (The code shows "0 free · 0/0" Available.) |
| TC-25 | REQ-08 | EP | P4 | Click "Test Lot C" in the lot picker. | Seeded lots | The gauge shows "85 of 100 taken" and "85% full". "Open spaces" shows 15. The Lot C card is highlighted. |
| TC-26 | REQ-09 | EP | P2, on `/guard` | 1) Click "Scan QR". 2) Press the browser Back button. 3) Click "Generate QR". | – | Step 1: `/guard/vehicle-tracking/scan` with title "Scan QR code". Step 3: `/guard/vehicle-tracking/generate` with title "Generate QR code". |
| TC-27 | REQ-09 | EP | P2 | 1) Open `/guard/vehicle-tracking`. 2) Click "QR code generator", then go back. 3) Click "QR code scanner", then go back. 4) Click the back arrow in the header. | – | Step 1 shows both tiles. Step 2 opens `/guard/vehicle-tracking/generate`. Step 3 opens `/guard/vehicle-tracking/scan`. Step 4 opens `/guard`. |
| TC-28 | REQ-05 | EP (EP-09), BVA (BVA-02, BVA-05) | P5 | Click the plate field and type the characters one by one. Do not submit. | `ABC1234` | The field shows `ABC-1234` with a green check. "Generate QR code" is enabled. |
| TC-29 | REQ-05 | EP (EP-10) | P5 | Type one by one. | `abc1234` | The field shows `ABC-1234`. Button enabled. |
| TC-30 | REQ-05 | EP (EP-11) | P5 | Type one by one, including the space. | `ABC 1234` | The field shows `ABC-1234` (the space is ignored). Button enabled. |
| TC-31 | REQ-05 | EP (EP-12), BVA (BVA-01) | P5 | Type one by one. | `ABC123` | The field shows `ABC-123`. Button disabled. Hint "Format: three letters, four digits — e.g. ABC-1234" is still shown. |
| TC-32 | REQ-05 | BVA (BVA-03) | P5 | Type one by one. | `ABC12345` | The field stays `ABC-1234`, and the 5th digit does not appear. Button enabled. |
| TC-33 | REQ-05 | EP (EP-13), BVA (BVA-04) | P5 | Type one by one. | `AB1234` | The field shows `AB`, and the digits do not appear. Button disabled. |
| TC-34 | REQ-05 | BVA (BVA-06) | P5 | Type one by one. | `ABCD1234` | After `ABC` the dash appears, and `D` does not appear. Final value `ABC-1234`. Button enabled. |
| TC-35 | REQ-05 | EP (EP-14) | P5 | Paste the text with Ctrl+V. | `ÑBC1234` | `Ñ` is removed and the field shows `BC`. Button disabled. |
| TC-36 | REQ-05 | EP (EP-15) | P5 | 1) Leave the field empty. 2) Click in it and press Enter. | (empty) | Button disabled. Nothing happens on Enter, and the URL stays on `/generate`. No ticket is created (`tickets` count unchanged). |
| TC-37 | REQ-05 | EP (EP-16) **(suspected bug)** | P5 | Paste the text with Ctrl+V. | `1234ABC` | The input is not accepted as a valid plate: the button stays disabled. (The code reorders it to `ABC-1234` and enables the button.) |
| TC-38 | REQ-06, REQ-07 | EP (EP-09) | P5 | 1) Type `TST1001`. 2) Note the clock time. 3) Click "Generate QR code". 4) In the console, open `tickets` and find the doc with `plate_number` = TST-1001. 5) Open `activity_log` and find the doc with the same `qrId`. | `TST1001` | Step 3: "Creating ticket…", then the result page shows "Ticket created and logged", a QR code, a Ticket ID of the form `GUEST-` + 6 digits, Plate `TST-1001`, and "Valid until" = the clock time + 12 h. Step 4: `qrId` = the shown ID, `status` "Not Parked", `location` "", and `expiresAt` − `time_stamp` = 12 h (± a few seconds). Step 5: a row exists with `status` "Not Parked". |
| TC-39 | REQ-06 | EP | TC-38 result page open | Click "Generate another". | – | `/guard/vehicle-tracking/generate` opens with an empty plate field and the button disabled. |
| TC-40 | REQ-07 | EP (EP-17) | P6 | Show the QR on device 2 and scan it with device 1. | `TEST-FRESH` / `TST-0004` | "Logged", "Vehicle TST-0004 is now Parked!". `TEST-LOT-A.occupied` goes from 59 to 60. |
| TC-41 | REQ-07 | BVA (BVA-12) | P6, within 30 min of seeding | Scan the QR. | `TEST-AGE-1130` / `TST-0005` | "Vehicle TST-0005 is now Parked!" |
| TC-42 | REQ-07 | EP (EP-18), BVA (BVA-13) | P6 | Scan the QR. | `TEST-AGE-1230` / `TST-0006` | "Action denied", "This QR ticket has expired. Generate a new ticket." Ticket status and `TEST-LOT-A.occupied` are unchanged. |
| TC-43 | REQ-07 | BVA (BVA-10) | P6 | Scan the QR. | `TEST-EXP-120000` / `TST-0002` | "This QR ticket has expired. Generate a new ticket." |
| TC-44 | REQ-07 | BVA (BVA-11) | P6 | Scan the QR. | `TEST-EXP-120001` / `TST-0003` | "This QR ticket has expired. Generate a new ticket." |
| TC-45 | REQ-07 | BVA (BVA-09, BVA-10, BVA-11) | Fresh seed | In the console, open tickets `TEST-EXP-115959`, `TEST-EXP-120000`, `TEST-EXP-120001` and `test_meta/seed`. Compare the timestamps. | Seeded boundary tickets | For each ticket, `expiresAt` − `time_stamp` = exactly 12:00:00. `TEST-EXP-120000.expiresAt` = `seededAt`. 115959 expires 1 s after `seededAt`, and 120001 expires 1 s before it. (The exact `<=` decision is automated with a fixed clock in Formative 2.) |
| TC-46 | REQ-07 | EP (EP-19) **(suspected bug)** | P6 | Scan the QR. | `TEST-NO-EXPIRY` / `TST-0007` (13 h old) | Rejected as expired, because the ticket is older than 12 h. (The code accepts it: "Vehicle TST-0007 is now Parked!") |
| TC-47 | REQ-07 | EP (EP-18) | P6, then on device 1 select "Test Lot C", then "Exit out" | Scan the QR. | `TEST-PARKED-EXPIRED` / `TST-0008` | "This QR ticket has expired. Generate a new ticket." `TEST-LOT-C.occupied` stays 85. (Matches the code. See bug B-05: the car cannot be logged out.) |
| TC-48 | REQ-07 | EP (EP-17) | P6, then select "Test Lot C", then "Exit out" | Scan the QR. | `TEST-PARKED-VALID` / `TST-0009` | "Vehicle TST-0009 is now Exited!" `TEST-LOT-C.occupied` goes from 85 to 84. |

**Total: 48 test cases.** Check this against the minimum on Canvas.

For Formatives 2 and 3: the emails, plates, qrIds and lot values above are fixed by the seed script, so automated tests can reuse them unchanged. Where the steps say "type one by one", automate with keystroke typing (Playwright `pressSequentially`), not a single `fill`. The field reformats on every keystroke, so a paste and typed keys can give different results (compare TC-34 and TC-37).
