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
const crypto = require('crypto');   // L363 part A: the store's sha256 (a Node built-in)
const zlib = require('zlib');   // L363 part D: a seal's text results (a Node built-in)
const { pipeline } = require('stream/promises');
const { spawnSync } = require('child_process');   // part D: git, to refuse an unpushed or dirty checkout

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
  for (const d of live) { try { if (!keptByHold(d)) fs.rmSync(d, { recursive: true, force: true }); } catch { /* the janitor takes what is left */ } }
  live.clear();
}
/** A temp folder that was given a hold of its own since it was made stays, and that is said. A hold on a folder INSIDE it does not count here:
 *  a test's folder holds laps with holds as its own data. */
function keptByHold(dir) {
  const h = holdIn(dir);
  if (h) process.stderr.write('scratch: ' + dir + ' is held, so it stays (' + h.why + ')\n');
  return !!h;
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
  if (!keptByHold(dir)) fs.rmSync(dir, { recursive: true, force: true });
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
// ONLY THE EXACT NAME LAP.json IS A LAP FILE (L369, D715). On a case-insensitive disk (Windows) a file named lap.json, in any other case, answers
// to the name LAP.json: a tracked picture-data lap.json in the lighthouse made the delete gate refuse every worktree that checks it out
// (handback/p-harmonia-core-A_2026-12-14.md:65-69). readLap lists the folder whenever something answers to the name and counts the file only
// under its exact name; a lap.json in another case is no lap file (state none, and holds nothing), and no writer replaces it. The NAME decides,
// not a marker field inside: a damaged LAP.json has no readable marker and must still hold, and the writers only ever write the exact name.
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

/** The entry in dir that answers to LAP.json in another case (lap.json), or null; '' when dir has the exact name. Throws when dir cannot be listed. */
function otherCaseLap(dir) {
  const names = fs.readdirSync(dir);
  if (names.includes(LAP_FILE)) return '';
  return names.find((n) => n.toLowerCase() === LAP_FILE.toLowerCase()) || null;
}

/** { state: 'none' } when the folder has no LAP.json (a lap.json in another case is none, named as `other`); { state: 'ok', record };
 *  { state: 'invalid', why }. */
function readLap(dir) {
  const file = path.join(dir, LAP_FILE);
  let text, readErr = null;
  try { text = fs.readFileSync(file, 'utf8'); } catch (e) {
    if (e.code === 'ENOENT') return { state: 'none', file };
    readErr = e;
  }
  // L369: something answers to the name; only the exact name counts. A folder that cannot be listed fails closed, as an unreadable file does.
  let other; try { other = otherCaseLap(dir); } catch (e) { return { state: 'invalid', file, why: 'its folder cannot be listed (' + (e.code || e.message) + ')' }; }
  if (other !== '') return { state: 'none', file, other: other || null };
  if (readErr) return { state: 'invalid', file, why: 'cannot be read (' + (readErr.code || readErr.message) + ')' };
  let j; try { j = JSON.parse(text.replace(/^\uFEFF/, '')); } catch (_) { return { state: 'invalid', file, why: 'not JSON' }; }
  const bad = lapProblem(j);
  return bad ? { state: 'invalid', file, why: bad } : { state: 'ok', file, record: j };
}

function sleepMs(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }

// ── LOOK AGAIN AT THE MOMENT OF THE ACT ─────────────────────────────────────────────────────────────────────────────────────────────────
// A tool that removes or replaces decides on a list, and the list is old by the time it acts. These are the pieces every such act is built
// from. A thing is MOVED ASIDE first: a rename happens at once, nothing written by path lands in it after that, and Windows refuses it while a
// file inside is open. Then what was moved is looked at, and only then is it deleted, or put back where it was.
const BUSY = new Set(['EPERM', 'EBUSY', 'EACCES']);
/** A rename, tried again for a moment: a scanner can hold a file it has just seen for some milliseconds. */
function renameSoon(from, to, tries = 10) {
  for (let i = 1; ; i++) { try { return fs.renameSync(from, to); } catch (e) { if (!BUSY.has(e.code) || i >= tries) throw e; sleepMs(20); } }
}
const isLink = (p) => { try { return fs.lstatSync(p).isSymbolicLink(); } catch (e) { if (e.code === 'ENOENT') return false; throw e; } };
/** The first thing on the way from `root` (left out) down to p, p too, that is a link, or null. A delete by such a path happens where the link points. */
function throughLink(p, root) {
  const top = path.resolve(root), rel = path.relative(top, path.resolve(p));
  let at = top; for (const part of rel.split(path.sep)) { at = path.join(at, part); if (isLink(at)) return at; }
  return null;
}
/** A moved folder's old path goes on opening: a junction there to where it stands now, read through once. Throws, with no link left, if it does not read. */
function leaveLink(to, at) {
  fs.symlinkSync(to, at, 'junction');
  if (fs.readdirSync(at).length !== fs.readdirSync(to).length) { fs.rmdirSync(at); throw new Error('scratch: the link at ' + at + ' does not read'); }
}
const asideName = (p) => p + '.removing-' + process.pid + '-' + crypto.randomBytes(4).toString('hex');
/** Put a thing that was moved aside back at p, never over something made there since. -> null, or why it could not be. */
function putBack(aside, p) {
  if (present(p)) return 'a new one stands at ' + p;
  try { if (fs.lstatSync(aside).isDirectory()) renameSoon(aside, p); else { fs.linkSync(aside, p); fs.unlinkSync(aside); } return null; } catch (e) { return e.code || e.message; }
}
/** Remove p only if it is still what the caller decided on. look(aside) reads it where it stands now and answers null, or why it must stay;
 *  before(aside) is the caller's last step ahead of the deletion, and if it throws p is put back too.
 *  -> { removed: true }, or { removed: false, why, at: where the thing is (null: it was gone already) } */
function removeLooked(p, look, before = () => {}) {
  const aside = asideName(p);
  try { renameSoon(p, aside); } catch (e) {
    return e.code === 'ENOENT' ? { removed: false, why: 'gone already', at: null } : { removed: false, why: 'it, or something in it, is open in a program, or a shell is standing in it (' + e.code + ')', at: p };
  }
  const stay = (why) => { const no = putBack(aside, p); return { removed: false, why: no ? why + '; it is now at ' + aside + ', because it could not be put back (' + no + ')' : why, at: no ? aside : p }; };
  let why; try { why = look(aside); } catch (e) { why = 'it could not be read again (' + (e.code || e.message) + ')'; }
  if (why) return stay(why);
  try { before(aside); } catch (e) { const s = stay(''); if (s.at !== p) e.message += s.why; throw e; }
  try { fs.rmSync(aside, { recursive: true, force: true }); } catch (e) { throw new Error('only part of ' + p + ' was removed (' + (e.code || e.message) + '); the rest is at ' + aside); }
  return { removed: true };
}

/** Take away a lock that is the one `seen` (a bigint stat) describes. Two waiters can see the same old lock: the rename lets one of them have it,
 *  and one that moved a NEW lock by mistake puts it back. -> did this call clear it */
function dropLock(lock, seen) {
  const aside = asideName(lock);
  try { fs.renameSync(lock, aside); } catch (_) { return false; }   // the other waiter was first
  let same = false; try { const got = fs.statSync(aside, { bigint: true }); same = got.ino === seen.ino && got.mtimeNs === seen.mtimeNs; } catch (_) { /* not known to be the same */ }
  if (!same) { try { fs.linkSync(aside, lock); } catch (_) { /* someone took it meanwhile: whoever lost it learns that from mine() */ } }
  fs.rmSync(aside, { force: true });
  return same;
}
/** Run fn(mine) holding `lock`, a file made exclusively with this holder's own token in it. A lock older than staleMs is a crashed holder's and is
 *  taken over, so a holder that stalled that long may have lost it: mine() says, and is asked right before a write. Only its own lock is released. */
function withLock(lock, fn, { waitMs = LOCK_WAIT_MS, staleMs = LOCK_STALE_MS } = {}) {
  const token = process.pid + ' ' + crypto.randomBytes(8).toString('hex') + '\n', until = Date.now() + waitMs;
  const mine = () => { for (let i = 1; ; i++) { try { return fs.readFileSync(lock, 'utf8') === token; } catch (e) { if (e.code === 'ENOENT' || i >= 5) return false; sleepMs(10); } } };
  for (;;) {
    try { fs.writeFileSync(lock, token, { flag: 'wx' }); break; } catch (e) {
      if (e.code !== 'EEXIST' && e.code !== 'EPERM') throw e;
      let st = null; try { st = fs.statSync(lock, { bigint: true }); } catch (_) { /* gone: try again */ }
      if (st && Date.now() - Number(st.mtimeMs) > staleMs && dropLock(lock, st)) continue;
      if (Date.now() > until) throw new Error('scratch: ' + lock + ' is held by another writer (waited ' + waitMs + ' ms)');
      sleepMs(15 + Math.floor(Math.random() * 20));
    }
  }
  try { return fn(mine); } finally { if (mine()) fs.rmSync(lock, { force: true }); }
}

/** The text of a folder's LAP.json now; null when there is none. Compared, never parsed. */
function lapText(dir) { try { return fs.readFileSync(path.join(dir, LAP_FILE), 'utf8'); } catch (e) { return e.code === 'ENOENT' ? null : e.code; } }
/** Run fn(was, mine) under the lap's lock until it returns something: null means LAP.json changed under it (a seat may edit it by hand, and takes
 *  no lock), so what was read is read again. */
function withLapLock(dir, fn) {
  for (let i = 0; i < 20; i++) { const r = withLock(path.join(dir, LAP_FILE + '.lock'), (mine) => fn(lapText(dir), mine)); if (r !== null) return r; }
  throw new Error('scratch: ' + path.join(dir, LAP_FILE) + ' changed every time it was read, so nothing was written; try again when it is still');
}

/** Replace LAP.json whole: a temporary file beside it, renamed over it. Never over a lap.json in another case (L369): on Windows the rename
 *  would replace that file, someone else's data, so it refuses and writes nothing. null, with nothing written, when LAP.json is no longer `was`
 *  or the lock is no longer this writer's. */
function writeLapFile(dir, record, was, mine) {
  const other = otherCaseLap(dir);
  if (other) throw new Error('scratch: ' + dir + ' holds a file named ' + other + ', which is not a ' + LAP_FILE + ' (only the exact name is); writing ' + LAP_FILE + ' would replace it, so nothing was written');
  const file = path.join(dir, LAP_FILE), tmp = file + '.' + process.pid + '.' + Math.random().toString(36).slice(2, 8) + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(record, null, 1) + '\n', { flag: 'wx' });
  try { if (lapText(dir) === was && mine()) { renameSoon(tmp, file); return file; } } catch (e) { fs.rmSync(tmp, { force: true }); throw e; }
  fs.rmSync(tmp, { force: true });
  return null;
}

