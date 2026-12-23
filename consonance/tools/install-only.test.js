// install-only.test.js — pins dev/shell/install.ps1's SELECTIVITY and its EXCLUSIONS.
//
// WHY THIS FILE EXISTS, and it is a caused defect rather than a discovered one. On 2026-09-07 the
// chair ran install.ps1 to sync ONE drifted file (userprompt_pulse.py). The installer registers
// all-or-nothing, so the same run re-registered hooks\stop.js, l2-overseer.js and l3-overseer.js
// AGAINST A KEEPER RULING THAT WAS ALREADY ON DISK (2026-09-06 06:55,
// exo_memory/librarian/2026-09-06.md:603 — "READY PAIR ONLY"). Removing them again by hand then
// deleted ready-stop.js by substring collision. Backup: ~/.claude/settings.json.bak-20260907-063417.
//
// THE RULING WAS PROSE AND THE INSTALLER WAS DATA, so the installer won. That is the 2026-09-02
// ruling one level up: a control whose only enforcement is that somebody remembers it has a hook's
// failure mode — silent absence. `-Only` is the ergonomic half and it is NOT the fix: it still
// requires the operator to remember to pass it. `Excluded` in $register is the structural half, and
// it is the one the objective needs, because a BARE run has to honour the ruling too.
//
// WHAT THIS ANSWERS IN universe-print.test.js, which says of install.ps1: "Automating it means
// planting files in the repo and in ~/.claude/shell on every suite run, which is a decision for the
// seat that owns the tree." That objection is correct about the REAL tree and does not apply here:
// every run below builds a THROWAWAY REPO (a copy of dev/shell/ and consonance/hooks/) and a
// THROWAWAY USERPROFILE under os.tmpdir(). The installer resolves $repo from $PSScriptRoot and
// $dest from $env:USERPROFILE, so both ends move. Nothing here touches the repo, ~/.claude, or the
// build. The planting the objection refuses is done to the copy.
//
// WHAT IT DOES NOT COVER, stated because a test whose scope is unprinted is the same failure one
// level up:
//   NOT COVERED  the DESKTOP. This machine cannot see it. `Excluded` is repo-wide and the keeper's
//                ruling was spoken about this install; if the desktop legitimately runs l3-overseer
//                (install.ps1's own header, 2026-08-17, says it writes the arc-perceptions he reads
//                every turn) its -Check will now go red with EXCLUDED BUT LIVE. That is deliberate —
//                the script still never unregisters anything — but whether the ruling was meant to
//                reach that machine is the keeper's to say, not this file's to assert.
//   NOT COVERED  the removal path, because install.ps1 HAS none and must not gain one. See the
//                ruling in exo_memory/handback/p-installer-only_2026-09-08.md §3.
//   NOT COVERED  Test-SameHook's separator guard in isolation. Test 5 exercises it through a real
//                re-point, which is the only way it is ever reached.

'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

let pass = 0, fail = 0;
// Nearly all of this file's time is spent waiting for install.ps1, one PowerShell process per run, so several rows run at once. test() only queues a
// row; runQueued(), at the end of the file, runs them. Rows may overlap because each has its own home, the one place the installer writes to, and a
// row that changes its repo has its own repo too. Within a row the runs stay in order.
const AT_ONCE = Math.max(1, Math.min(6, os.availableParallelism()));
const queued = [];
function test(name, fn) { queued.push({ name, fn, line: null }); }
async function runQueued() {
  let next = 0, printed = 0;
  const worker = async () => {
    while (next < queued.length) {
      const q = queued[next++];
      try { await q.fn(); q.line = `  ok   ${q.name}`; pass++; }
      catch (e) { q.line = `  FAIL ${q.name}\n       ${e.message}`; fail++; }
      while (printed < queued.length && queued[printed].line !== null) console.log(queued[printed++].line);   // in the order of the file, whichever ends first
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
}

const REPO = path.resolve(__dirname, '..', '..');
const tmp = require('./scratch.js').mkdtemp('installonly-');
let seq = 0;

// A throwaway repo: only the two source directories the manifest draws from, plus the script.
// Copied rather than symlinked so a mutant can be applied to the copy without touching the tree.
// R1 (2026-11-25, pane C): the keeper's green light took the second reader and its note off, as `Excluded` entries. Some thirty rows below use the
// reader as their FIXTURE for -Only and matcher-group mechanics, not as the thing under test, so the copy drops that one exclusion unless a row
// asks to keep it (`keepR1`). The exclusion itself is asserted by the R1 row at the end, which keeps it.
const R1_EXCLUSION = /;\s*Excluded = 'R1 2026-11-25[^']*'/g;
function mkRepo(mutate, { keepR1 = false } = {}) {
  const root = path.join(tmp, 'repo' + (++seq));
  // L214: dev/shell/agents is the installer's second source (its agent definitions), so the fixture copies it too.
  for (const rel of ['dev/shell/lib', 'dev/shell/hooks', 'consonance/hooks', 'dev/shell/agents']) {
    const from = path.join(REPO, rel.split('/').join(path.sep));
    const to = path.join(root, rel.split('/').join(path.sep));
    fs.mkdirSync(to, { recursive: true });
    for (const e of fs.readdirSync(from, { withFileTypes: true })) {
      if (e.isFile()) fs.copyFileSync(path.join(from, e.name), path.join(to, e.name));
    }
  }
  let body = fs.readFileSync(path.join(REPO, 'dev', 'shell', 'install.ps1'), 'utf8');
  // L363 (pane O): a row may copy ONE file from a directory the fixture does not copy whole (tools\scratch.js, a NoWalk row). Copy each such
  // source file alone, so the fixture installs what the manifest names and never reads ABSENT FROM REPO.
  for (const m of body.matchAll(/^\s*@\{\s*From\s*=\s*'([^']+)'/gm)) {
    const rel = m[1].split('\\').join(path.sep), from = path.join(REPO, rel), to = path.join(root, rel);
    if (!fs.existsSync(to) && fs.existsSync(from)) { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); }
  }
  const script = path.join(root, 'dev', 'shell', 'install.ps1');
  if (!keepR1) body = body.replace(R1_EXCLUSION, '');
  if (mutate) body = mutate(body);
  fs.writeFileSync(script, body);
  return { root, script };
}

// The unmutated repo, built once and shared by every row that only READS it. The installer never writes to its own repo; repoState() is compared
// at the end of the file, so a run that did, or a row that changed the shared copy instead of its own mkRepo(), fails the file.
let shared = null;
function sharedRepo() {
  if (!shared) { shared = mkRepo(); shared.before = repoState(shared.root); }
  return shared;
}
function repoState(root) {
  return fs.readdirSync(root, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.join(e.parentPath, e.name)).sort()
    .map((p) => path.relative(root, p) + ' ' + crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'));
}

// A throwaway USERPROFILE. `hooks` defaults to an empty object: the fresh-machine case.
function mkHome(hooks) {
  const home = path.join(tmp, 'home' + (++seq));
  fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
  fs.writeFileSync(path.join(home, '.claude', 'settings.json'),
    JSON.stringify({ hooks: hooks || {} }, null, 2));
  return home;
}

// The MACHINE is pinned too (D099, 2026-09-21). install.ps1 names the machine by the room's one rule —
// CONSONANCE_MACHINE, then ~/.consonance.json machine_tag, then the hostname — because an Excluded entry
// may now carry a per-machine answer (`LiveOn`). Every seat the app launches on D carries
// CONSONANCE_MACHINE=D, and this harness passes process.env through, so without the pin the tests
// below measured "whatever machine ran them": 11/0 on L, 8/3 in any seat on D. A neutral tag keeps
// the machine-independent cases machine-independent; `machine` states a machine on purpose.
function run(repo, home, args, machine, extraEnv) {
  return new Promise((resolve, reject) => {
    const c = spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', repo.script, ...(args || [])], {
      stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true, timeout: 120000,
      env: { ...process.env, USERPROFILE: home, CONSONANCE_MACHINE: machine || 'TEST-NEUTRAL', ...(extraEnv || {}) },
    });
    let out = '', err = '';
    c.stdout.setEncoding('utf8').on('data', (d) => { out += d; });
    c.stderr.setEncoding('utf8').on('data', (d) => { err += d; });
    c.on('error', reject);
    // A run that was killed has no exit code, and "not 0" must not read that as the installer refusing.
    c.on('close', (code, signal) => (code === null ? reject(new Error(`install.ps1 did not finish (${signal})\n` + out + err)) : resolve({ code, out: out + err })));
  });
}

