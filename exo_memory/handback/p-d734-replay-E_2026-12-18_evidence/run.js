// D734 replay (pane E): the positive control again, each message against the lighthouse tree at the last commit before it.
// The hook is the pinned copy ../recall-30525abce.js (A's 30525abce), run unchanged through --replay, as in the first control.
// Modes, run in this order (the order matters: A rewrites mtimes):
//   B  mtimes as the sparse checkout left them (every file minutes old: recency the same for all)
//   A  mtimes rebuilt: each file's last commit time at the cut, shifted by (run time - message time), so the hook's
//      now - mtime equals message time - commit time, as it was when he typed
//   D  diagnostic only, A's mtimes: a copy of the hook with the final .slice(0, K) widened, to see where a target ranks past 3
// Usage: node run.js   (writes home-*, data-*, out-*/ and result.json beside itself)
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');

const HERE = __dirname;
const E = path.dirname(HERE);
const HOOK = path.join(E, 'recall-30525abce.js');
const REPO = 'C:/Users/nname/Desktop/lighthouse';
const msgs = JSON.parse(fs.readFileSync(path.join(E, 'messages.json'), 'utf8'));
const CUT = { P1: '445a233e9', P2: '29d87ab14', P3: 'f7e2e63c3', P4: '0a3cb3319', Q1: '3320df6d5', Q2: '3320df6d5', Q3: '445a233e9', Q4: '8d99bc04d' };

// The diagnostic copy: one edit, the output slice; every constant as pinned.
const DIAG = path.join(HERE, 'recall-diag-widened.js');
const src = fs.readFileSync(HOOK, 'utf8');
const needle = '.sort((a, b) => b.score - a.score).slice(0, K);';
if (src.split(needle).length !== 2) throw new Error('diag: the slice line is not found exactly once');
const needle2 = 'res.ctx = render(top, terms);';
if (src.split(needle2).length !== 2) throw new Error('diag: the render line is not found exactly once');
// render() gets the top K only: with the widened list its per-passage share goes negative and its trim loop never ends (seen 05:5xZ, the first D run hung).
fs.writeFileSync(DIAG, src.replace(needle, '.sort((a, b) => b.score - a.score).slice(0, 1000);').replace(needle2, 'res.ctx = render(top.slice(0, K), terms);'));

// Last commit time (unix s) per exo_memory .md at a cut, from git log (newest first, so the first sighting wins).
const ctCache = new Map();
function commitTimes(cut) {
  if (ctCache.has(cut)) return ctCache.get(cut);
  const out = execFileSync('git', ['-C', REPO, 'log', '--no-renames', '--format=@%ct', '--name-only', cut, '--', 'exo_memory'], { encoding: 'utf8', maxBuffer: 1 << 30 });
  const m = new Map(); let t = 0;
  for (const l of out.split('\n')) {
    if (l.startsWith('@')) t = +l.slice(1); else if (l.endsWith('.md') && !m.has(l)) m.set(l, t);
  }
  ctCache.set(cut, m); return m;
}
function listMd(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) listMd(p, out); else if (e.name.toLowerCase().endsWith('.md')) out.push(p);
  }
  return out;
}

function home(mode, cut) {
  const h = path.join(HERE, `home-${mode}-${cut}`);
  fs.mkdirSync(h, { recursive: true });
  fs.writeFileSync(path.join(h, '.consonance.json'), JSON.stringify({
    data_dir: path.join(HERE, `data-${mode}`).replace(/\\/g, '/'),
    room_path: path.join(HERE, `wt-${cut}`, 'exo_memory', 'BOOT.md'),
    scratch_dir: 'C:\\consonance-scratch',
  }, null, 1));
  return h;
}

// The lap's own files: absent at every cut is the expectation; checked, not assumed.
const LAP = ['loop/map_recall_lighthouse_2026-12-18-D.md', 'loop/map_d734_reds_2026-12-18-D.md', 'loop/packet_d734_recall_2026-12-18.md', 'loop/packet_d734_replan_2026-12-18.md', 'loop/graph_D734.json'];

const result = { lapFilesPresent: {}, mtime: {}, runs: [] };
for (const c of new Set(Object.values(CUT))) {
  const wt = path.join(HERE, `wt-${c}`);
  result.lapFilesPresent[c] = LAP.filter((f) => fs.existsSync(path.join(wt, 'exo_memory', f)));
  for (const f of result.lapFilesPresent[c]) fs.rmSync(path.join(wt, 'exo_memory', f));   // the packet: leave them out even where older
}

const MODES = process.argv.slice(2).length ? process.argv.slice(2) : ['B', 'A', 'D'];   // the first run did B, A, then hung in D; D rerun alone
for (const mode of MODES) {
  fs.mkdirSync(path.join(HERE, `out-${mode}`), { recursive: true });
  for (const m of msgs) {
    const cut = CUT[m.id];
    const wt = path.join(HERE, `wt-${cut}`);
    if (mode !== 'B') {
      const ct = commitTimes(cut);
      const offset = Date.now() - Date.parse(m.ts);   // ms
      let set = 0, unknown = 0;
      for (const f of listMd(path.join(wt, 'exo_memory'))) {
        const r = path.relative(wt, f).replace(/\\/g, '/');
        const t = ct.get(r);
        if (t === undefined) { unknown++; continue; }
        const when = new Date(t * 1000 + offset);
        fs.utimesSync(f, when, when); set++;
      }
      result.mtime[`${mode}-${m.id}`] = { set, unknown };
    }
    const h = home(mode, cut);
    const t0 = Date.now();
    const r = spawnSync(process.execPath, [mode === 'D' ? DIAG : HOOK, '--replay', m.text], { env: { ...process.env, USERPROFILE: h }, encoding: 'utf8', maxBuffer: 1 << 24 });
    const ms = Date.now() - t0;
    fs.writeFileSync(path.join(HERE, `out-${mode}`, `${m.id}.out`), r.stdout || '');
    fs.writeFileSync(path.join(HERE, `out-${mode}`, `${m.id}.err`), r.stderr || '');
    result.runs.push({ mode, id: m.id, cut, status: r.status, out_bytes: Buffer.byteLength(r.stdout || ''), err_bytes: Buffer.byteLength(r.stderr || ''), ms });
  }
}
fs.writeFileSync(path.join(HERE, `result-${MODES.join('')}.json`), JSON.stringify(result, null, 1));
console.log(JSON.stringify(result.lapFilesPresent), JSON.stringify(result.mtime));
for (const x of result.runs) console.log(x.mode, x.id, x.cut, 'exit', x.status, 'out', x.out_bytes, 'err', x.err_bytes, x.ms + 'ms');
