// launch-selfinstall.js - a hook that has landed on main is put live on this machine at its next launch.
//
// WHY. The hooks a machine runs are copies. A change that landed on one machine reached the other only when somebody ran the installer there;
// until then the launch showed a warning. A file that is only behind needs no person, so this installs it and leaves the warning for the rest.
//
// WHAT IT INSTALLS. A file whose installed bytes are an EARLIER VERSION IN HEAD'S OWN HISTORY; a declared file that is not here and has left no
// trace of having been; and a registration that changed or arrived on main since the last launch here. Everything else is left alone, each with
// its reason:
//   - bytes no commit holds (edited by hand), or that are in the repository but not in HEAD's history: newer than this checkout, or from
//     another branch. Installing HEAD over those would be a downgrade;
//   - a file somebody put back or removed after an install. The newest .bak beside it and the record below say so. Without them a hook taken
//     out because it broke would come back at the next launch;
//   - a registration somebody changed: another matcher or event than main declared at the last launch, a timeout or setting of its own, another copy
//     of the file, or one taken off;
//   - a dated hold for this machine, and an Excluded entry (unless its LiveOn names this machine);
//   - a file that requires, or is required by, one of those by hand, or is the same file in another folder: they go in together or not at all.
// Nothing at all is installed when the checkout is not on main (committed is not landed), when settings.json cannot be read, or when no hook of
// this repository runs here yet: a first install stays a person's act. What was taken out before this tool first ran here cannot be known.
//
// HOW. HEAD's manifest and files are read from git and written to a temporary folder, and THAT copy of dev/shell/install.ps1 is run with -Only,
// so an uncommitted edit in the checkout can never reach the machine. A file that is only behind goes in with -NoRegister, and so does an agent
// definition (the installer would set a default effort with it, and settings like that are not this tool's to set): settings.json is written only
// for a hook's registration, and if anything else in it came out different it is put back as it was. The .bak copies are install.ps1's own. The
// installed bytes are read back, and a file that did not go in whole is put back as it was found, so the next launch tries again.
//
// TWO FILES in <home>\AppData\Local\consonance: hook-installs.jsonl, one row per run that tried something (what each file was and is now), and
// hook-state.json, what this machine held at its last launch, which is how a later removal or step back is known for a person's.
//
//   node consonance/tools/launch-selfinstall.js [--repo <path>]     says what a launch would install, and what it would leave and why; writes nothing
// The install itself runs from launch-hookcheck.js, which launch.ps1 starts.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { isDeepStrictEqual } = require('util');
const L = require('./landed-live.js');

const INSTALLER = 'dev/shell/install.ps1';
const CHILD_MS = 45000;
const leafOf = (p) => String(p).split(/[\\/]/).pop().toLowerCase();
const key = (p) => path.win32.normalize(String(p)).toLowerCase();
const has = (v, x) => [].concat(v == null ? [] : v).includes(x);
const recordDir = (home) => path.join(home, 'AppData', 'Local', 'consonance');
const ledgerPath = (home) => path.join(recordDir(home), 'hook-installs.jsonl'), statePath = (home) => path.join(recordDir(home), 'hook-state.json');
/** What is left of the run for one child process: never past `until`, never more than CHILD_MS, and always enough to fail by itself. */
const timeFor = (until) => Math.max(1000, Math.min(CHILD_MS, until - Date.now()));

function git({ repo, until }, args, { input, encoding = 'utf8' } = {}) {
  const r = spawnSync('git', ['-C', repo, ...args], { encoding, input: input == null ? undefined : Buffer.from(input), windowsHide: true, maxBuffer: 1 << 28, timeout: timeFor(until) });
  if (r.error || r.status !== 0) throw new Error(`git ${args[0]}: ${r.error ? r.error.code || r.error.message : String(r.stderr).trim().split('\n')[0] || 'exit ' + r.status}`);
  return r.stdout;
}