/** Read-modify-write a lap's record under the lock. `orNew` makes a record when the folder has none (hold on an existing folder). */
function editLap(dir, change, orNew) {
  if (!dir || typeof dir !== 'string') throw new Error('scratch: a lap folder path is required');
  if (!fs.statSync(dir).isDirectory()) throw new Error('scratch: ' + dir + ' is not a folder');
  return withLapLock(dir, (was, mine) => {
    const r = readLap(dir);
    if (r.state === 'invalid') throw new Error('scratch: ' + r.file + ' is not valid (' + r.why + '); fix it by hand, nothing was written');
    if (r.state === 'none' && !orNew) throw new Error('scratch: ' + dir + ' has no ' + LAP_FILE + ' (make it with lap(pane, lapId))');
    const rec = r.state === 'ok' ? r.record : orNew();
    for (const k of ['runs', 'keep']) if (!Array.isArray(rec[k])) rec[k] = [];
    change(rec);
    return writeLapFile(dir, rec, was, mine) && rec;
  });
}

/** Make <root>/<pane>-<lap> and its LAP.json; again on the same lap, keep what is recorded. -> { dir, file, record } */
function lap(pane, lapId, opts = {}) {
  if (typeof pane !== 'string' || !PANE_ID.test(pane)) throw new Error('scratch: the pane must be letters or digits (1-16), got ' + JSON.stringify(pane));
  if (typeof lapId !== 'string' || !LAP_ID.test(lapId) || lapId.includes('..')) throw new Error('scratch: the lap id must be a plain name (letters, digits, . _ -), got ' + JSON.stringify(lapId));
  const root = opts.root || scratchRoot();
  const dir = path.join(root, (pane + '-' + lapId).toLowerCase());
  fs.mkdirSync(dir, { recursive: true });
  const record = withLapLock(dir, (was, mine) => {
    const r = readLap(dir);
    if (r.state === 'invalid') throw new Error('scratch: ' + r.file + ' is not valid (' + r.why + '); it is left as it is');
    if (r.state === 'ok') return r.record;
    const rec = { schema: 1, pane, lap: lapId, created: iso(opts.now), state: 'open', runs: [], keep: [], hold: [] };
    return writeLapFile(dir, rec, was, mine) && rec;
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

// ── L363 PART A: ONE STORE FOR BIG INPUTS (plan_sealed_scratch_2026-12-13.md §3 A) ─────────────────────────────────────────────────────
// <scratch root>\.store\<2 hex>\<sha256> holds one read-only copy of each distinct file. place(src, dest) hashes the file, stores it if new, and
// HARD-LINKS it to dest: a program sees an ordinary file, and a run cannot change the store through it (it is read-only; a write is refused).
// A run that must change a file asks for { writable: true }: a private copy, never in the store, listed under the lap's `own`. Linked files are
// listed under `placed`. Both lists hold { path (relative to the lap folder), sha256, bytes }; part D seals a `placed` file as one line.
// snapshot(src, dest) places every file of a folder and writes SNAPSHOT.json (path, bytes, sha256 per file), so a second snapshot of a folder
// costs only the files that changed. It refuses a folder holding a link (it would reach outside the folder), before writing anything.
// Every placed path gets one row in <store>\place.jsonl. Nothing is ever overwritten, and nothing is placed in a held folder. Hard links need the
// store and the lap on one volume (the librarian's §8 default); across volumes place refuses rather than copying.
//   node consonance/tools/scratch.js place <src> <dest> [--writable] [--apply]   DRY unless --apply: says what it would do
//   node consonance/tools/scratch.js snapshot <src dir> <dest dir> [--apply]      DRY unless --apply: counts, bytes, new blobs
const STORE_DIR = '.store', PLACE_LEDGER = 'place.jsonl', HASH_CHUNK = 1 << 20;

/** Does anything (a file, a folder, a dangling link) sit at p? */
function present(p) { try { fs.lstatSync(p); return true; } catch (e) { if (e.code === 'ENOENT') return false; throw e; } }

/** sha256 and size of a file, read in 1 MiB chunks so a multi-GB input never sits in memory. */
function hashFile(p) {
  const h = crypto.createHash('sha256'), buf = Buffer.allocUnsafe(HASH_CHUNK), fd = fs.openSync(p, 'r');
  let bytes = 0;
  try { for (;;) { const n = fs.readSync(fd, buf, 0, HASH_CHUNK, null); if (!n) break; h.update(buf.subarray(0, n)); bytes += n; } } finally { fs.closeSync(fd); }
  return { sha256: h.digest('hex'), bytes };
}

const storeOf = (root) => path.join(root || scratchRoot(), STORE_DIR);
const blobPath = (store, sha) => path.join(store, sha.slice(0, 2), sha);

/** The hold on dir or on a folder above it, or null. (A hold BELOW dir does not stop a new file beside it.) */
function heldAtOrAbove(dir) {
  for (let d = path.resolve(dir); ; d = path.dirname(d)) {
    const h = holdIn(d); if (h) return h;
    if (path.dirname(d) === d) return null;
  }
}

/** The nearest folder at or above dir whose LAP.json reads, or null. */
function lapAbove(dir) {
  for (let d = path.resolve(dir); ; d = path.dirname(d)) {
    if (readLap(d).state === 'ok') return d;
    if (path.dirname(d) === d) return null;
  }
}

const WOULD = { stored: 'would store', linked: 'would link', copied: 'would copy' };

/** Place src at dest: stored and linked read-only, or { writable } a private copy; { dry } says what it would do and writes nothing.
 *  -> { how, sha256, bytes, blob, dest, lap, dry } */
function place(src, dest, opts = {}) {
  if (!src || !dest) throw new Error('scratch: place takes a source file and a destination path');
  const s = path.resolve(String(src)), d = path.resolve(String(dest));
  let st; try { st = fs.lstatSync(s); } catch (e) { throw new Error('scratch: ' + s + ' is not a file (' + (e.code || e.message) + ')'); }
  if (!st.isFile()) throw new Error('scratch: ' + s + ' is not a file (a folder or a link is not placed)');
  if (present(d)) throw new Error('scratch: ' + d + ' exists; place never overwrites');
  const held = heldAtOrAbove(path.dirname(d));
  if (held) throw new Error('scratch: ' + d + ' is in a held folder (' + held.why + (held.lap ? ' [' + held.lap + ']' : '') + '); nothing is placed in a held folder');
  const store = storeOf(opts.root), { sha256, bytes } = hashFile(s), blob = blobPath(store, sha256);
  const checkBlob = () => { const bs = fs.statSync(blob); if (!bs.isFile() || bs.size !== bytes) throw new Error('scratch: the store\'s ' + blob + ' is ' + bs.size + ' bytes, not ' + bytes + ': the store is damaged, and nothing was placed'); };
  const stored = present(blob);
  if (stored && !opts.writable) checkBlob();
  let how = opts.writable ? 'copied' : stored ? 'linked' : 'stored';
  const lapDir = lapAbove(path.dirname(d));
  if (opts.dry) return { dry: true, how: WOULD[how], sha256, bytes, blob: opts.writable ? null : blob, dest: d, lap: lapDir };
  fs.mkdirSync(path.dirname(d), { recursive: true });
  if (opts.writable) {
    fs.copyFileSync(s, d, fs.constants.COPYFILE_EXCL);
    if (hashFile(d).sha256 !== sha256) {
      if (hashFile(s).sha256 === sha256) throw new Error('scratch: ' + d + ' was changed by another program right after it was copied; it is left as it is, and is not recorded in the lap');
      fs.rmSync(d, { force: true }); throw new Error('scratch: ' + s + ' changed while it was copied; nothing was placed');
    }
    fs.chmodSync(d, 0o644);   // a copy of a read-only source would otherwise stay read-only
  } else {
    if (!stored) {
      fs.mkdirSync(path.dirname(blob), { recursive: true });
      const tmp = blob + '.tmp-' + process.pid + '-' + crypto.randomBytes(4).toString('hex');
      try {
        fs.copyFileSync(s, tmp, fs.constants.COPYFILE_EXCL);
        if (hashFile(tmp).sha256 !== sha256) throw new Error('scratch: ' + s + ' changed while it was stored; nothing was placed');
        try { fs.linkSync(tmp, blob); } catch (e) { if (e.code !== 'EEXIST') throw e; how = 'linked'; checkBlob(); }   // another run stored it first
      } finally { try { fs.unlinkSync(tmp); } catch (_) { /* already gone */ } }
      fs.chmodSync(blob, 0o444);
    }
    try { fs.linkSync(blob, d); } catch (e) {
      if (e.code === 'EXDEV') throw new Error('scratch: ' + d + ' is on another volume than the store (' + store + '): a hard link cannot cross volumes, and nothing was placed');
      throw e;
    }
  }
  if (lapDir && opts.record !== false) {
    const key = opts.writable ? 'own' : 'placed', rel = path.relative(lapDir, d).split(path.sep).join('/');
    editLap(lapDir, (rec) => { if (!Array.isArray(rec[key])) rec[key] = []; rec[key].push({ path: rel, sha256, bytes }); });
  }
  fs.mkdirSync(store, { recursive: true });
  fs.appendFileSync(path.join(store, PLACE_LEDGER), JSON.stringify({ t: iso(opts.now), src: s, dest: d, sha256, bytes, how, lap: lapDir }) + '\n');
  return { how, sha256, bytes, blob: opts.writable ? null : blob, dest: d, lap: lapDir };
}

/** Place every file of srcDir under destDir (a new or empty folder) and write SNAPSHOT.json. { dry } writes nothing.
 *  -> { dir, count, bytes, newBlobs, newBytes, dry } */
function snapshot(srcDir, destDir, opts = {}) {
  const s = path.resolve(String(srcDir || '')), d = path.resolve(String(destDir || ''));
  if (!srcDir || !destDir) throw new Error('scratch: snapshot takes a source folder and a destination folder');
  if (!fs.statSync(s).isDirectory()) throw new Error('scratch: ' + s + ' is not a folder');
  if (present(path.join(s, SNAPSHOT_FILE))) throw new Error('scratch: ' + s + ' has a ' + SNAPSHOT_FILE + ' of its own, which the list written here would replace; nothing was written');
  if (present(d) && (!fs.statSync(d).isDirectory() || fs.readdirSync(d).length)) throw new Error('scratch: ' + d + ' is not empty; a snapshot goes into a new folder');
  const held = heldAtOrAbove(d);
  if (held) throw new Error('scratch: ' + d + ' is in a held folder (' + held.why + '); nothing is placed in a held folder');
  const files = [], dirs = [], stack = [''];
  while (stack.length) {   // the whole walk first, so a link refuses before anything is written
    const rel = stack.pop();
    for (const e of fs.readdirSync(path.join(s, rel), { withFileTypes: true })) {
      const r = rel ? rel + '/' + e.name : e.name;
      if (e.isSymbolicLink()) throw new Error('scratch: ' + path.join(s, r) + ' is a link; a snapshot does not follow a link out of the folder, and nothing was written');
      if (e.isDirectory()) { dirs.push(r); stack.push(r); }
      else if (e.isFile()) files.push(r);
      else throw new Error('scratch: ' + path.join(s, r) + ' is neither a file nor a folder; nothing was written');
    }
  }
  files.sort();
  if (!opts.dry) fs.mkdirSync(d, { recursive: true });
  const list = [], seen = new Set(); let bytes = 0, newBlobs = 0, newBytes = 0;
  for (const r of files) {
    const res = place(path.join(s, ...r.split('/')), path.join(d, ...r.split('/')), { root: opts.root, dry: opts.dry, record: false, now: opts.now });
    list.push({ path: r, bytes: res.bytes, sha256: res.sha256, mtimeMs: Math.trunc(fs.statSync(path.join(s, ...r.split('/'))).mtimeMs) }); bytes += res.bytes;   // mtimeMs: part D's SAME check
    if ((res.how === 'stored' || res.how === 'would store') && !seen.has(res.sha256)) { newBlobs++; newBytes += res.bytes; }
    seen.add(res.sha256);
  }
  if (!opts.dry) fs.writeFileSync(path.join(d, 'SNAPSHOT.json'), JSON.stringify({ schema: 1, source: s, taken: iso(opts.now), count: list.length, bytes, files: list, dirs: dirs.sort() }, null, 1) + '\n', { flag: 'wx' });
  return { dir: d, count: list.length, bytes, newBlobs, newBytes, dry: !!opts.dry };
}

// ── L363 PART D: SEALING A LAP, AND UNSEALING IT (plan_sealed_scratch_2026-12-13.md §3 D, §5) ──────────────────────────────────────────
// seal(<lap folder>) is run by the seat that ran the lap, as part of handing back. It writes <seal root>\<lap folder name>\ and then removes the
// working folder. The seal root is <archive_dir>\laps (archive_dir in ~/.consonance.json, or CONSONANCE_ARCHIVE; the plan and the chair 02:58Z),
// or --seal-root; with neither set, seal refuses rather than guess a place.
//   kept whole   LAP.json; a file under `keep`; a file the hand-back CITES (its path appears in the hand-back text, the librarian's §8 default);
//                and any file no rule below claims (nothing unclassified is lost)
//   gz           text results (.txt .log .out .json .jsonl .csv .tsv .tap), compressed with Node's zlib
//   store        a file placed from the store (the lap's `placed`, or a SNAPSHOT.json beside it) that is still the store's own file: one line
//   dropped      node_modules and cargo targets, with the command that rebuilds them (and the checkout's commit when inside one)
//   checkout     a git checkout: remote, branch and commit. REFUSED with uncommitted files, a stash, unpushed commits or no remote. Its ignored
//                files that are not build output are kept whole (an ignored folder may be data nobody can rebuild).
// It REFUSES, writing nothing and removing nothing: a folder outside the scratch root, one with no readable LAP.json, a held one (holdOf: on it,
// above it or inside it), one inside a git checkout, one holding a link (a seal does not follow a link, and a removal can reach its target),
// and while <data>\heavy-run.hold exists (it stands aside). It copies, VERIFIES by count, bytes and sha256 (a .gz by its unpacked bytes), and
// only then writes one ledger row per removed path to <seal root>\seal.jsonl and removes the working folder. The folder is LOOKED AT AGAIN first:
// a file added, removed or written since the seal began, a hold, or a file still open in a program leaves the whole folder and no seal.
// unseal(<seal>, <dest>) rebuilds the folder from the seal and the store, read-only links for store files, and lists what it does not rebuild
// (dropped build output, checkouts) with the commands. It refuses when a store file's blob is gone, before writing anything.
// WHOLE (D841), the janitor's call: seal(dir, { whole: true, adopt: { pane, lap } }) seals a finished folder nobody will sort by hand. EVERY file is
// kept as it is, node_modules and build output too, and the empty folders, so after the move no file is on neither drive. adopt takes a folder with no
// LAP.json (the pane and lap go into SEAL.json; nothing is written into the folder). A folder with a checkout git still knows (gitKnown) is refused.
// A second folder of the same name goes beside the first, as <name>~2. The hold file is asked again before every file.
// A KILLED SEAL loses nothing: the lap is whole until its seal has verified, and settle() finishes or undoes what the kill left on the next run.
//   node consonance/tools/scratch.js seal <lap folder> [--handback <file>] [--seal-root <dir>] [--apply]    DRY unless --apply
//   node consonance/tools/scratch.js unseal <seal folder> <dest folder> [--apply]                           DRY unless --apply
function archiveLaps(opts) {
  if (opts.sealRoot) return path.resolve(opts.sealRoot);
  let a = process.env.CONSONANCE_ARCHIVE && process.env.CONSONANCE_ARCHIVE.trim();
  if (!a) { try { const v = (JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^\uFEFF/, '')) || {}).archive_dir; a = typeof v === 'string' ? v.trim() : ''; } catch (_) { a = ''; } }
  if (!a) throw new Error('scratch: no archive_dir is set (~/.consonance.json or CONSONANCE_ARCHIVE) and no --seal-root was given; nothing was sealed');
  return path.join(path.resolve(a), 'laps');
}

const SEAL_FILE = 'SEAL.json', SEAL_LEDGER = 'seal.jsonl', HEAVY_HOLD = 'heavy-run.hold';
const GZ_EXT = new Set(['.txt', '.log', '.out', '.json', '.jsonl', '.csv', '.tsv', '.tap']);
const CARGO_TAG = 'Signature: 8a477f597d28d172789f06886806bc55';   // the first line of cargo's CACHEDIR.TAG (janitor.js's own test)
const isCargoTarget = (dir) => { try { return fs.readFileSync(path.join(dir, 'CACHEDIR.TAG'), 'utf8').startsWith(CARGO_TAG); } catch (_) { return false; } };
const toPosix = (p) => p.split(path.sep).join('/');
const within = (root, p) => { const r = path.relative(path.resolve(root), path.resolve(p)); return !!r && !r.startsWith('..') && !path.isAbsolute(r); };

/** The data dir heavy-run uses: opts.dataDir, else CONSONANCE_DATA, else data_dir in ~/.consonance.json; null when none is set. */
function dataDirOf(opts) {
  if (opts.dataDir !== undefined) return opts.dataDir;
  if (process.env.CONSONANCE_DATA && process.env.CONSONANCE_DATA.trim()) return process.env.CONSONANCE_DATA.trim();
  try { const d = (JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^﻿/, '')) || {}).data_dir; return typeof d === 'string' && d.trim() ? d.trim() : null; } catch (_) { return null; }
}

