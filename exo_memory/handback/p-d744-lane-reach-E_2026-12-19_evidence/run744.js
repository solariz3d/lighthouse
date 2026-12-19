// D744 lane-reach (E): N lane-B samples for each of P2, P3, P4 on P's held 1bf782164, through the diagnostic copy (mkdiag744.js).
// The cut, the home, the mtime rule (mode A: each file's last commit time at the cut, shifted by run time - message time) and the
// --replay call are run743c.js / rundiag.js's, unchanged; the only change is the loop: each message is fired N times, its mtimes
// set once before its first sample, each sample's lanes written to diag/<id>-<i>.json, and the reader skipped ($E_NOREAD).
// Usage: node run744.js [N]   (default 30)
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');

const HERE = __dirname;
const HOOK = path.join(HERE, 'recall-diag.js');
const WTS = HERE;
const REPO = 'C:/Users/nname/Desktop/lighthouse';
const N = +(process.argv[2] || 30);
const IDS = (process.env.E_IDS || 'P2,P3,P4').split(',');
const msgs = JSON.parse(fs.readFileSync(path.join(HERE, 'messages.json'), 'utf8'));
const CUT = { P1: '445a233e9', P2: '29d87ab14', P3: 'f7e2e63c3', P4: '0a3cb3319', Q1: '3320df6d5', Q2: '3320df6d5', Q3: '445a233e9', Q4: '8d99bc04d' };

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
    room_path: path.join(WTS, `wt-${cut}`, 'exo_memory', 'BOOT.md'),
    scratch_dir: 'C:\\consonance-scratch',
  }, null, 1));
  return h;
}
const G = 'loop/graph_D';
const LAP = ['loop/map_recall_lighthouse_2026-12-18-D.md', 'loop/map_d734_reds_2026-12-18-D.md', 'loop/packet_d734_recall_2026-12-18.md', 'loop/packet_d734_replan_2026-12-18.md', 'loop/packet_d742_pass8_2026-12-19.md', 'loop/scan_D734_2026-12-19.md', 'loop/map_pass7_2026-12-19-D.md', G+'742.json', 'loop/packet_d743_pass9_2026-12-19.md', 'loop/scan_D742_2026-12-19.md', G+'743.json', G+'734.json',
  'loop/packet_d744_pass10_2026-12-19.md', 'loop/scan_D743_2026-12-19.md', G+'744.json'];

const mode = 'D';
const result = { N, lapFilesPresent: {}, mtime: {}, runs: [] };
for (const id of IDS) {
  const c = CUT[id]; const wt = path.join(WTS, `wt-${c}`);
  result.lapFilesPresent[c] = LAP.filter((f) => fs.existsSync(path.join(wt, 'exo_memory', f)));
  for (const f of result.lapFilesPresent[c]) fs.rmSync(path.join(wt, 'exo_memory', f));
}
fs.mkdirSync(path.join(HERE, 'diag'), { recursive: true });
fs.mkdirSync(path.join(HERE, `out-${mode}`), { recursive: true });
for (const m of msgs.filter((x) => IDS.includes(x.id))) {
  const cut = CUT[m.id];
  const wt = path.join(WTS, `wt-${cut}`);
  const ct = commitTimes(cut);
  const offset = Date.now() - Date.parse(m.ts);
  let set = 0, unknown = 0;
  for (const f of listMd(path.join(wt, 'exo_memory'))) {
    const r = path.relative(wt, f).replace(/\\/g, '/');
    const t = ct.get(r);
    if (t === undefined) { unknown++; continue; }
    const when = new Date(t * 1000 + offset);
    fs.utimesSync(f, when, when); set++;
  }
  result.mtime[`${mode}-${m.id}`] = { set, unknown };
  const h = home(mode, cut);
  for (let i = 1; i <= N; i++) {
    const t0 = Date.now();
    const d = path.join(HERE, 'diag', `${m.id}-${i}.json`);
    const r = spawnSync(process.execPath, [HOOK, '--replay', m.text], { env: { ...process.env, USERPROFILE: h, E_DIAG: d, E_NOREAD: '1' }, encoding: 'utf8', maxBuffer: 1 << 24 });
    const ms = Date.now() - t0;
    fs.writeFileSync(path.join(HERE, `out-${mode}`, `${m.id}-${i}.err`), r.stderr || '');
    const x = { id: m.id, i, cut, status: r.status, out_bytes: Buffer.byteLength(r.stdout || ''), err_bytes: Buffer.byteLength(r.stderr || ''), diag: fs.existsSync(d), ms };
    result.runs.push(x);
    console.log(x.id, x.i, 'exit', x.status, 'out', x.out_bytes, 'err', x.err_bytes, 'diag', x.diag, x.ms + 'ms');
    fs.writeFileSync(path.join(HERE, 'result-744.json'), JSON.stringify(result, null, 1));
  }
}
console.log(JSON.stringify(result.lapFilesPresent), JSON.stringify(result.mtime));
