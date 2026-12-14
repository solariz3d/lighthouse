'use strict';
/* scratch.js — where the room's harnesses make temporary folders, and the one way they remove them (D287 part 1).
 *
 * WHY. On 2026-10-10 12:13 C: hit 0 bytes. gen-consumer.js had left ~3,800 staging trees (about 21 GB) in %TEMP% since 09-03 and the test
 * suites ~260,000 small ones (sg-test-*, rs-test-*, jev-*, actors-home-*, jssuite-*, sr-test-* ...). Nothing removed them because removal
 * sat after the assertions, not in a `finally`, and a creator that is killed or throws leaves its folder behind.
 *
 * THE ROOT. CONSONANCE_SCRATCH if set; else `scratch_dir` in ~/.consonance.json (D454: a machine with a roomy drive names it there; it was
 * "G:\consonance-scratch when a G: drive exists", one machine's 2 TB NVMe, D287 amendment); else the OS temp directory. The root is only a place: every folder lives under a prefix so the janitor (part 2) can match it.
 *
 * THE TWO UNIVERSAL MOVES.
 *   mkdtemp(prefix)  a folder under the root, REMOVED AT PROCESS EXIT whether the process ended normally or on an uncaught throw, so a
 *                    creator that forgets its own `finally` still cannot leak. (A kill -9 cannot be caught: the janitor takes that case.)
 *   scoped(prefix)   a folder for a child process: js-suite hands each test file its own, as TEMP/TMP/TMPDIR, and removes it in a
 *                    `finally`. That one move reaches EVERY creator below the child that uses os.tmpdir(), without editing 130 test files.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

// The folder name a machine's scratch_dir conventionally ends in (G:consonance-scratch here). Exported as before; it no longer picks a drive (D454).
const DEFAULT_DRIVE_DIR = 'consonance-scratch';

/** The scratch root. `env` is injectable (its USERPROFILE/HOME locate ~/.consonance.json) so the choice can be tested; `platform` and `exists`
 *  are kept for the callers that pass them and no longer decide anything (D454). */
function scratchRoot(env = process.env, platform = process.platform, exists = fs.existsSync) {   // eslint-disable-line no-unused-vars
  if (env.CONSONANCE_SCRATCH && String(env.CONSONANCE_SCRATCH).trim()) return path.resolve(String(env.CONSONANCE_SCRATCH).trim());
  const home = env.USERPROFILE || env.HOME || os.homedir();
  try {
    const d = (JSON.parse(fs.readFileSync(path.join(home, '.consonance.json'), 'utf8').replace(/^\uFEFF/, '')) || {}).scratch_dir;
    if (typeof d === 'string' && d.trim()) return path.resolve(d.trim());
  } catch { /* no config, or no scratch_dir in it: the OS temp dir */ }
  return os.tmpdir();
}

const live = new Set();
let hooked = false;
function removeAll() {
  for (const d of live) { try { fs.rmSync(d, { recursive: true, force: true }); } catch { /* the janitor takes what is left */ } }
  live.clear();
}
function hook() {
  if (hooked) return;
  hooked = true;
  process.on('exit', removeAll);
}

/** A fresh folder `<root>/<prefix>XXXXXX`, removed when this process exits. Falls back to the OS temp dir if the root cannot be made. */
function mkdtemp(prefix, root) {
  const base = root || scratchRoot();
  let dir;
  try {
    fs.mkdirSync(base, { recursive: true });
    dir = fs.mkdtempSync(path.join(base, prefix));
  } catch (e) {
    if (root) throw e;
    dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  }
  hook();
  live.add(dir);
  return dir;
}

/** Stop tracking a folder: it is kept past exit (for a person to look at). */
function keep(dir) { live.delete(dir); }

/** Remove a folder made by mkdtemp now (idempotent). */
function rm(dir) {
  if (!dir) return;
  live.delete(dir);
  fs.rmSync(dir, { recursive: true, force: true });
}

/** Run `fn(dir)` with a fresh folder and remove it in a `finally`, on return and on throw. */
function withDir(prefix, fn, root) {
  const dir = mkdtemp(prefix, root);
  try { return fn(dir); } finally { rm(dir); }
}

/** The env that makes a child process's os.tmpdir() be `dir`. */
function tempEnv(dir) { return { TEMP: dir, TMP: dir, TMPDIR: dir }; }

