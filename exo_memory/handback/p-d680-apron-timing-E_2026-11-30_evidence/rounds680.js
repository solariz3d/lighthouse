// rounds680.js (pane E, D680: time the apron preview): the work inside ONE session of mine, run in one heavy-run slot (--run --timing) while my other slot is held IDLE
// and my exclusive hold (no slot) parks every other run (session680.js). Rounds, each:
//   1. the frame pair: <kind> (df = app/test/drag-frame.test.js, sf = app/test/sculpt-frame.test.js) on the base tree, then on the tip tree: one fresh node process
//      a run, the whole file, --test-concurrency=1, TAP kept (runner678.js's runOnce and row record, unchanged, so analyse678.js reads the session as before);
//   2. with `opens`: six opens (open680.js), t02 and ELYSIUM on each of the three trees, the trees' order rotated by round and the tracks' order alternated.
// Before every run: his game (quiet678.js; a game ends MY child only and stops the session, nothing of his closed), free memory (under 8 GB stops it), my hold
// (holdage680.js: a hold labelled "E D680" with a start time), and that the round fits before the hold is 88 min old (else the session stops: fewer than N whole
// rounds is void, as registered). sf only: the other slot is my idle holder (runner678's rule). After the rounds, with `census=<tree>`: the census copy
// (zz-e680-census-<kind>.test.js, made by mkcensus680.js) runs ONCE in that tree, its rows written to census-<kind>.jsonl. It is never scored.
// <out>/done is written at the end however it ends, so the idle holder lets go.
// usage: node rounds680.js <out dir> <N> <df|sf> base=<tree> tip=<tree> [ref=<tree>] [opens] [census=<tree>]
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { spawn, spawnSync } = require('child_process');
const Q = require('./quiet678.js'), HA = require('./holdage680.js');
const [out, nArg, kind, ...rest] = process.argv.slice(2), N = Number(nArg);
const FILE = { sf: 'app/test/sculpt-frame.test.js', df: 'app/test/drag-frame.test.js' }[kind];
const trees = Object.fromEntries(rest.filter((a) => /^(base|tip|ref)=/.test(a)).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const OPENS = rest.includes('opens'), CENSUS = (rest.find((a) => a.startsWith('census=')) || '').slice(7) || null;
const TRACKS = [['t02', 'C:/consonance-scratch/o-d680/his/t02.t180track'], ['elysium', trees.tip ? path.join(trees.tip, 'test/fixtures/elysium-2026-10-22.t180track') : null]];
if (!out || !(N > 0) || !FILE || !trees.base || !trees.tip || (OPENS && !trees.ref)) { console.error('usage: node rounds680.js <out dir> <N> <df|sf> base=<tree> tip=<tree> [ref=<tree>] [opens] [census=<tree>]'); process.exit(2); }
fs.mkdirSync(path.join(out, 'opens'), { recursive: true });
const done = path.join(out, 'done'), jl = path.join(out, `${kind}.jsonl`);
const log = (s) => { const l = `${new Date().toISOString()} ${s}`; console.log(l); fs.appendFileSync(path.join(out, 'rounds.log'), l + '\n'); };
const head = (d) => spawnSync('git', ['-C', d, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
const dirty = (d) => spawnSync('git', ['-C', d, 'status', '--short'], { encoding: 'utf8' }).stdout.trim().split(/\r?\n/).filter(Boolean).length;
const FLOOR = 8 * 1024 ** 3;
function otherIsMyIdle() {
  const L = Q.locks(), slots = [L['heavy-run.lock'], L['heavy-run.2.lock']];
  const mine = slots.filter((s) => s && s.mine && s.alive).length, idle = slots.filter((s) => s && !s.mine && s.alive && /held IDLE on purpose/.test(s.cmd || '') && /^E D680/.test(s.cmd || '')).length;
  return { ok: mine === 1 && idle === 1 && !L['heavy-run.3.lock'] && !!L['heavy-run.hold'] && /^E D680/.test(L['heavy-run.hold'].cmd || ''), L };
}
/** one child (node <args>) in cwd, output to file; his game polled every 30 s and MY child ended if one starts */
function child(args, cwd, file, env = {}) {
  return new Promise((resolve) => {
    const fd = fs.openSync(file, 'w'), t0 = Date.now();
    const c = spawn(process.execPath, args, { cwd, stdio: ['ignore', fd, fd], env: { ...process.env, CONSONANCE_DATA: Q.DATA, ...env }, windowsHide: true });
    let game = null;
    const iv = setInterval(() => { const g = Q.games(); if (!g.ok && !game) { game = g.unreadable ? 'process list unreadable' : g.games.join(', '); spawnSync('taskkill', ['/PID', String(c.pid), '/T', '/F'], { windowsHide: true }); } }, 30000);
    c.on('exit', (code) => { clearInterval(iv); fs.closeSync(fd); resolve({ code, seconds: +((Date.now() - t0) / 1000).toFixed(1), t0, game }); });
  });
}
/** may the next run start? returns null, or why not */
function gate(what, needMs) {
  const g = Q.games(); if (!g.ok) return g.unreadable ? 'the process list could not be read' : `his game runs (${g.games.join(', ')}); nothing closed`;
  if (os.freemem() < FLOOR) return `free memory ${(os.freemem() / 1024 ** 3).toFixed(1)} GB, under 8 GB`;
  let started; try { started = HA.holdStarted(Q.DATA); } catch (e) { return e.message; }
  if (!process.env.CONSONANCE_HEAVY_RUN_TOKEN) return 'no heavy-run token: not run in a slot of mine';
  const age = Date.now() - started;
  if (age + needMs > HA.LIMIT_MS) return `${what} would end past ${HA.LIMIT_MS / 60000} min of my hold (age ${(age / 60000).toFixed(1)} min, need ${(needMs / 60000).toFixed(1)})`;
  if (kind === 'sf') { const o = otherIsMyIdle(); if (!o.ok) return `the other slot is not my idle holder, or the hold is not mine: ${JSON.stringify(o.L)}`; }
  return null;
}
async function frameRun(k, label, dir) {
  const snap = Q.snapshot(), tap = path.join(out, `${kind}-${String(k).padStart(2, '0')}-${label}.tap`);
  const r = await child(['--test', '--test-concurrency=1', '--test-reporter=tap', FILE], dir, tap);
  const text = fs.readFileSync(tap, 'utf8');
  const row = { timing: kind, k, label, sha: head(dir).slice(0, 7), start: new Date(r.t0).toISOString(), seconds: r.seconds, exit: r.code, game: r.game, snap, freeGB: +(os.freemem() / 1024 ** 3).toFixed(1) };
  row.rows = [...text.matchAll(/^(not ok|ok) \d+ - (row \w+)[^\n]*/gm)].map((m) => ({ row: m[2], ok: m[1] === 'ok', skip: /# SKIP/.test(m[0]) }));
  fs.appendFileSync(jl, JSON.stringify(row) + '\n');
  log(`${kind} ${k} ${label} (${row.sha}): ${row.rows.map((x) => `${x.row} ${x.skip ? 'SKIP' : x.ok ? 'ok' : 'FAIL'}`).join(', ')}; ${row.seconds} s; busy before ${snap.busyPct}%`);
  if (r.game) return `${r.game} found during ${kind} ${k} ${label}; my test child was ended; not a sample`;
  if (row.rows.some((x) => x.skip && x.row !== 'row 5')) return `the timed rows were skipped at ${kind} ${k} ${label} (its TAP says why)`;
  if (!row.rows.length) return `no rows in the TAP of ${kind} ${k} ${label} (exit ${r.code})`;
  return null;
}
async function openRun(k, label, dir, track, file) {
  const f = path.join(out, 'opens', `open-${String(k).padStart(2, '0')}-${label}-${track}.json`);
  const r = await child([path.join(__dirname, 'open680.js'), dir, label, file, f, '180'], __dirname, f.replace(/\.json$/, '.console.txt'));
  let j = null; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { /* none written */ }
  const row = { k, label, sha: head(dir).slice(0, 7), track, exit: r.code, seconds: r.seconds, game: r.game, derived: j && j.derived, timedOut: j && j.timedOut, aborted: j && j.aborted, failed: j && j.failed, errors: j && j.errors.length, consoleErrors: j && j.consoleErrors.length, title: j && j.title, minFreeGB: j && +j.minFreeGB.toFixed(1) };
  fs.appendFileSync(path.join(out, 'opens.jsonl'), JSON.stringify(row) + '\n');
  log(`open ${k} ${label} ${track}: ${JSON.stringify(row.derived)}; exit ${r.code}, ${r.seconds} s`);
  if (r.game) return `${r.game} found during open ${k} ${label} ${track}; my child was ended`;
  if (r.code !== 0 || !j || j.failed || j.aborted) return `open ${k} ${label} ${track} failed: exit ${r.code}${j && j.aborted ? `, ${j.aborted}` : ''}${j && j.failed ? `, ${String(j.failed).slice(0, 200)}` : ''}`;
  return null;
}
(async () => {
  try {
    log(`start ${kind}: ${Object.entries(trees).map(([l, d]) => `${l} = ${head(d).slice(0, 7)} (${dirty(d)} changes)`).join(' / ')}; ${N} rounds; opens ${OPENS}; census ${CENSUS ? `${head(CENSUS).slice(0, 7)} (${dirty(CENSUS)} untracked or changed: the census copies)` : 'none'}; token ${process.env.CONSONANCE_HEAVY_RUN_TOKEN ? 'set' : 'NOT SET'}`);
    const L = [['base', trees.base], ['tip', trees.tip]].map(([l, d]) => [head(d).slice(0, 7), d]);
    const O = OPENS ? [['base', trees.base], ['ref', trees.ref], ['tip', trees.tip]].map(([l, d]) => [head(d).slice(0, 7), d]) : [];
    outer: for (let k = 1; k <= N; k++) {
      const need = 2 * HA.RUN_MS[kind] + (OPENS ? 6 * HA.RUN_MS.open : 0);
      let why = gate(`round ${k}`, need); if (why) { log(`STOPPED before round ${k}: ${why}`); break; }
      log(`round ${k} starts`);
      for (const [label, dir] of L) { why = gate(`${kind} ${k} ${label}`, 0) || await frameRun(k, label, dir); if (why) { log(`STOPPED: ${why}`); break outer; } }
      if (OPENS) {
        const rot = O.slice((k - 1) % 3).concat(O.slice(0, (k - 1) % 3)), tr = k % 2 ? TRACKS : [...TRACKS].reverse();
        for (const [tname, tfile] of tr) for (const [label, dir] of rot) { why = gate(`open ${k} ${label} ${tname}`, 0) || await openRun(k, label, dir, tname, tfile); if (why) { log(`STOPPED: ${why}`); break outer; } }
      }
      log(`round ${k} whole`);
    }
    if (CENSUS && !/STOPPED/.test(fs.readFileSync(path.join(out, 'rounds.log'), 'utf8'))) {
      const why = gate('the census', HA.RUN_MS.census);
      if (why) log(`census NOT RUN: ${why}`);
      else {
        const r = await child(['--test', '--test-concurrency=1', '--test-reporter=tap', `app/test/zz-e680-census-${kind}.test.js`], CENSUS, path.join(out, `census-${kind}.tap`), { E680_CENSUS: path.join(out, `census-${kind}.jsonl`) });
        log(`census ${kind} (${head(CENSUS).slice(0, 7)}, not scored): exit ${r.code}, ${r.seconds} s${r.game ? `, STOPPED by ${r.game}` : ''}`);
      }
    }
    log('done');
  } catch (e) { log(`rounds680 failed: ${e.stack}`); process.exitCode = 1; }
  finally { fs.writeFileSync(done, new Date().toISOString() + '\n'); }
})();
