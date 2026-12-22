// launch-selfinstall.js - a hook that has landed on main is put live on this machine at its next launch.
//
// WHY. The hooks a machine runs are copies. A change that landed on one machine reached the other only when somebody ran the installer there;
// until then the launch showed a warning. A file that is only behind needs no person, so this installs it and leaves the warning for the rest.
//
// WHAT IT INSTALLS. A file whose installed bytes are an EARLIER VERSION OF THAT PATH IN HEAD'S OWN HISTORY, and a declared file that is not here
// and has left no trace of having been. Everything else is left alone, each with its reason:
//   - bytes no commit holds (edited by hand), or that are in the repository but not in HEAD's history: newer than this checkout, or from
//     another branch. Installing HEAD over those would be a downgrade;
//   - a file somebody put back or removed after an install. The newest .bak beside it and this tool's ledger are the record. Without that
//     record a hook taken out because it broke would come back at the next launch;
//   - a dated hold for this machine, and an Excluded entry (unless its LiveOn names this machine);
//   - a file that requires, or is required by, one of those by hand: the two go in together or not at all.
// Nothing at all is installed when the checkout is not on main (committed is not landed), when settings.json cannot be read, or when no hook of
// this repository runs here yet: a first install stays a person's act.
//
// HOW. HEAD's manifest and files are read from git and written to a temporary folder, and THAT copy of dev/shell/install.ps1 is run with -Only,
// so an uncommitted edit in the checkout can never reach the machine. A file that is only behind goes in with -NoRegister: settings.json is
// written only to add a hook that is not registered yet. The .bak copies are install.ps1's own. The installed bytes are read back, and only what
// matches HEAD is recorded as installed: one JSON row per run that tried something, in <home>\AppData\Local\consonance\hook-installs.jsonl.
//
//   node consonance/tools/launch-selfinstall.js [--repo <path>]     says what a launch would install, and what it would leave and why; writes nothing
// The install itself runs from launch-hookcheck.js, which launch.ps1 starts.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const L = require('./landed-live.js');

const INSTALLER = 'dev/shell/install.ps1';
const CHILD_MS = 45000;
const leafOf = (p) => String(p).split(/[\\/]/).pop().toLowerCase();
const key = (p) => path.win32.normalize(String(p)).toLowerCase();
const has = (v, x) => [].concat(v == null ? [] : v).includes(x);
const ledgerPath = (home) => path.join(home, 'AppData', 'Local', 'consonance', 'hook-installs.jsonl');

/** What is left of the run for one child process: never past `until`, never more than CHILD_MS, and always enough to fail by itself. */
const timeFor = (until) => Math.max(1000, Math.min(CHILD_MS, until - Date.now()));

function git({ repo, until }, args, { input, encoding = 'utf8' } = {}) {
  const r = spawnSync('git', ['-C', repo, ...args], { encoding, input: input == null ? undefined : Buffer.from(input), windowsHide: true, maxBuffer: 1 << 28, timeout: timeFor(until) });
  if (r.error || r.status !== 0) throw new Error(`git ${args[0]}: ${r.error ? r.error.code || r.error.message : String(r.stderr).trim().split('\n')[0] || 'exit ' + r.status}`);
  return r.stdout;
}

/** The committed bytes of each path at `sha`, from one git call: Map path -> Buffer, or null where the commit has no such file. */
function committed(where, sha, paths) {
  const out = git(where, ['cat-file', '--batch'], { input: paths.map((p) => `${sha}:${p}\n`).join(''), encoding: 'buffer' }), got = new Map();
  let at = 0;
  for (const p of paths) {
    const eol = out.indexOf(10, at), m = /^[0-9a-f]+ (\w+) (\d+)$/.exec(out.toString('latin1', at, eol));
    at = eol + 1;
    if (!m) { got.set(p, null); continue; }
    got.set(p, m[1] === 'blob' ? out.subarray(at, at + Number(m[2])) : null);
    at += Number(m[2]) + 1;
  }
  return got;
}

