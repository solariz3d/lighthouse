'use strict';
/* rule-lines: every standing rule line about one topic, wherever a seat reads it. When he rules, the old rule that says the opposite stands in some other file: this puts them side by side. */
const fs = require('fs'), os = require('os'), path = require('path');
const { refuse } = require('../../lib/tree.js');
const HERE = path.resolve(__dirname, '..', '..', '..', '..'), BRIEF = 'consonance/src-tauri/brief';
const list = (dir, fits) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => fits.test(f)).sort().map((f) => path.join(dir, f)) : []);
const memories = (home) => { const p = path.join(home, '.claude', 'projects'); return fs.existsSync(p) ? fs.readdirSync(p).flatMap((d) => list(path.join(p, d, 'memory'), /\.md$/)) : []; };
const SHELVES = {
  briefs: (repo) => [...list(path.join(repo, BRIEF), /\.md$/), path.join(repo, 'consonance/GATES.md')],
  cores: (repo) => [...list(path.join(repo, BRIEF, 'core'), /\.md$/), path.join(repo, 'exo_memory/librarian/core.md')],
  carries: (repo) => list(path.join(repo, 'exo_memory/pinned'), /\.md$/),
  hooks: (repo) => list(path.join(repo, 'consonance/hooks'), /^(?!.*\.test\.).*\.js$/),
  global: (repo, home) => [path.join(home, '.claude', 'CLAUDE.md')],
  memory: (repo, home) => memories(home),
  map: (repo) => ['BOOT.md', 'SOURCE.md'].map((f) => path.join(repo, 'exo_memory', f)),
};
// of a hook, what it says and not what it does
const speaks = (line) => /^\s*(\/\/|\/?\*)/.test(line) || /(['"`])(?:(?!\1).)*\s(?:(?!\1).)*\1/.test(line);
function find({ topic, not, around, where, repo, home }) {
  const words = topic.split(';').map((s) => s.trim()).filter(Boolean); if (!words.length) throw refuse('topic is empty');
  const fits = words.map((w) => new RegExp(w, 'i')), out = not ? new RegExp(not, 'i') : null, wanted = where === 'all' ? Object.keys(SHELVES) : where.split(',').map((s) => s.trim());
  for (const w of wanted) if (!SHELVES[w]) throw refuse(`where: ${w} is no shelf; ${Object.keys(SHELVES).join(', ')}`);
  const found = [], missing = [];
  for (const shelf of wanted) {
    const files = SHELVES[shelf](repo, home).filter((f) => fs.existsSync(f)); if (!files.length) { missing.push(shelf); continue; }
    for (const file of files) {
      const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/), hits = lines.flatMap((l, i) => (fits.some((r) => r.test(l)) && !(out && out.test(l)) && (shelf !== 'hooks' || speaks(l)) ? [i] : []));
      if (hits.length) found.push({ shelf, file, hits, lines, show: [...new Set(hits.flatMap((i) => Array.from({ length: 2 * around + 1 }, (_, k) => i - around + k)))].filter((i) => i >= 0 && i < lines.length) });
    }
  }
  return { found, missing };
}
async function run({ inputs, out, log }) {
  const around = Number(inputs.around); if (!Number.isInteger(around) || around < 0) throw refuse('around is a whole number, 0 or more');
  const repo = path.resolve(inputs.repo || HERE), home = path.resolve(inputs.home || os.homedir()), { found, missing } = find({ ...inputs, around, repo, home }), text = [], say = (s) => { text.push(s); log(s); };
  for (const { shelf, file, hits, lines, show } of found) { say(`== ${shelf}: ${file.replace(/\\/g, '/')}`); for (const i of show) say(`${hits.includes(i) ? ' ' : '|'}${i + 1}: ${lines[i].trim().slice(0, 400)}`); }
  say(`${found.reduce((n, f) => n + f.hits.length, 0)} lines in ${found.length} files${missing.length ? `; nothing to read for: ${missing.join(', ')}` : ''}`);
  fs.writeFileSync(path.join(out, 'rule-lines.txt'), text.join('\n') + '\n'); return found.length ? 0 : 1;
}
const leftIn = () => [];   // the files are only read
module.exports = { run, leftIn, find };