/** Every link (symlink or junction) under dir, without following any. */
function linksUnder(dir) {
  const out = [], stack = [dir];
  while (stack.length) {
    const d = stack.pop();
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isSymbolicLink()) out.push(p); else if (e.isDirectory()) stack.push(p);
    }
  }
  return out;
}

/** git facts of a checkout, or a refusal: uncommitted files, a stash, unpushed commits, no remote. */
function checkoutFacts(abs, rel) {
  const g = (...a) => {
    const r = spawnSync('git', ['-C', abs, ...a], { encoding: 'utf8', windowsHide: true });
    if (r.error) throw new Error('scratch: git could not run (' + r.error.message + '); the checkout ' + rel + ' cannot be checked, nothing was sealed');
    if (r.status !== 0) throw new Error('scratch: git ' + a[0] + ' failed in the checkout ' + rel + ' (' + String(r.stderr).trim() + '); nothing was sealed');
    return r.stdout;
  };
  const dirty = g('--no-optional-locks', 'status', '--porcelain')   // a plain status rewrites the index, which the second look would read as a change
    .split(/\r?\n/).filter(Boolean).length;
  if (dirty) throw new Error('scratch: the checkout ' + rel + ' has ' + dirty + ' uncommitted file(s); commit and push them first, nothing was sealed');
  if (g('stash', 'list').trim()) throw new Error('scratch: the checkout ' + rel + ' has a stash; nothing was sealed');
  const unpushed = Number(g('rev-list', '--count', 'HEAD', '--branches', '--not', '--remotes').trim());
  if (unpushed) throw new Error('scratch: the checkout ' + rel + ' has ' + unpushed + ' unpushed commit(s); push them first, nothing was sealed');
  const remoteName = g('remote').split(/\r?\n/).filter(Boolean)[0];
  if (!remoteName) throw new Error('scratch: the checkout ' + rel + ' has no remote, so it could not be rebuilt; nothing was sealed');
  return {
    path: rel, remote: g('remote', 'get-url', remoteName).trim(), branch: g('rev-parse', '--abbrev-ref', 'HEAD').trim(), commit: g('rev-parse', 'HEAD').trim(),
    ignored: g('ls-files', '--others', '--ignored', '--exclude-standard', '--directory', '-z').split('\0').filter(Boolean).map((x) => x.replace(/\/$/, '')),
  };
}

