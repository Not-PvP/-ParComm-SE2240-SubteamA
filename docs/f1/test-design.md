# Formative 1 – Test design (Group 1, Subteam A)

Techniques: equivalence partitioning (EP), boundary value analysis (BVA), decision tables (DT). All test data is fixed and comes from `scripts/seed-test-data.ts` (see `test-data-setup.md`). Passwords are never written here. `<GUARD_PW>`, `<ADMIN_PW>` and `<NOROLE_PW>` are the `SEED_*_PASSWORD` values in each member's `.env.local`.

## Equivalence partitioning

| EP-ID | Input / condition | Partition | Valid / Invalid | Representative test data | Expected behaviour (from code) | REQ |
|---|---|---|---|---|---|---|
| EP-01 | Login credentials | Registered guard email + correct password | Valid | `guard@cpu.edu.ph` / `<GUARD_PW>` | Redirect to `/guard` | REQ-01, REQ-03 |
| EP-02 | Login credentials | Registered admin email + correct password | Valid | `admin@cpu.edu.ph` / `<ADMIN_PW>` | Redirect to `/admin/dashboard` | REQ-01, REQ-03 |
| EP-03 | Login credentials | Registered email with no role + correct password | Valid credentials, no role | `norole@cpu.edu.ph` / `<NOROLE_PW>` | "This account is not registered as guard or admin staff." | REQ-10 |
| EP-04 | Login credentials | Registered email + wrong password | Invalid | `guard@cpu.edu.ph` / `WrongPass-000` | "Invalid credentials. Please try again." | REQ-02 |
| EP-05 | Login credentials | Unregistered email | Invalid | `nobody@cpu.edu.ph` / `WrongPass-000` | "Invalid credentials. Please try again." | REQ-02 |
| EP-06 | Login credentials | Empty password | Invalid | `guard@cpu.edu.ph` / (empty) | Browser blocks submit ("Please fill out this field.") | REQ-02 |
| EP-07 | Login credentials | Malformed email (no `@`) | Invalid | `guard.cpu.edu.ph` / `<GUARD_PW>` | Browser blocks submit (email format message) | REQ-02 |
| EP-08 | Login email case | Role email typed in upper case | Valid | `GUARD@CPU.EDU.PH` / `<GUARD_PW>` | Redirect to `/guard` (email is lower-cased) | REQ-03 |
| EP-09 | Plate | Exact format, upper case | Valid | type `ABC1234` | Field shows `ABC-1234`, button enabled | REQ-05 |
| EP-10 | Plate | Lower case letters | Valid | type `abc1234` | Field shows `ABC-1234` | REQ-05 |
| EP-11 | Plate | Space instead of dash | Valid | type `ABC 1234` | Field shows `ABC-1234` | REQ-05 |
| EP-12 | Plate | Too few digits | Invalid | type `ABC123` | Field shows `ABC-123`, button disabled | REQ-05 |
| EP-13 | Plate | Too few letters | Invalid | type `AB1234` | Field shows `AB`, digits dropped, button disabled | REQ-05 |
| EP-14 | Plate | Characters outside A–Z/0–9 | Invalid | type `ÑBC1234` | `Ñ` removed, field shows `BC`, button disabled | REQ-05 |
| EP-15 | Plate | Empty | Invalid | (nothing) | Button disabled, no ticket | REQ-05 |
| EP-16 | Plate | Digits before letters (pasted) | Invalid by spec | paste `1234ABC` | Should not become a different, valid plate. **Code reorders it to `ABC-1234` (suspected bug)** | REQ-05 |
| EP-17 | Ticket age at scan | Younger than 12 h | Valid | `TEST-FRESH` (age 0) | Scan accepted | REQ-07 |
| EP-18 | Ticket age at scan | 12 h or older | Invalid | `TEST-AGE-1230` (age 12:30) | "This QR ticket has expired. Generate a new ticket." | REQ-07 |
| EP-19 | Ticket age at scan | Older than 12 h, no `expiresAt` field | Invalid by spec | `TEST-NO-EXPIRY` (age 13:00) | Should be expired. **Code skips the check and accepts it (suspected bug)** | REQ-07 |
| EP-20 | Lot percent full | 0–59 % | Valid | Lot A 59/100 | Pill "Available" | REQ-08 |
| EP-21 | Lot percent full | 60–84 % | Valid | Lot B 60/100 | Pill "Limited" | REQ-08 |
| EP-22 | Lot percent full | 85–100 % | Valid | Lot C 85/100 | Pill "Full" | REQ-08 |
| EP-23 | Lot capacity | Capacity 0 | Invalid data | Lot A 0/0 (console edit) | Code shows 0 % "Available". **Suspected bug: a lot with no spaces is shown as Available** | REQ-08 |
| EP-24 | Session on a gated page | Not signed in | Invalid | open `/guard` signed out | Redirect to `/login-page` | REQ-04 |
| EP-25 | Session on a gated page | Signed in with the wrong role | Invalid | admin opens `/guard` | Redirect to `/login-page` | REQ-04 |
| EP-26 | Session on a gated page | Signed in with the right role | Valid | guard opens `/guard` | Page shown | REQ-04 |

