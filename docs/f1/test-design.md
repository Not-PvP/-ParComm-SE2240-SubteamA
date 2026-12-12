# Formative 1 – Test design (Group 1, Subteam A)

Techniques: equivalence partitioning (EP), boundary value analysis (BVA), decision tables (DT). Partitions and boundaries cut from the first draft are in `extra-test-cases.md`. All test data is fixed and comes from `scripts/seed-test-data.ts` (see `test-data-setup.md`). Passwords are never written here. `<GUARD_PW>`, `<ADMIN_PW>` and `<NOROLE_PW>` are the `SEED_*_PASSWORD` values in each member's `.env.local`.

## Equivalence partitioning

| EP-ID | Input / condition | Partition | Valid / Invalid | Representative test data | Expected behaviour (from code) | REQ |
|---|---|---|---|---|---|---|
| EP-01 | Login credentials | Registered guard email + correct password | Valid | `guard@cpu.edu.ph` / `<GUARD_PW>` | Redirect to `/guard` | REQ-01, REQ-03 |
| EP-02 | Login credentials | Registered admin email + correct password | Valid | `admin@cpu.edu.ph` / `<ADMIN_PW>` | Redirect to `/admin/dashboard` | REQ-01, REQ-03 |
| EP-03 | Login credentials | Registered email with no role + correct password | Valid credentials, no role | `norole@test.com` / `<NOROLE_PW>` | "This account is not registered as guard or admin staff." | REQ-10 |
| EP-04 | Login credentials | Registered email + wrong password | Invalid | `guard@cpu.edu.ph` / `WrongPass-000` | "Invalid credentials. Please try again." | REQ-02 |
| EP-05 | Login credentials | Malformed email (no `@`) | Invalid | `guard.cpu.edu.ph` / `<GUARD_PW>` | Browser blocks submit (email format message) | REQ-02 |
| EP-06 | Session on a gated page | Not signed in | Invalid | open `/guard` signed out | Redirect to `/login-page` | REQ-04 |
| EP-07 | Session on a gated page | Signed in with the wrong role | Invalid | admin opens `/guard` | Redirect to `/login-page` | REQ-04 |
| EP-08 | Lot percent full | 0–59 % | Valid | Lot A 59/100 | Pill "Available" | REQ-08 |
| EP-09 | Lot percent full | 60–84 % | Valid | Lot B 60/100 | Pill "Limited" | REQ-08 |
| EP-10 | Lot percent full | 85–100 % | Valid | Lot C 85/100 | Pill "Full" | REQ-08 |
| EP-11 | Lot capacity | Capacity 0 | Invalid data | Lot A 0/0 (console edit) | Code shows 0 % "Available". **Suspected bug: a lot with no spaces is shown as Available** | REQ-08 |
| EP-12 | Plate | Exact format, upper case | Valid | type `ABC1234` | Field shows `ABC-1234`, button enabled | REQ-05 |
| EP-13 | Plate | Too few digits | Invalid | type `ABC123` | Field shows `ABC-123`, button disabled | REQ-05 |
| EP-14 | Plate | Too few letters | Invalid | type `AB1234` | Field shows `AB`, digits dropped, button disabled | REQ-05 |
| EP-15 | Plate | Digits before letters (pasted) | Invalid by spec | paste `1234ABC` | Should not become a different, valid plate. **Code reorders it to `ABC-1234` (suspected bug)** | REQ-05 |
| EP-16 | Ticket age at scan | Younger than 12 h | Valid | `TEST-FRESH` (age 0) | Scan accepted | REQ-07 |
| EP-17 | Ticket age at scan | 12 h or older | Invalid | `TEST-AGE-1230` (age 12:30) | "This QR ticket has expired. Generate a new ticket." | REQ-07 |
| EP-18 | Ticket age at scan | Older than 12 h, no `expiresAt` field | Invalid by spec | `TEST-NO-EXPIRY` (age 13:00) | Should be expired. **Code skips the check and accepts it (suspected bug)** | REQ-07 |

## Boundary value analysis

| BVA-ID | Boundary | Below | On | Above | Expected (from code) | REQ |
|---|---|---|---|---|---|---|
| BVA-01 | Plate digit count = 4 | type `ABC123` | type `ABC1234` | type `ABC12345` | Below: `ABC-123`, button disabled. On: `ABC-1234`, button enabled. Above: 5th digit ignored, field stays `ABC-1234` (max 8 chars). | REQ-05 |
| BVA-02 | Plate letter count = 3 | type `AB1234` | type `ABC1234` | type `ABCD1234` | Below: `AB`, digits dropped, disabled. On: `ABC-1234`, enabled. Above: 4th letter ignored, field becomes `ABC-1234`. | REQ-05 |
| BVA-03 | Limited threshold 60 % | Lot A 59/100 | Lot B 60/100 | – | Below: Available. On: Limited. | REQ-08 |
| BVA-04 | Full threshold 85 % | Lot B set to 84/100 | Lot C 85/100 | – | Below: Limited. On: Full. | REQ-08 |
| BVA-05 | Rounding near 60 % | Lot A set to 119/200 (59.5 %) | – | – | `Math.round` gives 60, so Limited. | REQ-08 |
| BVA-06 | Ticket age = 12 h | `TEST-EXP-115959` (11:59:59), Formative 2 | `TEST-EXP-120000` (12:00:00) | `TEST-EXP-120001` (12:00:01), Formative 2 | Below: valid (`expiresAt` 1 s in the future). On: **expired**, because `expiresAt <= Date.now()` is true when they are equal (`lib/services/db.ts:127`). Above: expired. Below and above need a fixed clock, so they are automated in Formative 2. | REQ-07 |

## Decision table 1: role redirect after "Log in" (REQ-02, REQ-03, REQ-10)

Source: `src/app/(auth)/login-page/page.tsx:30-44`. The combination "email is both admin and guard" is impossible and is left out.

| Condition / Action | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| C1 Firebase accepts email + password | N | Y | Y | Y |
| C2 Email (lower-cased) = `admin@cpu.edu.ph` | – | Y | N | N |
| C3 Email (lower-cased) = `guard@cpu.edu.ph` | – | N | Y | N |
| A1 Show "Invalid credentials. Please try again." | X | | | |
| A2 Go to `/admin/dashboard` | | X | | |
| A3 Go to `/guard` | | | X | |
| A4 Show "This account is not registered as guard or admin staff." | | | | X |
| A5 Stay on `/login-page` | X | | | X |
| Test data | `guard@cpu.edu.ph` / `WrongPass-000` | `admin@cpu.edu.ph` / `<ADMIN_PW>` | `guard@cpu.edu.ph` / `<GUARD_PW>` | `norole@test.com` / `<NOROLE_PW>` |

Note on R4: the code shows the message but never calls `signOut`, so the no-role user stays signed in to Firebase. See suspected bug B-03.

## Decision table 2: access to gated pages (REQ-04)

Sources: `components/RequireGuard.tsx:16-21`, `src/app/(auth)/guard/page.tsx:29-31`, `src/app/(auth)/admin/dashboard/page.tsx:69-72`.

| Condition / Action | R5 | R6 | R7 | R8 | R9 | R10 | R11 | R12 |
|---|---|---|---|---|---|---|---|---|
| C1 Session | none | none | guard | guard | admin | admin | no-role | no-role |
| C2 Page opened | guard page | `/admin/dashboard` | guard page | `/admin/dashboard` | guard page | `/admin/dashboard` | guard page | `/admin/dashboard` |
| A1 Page shown | | | X | | | X | | |
| A2 Redirect to `/login-page` | X | X | | X | X | | X | X |
