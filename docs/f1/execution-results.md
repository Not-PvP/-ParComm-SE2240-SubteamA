# Formative 1 – Execution results (Group 1, Subteam A)

TC-01 to TC-22 executed with Playwright (Chromium) against the local copy, with instructor approval. TC-23 to TC-27 run by hand.

- **App:** local copy at `http://localhost:3000` (`npm run dev`, Next.js 16.2.11), Firebase **test** project.
- **Runner:** `tests/f1-manual-run/run.ts` (`npx tsx tests/f1-manual-run/run.ts`). Raw output is in `tests/f1-manual-run/results.json`.
- **Browser:** Playwright Chromium (headless), 1280×900. Each login test uses a fresh browser context, like an incognito window.
- **Data:** `npx tsx scripts/seed-test-data.ts` ran before the run, again right before TC-11, and again right after TC-14.
- **Firestore steps:** TC-11 to TC-14 and TC-22 used the Firebase client SDK, signed in as the guard test account. The before/after values are in the Actual result column.
- **Evidence:** `docs/f1/evidence/`, full-page screenshots. A banner at the top of each shows the URL and run time, because headless screenshots have no address bar. The password field is masked black in every screenshot.
- **Rule:** expected results are copied unchanged from `test-cases.md`. Any difference is recorded as FAIL.

**Summary:** 22 executed: 20 PASS, 2 FAIL. 5 scanner cases (TC-23 to TC-27) are still to run by hand.

## Results

| TC-ID | Actual result | Pass/Fail | Screenshot file | Date/time run |
|---|---|---|---|---|
| TC-01 | URL /guard; "Guard console" shown; button text "Signing in…" observed. | PASS | `evidence/TC-01.png` | 12/12/2026, 19:28:39 |
| TC-02 | URL /admin/dashboard; admin dashboard loaded (heading "Campus overview"). | PASS | `evidence/TC-02.png` | 12/12/2026, 19:28:42 |
| TC-03 | Message "Invalid credentials. Please try again." shown; URL /login-page. | PASS | `evidence/TC-03.png` | 12/12/2026, 19:28:45 |
| TC-04 | Email validationMessage: "Please include an '@' in the email address. 'guard.cpu.edu.ph' is missing an '@'."; red app message not shown; sign-in requests sent: 0; URL /login-page. | PASS | `evidence/TC-04.png` | 12/12/2026, 19:28:48 |
| TC-05 | Message "This account is not registered as guard or admin staff." shown; URL /login-page. | PASS | `evidence/TC-05.png` | 12/12/2026, 19:28:52 |
| TC-06 | Step 1 /guard → /login-page; step 2 /admin/dashboard → /login-page; guard/admin data shown: no. | PASS | `evidence/TC-06.png`, `evidence/TC-06-step2.png` | 12/12/2026, 19:28:53 |
| TC-07 | "Opening the guard console" shown; then URL /login-page. | PASS | `evidence/TC-07.png` | 12/12/2026, 19:28:53 |
| TC-08 | Admin session: /guard → /login-page; /guard/vehicle-tracking/generate → /login-page. | PASS | `evidence/TC-08.png`, `evidence/TC-08-step2.png` | 12/12/2026, 19:28:57 |
| TC-09 | Guard session: /admin/dashboard → /login-page. | PASS | `evidence/TC-09.png` | 12/12/2026, 19:29:01 |
| TC-10 | Step 1 Log out → /login-page; step 2 /guard → /login-page; guard console shown: no. | PASS | `evidence/TC-10.png`, `evidence/TC-10-step2.png` | 12/12/2026, 19:29:05 |
| TC-11 | Cards: [Test Lot A | 41 free · 59/100 | Available] [Test Lot B | 40 free · 60/100 | Limited] [Test Lot C | 15 free · 85/100 | Full]; campus pill "Campus limited · 68% full" shown; tile "CAMPUS OPEN 96 of 300". Firestore: TEST-LOT-A occupied=59 capacity=100; TEST-LOT-B occupied=60 capacity=100; TEST-LOT-C occupied=85 capacity=100. | PASS | `evidence/TC-11.png` | 12/12/2026, 19:29:16 |
| TC-12 | No reload. Lot B card: [Test Lot B | 16 free · 84/100 | Limited]. Firestore before: TEST-LOT-B occupied=60 capacity=100; after: TEST-LOT-B occupied=84 capacity=100. | PASS | `evidence/TC-12.png` | 12/12/2026, 19:29:17 |
| TC-13 | Lot A card: [Test Lot A | 81 free · 119/200 | Limited]. Firestore before: TEST-LOT-A occupied=59 capacity=100; after: TEST-LOT-A occupied=119 capacity=200. | PASS | `evidence/TC-13.png` | 12/12/2026, 19:29:17 |
| TC-14 | Lot A card: [Test Lot A | 0 free · 0/0 | Available]. Firestore before: TEST-LOT-A occupied=119 capacity=200; after: TEST-LOT-A occupied=0 capacity=0. | **FAIL** | `evidence/TC-14.png` | 12/12/2026, 19:29:18 |
| TC-15 | Step 1 "Scan QR" → /guard/vehicle-tracking/scan, title "Scan QR code" shown; step 2 Back → /guard; step 3 "Generate QR" → /guard/vehicle-tracking/generate, title "Generate QR code" shown. | PASS | `evidence/TC-15.png`, `evidence/TC-15-step2.png`, `evidence/TC-15-step3.png` | 12/12/2026, 19:29:28 |
| TC-16 | Typed "ABC1234" one key at a time. Field value "ABC-1234"; green check shown; "Generate QR code" enabled. | PASS | `evidence/TC-16.png` | 12/12/2026, 19:29:29 |
| TC-17 | Field value "ABC-123"; button disabled; hint "Format: three letters, four digits — e.g. ABC-1234" shown. | PASS | `evidence/TC-17.png` | 12/12/2026, 19:29:31 |
| TC-18 | Typed "ABC12345". Field value "ABC-1234" (5th digit did not appear); button enabled. | PASS | `evidence/TC-18.png` | 12/12/2026, 19:29:32 |
| TC-19 | Typed "AB1234". Field value "AB"; button disabled. | PASS | `evidence/TC-19.png` | 12/12/2026, 19:29:34 |
| TC-20 | After "ABC": "ABC-"; after "D": "ABC-"; final "ABC-1234"; button enabled. | PASS | `evidence/TC-20.png` | 12/12/2026, 19:29:35 |
| TC-21 | Pasted "1234ABC" with Ctrl+V. Field value "ABC-1234"; button enabled. | **FAIL** | `evidence/TC-21.png` | 12/12/2026, 19:29:36 |
| TC-22 | Clicked at 7:29:37 PM. Result URL /guard/vehicle-tracking/generate/result?plate=TST-1001&ticketId=GUEST-461239; "Ticket created and logged" shown; QR shown; Ticket ID "GUEST-461239"; Plate "TST-1001"; Valid until "December 13, 2026 • 7:29 AM" (expected ≈ "December 13, 2026 • 7:29 AM"). Firestore tickets (qrId=GUEST-461239): 1 doc(s), plate_number=TST-1001, status="Not Parked", location="", expiresAt − time_stamp = 43201.6 s (12 h = 43200 s). activity_log (qrId=GUEST-461239): 1 doc(s), status="Not Parked". | PASS | `evidence/TC-22.png` | 12/12/2026, 19:29:38 |
| TC-23 | TO RUN BY HAND – scanner (phone) |  |  |  |
| TC-24 | TO RUN BY HAND – scanner (phone) |  |  |  |
| TC-25 | TO RUN BY HAND – scanner (phone) |  |  |  |
| TC-26 | TO RUN BY HAND – scanner (phone) |  |  |  |
| TC-27 | TO RUN BY HAND – scanner (phone) |  |  |  |

