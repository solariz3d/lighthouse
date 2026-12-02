// bpeq.js <treeA> <treeB> <copiesDir> <calls.json>: is the built bank the same on two trees, bit for bit? Run in a child per tree, each printing one JSON line:
//  1. each copied core track (eq-), opened through the shell: sha of every piece's bankPlan key and of JSON(toSegments(doc));
//  2. the rolling drag's probes (calls.json) and a sweep of probes (bases 20-88.45° over 300-1000 m, changes -100..+100° by 7°, spans 40..L by L/9), through spanHolds:
//     the answers, and sha of every bankPlan key the probes laid, in order.
// Prints per item same / DIFFERENT and the counts. No track name is written out: tracks are numbered as listed.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawnSync } = require('child_process');
const sha = (t) => crypto.createHash('sha256').update(t).digest('hex').slice(0, 16);
const [, , A, B, DIR, CALLS, child] = process.argv;
async function side(T) {
  T = path.resolve(T);
  const AD = require(path.join(T, 'src/core/adapter.js')), EXT = require(path.join(T, 'src/core/extend.js')), { createCoreShell } = require(path.join(T, 'app/core/coreshell.js'));
  const out = { tracks: [], probes: [], sweep: [] };
  const tracks = fs.readdirSync(DIR).filter((f) => f.startsWith('eq-') && f.endsWith('.t180track')).sort();
  for (const f of tracks) {
    const src = (n, ext) => { const p = path.join(DIR, n + ext); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; };
    const storage = { openDoc: async (n) => src(n, '.t180track'), openUndo: async (n) => src(n, '.t180undo'), saveDoc: async () => {}, saveUndo: async () => {}, listDocs: async () => [], docSavedAt: async () => null, backupDoc: async () => 'b', saveAutosave: async () => {}, clearAutosave: async () => {}, openAutosave: async () => null };
    const s = await createCoreShell({ storage, autosaveMs: 0 }); await s.open(f.slice(3, -'.t180track'.length));
    const d = s.getState().history.present;
    const keys = AD.bankPlan(d).map((p) => p.key), windows = keys.filter((k) => k.includes('#')).length;
    out.tracks.push({ pieces: d.pieces.length, windows, plan: sha(JSON.stringify(keys)), segs: sha(JSON.stringify(AD.toSegments(d))) });
  }
  const bp = AD.bankPlan, keys = []; AD.bankPlan = function (d) { const r = bp.apply(this, arguments); keys.push(r.map((p) => p.key).join('\n')); return r; };
  const seen = new Set();
  for (const c of JSON.parse(fs.readFileSync(CALLS, 'utf8'))) { const k = JSON.stringify([c.ch, c.a, c.b, c.base, c.span]); if (seen.has(k)) continue; seen.add(k); out.probes.push(EXT.spanHolds(c.ch, c.a, c.b, c.base, c.span)); }
  out.probeKeys = sha(keys.join('\n\n')); out.probeLays = keys.length; keys.length = 0;
  const DEG = Math.PI / 180;
  for (const st of [20, 45, 88.45, -60]) for (const L of [300, 1000]) for (let ch = -100; ch <= 100; ch += 7) for (let j = 1; j <= 9; j++) {
    const span = Math.max(40, (L * j) / 9 - 1);
    out.sweep.push(EXT.spanHolds('phi', st * DEG, (st + ch) * DEG, { step: st * DEG, length: L }, span));
  }
  out.sweepKeys = sha(keys.join('\n\n')); out.sweepLays = keys.length; out.sweepWindows = keys.filter((k) => k.includes('#')).length;
  out.sweep = sha(JSON.stringify(out.sweep)) + ` (${out.sweep.length}, ${out.sweep.filter(Boolean).length} hold)`;
  return out;
}
if (child) { side(child).then((o) => console.log(JSON.stringify(o))); }
else {
  const run = (T) => { const r = spawnSync(process.execPath, [__filename, A, B, DIR, CALLS, T], { encoding: 'utf8', maxBuffer: 1 << 26 }); if (r.status) { console.error(r.stderr); process.exit(2); } return JSON.parse(r.stdout.trim().split('\n').pop()); };
  const a = run(A), b = run(B);
  let same = 0;
  a.tracks.forEach((x, i) => { const eq = JSON.stringify(x) === JSON.stringify(b.tracks[i]); if (eq) same++; console.log(`track ${i + 1}: ${x.pieces} pieces, ${x.windows} with a window: ${eq ? 'same' : 'DIFFERENT ' + JSON.stringify([x, b.tracks[i]])}`); });
  console.log(`tracks: ${same} of ${a.tracks.length} the same (bankPlan keys and toSegments)`);
  console.log(`drag probes: ${a.probes.length} answers ${JSON.stringify(a.probes) === JSON.stringify(b.probes) ? 'same' : 'DIFFERENT'}; ${a.probeLays} lays, keys ${a.probeKeys === b.probeKeys ? 'same' : 'DIFFERENT'} (${a.probeKeys} / ${b.probeKeys})`);
  console.log(`sweep: ${a.sweep} vs ${b.sweep}: ${a.sweep === b.sweep ? 'same' : 'DIFFERENT'}; ${a.sweepLays} vs ${b.sweepLays} lays (${a.sweepWindows} with a window), keys ${a.sweepKeys === b.sweepKeys ? 'same' : 'DIFFERENT'}`);
}