/** The first thing under dir (dir itself too) that git still works with, or null: a .git folder, or a worktree's .git file whose folder is there or
 *  cannot be made out. A worktree git has forgotten is only files. */
function gitKnown(dir) {
  const stack = [dir];
  while (stack.length) {
    const d = stack.pop();
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.name.toLowerCase() === '.git') {
        const to = e.isFile() ? (fs.readFileSync(p, 'utf8').match(/^gitdir: (.+?)\s*$/m) || [])[1] : null;
        if (!to || present(path.resolve(d, to))) return d;
      } else if (e.isDirectory()) stack.push(p);
    }
  }
  return null;
}

/** A whole seal's plan: every file kept, every folder named. each() is called before every file and may throw. */
function wholePlan(dir, each) {
  const known = gitKnown(dir);
  if (known) throw new Error('scratch: ' + known + ' is a checkout git still knows; a whole seal does not move one, nothing was sealed');
  const files = [], dirs = [], stack = [''];
  while (stack.length) {
    const rel = stack.pop();
    for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
      const r = rel ? rel + '/' + e.name : e.name, p = path.join(dir, r);
      if (e.isDirectory()) { dirs.push(r); stack.push(r); continue; }
      if (!e.isFile()) throw new Error('scratch: ' + p + ' is neither a file nor a folder; nothing was sealed');
      if (r === SEAL_FILE) throw new Error('scratch: ' + p + ' would be replaced by the seal\'s own list; nothing was sealed');
      each(); files.push({ path: r, how: 'kept', ...hashFile(p) });
    }
  }
  return { files, dirs, dropped: [], checkouts: [] };
}

/** Every file under a lap with its size and time, for the second look. What a seal drops (node_modules, a cargo target) is left out, unless `whole`. */
function stateOf(dir, whole) {
  const out = new Map(), stack = [''];
  while (stack.length) {
    const rel = stack.pop();
    for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
      const r = rel ? rel + '/' + e.name : e.name, p = path.join(dir, r);
      if (e.isDirectory()) { if (whole || (e.name !== 'node_modules' && !isCargoTarget(p))) stack.push(r); continue; }
      const st = fs.lstatSync(p); out.set(r, st.isFile() ? st.size + ' ' + st.mtimeMs : 'not a file');
    }
  }
  return out;
}

