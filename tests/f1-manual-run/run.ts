/**
 * Formative 1 – automated run of TC-01 to TC-22 (docs/f1/test-cases.md).
 *
 * Run from the repo root, with `npm run dev` already serving localhost:3000:
 *   npx tsx tests/f1-manual-run/run.ts
 *
 * - Reads accounts from the SEED_* variables in .env.local. Passwords are
 *   never printed or written; the password field is masked in screenshots.
 * - Firestore "console" steps run through the Firebase client SDK, signed in
 *   as the guard test account.
 * - Re-seeds with scripts/seed-test-data.ts before TC-11 and after TC-14.
 * - Writes screenshots to docs/f1/evidence/ and raw results to
 *   tests/f1-manual-run/results.json. Expected results are taken unchanged
 *   from test-cases.md; any difference is recorded as FAIL.
 */
import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium, type Browser, type BrowserContext, type Page } from "@playwright/test";
import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  updateDoc,
  where,
  type Firestore,
} from "firebase/firestore";

process.loadEnvFile(".env.local");

const BASE = "http://localhost:3000";
const EVIDENCE = "docs/f1/evidence";
mkdirSync(EVIDENCE, { recursive: true });

const env = (name: string) => {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name} in .env.local`);
  return v;
};
const GUARD = { email: env("SEED_GUARD_EMAIL"), password: env("SEED_GUARD_PASSWORD") };
const ADMIN = { email: env("SEED_ADMIN_EMAIL"), password: env("SEED_ADMIN_PASSWORD") };
const NOROLE = { email: env("SEED_NOROLE_EMAIL"), password: env("SEED_NOROLE_PASSWORD") };
const SECRETS = [GUARD.password, ADMIN.password, NOROLE.password];

type Result = { id: string; actual: string; pass: boolean; shots: string[]; time: string };
const results: Result[] = [];

/** Never let a password reach a log line or the results file. */
const scrub = (text: string) => SECRETS.reduce((t, s) => t.split(s).join("<redacted>"), text);

const now = () => new Date().toLocaleString("en-US", { hour12: false });

// --- Firestore (client SDK, signed in as guard) -------------------------------

let db: Firestore;
const initFirestore = async () => {
  const app = initializeApp(
    {
      apiKey: env("NEXT_PUBLIC_FIREBASE_API_KEY"),
      authDomain: env("NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN"),
      projectId: env("NEXT_PUBLIC_FIREBASE_PROJECT_ID"),
      appId: env("NEXT_PUBLIC_FIREBASE_APP_ID"),
    },
    "f1-runner"
  );
  await signInWithEmailAndPassword(getAuth(app), GUARD.email, GUARD.password);
  db = getFirestore(app);
};

const readLot = async (id: string) => {
  const snap = await getDoc(doc(db, "parking_areas", id));
  const d = snap.data() ?? {};
  return `${id} occupied=${d.occupied} capacity=${d.capacity}`;
};

const setLot = async (id: string, values: { occupied?: number; capacity?: number }) => {
  const before = await readLot(id);
  await updateDoc(doc(db, "parking_areas", id), values);
  const after = await readLot(id);
  return `Firestore before: ${before}; after: ${after}`;
};

const reseed = (label: string) => {
  console.log(`\n[seed] ${label}`);
  execSync("npx tsx scripts/seed-test-data.ts", { stdio: "ignore" });
};

// --- Browser helpers ------------------------------------------------------------

let browser: Browser;

/** Records every loading/status text that appears, even briefly, across client-side navigations. */
const WATCH_TEXTS = [
  "Signing in…",
  "Opening the guard console",
  "Verifying guard access",
  "Verifying admin access",
];

// Passed as a plain string on purpose: tsx compiles functions with __name()
// helpers that do not exist inside the page, which silently breaks the watcher.
// sessionStorage keeps the record across full-page navigations in the same tab.
const WATCH_SCRIPT = `(() => {
  const texts = ${JSON.stringify(WATCH_TEXTS)};
  const get = () => JSON.parse(sessionStorage.getItem("__f1_seen") || "[]");
  function check() {
    const t = document.documentElement ? document.documentElement.textContent || "" : "";
    const s = get();
    let changed = false;
    for (const x of texts) if (t.includes(x) && !s.includes(x)) { s.push(x); changed = true; }
    if (changed) sessionStorage.setItem("__f1_seen", JSON.stringify(s));
  }
  new MutationObserver(check).observe(document, { subtree: true, childList: true, characterData: true });
  document.addEventListener("DOMContentLoaded", check);
})();`;

const newContext = async (): Promise<BrowserContext> => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(WATCH_SCRIPT);
  return ctx;
};

const seen = async (page: Page): Promise<string[]> =>
  JSON.parse((await page.evaluate(() => sessionStorage.getItem("__f1_seen"))) ?? "[]");

/** Full-page screenshot with a URL + time banner; any password field is masked. */
const shot = async (page: Page, file: string) => {
  const url = page.url();
  const stamp = now();
  await page.evaluate(
    ({ url, stamp }) => {
      const b = document.createElement("div");
      b.id = "__f1_banner";
      b.textContent = `URL: ${url}    Time: ${stamp}    (Playwright, Chromium)`;
      b.setAttribute(
        "style",
        "position:fixed;top:0;left:0;right:0;z-index:2147483647;background:#111;color:#0f0;font:13px monospace;padding:6px 10px;"
      );
      document.body.appendChild(b);
    },
    { url, stamp }
  );
  await page.screenshot({
    path: `${EVIDENCE}/${file}`,
    fullPage: true,
    mask: [page.locator('#password, input[type="password"]')],
    maskColor: "#000",
  });
  await page.evaluate(() => document.getElementById("__f1_banner")?.remove());
  return file;
};

const urlPath = (page: Page) => new URL(page.url()).pathname + new URL(page.url()).search;

const openStaffLogin = async (page: Page) => {
  await page.goto(`${BASE}/login-page`);
  await page.getByRole("button", { name: "Sign in as guard or admin" }).click();
};

const login = async (page: Page, email: string, password: string) => {
  await openStaffLogin(page);
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
};

const waitPath = async (page: Page, path: string, timeout = 15000) => {
  try {
    await page.waitForURL((u) => u.pathname === path, { timeout });
    return true;
  } catch {
    return false;
  }
};

/** Wait for some text on the page; false on timeout. */
const hasText = async (page: Page, text: string, timeout = 10000) => {
  try {
    await page.getByText(text, { exact: false }).first().waitFor({ timeout });
    return true;
  } catch {
    return false;
  }
};

const record = (id: string, pass: boolean, actual: string, shots: string[]) => {
  const r = { id, actual: scrub(actual), pass, shots, time: now() };
  results.push(r);
  console.log(`${id} ${pass ? "PASS" : "FAIL"} – ${r.actual}`);
};

const run = async (id: string, fn: () => Promise<void>) => {
  try {
    await fn();
  } catch (err) {
    record(id, false, `Runner error: ${err instanceof Error ? err.message.split("\n")[0] : String(err)}`, []);
  }
};

/** Card text for one lot under "All parking areas", e.g. "Test Lot A | 41 free · 59/100 | Available". */
const lotCard = (page: Page, name: string) =>
  page.evaluate((name) => {
    const h2 = [...document.querySelectorAll("h2")].find((h) => h.textContent?.includes("All parking areas"));
    const section = h2?.closest("section");
    const p = [...(section?.querySelectorAll("p") ?? [])].find((el) => el.textContent?.trim() === name);
    const card = p?.parentElement?.parentElement?.parentElement;
    return (card as HTMLElement | null)?.innerText.split("\n").map((s) => s.trim()).filter(Boolean).join(" | ") ?? "(card not found)";
  }, name);

const waitLotCard = async (page: Page, name: string, expectedFragment: string, timeout = 15000) => {
  const end = Date.now() + timeout;
  let text = "";
  while (Date.now() < end) {
    text = await lotCard(page, name);
    if (text.includes(expectedFragment)) return text;
    await page.waitForTimeout(250);
  }
  return text;
};

const plateState = async (page: Page) => {
  const input = page.locator("#plate");
  const value = await input.inputValue();
  const enabled = await page.getByRole("button", { name: "Generate QR code" }).isEnabled();
  const check = await page.locator("svg.lucide-check").count();
  return { value, enabled, check: check > 0 };
};

const typePlate = async (page: Page, keys: string) => {
  await page.locator("#plate").click();
  await page.locator("#plate").pressSequentially(keys, { delay: 40 });
};

// --- Test cases -----------------------------------------------------------------

const main = async () => {
  browser = await chromium.launch();
  await initFirestore();

  // TC-01 – guard login, DT R3
  await run("TC-01", async () => {
    const ctx = await newContext();
    const page = await ctx.newPage();
    await login(page, GUARD.email, GUARD.password);
    const atGuard = await waitPath(page, "/guard");
    const heading = atGuard && (await hasText(page, "Guard console", 15000));
    const signing = (await seen(page)).includes("Signing in…");
    const s = await shot(page, "TC-01.png");
    record(
      "TC-01",
      atGuard && heading && signing,
      `URL ${urlPath(page)}; "Guard console" ${heading ? "shown" : "NOT shown"}; button text "Signing in…" ${signing ? "observed" : "NOT observed"}.`,
      [s]
    );
    await ctx.close();
  });

  // TC-02 – admin login, DT R2
  await run("TC-02", async () => {
    const ctx = await newContext();
    const page = await ctx.newPage();
    await login(page, ADMIN.email, ADMIN.password);
    const atAdmin = await waitPath(page, "/admin/dashboard");
    const loaded = atAdmin && (await hasText(page, "Campus overview", 15000));
    const s = await shot(page, "TC-02.png");
    record(
      "TC-02",
      atAdmin && loaded,
      `URL ${urlPath(page)}; admin dashboard ${loaded ? 'loaded (heading "Campus overview")' : "did NOT load"}.`,
      [s]
    );
    await ctx.close();
  });

  // TC-03 – wrong password, DT R1
  await run("TC-03", async () => {
    const ctx = await newContext();
    const page = await ctx.newPage();
    await login(page, GUARD.email, "WrongPass-000");
    const msg = await hasText(page, "Invalid credentials. Please try again.", 15000);
    await page.waitForTimeout(1000);
    const path = urlPath(page);
    const s = await shot(page, "TC-03.png");
    record(
      "TC-03",
      msg && path === "/login-page",
      `Message "Invalid credentials. Please try again." ${msg ? "shown" : "NOT shown"}; URL ${path}.`,
      [s]
    );
    await ctx.close();
  });

  // TC-04 – malformed email, browser validation
  await run("TC-04", async () => {
    const ctx = await newContext();
    const page = await ctx.newPage();
    let firebaseCalls = 0;
    page.on("request", (r) => {
      if (r.url().includes("identitytoolkit.googleapis.com")) firebaseCalls++;
    });
    await openStaffLogin(page);
    await page.locator("#email").fill("guard.cpu.edu.ph");
    await page.locator("#password").fill(GUARD.password);
    await page.getByRole("button", { name: "Log in" }).click();
    await page.waitForTimeout(1500);
    const validation = await page.locator("#email").evaluate((el) => (el as HTMLInputElement).validationMessage);
    const appError =
      (await page.getByText("Invalid credentials").count()) + (await page.getByText("not registered").count());
    const path = urlPath(page);
    const s = await shot(page, "TC-04.png");
    record(
      "TC-04",
      validation.includes("@") && appError === 0 && path === "/login-page" && firebaseCalls === 0,
      `Email validationMessage: "${validation}"; red app message ${appError ? "shown" : "not shown"}; sign-in requests sent: ${firebaseCalls}; URL ${path}.`,
      [s]
    );
    await ctx.close();
  });

  // TC-05 + TC-06 share one context (TC-06 precondition: TC-05 just done, same window)
  const noroleCtx = await newContext();
  const noroleePage = await noroleCtx.newPage();

  // TC-05 – no-role account, DT R4
  await run("TC-05", async () => {
    await login(noroleePage, NOROLE.email, NOROLE.password);
    const msg = await hasText(noroleePage, "This account is not registered as guard or admin staff.", 15000);
    await noroleePage.waitForTimeout(1000);
    const path = urlPath(noroleePage);
    const s = await shot(noroleePage, "TC-05.png");
    record(
      "TC-05",
      msg && path === "/login-page",
      `Message "This account is not registered as guard or admin staff." ${msg ? "shown" : "NOT shown"}; URL ${path}.`,
      [s]
    );
  });

  // TC-06 – no-role session opens gated pages, DT R11/R12
  await run("TC-06", async () => {
    const page = noroleePage;
    await page.goto(`${BASE}/guard`);
    const r1 = await waitPath(page, "/login-page");
    const s1 = await shot(page, "TC-06.png");
    await page.goto(`${BASE}/admin/dashboard`);
    const r2 = await waitPath(page, "/login-page");
    const s2 = await shot(page, "TC-06-step2.png");
    const leaked = (await page.getByText("Guard console").count()) + (await page.getByText("Campus overview").count());
    record(
      "TC-06",
      r1 && r2 && leaked === 0,
      `Step 1 /guard → ${r1 ? "/login-page" : "NOT redirected"}; step 2 /admin/dashboard → ${r2 ? "/login-page" : "NOT redirected"}; guard/admin data shown: ${leaked ? "yes" : "no"}.`,
      [s1, s2]
    );
  });
  await noroleCtx.close();

  // TC-07 – signed out opens /guard, DT R5
  await run("TC-07", async () => {
    const ctx = await newContext();
    const page = await ctx.newPage();
    await page.goto(`${BASE}/guard`);
    const redirected = await waitPath(page, "/login-page");
    const loading = (await seen(page)).includes("Opening the guard console");
    const s = await shot(page, "TC-07.png");
    record(
      "TC-07",
      redirected && loading,
      `"Opening the guard console" ${loading ? "shown" : "NOT observed"}; then URL ${urlPath(page)}.`,
      [s]
    );
    await ctx.close();
  });

  // TC-08 – admin opens guard pages, DT R9
  await run("TC-08", async () => {
    const ctx = await newContext();
    const page = await ctx.newPage();
    await login(page, ADMIN.email, ADMIN.password);
    await waitPath(page, "/admin/dashboard");
    await page.goto(`${BASE}/guard`);
    const r1 = await waitPath(page, "/login-page");
    const s1 = await shot(page, "TC-08.png");
    await page.goto(`${BASE}/guard/vehicle-tracking/generate`);
    const r2 = await waitPath(page, "/login-page");
    const s2 = await shot(page, "TC-08-step2.png");
    record(
      "TC-08",
      r1 && r2,
      `Admin session: /guard → ${r1 ? "/login-page" : `NOT redirected (${urlPath(page)})`}; /guard/vehicle-tracking/generate → ${r2 ? "/login-page" : "NOT redirected"}.`,
      [s1, s2]
    );
    await ctx.close();
  });

  // TC-09 – guard opens admin dashboard, DT R8
  await run("TC-09", async () => {
    const ctx = await newContext();
    const page = await ctx.newPage();
    await login(page, GUARD.email, GUARD.password);
    await waitPath(page, "/guard");
    await page.goto(`${BASE}/admin/dashboard`);
    const r = await waitPath(page, "/login-page");
    const s = await shot(page, "TC-09.png");
    record("TC-09", r, `Guard session: /admin/dashboard → ${r ? "/login-page" : `NOT redirected (${urlPath(page)})`}.`, [s]);
    await ctx.close();
  });

  // TC-10 – guard log out
  await run("TC-10", async () => {
    const ctx = await newContext();
    const page = await ctx.newPage();
    await login(page, GUARD.email, GUARD.password);
    await waitPath(page, "/guard");
    await hasText(page, "Guard console", 15000);
    await page.getByRole("button", { name: "Log out" }).click();
    const r1 = await waitPath(page, "/login-page");
    const s1 = await shot(page, "TC-10.png");
    await page.goto(`${BASE}/guard`);
    const r2 = await waitPath(page, "/login-page");
    const consoleShown = await page.getByText("Guard console").count();
    const s2 = await shot(page, "TC-10-step2.png");
    record(
      "TC-10",
      r1 && r2 && consoleShown === 0,
      `Step 1 Log out → ${r1 ? "/login-page" : "NOT redirected"}; step 2 /guard → ${r2 ? "/login-page" : "NOT redirected"}; guard console shown: ${consoleShown ? "yes" : "no"}.`,
      [s1, s2]
    );
    await ctx.close();
  });

  // TC-11 to TC-14 share a guard session on /guard (precondition P4)
  reseed("fresh seed before TC-11");
  const dashCtx = await newContext();
  const dash = await dashCtx.newPage();
  await login(dash, GUARD.email, GUARD.password);
  await waitPath(dash, "/guard");
  await hasText(dash, "All parking areas", 15000);

  // TC-11 – seeded lot cards and campus totals
  await run("TC-11", async () => {
    const a = await waitLotCard(dash, "Test Lot A", "59/100");
    const b = await lotCard(dash, "Test Lot B");
    const c = await lotCard(dash, "Test Lot C");
    const pill = await hasText(dash, "Campus limited · 68% full", 5000);
    const campusTile = await dash.evaluate(() => {
      const label = [...document.querySelectorAll("p")].find((p) => p.textContent?.trim() === "Campus open");
      return (label?.parentElement as HTMLElement | null)?.innerText.split("\n").map((s) => s.trim()).filter(Boolean).join(" ") ?? "";
    });
    const fs = [await readLot("TEST-LOT-A"), await readLot("TEST-LOT-B"), await readLot("TEST-LOT-C")].join("; ");
    const s = await shot(dash, "TC-11.png");
    const ok =
      a.includes("41 free · 59/100") && a.includes("Available") &&
      b.includes("40 free · 60/100") && b.includes("Limited") &&
      c.includes("15 free · 85/100") && c.includes("Full") &&
      pill && campusTile.includes("96") && campusTile.includes("of 300");
    record(
      "TC-11",
      ok,
      `Cards: [${a}] [${b}] [${c}]; campus pill "Campus limited · 68% full" ${pill ? "shown" : "NOT shown"}; tile "${campusTile}". Firestore: ${fs}.`,
      [s]
    );
  });

  // TC-12 – Lot B occupied 84, live update (BVA-04 below)
  await run("TC-12", async () => {
    const fsNote = await setLot("TEST-LOT-B", { occupied: 84 });
    const b = await waitLotCard(dash, "Test Lot B", "84/100");
    const s = await shot(dash, "TC-12.png");
    record(
      "TC-12",
      b.includes("16 free · 84/100") && b.includes("Limited"),
      `No reload. Lot B card: [${b}]. ${fsNote}.`,
      [s]
    );
  });

  // TC-13 – Lot A 119/200 (BVA-05 rounding)
  await run("TC-13", async () => {
    const fsNote = await setLot("TEST-LOT-A", { capacity: 200, occupied: 119 });
    const a = await waitLotCard(dash, "Test Lot A", "119/200");
    const s = await shot(dash, "TC-13.png");
    record(
      "TC-13",
      a.includes("81 free · 119/200") && a.includes("Limited"),
      `Lot A card: [${a}]. ${fsNote}.`,
      [s]
    );
  });

  // TC-14 – Lot A 0/0 (EP-11, suspected bug B-14)
  await run("TC-14", async () => {
    const fsNote = await setLot("TEST-LOT-A", { capacity: 0, occupied: 0 });
    const a = await waitLotCard(dash, "Test Lot A", "0/0");
    const s = await shot(dash, "TC-14.png");
    record(
      "TC-14",
      a.includes("0/0") && !a.includes("Available"),
      `Lot A card: [${a}]. ${fsNote}.`,
      [s]
    );
  });
  await dashCtx.close();
  reseed("reset lots after TC-14");

  // TC-15 to TC-22 share a guard session (P2 / P5)
  const gCtx = await newContext();
  const g = await gCtx.newPage();
  await login(g, GUARD.email, GUARD.password);
  await waitPath(g, "/guard");
  await hasText(g, "Guard console", 15000);

  // TC-15 – dashboard links to scanner and generator
  await run("TC-15", async () => {
    await g.getByRole("link", { name: /Scan QR/ }).click();
    const r1 = await waitPath(g, "/guard/vehicle-tracking/scan");
    const t1 = await hasText(g, "Scan QR code", 10000);
    const s1 = await shot(g, "TC-15.png");
    await g.goBack();
    await waitPath(g, "/guard");
    await hasText(g, "Guard console", 15000);
    const s2 = await shot(g, "TC-15-step2.png");
    await g.getByRole("link", { name: /Generate QR/ }).click();
    const r3 = await waitPath(g, "/guard/vehicle-tracking/generate");
    const t3 = await hasText(g, "Generate QR code", 10000);
    const s3 = await shot(g, "TC-15-step3.png");
    record(
      "TC-15",
      r1 && t1 && r3 && t3,
      `Step 1 "Scan QR" → ${r1 ? "/guard/vehicle-tracking/scan" : "wrong URL"}, title "Scan QR code" ${t1 ? "shown" : "NOT shown"}; step 2 Back → /guard; step 3 "Generate QR" → ${r3 ? "/guard/vehicle-tracking/generate" : "wrong URL"}, title "Generate QR code" ${t3 ? "shown" : "NOT shown"}.`,
      [s1, s2, s3]
    );
  });

  const openGenerator = async () => {
    await g.goto(`${BASE}/guard/vehicle-tracking/generate`);
    await g.locator("#plate").waitFor({ timeout: 15000 });
  };

  // TC-16 – ABC1234
  await run("TC-16", async () => {
    await openGenerator();
    await typePlate(g, "ABC1234");
    const st = await plateState(g);
    const s = await shot(g, "TC-16.png");
    record(
      "TC-16",
      st.value === "ABC-1234" && st.check && st.enabled,
      `Typed "ABC1234" one key at a time. Field value "${st.value}"; green check ${st.check ? "shown" : "not shown"}; "Generate QR code" ${st.enabled ? "enabled" : "disabled"}.`,
      [s]
    );
  });

  // TC-17 – ABC123
  await run("TC-17", async () => {
    await openGenerator();
    await typePlate(g, "ABC123");
    const st = await plateState(g);
    const hint = await g.getByText("Format: three letters, four digits — e.g. ABC-1234").count();
    const s = await shot(g, "TC-17.png");
    record(
      "TC-17",
      st.value === "ABC-123" && !st.enabled && hint > 0,
      `Field value "${st.value}"; button ${st.enabled ? "enabled" : "disabled"}; hint "Format: three letters, four digits — e.g. ABC-1234" ${hint ? "shown" : "NOT shown"}.`,
      [s]
    );
  });

  // TC-18 – ABC12345
  await run("TC-18", async () => {
    await openGenerator();
    await typePlate(g, "ABC12345");
    const st = await plateState(g);
    const s = await shot(g, "TC-18.png");
    record(
      "TC-18",
      st.value === "ABC-1234" && st.enabled,
      `Typed "ABC12345". Field value "${st.value}" (5th digit ${st.value.endsWith("5") ? "appeared" : "did not appear"}); button ${st.enabled ? "enabled" : "disabled"}.`,
      [s]
    );
  });

  // TC-19 – AB1234
  await run("TC-19", async () => {
    await openGenerator();
    await typePlate(g, "AB1234");
    const st = await plateState(g);
    const s = await shot(g, "TC-19.png");
    record(
      "TC-19",
      st.value === "AB" && !st.enabled,
      `Typed "AB1234". Field value "${st.value}"; button ${st.enabled ? "enabled" : "disabled"}.`,
      [s]
    );
  });

  // TC-20 – ABCD1234
  await run("TC-20", async () => {
    await openGenerator();
    await typePlate(g, "ABC");
    const afterAbc = await g.locator("#plate").inputValue();
    await g.locator("#plate").pressSequentially("D", { delay: 40 });
    const afterD = await g.locator("#plate").inputValue();
    await g.locator("#plate").pressSequentially("1234", { delay: 40 });
    const st = await plateState(g);
    const s = await shot(g, "TC-20.png");
    record(
      "TC-20",
      afterAbc === "ABC-" && !afterD.includes("D") && st.value === "ABC-1234" && st.enabled,
      `After "ABC": "${afterAbc}"; after "D": "${afterD}"; final "${st.value}"; button ${st.enabled ? "enabled" : "disabled"}.`,
      [s]
    );
  });

  // TC-21 – paste 1234ABC (EP-15, suspected bug B-07)
  await run("TC-21", async () => {
    await openGenerator();
    await gCtx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
    await g.evaluate(() => navigator.clipboard.writeText("1234ABC"));
    await g.locator("#plate").click();
    await g.keyboard.press("Control+V");
    await g.waitForTimeout(300);
    const st = await plateState(g);
    const s = await shot(g, "TC-21.png");
    record(
      "TC-21",
      !st.enabled,
      `Pasted "1234ABC" with Ctrl+V. Field value "${st.value}"; button ${st.enabled ? "enabled" : "disabled"}.`,
      [s]
    );
  });

  // TC-22 – generate a ticket for TST1001
  await run("TC-22", async () => {
    await openGenerator();
    await typePlate(g, "TST1001");
    const clickedAt = Date.now();
    await g.getByRole("button", { name: "Generate QR code" }).click();
    const onResult = await waitPath(g, "/guard/vehicle-tracking/generate/result", 20000);
    const created = onResult && (await hasText(g, "Ticket created and logged", 10000));
    const qr = await g.locator("section svg").count();
    const ticketId = (await g.locator(".pc-ticket-id").innerText().catch(() => "")).trim();
    const plate = (await g.locator(".pc-ticket-plate").innerText().catch(() => "")).trim();
    const validUntil = (await g.locator(".pc-ticket-valid").innerText().catch(() => "")).trim();
    const s1 = await shot(g, "TC-22.png");

    const fmt = (d: Date) =>
      d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) +
      " • " +
      d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    const allowed = [-60_000, 0, 60_000].map((o) => fmt(new Date(clickedAt + 12 * 3600_000 + o)));
    const validOk = allowed.includes(validUntil);

    const tSnap = await getDocs(query(collection(db, "tickets"), where("qrId", "==", ticketId)));
    const t = tSnap.docs[0]?.data();
    const diffMs = t?.expiresAt && t?.time_stamp ? t.expiresAt.toMillis() - t.time_stamp.toMillis() : NaN;
    const diffOk = Math.abs(diffMs - 12 * 3600_000) <= 10_000;
    const lSnap = await getDocs(query(collection(db, "activity_log"), where("qrId", "==", ticketId)));
    const l = lSnap.docs[0]?.data();

    const ok =
      created && qr > 0 && /^GUEST-\d{6}$/.test(ticketId) && plate === "TST-1001" && validOk &&
      tSnap.size === 1 && t?.status === "Not Parked" && t?.location === "" && t?.plate_number === "TST-1001" && diffOk &&
      lSnap.size >= 1 && l?.status === "Not Parked";
    record(
      "TC-22",
      ok,
      `Clicked at ${new Date(clickedAt).toLocaleTimeString("en-US")}. Result URL ${urlPath(g)}; "Ticket created and logged" ${created ? "shown" : "NOT shown"}; QR ${qr ? "shown" : "NOT shown"}; Ticket ID "${ticketId}"; Plate "${plate}"; Valid until "${validUntil}" (expected ≈ "${allowed[1]}"). ` +
        `Firestore tickets (qrId=${ticketId}): ${tSnap.size} doc(s), plate_number=${t?.plate_number}, status="${t?.status}", location="${t?.location}", expiresAt − time_stamp = ${(diffMs / 1000).toFixed(1)} s (12 h = 43200 s). ` +
        `activity_log (qrId=${ticketId}): ${lSnap.size} doc(s), status="${l?.status}".`,
      [s1]
    );
  });

  await gCtx.close();
  await browser.close();

  writeFileSync("tests/f1-manual-run/results.json", JSON.stringify(results, null, 2) + "\n");
  const failed = results.filter((r) => !r.pass).map((r) => r.id);
  console.log(`\n${results.length} run, ${results.length - failed.length} pass, ${failed.length} fail: ${failed.join(", ")}`);
  process.exit(0);
};

main().catch(async (err) => {
  console.error(scrub(String(err)));
  await browser?.close();
  process.exit(1);
});
