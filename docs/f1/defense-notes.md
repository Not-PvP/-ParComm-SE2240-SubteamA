# Formative 1 – Defense notes (Group 1, Subteam A)

Plain-language reasons for our three strongest test designs. Every member should be able to explain these.

## 1. The 12-hour expiry boundary (BVA-06, EP-16, EP-17; TC-25, TC-23, TC-24)

**The rule in the code.** When a guard makes a ticket, the app stores `expiresAt` = now + 12 hours (`lib/services/db.ts:86`). When a ticket is scanned, the app rejects it if `expiresAt <= now` (`lib/services/db.ts:127`).

**Why a boundary test.** Bugs gather at edges. The usual mistake is writing `<` where `<=` was meant, or the other way round. That only changes the result at the exact moment the ticket turns 12 hours old. A ticket 3 hours old or 20 hours old passes with either operator, so those tests prove nothing about the edge.

**Why these three values.** We test one value on each side of the edge and one on it:

- 11:59:59 old, just below: must still be valid.
- 12:00:00 old, on the edge: this is the value that tells `<` from `<=`. With `<=`, which our code uses, the ticket is **expired**. With `<` it would still be valid for that instant.
- 12:00:01 old, just above: must be expired.

We use 1 second because it is the smallest step a person can reason about. Firestore timestamps are finer, but a person cannot tell anything smaller apart.

**What we run by hand.** A person cannot scan at an exact second. By hand we scan the 12:00:00 ticket (TC-25), which stays expired whenever it is scanned. We also scan one ticket from each side of the partition: a fresh ticket (TC-23, EP-16) and a 12:30 ticket (TC-24, EP-17). The 11:59:59 and 12:00:01 values need a fixed clock, so they are automated in Formative 2. The console check that the seeded `expiresAt` values are exactly 1 second apart is draft TC-45 in `extra-test-cases.md`.

**What we found.** The edge is handled, but two partitions are not: a ticket with no `expiresAt` never expires (B-02), and an expired ticket blocks a car from exiting (B-01).

## 2. The role redirect decision table (R1 to R4; TC-01, TC-02, TC-03, TC-05)

**The rule in the code.** After "Log in", the app first asks Firebase whether the email and password are correct. If they are, it looks up the lower-cased email in a fixed list: `admin@cpu.edu.ph` goes to `/admin/dashboard`, `guard@cpu.edu.ph` goes to `/guard`, and anyone else gets "This account is not registered as guard or admin staff." (`src/app/(auth)/login-page/page.tsx:10-13, 30-44`).

**Why a decision table.** The outcome depends on a combination of conditions (correct password? admin email? guard email?), not on one input. A decision table lists every combination, so none can be forgotten. Three yes/no conditions give 8 combinations. Most of them collapse:

- If the password is wrong, the email list does not matter. That is one rule, R1.
- An email cannot be both admin and guard, so that combination is impossible.
- That leaves 4 rules: wrong credentials (R1), admin (R2), guard (R3), and valid but no role (R4).

**Why R4 matters most.** The happy paths (R2, R3) are the ones developers try themselves. R4, a real account that is not staff, is easy to forget, and it is where we found a bug: the app shows the message but leaves the user signed in (B-03). That is why we added the no-role seed account.

**The upper-case email check (draft TC-03 in `extra-test-cases.md`).** The code lower-cases the email before the lookup. Typing `GUARD@CPU.EDU.PH` checks that this works. Without it, a guard who types in capitals would be wrongly refused. It was cut from the Formative 1 run, but it is a good candidate for automation.

## 3. Plate number partitions and boundaries (EP-12 to EP-15, BVA-01, BVA-02; TC-16 to TC-21)

**The rule in the code.** A plate must be exactly 3 letters, a dash and 4 digits (`/^[A-Z]{3}-[0-9]{4}$/`, `lib/plate.ts:24`). The input box also reformats every keystroke: it upper-cases, keeps only letters and digits, keeps the first 3 letters and the first 4 digits, and adds the dash (`lib/plate.ts:40-56`). The button stays disabled until the plate is complete (`generate/page.tsx:173`).

**Why these partitions.** Equivalence partitioning says that inputs the code treats the same way need only one test each. From the code we see these groups:

- Valid: the exact format `ABC1234` (EP-12, TC-16).
- Invalid groups: too few digits `ABC123` (EP-13, TC-17) and too few letters `AB1234` (EP-14, TC-19). Each fails for a different reason, so each needs its own test.
- The "wrong order" group, `1234ABC` pasted (EP-15, TC-21). The code turns it into `ABC-1234`, a plate the guard never typed. That is a suspected bug (B-07).
- Lower case, a space instead of the dash, characters outside A–Z/0–9 (`Ñ`) and empty input are further partitions. They were cut from the Formative 1 run and are in `extra-test-cases.md` (draft EP-10, EP-11, EP-14, EP-15).

**Why these boundaries.** The format has two counts: 3 letters and 4 digits. For each count we test one below, exactly on, and one above:

- Digits: 3 (`ABC-123`, disabled), 4 (`ABC-1234`, enabled), 5 (the 5th digit is ignored).
- Letters: 2 (`AB`, disabled), 3 (enabled), 4 (the 4th letter is ignored).

The "above" values check that the box caps the input instead of accepting a 9-character plate.

**Why some checks are not in the browser tests.** The `parsePlate` messages "Plate number is required." and "Plate number is too short." cannot appear in the UI, because the button is disabled first. We keep them as draft BVA-07 and draft BVA-08 in `extra-test-cases.md` for unit tests in Formative 2, and we can explain why they are not in the hand-run cases.
