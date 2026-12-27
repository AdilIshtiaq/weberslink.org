const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

// Isolated data dir; must be set before the modules load.
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), "outreach-test-"));
process.env.OUTREACH_DATA_DIR = DIR;
const store = require("../outreach/store");
const tpl = require("../outreach/templates");
const eng = require("../outreach/engine");

const CONFIG = eng.sanitizeConfig({
  signature: { name: "Hassan Ali", title: "Founder", company: "WebersLink", website: "weberslink.org", postal_address: "1 Example St, Lahore" },
  sending: { dry_run: false, send_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], min_delay_seconds: 0, max_delay_seconds: 0, countries: ["US", "UK"], timezone: "UTC", notify_email: "me@example.com", ramp: "10,20,30,40", daily_limit: 40 },
  mailboxes: [{ email: "a@getweberslink.com", from_name: "Hassan" }, { email: "b@weberslinkhq.com" }],
});

function fakeBox(i, inbox = []) {
  const cfg = CONFIG.mailboxes[i];
  const b = { id: cfg.id, addr: cfg.email, sent: [], inbox, n: 0, closed: false,
    async send(msg) { b.n++; const messageId = `<${i}-${b.n}-${Math.random().toString(36).slice(2)}@x>`; b.sent.push({ ...msg, messageId }); return { messageId }; },
    async scanInbox() { return b.inbox; }, close() { b.closed = true; } };
  return b;
}
const deps = (boxes, extra = {}) => ({ mailboxes: boxes, sleep: async () => {}, mx: async () => "yes", ...extra });
function reset() { for (const f of fs.readdirSync(DIR)) fs.rmSync(path.join(DIR, f), { recursive: true, force: true }); }
function leads(n, country = "US") {
  return Array.from({ length: n }, (_, i) => ({ Email: `owner${i}@store${i}.com`, "Owner Name": i % 2 ? "Sara Khan" : "", Store: `Store ${i}`, Website: `https://www.store${i}.com/`,
    Country: country === "UK" ? "United Kingdom" : "United States", Category: "Apparel", Niche: "Fashion & Apparel", "Mobile PageSpeed (0-100)": "41", "Homepage LCP (sec)": "5.2" }));
}

test("csv round-trips commas, quotes and newlines", () => {
  const rows = [{ a: 'x,"y"', b: "line1\nline2" }, { a: "plain", b: "" }];
  assert.deepStrictEqual(store.parseCsv(store.toCsv(rows, ["a", "b"])), rows);
});

