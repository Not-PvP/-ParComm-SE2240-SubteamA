/**
 * Seed the Firebase TEST project with fixed data for SE 2240 Formative 1
 * (Group 1, Subteam A: login and roles, QR generator, guard dashboard).
 *
 * Run from the repo root:   npx tsx scripts/seed-test-data.ts
 *
 * Reads the Firebase web config and the seed accounts from .env.local (or the
 * shell environment). Nothing secret is hardcoded here. See
 * docs/f1/test-data-setup.md for the variables, the Firestore rules this needs,
 * and what every seeded record is for.
 *
 * Safe to re-run: lots and tickets use fixed document IDs, so a re-run resets
 * them to the values below. Accounts that already exist are signed in instead.
 */
import { existsSync } from "node:fs";
import { initializeApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  type Auth,
} from "firebase/auth";
import { Timestamp, doc, getFirestore, setDoc, writeBatch } from "firebase/firestore";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

// --- Config ------------------------------------------------------------------

const required = (name: string): string => {
  const value = process.env[name]?.trim();
  if (!value) {
    console.error(`Missing env var ${name}. Add it to .env.local or the shell.`);
    process.exit(1);
  }
  return value;
};

const firebaseConfig = {
  apiKey: required("NEXT_PUBLIC_FIREBASE_API_KEY"),
  authDomain: required("NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN"),
  projectId: required("NEXT_PUBLIC_FIREBASE_PROJECT_ID"),
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: required("NEXT_PUBLIC_FIREBASE_APP_ID"),
};

// Lab rule: never seed production. The test project id contains "test".
if (!firebaseConfig.projectId.includes("test")) {
  console.error(
    `Refusing to seed project "${firebaseConfig.projectId}": its id does not contain "test".`
  );
  process.exit(1);
}

// The app gives roles by exact email, not by a role document:
//   src/app/(auth)/login-page/page.tsx  ROLE_HOME
//   src/app/(auth)/guard/page.tsx and components/RequireGuard.tsx
//   src/app/(auth)/admin/dashboard/page.tsx
const APP_GUARD_EMAIL = "guard@cpu.edu.ph";
const APP_ADMIN_EMAIL = "admin@cpu.edu.ph";

type SeedAccount = { label: string; email: string; password: string };

const account = (label: string, prefix: string, mustBe?: string): SeedAccount => {
  const email = required(`${prefix}_EMAIL`).toLowerCase();
  const password = required(`${prefix}_PASSWORD`);
  if (mustBe && email !== mustBe) {
    console.error(
      `${prefix}_EMAIL must be ${mustBe}: the app only treats that exact email as ${label}.`
    );
    process.exit(1);
  }
  if (password.length < 6) {
    console.error(`${prefix}_PASSWORD must be at least 6 characters (Firebase Auth minimum).`);
    process.exit(1);
  }
  return { label, email, password };
};

const noRole = account("no-role", "SEED_NOROLE");
const admin = account("admin", "SEED_ADMIN", APP_ADMIN_EMAIL);
const guard = account("guard", "SEED_GUARD", APP_GUARD_EMAIL);

if (noRole.email === APP_GUARD_EMAIL || noRole.email === APP_ADMIN_EMAIL) {
  console.error("SEED_NOROLE_EMAIL must not be the guard or admin email.");
  process.exit(1);
}

// --- Fixed test data ---------------------------------------------------------

/**
 * Capacity 100 makes "percent full" equal to `occupied`, so the status
 * thresholds in lib/parkingStatus.ts (>= 60 Limited, >= 85 Full) can be read
 * straight off the card. Testers change `occupied` in the Firestore console
 * for the other boundary values.
 */
const LOTS = [
  { id: "TEST-LOT-A", name: "Test Lot A", occupied: 59, capacity: 100 }, // 59% Available
  { id: "TEST-LOT-B", name: "Test Lot B", occupied: 60, capacity: 100 }, // 60% Limited
  { id: "TEST-LOT-C", name: "Test Lot C", occupied: 85, capacity: 100 }, // 85% Full
] as const;

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const TWELVE_HOURS = 12 * HOUR; // same constant as createParkingTicket in lib/services/db.ts

type TicketSeed = {
  qrId: string;
  plate: string;
  /** Ticket age at the moment this script runs. */
  ageMs: number;
  status?: "Not Parked" | "Parked";
  location?: string;
  /** false = write the ticket without expiresAt, like tickets made before expiry existed. */
  withExpiry?: boolean;
};