/** What each path of the lap becomes. -> { files: [{ path, how, bytes, sha256 }], dropped: [...], checkouts: [...] } */
function sealPlan(dir, record, handbackText, store) {
  const text = handbackText.toLowerCase(), base = path.basename(dir).toLowerCase();
  const cited = (rel) => { const r = rel.toLowerCase(), b = r.replace(/\//g, '\\'), abs = path.join(dir, rel).toLowerCase(); return [r, b, abs, abs.replace(/\\/g, '/'), base + '/' + r, base + '\\' + b].some((v) => text.includes(v)); };
  const keep = (record.keep || []).map((k) => String(k).replace(/\\/g, '/'));
  const kept = (rel) => keep.some((k) => rel === k || rel.startsWith(k + '/'));
  const fromStore = new Map((record.placed || []).map((x) => [x.path, x.sha256]));
  const files = [], dropped = [], checkouts = [];
  const fileRow = (abs, rel) => {
    const st = fs.statSync(abs, { bigint: true }), bytes = Number(st.size), sha = fromStore.get(rel);
    if (rel !== LAP_FILE && !kept(rel) && !cited(rel) && sha) {
      const blob = blobPath(store, sha);
      try { if (fs.statSync(blob, { bigint: true }).ino === st.ino) return files.push({ path: rel, how: 'store', bytes, sha256: sha }); } catch (_) { /* no blob: sealed as a file */ }
    }
    const how = rel === LAP_FILE || kept(rel) || cited(rel) || !GZ_EXT.has(path.extname(rel).toLowerCase()) ? 'kept' : 'gz';
    files.push({ path: rel, how, bytes, sha256: hashFile(abs).sha256 });
  };
  const walk = (absDir, relDir, commit) => {
    const snap = path.join(absDir, 'SNAPSHOT.json');
    if (fs.existsSync(snap)) { try { for (const f of JSON.parse(fs.readFileSync(snap, 'utf8')).files || []) fromStore.set((relDir ? relDir + '/' : '') + f.path, f.sha256); } catch (_) { /* not a snapshot list: its files seal as files */ } }
    for (const e of fs.readdirSync(absDir, { withFileTypes: true })) {
      const abs = path.join(absDir, e.name), rel = relDir ? relDir + '/' + e.name : e.name;
      if (!e.isDirectory()) { fileRow(abs, rel); continue; }
      if (e.name === 'node_modules') { dropped.push({ path: rel, kind: 'node_modules', rebuild: 'npm ci', commit }); continue; }
      if (isCargoTarget(abs)) { dropped.push({ path: rel, kind: 'cargo target', rebuild: 'cargo build', commit }); continue; }
      if (present(path.join(abs, '.git'))) {
        const c = checkoutFacts(abs, rel);
        checkouts.push({ path: c.path, remote: c.remote, branch: c.branch, commit: c.commit });
        for (const ig of c.ignored) {
          const a = path.join(abs, ...ig.split('/')), r = rel + '/' + ig;
          if (!fs.statSync(a).isDirectory()) { fileRow(a, r); continue; }
          if (path.basename(a) === 'node_modules') dropped.push({ path: r, kind: 'node_modules', rebuild: 'npm ci', commit: c.commit });
          else if (isCargoTarget(a)) dropped.push({ path: r, kind: 'cargo target', rebuild: 'cargo build', commit: c.commit });
          else walk(a, r, c.commit);
        }
        continue;
      }
      walk(abs, rel, commit);
    }
  };
  walk(dir, '', null);
  const byPath = (a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
  return { files: files.sort(byPath), dropped: dropped.sort(byPath), checkouts: checkouts.sort(byPath) };
}

async function gunzipHash(file) {
  const h = crypto.createHash('sha256'); let bytes = 0;
  await pipeline(fs.createReadStream(file), zlib.createGunzip(), async function* (src) { for await (const c of src) { h.update(c); bytes += c.length; } });
  return { sha256: h.digest('hex'), bytes };
}

/** Throws unless every file of the record is in `dir` (kept, .gz) or the store, by count, bytes and sha256. */
async function verifySealed(dir, files, store, each = () => {}) {
  const fail = (why) => { throw new Error('scratch: the seal did not verify (' + why + '); the working folder is left whole'); };
  const inSeal = files.filter((f) => f.how !== 'store'), present_ = [];
  const st = [dir]; while (st.length) { const d = st.pop(); for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) st.push(p); else present_.push(p); } }
  if (present_.length !== inSeal.length + 1) fail(present_.length - 1 + ' file(s) in the seal, ' + inSeal.length + ' expected');
  for (const f of files) {
    each();
    if (f.how === 'store') { const b = blobPath(store, f.sha256); let s; try { s = fs.statSync(b); } catch (_) { fail(f.path + ': its store blob is gone'); } if (s.size !== f.bytes) fail(f.path + ': its store blob is ' + s.size + ' bytes, not ' + f.bytes); continue; }
    const p = path.join(dir, ...f.path.split('/')) + (f.how === 'gz' ? '.gz' : '');
    const got = f.how === 'gz' ? await gunzipHash(p) : hashFile(p);
    if (got.bytes !== f.bytes || got.sha256 !== f.sha256) fail(f.path + ': ' + got.bytes + ' bytes, sha256 ' + got.sha256.slice(0, 12) + '; expected ' + f.bytes + ', ' + f.sha256.slice(0, 12));
  }
}

/** Is process pid running? One that may not be asked after is taken as running. */
const running = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code !== 'ESRCH'; } };

/** Seal a lap folder. { dry } plans and writes nothing. -> { dir (the seal), counts: { kept, gz, store }, files, dropped, checkouts, dry } */
async function seal(lapDir, opts = {}) {
  const root = path.resolve(opts.root || scratchRoot()), name = String(lapDir || '');
  const dir = /[\\/]/.test(name) || path.isAbsolute(name) ? path.resolve(name) : path.join(root, name);   // a <pane>-<lap> name, or a path
  if (!lapDir || !within(root, dir)) throw new Error('scratch: ' + dir + ' is not inside the scratch root (' + root + '); seal works only there');
  if (!present(dir) || !fs.statSync(dir).isDirectory()) throw new Error('scratch: ' + dir + ' is not a folder');
  const read = readLap(dir), lapRec = read.state === 'none' && opts.adopt ? { state: 'ok', record: { created: null, ...opts.adopt } } : read;
  if (lapRec.state !== 'ok') throw new Error('scratch: ' + dir + ' has no readable LAP.json (' + (lapRec.why || 'none') + '); only a lap is sealed');
  const data = dataDirOf(opts);
  const clear = () => { if (data && present(path.join(data, HEAVY_HOLD))) throw new Error('scratch: ' + HEAVY_HOLD + ' exists in ' + data + '; seal stands aside until it is gone'); };
  clear();
  const h = holdOf(dir);
  if (h) throw new Error('scratch: ' + dir + ' is held (' + h.where + ': ' + h.why + '); a held lap is not sealed');
  for (let d = path.dirname(dir); ; d = path.dirname(d)) {
    if (present(path.join(d, '.git'))) throw new Error('scratch: ' + dir + ' is inside a git checkout (' + d + '); seal never removes inside one');
    if (path.dirname(d) === d) break;
  }
  const links = linksUnder(dir);
  if (links.length) throw new Error('scratch: ' + dir + ' holds ' + links.length + ' link(s) (first: ' + links[0] + '); a seal does not follow a link, nothing was sealed');
  const hbText = opts.handback ? fs.readFileSync(opts.handback, 'utf8') : '';
  const gone = citedMissing(dir, hbText);
  if (gone.length) throw new Error('scratch: the hand-back cites ' + gone.length + ' path(s) in this lap that do not exist (first: ' + gone[0] + '); a seal could not reproduce them, nothing was sealed');
  const was = stateOf(dir, opts.whole);   // before the plan, so a change at any point after this line is seen
  const store = storeOf(root), plan = opts.whole ? wholePlan(dir, clear) : sealPlan(dir, lapRec.record, hbText, store);
  const counts = { kept: 0, gz: 0, store: 0 }; for (const f of plan.files) counts[f.how]++;
  const sealRoot = archiveLaps(opts);
  let dest = path.join(sealRoot, path.basename(dir));
  if (opts.whole) for (let n = 2; present(dest); n++) dest = path.join(sealRoot, path.basename(dir) + '~' + n);
  const result = { dir: dest, counts, files: plan.files, dropped: plan.dropped, checkouts: plan.checkouts, dry: !!opts.dry };
  if (opts.dry) return result;
  if (present(dest)) throw new Error('scratch: ' + dest + ' exists; a seal is never overwritten');
  const part = dest + '.partial-' + process.pid;
  if (opts.whole) dropPartials(sealRoot, path.basename(dir));
  try {
    for (const d of plan.dirs || []) fs.mkdirSync(path.join(part, ...d.split('/')), { recursive: true });
    for (const f of plan.files) {
      clear();
      if (f.how === 'store') continue;
      const src = path.join(dir, ...f.path.split('/')), to = path.join(part, ...f.path.split('/'));
      fs.mkdirSync(path.dirname(to), { recursive: true });
      if (f.how === 'kept') fs.copyFileSync(src, to, fs.constants.COPYFILE_EXCL);
      else await pipeline(fs.createReadStream(src), zlib.createGzip(), fs.createWriteStream(to + '.gz', { flags: 'wx' }));
    }
    fs.mkdirSync(part, { recursive: true });
    const r = lapRec.record;
    fs.writeFileSync(path.join(part, SEAL_FILE), JSON.stringify({ schema: 1, pane: r.pane, lap: r.lap, created: r.created, sealed: iso(opts.now), source: dir,
      handback: opts.handback ? path.resolve(opts.handback) : null, counts, files: plan.files, dropped: plan.dropped, checkouts: plan.checkouts, ...(opts.whole ? { whole: true, dirs: plan.dirs } : {}), ...(opts.leaveLink ? { link: true } : {}) }, null, 1) + '\n');
    if (opts.afterCopy) opts.afterCopy(part);   // the one fault hook (tests): after the copies, before the check
    await verifySealed(part, plan.files, store, clear);
  } catch (e) { fs.rmSync(part, { recursive: true, force: true }); throw e; }
  const rows = [...plan.files.map((f) => ({ path: f.path, how: f.how, bytes: f.bytes, sha256: f.sha256 })), ...plan.dropped.map((d) => ({ path: d.path, how: 'dropped', kind: d.kind })),
    ...plan.checkouts.map((c) => ({ path: c.path, how: 'checkout', commit: c.commit }))];
  const changed = (at) => {
    if (isLink(at)) return 'it is a link now: somebody else moved it';
    if (data && present(path.join(data, HEAVY_HOLD))) return HEAVY_HOLD + ' exists in ' + data;
    const held = holdOf(at); if (held) return 'it is held (' + held.where + ': ' + held.why + ')';
    const now = stateOf(at, opts.whole), diff = [...new Set([...was.keys(), ...now.keys()])].filter((k) => was.get(k) !== now.get(k)).sort();
    return diff.length ? diff.length + ' file(s) changed while it was being sealed (' + diff.slice(0, 5).join(', ') + (diff.length > 5 ? ', ...' : '') + ')' : null;
  };
  const r = removeLooked(dir, changed, () => {
    fs.renameSync(part, dest);
    try {
      if (opts.leaveLink) leaveLink(dest, dir);
      fs.appendFileSync(path.join(sealRoot, SEAL_LEDGER), rows.map((x) => JSON.stringify({ t: iso(opts.now), lap: dir, seal: dest, ...x })).join('\n') + '\n');
    } catch (e) {   // the folder is put back where it stood, so the link must be gone first and the copy is no seal
      if (isLink(dir)) fs.rmdirSync(dir);
      fs.rmSync(dest, { recursive: true, force: true }); throw e;
    }
  });
  if (!r.removed) {
    fs.rmSync(part, { recursive: true, force: true });
    throw new Error('scratch: ' + dir + ' was not sealed and nothing in it was removed: ' + r.why + '. Seal it again when that is over: node consonance/tools/scratch.js seal "' + dir + '" --apply');
  }
  return result;
}

