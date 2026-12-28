#!/usr/bin/env node
'use strict';
// heavy-run-line.test.js: THE LINE before the heavy-run slots (D923): first come, first served; a timing that stops nobody while it waits; runs that say which checkout they
// work on; the lane for runs under 90 s; and the file from before the line running beside this one. Real processes, each against a data folder of its own.
const { describe, it: test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path'), { spawn, spawnSync } = require('node:child_process');
process.env.CONSONANCE_CONFIG = path.join(require('node:os').tmpdir(), 'no-such-consonance-config.json');
const H = require('./heavy-run.js'), HELPER = path.join(__dirname, 'heavy-run.js');
const OLD = (() => { const r = spawnSync('git', ['show', 'ad2f307cd3b7ab58f62c062293960f7f2791f395:consonance/tools/heavy-run.js'], { cwd: __dirname, encoding: 'utf8', maxBuffer: 1 << 24, windowsHide: true }); return r.status === 0 ? r.stdout : null; })();   // the file from before the line
const top = require('./scratch.js').mkdtemp('heavy-line-'); let rows = 0;
process.on('exit', () => { try { fs.rmSync(top, { recursive: true, force: true }); } catch (_) {} });
const world = () => { const d = path.join(top, `r${++rows}`), data = path.join(d, 'data'); fs.mkdirSync(data, { recursive: true }); for (const c of ['a', 'b', 'c', 'e']) fs.mkdirSync(path.join(d, c, '.git'), { recursive: true }); const log = path.join(d, 'log'); fs.writeFileSync(log, ''); return { d, data, log, co: (c) => path.join(d, c) }; };
const env = (w, seat) => { const e = { ...process.env, CONSONANCE_DATA: w.data }; delete e[H.TOKEN_ENV]; delete e.CONSONANCE_PANE; delete e.NODE_TEST_CONTEXT; if (seat) e.CONSONANCE_PANE = seat; return e; };
// one run of `ms`, or HELD until its let(), that says in the log when it begins and ends; started in the data folder, which is no checkout
const HELD = 'held';
const go = (w, name, ms, opts = {}, { file = HELPER, seat } = {}) => {
  const src = `const fs=require('fs'),H=require(${JSON.stringify(file)});H.hold({cmd:${JSON.stringify(name)},pollMs:60,...${JSON.stringify(opts)}});const say=(t)=>fs.appendFileSync(${JSON.stringify(w.log)},t+' ${name}\\n');say('+');const over=()=>{say('-');process.exit(0)};${ms === HELD ? `const at=setInterval(()=>{if(fs.existsSync(${JSON.stringify(path.join(w.d, 'end-' + name))})){clearInterval(at);over()}},20)` : `setTimeout(over,${ms})`};`;
  const cp = spawn(process.execPath, ['-e', src], { cwd: w.data, env: env(w, seat), stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true }); let err = ''; cp.stderr.on('data', (b) => { err += b; });
  return { cp, let: () => fs.writeFileSync(path.join(w.d, 'end-' + name), ''), err: () => err, end: new Promise((r) => cp.on('close', (code) => r({ code, err }))) }; };
const said = (w) => fs.readFileSync(w.log, 'utf8').trim().split('\n').filter(Boolean);
const until = async (what, ms = 40000) => { for (const t = Date.now(); !what();) { if (Date.now() - t > ms) throw new Error('waited too long'); await new Promise((r) => setTimeout(r, 20)); } };
const line = (w) => fs.readdirSync(w.data).filter((n) => /^heavy-run\.wait-/.test(n)), waiting = (w, n) => until(() => line(w).length === n);
const clean = (w) => assert.deepStrictEqual(fs.readdirSync(w.data).filter((n) => /^heavy-run/.test(n) && n !== 'heavy-run.jsonl'), [], 'nothing is left behind');   // the log stays
// the most that were at work at once, and in one checkout
const most = (w, of = () => true) => { let now = 0, top = 0; for (const l of said(w)) { if (!of(l.slice(2))) continue; now += l[0] === '+' ? 1 : -1; top = Math.max(top, now); } return top; };

describe('the line', { concurrency: 4 }, () => {
test('a timing that waits stops nobody: another run starts and ends while it is in line, no hold is up, and then it runs alone', async () => {
  const w = world(), long = go(w, 'long', HELD, { on: [w.co('a')] }); await until(() => said(w).length === 1);
  const timing = go(w, 'timing', 300, { exclusive: true, timing: true, on: [w.co('b')] }); await waiting(w, 1); assert.ok(!fs.existsSync(path.join(w.data, H.HOLD_NAME)), 'no hold while it waits');
  const later = go(w, 'later', 200, { on: [w.co('c')] }); await later.end; long.let(); for (const r of [long, timing, later]) assert.strictEqual((await r.end).code, 0, r.err());
  assert.deepStrictEqual(said(w), ['+ long', '+ later', '- later', '- long', '+ timing', '- timing']); clean(w);
});
test('a timing gets its turn: once it has waited its time, those who came after it stand behind it', async () => {
  const w = world(), a = go(w, 'a', HELD, { on: [w.co('a')], patienceMs: 0 }); await until(() => said(w).length === 1);
  const timing = go(w, 'timing', 200, { exclusive: true, on: [w.co('b')], patienceMs: 0 }); await waiting(w, 1);
  const later = go(w, 'later', 100, { on: [w.co('c')], patienceMs: 0 }); await waiting(w, 2); a.let(); for (const r of [a, timing, later]) assert.strictEqual((await r.end).code, 0, r.err());
  assert.deepStrictEqual(said(w), ['+ a', '- a', '+ timing', '- timing', '+ later', '- later']); clean(w);
});
test('a run that slips in between the timing\'s look and its hold is seen: the timing does not start beside it, and its hold is down while it waits', () => {
  const w = world(); let armed = true, seen = 0;
  const now = () => { if (armed && line(w).length) { armed = false; fs.writeFileSync(path.join(w.data, 'heavy-run.2.lock'), JSON.stringify({ pid: 4242, seat: 'x', cmd: 'slipped in', tree: '/t/x', started: new Date().toISOString(), token: 'X' })); } return Date.now(); };
  assert.throws(() => H.acquire({ cmd: 'timing', dataDir: w.data, env: {}, tree: '/t/t', exclusive: true, alive: () => true, now, maxWaitMs: 700, pollMs: 40, log: (s) => { if (/must be alone/.test(s)) { seen++; assert.ok(!fs.existsSync(path.join(w.data, H.HOLD_NAME))); } } }), (e) => e.code === 'HEAVY_RUN_TIMEOUT' && /slipped in/.test(e.message));
  assert.strictEqual(armed, false); assert.strictEqual(seen, 1); assert.ok(!fs.existsSync(path.join(w.data, H.HOLD_NAME)));
});
test('first come, first served: six that wait for one slot go in the order they came', async () => {
  const w = world(), runs = [go(w, 'r0', HELD, { slots: 1 })]; await until(() => said(w).length === 1);
  for (let i = 1; i < 6; i++) { runs.push(go(w, 'r' + i, 60, { slots: 1 })); await waiting(w, i); }
  runs[0].let();
  for (const r of runs) assert.strictEqual((await r.end).code, 0, r.err()); assert.deepStrictEqual(said(w).filter((l) => l[0] === '+'), ['r0', 'r1', 'r2', 'r3', 'r4', 'r5'].map((n) => '+ ' + n)); clean(w);
});
test('with two slots: a free one is kept for the first who can use it, not for one who waits for his own checkout, and nobody passes that one into it', () => {
  const at = (tree, more = {}) => ({ at: 0, works: [{ tree }], ...more }), live = [{ k: 1, h: { works: [{ tree: 'A' }] } }], ask = (me, ahead, more = {}) => H.turn({ me, live, ahead, free: [2], lane: true, n: 2, t: 1000, patienceMs: 5000, ...more });
  assert.strictEqual(ask(at('B'), []).go, 2); assert.strictEqual(ask(at('B'), [at('C')]).why, 'full', 'C came first and can start: the slot is his');
  assert.strictEqual(ask(at('B'), [at('A')]).go, 2, 'the one before waits for A and cannot use the slot'); assert.strictEqual(ask(at('C'), [at('A'), at('C')]).why, 'line');
  assert.strictEqual(ask(at('B'), [at('C')], { live: [], free: [1, 2] }).go, 1, 'two are free, one is his'); assert.strictEqual(ask(at('B', { short: true }), [at('C')]).go, H.SHORT_SLOT);
  assert.strictEqual(ask(at('B'), [at('T', { exclusive: true })]).go, 2, 'a timing that still waits lets him by'); assert.strictEqual(ask(at('B'), [at('T', { exclusive: true })], { t: 6000 }).why, 'line'); assert.strictEqual(ask(at('B'), [at('T', { exclusive: true })], { live: [], free: [1, 2] }).why, 'line', 'it can start this instant');
});
test('a build for him goes before all that wait, and only the lander can say so', async () => {
  const w = world(); fs.writeFileSync(path.join(w.data, 'letters.json'), JSON.stringify({ 'seat-r': 'R', 'seat-b': 'B' }));
  const a = go(w, 'a', HELD, { slots: 1 }); await until(() => said(w).length === 1); const b = go(w, 'b', 60, { slots: 1 }); await waiting(w, 1);
  const no = await go(w, 'no', 60, { slots: 1, first: true }, { seat: 'seat-b' }).end; assert.strictEqual(no.code, 2); assert.match(no.err, /--first is the lander's/);
  const r = go(w, 'build', 60, { slots: 1, first: true }, { seat: 'seat-r' }); await waiting(w, 2); a.let(); for (const x of [a, b, r]) assert.strictEqual((await x.end).code, 0, x.err());
  assert.deepStrictEqual(said(w).filter((l) => l[0] === '+'), ['+ a', '+ build', '+ b']); clean(w);
});
test('two started in one folder, each in a checkout of its own, run at the same time', async () => {
  const w = world(), a = go(w, 'a', HELD, { on: [w.co('a')] }); await until(() => said(w).length === 1); const b = go(w, 'b', 100, { on: [w.co('b')] }); await b.end; a.let();
  for (const r of [a, b]) assert.strictEqual((await r.end).code, 0, r.err()); assert.deepStrictEqual(said(w), ['+ a', '+ b', '- b', '- a']); clean(w);
});
test('two in one checkout, started in two folders: the second waits; two that only read it do not', async () => {
  const w = world(), inside = path.join(w.co('a'), 'deep'); fs.mkdirSync(inside); const a = go(w, 'a', HELD, { on: [w.co('a')] }); await until(() => said(w).length === 1);
  const b = go(w, 'b', 60, { on: [inside] }), c = go(w, 'c', 60, { reads: [w.co('a')] }); await waiting(w, 2); a.let(); for (const r of [a, b, c]) assert.strictEqual((await r.end).code, 0, r.err());
  assert.strictEqual(said(w)[1], '- a'); assert.strictEqual(most(w), 1);
  const v = world(), d = go(v, 'd', HELD, { reads: [v.co('a')] }); await until(() => said(v).length === 1); const e = go(v, 'e', 60, { reads: [v.co('a')] }); await e.end; d.let(); for (const r of [d, e]) await r.end; assert.deepStrictEqual(said(v), ['+ d', '+ e', '- e', '- d']);
});
test('a crowd of twelve in four checkouts, started at once: never two in one checkout, never three at work, and all come through', async () => {
  const w = world(), runs = []; for (let i = 0; i < 12; i++) runs.push(go(w, 'abce'[i % 4] + i, 120, { on: [w.co('abce'[i % 4])] }));
  for (const r of runs) assert.strictEqual((await r.end).code, 0, r.err()); assert.strictEqual(said(w).length, 24); assert.ok(most(w) <= 2); for (const c of 'abce') assert.strictEqual(most(w, (n) => n[0] === c), 1, c); clean(w);
});
test('the paths a run was given say its checkout when it does not say it itself; a place that is no checkout is refused', () => {
  const w = world(); assert.deepStrictEqual(H.worksOf({ on: [path.join(w.co('a'), 'x.js'), path.join(w.d, 'out')], tree: H.NON_GIT_TREE }).map((x) => x.tree), [H.checkoutOf(w.co('a'))]);
  assert.deepStrictEqual(H.worksOf({ on: [path.join(w.d, 'out')], tree: H.NON_GIT_TREE }).map((x) => x.tree), [H.NON_GIT_TREE]); assert.throws(() => H.saidWorks({ on: [w.data] }), /no checkout/); assert.deepStrictEqual(H.saidWorks({ on: ['none'] }), []);
});
const cli = (w, args, code) => spawnSync(process.execPath, [HELPER, '--run', ...args, '--', process.execPath, '-e', code], { cwd: w.data, env: env(w), encoding: 'utf8', timeout: 30000, windowsHide: true });
test('a short run has a lane of its own beside two long ones, and must say where it works', async () => {
  const w = world(), a = go(w, 'a', HELD, { on: [w.co('a')] }), b = go(w, 'b', HELD, { on: [w.co('b')] }); await until(() => said(w).length === 2);
  const s = cli(w, ['--short', '--on', 'none', '--cmd', 'pic'], `require('fs').appendFileSync(${JSON.stringify(w.log)},'+ pic\\n- pic\\n')`); assert.strictEqual(s.status, 0, s.stderr);
  const bare = cli(w, ['--short', '--cmd', 'pic'], '0'); assert.strictEqual(bare.status, 2); assert.match(bare.stderr, /--short needs --on/);
  for (const r of [a, b]) { r.let(); await r.end; } assert.deepStrictEqual(said(w).slice(2, 4), ['+ pic', '- pic']); clean(w);
});
test('a short run that is not short is ended with all it started, says so, and its lane is free', async () => {
  const w = world(), mark = path.join(w.d, 'alive'), kid = `setInterval(()=>require('fs').writeFileSync(${JSON.stringify(mark)},String(Date.now())),50)`;
  const r = spawnSync(process.execPath, ['-e', `require(${JSON.stringify(HELPER)}).runCli(['--short','--on','none','--cmd','x','--',process.execPath,'-e',${JSON.stringify(`require('child_process').spawn(process.execPath,['-e',${JSON.stringify(kid)}],{stdio:'ignore'});setInterval(()=>{},1000)`)}],{shortMs:1200}).then((c)=>process.exit(c))`], { cwd: w.data, env: env(w), encoding: 'utf8', timeout: 30000, windowsHide: true });
  assert.strictEqual(r.status, 5, r.stderr); assert.match(r.stderr, /was ended/); const last = fs.readFileSync(mark, 'utf8'); await new Promise((q) => setTimeout(q, 400)); assert.strictEqual(fs.readFileSync(mark, 'utf8'), last, 'what it started is ended too'); clean(w);
});
test('one that was killed in line does not hold up those behind it', async () => {
  const w = world(), a = go(w, 'a', HELD, { slots: 1 }); await until(() => said(w).length === 1); const dead = go(w, 'dead', 60, { slots: 1 }); await waiting(w, 1); dead.cp.kill('SIGKILL'); await dead.end;
  const b = go(w, 'b', 60, { slots: 1 }); await until(() => line(w).some((f) => fs.readFileSync(path.join(w.data, f), 'utf8').includes('"b"'))); a.let(); assert.strictEqual((await b.end).code, 0, b.err()); await a.end; assert.deepStrictEqual(said(w), ['+ a', '- a', '+ b', '- b']); clean(w);
});
test('giving up is told: the line is left, and the words go to the board by the seat\'s own mount', () => {
  const w = world(), told = [], seat = 'seat-b'; fs.writeFileSync(path.join(w.data, 'letters.json'), JSON.stringify({ [seat]: 'B' })); fs.writeFileSync(path.join(w.data, 'mcp.consonance.B.json'), JSON.stringify({ mcpServers: { consonance: { url: 'http://127.0.0.1:1/mcp/abc' } } }));
  H.tellGivenUp(new Error('heavy-run: gave up after 90m'), { cmd: 'pictures', dataDir: w.data, env: { CONSONANCE_PANE: seat }, spawnFn: (...a) => { told.push(a[1]); return { unref() {} }; } });
  assert.strictEqual(told.length, 1); assert.match(told[0][3], /GAVE UP.*pictures.*did NOT run/s);
  fs.writeFileSync(path.join(w.data, H.LOCK_NAME), JSON.stringify({ pid: process.pid, seat: 'x', cmd: 'y', started: new Date().toISOString(), token: 'T' }));
  assert.throws(() => H.acquire({ cmd: 'z', dataDir: w.data, env: {}, tree: '/t/z', maxWaitMs: 100, pollMs: 20, log() {} }), (e) => e.code === 'HEAVY_RUN_TIMEOUT'); assert.deepStrictEqual(line(w), []);
});
test('beside the file from before the line: never two in one checkout, a timing of either is alone, and none waits for ever', { skip: !OLD && 'the record here does not reach back to the older file' }, async () => {
  const w = world(), file = path.join(w.d, 'heavy-run.js'), git = (c) => { fs.rmSync(path.join(w.co(c), '.git'), { recursive: true }); assert.strictEqual(spawnSync('git', ['init', '-q', w.co(c)], { windowsHide: true }).status, 0); }; git('a'); git('b'); fs.writeFileSync(file, OLD.replace(/require\('\.\//g, () => `require('${__dirname.replace(/\\/g, '/')}/`));
  const old = (name, ms, c, more = {}) => { const src = `process.chdir(${JSON.stringify(w.co(c))});const fs=require('fs'),H=require(${JSON.stringify(file)});H.hold({cmd:'${name}',pollMs:60,...${JSON.stringify(more)}});const say=(t)=>fs.appendFileSync(${JSON.stringify(w.log)},t+' ${name}\\n');say('+');setTimeout(()=>{say('-');process.exit(0)},${ms})`; const cp = spawn(process.execPath, ['-e', src], { env: env(w), stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true }); let err = ''; cp.stderr.on('data', (b) => { err += b; }); return { err: () => err, end: new Promise((r) => cp.on('close', (code) => r({ code }))) }; };
  const runs = []; for (let i = 0; i < 4; i++) { runs.push(old('aO' + i, 150, 'a')); runs.push(go(w, 'aN' + i, 150, { on: [w.co('a')] })); runs.push(go(w, 'bN' + i, 150, { on: [w.co('b')] })); }
  runs.push(old('tO', 200, 'b', { exclusive: true })); runs.push(go(w, 'tN', 200, { exclusive: true, on: ['none'] })); runs.push(go(w, 'two', 150, { on: [w.co('a'), w.co('b')] }));
  for (const r of runs) assert.strictEqual((await r.end).code, 0, r.err()); const at = said(w); assert.strictEqual(at.length, 30); assert.strictEqual(most(w, (n) => n[0] === 'a' || n === 'two'), 1); assert.strictEqual(most(w, (n) => n[0] === 'b' || n === 'two'), 1);
  for (const t of ['tO', 'tN']) assert.strictEqual(at.indexOf('- ' + t), at.indexOf('+ ' + t) + 1, t + ' was alone'); for (const t of ['tO', 'tN']) { let n = 0; for (const l of at) { if (l === '+ ' + t) break; n += l[0] === '+' ? 1 : -1; } assert.strictEqual(n, 0, 'nothing was at work when ' + t + ' began'); }
});
});
test('a run waits in its slot until its memory and what must stay free are there, says so once, and gives up in the end', () => {
  const G1 = 1024 ** 3, said = [], frees = [3, 9, 17]; let t = 0, i = 0; const base = { log: (s) => said.push(s), now: () => t, sleep: (ms) => { t += ms; } };
  assert.strictEqual(H.waitMemory({ ...base, need: 10, keep: 6, free: () => frees[Math.min(i++, 2)] * G1 }), true); assert.strictEqual(t, 10000); assert.deepStrictEqual(said.length, 1); assert.match(said[0], /3\.0 GB free, 16 needed/);
  t = 0; assert.strictEqual(H.waitMemory({ ...base, need: 0, keep: 6, free: () => G1, waitMs: 60000 }), false); assert.match(said.at(-1), /not started/);
  assert.strictEqual(H.waitMemory({ ...base, free: () => 0 }), true, 'a machine that sets nothing asks nothing');
});
test('a run without the memory it asked for does not start and gives its slot back; a --gb that is no number is refused', () => {
  const w = world(), run = (gb) => spawnSync(process.execPath, ['-e', `const os=require('os');os.freemem=()=>0;const H=require(${JSON.stringify(HELPER)});let t=Date.now();const real=Date.now;Atomics.wait=()=>{t+=6e5};Date.now=()=>t;Promise.resolve(H.runCli(['--on','none','--gb','${gb}','--cmd','x','--',process.execPath,'-e','console.log("RAN")'])).then((c)=>process.exit(c))`], { cwd: w.data, env: env(w), encoding: 'utf8', timeout: 30000, windowsHide: true });
  const r = run('4'); assert.strictEqual(r.status, 4, r.stderr); assert.doesNotMatch(r.stdout, /RAN/); assert.match(r.stderr, /not started/); assert.deepStrictEqual(fs.readdirSync(w.data).filter((f) => /^heavy-run.*\.lock$/.test(f)), []);
  assert.strictEqual(run('lots').status, 2); clean(w);
});
