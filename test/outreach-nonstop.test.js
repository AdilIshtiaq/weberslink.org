// The system must keep working unattended: bounces, broken inboxes and bad leads never stop it for good. Plus dated campaigns.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), "outreach-nonstop-"));
process.env.OUTREACH_DATA_DIR = DIR;
delete process.env.GEMINI_OUTREACH_KEY; delete process.env.GEMINI_API_KEY;
const store = require("../outreach/store");
const eng = require("../outreach/engine");
const tpl = require("../outreach/templates");
const starters = require("../outreach/starters");
test.after(() => fs.rmSync(DIR, { recursive: true, force: true }));

const reset = () => { for (const f of fs.readdirSync(DIR)) fs.rmSync(path.join(DIR, f), { recursive: true, force: true }); };
const L = (email, o) => ({ ...Object.fromEntries(store.TRACK_FIELDS.map((f) => [f, ""])), email, store: email.split("@")[0], domain: email.split("@")[1], status: "new", country: "US", ...o });
const base = (o = {}) => eng.sanitizeConfig({
  signature: { name: "Hassan Ali", company: "WebersLink", website: "weberslink.org", postal_address: "1 Example St" },
  sending: { dry_run: false, send_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], min_delay_seconds: 0, max_delay_seconds: 0, timezone: "UTC", ramp: "20", daily_limit: 20, notify_email: "me@example.com" },
  mailboxes: [{ id: 1, email: "a@x.com" }, { id: 2, email: "b@x.com" }], ...o });
const box = (id, addr, o = {}) => { const b = { id, addr, sent: [], inbox: [], close() {}, hasPassword: () => true, async scanInbox() { return b.inbox; }, async send(m) { b.sent.push(m); return { messageId: `<${id}-${b.sent.length}@x>` }; }, ...o }; b.leads = () => b.sent.filter((m) => m.to !== "me@example.com").map((m) => m.to); b.notes = () => b.sent.filter((m) => m.to === "me@example.com"); return b; };
const T0 = new Date("2026-12-27T12:00:00Z"), day = (n) => new Date(T0.getTime() + n * 864e5);
const go = (cfg, boxes, now = T0, extra = {}) => eng.runOnce({ config: cfg }, { mailboxes: boxes, sleep: async () => {}, mx: async () => "yes", now: () => now, ...extra });
const history = (n, bounced, at) => Array.from({ length: n }, (_, i) => L(`old${i}@o${i}.com`, { step: "1", mailbox: "a@x.com", status: i < bounced ? "bounced" : "finished", last_sent: at.toISOString() }));
const waiting = (n) => Array.from({ length: n }, (_, i) => L(`n${i}@w${i}.com`));
const row = (e) => store.loadTracking().find((t) => t.email === e);

test("high bounces: rests 24 hours, resumes slowly by itself, back to full speed once they age out", async () => {
  reset(); const cfg = base();
  store.saveTracking([...history(20, 4, day(-1)), L("f@follow.com", { step: "1", status: "active", mailbox: "a@x.com", last_sent: day(-5).toISOString(), subject: "hi" }), ...waiting(60)]);
  const a = box(1, "a@x.com"); const s = await go(cfg, [a]);
  assert.deepStrictEqual(a.leads(), ["f@follow.com"], "follow-ups go on, no new leads");
  assert.deepStrictEqual(s.paused, ["a@x.com"]);
  assert.strictEqual(a.notes().length, 1, "the owner is told once");
  const again = box(1, "a@x.com"); await go(cfg, [again], new Date(T0.getTime() + 36e5));
  assert.strictEqual(again.sent.length, 0);
  const next = box(1, "a@x.com"); await go(cfg, [next], day(1.1));
  assert.strictEqual(next.leads().length, 6, "careful: 30% of the 20 a day");
  const same = box(1, "a@x.com"); await go(cfg, [same], day(1.2));
  assert.strictEqual(same.leads().length, 0, "the careful share holds across runs in a day");
  const later = box(1, "a@x.com"); await go(cfg, [later], day(15));
  assert.strictEqual(later.leads().filter((e) => e.startsWith("n")).length > 6, true, "full speed again");
});

