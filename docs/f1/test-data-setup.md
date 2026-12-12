# Formative 1 – Test data setup (Group 1, Subteam A)

Scope: login and roles, QR generator, guard dashboard. All data goes to the Firebase **test** project in `.env.local`, never production.

## What the app needs

### Firebase Auth

- Provider: **Email/Password** only (`signInWithEmailAndPassword`, `lib/authResult.ts:11`). The app has no Google sign-in.
- **Roles come from the email address, not from Firestore.** No collection stores roles.
  - Login redirect: `ROLE_HOME` maps `admin@cpu.edu.ph` to `/admin/dashboard` and `guard@cpu.edu.ph` to `/guard` (`src/app/(auth)/login-page/page.tsx:10-13`, used at line 38).
  - Guard pages allow only `guard@cpu.edu.ph` (`src/app/(auth)/guard/page.tsx:29-31`, `components/RequireGuard.tsx:16`).
  - The admin dashboard allows only `admin@cpu.edu.ph` (`src/app/(auth)/admin/dashboard/page.tsx:69-72`).
- So the guard account **must** be `guard@cpu.edu.ph` and the admin account **must** be `admin@cpu.edu.ph`. Any other email works as the "no role" account. We use `norole@cpu.edu.ph`.

### Firestore collections

| Collection | Doc ID | Fields the app reads/writes | Written by | Source |
|---|---|---|---|---|
| `parking_areas` | lot id (any string) | `name` (string), `occupied` (number), `capacity` (number) | scanner (`occupied` ± 1), admin capacity editor | `lib/services/db.ts:56-81`, `:151-160`, `:214-218`; `lib/types/schema.ts:14-19` |
| `tickets` | auto id (generator) | `qrId` (string, `GUEST-` + 6 digits), `plate_number` (string), `status` (`"Not Parked"` / `"Parked"` / `"Exited"`), `location` (lot id or `""`), `time_stamp` (server Timestamp), `expiresAt` (Timestamp = creation + 12 h) | generator, scanner | `lib/services/db.ts:84-95`, `:109-169` |
| `activity_log` | auto id | `qrId`, `plate_number`, `status`, `location`, `time_stamp`, `parked_at`, `exited_at` | generator, scanner (admin feed, Subteam B) | `lib/services/db.ts:100-106`, `:172-212` |

The scanner finds a ticket by `qrId` field, not by doc ID (`lib/services/db.ts:115`). The seed script stores seeded tickets with doc ID = `qrId` so they are easy to find in the console.

The seed script also writes `test_meta/seed` (`seededAt`). The app never reads it; it records when the expiry tickets were created.

## Environment variables

Add these to `.env.local`. It is git-ignored (`.gitignore:34`, `.env*`). Never put the passwords anywhere else.

```bash
SEED_GUARD_EMAIL="guard@cpu.edu.ph"
SEED_GUARD_PASSWORD="<choose one, min 6 chars>"
SEED_ADMIN_EMAIL="admin@cpu.edu.ph"
SEED_ADMIN_PASSWORD="<choose one, min 6 chars>"
SEED_NOROLE_EMAIL="norole@cpu.edu.ph"
SEED_NOROLE_PASSWORD="<choose one, min 6 chars>"
```

Next.js exposes only `NEXT_PUBLIC_*` variables to the browser, so the `SEED_*` values stay out of the app bundle.

## One-time Firebase console setup (test project)

