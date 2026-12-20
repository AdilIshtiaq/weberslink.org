// Cover letter: Gemini API if GEMINI_API_KEY set, else a plain template. Never throws.
function template(job, cfg) {
  const p = cfg.profile;
  return `Hi,\n\nI'm ${p.name}, a ${p.headline}. ${p.summary}\n\n` +
    `The ${job.title} role at ${job.company || 'your company'} looks like a strong fit with my work in ` +
    `${(p.skills || []).slice(0, 4).join(', ')}. I'd love to chat.\n\nBest,\n${p.name}`;
}
async function letter(job, cfg, fetchFn = fetch) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return template(job, cfg);
  const model = process.env.JOBBOT_MODEL || 'gemini-2.5-flash';
  try {
    const r = await fetchFn(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'x-goog-api-key': key, 'content-type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text:
        `Write a short (under 130 words), specific, honest, non-generic application note from the candidate to the hiring team. No placeholders, no invented facts, plain text only.\n\nCandidate: ${JSON.stringify(cfg.profile)}\n\nJob: ${job.title} at ${job.company}\n${(job.description || '').slice(0, 3000)}` }] }] }),
    });
    if (!r.ok) return template(job, cfg);
    const d = await r.json();
    const t = d.candidates && d.candidates[0] && d.candidates[0].content.parts[0].text;
    return t && t.trim() ? t.trim() : template(job, cfg);
  } catch { return template(job, cfg); }
}
module.exports = { letter, template };