## Boundary value analysis

| BVA-ID | Boundary | Value | Side | Test data | Expected (from code) | REQ |
|---|---|---|---|---|---|---|
| BVA-01 | Plate digit count = 4 | 3 digits | Below | type `ABC123` | `ABC-123`, button disabled | REQ-05 |
| BVA-02 | Plate digit count = 4 | 4 digits | On | type `ABC1234` | `ABC-1234`, button enabled | REQ-05 |
| BVA-03 | Plate digit count = 4 | 5 digits | Above | type `ABC12345` | 5th digit ignored, field stays `ABC-1234` (max 8 chars) | REQ-05 |
| BVA-04 | Plate letter count = 3 | 2 letters | Below | type `AB1234` | `AB`, digits dropped, disabled | REQ-05 |
| BVA-05 | Plate letter count = 3 | 3 letters | On | type `ABC1234` | `ABC-1234`, enabled | REQ-05 |
| BVA-06 | Plate letter count = 3 | 4 letters | Above | type `ABCD1234` | 4th letter ignored, field becomes `ABC-1234` | REQ-05 |
| BVA-07 | `parsePlate` min length 3 | 2 chars | Below | `parsePlate("AB")` | `TOO_SHORT`, "Plate number is too short." (unit level, Formative 2; cannot be reached in the UI) | REQ-05 |
| BVA-08 | `parsePlate` min length 3 | 3 chars | On | `parsePlate("ABC")` | `INVALID_FORMAT` (unit level, Formative 2) | REQ-05 |
| BVA-09 | Ticket age = 12 h | 11:59:59 | Below | `TEST-EXP-115959` | Valid (`expiresAt` is 1 s in the future) | REQ-07 |
| BVA-10 | Ticket age = 12 h | 12:00:00 | On | `TEST-EXP-120000` | **Expired**: `expiresAt <= Date.now()` is true when they are equal (`lib/services/db.ts:127`) | REQ-07 |
| BVA-11 | Ticket age = 12 h | 12:00:01 | Above | `TEST-EXP-120001` | Expired | REQ-07 |
| BVA-12 | Ticket age = 12 h (manual margin) | 11:30:00 | Below | `TEST-AGE-1130`, scanned within 30 min of seeding | Accepted | REQ-07 |
| BVA-13 | Ticket age = 12 h (manual margin) | 12:30:00 | Above | `TEST-AGE-1230` | Expired | REQ-07 |
| BVA-14 | Limited threshold 60 % | 59 % | Below | Lot A 59/100 | Available | REQ-08 |
| BVA-15 | Limited threshold 60 % | 60 % | On | Lot B 60/100 | Limited | REQ-08 |
| BVA-16 | Full threshold 85 % | 84 % | Below | Lot B set to 84/100 | Limited | REQ-08 |
| BVA-17 | Full threshold 85 % | 85 % | On | Lot C 85/100 | Full | REQ-08 |
| BVA-18 | Range minimum 0 % | 0 % | On | Lot A set to 0/100 | Available, 100 free | REQ-08 |
| BVA-19 | Range maximum 100 % | 100 % | On | Lot C set to 100/100 | Full, 0 free | REQ-08 |
| BVA-20 | Rounding at 60 % | 59.5 % | Below (rounds up) | Lot A set to 119/200 | `Math.round` gives 60, so Limited | REQ-08 |
| BVA-21 | Rounding at 60 % | 59.0 % | Below | Lot A set to 118/200 | 59, so Available | REQ-08 |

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
| Test data | `guard@cpu.edu.ph` / `WrongPass-000` | `admin@cpu.edu.ph` / `<ADMIN_PW>` | `guard@cpu.edu.ph` / `<GUARD_PW>` | `norole@cpu.edu.ph` / `<NOROLE_PW>` |

Note on R4: the code shows the message but never calls `signOut`, so the no-role user stays signed in to Firebase. See suspected bug B-03.

## Decision table 2: access to gated pages (REQ-04)

Sources: `components/RequireGuard.tsx:16-21`, `src/app/(auth)/guard/page.tsx:29-31`, `src/app/(auth)/admin/dashboard/page.tsx:69-72`.

| Condition / Action | R5 | R6 | R7 | R8 | R9 | R10 | R11 | R12 |
|---|---|---|---|---|---|---|---|---|
| C1 Session | none | none | guard | guard | admin | admin | no-role | no-role |
| C2 Page opened | guard page | `/admin/dashboard` | guard page | `/admin/dashboard` | guard page | `/admin/dashboard` | guard page | `/admin/dashboard` |
| A1 Page shown | | | X | | | X | | |
| A2 Redirect to `/login-page` | X | X | | X | X | | X | X |