test("a rate just over the limit only slows a mailbox down; undated and old bounces don't count", () => {
  const cfg = base(), b = (rows, mb) => eng.bounceCheck(rows, { addr: "a@x.com" }, cfg, mb, T0).mode;
  assert.strictEqual(b(history(25, 1, day(-1))), "careful");
  assert.strictEqual(b(history(25, 0, day(-1))), "ok");
  assert.strictEqual(b(history(40, 20, day(-20))), "ok");
  assert.strictEqual(b(history(40, 20, day(-2)), { cooling_from: day(-1.5).toISOString(), cooling_until: day(-0.5).toISOString() }), "careful", "old bounces can't restart a cool-down");
  assert.strictEqual(b(history(40, 20, day(-0.2)), { cooling_from: day(-1.5).toISOString(), cooling_until: day(-0.5).toISOString() }), "cooling", "new ones can");
});

test("bounces that arrive during a run count at once", async () => {
  reset(); const cfg = base(); let now = T0.getTime();
  store.saveTracking([...history(20, 0, day(-1)), ...waiting(20)]);
  const a = box(1, "a@x.com");
  a.scanInbox = async () => (a.leads().length < 5 ? [] : a.leads().slice(0, 4).map((e) => ({ from: "mailer-daemon@x.com", from_raw: "MAILER-DAEMON", subject: "Undelivered", body: `Action: failed ${e} user unknown`, fresh: "", in_reply_to: "", references: "" })));
  await eng.runOnce({ config: cfg }, { mailboxes: [a], mx: async () => "yes", now: () => new Date(now), sleep: async () => { now += 11 * 60000; } });
  assert.strictEqual(a.leads().length, 5);
  assert.strictEqual(row("n0@w0.com").status, "bounced");
});

test("dead addresses are set aside before sending; no answer never blocks, and checks stop after 5", async () => {
  reset(); store.saveTracking(waiting(12));
  const a = box(1, "a@x.com"); let asked = 0;
  await go(base(), [a], T0, { verify: async (e) => { asked++; return e === "n0@w0.com" ? "invalid" : "unknown"; } });
  assert.strictEqual(a.leads().length, 11);
  assert.strictEqual(row("n0@w0.com").status, "skipped-bad-address");
  assert.strictEqual(asked, 6);
});

test("one unreadable inbox stops only that mailbox; a dropped connection is retried; one bad lead is skipped", async () => {
  reset(); store.saveTracking(waiting(6));
  const a = box(1, "a@x.com", { scanInbox: async () => { throw new Error("login failed"); } }), b = box(2, "b@x.com");
  await go(base(), [a, b]);
  assert.deepStrictEqual([a.leads().length, b.leads().length], [0, 6]);
  assert.match(b.notes()[0].subject, /a@x\.com stopped sending/);
  reset(); store.saveTracking(waiting(3)); let n = 0;
  const flaky = box(1, "a@x.com", { scanInbox: async () => { if (!n++) throw new Error("closed"); return []; } });
  await go(base(), [flaky]); assert.strictEqual(flaky.leads().length, 3);
  reset(); store.saveTracking(waiting(3)); const real = tpl.render, c = box(1, "a@x.com");
  tpl.render = (s, l, ...r) => { if (l.email === "n1@w1.com") throw new Error("bad lead"); return real(s, l, ...r); };
  try { await go(base(), [c]); } finally { tpl.render = real; }
  assert.deepStrictEqual(c.leads(), ["n0@w0.com", "n2@w2.com"]);
});

test("a refused connection is retried later, not put on hold", async () => {
  reset(); store.saveTracking(waiting(1));
  await go(base(), [box(1, "a@x.com", { send: async () => { throw Object.assign(new Error("connect ECONNREFUSED 1.2.3.4:465"), { code: "ESOCKET" }); } })]);
  assert.deepStrictEqual([row("n0@w0.com").sending, row("n0@w0.com").status], ["", "new"]);
});

test("a stop request after an earlier reply is honoured", () => {
  const t = [L("p@p.com", { status: "replied", step: "1" })];
  const ch = eng.classify([{ from: "p@p.com", from_raw: "p@p.com", subject: "Re: hi", body: "", fresh: "please unsubscribe me", in_reply_to: "", references: "" }], t, []);
  assert.deepStrictEqual([ch[0].kind, t[0].status], ["OPT-OUT", "unsubscribed"]);
});

