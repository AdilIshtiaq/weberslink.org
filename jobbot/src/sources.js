const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
async function getJson(url, fetchFn) {
  const r = await fetchFn(url, { headers: { 'user-agent': 'jobbot/1.0' } });
  if (!r.ok) throw new Error(`${url} -> ${r.status}`);
  return r.json();
}
async function remotive(fetchFn = fetch) {
  const d = await getJson('https://remotive.com/api/remote-jobs?category=software-dev', fetchFn);
  return (d.jobs || []).map((j) => ({ id: `remotive:${j.id}`, source: 'remotive', title: j.title,
    company: j.company_name, url: j.url, description: strip(j.description) }));
}
async function remoteok(fetchFn = fetch) {
  const d = await getJson('https://remoteok.com/api', fetchFn);
  return d.filter((j) => j && j.id && j.position).map((j) => ({ id: `remoteok:${j.id}`, source: 'remoteok',
    title: j.position, company: j.company, url: j.url, description: strip(j.description) }));
}
module.exports = { remotive, remoteok };
