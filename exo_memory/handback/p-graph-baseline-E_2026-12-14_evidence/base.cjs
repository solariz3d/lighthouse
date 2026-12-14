// L366 S0 (E): tokens per seat in a time window, from usage.js's own reader (readResponses + seatNamer, its dedup and
// seat names), split build/hub; hub TURNS counted from the hub seats' transcripts; merges on both mains in the window.
// node base.cjs <startISO> <endISO> <label>
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const U = require('C:/Consonance/lighthouse/consonance/tools/usage.js');
const [, , A, B, label] = process.argv;
const t0 = Date.parse(A), t1 = Date.parse(B);
if (!Number.isFinite(t0) || !Number.isFinite(t1)) throw new Error('need two ISO times');
const opts = U.parseArgs([], process.env);
const { responses } = U.readResponses(opts.projectsDir, t0 - 86400000);
const seatOf = U.seatNamer(opts);
const BUILD = new Set(['A', 'B', 'C', 'D', 'E', 'O', 'P']), HUB = new Set(['MAIN', 'LIBRARIAN']);
const z = () => ({ calls: 0, input: 0, output: 0, cacheWrite: 0, cacheRead: 0 });
const add = (s, r) => { s.calls++; for (const k of ['input', 'output', 'cacheWrite', 'cacheRead']) s[k] += r[k]; };
const seats = {}, group = { build: z(), hub: z(), other: z() }, dirsOf = {};
let kw = z();
for (const r of responses.values()) {
  if (r.ts < t0 || r.ts >= t1) continue;
  const s = seatOf(r.dir); (seats[s] = seats[s] || z()); add(seats[s], r);
  (dirsOf[s] = dirsOf[s] || new Set()).add(r.dir);
  add(group[BUILD.has(s) ? 'build' : HUB.has(s) ? 'hub' : 'other'], r);
  if (r.keepWarm) add(kw, r);
}
// hub turns: a real prompt (a user row, not a side chain, whose content is text, not only tool results) in the window
const turns = {};
for (const s of Object.keys(dirsOf).filter((s) => HUB.has(s))) {
  let n = 0, warm = 0;
  for (const d of dirsOf[s]) {
    const root = path.join(opts.projectsDir, d);
    const walk = (p) => { for (const e of fs.readdirSync(p, { withFileTypes: true })) { const q = path.join(p, e.name); if (e.isDirectory()) { if (e.name !== 'subagents') walk(q); } else if (/\.jsonl(\.orphaned)?$/.test(e.name)) {
      if (fs.statSync(q).mtimeMs < t0) continue;
      require('C:/Consonance/lighthouse/consonance/tools/sourced.js').eachLine(q, (line) => {
        if (!line || line.indexOf('"type":"user"') < 0) return; let v; try { v = JSON.parse(line); } catch (_) { return; }
        if (v.type !== 'user' || v.isSidechain || v.isMeta || !v.message) return; const ts = Date.parse(v.timestamp); if (!(ts >= t0 && ts < t1)) return;
        const c = v.message.content; const text = typeof c === 'string' ? c : Array.isArray(c) ? c.filter((x) => x && x.type === 'text').map((x) => x.text).join('') : '';
        if (!text.trim()) return; if (text.trim().startsWith(U.KEEP_WARM_PREFIX)) { warm++; return; } n++; }); } } };
    walk(root);
  }
  turns[s] = { turns: n, keepWarmTurns: warm };
}
const merges = (repo) => { try { return execFileSync('git', ['-C', repo, 'log', 'origin/main', '--first-parent', '--merges', `--since=${A}`, `--until=${B}`, '--format=%h %cI %s'], { encoding: 'utf8' }).trim().split('\n').filter(Boolean); } catch (e) { return ['ERR ' + e.message.slice(0, 80)]; } };
const out = { label, window: [A, B], hours: +((t1 - t0) / 3600000).toFixed(2), seats, group, keepWarm: kw, hubTurns: turns,
  merges: { builder: merges(process.env.BUILDER), lighthouse: merges('C:/Consonance/lighthouse') } };
console.log(JSON.stringify(out, null, 1));
