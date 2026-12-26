/*
 * Ready-made campaigns: a folder in templates/campaign-starters with campaign.json (name, end date, follow-up gaps) and the
 * emails. Creating one writes its emails first and the campaign second, so it can never send the default emails by mistake.
 */
const fs = require("fs");
const path = require("path");
const store = require("./store");
const tpl = require("./templates");
const eng = require("./engine");

const DIR = path.join(__dirname, "templates", "campaign-starters");

function create(key, now = new Date()) {
  const dir = path.join(DIR, key);
  if (!/^[a-z0-9-]{1,40}$/.test(key) || !fs.existsSync(path.join(dir, "campaign.json"))) throw new Error("Unknown campaign.");
  const def = JSON.parse(fs.readFileSync(path.join(dir, "campaign.json"), "utf8")), cfg = eng.loadConfig();
  if (cfg.campaigns.some((c) => c.name === def.name)) throw new Error(`"${def.name}" already exists. You can edit it below.`);
  if (cfg.campaigns.length >= 20) throw new Error("You already have 20 campaigns.");
  if (eng.campaignEnded(def, cfg, now)) throw new Error(`This offer ended on ${def.end_date}.`);
  const used = new Set([...cfg.campaigns.map((c) => String(c.id)), ...store.loadTracking().map((t) => String(t.campaign))]); // never inherit an old campaign's leads
  let id = 1; while (used.has(String(id))) id++;
  if (id > 99) throw new Error("No free campaign number is left.");
  const out = tpl.campaignDir(id);
  fs.mkdirSync(out, { recursive: true });
  for (const n of fs.readdirSync(out)) if (tpl.FILE_RE.test(n)) fs.unlinkSync(path.join(out, n)); // leftovers of a removed campaign
  for (const n of fs.readdirSync(dir)) if (tpl.FILE_RE.test(n)) fs.copyFileSync(path.join(dir, n), path.join(out, n));
  // Once a campaign exists, only leads in a campaign are emailed. If this is the first one, add a catch-all so sequences already
  // under way continue, and leads still waiting when the offer ends go on with the usual emails.
  const rest = cfg.campaigns.length ? cfg.campaigns : [{ id: id === 1 ? 2 : 1, name: "Everyone else (usual emails)", enabled: true }];
  const saved = eng.sanitizeConfig({ ...cfg, campaigns: [{ ...def, id, enabled: true }, ...rest] });
  eng.saveConfig(saved);
  eng.loadState(saved, now);
  return { id, campaigns: saved.campaigns };
}

module.exports = { create };