// ---- L363 part C (D714): A LAP FOLDER THAT KNOWS WHAT IT IS (exo_memory/third_place/plan_sealed_scratch_2026-12-13.md §3 C, §5, §6) ----
//
// WHY. On 2026-12-13 a cleanup of folders idle three days thinned three folders a hand-back's prose had said to leave (e-d690\bak, e-d693\p4\run1\
// before, e-d706); the seat cleaning could not see the prose. A hold that lives only in a hand-back is invisible to whoever cleans next.
//
// LAP.json, in the lap folder <root>\<pane>-<lap> (lower case):
//   { schema: 1, pane, lap, created, state: "open", runs: [{ command, seed, exit, at }], keep: ["rel/path"], hold: [{ reason, date }] }
// keep and hold are the seat's to add to (keepPath, hold, or by hand). A FOLDER WITH A HOLD IS SKIPPED BY EVERY TOOL THAT REMOVES: janitor.js
// asks holdOf() before it plans a removal and again at the act; leftovers.js lists a held folder as held, not as a stray.
//
// holdOf(p) answers for p itself, for everything below a held folder (a LAP.json above p), and for a folder that holds a held folder anywhere
// inside it (a LAP.json below p, found without following links). It FAILS CLOSED: a LAP.json that is not valid, a hold with no reason, a folder
// inside that cannot be read, or a tree too big to finish, all count as held, with the reason said. A folder with no LAP.json at all (every folder
// made before this) is not held: those keep today's rules.
//
// Writes take a lock file beside LAP.json (created exclusively) and replace the file whole (a temporary file renamed over it), so two runs that
// record at once both land and a reader never sees half a file.
//
//   node consonance/tools/scratch.js lap <pane> <lap>               make the lap folder and its LAP.json; prints the folder
//   node consonance/tools/scratch.js run <dir> <exit> <seed|-> <command...>   record a run
//   node consonance/tools/scratch.js keep <dir> <relative path>      add a path that must stay whole
//   node consonance/tools/scratch.js hold <dir> <reason...>          hold the folder (a reason is required); a folder with no LAP.json gets one
//   node consonance/tools/scratch.js held <path>                     exit 0 and the reason when held, exit 3 when not
const LAP_FILE = 'LAP.json';
const PANE_ID = /^[A-Za-z0-9]{1,16}$/;
const LAP_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,47}$/;
const HOLD_WALK_CAP = 2000000;   // entries walked below a folder looking for a held one; past it the folder counts as held
const LOCK_WAIT_MS = 10000, LOCK_STALE_MS = 60000;

const iso = (now) => new Date(now === undefined ? Date.now() : now).toISOString();

/** Why a parsed LAP.json is not valid, or null. Only the shape the hold check and the writers rely on. */
function lapProblem(j) {
  if (!j || typeof j !== 'object' || Array.isArray(j)) return 'not an object';
  if (!Array.isArray(j.hold)) return 'hold is not a list';
  if (j.hold.some((h) => !h || typeof h !== 'object' || Array.isArray(h))) return 'a hold is not an object';
  if (j.keep !== undefined && !Array.isArray(j.keep)) return 'keep is not a list';
  if (j.runs !== undefined && !Array.isArray(j.runs)) return 'runs is not a list';
  return null;
}

/** { state: 'none' } when the folder has no LAP.json; { state: 'ok', record }; { state: 'invalid', why }. */
function readLap(dir) {
  const file = path.join(dir, LAP_FILE);
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch (e) {
    if (e.code === 'ENOENT') return { state: 'none', file };
    return { state: 'invalid', file, why: 'cannot be read (' + (e.code || e.message) + ')' };
  }
  let j; try { j = JSON.parse(text.replace(/^\uFEFF/, '')); } catch (_) { return { state: 'invalid', file, why: 'not JSON' }; }
  const bad = lapProblem(j);
  return bad ? { state: 'invalid', file, why: bad } : { state: 'ok', file, record: j };
}

function sleepMs(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }

/** Run fn() holding <dir>/LAP.json.lock. A lock older than LOCK_STALE_MS is a crashed writer's and is taken over. */
function withLapLock(dir, fn) {
  const lock = path.join(dir, LAP_FILE + '.lock'), until = Date.now() + LOCK_WAIT_MS;
  let fd;
  for (;;) {
    try { fd = fs.openSync(lock, 'wx'); break; } catch (e) {
      if (e.code !== 'EEXIST' && e.code !== 'EPERM') throw e;
      try { if (Date.now() - fs.statSync(lock).mtimeMs > LOCK_STALE_MS) { fs.rmSync(lock, { force: true }); continue; } } catch (_) { /* gone: try again */ }
      if (Date.now() > until) throw new Error('scratch: ' + lock + ' is held by another writer (waited ' + LOCK_WAIT_MS + ' ms)');
      sleepMs(15 + Math.floor(Math.random() * 20));
    }
  }
  try { fs.closeSync(fd); return fn(); } finally { fs.rmSync(lock, { force: true }); }
}