1. Authentication > Sign-in method: enable **Email/Password**.
2. Firestore Database: create the database.
3. Firestore > Rules: publish the rules below.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // /user (student view) reads lots without signing in.
    match /parking_areas/{id} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /tickets/{id} {
      allow read, write: if request.auth != null;
    }
    match /activity_log/{id} {
      allow read, write: if request.auth != null;
    }
    match /test_meta/{id} {
      allow read, write: if request.auth != null;
    }
  }
}
```

These rules match what the app needs today. The app does all writes from the browser with the client SDK and checks roles only in page code. So **any** signed-in account, including the no-role account, can write tickets and lots. That is a suspected bug (see `suspected-bugs.md`), not something these rules fix.

## Run the seed

```bash
npm install                              # node_modules is not installed yet
npx tsx scripts/seed-test-data.ts        # npx downloads tsx the first time
```

The script stops if the project id does not contain `test`, if the guard/admin emails are not the exact role emails, or if a password is shorter than 6 characters. Re-running it is safe. It resets the lots and seeded tickets to the values below. Existing accounts are signed in, not re-created.

**Re-run the seed before each test session**, and before TC groups whose precondition says "fresh seed". Scans and console edits change `occupied` and ticket status.

## Seeded data

### Accounts

| Account | Email | Role in app |
|---|---|---|
| Guard | `guard@cpu.edu.ph` | `/guard` and all guard pages |
| Admin | `admin@cpu.edu.ph` | `/admin/dashboard` |
| No role | `norole@cpu.edu.ph` | none (valid credentials, no role) |

### `parking_areas` (capacity 100, so percent full = `occupied`)

| Doc ID | name | occupied | capacity | Shown as |
|---|---|---|---|---|
| `TEST-LOT-A` | Test Lot A | 59 | 100 | 41 free, 59% Available |
| `TEST-LOT-B` | Test Lot B | 60 | 100 | 40 free, 60% Limited |
| `TEST-LOT-C` | Test Lot C | 85 | 100 | 15 free, 85% Full |

Campus totals: 204 / 300 = 68%, "Campus limited · 68% full", campus open 96 of 300.

### `tickets` (age measured when the script runs; `expiresAt` = creation + 12 h)

| qrId | plate_number | Age at seed | status | Purpose |
|---|---|---|---|---|
| `TEST-EXP-115959` | TST-0001 | 11:59:59 | Not Parked | BVA just below 12 h. Valid for only 1 second after seeding. |
| `TEST-EXP-120000` | TST-0002 | 12:00:00 | Not Parked | BVA exactly 12 h. Expired, because the code uses `<=`. |
| `TEST-EXP-120001` | TST-0003 | 12:00:01 | Not Parked | BVA just above 12 h. Expired. |
| `TEST-FRESH` | TST-0004 | 00:00:00 | Not Parked | Valid ticket, for 12 h after seeding |
| `TEST-AGE-1130` | TST-0005 | 11:30:00 | Not Parked | Valid for 30 min after seeding |
| `TEST-AGE-1230` | TST-0006 | 12:30:00 | Not Parked | Expired |
| `TEST-NO-EXPIRY` | TST-0007 | 13:00:00 | Not Parked | No `expiresAt` field (legacy ticket) |
| `TEST-PARKED-EXPIRED` | TST-0008 | 13:00:00 | Parked in TEST-LOT-C | Expired ticket on a car that is still parked |
| `TEST-PARKED-VALID` | TST-0009 | 01:00:00 | Parked in TEST-LOT-C | Control case for exit |

**About the 1-second boundary.** A person cannot scan at an exact second. By hand we can show that `TEST-EXP-120000` and `TEST-EXP-120001` are rejected, and check the stored `expiresAt` values in the console. `TEST-EXP-115959` is valid only during the first second after seeding. The real `<` vs `<=` check is proved by the code (`lib/services/db.ts:127`) and will be automated with a fixed clock in Formative 2.

### Showing a seeded ticket as a QR code

The result page builds the QR from the URL and does not look the ticket up (`src/app/(auth)/guard/vehicle-tracking/generate/result/page.tsx:54-55, 91`). Sign in as the guard on a second device (or a laptop) and open:

```
http://localhost:3000/guard/vehicle-tracking/generate/result?plate=TST-0004&ticketId=TEST-FRESH
```

Then change `ticketId` and `plate` for each seeded ticket. Scan that screen with the phone running `/guard/vehicle-tracking/scan`. On a phone the camera needs HTTPS or localhost (`scan/page.tsx:91-92`). If the phone cannot reach `localhost`, use a tunnel, or print or save the QR images first.