test("the owner is told once when every lead has been emailed", async () => {
  reset(); store.saveTracking([L("l@l.com", { step: "3", status: "active", subject: "x", mailbox: "a@x.com", last_sent: day(-9).toISOString() })]);
  const a = box(1, "a@x.com"); await go(base(), [a]);
  assert.match(a.notes()[0].subject, /every lead has been emailed/);
  const b = box(1, "a@x.com"); await go(base(), [b], day(3)); assert.strictEqual(b.sent.length, 0);
});

test("New Year campaign: own emails, own timing, and nothing goes out after 5 January", async () => {
  reset(); eng.saveConfig(base());
  store.saveTracking([L("mid@m.com", { step: "1", status: "active", subject: "old", mailbox: "a@x.com", last_sent: day(-4).toISOString() }), ...waiting(4)]);
  const r = starters.create("new-year", T0), cfg = eng.loadConfig();
  assert.deepStrictEqual([r.campaigns.length, r.campaigns[0].end_date, r.campaigns[0].followup_gaps_days], [2, "2027-01-05", [2, 2, 3]]);
  assert.throws(() => starters.create("new-year", T0), /already exists/);
  assert.throws(() => starters.create("../x", T0), /Unknown/);
  assert.strictEqual(row("mid@m.com").campaign, String(r.campaigns[1].id), "a sequence under way keeps the usual emails");
  const sent = [];
  for (const d of [0, 2, 4, 7]) { const a = box(1, "a@x.com"); await go(cfg, [a], day(d)); sent.push(a.sent.filter((m) => m.to === "n0@w0.com")[0]); }
  sent.forEach((m, i) => { assert.ok(m, `email ${i + 1} went out`); assert.match(m.text, /start\?e=n0%40w0\.com&offer=new-year/); assert.match(m.text, /5 January/); });
  store.saveTracking([L("late@l.com"), L("half@h.com", { step: "1", status: "active", campaign: String(r.id), subject: "s", mailbox: "a@x.com", last_sent: "2027-01-02T12:00:00Z" })]);
  const last = box(1, "a@x.com"); await go(cfg, [last], new Date("2027-01-06T00:30:00Z"));
  assert.deepStrictEqual(last.leads(), ["late@l.com"]);
  assert.doesNotMatch(last.sent[0].text, /New Year|offer=/, "waiting leads continue with the usual emails");
});

test("New Year emails pass the copy check", () => {
  const dir = path.join(__dirname, "../outreach/templates/campaign-starters/new-year"), cfg = base();
  for (const n of fs.readdirSync(dir).filter((x) => tpl.FILE_RE.test(x))) {
    const step = Number(n[5]), r = tpl.render(step, { ...tpl.SAMPLE_LEAD, custom_line: "" }, cfg, "a", fs.readFileSync(path.join(dir, n), "utf8"));
    const c = tpl.copyCheck(r.subject, r.text.split("\n\n--\n")[0], { first: step === 1 });
    assert.deepStrictEqual(c.issues, [], n);
    assert.ok(c.stats.words <= 80, `${n} is ${c.stats.words} words`);
    assert.doesNotMatch(r.text, /receptionist|\bapps?\b|chatbot|\bAI\b/i, `${n} talks about the customer's problem, not a list of services`);
  }
});

test("no email that ships with the app is written for one industry", () => {
  const root = path.join(__dirname, "../outreach/templates"), files = fs.readdirSync(root, { recursive: true }).filter((f) => f.endsWith(".txt"));
  assert.ok(files.length >= 10);
  for (const f of files) assert.doesNotMatch(fs.readFileSync(path.join(root, f), "utf8"), /roof|plumb|hvac|contractor|dent(al|ist)|clinic|medical|handym|homeowner|trade/i, f);
  assert.doesNotMatch(JSON.stringify(eng.DEFAULT_CONFIG.ai), /roof|plumb|hvac|missed calls/i);
});

test("a saved copy of the old single-trade AI settings is replaced; the owner's own words are kept", () => {
  reset(); store.writeJson("config.json", { ai: { icp: "Small local service businesses (roofing, plumbing, HVAC, electrical) that miss calls while the team is out on jobs", offer: "my own offer" } });
  const a = eng.loadConfig().ai;
  assert.strictEqual(a.icp, eng.DEFAULT_CONFIG.ai.icp); assert.strictEqual(a.offer, "my own offer");
});