test("every bundled template renders with no leftover fields; A/B differ only in subject", () => {
  reset();
  assert.deepStrictEqual(tpl.templateProblems(CONFIG), []);
  const lead = { email: "x@y.com", store: "Lens Hub", domain: "lenshub.co.uk", country: "UK", category: "Eyewear", psi: "41", first_name: "Sara" };
  const a = tpl.render(1, lead, CONFIG, "a"), b = tpl.render(1, lead, CONFIG, "b");
  assert.notStrictEqual(a.subject, b.subject);
  assert.strictEqual(a.text, b.text);
  assert.match(a.text, /Hi Sara,/);
  assert.doesNotMatch(a.text, /receptionist|roof|clinic/i, "not tied to one service or industry");
  assert.doesNotMatch(a.text, /\$|£|\{|\}/); // email 1 never sells or quotes money
  assert.strictEqual((a.text.match(/https?:\/\/\S+/g) || []).length, 1, "email 1 has exactly one link: the project form");
  assert.match(a.text, /weberslink\.org\/start\?e=/, "and it is the project form");
  assert.match(a.text, /in-house tech team/, "says what the company is");
  assert.match(a.text, /I'm [A-Za-z]+ at WebersLink/, "says who is writing and from where");
  assert.match(a.text, /Lens Hub/, "uses the business name");
  for (const step of [1, 2, 3, 4]) {
    for (const v of tpl.variantsFor(step)) {
      const r = tpl.render(step, lead, CONFIG, v);
      assert.doesNotMatch(r.text + r.subject, /shoppers|cart|lead system/i, `email ${step}${v} has no leftover online-store wording`);
      assert.match(r.text, /Prefer not to hear from me\?/, `email ${step}${v} carries the opt-out line`);
      assert.match(r.text, /1 Example St/, `email ${step}${v} carries the postal address`);
    }
  }
  assert.match(a.html, /1 Example St/);
  assert.throws(() => tpl.render(1, lead, CONFIG, "a", "Subject: hi\n\n{nope}"), /unknown field \{nope\}/);
  assert.throws(() => tpl.parseTemplate("no subject here"), /Subject/);
});

test("import handles spreadsheet columns, duplicates, bad rows and countries", () => {
  reset();
  const rows = [...leads(3), { Email: "owner0@store0.com" }, { Email: "not-an-email" }, ...leads(1, "UK").map((r) => ({ ...r, Email: "uk@shop.co.uk" })), { Email: "ca@x.ca", Country: "Canada" }];
  const res = eng.importLeads(rows, CONFIG);
  assert.deepStrictEqual(res, { added: 5, existing: 1, invalid: 1, cleaned: 0 });
  const t = store.loadTracking();
  assert.strictEqual(t.find((x) => x.email === "ca@x.ca").status, "skipped-country");
  assert.strictEqual(t.find((x) => x.email === "uk@shop.co.uk").country, "UK");
  assert.strictEqual(t[1].first_name, "Sara");
  assert.strictEqual(t[0].domain, "store0.com");
  assert.strictEqual(t[0].psi, "41");
});

test("dry run plans emails but sends nothing and does not start warm-up", async () => {
  reset(); eng.importLeads(leads(5), CONFIG);
  const box = fakeBox(0);
  const s = await eng.runOnce({ config: { ...CONFIG, sending: { ...CONFIG.sending, dry_run: true } } }, deps([box]));
  assert.strictEqual(box.sent.length, 0);
  assert.strictEqual(s.sent, 5);
  assert.strictEqual(store.readJson("mailboxes.json", null), null);
  assert.ok(store.loadTracking().every((t) => t.status === "new"));
});

test("live run respects week-1 warm-up, spreads over mailboxes, alternates A/B", async () => {
  reset(); eng.importLeads(leads(40), CONFIG);
  const [b1, b2] = [fakeBox(0), fakeBox(1)];
  const s = await eng.runOnce({ config: CONFIG }, deps([b1, b2]));
  assert.strictEqual(s.sent, 20);
  assert.strictEqual(b1.sent.length, 10);
  assert.strictEqual(b2.sent.length, 10);
  const track = store.loadTracking();
  assert.strictEqual(track.filter((t) => t.status === "active").length, 20);
  assert.ok(new Set(track.filter((t) => t.variant).map((t) => t.variant)).size === 2, "both versions used");
  assert.ok(b1.sent.every((m) => !m.inReplyTo));
  // second run the same day sends nothing more
  const s2 = await eng.runOnce({ config: CONFIG }, deps([fakeBox(0), fakeBox(1)]));
  assert.strictEqual(s2.sent, 0);
  assert.ok(b1.closed);
});

test("follow-ups come from the same mailbox, in the same thread, only when due", async () => {
  reset(); eng.importLeads(leads(3), CONFIG);
  const box = fakeBox(0);
  const day0 = new Date("2026-03-02T15:00:00Z");
  await eng.runOnce({ config: CONFIG }, deps([box], { now: () => day0 }));
  const first = store.loadTracking().find((t) => t.email === "owner0@store0.com");
  assert.ok(first.first_message_id);

  const early = fakeBox(0);
  await eng.runOnce({ config: CONFIG }, deps([early], { now: () => new Date("2026-03-04T15:00:00Z") }));
  assert.strictEqual(early.sent.length, 0, "day 2 is too early (gap is 3 days)");

  const due = fakeBox(0);
  await eng.runOnce({ config: CONFIG }, deps([due], { now: () => new Date("2026-03-05T15:00:00Z") }));
  const m = due.sent.find((x) => x.to === "owner0@store0.com");
  assert.ok(m, "email 2 sent on day 3");
  assert.match(m.subject, /^Re: /);
  assert.strictEqual(m.inReplyTo, first.first_message_id);
  assert.deepStrictEqual(m.references, [first.first_message_id]);
  assert.strictEqual(store.loadTracking().find((t) => t.email === first.email).step, "2");
});

test("replies stop the sequence; opt-outs, bounces and auto-replies are told apart; colleagues are protected", async () => {
  reset(); eng.importLeads([...leads(3), { Email: "boss@store0.com", Store: "Store 0b", Country: "US", Website: "store0.com" }], CONFIG);
  const cfg = { ...CONFIG, sending: { ...CONFIG.sending, dry_run: true } };
  // make 3 leads active by hand
  const track = store.loadTracking();
  for (const t of track.slice(0, 3)) Object.assign(t, { status: "active", step: "1", mailbox: "a@getweberslink.com", first_message_id: `<id-${t.email}>`, last_message_id: `<id-${t.email}>`, subject: "hi", last_sent: new Date().toISOString() });
  store.saveTracking(track);
  const inbox = [
    { from: "owner0@store0.com", from_raw: "A <owner0@store0.com>", subject: "Re: hi", in_reply_to: "<id-owner0@store0.com>", references: "", body: "Yes please send it", fresh: "Yes please send it\n\nOn Mon, X wrote:\n> old" },
    { from: "owner1@store1.com", from_raw: "B", subject: "Re: hi", in_reply_to: "", references: "", body: "", fresh: "Not interested, please remove me" },
    { from: "mailer-daemon@x.com", from_raw: "Mail Delivery <mailer-daemon@x.com>", subject: "Undeliverable", in_reply_to: "", references: "", body: "could not deliver to owner2@store2.com", fresh: "" },
    { from: "owner2@store2.com", from_raw: "C", subject: "Automatic reply: out of office", in_reply_to: "", references: "", body: "", fresh: "I am away" },
  ];
  const box = fakeBox(0, inbox);
  const s = await eng.runOnce({ config: { ...cfg, sending: { ...cfg.sending, check_inbox_in_dry_run: true } } }, deps([box]));
  assert.strictEqual(s.replies, 1);
  assert.strictEqual(s.optOuts, 1);
  assert.strictEqual(s.bounces, 1);
  const now = Object.fromEntries(store.loadTracking().map((t) => [t.email, t]));
  assert.strictEqual(now["owner0@store0.com"].status, "replied");
  assert.strictEqual(now["owner1@store1.com"].status, "unsubscribed");
  assert.strictEqual(now["owner2@store2.com"].status, "bounced");
  assert.strictEqual(now["boss@store0.com"].status, "do-not-contact", "colleague at a company that replied is never emailed");
  assert.strictEqual(box.sent.length, 0, "dry run: notification email is not sent");
});

test("live run sends a reply notification", async () => {
  reset(); eng.importLeads(leads(1), CONFIG);
  const t = store.loadTracking(); Object.assign(t[0], { status: "active", step: "1", mailbox: "a@getweberslink.com", first_message_id: "<m1@x>", last_message_id: "<m1@x>", subject: "hi", last_sent: new Date().toISOString() });
  store.saveTracking(t);
  const box = fakeBox(0, [{ from: "owner0@store0.com", from_raw: "A", subject: "Re: hi", in_reply_to: "<m1@x>", references: "", body: "yes", fresh: "yes" }]);
  await eng.runOnce({ config: CONFIG }, deps([box]));
  const note = box.sent.find((m) => m.to === "me@example.com");
  assert.ok(note && /1 new reply/.test(note.subject));
});

test("a mailbox far over the bounce limit starts no new leads; the other one keeps going", async () => {
  reset(); eng.importLeads(leads(30), CONFIG);
  const t = store.loadTracking();
  t.slice(0, 20).forEach((x, i) => Object.assign(x, { step: "1", mailbox: "a@getweberslink.com", status: i < 2 ? "bounced" : "finished", last_sent: new Date().toISOString() }));
  store.saveTracking(t);
  const [b1, b2] = [fakeBox(0), fakeBox(1)];
  const s = await eng.runOnce({ config: CONFIG }, deps([b1, b2]));
  assert.deepStrictEqual(s.paused, ["a@getweberslink.com"]);
  const toLeads = (b) => b.sent.filter((m) => m.to !== "me@example.com").length; // not the notice to the owner
  assert.strictEqual(toLeads(b1), 0);
  assert.strictEqual(toLeads(b2), 10);
});

test("not ready (no postal address / placeholders) refuses to send", async () => {
  reset(); eng.importLeads(leads(2), CONFIG);
  const bad = { ...CONFIG, signature: { ...CONFIG.signature, postal_address: "" } };
  const box = fakeBox(0);
  const s = await eng.runOnce({ config: bad }, deps([box]));
  assert.ok(s.problems.some((p) => /postal_address/.test(p)));
  assert.strictEqual(box.sent.length, 0);
});

test("domains with no mail server are skipped; send_days is respected", async () => {
  reset(); eng.importLeads(leads(2), CONFIG);
  const box = fakeBox(0);
  await eng.runOnce({ config: CONFIG }, deps([box], { mx: async (d) => (d === "store0.com" ? "no" : "yes") }));
  const t = Object.fromEntries(store.loadTracking().map((x) => [x.email, x]));
  assert.strictEqual(t["owner0@store0.com"].status, "skipped-no-mailserver");
  assert.strictEqual(t["owner1@store1.com"].status, "active");

  reset(); eng.importLeads(leads(2), CONFIG);
  const weekdays = { ...CONFIG, sending: { ...CONFIG.sending, send_days: ["Mon"] } };
  const sun = fakeBox(0);
  const s = await eng.runOnce({ config: weekdays }, deps([sun], { now: () => new Date("2026-03-01T12:00:00Z") })); // a Sunday
  assert.strictEqual(sun.sent.length, 0);
  assert.strictEqual(s.sent, 0);
});

test("dashboard edits (loom_sent) survive a run, and config limits are enforced", async () => {
  reset(); eng.importLeads(leads(3), CONFIG);
  store.updateLead("owner2@store2.com", { loom_sent: "1" });
  await eng.runOnce({ config: CONFIG }, deps([fakeBox(0)]));
  assert.strictEqual(store.loadTracking().find((t) => t.email === "owner2@store2.com").loom_sent, "1");
  const c = eng.sanitizeConfig({ ...CONFIG, sending: { ...CONFIG.sending, daily_limit: 500, ramp: "5,500", bounce_pause_percent: 0 } });
  assert.strictEqual(c.sending.daily_limit, eng.MAX_PER_MAILBOX_PER_DAY);
  assert.strictEqual(eng.MAX_PER_MAILBOX_PER_DAY, 100);
  assert.deepStrictEqual(c.sending.ramp, [5, 100]);
  assert.throws(() => eng.sanitizeConfig({ sending: { timezone: "Mars/Base" } }), /time zone/);
});

test("background run holds a lock and can be stopped", async () => {
  reset(); eng.importLeads(leads(6), CONFIG);
  eng.saveConfig({ ...CONFIG, sending: { ...CONFIG.sending, min_delay_seconds: 60, max_delay_seconds: 60 } });
  const box = fakeBox(0);
  const r = eng.startRun({ source: "test" }, { mailboxes: [box], mx: async () => "yes" });
  assert.ok(r.started);
  assert.strictEqual(eng.startRun({}, {}).started, false, "second run is refused");
  await new Promise((res) => setTimeout(res, 50));
  eng.requestStop();
  await r.done;
  assert.strictEqual(box.sent.length, 1, "stopped during the first wait");
  assert.strictEqual(eng.run.running, false);
  assert.ok(!fs.existsSync(path.join(DIR, "outreach.lock")));
});

test.after(() => fs.rmSync(DIR, { recursive: true, force: true }));

// ---- 24/7 sending: one mailbox, one email every 15-20 minutes, no window, every day ----
const ROUND_THE_CLOCK = eng.sanitizeConfig({
  signature: CONFIG.signature,
  sending: { dry_run: false, send_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], timezone: "UTC", countries: ["US", "UK"],
    window_enabled: false, min_delay_seconds: 900, max_delay_seconds: 1200, ramp: "100", daily_limit: 100, notify_email: "me@example.com" },
  mailboxes: [{ email: "a@getweberslink.com", from_name: "Hassan" }],
});
function fakeClock(startIso) {
  const c = { t: Date.parse(startIso), gaps: [] };
  c.now = () => new Date(c.t);
  c.sleep = async (ms) => { c.gaps.push(ms); c.t += ms; };
  return c;
}