/** The committed bytes of each path at `sha`, from one git call: Map path -> Buffer, or null where the commit has no such file. */
function committed(at, sha, paths) {
  const out = git(at, ['cat-file', '--batch'], { input: paths.map((p) => `${sha}:${p}\n`).join(''), encoding: 'buffer' }), got = new Map();
  let i = 0;
  for (const p of paths) {
    const eol = out.indexOf(10, i), m = /^[0-9a-f]+ (\w+) (\d+)$/.exec(out.toString('latin1', i, eol));
    i = eol + 1;
    if (!m) { got.set(p, null); continue; }
    got.set(p, m[1] === 'blob' ? out.subarray(i, i + Number(m[2])) : null);
    i += Number(m[2]) + 1;
  }
  return got;
}

/** Every version each file under these paths has had in `sha`'s history, newest first: Map path -> [blob]. */
function versions(at, sha, paths) {
  const got = new Map();
  if (!paths.length) return got;
  for (const l of git(at, ['log', '--topo-order', '--full-history', '-m', '--raw', '--no-abbrev', '--no-renames', '--format=', sha, '--', ...paths]).split('\n')) {
    const m = /^:\d+ \d+ [0-9a-f]+ ([0-9a-f]+) \w+\t(.+)$/.exec(l);
    if (m) got.set(m[2], [...(got.get(m[2]) || []), m[1]]);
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
/** What this machine held at its last launch: { head, files: file -> blob, or 'removed', registered: files ever seen registered }. `lost`: there was a
 * record and it cannot be read (or only the ledger is left), so whether a missing file was ever here is not known, and it is not brought in. */
function lastLaunch(home) {
  const none = { head: null, files: new Map(), registered: new Set() }, text = readOrNull(statePath(home));
  if (text === null) return { ...none, lost: fs.existsSync(ledgerPath(home)) };
  try { const s = JSON.parse(text); return { head: s.head || null, files: new Map(Object.entries(s.files)), registered: new Set(s.registered), lost: false }; } catch (_) { return { ...none, lost: true }; }
}

/** The $register rows of a manifest that apply to this file on this machine. */
const rowsFor = (man, leaf, machine) => man.register.filter((r) => leafOf(r.Rel) === leaf && !r.Excluded && (!r.On || has(r.On, machine)) && !has(r.NotOn, machine));
const sameSlot = (row, cmd) => row.Event === cmd.event && String(row.Matcher || '').toLowerCase() === cmd.matcher.toLowerCase();
const slot = (event, matcher) => `${event}${matcher ? ` for ${matcher}` : ''}`;

/**
 * What a launch would do, writing nothing. { skipped } when nothing may be installed at all, else { head, machine, tree, man, was, entries }, each
 * entry { file, from, dst, action: 'same' | 'install' | 'leave', why, wire, quiet, note }. `wire`: its registration goes in too. `quiet`: left by a
 * ruling and run by nothing here, so nobody has to look at it. `note`: its registration is not what main declares, and is a person's to settle.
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
  for (const e of entries) {
    const bytes = tree.get(e.from);
    e.live = readOrNull(e.dst); e.was = e.live && L.blobOf(e.live); e.now = bytes && L.blobOf(bytes);
    e.cmds = cmds.filter((c) => key(c.path) === key(e.dst)); e.runs = e.cmds.length > 0; e.saved = backups(e.dst);
    e.requires = bytes && /\.js$/i.test(e.file) ? L.requiresOf(bytes.toString('utf8'), e.file) : [];
  }
  if (!entries.some((e) => e.runs && e.live)) return { skipped: 'no hook of this repository runs here yet; a first install is run by hand (dev\\shell\\install.ps1)' };

  // ── the files ──
  const differs = entries.filter((e) => e.live && e.now && e.was !== e.now), hist = versions(at, head, [...new Set(differs.map((e) => e.from))]);
  const known = new Set(differs.length ? git(at, ['cat-file', '--batch-check'], { input: differs.map((e) => e.was + '\n').join('') }).split('\n').filter((l) => / blob \d+$/.test(l)).map((l) => l.split(' ')[0]) : []);
  let anywhere = null;   // a file whose source moved on main has its older versions under the older folder: the same name, or it is some other file's text
  const movedHere = (e) => { anywhere = anywhere || [...versions(at, head, [...new Set(entries.map((x) => x.from.split('/')[0]))])]; return anywhere.some(([p, blobs]) => path.posix.basename(p) === path.posix.basename(e.from) && blobs.includes(e.was)); };
  const excluded = (leaf) => man.register.some((r) => leafOf(r.Rel) === leaf && r.Excluded && !has(r.LiveOn, machine));
  const ruledOff = (f) => L.heldOn(f, machine) || excluded(leafOf(f.To));
  const last = lastLaunch(home);
  const leave = (e, why, more = {}) => Object.assign(e, { action: 'leave', why }, more);
  for (const e of entries) {
    const hooks = String(e.row.By || '').split(',').map((b) => b.trim().toLowerCase()).filter(Boolean).map((b) => man.files.find((f) => leafOf(f.To) === b)).filter(Boolean);
    const saved = e.saved, held = last.files.get(key(e.file));
    if (L.heldOn(e.row, machine)) leave(e, 'on hold for this machine', { quiet: !e.runs });
    else if (excluded(leafOf(e.file))) leave(e, 'excluded by a ruling', { quiet: !e.runs });
    else if (e.row.Lib && hooks.length && hooks.every(ruledOff) && !entries.some((x) => !ruledOff(x.row.To ? x.row : { To: x.file }) && x.requires.includes(key(e.file)))) leave(e, 'only hooks that are held or excluded here use it', { quiet: true });
    else if (!e.now) leave(e, 'named in the installer but not committed');
    else if (e.was === e.now) e.action = 'same';
    else if (!e.live && (held || saved.length)) leave(e, 'it was installed here and has been removed', { byHand: true });
    else if (!e.live && last.lost) leave(e, 'missing, and the record that would say whether somebody removed it cannot be read', { byHand: true });
    else if (!e.live) e.action = 'install';
    else if (e.row.Hold === true) leave(e, 'a two-way conflict the installer never decides');
    else {
      const seen = hist.get(e.from) || [], age = seen.includes(e.was) ? seen.indexOf(e.was) : known.has(e.was) && movedHere(e) ? Infinity : -1;
      if (age < 0) leave(e, known.has(e.was) ? "not a version in this checkout's history: newer than it, or from another branch" : 'edited by hand here', { byHand: true });
      // Copied back from its .bak: compared raw, because an older installer also kept a .bak when only the line endings changed.
      else if (saved.length && e.live.equals(fs.readFileSync(saved[saved.length - 1]))) leave(e, 'an older version was put back by hand', { byHand: true });
      else if (held && held !== e.was && seen.includes(held) && age > seen.indexOf(held)) leave(e, 'an older version was put back by hand', { byHand: true });
      else e.action = 'install';
    }
  }

  // ── their registrations: main's change goes in, a person's stays. `then` is what main declared when this machine last launched ──
  let then = null;
  if (last.head) { const b = committed(at, last.head, [INSTALLER]).get(INSTALLER), m = b && L.parseManifest(b.toString('utf8')); if (m && !m.error) then = m; }
  for (const e of entries) {
    const leaf = leafOf(e.file), rows = rowsFor(man, leaf, machine);
    if (!rows.length || e.action === 'leave') continue;
    const other = cmds.find((c) => leafOf(c.path) === leaf && key(c.path) !== key(e.dst)), clash = rows.flatMap((r) => [].concat(r.Conflicts || []).filter((c) => cmds.some((x) => x.event === r.Event && leafOf(x.path) === c.toLowerCase())))[0];
    if (!e.runs) {
      if (!e.live && other) leave(e, `it is registered here from ${other.path}`);
      else if (!e.live && clash) leave(e, `${clash} runs here on the same event, and only one of the two may`);
      // here but not registered: only when the row is new on main, and it was never registered here (else a person took it off)
      else if (!other && !clash) e.wire = !e.live || (!!then && !rowsFor(then, leaf, machine).length && !last.registered.has(key(e.file)));
    } else if (!rows.every((r) => e.cmds.some((c) => sameSlot(r, c)))) {
      // moving an entry writes it anew, so one that is not exactly what the installer wrote (10 s unless the row says otherwise) is left
      const asWritten = (r, c) => sameSlot(r, c) && c.entry.timeout === Number(r.Timeout || 10) && Object.keys(c.entry).every((k) => ['type', 'command', 'timeout'].includes(k));
      const asDeclared = !!then && e.cmds.every((c) => rowsFor(then, leaf, machine).some((r) => asWritten(r, c)));
      // the installer moves an entry between matchers of one event; it never takes one off an event
      if (asDeclared && rows.length === 1 && rows[0].Matcher && e.cmds.every((c) => c.event === rows[0].Event)) e.wire = true;
      else e.note = `registered on ${e.cmds.map((c) => slot(c.event, c.matcher)).join(' and ')}; main declares ${rows.map((r) => slot(r.Event, r.Matcher)).join(' and ')}`;
    }
    if (e.wire) e.action = 'install';
  }

  // ── a file and what it requires, together or not at all ──
  for (let moved = true; moved;) {
    moved = false;
    for (const e of entries.filter((x) => x.action === 'install')) {
      // the installer is asked by name, so one source installed in several folders goes in everywhere at once: a copy left alone keeps the others out
      const mate = entries.find((x) => x.byHand && (leafOf(x.file) === leafOf(e.file) || e.requires.includes(key(x.file)) || (x.live && x.requires.includes(key(e.file)))));
      if (mate) { leave(e, `it goes in together with ${mate.file}, which is left alone`, { byHand: true, wire: false, waits: true }); moved = true; }
    }
  }
  return { head, machine, tree, man, last, entries };
}

/** After a failed install, the file as it was found. A half-written one would read as a hand edit at the next launch, and a .bak made just before the
 * failure as a version put back by hand; either would stop the next launch from trying again. Only what this run made is removed. */
function asFound(e) {
  const live = readOrNull(e.dst);
  if (!e.live) { if (live) fs.unlinkSync(e.dst); return; }
  if (!live || !live.equals(e.live)) fs.writeFileSync(e.dst, e.live);
  for (const b of backups(e.dst)) if (!e.saved.includes(b) && fs.readFileSync(b).equals(e.live)) fs.unlinkSync(b);
}

/** settings.json without what registering these files may change: their own entries, groups that hold no hook, and the status line that one of them sets. */
function theRest(bytes, items) {
  const s = JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/, '')), mine = new Set(items.map((e) => key(e.dst))), hooks = {};
  for (const [event, groups] of Object.entries(s.hooks || {})) {
    const kept = [].concat(groups || []).map((g) => ({ ...g, hooks: [].concat((g && g.hooks) || []).filter((h) => !(h && h.command && mine.has(key(L.commandPath(h.command))))) })).filter((g) => g.hooks.length);
    if (kept.length) hooks[event] = kept;
  }
  const { statusLine, ...rest } = s;
  return items.some((e) => leafOf(e.file) === 'usage-ledger.js') ? { ...rest, hooks } : { ...rest, statusLine, hooks };
}