/** Replace LAP.json whole: a temporary file beside it, renamed over it. */
function writeLapFile(dir, record) {
  const file = path.join(dir, LAP_FILE), tmp = file + '.' + process.pid + '.' + Math.random().toString(36).slice(2, 8) + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(record, null, 1) + '\n', { flag: 'wx' });
  try { fs.renameSync(tmp, file); } catch (e) { fs.rmSync(tmp, { force: true }); throw e; }
  return file;
}

/** Read-modify-write a lap's record under the lock. `orNew` makes a record when the folder has none (hold on an existing folder). */
function editLap(dir, change, orNew) {
  if (!dir || typeof dir !== 'string') throw new Error('scratch: a lap folder path is required');
  if (!fs.statSync(dir).isDirectory()) throw new Error('scratch: ' + dir + ' is not a folder');
  return withLapLock(dir, () => {
    const r = readLap(dir);
    if (r.state === 'invalid') throw new Error('scratch: ' + r.file + ' is not valid (' + r.why + '); fix it by hand, nothing was written');
    if (r.state === 'none' && !orNew) throw new Error('scratch: ' + dir + ' has no ' + LAP_FILE + ' (make it with lap(pane, lapId))');
    const rec = r.state === 'ok' ? r.record : orNew();
    for (const k of ['runs', 'keep']) if (!Array.isArray(rec[k])) rec[k] = [];
    change(rec);
    writeLapFile(dir, rec);
    return rec;
  });
}

/** Make <root>/<pane>-<lap> and its LAP.json; again on the same lap, keep what is recorded. -> { dir, file, record } */
function lap(pane, lapId, opts = {}) {
  if (typeof pane !== 'string' || !PANE_ID.test(pane)) throw new Error('scratch: the pane must be letters or digits (1-16), got ' + JSON.stringify(pane));
  if (typeof lapId !== 'string' || !LAP_ID.test(lapId) || lapId.includes('..')) throw new Error('scratch: the lap id must be a plain name (letters, digits, . _ -), got ' + JSON.stringify(lapId));
  const root = opts.root || scratchRoot();
  const dir = path.join(root, (pane + '-' + lapId).toLowerCase());
  fs.mkdirSync(dir, { recursive: true });
  const record = withLapLock(dir, () => {
    const r = readLap(dir);
    if (r.state === 'invalid') throw new Error('scratch: ' + r.file + ' is not valid (' + r.why + '); it is left as it is');
    if (r.state === 'ok') return r.record;
    const rec = { schema: 1, pane, lap: lapId, created: iso(opts.now), state: 'open', runs: [], keep: [], hold: [] };
    writeLapFile(dir, rec);
    return rec;
  });
  return { dir, file: path.join(dir, LAP_FILE), record };
}

/** Record one run made in the lap: command (text), seed (number, text or null), exit (an integer, or null when it never ended). */
function recordRun(dir, run, opts = {}) {
  if (!run || typeof run !== 'object') throw new Error('scratch: a run is { command, seed, exit }');
  const { command, seed = null, exit } = run;
  if (typeof command !== 'string' || !command.trim()) throw new Error('scratch: a run needs its command');
  if (!(exit === null || Number.isInteger(exit))) throw new Error('scratch: a run\'s exit is an integer or null');
  if (!(seed === null || typeof seed === 'string' || (typeof seed === 'number' && Number.isFinite(seed)))) throw new Error('scratch: a run\'s seed is a number, text or null');
  return editLap(dir, (rec) => { rec.runs.push({ command, seed, exit, at: iso(opts.now) }); });
}

/** Add a path (relative to the lap folder, inside it) that must stay whole when the lap is sealed. Stored with forward slashes. */
function keepPath(dir, rel) {
  if (typeof rel !== 'string' || !rel.trim() || path.isAbsolute(rel) || path.win32.isAbsolute(rel)) throw new Error('scratch: keep takes a path relative to the lap folder');
  const n = path.posix.normalize(rel.replace(/\\/g, '/'));
  if (n === '.' || n === '..' || n.startsWith('../')) throw new Error('scratch: keep takes a path inside the lap folder, got ' + JSON.stringify(rel));
  return editLap(dir, (rec) => { if (!rec.keep.includes(n)) rec.keep.push(n); });
}

/** Hold a folder: every tool that removes skips it. A reason is required. A folder with no LAP.json (made by hand, or before L363) gets one. */
function hold(dir, reason, opts = {}) {
  if (typeof reason !== 'string' || !reason.trim()) throw new Error('scratch: a hold needs a reason (what it keeps, and where that is cited)');
  const entry = { reason: reason.trim(), date: iso(opts.now) };
  if (opts.by) entry.by = String(opts.by);
  return editLap(dir, (rec) => { rec.hold.push(entry); },
    () => ({ schema: 1, pane: null, lap: null, created: iso(opts.now), state: 'open', runs: [], keep: [], hold: [] }));
}