/** Every version each path has had in `sha`'s history, newest first: Map path -> [blob]. */
function versions(at, sha, paths) {
  const got = new Map(paths.map((p) => [p, []]));
  if (!paths.length) return got;
  for (const l of git(at, ['log', '--topo-order', '--full-history', '-m', '--raw', '--no-abbrev', '--no-renames', '--format=', sha, '--', ...paths]).split('\n')) {
    const m = /^:\d+ \d+ [0-9a-f]+ ([0-9a-f]+) \w+\t(.+)$/.exec(l);
    if (m && got.has(m[2])) got.get(m[2]).push(m[1]);
  }
  return got;
}

const readOrNull = (f) => { try { return fs.readFileSync(f); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } };
/** install.ps1's own dated copies of a file, oldest first. */
function backups(file) {
  const base = path.basename(file).toLowerCase() + '.bak-';
  let names; try { names = fs.readdirSync(path.dirname(file)); } catch (e) { if (e.code === 'ENOENT') return []; throw e; }
  return names.filter((n) => n.toLowerCase().startsWith(base) && /^\d{8}-\d{6}$/.test(n.slice(base.length))).sort().map((n) => path.join(path.dirname(file), n));
}
/** What this tool last installed here: Map file -> blob. A line that does not parse is skipped; a ledger that cannot be read throws. */
function lastInstalled(home) {
  const got = new Map();
  for (const l of String(readOrNull(ledgerPath(home)) || '').split('\n')) {
    let row; try { row = JSON.parse(l); } catch (_) { continue; }
    for (const f of (row && row.installed) || []) got.set(key(f.file), f.now);
  }
  return got;
}

/**
 * What a launch would do, writing nothing. { skipped } when nothing may be installed at all, else { head, machine, tree, entries }, each entry
 * { file, from, dst, action: 'same' | 'install' | 'leave', why, wire, quiet }. `wire`: its registration is missing and goes in with it.
 * `quiet`: left by a ruling and run by nothing here, so nobody has to look at it.
 */