test("24/7 mode: one mailbox sends past the old 40/day limit, each email 15-20 minutes after the last", async () => {
  reset(); eng.importLeads(leads(60), ROUND_THE_CLOCK);
  const box = { ...fakeBox(0), };
  const clock = fakeClock("2026-03-02T00:00:00Z"); // a Monday, midnight UTC
  const s = await eng.runOnce({ config: ROUND_THE_CLOCK }, { mailboxes: [box], sleep: clock.sleep, now: clock.now, mx: async () => "yes" });
  assert.strictEqual(s.sent, 60, "60 emails in one run, more than the old 40 a day");
  assert.strictEqual(box.sent.length, 60);
  assert.strictEqual(clock.gaps.length, 59, "a wait between every pair of emails");
  assert.ok(clock.gaps.every((ms) => ms >= 900000 && ms <= 1200000), "every gap is 15-20 minutes");
  assert.ok(new Date(clock.t) - Date.parse("2026-03-02T00:00:00Z") > 14 * 3600 * 1000, "the run spans many hours without stopping");
});

test("24/7 mode still obeys the (higher) cap and the day's budget", async () => {
  reset(); eng.importLeads(leads(130), ROUND_THE_CLOCK);
  const box = fakeBox(0);
  const clock = fakeClock("2026-03-02T00:00:00Z");
  const s = await eng.runOnce({ config: ROUND_THE_CLOCK }, { mailboxes: [box], sleep: clock.sleep, now: clock.now, mx: async () => "yes" });
  assert.strictEqual(s.sent, 100, "never more than 100 planned for one mailbox in a day");
});

