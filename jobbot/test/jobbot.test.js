const test = require('node:test');
const assert = require('node:assert');
const { score, pick } = require('../src/match');
const { letter, template } = require('../src/letter');
const cfg = require('../config.example.json');

test('scores and filters', () => {
  const jobs = [
    { title: 'Node Developer', description: 'react and python' },
    { title: 'Principal Engineer, senior staff', description: 'node' },
    { title: 'Chef', description: '' },
  ];
  assert.strictEqual(score(jobs[1], cfg), -1);
  const out = pick(jobs, cfg);
  assert.deepStrictEqual(out.map((j) => j.title), ['Node Developer']);
});
test('letter falls back without key / on API failure', async () => {
  delete process.env.GEMINI_API_KEY;
  const job = { title: 'Dev', company: 'Acme' };
  assert.strictEqual(await letter(job, cfg), template(job, cfg));
  process.env.GEMINI_API_KEY = 'x';
  assert.strictEqual(await letter(job, cfg, async () => { throw new Error('net'); }), template(job, cfg));
  assert.strictEqual(await letter(job, cfg, async () => ({ ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: ' hi ' }] } }] }) })), 'hi');
  delete process.env.GEMINI_API_KEY;
});
test('store round trip', () => {
  process.env.JOBBOT_DB = require('os').tmpdir() + '/jobbot-test-' + process.pid + '.json';
  const store = require('../src/store');
  const s = store.load(); store.mark(s, 'a', 'applied'); store.save(s);
  assert.ok(store.isSeen(store.load(), 'a'));
});
test('generic field mapping', () => {
  const { fieldValue } = require('../src/generic');
  const p = { name: 'Ada Lovelace', email: 'a@b.c', phone: '1' };
  assert.strictEqual(fieldValue('first_name', p), 'Ada');
  assert.strictEqual(fieldValue('Last name', p), 'Lovelace');
  assert.strictEqual(fieldValue('Email address', p), 'a@b.c');
  assert.strictEqual(fieldValue('favorite color', p), null);
});
