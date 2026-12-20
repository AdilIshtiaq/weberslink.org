const fs = require('fs');
const path = require('path');
const store = require('./store');
const { pick } = require('./match');
const { letter } = require('./letter');
const sources = require('./sources');
const waas = require('./waas');
const generic = require('./generic');

const DRY = process.env.DRY_RUN === '1';
const cfgPath = process.env.JOBBOT_CONFIG || path.join(__dirname, '..', 'config.json');
const rnd = (a, b) => (a + Math.random() * (b - a)) * 1000;

async function main() {
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const state = store.load();
  let jobs = [];
  for (const name of ['remotive', 'remoteok']) {
    if (!cfg.sources[name]) continue;
    try { jobs.push(...await sources[name]()); } catch (e) { console.error(`[${name}] failed: ${e.message}`); }
  }
  let ctx = null;
  if (cfg.sources.workatstartup) {
    try { ctx = await waas.open(true); jobs.push(...await waas.listJobs(ctx)); }
    catch (e) { console.error(`[waas] list failed: ${e.message}`); }
  }
  const todo = pick(jobs.filter((j) => !store.isSeen(state, j.id)), cfg).slice(0, cfg.limits.maxPerRun);
  console.log(`${jobs.length} listings, ${todo.length} to process${DRY ? ' (dry run)' : ''}`);

  for (const job of todo) {
    const text = await letter(job, cfg);
    try {
      if (job.source === 'waas' && ctx) {
        const res = await waas.apply(ctx, job, text, DRY);
        if (!DRY) store.mark(state, job.id, res, { title: job.title, company: job.company });
        console.log(`[${res}] ${job.title} @ ${job.company}`);
      } else {
        let gctx = ctx;
        if (!gctx) { try { gctx = ctx = await waas.open(true); } catch { gctx = null; } }
        const res = gctx ? await generic.apply(gctx, job, text, cfg, DRY) : 'manual:no-browser';
        if (!DRY) store.mark(state, job.id, res, { title: job.title, company: job.company, url: job.url, letter: text });
        console.log(`[${res}] ${job.title} @ ${job.company} ${job.url}`);
      }
    } catch (e) {
      console.error(`[error] ${job.title}: ${e.message}`);
      if (e.message === 'SESSION_EXPIRED') { console.error('Run `npm run login` again.'); break; }
      store.mark(state, job.id, 'error', { error: e.message });
    }
    store.save(state);
    if (!DRY) await waas.sleep(rnd(cfg.limits.delayMinSec, cfg.limits.delayMaxSec));
  }
  store.save(state);
  if (ctx) await ctx.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