Notes:
- TC-04: the browser validation tooltip text was read from `#email.validationMessage`, which is the text Chromium shows in the tooltip. A headless screenshot does not draw the tooltip itself.
- TC-14: the coloured bar under Lot A was caught mid-animation (the bar uses a 700 ms width transition). The pass/fail decision uses the card text and the status pill, not the bar.
- TC-22 creates a real ticket in the test project each time it runs. An earlier run created one more `TST-1001` ticket (`GUEST-355167`). Results are matched by `qrId`, so the extra ticket does not affect this result.
- An earlier attempt of this run reported TC-01 and TC-07 as FAIL, but the cause was a bug in the runner, not the app. The script that watches for short-lived text ("Signing in…", "Opening the guard console") crashed in the page, because `tsx` compiles functions with a `__name()` helper that does not exist inside the browser. After fixing the runner, the full run above was repeated from a fresh seed. No expected result was changed.

## Failures

### F-01 – TC-14: lot with capacity 0 is shown as "Available"

- **Confirms:** suspected bug **B-14** (`lib/parkingStatus.ts:17`: `if (capacity <= 0) return 0;`, and 0 % maps to "Available").
- **Steps to reproduce:**
  1. Run the seed.
  2. Sign in as `guard@cpu.edu.ph` and open `/guard`.
  3. In Firestore, set `parking_areas/TEST-LOT-A` to `capacity = 0` and `occupied = 0`.
  4. Look at the Test Lot A card without reloading.
- **Expected:** the lot is not shown as "Available", because it has no spaces.
- **Actual:** the card shows "Test Lot A | 0 free · 0/0 | Available". The gauge shows "0 of 0 taken", "0% FULL".
- **Severity:** Medium. Drivers and guards are told a lot with no spaces is available. It needs a capacity of 0, which is possible for a closed lot.
- **Priority:** P3.
- **Evidence:** `evidence/TC-14.png`

### F-02 – TC-21: pasted "1234ABC" is reordered into a different, valid plate

- **Confirms:** suspected bug **B-07** (`lib/plate.ts:40-47`: `formatPlateInput` collects the letters and the digits separately and joins them as letters-dash-digits).
- **Steps to reproduce:**
  1. Sign in as `guard@cpu.edu.ph`.
  2. Open `/guard/vehicle-tracking/generate`.
  3. Copy `1234ABC`, click the plate field and paste with Ctrl+V.
- **Expected:** the input is not accepted as a valid plate, and "Generate QR code" stays disabled.
- **Actual:** the field becomes `ABC-1234` and "Generate QR code" is enabled, so a ticket can be issued for a plate the guard never typed.
- **Severity:** Medium. A ticket can carry the wrong plate number, which breaks the link between ticket and vehicle. It needs pasted or out-of-order input.
- **Priority:** P2.
- **Evidence:** `evidence/TC-21.png`