function plan({ repo, home, until = Date.now() + 2 * CHILD_MS }) {
  const at = { repo, until };
  let branch; try { branch = git(at, ['symbolic-ref', '--short', '-q', 'HEAD']).trim(); } catch (e) { if (!/exit 1$/.test(e.message)) throw e; branch = 'no branch'; }   // 1: a detached HEAD
  if (branch !== 'main') return { skipped: `the checkout is on ${branch}, not main` };
  const cmds = L.commands(home);
  if (cmds === null) return { skipped: 'settings.json is missing or not JSON' };
  const head = git(at, ['rev-parse', 'HEAD']).trim(), machine = L.machineTag();
  const installer = committed(at, head, [INSTALLER]).get(INSTALLER);
  const man = installer ? L.parseManifest(installer.toString('utf8')) : { error: `${INSTALLER} is not in HEAD` };
  if (man.error) return { skipped: man.error };

  const shell = path.join(home, '.claude', 'shell'), slash = (p) => String(p).replace(/\\/g, '/');
  const entries = [
    ...man.files.map((f) => ({ file: f.To, from: slash(f.From), dst: path.join(shell, f.To), row: f })),
    ...man.agents.map((a) => ({ file: 'agents\\' + a.Name, from: slash(a.Src), dst: path.join(home, '.claude', 'agents', a.Name), row: {} })),
  ];
  const tree = committed(at, head, [...new Set(entries.map((e) => e.from))]);
  tree.set(INSTALLER, installer);

  const registered = new Set(cmds.map((c) => key(c.path))), rows = (leaf) => man.register.filter((r) => leafOf(r.Rel) === leaf);
  const excluded = (leaf) => rows(leaf).some((r) => r.Excluded && !has(r.LiveOn, machine));
  const ruledOff = (f) => L.heldOn(f, machine) || excluded(leafOf(f.To));
  for (const e of entries) {
    const bytes = tree.get(e.from), leaf = leafOf(e.file);
    e.live = readOrNull(e.dst); e.was = e.live && L.blobOf(e.live); e.now = bytes && L.blobOf(bytes);
    e.runs = registered.has(key(e.dst)); e.saved = backups(e.dst);
    e.requires = bytes && /\.js$/i.test(e.file) ? L.requiresOf(bytes.toString('utf8'), e.file) : [];
    e.wire = !e.runs && !e.live && rows(leaf).some((r) => !r.Excluded && (!r.On || has(r.On, machine)) && !has(r.NotOn, machine));
  }
  if (!entries.some((e) => e.runs && e.live)) return { skipped: 'no hook of this repository runs here yet; a first install is run by hand (dev\\shell\\install.ps1)' };

  const differs = entries.filter((e) => e.live && e.now && e.was !== e.now), hist = versions(at, head, [...new Set(differs.map((e) => e.from))]);
  const known = new Set(differs.length ? git(at, ['cat-file', '--batch-check'], { input: differs.map((e) => e.was + '\n').join('') }).split('\n').filter((l) => / blob \d+$/.test(l)).map((l) => l.split(' ')[0]) : []);
  const mine = lastInstalled(home);
  const leave = (e, why, more = {}) => Object.assign(e, { action: 'leave', why }, more);
  for (const e of entries) {
    const hooks = String(e.row.By || '').split(',').map((b) => b.trim().toLowerCase()).filter(Boolean).map((b) => man.files.find((f) => leafOf(f.To) === b)).filter(Boolean);
    const saved = e.saved, put = mine.get(key(e.file));
    if (L.heldOn(e.row, machine)) leave(e, 'on hold for this machine', { quiet: !e.runs });
    else if (excluded(leafOf(e.file))) leave(e, 'excluded by a ruling', { quiet: !e.runs });
    else if (e.row.Lib && hooks.length && hooks.every(ruledOff)) leave(e, 'only hooks that are held or excluded here use it', { quiet: true });
    else if (!e.now) leave(e, 'named in the installer but not committed');
    else if (e.was === e.now) e.action = 'same';
    else if (e.row.Hold === true) leave(e, 'a two-way conflict the installer never decides');
    else if (!e.live && (put || saved.length)) leave(e, 'it was installed here and has been removed', { byHand: true });
    else if (!e.live) e.action = 'install';
    else {
      const seen = hist.get(e.from), age = seen.indexOf(e.was);
      if (age < 0) leave(e, known.has(e.was) ? "not a version in this checkout's history: newer than it, or from another branch" : 'edited by hand here', { byHand: true });
      // Copied back from its .bak: compared raw, because an older installer also kept a .bak when only the line endings changed.
      else if (saved.length && e.live.equals(fs.readFileSync(saved[saved.length - 1]))) leave(e, 'an older version was put back by hand', { byHand: true });
      else if (put && age > seen.indexOf(put) && seen.includes(put)) leave(e, 'an older version was put back by hand', { byHand: true });
      else e.action = 'install';
    }
  }
  for (let moved = true; moved;) {
    moved = false;
    for (const e of entries.filter((x) => x.action === 'install')) {
      const mate = entries.find((x) => x.byHand && (e.requires.includes(key(x.file)) || (x.live && x.requires.includes(key(e.file)))));
      if (mate) { leave(e, `it goes in together with ${mate.file}, which is left alone`, { byHand: true }); moved = true; }
    }
  }
  return { head, machine, tree, entries };
}

/** After a failed install, the file as it was found. A half-written one would read as a hand edit at the next launch, and a .bak made just before the
 * failure as a version put back by hand; either would stop the next launch from trying again. Only what this run made is removed. */