/** The half copies a killed seal of `name` left beside its seals; one whose process still runs is that process's. */
function dropPartials(sealRoot, name) {
  let ns; try { ns = fs.readdirSync(sealRoot); } catch (e) { if (e.code === 'ENOENT') return; throw e; }
  for (const n of ns) {
    const m = n.match(/^(.+?)(?:~\d+)?\.partial-(\d+)$/);
    if (m && m[1] === name && (Number(m[2]) === process.pid || !running(Number(m[2])))) fs.rmSync(path.join(sealRoot, n), { recursive: true, force: true });
  }
}

/** What a seal that was killed at its last step left in `dir`: a folder moved aside. With no seal of it, it is put back where it stood. With one,
 *  what is left of it is removed, but only when every file in it is in the seal, there and here by sha256; anything else stays and is said.
 *  mine(name) says which folders to look at. { dry } only looks. -> [{ path, at, did: 'put back' | 'removed' | 'left', why }] */
function settle(dir, sealRoots, mine, opts = {}) {
  const out = [];
  let ns; try { ns = fs.readdirSync(dir); } catch (e) { if (e.code === 'ENOENT') return out; throw e; }
  for (const n of ns) {
    const m = n.match(/^(.+)\.removing-(\d+)-[0-9a-f]{8}$/);
    if (!m || !mine(m[1]) || (Number(m[2]) !== process.pid && running(Number(m[2])))) continue;
    const at = path.join(dir, n), p = path.join(dir, m[1]), say = (did, why = null) => out.push({ path: p, at, did, why });
    try {
      const seals = sealRoots.flatMap((r) => { let xs = []; try { xs = fs.readdirSync(r); } catch (e) { if (e.code !== 'ENOENT') throw e; } return xs.filter((x) => x.replace(/~\d+$/, '') === m[1] && present(path.join(r, x, SEAL_FILE))).map((x) => path.join(r, x)); })
        .map((s) => ({ s, rec: JSON.parse(fs.readFileSync(path.join(s, SEAL_FILE), 'utf8')) })).filter((x) => x.rec.whole && path.resolve(x.rec.source) === p)
        .sort((a, b) => (a.rec.sealed < b.rec.sealed ? 1 : -1));
      if (!seals.length) {
        const no = opts.dry ? null : putBack(at, p);
        say(no ? 'left' : 'put back', no); continue;
      }
      const held = holdOf(at), left = treeOf(at).files;
      const inSeal = ({ s, rec }) => { const by = new Map(rec.files.map((f) => [f.path, f])); return [...left].every(([r, x]) => { const f = by.get(r), c = path.join(s, ...r.split('/')); return f && f.sha256 === x.sha256 && present(c) && hashFile(c).sha256 === x.sha256; }); };
      const whole = held ? null : seals.find(inSeal);
      if (!whole) { say('left', held ? 'it is held (' + held.why + ')' : 'something in it is not in its seal ' + seals[0].s); continue; }
      if (!opts.dry) { if (whole.rec.link && !present(p)) leaveLink(whole.s, p); fs.rmSync(at, { recursive: true, force: true }); }
      say('removed');
    } catch (e) { say('left', e.message); }
  }
  return out;
}

/** Rebuild a lap folder from its seal and the store. { dry } checks and writes nothing. -> { dir, files, rebuild: [{ path, kind, rebuild, commit }], dry } */
async function unseal(sealDir, dest, opts = {}) {
  const s = path.resolve(String(sealDir || '')), d = path.resolve(String(dest || '')), store = storeOf(opts.root);
  const rec = JSON.parse(fs.readFileSync(path.join(s, SEAL_FILE), 'utf8').replace(/^﻿/, ''));
  if (!rec || !Array.isArray(rec.files)) throw new Error('scratch: ' + path.join(s, SEAL_FILE) + ' is not a seal record');
  if (present(d) && (!fs.statSync(d).isDirectory() || fs.readdirSync(d).length)) throw new Error('scratch: ' + d + ' is not empty; unseal writes a new folder');
  const held = heldAtOrAbove(d); if (held) throw new Error('scratch: ' + d + ' is in a held folder (' + held.why + '); nothing was unsealed');
  const missing = rec.files.filter((f) => f.how === 'store' && !present(blobPath(store, f.sha256)));
  if (missing.length) throw new Error('scratch: ' + missing.length + ' store file(s) have no blob in ' + store + ' (first: ' + missing[0].path + '); nothing was unsealed');
  const rebuild = [...(rec.dropped || []).map((x) => ({ path: x.path, kind: x.kind, rebuild: x.rebuild, commit: x.commit || null })),
    ...(rec.checkouts || []).map((c) => ({ path: c.path, kind: 'checkout', rebuild: 'git clone ' + c.remote + ' ' + c.path + ' && git -C ' + c.path + ' checkout ' + c.commit, commit: c.commit }))];
  if (opts.dry) return { dir: d, files: rec.files.length, rebuild, dry: true };
  const part = d + '.partial-' + process.pid;
  try {
    fs.mkdirSync(part, { recursive: true });
    for (const d of rec.dirs || []) fs.mkdirSync(path.join(part, ...d.split('/')), { recursive: true });
    for (const f of rec.files) {
      const to = path.join(part, ...f.path.split('/')), from = path.join(s, ...f.path.split('/'));
      fs.mkdirSync(path.dirname(to), { recursive: true });
      if (f.how === 'store') fs.linkSync(blobPath(store, f.sha256), to);
      else if (f.how === 'gz') await pipeline(fs.createReadStream(from + '.gz'), zlib.createGunzip(), fs.createWriteStream(to, { flags: 'wx' }));
      else fs.copyFileSync(from, to, fs.constants.COPYFILE_EXCL);
      const got = hashFile(to);
      if (got.sha256 !== f.sha256 || got.bytes !== f.bytes) throw new Error('scratch: ' + f.path + ' did not come back byte-identical; nothing was unsealed');
    }
    fs.renameSync(part, d);
  } catch (e) { fs.rmSync(part, { recursive: true, force: true }); throw e; }
  return { dir: d, files: rec.files.length, rebuild, dry: false };
}

/** Paths the hand-back cites INSIDE this lap (written with the lap folder's name or its full path) that are not there. A bare relative path
 *  cannot be told from any other path, so only a path that names the lap is checked. -> ['out/gone.csv', ...] */
function citedMissing(dir, text) {
  if (!text) return [];
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), heads = [path.resolve(dir), path.basename(dir)].map((h) => esc(h).replace(/\\\\/g, '[\\\\/]'));
  const out = new Set(), re = new RegExp('(?:' + heads.join('|') + ')[\\\\/]([^\\s`\'"()<>|,;*?]+)', 'gi');
  for (let m; (m = re.exec(text));) {
    const rel = m[1].replace(/[.:]+$/, '').replace(/\\/g, '/');
    if (rel && !present(path.join(dir, ...rel.split('/')))) out.add(rel);
  }
  return [...out].sort();
}

// ── THE SAME CHECK (the chair 02:58Z): a record read against the live folder, per path. The rule is E's restore compare (the e-d693 clone,
// harness/tools/place286.js compare): a file is equal, differ (size or sha256), time only (same bytes, another mtime), missing or added; folders
// added or missing count too; SAME only when every file is equal and no folder changed, so "time only" alone is NOT THE SAME, as there.
// The record is a SNAPSHOT.json (it carries mtimes and folders) or a SEAL.json (no mtimes: a store file's mtime is its blob's, so time is
// not compared; dropped build output and checkouts are not counted as added).
//   node consonance/tools/scratch.js same <snapshot or seal folder> [<live folder>]     read only; exit 0 SAME, 1 NOT THE SAME
function readRecord(recDir) {
  for (const name of [SNAPSHOT_FILE, SEAL_FILE]) {
    const p = path.join(recDir, name);
    if (!present(p)) continue;
    const r = JSON.parse(fs.readFileSync(p, 'utf8').replace(/^﻿/, ''));
    if (!r || !Array.isArray(r.files)) throw new Error('scratch: ' + p + ' has no files list');
    return { kind: name, rec: r };
  }
  throw new Error('scratch: ' + recDir + ' holds neither ' + SNAPSHOT_FILE + ' nor ' + SEAL_FILE);
}

