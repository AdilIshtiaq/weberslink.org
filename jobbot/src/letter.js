// Cover letter: Claude API if ANTHROPIC_API_KEY set, else a plain template. Never throws.
function template(job, cfg) {
  const p = cfg.profile;
  return `Hi,\n\nI'm ${p.name}, a ${p.headline}. ${p.summary}\n\n` +
    `The ${job.title} role at ${job.company || 'your company'} looks like a strong fit with my work in ` +
    `${(p.skills || []).slice(0, 4).join(', ')}. I'd love to chat.\n\nBest,\n${p.name}`;
}
async function letter(job, cfg, fetchFn = fetch) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return template(job, cfg);
  try {
    const r = await fetchFn('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.JOBBOT_MODEL || 'claude-sonnet-5-5',
        max_tokens: 500,
        messages: [{ role: 'user', content:
          `Write a short (under 130 words), specific, honest, non-generic application note from the candidate to the hiring team. No placeholders, no invented facts, plain text only.\n\nCandidate: ${JSON.stringify(cfg.profile)}\n\nJob: ${job.title} at ${job.company}\n${(job.description || '').slice(0, 3000)}` }],
      }),
    });
    if (!r.ok) return template(job, cfg);
    const d = await r.json();
    const t = d.content && d.content[0] && d.content[0].text;
    return t && t.trim() ? t.trim() : template(job, cfg);
  } catch { return template(job, cfg); }
}
module.exports = { letter, template };