/** Run HEAD's own install.ps1 for the planned files, read every one back, and write the row and the state. { installed: [file], failed: [{ file, why }], note } */
function install(p, { home, until }) {
  const todo = p.entries.filter((e) => e.action === 'install'), settings = path.join(home, '.claude', 'settings.json'), oldBaks = backups(settings), installed = [], failed = [];
  const fail = (e, why, back = true) => { if (back) try { asFound(e); } catch (x) { why += `; and it could not be put back as it was found (${x.code || x.message})`; } failed.push({ file: e.file, why }); };
  const isIn = (e) => { const live = readOrNull(e.dst); return !!live && L.blobOf(live) === e.now; };
  const done = (e, registered) => {
    if (e.done) { installed.find((f) => f.file === e.file).registered = registered; return; }
    e.done = true; installed.push({ file: e.file, from: e.from, was: e.was, now: e.now, bak: e.live && e.was !== e.now ? backups(e.dst).pop() || null : null, registered });
  };
  let dir = null;
  const run = (items, flags) => {
    if (!dir) { dir = require('./scratch.js').mkdtemp('hook-selfinstall-'); for (const [rel, bytes] of p.tree) if (bytes) { const f = path.join(dir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, bytes); } }
    const r = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(dir, INSTALLER), ...flags, '-Only', items.map((e) => leafOf(e.file)).join(',')],
      { cwd: dir, encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 24, timeout: timeFor(until), env: { ...process.env, USERPROFILE: home, HOME: home, CONSONANCE_MACHINE: p.machine } });
    const said = `${r.stdout || ''}\n${r.stderr || ''}`.split(/\r?\n/).filter((l) => l.trim()).pop() || '';
    return r.error ? `the installer: ${r.error.code || r.error.message}` : r.status !== 0 ? `the installer exited ${r.status}: ${said.trim().slice(0, 160)}` : 'the installer finished and the file is not the committed one';
  };

  // The files already here first, so a new hook never runs beside an older library; if one of them fails, nothing is registered.
  const files = todo.filter((e) => !e.wire || (e.live && e.was !== e.now)), wire = todo.filter((e) => e.wire);
  if (files.length) { const why = run(files, ['-NoRegister']); for (const e of files) if (isIn(e)) done(e, false); else fail(e, why); }
  if (wire.length && failed.length) { for (const e of wire) if (!failed.some((f) => f.file === e.file)) fail(e, 'not tried, because a file before it did not go in', false); }
  else if (wire.length) {
    const before = fs.readFileSync(settings), why = run(wire, []);
    let after = null; try { after = theRest(fs.readFileSync(settings), wire); } catch (_) { /* not JSON any more: put back below */ }
    const clean = after !== null && isDeepStrictEqual(after, theRest(before, wire));
    if (!clean) { fs.writeFileSync(settings, before); for (const b of backups(settings)) if (!oldBaks.includes(b) && fs.readFileSync(b).equals(before)) fs.unlinkSync(b); }
    const cmds = L.commands(home) || [];
    for (const e of wire) {
      const wired = rowsFor(p.man, leafOf(e.file), p.machine).every((r) => cmds.some((c) => key(c.path) === key(e.dst) && sameSlot(r, c)));
      if (isIn(e) && wired) done(e, true);
      else fail(e, !clean ? 'registering it changed something else in settings.json, so settings.json was put back as it was' : isIn(e) ? `its registration did not go in (${why})` : why, !e.live);
    }
  }

  const notes = [], write = (what, f) => { try { fs.mkdirSync(recordDir(home), { recursive: true }); f(); } catch (e) { notes.push(`${what} was not written (${e.code || e.message})`); } };
  if (todo.length) write('the ledger row', () => fs.appendFileSync(ledgerPath(home), JSON.stringify({ at: new Date().toISOString(), machine: p.machine, head: p.head, installed, failed, settings_bak: backups(settings).filter((b) => !oldBaks.includes(b)).pop() || null }) + '\n'));
  // What a person changed keeps the version it was changed from, and a failure keeps the commit it was declared at, so the next launch reads both the same way.
  write('the record of this launch', () => {
    const seen = Object.fromEntries(p.last.files), registered = new Set(p.last.registered);
    for (const e of p.entries) {
      const k = key(e.file), blob = e.done ? e.now : e.was;
      // one that only waits for another file was never here, so it was not removed: the next launch brings it once that file is level
      if (e.byHand) seen[k] = seen[k] || blob || (e.waits ? undefined : 'removed'); else if (blob) seen[k] = blob;
      if (e.runs || (e.done && installed.find((f) => f.file === e.file).registered)) registered.add(k);
    }
    const f = statePath(home), text = JSON.stringify({ at: new Date().toISOString(), machine: p.machine, head: failed.length ? p.last.head : p.head, files: seen, registered: [...registered] }, null, 1);
    fs.writeFileSync(f + '.tmp', text + '\n'); fs.renameSync(f + '.tmp', f);
  });
  return { installed: installed.map((f) => f.file), failed, note: notes.join('; ') || null };
}

module.exports = { plan, install, ledgerPath, statePath };

if (require.main === module) {
  const i = process.argv.indexOf('--repo'), repo = i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : path.join(__dirname, '..', '..');
  const p = plan({ repo, home: os.homedir() });
  if (p.skipped) console.log(`Nothing would be installed: ${p.skipped}.`);
  else {
    const what = (e) => [!e.live ? 'missing' : e.was !== e.now ? 'behind' : null, e.wire ? 'its registration goes in too' : null].filter(Boolean).join('; ');
    for (const e of p.entries) { if (e.action !== 'same') console.log(`${e.action.padEnd(8)} ${e.file}   ${e.action === 'install' ? what(e) : e.why}`); if (e.note) console.log(`${'leave'.padEnd(8)} ${e.file}   ${e.note}`); }
    console.log(`${p.entries.filter((e) => e.action === 'same').length} of ${p.entries.length} are already what main holds at ${p.head.slice(0, 8)} (machine ${p.machine}). Nothing was written.`);
  }
}
