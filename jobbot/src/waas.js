// Work at a Startup (YC) via a saved logged-in browser session. Selectors are best-effort
// and isolated here so they are easy to fix if the site changes.
const path = require('path');
const { chromium } = require('playwright');
const PROFILE = process.env.JOBBOT_PROFILE || path.join(__dirname, '..', 'data', 'browser');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const open = (headless) => chromium.launchPersistentContext(PROFILE, { headless, viewport: { width: 1280, height: 900 } });

async function listJobs(ctx, query = 'software engineer') {
  const page = await ctx.newPage();
  try {
    await page.goto(`https://www.workatstartup.com/jobs?role=eng&q=${encodeURIComponent(query)}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForSelector('a[href*="/jobs/"]', { timeout: 20000 });
    const jobs = await page.$$eval('a[href*="/jobs/"]', (as) => as.map((a) => ({
      url: a.href, title: a.textContent.trim().split('\n')[0].trim(),
      company: (a.closest('div') && a.closest('div').innerText.split('\n')[0]) || '' })));
    const seen = new Set();
    return jobs.filter((j) => j.title && !seen.has(j.url) && seen.add(j.url))
      .map((j) => ({ ...j, id: `waas:${j.url.split('/').filter(Boolean).pop()}`, source: 'waas', description: '' }));
  } finally { await page.close(); }
}

async function apply(ctx, job, letter, dry) {
  const page = await ctx.newPage();
  try {
    await page.goto(job.url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    if (/sign_in|login/.test(page.url())) throw new Error('SESSION_EXPIRED');
    const btn = page.getByRole('button', { name: /apply/i }).or(page.getByRole('link', { name: /apply/i })).first();
    if (!(await btn.count())) return 'no-apply-button';
    await btn.click();
    const box = page.locator('textarea').first();
    await box.waitFor({ timeout: 15000 });
    await box.fill(letter);
    if (dry) return 'dry-run';
    await page.getByRole('button', { name: /send|submit/i }).first().click();
    await sleep(2500);
    return 'applied';
  } finally { await page.close(); }
}
module.exports = { open, listJobs, apply, sleep };