/** The hold a LAP.json makes, or null: fails closed (not valid, or a hold with no reason, holds). */
function holdIn(dir) {
  const r = readLap(dir);
  if (r.state === 'none') return null;
  if (r.state === 'invalid') return { why: LAP_FILE + ' is not valid (' + r.why + '): held until a seat fixes it', lap: r.file };
  const h = r.record.hold;
  if (!h.length) return null;
  const withReason = h.find((x) => typeof x.reason === 'string' && x.reason.trim());
  return { why: withReason ? withReason.reason.trim() : 'a hold with no reason (held all the same)', lap: r.file };
}

/** Is p held? -> null, or { why, lap: the LAP.json that holds it, where: 'here' | 'above' | 'below' }. See the header. */
// opts.cap (entries) and opts.deadline (a Date.now() value) limit the walk below; past either the answer is a hold (fail closed), unless
// opts.openOnLimit, which returns { unfinished: true, why } instead: the delete gate's own rule, which fails open on its own limits.
function holdOf(p, opts = {}) {
  const abs = path.resolve(p), cap = opts.cap || HOLD_WALK_CAP, deadline = opts.deadline || Infinity;
  let st; try { st = fs.lstatSync(abs); } catch (e) { if (e.code === 'ENOENT') return null; return { why: 'cannot be read for holds (' + (e.code || e.message) + ')', lap: null, where: 'here' }; }
  if (st.isDirectory()) { const h = holdIn(abs); if (h) return { ...h, where: 'here' }; }
  for (let d = path.dirname(abs); ; d = path.dirname(d)) {
    const h = holdIn(d); if (h) return { ...h, where: 'above' };
    if (path.dirname(d) === d) break;
  }
  if (!st.isDirectory()) return null;
  const stack = [abs]; let n = 0;
  while (stack.length) {
    const d = stack.pop();
    let es; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch (e) {
      if (e.code === 'ENOENT') continue;
      return { why: 'a folder inside could not be read for holds (' + (e.code || e.message) + '): ' + d, lap: null, where: 'below' };
    }
    for (const e of es) {
      if (++n > cap || (n % 256 === 0 && Date.now() > deadline)) {
        const why = n > cap ? 'too large to check for holds (over ' + cap + ' entries)' : 'out of time checking for holds';
        return opts.openOnLimit ? { unfinished: true, why, lap: null, where: 'below' } : { why, lap: null, where: 'below' };
      }
      if (e.isSymbolicLink() || !e.isDirectory()) continue;
      const c = path.join(d, e.name);
      const h = holdIn(c); if (h) return { ...h, where: 'below' };
      stack.push(c);
    }
  }
  return null;
}

function cli(argv) {
  const [cmd, ...a] = argv;
  const out = (x) => process.stdout.write(x + '\n');
  if (cmd === 'lap') { const r = lap(a[0], a[1]); out(r.dir); return 0; }
  if (cmd === 'run') {
    const exit = a[1] === 'null' ? null : Number(a[1]), seed = a[2] === undefined || a[2] === '-' ? null : (/^-?\d+(\.\d+)?$/.test(a[2]) ? Number(a[2]) : a[2]);
    recordRun(a[0], { command: a.slice(3).join(' '), seed, exit }); return 0;
  }
  if (cmd === 'keep') { keepPath(a[0], a[1]); return 0; }
  if (cmd === 'hold') { hold(a[0], a.slice(1).join(' ')); out('held: ' + path.resolve(a[0])); return 0; }
  if (cmd === 'held') { const h = holdOf(a[0]); if (!h) { out('not held'); return 3; } out('held (' + h.where + '): ' + h.why + (h.lap ? '  [' + h.lap + ']' : '')); return 0; }
  process.stderr.write('scratch: lap <pane> <lap> | run <dir> <exit> <seed|-> <command...> | keep <dir> <path> | hold <dir> <reason...> | held <path>\n');
  return 1;
}

module.exports = { scratchRoot, mkdtemp, keep, rm, withDir, tempEnv, DEFAULT_DRIVE_DIR, lap, readLap, recordRun, keepPath, hold, holdOf, LAP_FILE };

if (require.main === module) {
  try { process.exitCode = cli(process.argv.slice(2)); } catch (e) { process.stderr.write(String(e.message || e) + '\n'); process.exitCode = 1; }
}
