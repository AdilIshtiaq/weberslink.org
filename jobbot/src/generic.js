// Best-effort auto-apply on arbitrary external job pages (Remotive/RemoteOK -> company ATS).
// Fills visible fields by label/name, attaches the resume, submits, and only reports
// "applied" if a success message appears. Anything else is "manual" (never a false success).
const fs = require('fs');
const OK = /thank you|thanks for appl|application (has been )?(received|submitted|sent)|successfully (submitted|applied)/i;

function fieldValue(hint, p) {
  const h = hint.toLowerCase();
  if (/e-?mail/.test(h)) return p.email;
  if (/first.?name/.test(h)) return (p.name || '').split(' ')[0];
  if (/last.?name|surname/.test(h)) return (p.name || '').split(' ').slice(1).join(' ');
  if (/full.?name|^name|your name/.test(h)) return p.name;
  if (/phone|mobile/.test(h)) return p.phone;
  if (/linkedin/.test(h)) return p.linkedin;
  if (/github/.test(h)) return p.github;
  if (/portfolio|website|url/.test(h)) return p.website;
  return null;
}

async function apply(ctx, job, letter, cfg, dry) {
  const p = cfg.profile;
  if (!p.email) return 'manual:no-email-in-config';
  const page = await ctx.newPage();
  try {
    await page.goto(job.url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    const link = page.getByRole('link', { name: /apply/i }).or(page.getByRole('button', { name: /apply/i })).first();
    if (await link.count()) {
      const popup = page.waitForEvent('popup', { timeout: 5000 }).catch(() => null);
      await link.click().catch(() => {});
      const np = await popup;
      if (np) { await page.close(); return await fill(np, p, letter, dry); }
    }
    return await fill(page, p, letter, dry);
  } catch (e) { return `manual:${e.message.slice(0, 60)}`; }
  finally { await page.close().catch(() => {}); }
}

async function fill(page, p, letter, dry) {
  await page.waitForLoadState('domcontentloaded').catch(() => {});
  if (await page.locator('iframe[src*="captcha"], .g-recaptcha, .h-captcha, [data-sitekey]').count()) return 'manual:captcha';
  const inputs = page.locator('input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]):not([type=submit]), textarea');
  let filled = 0, email = false;
  for (let i = 0; i < await inputs.count(); i++) {
    const el = inputs.nth(i);
    if (!(await el.isVisible().catch(() => false))) continue;
    const hint = await el.evaluate((n) => [n.name, n.id, n.placeholder, n.getAttribute('aria-label'),
      n.labels && n.labels[0] && n.labels[0].innerText].join(' '));
    const isArea = await el.evaluate((n) => n.tagName === 'TEXTAREA');
    const v = isArea ? letter : fieldValue(hint, p);
    if (v) { await el.fill(v); filled++; if (/e-?mail/i.test(hint)) email = true; }
    else if (await el.getAttribute('required') !== null) return 'manual:unknown-required-field';
  }
  if (!email) return 'manual:no-application-form';
  if (p.resumePath && fs.existsSync(p.resumePath)) {
    const f = page.locator('input[type=file]').first();
    if (await f.count()) await f.setInputFiles(p.resumePath).catch(() => {});
  }
  if (dry) return 'dry-run';
  const submit = page.getByRole('button', { name: /submit|send|apply/i }).last();
  if (!(await submit.count())) return 'manual:no-submit';
  await submit.click();
  await page.waitForTimeout(4000);
  return OK.test(await page.innerText('body').catch(() => '')) ? 'applied' : 'manual:unconfirmed';
}
module.exports = { apply, fieldValue };
