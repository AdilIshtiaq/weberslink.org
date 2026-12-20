const fs = require('fs');
const path = require('path');
const FILE = process.env.JOBBOT_DB || path.join(__dirname, '..', 'data', 'state.json');

function load() {
  try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return { seen: {} }; }
}
function save(s) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(s, null, 2));
  fs.renameSync(tmp, FILE); // atomic: a crash never corrupts state
}
const isSeen = (s, id) => !!s.seen[id];
const mark = (s, id, status, extra = {}) => { s.seen[id] = { status, at: new Date().toISOString(), ...extra }; };
module.exports = { load, save, isSeen, mark };
