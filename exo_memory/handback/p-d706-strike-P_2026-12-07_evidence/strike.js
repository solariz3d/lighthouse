// strike.js (pane P, D706 landing): take B's lut-derived figures out of the unpushed history, origin/main..main, in B's five paths only.
// The substitutions are B's own forward strike (STRIKE's line diff against its parent), hunk by hunk, as whole-line blocks; circle22.out
// becomes STRIKE's stub. Every other byte of every commit is kept: author, committer, dates and message are copied from the raw object,
// only the tree and parent lines change, and a commit whose tree and parents do not change keeps its sha. It writes objects only; it
// moves no ref. Prints the old and new head and the commits rewritten.
// usage: node strike.js <repo> <out.json>
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const [repo, outJson] = process.argv.slice(2);
const git = (args, opts = {}) => execFileSync('git', args, { cwd: repo, maxBuffer: 1 << 30, windowsHide: true, ...opts });
const gits = (args, opts) => git(args, opts).toString('utf8').trim();
const STRIKE = 'b9cfafc969ac7d5099c964d6c974f058523fc161';
const H = 'exo_memory/handback/';
const MD = { car0: H + 'p-d706-car0-B_2026-12-07.md', car21: H + 'p-d706-car21-B_2026-12-07.md', car22: H + 'p-d706-car22-B_2026-12-07.md', forces: H + 'p-d706-forces-B_2026-12-07.md' };
const CIRCLE = H + 'p-d706-car22-B_2026-12-07_evidence/circle22.out';
const FIVE = [MD.car0, MD.car21, MD.car22, MD.forces, CIRCLE];
// the figure hunks, by their old start line in STRIKE's diff (car22's -204, -211 and -213 are B's added text and a label fix, not figures)
const KEEP = { [MD.car0]: [584], [MD.car21]: [40, 63, 313], [MD.forces]: [32, 87, 102], [MD.car22]: [84, 202] };
const MAP = {};
for (const [p, starts] of Object.entries(KEEP)) {
  const d = gits(['diff', '-U0', STRIKE + '^', STRIKE, '--', p]).split('\n');
  const hunks = []; let cur = null;
  for (const l of d) {
    const m = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(l);
    if (m) { cur = { start: +m[1], old: [], neu: [] }; hunks.push(cur); continue; }
    if (!cur) continue;
    if (l.startsWith('-') && !l.startsWith('---')) cur.old.push(l.slice(1)); else if (l.startsWith('+') && !l.startsWith('+++')) cur.neu.push(l.slice(1));
  }
  MAP[p] = hunks.filter((h) => starts.includes(h.start));
  if (MAP[p].length !== starts.length || MAP[p].some((h) => !h.old.length || !h.neu.length)) throw new Error('hunks not as expected in ' + p);
}
const stub = git(['cat-file', 'blob', `${STRIKE}:${CIRCLE}`]);
const blobCache = new Map(); const hits = {};
function transform(p, oid) {
  const key = p + ' ' + oid; if (blobCache.has(key)) return blobCache.get(key);
  const buf = git(['cat-file', 'blob', oid]); let out = oid;
  if (p === CIRCLE) { if (!buf.equals(stub)) out = gits(['hash-object', '-w', '--stdin'], { input: stub }); }
  else {
    const s = buf.toString('utf8'); if (!Buffer.from(s, 'utf8').equals(buf)) throw new Error('not utf8: ' + p + ' ' + oid);
    let lines = s.split('\n'); let n = 0;
    for (const h of MAP[p]) for (let i = 0; i + h.old.length <= lines.length; i++) {
      if (h.old.every((x, k) => lines[i + k] === x)) { lines.splice(i, h.old.length, ...h.neu); i += h.neu.length - 1; n++; } }
    if (n) { const t = lines.join('\n'); out = gits(['hash-object', '-w', '--stdin'], { input: Buffer.from(t, 'utf8') }); hits[key] = n; }
  }
  blobCache.set(key, out); return out;
}
const oldHead = gits(['rev-parse', 'refs/heads/main']), base = gits(['rev-parse', 'refs/remotes/origin/main']);
const list = gits(['rev-list', '--reverse', '--topo-order', '--parents', `${base}..${oldHead}`]).split('\n').map((l) => l.split(' '));
const newOf = new Map(); const tmpIndex = path.join(path.dirname(outJson), 'strike.index'); const rewritten = [];
for (const [c, ...parents] of list) {
  const raw = git(['cat-file', 'commit', c]); const s = raw.toString('utf8'); if (!Buffer.from(s, 'utf8').equals(raw)) throw new Error('commit not utf8 ' + c);
  const tree = /^tree ([0-9a-f]{40})\n/.exec(s)[1];
  const ls = gits(['ls-tree', '-r', '--full-tree', c, '--', ...FIVE]).split('\n').filter(Boolean).map((l) => { const [meta, p] = l.split('\t'); const [mode, , oid] = meta.split(' '); return { mode, oid, p }; });
  const changes = ls.map((e) => ({ ...e, neu: transform(e.p, e.oid) })).filter((e) => e.neu !== e.oid);
  let newTree = tree;
  if (changes.length) {
    const env = { ...process.env, GIT_INDEX_FILE: tmpIndex };
    git(['read-tree', tree], { env });
    for (const e of changes) git(['update-index', '--cacheinfo', `${e.mode},${e.neu},${e.p}`], { env });
    newTree = gits(['write-tree'], { env });
  }
  const np = parents.map((p) => newOf.get(p) || p);
  if (newTree === tree && np.every((p, i) => p === parents[i])) { newOf.set(c, c); continue; }
  // only the header's tree and parent lines change
  const hdrEnd = s.indexOf('\n\n'); const hdr = s.slice(0, hdrEnd).split('\n'); let pi = 0;
  const nh = hdr.map((l) => (l.startsWith('tree ') ? 'tree ' + newTree : l.startsWith('parent ') ? 'parent ' + np[pi++] : l));
  if (pi !== parents.length) throw new Error('parents mismatch ' + c);
  const body = nh.join('\n') + s.slice(hdrEnd);
  const nc = gits(['hash-object', '-t', 'commit', '-w', '--stdin'], { input: Buffer.from(body, 'utf8') });
  newOf.set(c, nc); rewritten.push({ old: c, neu: nc, tree: newTree !== tree, paths: changes.map((e) => e.p.split('/').pop()) });
}
try { fs.unlinkSync(tmpIndex); } catch (e) { if (e.code !== 'ENOENT') throw e; }
const newHead = newOf.get(oldHead);
fs.writeFileSync(outJson, JSON.stringify({ base, oldHead, newHead, count: list.length, rewritten, hits }, null, 1));
console.log(`base ${base}\nold head ${oldHead}\nnew head ${newHead}\ncommits in range ${list.length}; rewritten ${rewritten.length} (tree changed in ${rewritten.filter((r) => r.tree).length})`);
console.log('first rewritten: ' + (rewritten[0] ? rewritten[0].old : 'none'));
console.log('blob substitutions: ' + Object.entries(hits).map(([k, n]) => `${k.split(' ')[0].split('/').pop()} ${k.split(' ')[1].slice(0, 9)}: ${n}`).join('; '));