function settings(home) {
  return JSON.parse(fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'));
}

/** Every command string registered on any event, flattened. */
function commands(home) {
  const out = [];
  const h = settings(home).hooks || {};
  for (const ev of Object.keys(h)) {
    for (const g of [].concat(h[ev] || [])) {
      for (const k of [].concat(g.hooks || [])) if (k.command) out.push(ev + ' ' + k.command);
    }
  }
  return out;
}

/** Leaf-name occurrences, counted with the separator guard the installer itself uses. */
function count(home, leaf) {
  const re = new RegExp('[\\\\/]' + leaf.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  return commands(home).filter((c) => re.test(c)).length;
}

const EXCLUDED = ['stop.js', 'l2-overseer.js', 'l3-overseer.js'];

// ── 1 and 2 are the two RED-FIRST cases the packet named. ────────────────────────────────────

test('RED FIRST: syncing ONE file does not register the hooks the keeper excluded', async () => {
  const repo = sharedRepo(), home = mkHome();
  const r = await run(repo, home, ['-Only', 'userprompt_pulse.py']);
  assert.strictEqual(count(home, 'userprompt_pulse.py'), 1,
    'the file asked for must be the one registered: ' + JSON.stringify(commands(home)) + '\n' + r.out);
  for (const leaf of EXCLUDED) {
    assert.strictEqual(count(home, leaf), 0,
      `-Only registered ${leaf}, which the 2026-09-06 06:55 ruling excludes: ` + JSON.stringify(commands(home)));
  }
  assert.strictEqual(count(home, 'session-start.js'), 0,
    '-Only must not register entries nobody asked for: ' + JSON.stringify(commands(home)));
});

test('RED FIRST: a BARE run honours the exclusion too — the operator is not the control', async () => {
  const repo = sharedRepo(), home = mkHome();
  const r = await run(repo, home, []);
  assert.strictEqual(count(home, 'session-start.js'), 1,
    'a bare run must still register everything not excluded: ' + r.out);
  for (const leaf of EXCLUDED) {
    assert.strictEqual(count(home, leaf), 0,
      `a bare run registered ${leaf} against a standing ruling — this is the 2026-09-07 defect: `
      + JSON.stringify(commands(home)));
  }
  assert.ok(/EXCLUDED/.test(r.out), 'the run must SAY it skipped them, not skip silently:\n' + r.out);
});

// TWO MUTANTS, NOT ONE, AND FINDING THAT OUT IS PART OF THE RESULT. The packet asked for one —
// "make -Only register everything anyway => red". Written that way it FAILED, and correctly: with
// the filter gone the excluded hooks were still not registered, because `Excluded` is enforced in
// the writer and not in the filter. That is the claim the whole change rests on — the ergonomic
// half and the structural half are independent controls — so it gets a mutant each rather than one
// mutant asserting both. The first version of this test asserted both and was wrong about the code
// it was testing.

test('MUTANT 1 — an -Only that filters nothing registers everything, and test 1 catches it', async () => {
  // Applied to the copy, at the marker the filter declares for exactly this purpose.
  const repo = mkRepo((b) => b.replace(
    /# MUTANT-ANCHOR: THE FILTER[\s\S]*?# MUTANT-ANCHOR: END/,
    '$syncFiles = $files; $regEntries = $register'));
  const home = mkHome();
  await run(repo, home, ['-Only', 'userprompt_pulse.py']);
  assert.ok(count(home, 'session-start.js') > 0,
    'the mutant did not apply — the anchor moved, so this test proves nothing');
  // AND THE FINDING: the exclusion survives the loss of the filter. -Only is convenience;
  // Excluded is the control. If this line ever goes red, they have been welded together.
  for (const leaf of EXCLUDED) {
    assert.strictEqual(count(home, leaf), 0,
      `the exclusion must not depend on -Only — it is the half that works when nobody types a flag: ${leaf}`);
  }
});

test('MUTANT 2 — drop the Excluded guard and the 2026-09-07 defect returns, and test 2 catches it', async () => {
  // The minimal mutant: leave the announcement, drop the `continue`, so an excluded entry is
  // printed AND registered. Anchored on `$skipped++`, which occurs once — the first version
  // anchored on `if ($e.Excluded) {` and silently ate the -Check block that shares the condition,
  // producing an empty settings.json that would have read as "the guard held".
  const repo = mkRepo((b) => b.replace(/(\r?\n    \$skipped\+\+)\r?\n    continue\r?\n/, '$1\n'));
  const home = mkHome();
  const r = await run(repo, home, []);
  assert.ok(EXCLUDED.every((l) => count(home, l) === 1),
    'the mutant did not apply — the guard moved, so this test proves nothing: '
    + JSON.stringify(commands(home)) + '\n' + r.out);
});

test('-Only with a name the manifest does not carry REFUSES and writes nothing', async () => {
  const repo = sharedRepo(), home = mkHome();
  const before = fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8');
  const r = await run(repo, home, ['-Only', 'userprompt-pulse.py']);   // hyphen, not underscore
  assert.notStrictEqual(r.code, 0, 'a typo that silently syncs nothing IS the silent-absence failure');
  assert.ok(/userprompt-pulse\.py/.test(r.out), 'it must name what it did not recognise:\n' + r.out);
  assert.strictEqual(fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'), before,
    'a refused run must change nothing');
});

test('-Only is REFUSED with -Check: a report over a subset reads as a report', async () => {
  const repo = sharedRepo(), home = mkHome();
  const r = await run(repo, home, ['-Check', '-Only', 'userprompt_pulse.py']);
  assert.notStrictEqual(r.code, 0, 'a restricted check is a green over a set that excludes the thing');
  assert.ok(/-Only.*-Check|-Check.*-Only/s.test(r.out), 'it must say which two flags conflict:\n' + r.out);
});

// ── 5. The substring collision, exercised through the path that actually reaches the matcher. ──

test('re-pointing sourced-stop.js does not take ready-stop.js with it', async () => {
  const repo = sharedRepo();
  const home = mkHome({
    Stop: [{ hooks: [
      { type: 'command', command: '"node" "X:\\old\\consonance\\hooks\\sourced-stop.js"' },
      { type: 'command', command: '"node" "X:\\old\\dev\\shell\\hooks\\ready-stop.js"' },
    ] }],
  });
  const r = await run(repo, home, []);
  assert.strictEqual(count(home, 'sourced-stop.js'), 1, 'duplicated or destroyed: ' + JSON.stringify(commands(home)));
  assert.strictEqual(count(home, 'ready-stop.js'), 1, 'duplicated or destroyed: ' + JSON.stringify(commands(home)));
  const stray = commands(home).filter((c) => /X:\\old/.test(c));
  assert.strictEqual(stray.length, 0, 'both should have been re-pointed at $dest: ' + JSON.stringify(stray) + '\n' + r.out);
  assert.strictEqual(count(home, 'stop.js'), 0,
    'stop.js is excluded and must not have been added by matching a suffix of another name: '
    + JSON.stringify(commands(home)));
});

// ── 6-8. The check's own blind spot: a file it never looked at. ────────────────────────────────

test('POSITIVE CONTROL: a fresh install of this repo, checked immediately, is GREEN', async () => {
  // Without this, every red below could be the temp fixture rather than the finding.
  const repo = sharedRepo(), home = mkHome();
  await run(repo, home, []);
  const r = await run(repo, home, ['-Check']);
  assert.strictEqual(r.code, 0, 'a just-installed tree must check clean, or nothing below discriminates:\n' + r.out);
});

test('an installable hook on no manifest entry turns -Check RED and is NAMED', async () => {
  const repo = mkRepo(), home = mkHome();
  await run(repo, home, []);
  fs.writeFileSync(path.join(repo.root, 'consonance', 'hooks', 'zz-brand-new.js'), '// planted\n');
  const r = await run(repo, home, ['-Check']);
  assert.notStrictEqual(r.code, 0, 'a state nothing names is the defect; UNDECLARED must move the exit code:\n' + r.out);
  assert.ok(/zz-brand-new\.js/.test(r.out), 'it must name the file:\n' + r.out);
  assert.ok(/UNDECLARED/.test(r.out), 'and say which state it is in:\n' + r.out);
});

test('L363: a NoWalk row installs its one file, and its directory is NOT audited: a second tool beside it leaves -Check GREEN and the run says so', async () => {
  // tools\scratch.js is the delete gate's holdOf library (the librarian's ruling 01:45Z, option 1). Its directory, consonance\tools, holds some 126
  // instruments that are not installable hooks; walking it made a fresh install check RED with every one of them UNDECLARED.
  const repo = mkRepo(), home = mkHome();
  fs.writeFileSync(path.join(repo.root, 'consonance', 'tools', 'zz-other-tool.js'), '// planted: a tool, not a hook\n');
  await run(repo, home, []);
  const inst = path.join(home, '.claude', 'shell', 'tools', 'scratch.js');
  assert.ok(fs.existsSync(inst), 'the row must install tools\\scratch.js beside hooks\\');
  assert.strictEqual(fs.readFileSync(inst, 'utf8'), fs.readFileSync(path.join(REPO, 'consonance', 'tools', 'scratch.js'), 'utf8'), 'byte-identical to the repo');
  const r = await run(repo, home, ['-Check']);
  assert.strictEqual(r.code, 0, 'a tool beside a NoWalk row must not set red:\n' + r.out);
  assert.ok(!/zz-other-tool\.js/.test(r.out), 'the unwalked directory\'s other files must not be listed:\n' + r.out);
  assert.ok(/NOT WALKED[^\n]*consonance\\tools/.test(r.out), 'the run must say which directory it did not walk:\n' + r.out);
});

test('a hook declared deliberately unmanaged prints its REASON and is not red', async () => {
  const repo = sharedRepo(), home = mkHome();
  await run(repo, home, []);
  const r = await run(repo, home, ['-Check']);
  assert.strictEqual(r.code, 0, 'the two declared-unmanaged hooks must not set red:\n' + r.out);
  for (const leaf of ['ask-surface.js', 'baton-wake-stop.js']) {
    assert.ok(new RegExp(leaf.replace('.', '\\.')).test(r.out), `-Check must still print ${leaf}:\n` + r.out);
  }
  assert.ok(/DECLARED UNMANAGED/.test(r.out), 'the named state must appear:\n' + r.out);
  assert.ok(!/UNDECLARED\s+2\b/.test(r.out), 'they must not also count as undeclared:\n' + r.out);
});

test('an EXCLUDED hook that is live anyway is RED — the ruling is checked, not assumed', async () => {
  const repo = sharedRepo(), home = mkHome();
  await run(repo, home, []);
  const s = settings(home);
  s.hooks.Stop = [].concat(s.hooks.Stop || []);
  s.hooks.Stop[0].hooks = [].concat(s.hooks.Stop[0].hooks || [])
    .concat([{ type: 'command', command: '"node" "' + path.join(home, '.claude', 'shell', 'hooks', 'l3-overseer.js') + '"' }]);
  fs.writeFileSync(path.join(home, '.claude', 'settings.json'), JSON.stringify(s, null, 2));
  const r = await run(repo, home, ['-Check']);
  assert.notStrictEqual(r.code, 0, 'an excluded hook running anyway must not read green:\n' + r.out);
  assert.ok(/EXCLUDED BUT LIVE/.test(r.out), 'and must be named as that, not as an ordinary extra:\n' + r.out);
  assert.ok(/l3-overseer\.js/.test(r.out), 'naming the hook:\n' + r.out);
});

// ── MACHINE D, stated on purpose (D099). The keeper, 2026-09-21 ~10:05: "the overseers stay live on D"
// (exo_memory/loop/install_D_2026-09-21.md:3). The 09-06 exclusion still governs every other machine,
// which the pinned cases above keep asserting unchanged. stop.js is NOT covered by that answer.
function liveStop(home, leaves) {
  const s = settings(home);
  s.hooks.Stop = [].concat(s.hooks.Stop || []);
  if (!s.hooks.Stop.length) s.hooks.Stop.push({ hooks: [] });
  s.hooks.Stop[0].hooks = [].concat(s.hooks.Stop[0].hooks || [])
    .concat(leaves.map((l) => ({ type: 'command', command: '"node" "' + path.join(home, '.claude', 'shell', 'hooks', l) + '"' })));
  fs.writeFileSync(path.join(home, '.claude', 'settings.json'), JSON.stringify(s, null, 2));
}

// WITHDRAWN 2026-09-22 (D105), and replaced by their inverses below: the two D099 cases here asserted
// "ON D, both overseers live read LIVE HERE BY RULING ... -Check is GREEN" and "ON D, an overseer ABSENT
// is RED: RULED LIVE HERE, NOT REGISTERED". The contract they pinned was the keeper's 2026-09-21 answer,
// and the keeper withdrew it, 2026-09-22 09:12: "Yes switch them off, only jev"
// (exo_memory/librarian/2026-09-22.md "09:1x"). Under that ruling both tests are verifiably wrong.
test('ON D (D105), both overseers live are EXCLUDED BUT LIVE — the D answer is withdrawn, -Check is RED', async () => {
  const repo = sharedRepo(), home = mkHome();
  await run(repo, home, [], 'D');
  liveStop(home, ['l2-overseer.js', 'l3-overseer.js']);
  const r = await run(repo, home, ['-Check'], 'D');
  assert.notStrictEqual(r.code, 0, 'an overseer live on D is now against the ruling:\n' + r.out);
  assert.ok(/EXCLUDED BUT LIVE/.test(r.out) && /l2-overseer\.js/.test(r.out) && /l3-overseer\.js/.test(r.out),
    'naming both overseers:\n' + r.out);
  assert.ok(!/LIVE HERE BY RULING/.test(r.out), 'no machine is ruled live any more:\n' + r.out);
});

// D729: stop.js is LiveOn D and L (the day digest's one writer, registered by hand on both 2026-12-16), so on D its absence is now
// RULED LIVE HERE, NOT REGISTERED. This row is about the overseers, so it wires stop.js as D has it and keeps asserting the overseers.
test('ON D (D105), both overseers ABSENT are EXCLUDED BY RULING, correctly absent, and -Check is GREEN', async () => {
  const repo = sharedRepo(), home = mkHome();
  await run(repo, home, [], 'D');
  liveStop(home, ['stop.js']);
  const r = await run(repo, home, ['-Check'], 'D');
  assert.strictEqual(r.code, 0, 'on D the overseers switched off is the ruled state:\n' + r.out);
  assert.ok(!/RULED LIVE HERE, NOT REGISTERED/.test(r.out), 'an absent overseer is not a red on D any more:\n' + r.out);
  assert.ok(/EXCLUDED BY RULING/.test(r.out) && /l2-overseer\.js/.test(r.out) && /l3-overseer\.js/.test(r.out),
    'and both are named as ruled out:\n' + r.out);
  assert.strictEqual(count(home, 'l2-overseer.js') + count(home, 'l3-overseer.js'), 0,
    'and the bare run on D registered NEITHER overseer');
});

// D729: this row pinned stop.js live on D as EXCLUDED BUT LIVE, the state before 2026-12-16. Under the word that registered it on D and L
// (loop/map_wake_tips_2026-12-16.md:87-90), the row's rule changed: stop.js live on D is LIVE HERE BY RULING; the overseers stay a red.
test('ON D (D729), stop.js live is LIVE HERE BY RULING, while the overseers live are still EXCLUDED BUT LIVE', async () => {
  const repo = sharedRepo(), home = mkHome();
  await run(repo, home, [], 'D');
  liveStop(home, ['l2-overseer.js', 'l3-overseer.js', 'stop.js']);
  const r = await run(repo, home, ['-Check'], 'D');
  assert.notStrictEqual(r.code, 0, 'the overseers live on D are still against a standing ruling:\n' + r.out);
  const excludedBlock = (r.out.match(/EXCLUDED BUT LIVE[\s\S]*?(?=\n\s*\n|\n\s+\d+ [A-Z]|$)/) || [''])[0];
  assert.ok(/l2-overseer\.js/.test(excludedBlock) && /l3-overseer\.js/.test(excludedBlock), 'naming both overseers:\n' + r.out);
  assert.ok(!/hooks\\stop\.js/.test(excludedBlock), 'stop.js is no longer a contradiction on D:\n' + r.out);
  assert.ok(/LIVE HERE BY RULING[^\n]*\n(?:\s+[^\n]*\n)*?\s+Stop\s+hooks\\stop\.js/.test(r.out), 'stop.js is listed as live by ruling:\n' + r.out);
});

// ── WHICH PYTHON (D101 follow-on, 2026-09-21). install.ps1 falls back to the newest
// %LOCALAPPDATA%\Programs\Python\Python3*\python.exe when no real interpreter is on PATH. It sorted
// FullName as a STRING, so Python39 beat Python314. Pane A found it fixing userprompt_pulse.test.js and
// sorted by the numeric minor version there (1c8760d, :68-70) without copying the defect; these pin the
// installer to the same rule: /^Python3(\d*)$/i, no digits counting as 0.
// Hermetic: LOCALAPPDATA is a fixture tree of empty python.exe files (the installer only lists them),
// and every PATH entry that names a real Python is removed so step 1 cannot answer first. The Store
// stub under \WindowsApps\ may remain — the installer skips it by design.
function pyFixture(dirs) {
  const lad = path.join(tmp, 'lad' + (++seq));
  for (const d of dirs) {
    fs.mkdirSync(path.join(lad, 'Programs', 'Python', d), { recursive: true });
    fs.writeFileSync(path.join(lad, 'Programs', 'Python', d, 'python.exe'), '');
  }
  const pathNoPy = (process.env.PATH || process.env.Path || '').split(';')
    .filter((p) => p && !/python/i.test(p)).join(';');
  return { LOCALAPPDATA: lad, PATH: pathNoPy, Path: pathNoPy };
}
function pulseCommand(home) {
  return commands(home).find((c) => /userprompt_pulse\.py/i.test(c)) || '';
}

test('WHICH PYTHON: with Python39 and Python314 installed, the installer picks Python314 (numeric, not string)', async () => {
  const repo = sharedRepo(), home = mkHome();
  await run(repo, home, ['-Only', 'userprompt_pulse.py'], null, pyFixture(['Python39', 'Python314']));
  const cmd = pulseCommand(home);
  assert.ok(/[\\/]Python314[\\/]python\.exe/i.test(cmd),
    'the pulse must run under Python314, the newer: ' + (cmd || '(not registered)'));
});

test('WHICH PYTHON: a bare Python3 (no minor digits) counts as 0 and loses to Python39', async () => {
  const repo = sharedRepo(), home = mkHome();
  await run(repo, home, ['-Only', 'userprompt_pulse.py'], null, pyFixture(['Python3', 'Python39']));
  const cmd = pulseCommand(home);
  assert.ok(/[\\/]Python39[\\/]python\.exe/i.test(cmd),
    'Python39 must beat a digitless Python3: ' + (cmd || '(not registered)'));
});

test('WHICH PYTHON: a single install is still found — the sort changes the ORDER, never the reach', async () => {
  const repo = sharedRepo(), home = mkHome();
  await run(repo, home, ['-Only', 'userprompt_pulse.py'], null, pyFixture(['Python312']));
  assert.ok(/[\\/]Python312[\\/]python\.exe/i.test(pulseCommand(home)),
    'one install must still be picked: ' + (pulseCommand(home) || '(not registered)'));
});


// ── D205: THE MERGE'S GROUP HANDLING (B's finding, p-d203-B_2026-10-01 §3). Two defects in one place, both in how a MATCHER-scoped event is merged:
//   1. an event array that was NEW was seeded with an empty placeholder group {hooks: []} that only an UNMATCHED entry uses, so the first-ever entry on an event
//      that carried a Matcher left that group behind: the stray { "hooks": [] } now in ~/.claude/settings.json PreToolUse;
//   2. an UNMATCHED entry went to "the last group", so on PreToolUse, where the last group is the second reader's call_librarian|call_chair group, any future
//      unmatched PreToolUse hook would have been silently scoped to those two tools instead of firing on every tool call.
// The fixture adds a synthetic UNMATCHED PreToolUse entry to the throwaway copy of the script (the real manifest has none yet): hooks\session-end.js, a file the
// throwaway repo carries, which also has its own real SessionEnd entry.
const SR = 'mcp__consonance__call_librarian|mcp__consonance__call_chair';
const UNMATCHED = "@{ Event = 'PreToolUse'; Rel = 'hooks\\session-end.js'; Runner = 'node' }";
const unmatchedAfter = (b) => b.replace(/(Matcher = 'mcp__consonance__call_librarian\|mcp__consonance__call_chair' \})/, (m) => m + '\n  ' + UNMATCHED);
const unmatchedFirst = (b) => b.replace(/(\$register = @\(\r?\n)/, (m) => m + '  ' + UNMATCHED + '\n');
const SR_ONLY = ['-Only', 'second-reader.js,second-reader-worker.js'];
const SR_UN = ['-Only', 'second-reader.js,second-reader-worker.js,session-end.js'];
const groupsOf = (home) => [].concat(settings(home).hooks.PreToolUse || []);
const cmdsIn = (g) => [].concat(g.hooks || []).map((h) => h.command);
const leafs = (g, leaf) => cmdsIn(g).filter((c) => c.toLowerCase().replace(/\//g, '\\').endsWith('\\' + leaf + '"')).length;
const hasHooks = (g) => [].concat(g.hooks || []).length > 0;

test('D205 RED FIRST: a FRESH PreToolUse whose first entry carries a Matcher yields exactly ONE group (the matcher group), not a stray empty one', async () => {
  const repo = sharedRepo(), home = mkHome();
  const r = await run(repo, home, SR_ONLY), g = groupsOf(home);
  assert.strictEqual(g.length, 1, 'expected one group, got ' + JSON.stringify(g) + '\n' + r.out);
  assert.strictEqual(g[0].matcher, SR); assert.strictEqual(leafs(g[0], 'second-reader.js'), 1, JSON.stringify(g[0]));
  assert.ok(g.every(hasHooks), 'an empty group was written: ' + JSON.stringify(g));
});

test('D205 RED FIRST: an UNMATCHED PreToolUse entry registered AFTER a matcher group lands in a group with NO matcher, never in the matcher group', async () => {
  const repo = mkRepo(unmatchedAfter), home = mkHome();
  const r = await run(repo, home, SR_UN), g = groupsOf(home), sr = g.find((x) => x.matcher === SR), un = g.find((x) => !x.matcher);
  assert.ok(sr, 'the second reader group is missing: ' + JSON.stringify(g) + '\n' + r.out);
  assert.strictEqual(leafs(sr, 'session-end.js'), 0, 'the unmatched hook was scoped into the call_librarian|call_chair group: ' + JSON.stringify(sr));
  assert.strictEqual(leafs(sr, 'second-reader.js'), 1);
  assert.ok(un && leafs(un, 'session-end.js') === 1, 'the unmatched hook has no matcher-less group of its own: ' + JSON.stringify(g));
  assert.strictEqual(g.length, 2, 'expected the matcher group and one matcher-less group: ' + JSON.stringify(g));
});

test('D205: an UNMATCHED entry registered BEFORE the matcher entry gets its matcher-less group, the matcher group stays pure, and there is no third group', async () => {
  const repo = mkRepo(unmatchedFirst), home = mkHome();
  await run(repo, home, SR_UN);
  const g = groupsOf(home), sr = g.find((x) => x.matcher === SR), un = g.find((x) => !x.matcher);
  assert.strictEqual(g.length, 2, JSON.stringify(g)); assert.strictEqual(leafs(sr, 'session-end.js'), 0, JSON.stringify(sr));
  assert.strictEqual(leafs(un, 'session-end.js'), 1, JSON.stringify(un)); assert.strictEqual(leafs(un, 'second-reader.js'), 0);
});

test('D205: re-running adds nothing: the file is identical after a second run (no growth, no new empty group)', async () => {
  const repo = mkRepo(unmatchedAfter), home = mkHome();
  await run(repo, home, SR_UN);
  const before = fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'), r = await run(repo, home, SR_UN);
  assert.strictEqual(fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'), before, 'a second run changed the file:\n' + r.out);
  assert.ok(/already correct/.test(r.out), r.out);
});

test('D205 RED FIRST: a stray EMPTY group left by the old installer (the state on D) is removed by the next run, and nothing else changes: the matcher group and every other event are identical', async () => {
  const repo = sharedRepo(), home = mkHome();
  await run(repo, home, SR_ONLY);
  const clean = settings(home), stray = JSON.parse(JSON.stringify(clean));
  stray.hooks.PreToolUse = [{ hooks: [] }, ...stray.hooks.PreToolUse];
  stray.hooks.SessionStart = [{ hooks: [{ type: 'command', command: 'keep me', timeout: 3 }] }];   // another event, untouched by this run
  fs.writeFileSync(path.join(home, '.claude', 'settings.json'), JSON.stringify(stray, null, 2));
  const r = await run(repo, home, SR_ONLY), after = settings(home);
  assert.deepStrictEqual(after.hooks.PreToolUse, clean.hooks.PreToolUse, 'the empty group is still there, or the matcher group changed:\n' + JSON.stringify(after.hooks.PreToolUse) + '\n' + r.out);
  assert.deepStrictEqual(after.hooks.SessionStart, stray.hooks.SessionStart); assert.deepStrictEqual(Object.keys(after.hooks).sort(), Object.keys(stray.hooks).sort());
  assert.ok(/PRUNE/.test(r.out), 'the run must SAY it removed an empty group:\n' + r.out);
});

test('D205: an empty group on an event this run does NOT register for is left alone (it prunes only what it touched)', async () => {
  const repo = sharedRepo(), home = mkHome({ Notification: [{ hooks: [] }] });
  await run(repo, home, SR_ONLY); assert.deepStrictEqual(settings(home).hooks.Notification, [{ hooks: [] }]);
});

test('D205: a group that holds a real hook is never pruned, even one with no matcher (a hook this script does not manage stays)', async () => {
  const repo = sharedRepo(), home = mkHome({ PreToolUse: [{ hooks: [{ type: 'command', command: 'somebody elses hook' }] }, { hooks: [] }] });
  await run(repo, home, SR_ONLY); const g = groupsOf(home);
  assert.ok(g.some((x) => cmdsIn(x).includes('somebody elses hook')), 'a foreign hook was removed: ' + JSON.stringify(g));
  assert.ok(g.every(hasHooks), JSON.stringify(g)); assert.strictEqual(g.filter((x) => x.matcher === SR).length, 1);
});

test('D205: an unmatched entry joins an EXISTING matcher-less group on its event (it does not make a second one)', async () => {
  const repo = mkRepo(unmatchedAfter), home = mkHome({ PreToolUse: [{ hooks: [{ type: 'command', command: 'foreign' }] }] });
  await run(repo, home, SR_UN);
  const g = groupsOf(home), plain = g.filter((x) => !x.matcher);
  assert.strictEqual(plain.length, 1, JSON.stringify(g)); assert.ok(cmdsIn(plain[0]).includes('foreign') && leafs(plain[0], 'session-end.js') === 1, JSON.stringify(plain[0]));
  assert.strictEqual(leafs(g.find((x) => x.matcher === SR), 'session-end.js'), 0);
});

// ── D205 MUTANTS: each breaks ONE of the three fixes in the throwaway copy of the script and requires the matching defect to come back. "Applied" is checked (the
// replaced text must have been in the script), so an anchor that moved reads as NOT APPLIED, never as a catch.
function mutate1(from, to, then) {
  let hit = false;
  const fn = (b) => { const o = b.split(from).join(to); hit = hit || o !== b; return then ? then(o) : o; };
  return { fn, applied: () => hit };
}
const strayGroups = (g) => g.filter((x) => !hasHooks(x)).length;

// FIX 1 AND THE PRUNE OVERLAP for this symptom (a placeholder seeded and never used is an empty group, and the prune removes empty groups), so re-seeding alone is an
// EQUIVALENT mutant (measured: the file comes out clean). It is tested with the prune switched off as well, which shows the seeding fix stands on its own.
test('D205 MUTANT 1: the placeholder group is seeded for EVERY new event again (with the prune off, so the seeding fix is what is measured), and the fresh-PreToolUse test catches it', async () => {
  const m = mutate1('if ($groups.Count -eq 0 -and -not $e.Matcher) {', 'if ($groups.Count -eq 0) {', (o) => o.split('if ($keep.Count -lt $all.Count) {').join('if ($false) {')), repo = mkRepo(m.fn), home = mkHome();
  await run(repo, home, SR_ONLY); assert.ok(m.applied(), 'NOT APPLIED: the anchor moved'); assert.ok(strayGroups(groupsOf(home)) > 0 || groupsOf(home).length !== 1, 'the stray empty group did not come back: ' + JSON.stringify(groupsOf(home)));
});
test('D205 MUTANT 2: an unmatched entry goes to the LAST group again, and the unmatched-after test catches it', async () => {
  const m = mutate1("foreach ($g in $groups) { if (-not $g.PSObject.Properties['matcher'] -or -not $g.matcher) { $target = $g } }", '$target = $groups[$groups.Count - 1]', unmatchedAfter), repo = mkRepo(m.fn), home = mkHome();
  await run(repo, home, SR_UN); assert.ok(m.applied(), 'NOT APPLIED');
  const sr = groupsOf(home).find((x) => x.matcher === SR); assert.strictEqual(leafs(sr, 'session-end.js'), 1, 'the mis-scoping did not come back: ' + JSON.stringify(groupsOf(home)));
});
test('D205 MUTANT 3: no matcher-less group is made when none exists, and the unmatched-after test catches it', async () => {
  const m = mutate1('if (-not $target) { $target = [pscustomobject]@{ hooks = @() }; $groups = @($groups) + @($target) }', '', unmatchedAfter), repo = mkRepo(m.fn), home = mkHome();
  const r = await run(repo, home, SR_UN); assert.ok(m.applied(), 'NOT APPLIED');
  const un = groupsOf(home).find((x) => !x.matcher && leafs(x, 'session-end.js') === 1); assert.ok(!un, 'a matcher-less group was still made: ' + JSON.stringify(groupsOf(home)) + r.out);
});
test('D205 MUTANT 4: the prune never removes anything, and the stray-group test catches it', async () => {
  const m = mutate1('if ($keep.Count -lt $all.Count) {', 'if ($false) {'), repo = mkRepo(m.fn), home = mkHome();
  await run(repo, home, SR_ONLY); const s = settings(home); s.hooks.PreToolUse = [{ hooks: [] }, ...s.hooks.PreToolUse]; fs.writeFileSync(path.join(home, '.claude', 'settings.json'), JSON.stringify(s));
  await run(repo, home, SR_ONLY); assert.ok(m.applied(), 'NOT APPLIED'); assert.strictEqual(strayGroups(groupsOf(home)), 1, 'the stray group was removed anyway');
});
test('D205 MUTANT 5: a prune is not counted as a change, so a run that only prunes writes nothing, and the stray-group test catches it', async () => {
  const m = mutate1('if ($added -eq 0 -and $repointed -eq 0 -and $pruned -eq 0) {', 'if ($added -eq 0 -and $repointed -eq 0) {'), repo = mkRepo(m.fn), home = mkHome();
  await run(repo, home, SR_ONLY); const s = settings(home); s.hooks.PreToolUse = [{ hooks: [] }, ...s.hooks.PreToolUse]; fs.writeFileSync(path.join(home, '.claude', 'settings.json'), JSON.stringify(s));
  await run(repo, home, SR_ONLY); assert.ok(m.applied(), 'NOT APPLIED'); assert.strictEqual(strayGroups(groupsOf(home)), 1, 'the stray group was removed anyway');
});
test('D205 MUTANT 6: the prune reaches events this run did not register for, and the untouched-event test catches it', async () => {
  const m = mutate1('@($regEntries | Where-Object { -not $_.Excluded } | ForEach-Object { $_.Event } | Select-Object -Unique)', '@($settings.hooks.PSObject.Properties.Name)'), repo = mkRepo(m.fn), home = mkHome({ Notification: [{ hooks: [] }] });
  await run(repo, home, SR_ONLY); assert.ok(m.applied(), 'NOT APPLIED'); assert.notDeepStrictEqual(settings(home).hooks.Notification, [{ hooks: [] }], 'the untouched event was left alone anyway');
});
test('D205 MUTANT 7: the prune removes a group that holds a hook, and the foreign-hook test catches it', async () => {
  const m = mutate1('$keep = @($all | Where-Object { $_.hooks -and @($_.hooks).Count -gt 0 })', '$keep = @($all | Where-Object { $false })'), repo = mkRepo(m.fn), home = mkHome({ PreToolUse: [{ hooks: [{ type: 'command', command: 'somebody elses hook' }] }, { hooks: [] }] });
  await run(repo, home, SR_ONLY); assert.ok(m.applied(), 'NOT APPLIED'); assert.ok(!groupsOf(home).some((x) => cmdsIn(x).includes('somebody elses hook')), 'the foreign hook survived the mutant');
});

// ── D212: THE SOURCES GATE'S REGISTRATION, on the REAL manifest (the hook files are the repo's own, copied into the throwaway repo). It must join the second reader's
// matcher group AFTER it, on a fresh machine and on the state D is in now (the second reader alone), and change nothing else.
const SG_ONLY = ['-Only', 'sources-gate.js'];
const SG_BOTH = ['-Only', 'second-reader.js,second-reader-worker.js,sources-gate.js'];
const SRSG = 'mcp__consonance__call_librarian|mcp__consonance__call_chair';   // the SECOND READER's matcher, unchanged
const GATE3 = SRSG + '|mcp__consonance__chair_inject';                       // the SOURCES gate's (D215: + the chair's dispatch verb), so its own group
const leafOf = (c) => (c.match(/([\w-]+\.js)"?$/) || [])[1];
test('D212/D215: a fresh PreToolUse gets TWO matcher groups: the second reader on its two verbs, the SOURCES gate on those plus chair_inject; the gate file is installed byte-identical', async () => {
  const repo = sharedRepo(), home = mkHome();
  const r = await run(repo, home, SG_BOTH), g = groupsOf(home);
  assert.strictEqual(g.length, 2, JSON.stringify(g) + r.out);
  assert.strictEqual(g[0].matcher, SRSG); assert.deepStrictEqual(cmdsIn(g[0]).map(leafOf), ['second-reader.js'], JSON.stringify(g[0]));
  assert.strictEqual(g[1].matcher, GATE3); assert.deepStrictEqual(cmdsIn(g[1]).map(leafOf), ['sources-gate.js'], JSON.stringify(g[1]));
  const found = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name === 'sources-gate.js') found.push(p); } };
  walk(path.join(home, '.claude'));
  assert.strictEqual(found.length, 1, 'installed copies: ' + found.join(', '));
  assert.strictEqual(fs.readFileSync(found[0], 'utf8'), fs.readFileSync(path.join(REPO, 'consonance', 'hooks', 'sources-gate.js'), 'utf8'));
});
test('D212/D215: on the state D had before the gate (the second reader alone) the gate gets its OWN group after it, the second reader\'s group is untouched, and every other event and setting is identical', async () => {
  const repo = sharedRepo(), home = mkHome();
  await run(repo, home, SR_ONLY);
  const s = settings(home); s.hooks.SessionStart = [{ hooks: [{ type: 'command', command: 'keep me', timeout: 3 }] }]; s.env = { X: '1' };
  fs.writeFileSync(path.join(home, '.claude', 'settings.json'), JSON.stringify(s, null, 2));
  const before = settings(home), r = await run(repo, home, SG_ONLY), after = settings(home);
  assert.strictEqual(groupsOf(home).length, 2, JSON.stringify(groupsOf(home)) + r.out);
  assert.deepStrictEqual(groupsOf(home)[0], before.hooks.PreToolUse[0], 'the second reader\'s group changed');
  assert.strictEqual(groupsOf(home)[1].matcher, GATE3); assert.deepStrictEqual(cmdsIn(groupsOf(home)[1]).map(leafOf), ['sources-gate.js']);
  const rest = (x) => { const y = JSON.parse(JSON.stringify(x)); delete y.hooks.PreToolUse; return y; };
  assert.deepStrictEqual(rest(after), rest(before), 'something other than PreToolUse changed');
});
test('D212: re-running the gate install changes nothing (the file is byte-identical, "already correct")', async () => {
  const repo = sharedRepo(), home = mkHome();
  await run(repo, home, SG_BOTH);
  const before = fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'), r = await run(repo, home, SG_BOTH);
  assert.strictEqual(fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'), before, r.out); assert.ok(/already correct/.test(r.out), r.out);
});

// ── D215: THE MATCHER MOVE. The SOURCES gate was registered (D212) in the second reader's group, on the two hand-back verbs; D215 widens ITS matcher to add chair_inject. The
// installer used to read a hook found under another matcher as "already correct" and leave it there, so the widened matcher would never have reached D. It now MOVES the hook
// to the group of its own matcher (REMATCH), leaves everything it does not manage where it is, and prunes the group it empties.
async function d212State(repo, home, extraInOldGroup) {
  await run(repo, home, SG_BOTH);                                           // learn the real command strings
  const s = settings(home), sr = s.hooks.PreToolUse.find((x) => x.matcher === SRSG), gate = s.hooks.PreToolUse.find((x) => x.matcher === GATE3).hooks[0];
  s.hooks.PreToolUse = [{ matcher: SRSG, hooks: [...sr.hooks, gate, ...(extraInOldGroup || [])] }];   // the shape D212 left on D: the gate INSIDE the second reader's group
  s.hooks.SessionStart = [{ hooks: [{ type: 'command', command: 'keep me', timeout: 3 }] }]; s.env = { X: '1' };
  fs.writeFileSync(path.join(home, '.claude', 'settings.json'), JSON.stringify(s, null, 2));
  return settings(home);
}
test('D215: the gate registered in the second reader\'s group (the D212 state) is MOVED to its own group on the widened matcher: said as REMATCH, the second reader untouched, nothing else changed', async () => {
  const repo = sharedRepo(), home = mkHome(), before = await d212State(repo, home);
  const r = await run(repo, home, SG_ONLY), g = groupsOf(home), after = settings(home);
  assert.ok(/REMATCH\s+PreToolUse\s+sources-gate\.js/.test(r.out) && /now matcher: .*chair_inject/.test(r.out), r.out);
  assert.strictEqual(g.length, 2, JSON.stringify(g));
  assert.strictEqual(g[0].matcher, SRSG); assert.deepStrictEqual(cmdsIn(g[0]).map(leafOf), ['second-reader.js'], 'the gate was left in the second reader\'s group (it would fire on two verbs only)');
  assert.strictEqual(g[1].matcher, GATE3); assert.deepStrictEqual(cmdsIn(g[1]).map(leafOf), ['sources-gate.js']);
  assert.strictEqual(cmdsIn(g[0]).concat(cmdsIn(g[1])).filter((c) => /sources-gate\.js/.test(c)).length, 1, 'the gate is registered twice');
  assert.deepStrictEqual(g[0].hooks[0], before.hooks.PreToolUse[0].hooks[0], 'the second reader entry changed');
  const rest = (x) => { const y = JSON.parse(JSON.stringify(x)); delete y.hooks.PreToolUse; return y; };
  assert.deepStrictEqual(rest(after), rest(before), 'something other than PreToolUse changed');
  assert.ok(g.every(hasHooks), 'an empty group was left behind');
});
test('D215: the move is idempotent: a second run says "already correct" and changes nothing', async () => {
  const repo = sharedRepo(), home = mkHome(); await d212State(repo, home); await run(repo, home, SG_ONLY);
  const before = fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'), r = await run(repo, home, SG_ONLY);
  assert.strictEqual(fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'), before, r.out); assert.ok(!/REMATCH/.test(r.out), r.out);
});
test('D215: a hook the installer does NOT manage that sits in the old group stays exactly where it is when the gate is moved out', async () => {
  const repo = sharedRepo(), home = mkHome(), foreign = { type: 'command', command: 'somebody elses hook', timeout: 5 };
  await d212State(repo, home, [foreign]); await run(repo, home, SG_ONLY);
  const g = groupsOf(home), old = g.find((x) => x.matcher === SRSG);
  assert.ok(old && cmdsIn(old).includes('somebody elses hook'), 'a foreign hook was moved or removed: ' + JSON.stringify(g));
  assert.ok(!cmdsIn(old).some((c) => /sources-gate\.js/.test(c)), 'the gate is still in the old group');
});
test('D215: a gate registered with NO matcher (hand-edited) is moved to its matcher group, and the matcher-less group it empties is pruned', async () => {
  const repo = sharedRepo(), home = mkHome(); await run(repo, home, SG_BOTH);
  const s = settings(home), gate = s.hooks.PreToolUse.find((x) => x.matcher === GATE3).hooks[0];
  s.hooks.PreToolUse = [s.hooks.PreToolUse.find((x) => x.matcher === SRSG), { hooks: [gate] }];
  fs.writeFileSync(path.join(home, '.claude', 'settings.json'), JSON.stringify(s, null, 2));
  const r = await run(repo, home, SG_ONLY), g = groupsOf(home);
  assert.ok(/REMATCH/.test(r.out) && /\(no matcher\)/.test(r.out), r.out);
  assert.strictEqual(g.length, 2, JSON.stringify(g)); assert.ok(g.every(hasHooks)); assert.strictEqual(g[1].matcher, GATE3);
});
test('D215: an entry WITHOUT a matcher is never moved (the rule is for matcher-scoped hooks only): re-running the unmatched-entry fixtures is unchanged', async () => {
  const repo = mkRepo(unmatchedAfter), home = mkHome();
  await run(repo, home, SR_UN); const before = fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'), r = await run(repo, home, SR_UN);
  assert.strictEqual(fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'), before, r.out); assert.ok(!/REMATCH/.test(r.out), r.out);
});

// ── D215 MUTANTS of the matcher move: each breaks ONE part of it in the throwaway copy of the script and requires the matching defect to come back ("applied" is asserted).
test('D215 MUTANT 1: the move is switched off (a hook found under another matcher is "already correct" again), and the migration test catches it', async () => {
  const m = mutate1('if ($e.Matcher -and -not $inSlot) {', 'if ($false) {'), repo = mkRepo(m.fn), home = mkHome(); await d212State(repo, home);
  await run(repo, home, SG_ONLY); assert.ok(m.applied(), 'NOT APPLIED: the anchor moved');
  const old = groupsOf(home).find((x) => x.matcher === SRSG); assert.ok(cmdsIn(old).some((c) => /sources-gate\.js/.test(c)), 'the gate was moved anyway');
});
test('D215 MUTANT 2: a hook is dropped from its group and never kept, and the second reader goes missing', async () => {
  const m = mutate1('      $keep += $h\n', '', null), repo = mkRepo(), home = mkHome(); await d212State(repo, home);   // the state is built by the UNMUTATED script; only the run under test is mutated
  fs.writeFileSync(repo.script, m.fn(fs.readFileSync(repo.script, 'utf8')));
  await run(repo, home, SG_ONLY); assert.ok(m.applied(), 'NOT APPLIED');
  const all = groupsOf(home).flatMap(cmdsIn); assert.ok(!all.some((c) => /second-reader\.js/.test(c)), 'the second reader survived the mutant');
});
test('D215 MUTANT 3: the hook is also moved out of its OWN matcher group, so a second run is never "already correct", and the idempotence test catches it', async () => {
  const m = mutate1('if ($e.Matcher -and -not $inSlot) {', 'if ($e.Matcher) {'), repo = mkRepo(m.fn), home = mkHome(); await d212State(repo, home); await run(repo, home, SG_ONLY);
  const r = await run(repo, home, SG_ONLY); assert.ok(m.applied(), 'NOT APPLIED'); assert.ok(/REMATCH/.test(r.out), 'a hook already in the right group was moved again');
});
test('D215 MUTANT 4: the move reaches entries WITHOUT a matcher, and the unmatched-entry fixture catches it', async () => {
  const m = mutate1('if ($e.Matcher -and -not $inSlot) {', 'if (-not $inSlot) {', unmatchedAfter), repo = mkRepo(m.fn), home = mkHome();
  await run(repo, home, SR_UN); const r = await run(repo, home, SR_UN); assert.ok(m.applied(), 'NOT APPLIED'); assert.ok(/REMATCH/.test(r.out), 'an unmatched entry was moved');
});

// ── D218: THE REPLY SLOT'S REGISTRATION, on the REAL manifest. A Stop hook with no matcher, appended to the Stop event; every other Stop hook (and every other event) must stay byte-identical.
const RS_ONLY = ['-Only', 'reply-slot.js'];
const RS_BOTH = ['-Only', 'reply-slot.js,sources-gate.js'];
const stopCmds = (home) => [].concat((settings(home).hooks || {}).Stop || []).flatMap((g) => cmdsIn(g));
test('D218: on a home that already has Stop hooks, the reply slot is APPENDED to Stop once, every other Stop hook and every other event is byte-identical, and a second run changes nothing', async () => {
  const repo = sharedRepo(), foreign = [{ hooks: [{ type: 'command', command: 'stop hook one', timeout: 3 }, { type: 'command', command: 'stop hook two', timeout: 4 }] }, { hooks: [{ type: 'command', command: 'stop hook three' }] }];
  const home = mkHome({ Stop: foreign, SessionStart: [{ hooks: [{ type: 'command', command: 'keep me', timeout: 3 }] }] });
  const before = settings(home), r = await run(repo, home, RS_ONLY), after = settings(home);
  assert.strictEqual(stopCmds(home).filter((c) => /reply-slot\.js/.test(c)).length, 1, r.out);
  const flatAfter = [].concat(after.hooks.Stop).flatMap((g) => g.hooks).filter((h) => !/reply-slot\.js/.test(h.command));
  assert.deepStrictEqual(flatAfter, [].concat(before.hooks.Stop).flatMap((g) => g.hooks), 'an existing Stop hook changed or moved');
  assert.ok([].concat(after.hooks.Stop).every((g) => !g.matcher), 'the reply slot got a matcher');
  const rest = (x) => { const y = JSON.parse(JSON.stringify(x)); delete y.hooks.Stop; return y; };
  assert.deepStrictEqual(rest(after), rest(before), 'something other than Stop changed');
  const text = fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'), r2 = await run(repo, home, RS_ONLY);
  assert.strictEqual(fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'), text, r2.out); assert.ok(/already correct/.test(r2.out), r2.out);
});
test('D218: a fresh machine gets reply-slot.js and sources-gate.js in the SAME directory (the hook requires the gate beside it), each byte-identical to the repo\'s', async () => {
  const repo = sharedRepo(), home = mkHome(); await run(repo, home, RS_BOTH);
  const found = {}; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name === 'reply-slot.js' || e.name === 'sources-gate.js') (found[e.name] = found[e.name] || []).push(p); } };
  walk(path.join(home, '.claude'));
  assert.strictEqual((found['reply-slot.js'] || []).length, 1); assert.strictEqual((found['sources-gate.js'] || []).length, 1);
  assert.strictEqual(path.dirname(found['reply-slot.js'][0]), path.dirname(found['sources-gate.js'][0]), 'the two are not side by side');
  for (const n of ['reply-slot.js', 'sources-gate.js']) assert.strictEqual(fs.readFileSync(found[n][0], 'utf8'), fs.readFileSync(path.join(REPO, 'consonance', 'hooks', n), 'utf8'), n);
});

// D454 part 3 (pane E, P's cold read 1C.6 / 1B.3): hooks/README says which files are "not in the installer's list". That sentence named three
// (and jev-flags) while install.ps1's $unmanaged had five rows, claim-check added since 0.1.1. The README now follows the list, and this row holds it there.
test('D454: hooks/README names exactly the files of install.ps1 $unmanaged as not in the installer list, and says how many', async () => {
  const repo = path.resolve(__dirname, '..', '..');
  const ps = fs.readFileSync(path.join(repo, 'dev', 'shell', 'install.ps1'), 'utf8');
  const block = ps.slice(ps.indexOf('$unmanaged = @('), ps.indexOf('\n)', ps.indexOf('$unmanaged = @(')));
  const listed = [...block.matchAll(/Src = '[^']*\\([^\\']+\.js)'/g)].map((m) => m[1]).sort();
  assert.ok(listed.length >= 1, 'the $unmanaged list was read');
  const readme = fs.readFileSync(path.join(repo, 'consonance', 'hooks', 'README.md'), 'utf8');
  const at = readme.indexOf('As the script stands'), end = readme.indexOf('is a library', at);
  assert.ok(at >= 0 && end > at, 'the sentence is in the README');
  const sentence = readme.slice(at, end);
  const named = [...new Set([...sentence.matchAll(/`([a-z0-9-]+\.js)`/g)].map((m) => m[1]))].filter((n) => n !== 'blind.js').sort();
  assert.deepStrictEqual(named, listed, 'the README names the $unmanaged files, no more and no fewer');
  const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  assert.match(sentence, new RegExp('\\b' + words[listed.length] + '\\b'), 'and gives their number, ' + words[listed.length]);
});

// D631 (b): the second reader's same-turn NOTE waits for the worker's row, which takes 7.1 s at the median and 10.3 s at p90 (the live ledger,
// 2026-11-03), so it cannot live under the installer's fixed 10 s. An entry's own Timeout is written instead; every other entry keeps 10.
test('D631: an entry with its own Timeout is registered with it (the second reader\'s note, PostToolUse, 30 s); an entry without one keeps 10', async () => {
  const repo = sharedRepo(), home = mkHome();
  const r = await run(repo, home, ['-Only', 'second-reader.js,second-reader-worker.js,second-reader-note.js']);
  const post = [].concat(settings(home).hooks.PostToolUse || []), g = post.find((x) => x.matcher === 'mcp__consonance__call_chair');   // D631, amended: the note is on call_chair only
  assert.ok(g, 'no PostToolUse group on call_chair: ' + JSON.stringify(post) + '\n' + r.out);
  const note = [].concat(g.hooks).find((h) => /second-reader-note\.js"$/.test(h.command.replace(/\//g, '\\')));
  assert.ok(note, JSON.stringify(g)); assert.strictEqual(note.timeout, 30);
  const pre = groupsOf(home).find((x) => x.matcher === SR), sr = [].concat(pre.hooks).find((h) => /second-reader\.js"$/.test(h.command));
  assert.strictEqual(sr.timeout, 10, 'an entry with no Timeout changed');
});

// R1 (2026-11-25): the second reader and its note are Excluded (the keeper, 09:33: "if you want to fix all those I give the green light fully";
// exo_memory/handback/p-r1-C_2026-11-25.md). No run registers them, bare or -Only, and the run says so. Red before the two entries were marked.
test('R1: the second reader and its note are excluded: a bare run and an -Only run of all three register neither, and say so', async () => {
  const real = fs.readFileSync(path.join(REPO, 'dev', 'shell', 'install.ps1'), 'utf8');
  assert.strictEqual((real.match(R1_EXCLUSION) || []).length, 2, 'install.ps1 must carry the R1 exclusion on exactly the two entries');
  const repo = mkRepo(null, { keepR1: true });
  for (const args of [[], ['-Only', 'second-reader.js,second-reader-worker.js,second-reader-note.js']]) {
    const home = mkHome(), r = await run(repo, home, args);
    assert.strictEqual(count(home, 'second-reader.js'), 0, JSON.stringify(args) + ' registered the second reader: ' + JSON.stringify(commands(home)));
    assert.strictEqual(count(home, 'second-reader-note.js'), 0, JSON.stringify(args) + ' registered the note: ' + JSON.stringify(commands(home)));
    assert.ok(/(EXCLUDED|SKIPPED)[^\n]*second-reader\.js/.test(r.out) && /(EXCLUDED|SKIPPED)[^\n]*second-reader-note\.js/.test(r.out), 'the run must say it skipped them:\n' + r.out);
  }
});

process.exitCode = 1;   // until every row has reported, so a file that ends early is a red
runQueued().then(() => {
  let moved = false;
  if (shared) { try { assert.deepStrictEqual(repoState(shared.root), shared.before); } catch (e) { moved = true; console.log('  FAIL the shared repo was written to, so its rows were not independent\n       ' + e.message); } }
  console.log(`\n${pass} passed, ${fail} failed`);
  fs.rmSync(tmp, { recursive: true, force: true });
  process.exit(fail || moved ? 1 : 0);
});