test("a reply that arrives during a long run stops that lead's follow-up (inbox is re-read mid-run)", async () => {
  reset(); eng.importLeads(leads(4), ROUND_THE_CLOCK);
  const T0 = "2026-03-09T00:00:00Z";
  const clock = fakeClock(T0);
  const track = store.loadTracking();
  const earlier = new Date(Date.parse(T0) - 5 * 864e5).toISOString();
  for (const t of track.slice(0, 3)) Object.assign(t, { status: "active", step: "1", mailbox: "a@getweberslink.com", first_message_id: `<id-${t.email}>`, last_message_id: `<id-${t.email}>`, subject: "hi", last_sent: earlier });
  store.saveTracking(track);
  const box = fakeBox(0);
  // empty at the start of the run; owner2 replies "no thanks, remove me" a little later
  box.scanInbox = async () => (clock.t - Date.parse(T0) < eng.RESCAN_MS ? [] : [{ from: "owner2@store2.com", from_raw: "C", subject: "Re: hi", in_reply_to: "<id-owner2@store2.com>", references: "", body: "no thanks", fresh: "Not interested, please remove me" }]);
  const s = await eng.runOnce({ config: ROUND_THE_CLOCK }, { mailboxes: [box], sleep: clock.sleep, now: clock.now, mx: async () => "yes" });
  const sentTo = box.sent.map((m) => m.to);
  assert.ok(sentTo.includes("owner0@store0.com") && sentTo.includes("owner1@store1.com"));
  assert.ok(!sentTo.includes("owner2@store2.com"), "owner2 asked to stop mid-run and must not be emailed");
  assert.strictEqual(s.optOuts, 1);
  assert.strictEqual(store.loadTracking().find((t) => t.email === "owner2@store2.com").status, "unsubscribed");
});

