// Is every line a side added (base..side) in the result? Counts by file; prints each missing line's place, cut short.
// Usage: node added-kept.js <repo> <base> <side> <result>
'use strict';
const { spawnSync } = require('child_process');
const [repo, base, side, result] = process.argv.slice(2);
if (!result) { console.error('usage: node added-kept.js <repo> <base> <side> <result>'); process.exit(2); }
const git = (args) => { const r = spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024, windowsHide: true }); if (r.status !== 0) throw new Error('git ' + args.join(' ') + ': ' + r.stderr.slice(0, 200)); return r.stdout; };
const diff = git(['diff', '--no-color', '--no-ext-diff', '-U0', '--text', `${base}..${side}`]);
let file = null, added = 0, missing = 0, binary = 0; const cache = new Map(), out = [];
const linesOf = (f) => { if (!cache.has(f)) { const r = spawnSync('git', ['-C', repo, 'show', `${result}:${f}`], { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024, windowsHide: true }); cache.set(f, r.status === 0 ? new Set(r.stdout.split('\n').map((l) => l.replace(/\r$/, ''))) : null); } return cache.get(f); };
for (const raw of diff.split('\n')) {
  const l = raw.replace(/\r$/, '');
  if (l.startsWith('+++ ')) { file = l === '+++ /dev/null' ? null : l.replace(/^\+\+\+ (?:b\/)?/, ''); continue; }
  if (l.startsWith('Binary files ')) { binary++; continue; }
  if (!file || !l.startsWith('+') || l.startsWith('+++')) continue;
  const text = l.slice(1); if (!text.trim()) continue;
  added++;
  const set = linesOf(file);
  if (!set || !set.has(text)) { missing++; if (out.length < 12) out.push(`  ${file}: ${text.slice(0, 110)}`); }
}
console.log(`${base.slice(0, 7)}..${side.slice(0, 7)} against ${result.slice(0, 7)}: ${added} added lines, ${missing} not in the result, ${binary} binary files not read`);
for (const o of out) console.log(o);
process.exit(missing ? 1 : 0);