function asFound(e) {
  const live = readOrNull(e.dst);
  if (!e.live) { if (live) fs.unlinkSync(e.dst); return; }
  if (!live || !live.equals(e.live)) fs.writeFileSync(e.dst, e.live);
  for (const b of backups(e.dst)) if (!e.saved.includes(b) && fs.readFileSync(b).equals(e.live)) fs.unlinkSync(b);
}

/** Run HEAD's own install.ps1 for the planned files, read every one back, and write the ledger row. { installed: [file], failed: [{ file, why }], note } */
function install(p, { home, until }) {
  const todo = p.entries.filter((e) => e.action === 'install');
  if (!todo.length) return { installed: [], failed: [] };
  const dir = require('./scratch.js').mkdtemp('hook-selfinstall-'), settings = path.join(home, '.claude', 'settings.json');
  for (const [rel, bytes] of p.tree) if (bytes) { const f = path.join(dir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, bytes); }
  const settingsBaks = backups(settings), said = new Map();
  // the files already registered first, so a new hook never finds an older library beside it
  for (const [items, flags] of [[todo.filter((e) => !e.wire), ['-NoRegister']], [todo.filter((e) => e.wire), []]]) {
    if (!items.length) continue;
    const r = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(dir, INSTALLER), ...flags, '-Only', items.map((e) => leafOf(e.file)).join(',')],
      { cwd: dir, encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 24, timeout: timeFor(until), env: { ...process.env, USERPROFILE: home, HOME: home, CONSONANCE_MACHINE: p.machine } });
    const last = `${r.stdout || ''}\n${r.stderr || ''}`.split(/\r?\n/).filter((l) => l.trim()).pop() || '';
    for (const e of items) said.set(e, r.error ? `the installer: ${r.error.code || r.error.message}` : r.status !== 0 ? `the installer exited ${r.status}: ${last.trim().slice(0, 160)}` : 'the installer finished and the file is not the committed one');
  }
  const cmds = L.commands(home) || [], installed = [], failed = [];
  for (const e of todo) {
    const live = readOrNull(e.dst), isIn = !!live && L.blobOf(live) === e.now, wired = !e.wire || cmds.some((c) => key(c.path) === key(e.dst));
    if (isIn && wired) { e.done = true; installed.push({ file: e.file, from: e.from, was: e.was, now: e.now, bak: e.live ? backups(e.dst).pop() || null : null, registered: e.wire }); continue; }
    let why = isIn ? `the file is in, its registration is not (${said.get(e)})` : said.get(e);
    if (!isIn) try { asFound(e); } catch (x) { why += `; and it could not be put back as it was found (${x.code || x.message})`; }
    failed.push({ file: e.file, why });
  }
  const row = { at: new Date().toISOString(), machine: p.machine, head: p.head, installed, failed, settings_bak: backups(settings).filter((b) => !settingsBaks.includes(b)).pop() || null };
  let note = null;
  try { fs.mkdirSync(path.dirname(ledgerPath(home)), { recursive: true }); fs.appendFileSync(ledgerPath(home), JSON.stringify(row) + '\n'); }
  catch (e) { note = `the ledger row was not written (${e.code || e.message})`; }
  return { installed: installed.map((f) => f.file), failed, note };
}

module.exports = { plan, install, ledgerPath };

if (require.main === module) {
  const i = process.argv.indexOf('--repo'), repo = i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : path.join(__dirname, '..', '..');
  const p = plan({ repo, home: os.homedir() });
  if (p.skipped) console.log(`Nothing would be installed: ${p.skipped}.`);
  else {
    for (const e of p.entries) if (e.action !== 'same') console.log(`${e.action.padEnd(8)} ${e.file}   ${e.action === 'install' ? (e.live ? 'behind' : e.wire ? 'missing; its registration goes in too' : 'missing') : e.why}`);
    console.log(`${p.entries.filter((e) => e.action === 'same').length} of ${p.entries.length} are already what main holds at ${p.head.slice(0, 8)} (machine ${p.machine}). Nothing was written.`);
  }
}