function same(recDir, liveDir, opts = {}) {
  const { kind, rec } = readRecord(path.resolve(recDir));
  const live = path.resolve(liveDir || rec.source || '');
  if (!liveDir && !rec.source) throw new Error('scratch: the record names no source folder; give the live folder');
  if (!present(live) || !fs.statSync(live).isDirectory()) throw new Error('scratch: the live folder ' + live + ' is not there');
  const skip = kind === SEAL_FILE ? [...(rec.dropped || []), ...(rec.checkouts || [])].map((x) => x.path) : [];
  const skipped = (rel) => skip.some((s) => rel === s || rel.startsWith(s + '/'));
  const files = new Map(), dirs = [];
  const st = [['', live]];
  while (st.length) {
    const [relDir, d] = st.pop();
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const rel = relDir ? relDir + '/' + e.name : e.name, abs = path.join(d, e.name);
      if (skipped(rel)) continue;
      if (e.isDirectory()) { dirs.push(rel); st.push([rel, abs]); } else if (!(kind === SNAPSHOT_FILE && !relDir && e.name === SNAPSHOT_FILE)) files.set(rel, abs);
    }
  }
  const r = { kind, live, total: rec.files.length, equal: 0, differ: [], timeOnly: [], missing: [], added: [], dirsAdded: [], dirsMissing: [] };
  for (const f of rec.files) {
    const abs = files.get(f.path);
    if (!abs) { r.missing.push(f.path); continue; }
    files.delete(f.path);
    const s = fs.statSync(abs);
    if (s.size !== f.bytes || hashFile(abs).sha256 !== f.sha256) r.differ.push(f.path);
    else if (f.mtimeMs !== undefined && Math.trunc(s.mtimeMs) !== Math.trunc(f.mtimeMs)) r.timeOnly.push(f.path);
    else r.equal++;
  }
  r.added = [...files.keys()].sort();
  if (Array.isArray(rec.dirs)) { const was = new Set(rec.dirs), now = new Set(dirs); r.dirsAdded = dirs.filter((x) => !was.has(x)).sort(); r.dirsMissing = rec.dirs.filter((x) => !now.has(x)).sort(); }
  r.same = !r.differ.length && !r.timeOnly.length && !r.missing.length && !r.added.length && !r.dirsAdded.length && !r.dirsMissing.length;
  return r;
}

function sameReport(r) {
  const lines = [r.live + ': ' + r.total + ' files in the record; equal ' + r.equal + ', differ ' + r.differ.length + ', time only ' + r.timeOnly.length + ', missing ' + r.missing.length
    + ', added ' + r.added.length + '; folders added ' + r.dirsAdded.length + ', missing ' + r.dirsMissing.length + ' -> ' + (r.same ? 'SAME' : 'NOT THE SAME')];
  for (const [label, list] of [['differ', r.differ], ['time only', r.timeOnly], ['missing', r.missing], ['added', r.added], ['folder added', r.dirsAdded], ['folder missing', r.dirsMissing]]) for (const p of list) lines.push('  ' + label + ' ' + p);
  return lines.join('\n');
}
const SNAPSHOT_FILE = 'SNAPSHOT.json';

// ── L363 PART B: THE SHARED NODE TOOLS (plan_sealed_scratch_2026-12-13.md §3 B; chair 03:43Z, item 3) ─────────────────────────────────────
// <scratch root>\.tools\node_modules is one shared node_modules (the launcher points NODE_PATH at it, main.rs shared_tools_dir). It is filled
// ONCE by COPYING one of the identical node_modules the seats already installed, never by moving one (a seat's run may still use it):
//   node consonance/tools/scratch.js tools <node_modules> [<node_modules> ...] [--apply]     DRY unless --apply
// Every source is read first and compared with the first, path by path, by size and sha256, folders too; any difference, a link or a thing
// that is neither file nor folder refuses before anything is written. --apply copies the FIRST source into a partial folder, checks the copy
// the same way, renames it into place, and writes one ledger row per file to .tools\tools.jsonl. It never overwrites a .tools\node_modules
// that is there, and never writes into a held .tools.
const TOOLS_DIR = '.tools', TOOLS_LEDGER = 'tools.jsonl';

/** Every file (relative path -> { bytes, sha256 }) and folder under dir; a link, or anything else that is not a file or folder, throws. */
function treeOf(dir) {
  const files = new Map(), dirs = [], stack = [''];
  while (stack.length) {
    const rel = stack.pop();
    for (const e of fs.readdirSync(path.join(dir, ...rel.split('/').filter(Boolean)), { withFileTypes: true })) {
      const r = rel ? rel + '/' + e.name : e.name, p = path.join(dir, ...r.split('/'));
      if (e.isSymbolicLink()) throw new Error('scratch: ' + p + ' is a link; tools copies only plain files and folders, and nothing was written');
      if (e.isDirectory()) { dirs.push(r); stack.push(r); }
      else if (e.isFile()) files.set(r, hashFile(p));
      else throw new Error('scratch: ' + p + ' is neither a file nor a folder; nothing was written');
    }
  }
  return { files, dirs: dirs.sort() };
}

/** The differences between two trees, as short lines ('' when there are none). */
function treeDiff(a, b) {
  const out = [];
  for (const [r, x] of a.files) { const y = b.files.get(r); if (!y) out.push(r + ' is missing'); else if (y.bytes !== x.bytes || y.sha256 !== x.sha256) out.push(r + ' differs'); }
  for (const r of b.files.keys()) if (!a.files.has(r)) out.push(r + ' is extra');
  const bd = new Set(b.dirs), ad = new Set(a.dirs);
  for (const r of a.dirs) if (!bd.has(r)) out.push(r + '/ is missing');
  for (const r of b.dirs) if (!ad.has(r)) out.push(r + '/ is extra');
  return out;
}

/** Copy a file or a folder to a place where nothing stands yet, compared by sha256 before it takes its name there; the original is only read. */
function copyCompared(src, dest, opts = {}) {
  if (present(dest)) throw new Error('scratch: ' + dest + ' exists; a copy is never written over it');
  const part = dest + '.partial-' + process.pid, dir = fs.statSync(src).isDirectory(), read = (p) => (dir ? treeOf(p) : { files: new Map([['', hashFile(p)]]), dirs: [] }), was = read(src);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  try {
    if (!dir) fs.copyFileSync(src, part, fs.constants.COPYFILE_EXCL);
    else { fs.mkdirSync(part); for (const r of was.dirs) fs.mkdirSync(path.join(part, ...r.split('/')), { recursive: true }); for (const r of was.files.keys()) fs.copyFileSync(path.join(src, ...r.split('/')), path.join(part, ...r.split('/')), fs.constants.COPYFILE_EXCL); }
    if (opts.afterCopy) opts.afterCopy(part);   // the one fault hook (tests): after the copy, before the check
    const d = treeDiff(was, read(part)); if (d.length) throw new Error('scratch: the copy of ' + src + ' does not agree (' + d.slice(0, 3).join('; ') + '); it was removed and the original is as it was');
    const st = fs.statSync(src); fs.utimesSync(part, st.atime, st.mtime); fs.renameSync(part, dest);
  } catch (e) { fs.rmSync(part, { recursive: true, force: true }); throw e; }
  return dest;
}

/** Fill <root>\.tools\node_modules by copying sources[0], after every source reads the same. { dry } writes nothing. -> the facts. */
function tools(sources, opts = {}) {
  const srcs = (Array.isArray(sources) ? sources : []).map((s) => path.resolve(String(s)));
  if (!srcs.length) throw new Error('scratch: tools takes at least one node_modules folder to copy');
  for (const s of srcs) { let st; try { st = fs.statSync(s); } catch (e) { throw new Error('scratch: ' + s + ' cannot be read (' + (e.code || e.message) + ')'); } if (!st.isDirectory()) throw new Error('scratch: ' + s + ' is not a folder'); }
  const root = path.resolve(opts.root || scratchRoot()), home = path.join(root, TOOLS_DIR), dest = path.join(home, 'node_modules');
  if (present(dest)) throw new Error('scratch: ' + dest + ' is already there; tools never overwrites it (remove it by hand first if it should be replaced)');
  const held = heldAtOrAbove(home);
  if (held) throw new Error('scratch: ' + home + ' is held (' + held.why + '); nothing is written into a held folder');
  const first = treeOf(srcs[0]);
  for (const s of srcs.slice(1)) {
    const d = treeDiff(first, treeOf(s));
    if (d.length) throw new Error('scratch: the sources are not the same: ' + s + ' against ' + srcs[0] + ': ' + d.slice(0, 5).join('; ') + (d.length > 5 ? '; and ' + (d.length - 5) + ' more' : '') + '; nothing was written');
  }
  let bytes = 0; for (const x of first.files.values()) bytes += x.bytes;
  const result = { dry: !!opts.dry, same: true, compared: srcs.length, count: first.files.size, dirs: first.dirs.length, bytes, from: srcs[0], to: dest };
  if (opts.dry) return result;
  fs.mkdirSync(home, { recursive: true });
  const part = path.join(home, '.partial-node_modules-' + process.pid);
  try {
    fs.mkdirSync(part);
    for (const r of first.dirs) fs.mkdirSync(path.join(part, ...r.split('/')), { recursive: true });
    for (const r of first.files.keys()) fs.copyFileSync(path.join(srcs[0], ...r.split('/')), path.join(part, ...r.split('/')), fs.constants.COPYFILE_EXCL);
    if (opts.afterCopy) opts.afterCopy(part);   // the one fault hook (tests): after the copies, before the check
    const d = treeDiff(first, treeOf(part));
    if (d.length) throw new Error('scratch: the copy does not verify against ' + srcs[0] + ': ' + d.slice(0, 5).join('; ') + '; it was removed and nothing is at ' + dest);
    fs.renameSync(part, dest);
  } catch (e) { fs.rmSync(part, { recursive: true, force: true }); throw e; }
  const t = iso(opts.now);
  fs.appendFileSync(path.join(home, TOOLS_LEDGER), [...first.files].map(([r, x]) => JSON.stringify({ t, path: r, bytes: x.bytes, sha256: x.sha256, from: srcs[0], to: dest, compared: srcs.length })).join('\n') + '\n');
  return result;
}