const TICKETS: TicketSeed[] = [
  // Exact boundary, ages measured at seed time. expiresAt = createdAt + 12 h.
  { qrId: "TEST-EXP-115959", plate: "TST-0001", ageMs: TWELVE_HOURS - SECOND },
  { qrId: "TEST-EXP-120000", plate: "TST-0002", ageMs: TWELVE_HOURS },
  { qrId: "TEST-EXP-120001", plate: "TST-0003", ageMs: TWELVE_HOURS + SECOND },
  // Wide margins a person can scan by hand.
  { qrId: "TEST-FRESH", plate: "TST-0004", ageMs: 0 },
  { qrId: "TEST-AGE-1130", plate: "TST-0005", ageMs: 11 * HOUR + 30 * MINUTE },
  { qrId: "TEST-AGE-1230", plate: "TST-0006", ageMs: 12 * HOUR + 30 * MINUTE },
  // Edge cases for suspected bugs.
  { qrId: "TEST-NO-EXPIRY", plate: "TST-0007", ageMs: 13 * HOUR, withExpiry: false },
  {
    qrId: "TEST-PARKED-EXPIRED",
    plate: "TST-0008",
    ageMs: 13 * HOUR,
    status: "Parked",
    location: "TEST-LOT-C",
  },
  {
    qrId: "TEST-PARKED-VALID",
    plate: "TST-0009",
    ageMs: 1 * HOUR,
    status: "Parked",
    location: "TEST-LOT-C",
  },
];

// --- Helpers -----------------------------------------------------------------

const ensureAccount = async (auth: Auth, { label, email, password }: SeedAccount) => {
  try {
    await createUserWithEmailAndPassword(auth, email, password);
    console.log(`  created ${label} account ${email}`);
  } catch (err) {
    if ((err as { code?: string }).code !== "auth/email-already-in-use") throw err;
    await signInWithEmailAndPassword(auth, email, password);
    console.log(`  ${label} account ${email} already exists, signed in`);
  }
};

const formatAge = (ms: number): string => {
  const total = Math.round(ms / SECOND);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
};

// --- Main --------------------------------------------------------------------

const main = async () => {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);

  console.log(`Seeding Firebase project ${firebaseConfig.projectId}`);

  console.log("Accounts (Email/Password provider):");
  // Guard last, so the Firestore writes below run as the guard, like the app does.
  await ensureAccount(auth, noRole);
  await signOut(auth);
  await ensureAccount(auth, admin);
  await signOut(auth);
  await ensureAccount(auth, guard);

  const seededAt = Date.now();
  const batch = writeBatch(db);

  for (const lot of LOTS) {
    batch.set(doc(db, "parking_areas", lot.id), {
      name: lot.name,
      occupied: lot.occupied,
      capacity: lot.capacity,
    });
  }

  for (const t of TICKETS) {
    const createdAt = seededAt - t.ageMs;
    batch.set(doc(db, "tickets", t.qrId), {
      qrId: t.qrId,
      plate_number: t.plate,
      status: t.status ?? "Not Parked",
      location: t.location ?? "",
      time_stamp: Timestamp.fromMillis(createdAt),
      ...(t.withExpiry === false ? {} : { expiresAt: Timestamp.fromMillis(createdAt + TWELVE_HOURS) }),
    });
  }

  await batch.commit();

  // A marker so testers can see when the expiry boundary tickets were seeded.
  await setDoc(doc(db, "test_meta", "seed"), {
    seededAt: Timestamp.fromMillis(seededAt),
    seededBy: guard.email,
  });

  await signOut(auth);

  console.log("\nparking_areas:");
  for (const lot of LOTS) {
    console.log(`  ${lot.id.padEnd(14)} ${lot.occupied}/${lot.capacity}`);
  }

  console.log(`\ntickets (seeded at ${new Date(seededAt).toLocaleString()}):`);
  for (const t of TICKETS) {
    const expiry =
      t.withExpiry === false
        ? "no expiresAt"
        : `expiresAt ${new Date(seededAt - t.ageMs + TWELVE_HOURS).toLocaleTimeString()}`;
    console.log(
      `  ${t.qrId.padEnd(20)} ${t.plate}  age ${formatAge(t.ageMs)}  ${(t.status ?? "Not Parked").padEnd(10)}  ${expiry}`
    );
  }

  console.log("\nDone. To show a seeded ticket as a QR code, sign in as the guard and open:");
  console.log("  /guard/vehicle-tracking/generate/result?plate=TST-0004&ticketId=TEST-FRESH");
  process.exit(0);
};

main().catch((err) => {
  console.error("Seeding failed:", (err as { code?: string }).code ?? "", err);
  process.exit(1);
});
