// Pure scoring: 1 point per title keyword hit, 1 per skill found in text. Excludes veto.
function score(job, cfg) {
  const title = (job.title || '').toLowerCase();
  const text = `${title} ${(job.description || '').toLowerCase()}`;
  const has = (w) => text.includes(String(w).toLowerCase());
  if ((cfg.match.excludeKeywords || []).some((w) => title.includes(String(w).toLowerCase()))) return -1;
  let s = 0;
  if ((cfg.match.titleKeywords || []).some((w) => title.includes(String(w).toLowerCase()))) s += 1;
  s += (cfg.profile.skills || []).filter(has).length;
  return s;
}
const pick = (jobs, cfg) =>
  jobs.map((j) => ({ ...j, score: score(j, cfg) }))
    .filter((j) => j.score >= cfg.match.minScore)
    .sort((a, b) => b.score - a.score);
module.exports = { score, pick };
