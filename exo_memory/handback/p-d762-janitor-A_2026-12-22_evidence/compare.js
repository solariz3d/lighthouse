'use strict';
// compare a plan with P's list: node compare.js <plan.json> ; reads only
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const p = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), G = (b) => (b / 1e9).toFixed(2);
const EV = 'C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d761-lists-P_2026-12-22_evidence/';
const S = 'c:/consonance-scratch/', rel = (x) => x.replace(/\\/g, '/').toLowerCase().replace(S, '');
const could = new Set(fs.readFileSync(EV + 'could_go_worktrees.txt', 'utf8').split('\n').map((l) => l.split('\t')[2]).filter(Boolean).map((x) => x.trim().toLowerCase()));
const builds = new Set(fs.readFileSync(EV + 'build_folders.txt', 'utf8').split('\n').map((l) => l.split('\t')[2]).filter(Boolean).map(rel).map((x) => x.trim()));
const NAMED = ['a-d685/base', 'a-l361rp-base', 'a-l361sk-dbg', 'b-d706/wt', 'b-l374', 'e-d680/wt-census', 'o-d707/wt', 'a-d727/merge', 'b-d757-read4-m', 'c-d738-floor', 'e-d739-fresh-review-ev', 'p-d707/trial', 'p-d738-g2probe'];
const PRE = ['e-d699', 'c-l361s'];   // P named two in each, by folder only
for (const k in p.classes) console.log(k, p.classes[k].length, G(p.classes[k].reduce((a, x) => a + x.bytes, 0)) + ' GB', JSON.stringify(Object.fromEntries(Object.entries(p.kept[k]).map(([a, b]) => [a, b.length]))));
console.log('TOTAL', G(p.total), 'GB at', p.at);
const e = p.classes.e.map((x) => rel(x.path)), named = (x) => NAMED.includes(x) || PRE.some((q) => x.startsWith(q));
console.log("(e) planned, not on P's could-go list:", e.filter((x) => !could.has(x)));
console.log("(e) planned, among the ones P named as not on the list:", e.filter(named));
console.log("(d) planned, not in P's build list:", p.classes.d.map((x) => rel(x.path)).filter((x) => !builds.has(x)));
const inAll = (k, x) => { if (p.classes[k].some((y) => rel(y.path) === x)) return 'PLANNED'; for (const [w, l] of Object.entries(p.kept[k])) if (l.some((y) => rel(y) === x)) return w; return 'not seen'; };
const tally = (set, k) => { const o = {}; for (const x of set) { const w = inAll(k, x); (o[w] = o[w] || []).push(x); } return Object.fromEntries(Object.entries(o).map(([w, l]) => [w, l.length + (l.length < 30 ? ': ' + l.join(' ') : '')])); };
console.log("P's 133 worktrees:", tally(could, 'e')); console.log("P's build folders:", tally(builds, 'd'));
console.log('the named ones:', Object.fromEntries(NAMED.map((x) => [x, inAll('e', x)])));
const gone = [...could].filter((x) => !fs.existsSync(S + x)).length; console.log('of the 133, not on disk now:', gone);
if (process.argv[3] === '--git') for (const x of p.classes.e) {   // an independent look at each planned worktree, not through the janitor
  const g = (...a) => spawnSync('git', ['-C', x.path, ...a], { encoding: 'utf8' }).stdout.trim();
  const st = g('--no-optional-locks', 'status', '--porcelain'), on = g('branch', '-r', '--contains', 'HEAD').split('\n').filter(Boolean).length, inMain = spawnSync('git', ['-C', x.path, 'merge-base', '--is-ancestor', 'HEAD', 'main']).status === 0;
  if (st || (!on && !inMain)) console.log('LOOK', rel(x.path), JSON.stringify(st.slice(0, 100)), 'remote branches', on, 'in main', inMain);
}