test("if the inbox cannot be read mid-run, sending stops instead of emailing blind", async () => {
  reset(); eng.importLeads(leads(5), ROUND_THE_CLOCK);
  const clock = fakeClock("2026-03-09T00:00:00Z");
  const box = fakeBox(0);
  let scans = 0;
  box.scanInbox = async () => { if (++scans > 1) throw new Error("connection lost"); return []; };
  const s = await eng.runOnce({ config: ROUND_THE_CLOCK }, { mailboxes: [box], sleep: clock.sleep, now: clock.now, mx: async () => "yes" });
  assert.strictEqual(box.sent.filter((m) => m.to !== "me@example.com").length, 1, "one email, then the failed re-check halts sending");
  assert.ok(s.errors && s.errors.some((e) => /inbox could not be read/.test(e)));
});

test("automatic running: on by default, only while Live and sending is allowed, and it can be switched off", () => {
  const cfg = (sending) => eng.sanitizeConfig({ signature: CONFIG.signature, sending: { send_days: ["Mon"], timezone: "UTC", ...sending }, mailboxes: [{ email: "a@getweberslink.com" }] });
  const noEnv = {};
  assert.strictEqual(cfg({}).sending.auto_run, true, "automatic by default");
  assert.strictEqual(cfg({ auto_run: false }).sending.auto_run, false);
  assert.strictEqual(eng.autoRunDue(cfg({ dry_run: true, window_enabled: false }), new Date(), noEnv), false, "never while it is a dry run");
  assert.strictEqual(eng.autoRunDue(cfg({ dry_run: false, window_enabled: false }), new Date(), noEnv), true, "24/7: no window means always allowed");
  assert.strictEqual(eng.autoRunDue(cfg({ dry_run: false, window_enabled: false, auto_run: false }), new Date(), noEnv), false, "switched off in Settings");
  assert.strictEqual(eng.autoRunDue(cfg({ dry_run: false, window_enabled: false }), new Date(), { OUTREACH_AUTO_RUN: "off" }), false, "switched off on the server");
  const win = cfg({ dry_run: false, window_enabled: true, window_start: "19:00", window_end: "07:00", timezone: "UTC" });
  assert.strictEqual(eng.autoRunDue(win, new Date("2026-03-09T20:00:00Z"), noEnv), true, "window open");
  assert.strictEqual(eng.autoRunDue(win, new Date("2026-03-09T12:00:00Z"), noEnv), false, "window closed");
});

test("import accepts the roofing-leads spreadsheet layout: one address per business, US guessed from address", () => {
  reset();
  const rows = [
    { Business: "JF Roofing", "Email(s) found (unverified)": "jfroofinggc@gmail.com; info@jfroofing.com", Address: "531 El Dorado Blvd A, Webster, TX 77598", Website: "https://jfroofing.com/", Category: "Roofing contractor" },
    { Business: "Free Mail Only", "Email(s) found (unverified)": "owner@yahoo.com", "Phone (Maps)": "(281) 488-2977", Website: "https://x-roofing.com/" },
    { Business: "No Email", "Email(s) found (unverified)": "" },
  ];
  const res = eng.importLeads(rows, CONFIG);
  assert.deepStrictEqual([res.added, res.invalid], [2, 1]);
  const t = store.loadTracking();
  const jf = t.find((x) => x.email === "info@jfroofing.com");
  assert.ok(jf, "business-domain address preferred over free mail");
  assert.deepStrictEqual([jf.store, jf.country, jf.domain, jf.status], ["JF Roofing", "US", "jfroofing.com", jf.status]);
  assert.strictEqual(t.find((x) => x.email === "owner@yahoo.com").country, "US");
});