/** A worktree for a hand-back (D849): the whole repository without the evidence folders and the sealed night logs, which are nearly all of its size. Git's
 *  own sparse checkout: every commit made in it is whole. A folder of evidence of one's own goes in with `git add --sparse`. -> { dir, branch } */
const REC_LEAVES = ['/exo_memory/handback/*/', '/future_experiments/', '/exo_memory/research/*/', '/exo_memory/briefs/*/'];
function rec(dir, branch, base, { repo = path.resolve(__dirname, '..', '..'), root = scratchRoot() } = {}) {
  if (!dir || !branch || !base || [branch, base].some((x) => String(x).startsWith('-'))) throw new Error('scratch: rec <folder> <branch> <base>');
  const at = path.resolve(root, dir), rel = path.relative(root, at);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) throw new Error('scratch: ' + at + ' is not under the scratch root ' + root);
  if (fs.existsSync(at)) throw new Error('scratch: ' + at + ' is there already');
  const git = (cwd, args, input) => { const r = spawnSync('git', ['-C', cwd, ...args], { encoding: 'utf8', input, timeout: 120000, windowsHide: true }); if (r.status !== 0) throw new Error('scratch: git ' + args.slice(0, 2).join(' ') + ': ' + (String(r.stderr || '').trim() || (r.error ? r.error.message : 'stopped'))); };
  git(repo, ['worktree', 'add', '--no-checkout', '-b', branch, at, base]);
  git(at, ['sparse-checkout', 'set', '--no-cone', '--stdin'], ['/*', ...REC_LEAVES.map((x) => '!' + x)].join('\n') + '\n');
  git(at, ['checkout', branch]);
  return { dir: at, branch };
}

function cli(argv) {
  const [cmd, ...a] = argv;
  const out = (x) => process.stdout.write(x + '\n');
  if (cmd === 'lap') { const r = lap(a[0], a[1]); out(r.dir); return 0; }
  if (cmd === 'run') {
    const exit = a[1] === 'null' ? null : Number(a[1]), seed = a[2] === undefined || a[2] === '-' ? null : (/^-?\d+(\.\d+)?$/.test(a[2]) ? Number(a[2]) : a[2]);
    recordRun(a[0], { command: a.slice(3).join(' '), seed, exit }); return 0;
  }
  if (cmd === 'rec') { const r = rec(a[0], a[1], a[2]); out(r.dir + '  [' + r.branch + ']'); return 0; }
  if (cmd === 'keep') { keepPath(a[0], a[1]); return 0; }
  if (cmd === 'hold') { hold(a[0], a.slice(1).join(' ')); out('held: ' + path.resolve(a[0])); return 0; }
  if (cmd === 'held') { const h = holdOf(a[0]); if (!h) { out('not held'); return 3; } out('held (' + h.where + '): ' + h.why + (h.lap ? '  [' + h.lap + ']' : '')); return 0; }
  if (cmd === 'tools') {
    const srcs = a.filter((v) => !v.startsWith('--')), dry = !a.includes('--apply');
    const r = tools(srcs, { dry });
    out((dry ? 'DRY ' : '') + 'tools: ' + r.compared + ' source(s) read the SAME (' + r.count + ' file(s), ' + r.dirs + ' folder(s), ' + r.bytes + ' bytes); ' + (dry ? 'would copy ' : 'copied ') + r.from + ' -> ' + r.to + (dry ? '   (nothing written; --apply acts)' : ''));
    return 0;
  }
  if (cmd === 'place' || cmd === 'snapshot') {
    const flags = new Set(a.filter((x) => x.startsWith('--'))), [x, y] = a.filter((v) => !v.startsWith('--')), dry = !flags.has('--apply');
    if (cmd === 'place') { const r = place(x, y, { dry, writable: flags.has('--writable') }); out((dry ? 'DRY ' : '') + r.how + ' ' + r.sha256.slice(0, 12) + ' ' + r.bytes + ' bytes -> ' + r.dest + (dry ? '   (nothing written; --apply acts)' : '')); return 0; }
    const r = snapshot(x, y, { dry }); out((dry ? 'DRY ' : '') + 'snapshot ' + r.dir + ': ' + r.count + ' file(s), ' + r.bytes + ' bytes; ' + r.newBlobs + ' new blob(s), ' + r.newBytes + ' bytes ' + (dry ? 'would be stored   (nothing written; --apply acts)' : 'stored')); return 0;
  }
  if (cmd === 'seal' || cmd === 'unseal') {
    const pos = [], o = {}; let apply = false;
    for (let i = 0; i < a.length; i++) {
      if (a[i] === '--apply') apply = true;
      else if (a[i] === '--handback' || a[i] === '--seal-root') { if (a[i + 1] === undefined) throw new Error('scratch: ' + a[i] + ' takes a path'); o[a[i] === '--handback' ? 'handback' : 'sealRoot'] = a[++i]; }
      else if (a[i].startsWith('--')) throw new Error('scratch: ' + cmd + ' does not know ' + a[i]);
      else pos.push(a[i]);
    }
    if (cmd === 'seal') return seal(pos[0], { ...o, dry: !apply }).then((r) => {
      out((r.dry ? 'DRY ' : '') + 'seal -> ' + r.dir + ': kept ' + r.counts.kept + ', gz ' + r.counts.gz + ', store ' + r.counts.store + ', dropped ' + r.dropped.length + ', checkouts ' + r.checkouts.length + (r.dry ? '   (nothing written; --apply acts)' : '   (the working folder is removed)'));
      for (const d of r.dropped) out('  dropped ' + d.path + ' (' + d.kind + '; rebuild: ' + d.rebuild + (d.commit ? ' at ' + d.commit : '') + ')');
      for (const c of r.checkouts) out('  checkout ' + c.path + ' ' + c.branch + ' ' + c.commit);
      return 0;
    });
    return unseal(pos[0], pos[1], { dry: !apply }).then((r) => {
      out((r.dry ? 'DRY ' : '') + 'unseal -> ' + r.dir + ': ' + r.files + ' file(s)' + (r.dry ? '   (nothing written; --apply acts)' : ''));
      for (const x of r.rebuild) out('  not rebuilt: ' + x.path + ' (' + x.kind + '): ' + x.rebuild);
      return 0;
    });
  }
  if (cmd === 'same') { const r = same(a[0], a[1]); out(sameReport(r)); return r.same ? 0 : 1; }
  process.stderr.write('scratch: lap <pane> <lap> | rec <folder> <branch> <base> | run <dir> <exit> <seed|-> <command...> | keep <dir> <path> | hold <dir> <reason...> | held <path> | place <src> <dest> [--writable] [--apply] | snapshot <src dir> <dest dir> [--apply] | seal <pane>-<lap>|<dir> [--handback <file>] [--seal-root <dir>] [--apply] | unseal <seal dir> <dest dir> [--apply] | same <snapshot or seal dir> [<live dir>]\n');
  return 1;
}

module.exports = { copyCompared, throughLink, rec, withLock, dropLock, removeLooked, renameSoon, tools, scratchRoot, mkdtemp, keep, rm, withDir, tempEnv, DEFAULT_DRIVE_DIR, lap, readLap, recordRun, keepPath, hold, holdOf, LAP_FILE, place, snapshot, hashFile, STORE_DIR, seal, settle, gitKnown, unseal, same, sameReport, SEAL_FILE };

if (require.main === module) {
  const fail = (e) => { process.stderr.write(String(e.message || e) + '\n'); process.exitCode = 1; };
  try { Promise.resolve(cli(process.argv.slice(2))).then((code) => { process.exitCode = code; }, fail); } catch (e) { fail(e); }   // seal and unseal are async (streamed zlib)
}
