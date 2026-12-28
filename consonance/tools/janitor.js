#!/usr/bin/env node
'use strict';
// janitor.js — what the room leaves on disk, removed on a schedule (D287 part 2). DRY-RUN BY DEFAULT: it prints what it WOULD free per class
// and in total and changes nothing. `--apply` acts, and appends one line per run to <data>/janitor.jsonl, and one per worktree it removes (e).
//
// WHY. On 2026-10-10 12:13 C: hit 0 bytes (exo_memory/loop/plan_clean_up_after_ourselves_2026-10-10.md): ~3,800 gen-consumer staging trees
// (~21 GB), cargo targets left in worktrees (24 GB), pane scratchpads (~60 GB) and ~260,000 small test folders in %TEMP%. Part 1 (pane A,
// scratch.js) stops new leaks; a run that is killed still leaves its folder, and what is already there stays. This catches both.
//
//   node consonance/tools/janitor.js            dry run: what each class would free, what it keeps and why
//   node consonance/tools/janitor.js --apply    act: delete (a)(c)(d), MOVE (b) to the archive, `git worktree remove` (e); ledger lines
//   node consonance/tools/janitor.js --json     the plan as JSON (dry run unless --apply)
//   node consonance/tools/janitor.js --rehearse the whole list written to <data>/janitor-rehearsal.json: what goes, where to, how much, what stays and why
//   node consonance/tools/janitor.js --read <who>   that list has been read; only from then on does a night act under the scratch root (THE FIRST NIGHT)
//
// THE FOUR CLASSES, and nothing else (the plan's Part 2 and its amendments):
//   (a) TEMP     top-level folders of %TEMP% and of the scratch root (G:\consonance-scratch) whose name is one of the room's OWN test prefixes,
//                older than 2 days. The prefixes are read from this repository's source, never hand-kept: every string literal passed to
//                mkdtemp() in consonance/, dev/ and tools/ (matched with Node's exact 6-character suffix), and the literal head of every
//                temp_dir().join(format!("head{…")) in the Rust (matched at its - or _ boundary). A folder that merely starts the same way but is
//                not shaped like the room's is not matched. Also a headless browser's own profile (PROFILE: the library names it, or the track
//                builder's page tests, not our source; those count only with a browser's files in them. Both are taken away only when the browser is closed in order): 3 hours after its last write, and never while a browser has it open.
//   (b) LOGS     Claude task-output logs (<%TEMP%>\claude\<project>\<session>\tasks\*) older than 7 days, EXCEPT any whose task id appears
//                anywhere in exo_memory/ (it is cited as evidence). MOVED to <archive>\<date>\<project>\<session>\tasks\, never deleted, where
//                <archive> is archive_dir in ~/.consonance.json (or CONSONANCE_ARCHIVE). No archive configured, or its drive absent: no move, kept.
//   (c) SCRATCH  cargo `target*` folders inside Claude scratchpads, idle more than 2 days. A folder is a cargo target only if it carries cargo's
//                CACHEDIR.TAG; nothing else in a scratchpad is touched (scratchpads themselves are NOT a class this lap: the ruling on C's 75
//                cited directories archives them later, after C's copy is checked).
//   (d) BUILDS   cargo's build folders in the owned folders (e): in a worktree whose HEAD is already in its repository's main, and standing outside
//                any worktree (<lap>-target, <lap>/target: 94 GB on 2026-12-22). Idle more than 24 h. Never a main checkout's; never one a
//                heavy-run lock is held in (or any, while a lock records no tree); never one somebody works in. Known by the CACHEDIR.TAG cargo
//                writes, never by its name; one with anything at its top that cargo did not write is kept, and so is the worktree it stands in.
//   (e) WORKTREE the worktree ITSELF, in one of the OWNED folders (D319, exo_memory/loop/plan_worktree_cleanup_2026-10-13.md:33-38), when it is
//       REMOVED  clean (no change, no untracked file, no file git was told not to look at), every patch of its HEAD is in main (`git cherry`: landed by cherry-pick under a new id
//                counts), no commit of it is only on this machine, none is named only by the worktree's own history (its
//                reflog goes with it), its git folder holds only what git normally has there (GIT_OWN), idle more than 24 h,
//                holds no heavy-run lock, holds no link, and nobody works in
//                it (IN USE, below). Found up to three folders down (<lap>/wt). Plain `git worktree remove`, NEVER --force; the
//                branch is kept, and each removal is logged to <data>/janitor.jsonl with its HEAD BEFORE it is made, and what came of it after, so
//                `git worktree add` undoes it, one that failed half-way too. A worktree of
//                the room's repository OUTSIDE every owned folder is never removed: the report lists it as a stray. An IGNORED file is not in git's
//                word "clean", and git deletes it with the worktree: one that no build makes again keeps the worktree, and the report names it.
//                THE OWNED FOLDERS (D319 amendment, the librarian's ruling under the keeper's 15:31 word): worktrees_dirs in ~/.consonance.json
//                (an array; CONSONANCE_WORKTREES_DIRS overrides, a path-delimiter list), else [worktrees_dir]. A drive root in the list is
//                refused and said, never read: the janitor never owns a drive root.
//
// IN USE (paneUses): a seat's own folder under instances_dir; or a transcript that shows somebody working there: the folder it stood in, a command
// it typed, a file it opened or wrote, that names the lap folder (the first folder under the owned one). A name that was only PRINTED does not
// count: one `git worktree list` kept 125 of 143 unused worktrees (2026-12-22). Read whole: every thread, a helper's too, written to in the
// last 3 days, so a builder who has gone quiet keeps its folder; and the last 24 h of the threads set aside when a seat started fresh. A
// transcript that cannot be read keeps everything.
// NEVER, whatever a list or a setting says: <owned>/benches (the bench system looks after its own) and <owned>/.build (the seats' shared builds),
// except by the ARCHIVE below, which moves a seat's build folder and deletes none.
//
// THROUGH A LINK (D938): since a moved folder leaves a junction, a path the plan wrote down can lead to the archive by the time of the act. assertSafe
// asks every folder from the class root down to the thing itself, at the act, and refuses.
//
// SAFETY, in order of what would hurt most. Never on D: (the USB stick). Never Downloads, Documents, app data, or a main checkout. Never a
// drive root. Never through a link: a candidate with a symlink or junction anywhere inside is KEPT and named, because removing a junction can
// remove its target (t180's reads/, 2026-09-28). Every deletion is re-checked against its class root and its age at the moment of the act: the
// thing is moved aside first (scratch.js removeLooked), looked at once more where nothing can be written into it, and put back if it changed.
//
// A HOLD (L363 part C, D714): a candidate that scratch.js's holdOf() says is held (a LAP.json with a hold on it, above it, or on a folder anywhere
// inside it; a LAP.json that is not valid counts as a hold) is kept in every class, listed in the plan's `held` with its reason, checked again at
// the act, and on --apply each held path gets its own line in <data>/janitor.jsonl. Plan: exo_memory/third_place/plan_sealed_scratch_2026-12-13.md.
//
// L363 §4 (D714; plan: exo_memory/third_place/plan_sealed_scratch_2026-12-13.md), two more:
//   (f) STORE    a blob of <scratch root>\.store (scratch.js place: <2 hex>\<sha256>, read-only, hard-linked into laps) that nothing links to
//                (its link count is 1: no lap, open or not, and no unseal holds it), that no seal younger than store_days names (a SEAL.json
//                under <archive>\laps, a `how: store` line with its sha256), and whose last change is over a day old (place() stores a blob
//                and only then links it, and a lap just removed leaves its blob alone a day). DELETED, one ledger line per blob in
//                <data>/janitor.jsonl. store_days is his to set (CONSONANCE_STORE_DAYS, else store_days in ~/.consonance.json); unset it
//                is 30, the librarian's §8 default. FAILS CLOSED: with no archive configured, an archive folder that cannot be read (the
//                disk unplugged), any SEAL.json that does not read, heavy-run.hold present (§5 guard 3), no data folder for the ledger, or a
//                store_days that is not a whole number of days, (f) is not run and the report says which. Anything in the store that is
//                not named like a blob (a .tmp- leftover, place.jsonl) is never a candidate. A seal written with --seal-root outside
//                <archive>\laps is not read, so it protects nothing here.
//   (g) IDLE     an OPEN lap (a top-level folder of the scratch root with a LAP.json that reads, state open) with no write for 3 days is
//                LISTED in the report by its pane, with its size. So is a folder named <letter>[digits]-* with NO LAP.json and no write for 3
//                days, by the letter in its name (librarian 03:50Z: the seal reminder names only folders written in the last 24 h; the older
//                ones are this list). Never removed, by any run: adopting, sealing or removing it is the seat's call.
//                (Moving one that is finished to the archive is the ARCHIVE's, below; nothing in it is lost by that.)
//
// THE ARCHIVE (D841): finished work goes from the scratch drive to the archive drive by itself, MOVED and never deleted, by the seal of scratch.js in
// its whole mode: every file copied, count, bytes and sha256 compared, and only then taken from the scratch drive. Two kinds:
//   builds       <scratch root>\.build\<seat>, no write for 2 days (BUILD_IDLE), to <archive>\<date>-build-folders\<seat>
//   laps         a top-level folder of the scratch root with a LAP.json or named <letter>[digits]-*, no write for 3 days (FINISHED_IDLE), to
//                <archive>\laps\<name>, and a junction stays at the old path, so every path in a hand-back still opens (D938)
//   outputs      such a folder named <letter>-<lap>…-out or -ev, no write for 6 hours (OUTPUT_IDLE): the same move. A carry or a thread that names it
//                does not keep it, since its path still opens; a file open in it, a lock, a hold or a link does. Hard links do not: cargo makes them, and each is copied as the file it is.
//                `--outputs --apply` moves these alone, and takes the browser profiles of (a): every 3 hours, and at each half hour while the scratch
//                drive has under 100 GB (`--when-due`, janitor-task.ps1). `--outputs --apply --one <folder's name>` moves that one alone, and no profile.
//                It stands aside for a hold, a lone run that waits, and a game of his.
//   KEPT         one in use (above), one a carry names (exo_memory/pinned/*.md: its seat, or the keeper, still wants it), one a checkout git still
//                knows stands in, one with a link inside, one on hold, one a heavy-run lock is held in, one the archive drive has no room for.
//   NOT RUN      while heavy-run.hold exists (asked again before every file), or while the archive folder is not there.
// Largest first, and no new folder is begun that does not fit in the run's time (ARCHIVE_TIME; the task is stopped after 60 minutes). A run that was
// killed is finished, or undone, by the next (scratch.js settle). Ledger lines: archiving, then archived or not_archived, with where it went.
// Afterwards a scratch drive under 60 GB free (LOW_DISK) gets a line in <data>/janitor.jsonl (low_disk), once a day at most, with the largest things
// of the room's on it. The janitor has no way onto the board: every verb there belongs to a seat's own connection.
//
// LOCKS (D849). A lock says where its run works: its tree, the folder it was started in, the paths it was given. One that does not, or a timing hold, is
// waited for, up to 20 minutes; the lock of a dead run is nothing. A night that did nothing for such a reason writes did_nothing into its ledger line and
// ends with 3. Every run's line has free_gb, the scratch drive after it: that is the record by which it is judged.
//
// FINISHED WORK LEAVES C: BY ITSELF (D986). Everything above moved or removed by the night only, and C: filled in a day. Now:
//   an open lap   a folder that an order or a hand-back of an open lap names stays, in every class of this file's own under the scratch root (openWork):
//                 a graph of the last 7 days (<data>/graph-registry.jsonl) of which a hand-back is not yet in the room's checkout. A list that does
//                 not read keeps everything.
//   (e) pushed    a clean checkout whose work is not in main but all of it on a remote goes too, after 3 idle days. Its branch stays.
//   when low      the half-hour run takes (e), and the build folders outside any checkout, while the scratch drive has under 100 GB.
//   SHARED        a bench's folder that no seat's letter owns: each run in it goes by itself, as an output does, once its own state says it is over.
//   ways back     every <app>.exe.before-* goes to <ways_back_dir>\app, compared, and only the newest two stay beside the app. A world is kept before it is
//                 replaced: `--way-back <its folder>` copies it to <ways_back_dir>\worlds and takes nothing away. No ways_back_dir: neither.
//   sizes         <data>/scratch-sizes.json: free, and the largest of ours by name, counted after each run that worked; the wake's [disk] line reads it.
//   the trail     `--where <part of a name>` says from the ledger where a folder went, or how to bring a checkout back.
//   the reading   a mark made for older RULES does not count: new rules act only once their own list was read.
//
// The keep-rules carry mutants (janitor.mutants.js): a wrong keep-rule deletes evidence.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { holdOf, readLap, removeLooked, copyCompared, hashFile, seal, settle, gitKnown, throughLink } = require('./scratch.js');   // L363 C: no scratch.js beside this copy means no hold check, so the janitor does not run at all

const DAY = 24 * 60 * 60 * 1000;
const TEMP_MIN_AGE = 2 * DAY, LOG_MIN_AGE = 7 * DAY, SCRATCH_MIN_IDLE = 2 * DAY, WORKTREE_MIN_IDLE = 1 * DAY;
const PROFILE = /^(puppeteer_dev_chrome_profile|(t180[a-z]{0,10}))-[A-Za-z0-9]{6}$/, PROFILE_MIN_IDLE = 3 * 60 * 60 * 1000;   // (a): 0.2 to 1 GB each, some 30 a day (D938), so two days of them is too many
const REMOVE_MIN_IDLE = 1 * DAY;   // (e): a worktree is removed only when nothing in it, and nothing git wrote for it, is younger than this
const STORE_DAYS = 30, STORE_MIN_IDLE = 1 * DAY, LAP_IDLE = 3 * DAY;   // (f): N's default (§8), the grace after a blob's last change; (g)
const BLOB_NAME = /^[0-9a-f]{64}$/;
const UNLAPPED_OWNER = /^([A-Za-z]\d{0,2})-./;   // (g): a seat's folder is named <letter>[digits]-<lap>, as scratch.js lap() names one   // (f): a blob is named by its sha256 and sits in the folder named by its first two hex digits
const BUILD_IDLE = 2 * DAY, FINISHED_IDLE = 3 * DAY;   // the archive. A build guessed wrong costs one slow compile; a lap waits as long as a thread counts as current (THREAD_IDLE)
const OUTPUT = /^[a-z]-[a-z]?\d+.*-(out|ev)$/i, OUTPUT_IDLE = 6 * 60 * 60 * 1000;   // his: C: fills in a day (51 GB in 8 hours, 2026-12-26)
const OUTPUT_LOW = 100 * 2 ** 30, OUTPUT_EVERY = 3 * 60 * 60 * 1000 - 10 * 60 * 1000;   // the ten minutes: a task that comes by every half hour is never quite on time
const LOW_DISK = 60 * 2 ** 30, ARCHIVE_ROOM = 20 * 2 ** 30;   // free on the scratch drive below which it is said; left free on the archive drive
const LOCK_WAIT = 20 * 60 * 1000, REMOVE_TIME = 38 * 60 * 1000;   // how long a night waits for a lock that says nothing; when it stops taking worktrees away, so that the archive has its turn
const ARCHIVE_TIME = 50 * 60 * 1000;   // from the start of the run: the task is stopped after 60 minutes
const moveMs = (x) => (x.bytes / 50e6 + x.files / 150) * 1000;   // a move's time, guessed high: 50 MB and 150 files a second, read, copied and compared
const RULES = 2;   // raised when the janitor may take away what it did not before: the list is then read again (wasRead)
const OPEN_DAYS = 7 * DAY, PUSHED_IDLE = 3 * DAY, ASK_TIME = 5 * 60 * 1000;   // a graph older than this holds nothing; (e) for work not in main; how long a short run asks git about checkouts
const SHARED = ['in-assetto-visits'];   // under the scratch root: a folder a run, each with a state.json
const WAYS_BESIDE = 2, WAY_FRESH = 10 * 60 * 1000, WAY = /\.exe\.before-[\w.-]+$/i;   // old builds left beside the app; one made less than this ago may still be being written
const SIZES = 'scratch-sizes.json';
const THREAD_IDLE = 3 * DAY;   // a thread written to since then is somebody's current work, and all of it is read
const STANDING = ['benches', '.build'];   // under an owned folder or the scratch root: never the janitor's
const WORK_DEPTH = 3;   // how far under an owned folder a worktree or a build folder is looked for (<lap>/<part>/target)
const CARGO_OWN = /^(CACHEDIR\.TAG|\.rustc_info\.json|\.rustdoc_fingerprint\.json|\.future-incompat-report\.json|\.cargo-lock|debug|release|doc|tmp|package|flycheck\d*)$/;
const MKDTEMP_SUFFIX = /^[A-Za-z0-9]{6}$/;   // Node's mkdtemp appends exactly six of these
const CARGO_TAG = 'Signature: 8a477f597d28d172789f06886806bc55';   // the first line of the CACHEDIR.TAG cargo writes in every target dir
// (e) All that git normally has in a linked worktree's own folder. Whatever is not here keeps the worktree, so a state nobody thought of does too.
// `refs` counts only while it is empty: git 2.40 makes none, newer git makes an empty one in every new worktree.
const GIT_OWN = /^(HEAD|ORIG_HEAD|FETCH_HEAD|COMMIT_EDITMSG|index|gitdir|commondir|config\.worktree|logs\/HEAD|info\/sparse-checkout)$/;
const GIT_OWN_DIRS = new Set(['logs', 'info', 'refs']);
const ODD = 'something unusual in its git folder';
const SKIP_DIRS = new Set(['node_modules', '.git', 'target', 'exo_memory']);
// (b) and (c) are the ROOM's Claude projects only: the first dry run would have moved two logs of another project of the keeper's (brain-rot)
const ROOM_PROJECT = /consonance|claude-instances/i;
const TEXT_EXT = new Set(['.md', '.txt', '.json', '.jsonl', '.js', '.csv', '.log', '.tap', '.out']);
const ASIDE = /\.removing-\d+-[0-9a-f]{8}$/;   // what a run that was killed in the act left moved aside (scratch.js removeLooked)
const FORBIDDEN = [/[\\/]downloads([\\/]|$)/i, /[\\/]documents([\\/]|$)/i, /[\\/]appdata[\\/]roaming([\\/]|$)/i, /[\\/](pictures|videos|music|saved games|onedrive[^\\/]*)([\\/]|$)/i, /[\\/](steam|steamlibrary|steamapps|assettocorsa)([\\/]|$)/i];
const REPO = path.resolve(__dirname, '..', '..');

const norm = (p) => path.resolve(p).replace(/[\\/]+$/, '').toLowerCase();
const within = (p, root) => { const a = norm(p), r = norm(root); return a.startsWith(r + path.sep.toLowerCase()) || a.startsWith(r + '/'); };
const driveOf = (p) => (path.parse(path.resolve(p)).root || '').toUpperCase();
const gb = (b) => (b / 1e9).toFixed(2);

/** The room's test prefixes, read from source: { js: [...mkdtemp literals], rust: [...format! heads] }. */
function sourcePrefixes(repo = REPO) {
  const js = new Set(), rust = new Set();
  // mkdtemp('p'), mkdtemp(path.join(os.tmpdir(), 'p')), and a literal handed to the room's own temp helpers (tmp('dg-'), mkTmp('pg-') …), which
  // count only when the literal ends at a - or _ (a helper named like "attempt" must not turn its arguments into prefixes)
  const JS = /\b(mkdtemp(?:Sync)?|\w*(?:tmp|Tmp|temp|Temp)\w*)\(\s*(?:path\.join\(\s*[^,]*?,\s*)?(['"`])([A-Za-z0-9_.-]{2,40})\2/g;
  const RS = /temp_dir\(\)\s*\.join\(\s*format!\(\s*"([A-Za-z0-9_.-]+?)\{/g;
  const walk = (dir) => {
    let es; try { es = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return; }
    for (const e of es) {
      if (e.isSymbolicLink()) continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(p); continue; }
      if (!/\.(js|cjs|mjs|rs)$/.test(e.name)) continue;
      let t; try { t = fs.readFileSync(p, 'utf8'); } catch (_) { continue; }
      if (e.name.endsWith('.rs')) { for (const m of t.matchAll(RS)) if (m[1].length >= 4 && /[-_]$/.test(m[1])) rust.add(m[1]); }
      else for (const m of t.matchAll(JS)) if (/^mkdtemp/.test(m[1]) || /[-_]$/.test(m[3])) js.add(m[3]);
    }
  };
  walk(repo);   // the whole repository but SKIP_DIRS (jev/ makes jev-parity-, dev/ the dream and stick folders, consonance/ the rest)
  return { js: [...js].sort(), rust: [...rust].sort() };
}
/** Is this top-level %TEMP% name one of the room's? */
function roomTempName(name, prefixes) {
  if (name === 'claude') return false;   // the Claude Code temp root: never a class (a) folder
  for (const p of prefixes.js) if (name.startsWith(p) && MKDTEMP_SUFFIX.test(name.slice(p.length))) return true;
  for (const h of prefixes.rust) if (name.startsWith(h) && name.length > h.length) return true;
  return false;
}

/** A browser's profile: the library's name is enough; a page test's also needs the file a browser writes at the top of one. */
const isProfile = (p) => { const m = PROFILE.exec(path.basename(p).replace(ASIDE, '')); return !!m && (!m[2] || fs.existsSync(path.join(p, 'Local State'))); };
const tempAge = (p) => (isProfile(p) ? PROFILE_MIN_IDLE : TEMP_MIN_AGE);
/** Has a browser this profile open? Chrome holds <profile>/lockfile while it runs, and Windows takes the file away when it ends, killed or not. */
const browserIn = (p) => isProfile(p) && fs.readdirSync(p).includes('lockfile');

/** One walk of a folder, never through a link: { bytes, newest (mtime ms), links, files }. */
function survey(dir) {
  let bytes = 0, newest = 0, links = 0, files = 0;
  const stack = [dir];
  while (stack.length) {
    const d = stack.pop();
    let st; try { st = fs.lstatSync(d); } catch (_) { continue; }
    if (st.isSymbolicLink()) { links++; continue; }
    newest = Math.max(newest, st.mtimeMs);
    if (!st.isDirectory()) { bytes += st.size; files++; continue; }
    let es; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch (_) { continue; }
    for (const e of es) {
      const p = path.join(d, e.name);
      if (e.isSymbolicLink()) { links++; continue; }
      if (e.isDirectory()) { stack.push(p); continue; }
      try { const s = fs.lstatSync(p); bytes += s.size; files++; newest = Math.max(newest, s.mtimeMs); } catch (_) {}
    }
  }
  return { bytes, newest, links, files };
}
/** Cargo's own marker. The signature line alone is every tool's (pytest and uv write it too); the second line says who made the folder. */
const isCargoTarget = (dir) => { try { const t = fs.readFileSync(path.join(dir, 'CACHEDIR.TAG'), 'utf8'); return t.startsWith(CARGO_TAG) && t.includes('created by cargo'); } catch (_) { return false; } };
/** What lies at the top of a build folder that cargo did not write (a profile or a target triple is cargo's: it holds .fingerprint), or null. */
function notCargos(dir) {
  const made = (p) => fs.existsSync(path.join(p, '.fingerprint'));
  return fs.readdirSync(dir).find((n) => { const p = path.join(dir, n); return !CARGO_OWN.test(n) && !made(p) && !safeDirs(p).some(made); }) || null;
}
/** Why a build folder is not cargo's alone, or null. One that cannot be read keeps itself, never stops the plan. */
function strangerWhy(dir) {
  try { return notCargos(dir) ? 'something in it that cargo did not write' : null; } catch (_) { return 'it could not be read'; }
}
/** Is p a standing folder of the room's (STANDING), or inside one, under any of `roots`? */
const standing = (p, roots) => roots.some((r) => r && STANDING.some((n) => { const q = path.join(r, n); return norm(p) === norm(q) || within(p, q); }));
const standingRoots = (o) => [o.scratchDir, o.worktreesDir, ...(o.worktreesDirs || [])];
/** The worktrees, and the build folders outside any worktree, under an owned folder: [{ path, lap }], lap being the first folder down. */
function findWork(folder, skip, depth = WORK_DEPTH) {
  const worktrees = [], builds = [];
  const go = (dir, d, top) => {
    for (const p of safeDirs(dir)) {
      const name = path.basename(p), lap = top || name;
      if (name === 'node_modules' || name === '.git' || skip(p)) continue;
      if (fs.existsSync(path.join(p, '.git'))) worktrees.push({ path: p, lap });
      else if (isCargoTarget(p)) builds.push({ path: p, lap });
      else if (d > 1) go(p, d - 1, lap);
    }
  };
  go(folder, depth, null);
  return { worktrees, builds };
}
/** cargo's build folders under `root`, to `depth`, not descending into a found target, node_modules, .git or a link. */
function findTargets(root, depth = 6) {
  const out = [];
  const go = (dir, d) => {
    let es; try { es = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return; }
    for (const e of es) {
      if (!e.isDirectory() || e.isSymbolicLink()) continue;
      const p = path.join(dir, e.name);
      if (e.name === 'node_modules' || e.name === '.git') continue;
      if (isCargoTarget(p)) { out.push(p); continue; }
      if (d > 0) go(p, d - 1);
    }
  };
  go(root, depth);
  return out;
}

/** The task ids exo_memory cites: every alphanumeric token of 6..40 characters in its text files (one folder, or several: their union). */
function citedTokens(exo) {
  const set = new Set();
  if (Array.isArray(exo)) { for (const d of exo) for (const t of citedTokens(d)) set.add(t); return set; }
  const walk = (dir) => {
    let es; try { es = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return; }
    for (const e of es) {
      if (e.isSymbolicLink()) continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      if (!TEXT_EXT.has(path.extname(e.name).toLowerCase())) continue;
      let t; try { t = fs.readFileSync(p, 'utf8'); } catch (_) { continue; }
      for (const tok of t.split(/[^A-Za-z0-9]+/)) if (tok.length >= 6 && tok.length <= 40) set.add(tok);
    }
  };
  walk(exo);
  return set;
}

/** The heavy-run locks held now: { trees: [lower-cased], untreed: bool }. trees: the git tree a run is in, the folder it was started in, and every full
 *  path it was given (heavy-run.js workPlace). untreed: a lock that does not say where its run works (an old one started outside git), or says a folder
 *  so high that all of ours is under it. A lock left by a run that is dead counts for nothing, where o.deadLocks can tell (main's, below). */
function heldLocks(o) {
  const trees = [], dataDir = o.dataDir, tops = standingRoots(o).filter(Boolean); let untreed = false;
  if (!dataDir) return { trees, untreed };
  let es; try { es = fs.readdirSync(dataDir); } catch (_) { return { trees, untreed }; }
  es = es.filter((n) => /^heavy-run(\.\d+)?\.lock$/.test(n));
  const dead = es.length && o.deadLocks ? o.deadLocks(dataDir) : [];
  for (const n of es) {
    if (dead.includes(n)) continue;
    let h; try { h = JSON.parse(fs.readFileSync(path.join(dataDir, n), 'utf8')); } catch (_) { untreed = true; continue; }
    const treed = h && typeof h.tree === 'string' && h.tree && !h.tree.startsWith('('), dir = h && typeof h.dir === 'string' && h.dir ? h.dir : null;
    if (!treed && !dir) { untreed = true; continue; }
    if (treed) trees.push(norm(h.tree));
    for (const p of [...(dir && !treed ? [dir] : []), ...(Array.isArray(h.on) ? h.on : [])]) { if (tops.some((t) => norm(t) === norm(p) || within(t, p))) untreed = true; else trees.push(norm(p)); }
  }
  return { trees, untreed };
}
/** The lock files whose run is dead, by heavy-run's own judgement (a runner would take them over). It writes nothing. */
function deadLocks(dataDir) {
  const H = require('./heavy-run.js');
  return H.status({ dataDir, env: {} }).slots.filter((x) => x.holder && x.state === 'free').map((x) => path.basename(H.slotFile(dataDir, x.k)));
}
/** Why the night cannot act yet, or null: a lock that does not say where its run works, or a timing hold. */
function lockedOut(o) {
  if (o.dataDir && fs.existsSync(path.join(o.dataDir, 'heavy-run.hold'))) return 'heavy-run.hold stands';
  return heldLocks(o).untreed ? 'a heavy-run lock records no tree' : null;
}
/** Wait for that to end, a look a minute, up to LOCK_WAIT. -> { waited (ms), why: null, or what still stands } */
async function waitForLocks(o, { clock = Date.now, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  const t0 = clock(); let why;
  while ((why = lockedOut(o)) && clock() - t0 < LOCK_WAIT) await sleep(60 * 1000);
  return { waited: clock() - t0, why };
}

const git = (cwd, args, input = '') => { const r = spawnSync('git', ['-C', cwd, ...args], { input, encoding: 'utf8', timeout: 20000, maxBuffer: 256 << 20, windowsHide: true }); return { ok: r.status === 0, out: String(r.stdout || '').trim() }; };
/** When git last touched one of a worktree's own files. Its history by the time of its last entry: `git gc` rewrites the history file of every worktree at once,
 *  and by the file's date all of them were in use again each time (48 GB kept, D986). Never later than the file's date; one that does not read counts by it. */
function gitTouched(file) {
  const at = fs.statSync(file).mtimeMs; if (path.basename(path.dirname(file)) !== 'logs') return at;
  const last = /> (\d+) [+-]\d{4}(\t.*)?$/.exec(fs.readFileSync(file, 'utf8').trimEnd().split('\n').pop());
  return last ? Math.min(at, Number(last[1]) * 1000) : at;
}
/** What a worktree is: its repo's main checkout, whether HEAD is in main, and when git last touched it. */
function worktreeFacts(wt) {
  const top = git(wt, ['rev-parse', '--show-toplevel']);
  if (!top.ok || norm(top.out) !== norm(wt)) return { git: false };
  const list = git(wt, ['worktree', 'list', '--porcelain']);
  const mainCheckout = (list.out.match(/^worktree (.+)$/m) || [])[1] || null;
  const branch = git(wt, ['rev-parse', '--verify', '--quiet', 'refs/heads/main']).ok ? 'main' : (git(wt, ['rev-parse', '--verify', '--quiet', 'refs/heads/master']).ok ? 'master' : null);
  const merged = branch ? spawnSync('git', ['-C', wt, 'merge-base', '--is-ancestor', 'HEAD', branch], { timeout: 20000, windowsHide: true }).status === 0 : false;
  const gd = git(wt, ['rev-parse', '--absolute-git-dir']);
  let touched = 0;
  for (const f of ['HEAD', 'index', path.join('logs', 'HEAD')]) { try { touched = Math.max(touched, gitTouched(path.join(gd.out, f))); } catch (_) {} }
  return { git: true, mainCheckout, branch, merged, touched, gitDir: gd.ok ? gd.out : null };
}

/** Why a heavy-run lock keeps a worktree, or null. */
const lockWhy = (locks, wt) => (locks.untreed ? 'a heavy-run lock records no tree'
  : locks.trees.some((t) => t === norm(wt) || t.startsWith(norm(wt) + path.sep.toLowerCase())) ? 'a heavy-run lock is held in it' : null);
/** (e) The ignored files and folders of a worktree that no build makes again; null when git cannot say, which keeps it. */
function ignoredKept(wt) {
  const r = git(wt, ['ls-files', '--others', '--ignored', '--exclude-standard', '--directory', '-z']);
  if (!r.ok) return null;
  const out = [];
  const look = (rel) => {   // git names a folder once when everything in it is ignored, so a rebuilt folder can sit deeper than the name
    const p = path.join(wt, rel);
    if (out.length >= 20 || /(^|\/)(node_modules|__pycache__|src-tauri\/gen|Thumbs\.db|desktop\.ini|\.DS_Store)$|\.pyc$/i.test(rel) || fs.existsSync(path.join(p, 'CMakeCache.txt'))) return;
    if (isCargoTarget(p)) { let n; try { n = notCargos(p); } catch (_) { n = '(it could not be read)'; } if (n) out.push(rel + '/' + n); return; }
    let es = null; try { if (fs.lstatSync(p).isDirectory()) es = fs.readdirSync(p); } catch (e) { if (e.code === 'ENOENT') return; }
    if (es) for (const n of es) look(rel + '/' + n); else out.push(rel);
  };
  for (const x of r.out.split('\0').filter(Boolean)) look(x.replace(/\/$/, ''));
  return out;
}
/** (e) How many commits only a linked worktree's own history names (its reflog, its own refs, ORIG_HEAD and the like), held by no branch, tag or
 *  remote: removing the worktree deletes that history, and git may then tidy them away. A commit already gone is not counted. null when it cannot
 *  be read, which keeps the worktree. */
function ownOnly(wt, gitDir) {
  if (!gitDir || !fs.existsSync(path.join(gitDir, 'commondir'))) return null;   // not a linked worktree
  const ids = new Set();
  const read = (f) => { for (const m of fs.readFileSync(f, 'utf8').matchAll(/^([0-9a-f]{40,64})(?: ([0-9a-f]{40,64}))?/gm)) for (const id of m.slice(1)) if (id && !/^0+$/.test(id)) ids.add(id); };   // a reflog line names the commit before and the one after
  const walk = (dir) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isDirectory()) walk(p); else read(p); } };
  try {
    for (const n of fs.readdirSync(gitDir)) if (/^[A-Z_]*HEAD$/.test(n)) read(path.join(gitDir, n)); else if (n === 'logs' || n === 'refs') walk(path.join(gitDir, n));
  } catch (_) { return null; }
  if (!ids.size) return 0;
  const r = git(wt, ['rev-list', '--count', '--ignore-missing', '--stdin', '--not', '--branches', '--tags', '--remotes'], [...ids].join('\n') + '\n');
  return r.ok && /^\d+$/.test(r.out) ? Number(r.out) : null;
}
/** (e) The first thing in a linked worktree's own git folder that git does not normally keep there, by name, or null. A stopped rebase, merge or am
 *  holds the only copy of an edit or a patch in such a thing, and git still calls the worktree clean. Unreadable counts as unusual. */
function oddInGit(gitDir) {
  const look = (dir, rel) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const name = rel + e.name;
      if (!e.isDirectory()) { if (!GIT_OWN.test(name)) return name; continue; }
      if (!GIT_OWN_DIRS.has(name)) return name;
      const inside = look(path.join(dir, e.name), name + '/'); if (inside) return inside;
    }
    return null;
  };
  try { return look(gitDir, ''); } catch (_) { return '(it could not be read)'; }
}
/** (e) Whether git was told not to look at a file that is on disk (assume-unchanged, skip-worktree): it calls an edit there clean. Unreadable counts. */
function unwatched(wt) {
  const r = git(wt, ['ls-files', '-v', '-z']);
  const there = (p) => { try { return fs.lstatSync(p, { throwIfNoEntry: false }) !== undefined; } catch (_) { return true; } };
  return !r.ok || r.out.split('\0').some((l) => /^[a-z]/.test(l) || (l[0] === 'S' && there(path.join(wt, l.slice(2)))));
}
/** (e) What a worktree's removal needs: worktreeFacts, plus HEAD, whether it is clean (untracked files count), its ignored files, and how many of
 *  its patches are NOT in main (`git cherry main HEAD`: a '+' line; null when git cannot say, which keeps it), and how many of its commits are
 *  only here (`onlyHere`: in neither main nor any remote branch; cherry never counts a merge; `ownOnly`, above), and `odd`, above. Unreadable to git: { git: false }. */
function removalFacts(wt) {
  const f = worktreeFacts(wt);
  if (!f.git) return f;
  const head = git(wt, ['rev-parse', 'HEAD']).out;
  const st = git(wt, ['-c', 'core.fsmonitor=false', '--no-optional-locks', 'status', '--porcelain', '--untracked-files=all']);   // --no-optional-locks: a plain status REWRITES the index, which made every worktree young to the next run
  const ch = f.branch ? git(wt, ['cherry', f.branch, 'HEAD']) : { ok: false, out: '' };
  const unlanded = ch.ok ? ch.out.split('\n').filter((l) => l.startsWith('+')).length : null;
  const only = f.branch ? git(wt, ['rev-list', '--count', 'HEAD', '--not', f.branch, '--remotes']) : { ok: false };
  const onlyHere = only.ok && /^\d+$/.test(only.out) ? Number(only.out) : null;
  return { ...f, onlyHere, ownOnly: ownOnly(wt, f.gitDir), odd: oddInGit(f.gitDir), head, clean: st.ok && st.out === '' && !unwatched(wt), unlanded, ignored: ignoredKept(wt) };
}
/** (e) The worktrees git knows of in a repository: [{ path, head, branch }], the main checkout first, as git lists it. */
function listWorktrees(repo) {
  const r = git(repo, ['worktree', 'list', '--porcelain']);
  if (!r.ok) return [];
  return r.out.split(/\n\s*\n/).map((b) => {
    const w = ((b.match(/^worktree (.+)$/m) || [])[1] || '').trim();   // git prints forward slashes; resolved to the native form the rest of the janitor compares
    return { path: w ? path.resolve(w) : '', head: (b.match(/^HEAD (\w+)$/m) || [])[1] || null, branch: (b.match(/^branch refs\/heads\/(.+)$/m) || [])[1] || null };
  }).filter((x) => x.path);
}
const slashes = (t) => String(t).toLowerCase().replace(/\\+/g, '/');
/** Where somebody WORKED, from the transcripts (IN USE, above): { text: one use a line, lower-cased, every backslash run a '/', unread: a
 *  transcript that could not be read, or null }. With `since`: only what was done since then. */
function paneUses(projectsDir, atticDir, now, since = null) {
  const uses = new Set(); let unread = null;
  const file = (f, from) => {
    for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
      if (!line.includes('"cwd"') && !line.includes('tool_use')) continue;
      let j; try { j = JSON.parse(line); } catch (_) { uses.add(line); continue; }   // a line half written now: all of it counts
      if (Date.parse(j.timestamp) < from) continue;   // no time on it: it counts
      if (typeof j.cwd === 'string') uses.add(j.cwd);
      const c = j.type === 'assistant' && j.message && Array.isArray(j.message.content) ? j.message.content : [];
      for (const x of c) if (x && x.type === 'tool_use' && x.input) for (const k of ['command', 'file_path', 'notebook_path', 'path']) if (typeof x.input[k] === 'string') uses.add(x.input[k]);
    }
  };
  const walk = (dir, written, from, must) => {
    let es; try { es = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { if (must || e.code !== 'ENOENT') unread = dir; return; }
    for (const e of es) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { walk(p, written, from); continue; }   // a helper's thread sits in <session>/subagents
      if (!e.isFile() || !e.name.endsWith('.jsonl')) continue;
      try { if (fs.statSync(p).mtimeMs >= written) file(p, from); } catch (err) { if (err.code !== 'ENOENT') unread = p; }   // gone: it went to the attic, read next
    }
  };
  if (projectsDir) walk(projectsDir, since === null ? now - THREAD_IDLE : since, since === null ? -Infinity : since, true);
  if (atticDir) walk(atticDir, since === null ? now - REMOVE_MIN_IDLE : since, since === null ? now - REMOVE_MIN_IDLE : since);
  return { text: slashes([...uses].join('\n')), unread };
}
/** Why somebody's work keeps `p`, or null: a seat's own folder is p or inside it, or a use names `lap` (whole, or as the start of a pattern
 *  or a name built in the shell: a-d7*, a-d7$n). */
function inUse(p, lap, paneDirs, uses) {
  if ((paneDirs || []).some((d) => norm(d) === norm(p) || within(d, p))) return 'a live pane is working in it';
  if (uses.unread) return 'a transcript could not be read, so who works in it is not known';
  return mentions(uses.text, lap) ? 'a live pane is working in it' : null;
}
/** Does the text name this folder: whole, or as the start of a pattern or of a name built in the shell? */
function mentions(text, folder) {
  const name = folder.toLowerCase();
  if (names(text, name)) return true;
  for (const m of text.matchAll(/(?:^|[^a-z0-9._-])([a-z0-9][a-z0-9._-]{3,})[*?${]/gm)) if (name.startsWith(m[1])) return true;
  return false;
}
/** What the open laps say: { text: their graphs, orders and hand-backs, unread: a paper that did not read, or null }. A lap is open while a hand-back
 *  its graph names is not in the room's checkout; until it lands, that hand-back is looked for in every checkout under the scratch root. */
function openWork(o, now) {
  const out = []; let t;
  if (!o.dataDir || !o.room) return { text: '', unread: null };
  const file = path.join(o.dataDir, 'graph-registry.jsonl');
  try { t = fs.readFileSync(file, 'utf8'); } catch (e) { return { text: '', unread: e.code === 'ENOENT' ? null : file }; }
  const read = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch (e) { if (e.code === 'ENOENT') return ''; throw e; } }, last = new Map();
  let at = file;
  try {
    for (const l of t.split('\n').filter((x) => x.trim())) { const x = JSON.parse(l); last.set(x.lap, x); }
    const recent = [...last.values()].filter((x) => now - x.at < OPEN_DAYS), tops = recent.length ? safeDirs(o.scratchDir) : [];
    for (const x of recent) {
      at = path.resolve(o.room, x.path); const text = fs.readFileSync(at, 'utf8'), nodes = JSON.parse(text).nodes;
      if (nodes.every((n) => fs.existsSync(path.resolve(o.room, n.handback)))) continue;
      out.push(text);
      for (const n of nodes) for (const p of [path.resolve(o.room, n.packet), path.resolve(o.room, n.handback), ...tops.map((d) => path.join(d, n.handback))]) { at = p; out.push(read(p)); }
    }
  } catch (_) { return { text: '', unread: at }; }
  return { text: slashes(out.join('\n')), unread: null };
}
/** Why an open lap keeps the folder of this name, or null. A run in a shared folder is kept by that folder's name too. */
const openFolder = (o, open, d, name) => openWhy(open, name) || (sharedFolders(o).some((x) => norm(x) === norm(d)) ? openWhy(open, path.basename(path.dirname(d))) : null);
const openWhy = (open, name) => (open.unread ? 'an open lap\'s paper could not be read' : mentions(open.text, name) ? 'an open lap names it' : null);

/** The real roots. Every one can be replaced (the tests run on fake trees, never the real disk). */
function defaults() {
  let scratch = null; try { scratch = require('./scratch.js').scratchRoot(); } catch (_) {}
  let dataDir = null; try { dataDir = require('./state-manifest.js').dataDir(); } catch (_) {}
  const tmp = os.tmpdir();
  // the LIVE room's exo_memory (room_path names its BOOT.md) as well as this checkout's: run from a worktree, this checkout's is an older
  // snapshot, and a citation added since would be missed (and the cited log moved)
  const exo = [path.join(REPO, 'exo_memory')];
  const cfg = config();
  if (cfg.room_path) exo.push(path.dirname(String(cfg.room_path)));
  return {
    tempDirs: [tmp, scratch].filter((d, i, a) => d && a.findIndex((x) => x && norm(x) === norm(d)) === i),
    claudeTemp: path.join(tmp, 'claude'),
    // D287-e2: the two roots that are THIS machine's, read from its config, never written into the code (portable-paths): an env override, then
    // ~/.consonance.json. Neither set: that class is not run, and the report says so and names the key (it degrades loudly, never to a guess).
    worktreesDir: setting('CONSONANCE_WORKTREES', 'worktrees_dir', cfg),
    worktreesDirs: listSetting('CONSONANCE_WORKTREES_DIRS', 'worktrees_dirs', cfg, setting('CONSONANCE_WORKTREES', 'worktrees_dir', cfg)),
    room: cfg.room_path ? path.resolve(String(cfg.room_path), '..', '..') : null, waysBack: setting('CONSONANCE_WAYS_BACK', 'ways_back_dir', cfg), appDir: process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'T-180 Track Builder') : null,
    repo: REPO, exo: exo.filter((d, i, a) => a.findIndex((x) => norm(x) === norm(d)) === i), dataDir,
    archiveRoot: setting('CONSONANCE_ARCHIVE', 'archive_dir', cfg),
    // L363 (f)(g): the store and the laps are under the scratch root; N is store_days, his to set (unset: STORE_DAYS)
    storeDir: scratch ? path.join(scratch, '.store') : null, scratchDir: scratch, storeDays: setting('CONSONANCE_STORE_DAYS', 'store_days', cfg),
    mainCheckouts: [REPO],
    // (e): the repositories whose worktrees are listed for strays; the panes' own folders (instances_dir); the room transcripts read for a path
    worktreeRepos: [REPO],
    paneDirs: safeDirs(setting('CONSONANCE_INSTANCES', 'instances_dir', cfg)),
    claudeProjects: path.join(os.homedir(), '.claude', 'projects'),
    claudeAttic: path.join(os.homedir(), '.claude', 'consonance-attic'),   // where the app sets a seat's thread aside when it starts fresh (sync_launch.rs attic_for)
  };
}
/** A LIST setting: the env override (split on the path delimiter), else the ~/.consonance.json array, else [fallback] (none: []). A value that
 *  is not an array is no folder at all, never a guess; blank entries are dropped. */
function listSetting(env, key, cfg = config(), fallback = null) {
  const e = process.env[env] && String(process.env[env]).trim();
  if (e) return e.split(path.delimiter).map((x) => x.trim()).filter(Boolean);
  if (cfg && cfg[key] != null) return Array.isArray(cfg[key]) ? cfg[key].map((x) => String(x).trim()).filter(Boolean) : [];
  return fallback ? [fallback] : [];
}
/** (e) The owned folders: the list, deduplicated, with every drive root refused (and said in the notes). */
function ownedFolders(list, notes, roots = []) {
  const out = [];
  for (const d of list || []) {
    if (!d) continue;
    const r = path.resolve(d);
    if (norm(r) === norm(path.parse(r).root)) { notes.push(`(e) refuses ${d}: a drive root is never an owned folder (its worktrees are listed as strays)`); continue; }
    if (FORBIDDEN.some((re) => re.test(r))) { notes.push(`(d)(e) refuse ${d}: the keeper's own folders are never the janitor's`); continue; }
    if (standing(r, roots)) { notes.push(`(d)(e) refuse ${d}: the benches and the shared builds are never the janitor's`); continue; }
    if (!out.some((x) => norm(x) === norm(r))) out.push(r);
  }
  return out;
}

/** ~/.consonance.json, parsed loosely (a BOM is tolerated); {} when absent or unreadable. */
function config() {
  try { return JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^﻿/, '')) || {}; } catch (_) { return {}; }
}
/** An env override, else a ~/.consonance.json key, else null (the transcript-watch.js dataDir() shape). */
function setting(env, key, cfg = config()) {
  const e = process.env[env] && String(process.env[env]).trim();
  if (e) return e;
  const v = cfg && cfg[key] != null ? String(cfg[key]).trim() : '';
  return v || null;
}

/** Throws unless `p` may be acted on by class `cls` under `root`. The last line of defence: every act calls it again. */
function assertSafe(p, root, roots = []) {
  const a = path.resolve(p);
  if (!path.isAbsolute(a) || norm(a) === norm(path.parse(a).root)) throw new Error(`janitor: refusing ${a}: a drive root`);
  if (driveOf(a) === 'D:\\') throw new Error(`janitor: refusing ${a}: D: is the USB stick`);
  if (FORBIDDEN.some((re) => re.test(a))) throw new Error(`janitor: refusing ${a}: the keeper's own folders are never a class`);
  if (standing(a, roots)) throw new Error(`janitor: refusing ${a}: the benches and the shared builds are never the janitor's`);
  if (!within(a, root)) throw new Error(`janitor: refusing ${a}: not under its class root ${root}`);
  const link = throughLink(a, root);
  if (link) throw new Error(`janitor: refusing ${a}: ${link} is a link, and the act would happen where it points`);
}

/** Why a build folder outside any worktree stays, or null. Asked by the plan and again by the act. */
function looseWhy(t, folder, lap, locks) {
  const held = lockWhy(locks, path.join(folder, lap));
  if (held) return held;
  if (!isCargoTarget(t)) return 'no marker of cargo\'s in it';
  return strangerWhy(t);
}

/** The plan: every candidate of every class, what would happen to it, and what is kept and why. Changes nothing. */
function plan(opts = {}) {
  const o = { ...defaults(), ...opts }, now = o.now !== undefined ? o.now : Date.now();
  const out = { at: new Date(now).toISOString(), classes: { a: [], b: [], c: [], d: [], e: [], f: [] }, kept: { a: {}, b: {}, c: {}, d: {}, e: {}, f: {} }, strays: [], ignored: [], odd: [], locked: null, unmatched: {}, notes: [], held: [], idle: [], unlapped: [], archive: [], archiveKept: {}, ours: [] };
  const keep = (cls, why, p) => { (out.kept[cls][why] = out.kept[cls][why] || []).push(p); };
  // L363 C: asked last, of a candidate every other rule would act on, so `held` lists exactly what a hold saved
  const onHold = (cls, p) => { const h = holdOf(p); if (!h) return false; keep(cls, 'a hold', p); out.held.push({ cls, path: p, why: h.why, lap: h.lap, where: h.where }); return true; };

  if (!o.archiveRoot) out.notes.push('(b) moves nothing: no archive is configured. Set archive_dir in ~/.consonance.json (or CONSONANCE_ARCHIVE) to the folder logs are moved to.');
  if (!o.worktreesDir && !o.onlyOutputs) out.notes.push('(d) is not run, nor (e): no worktrees folder is configured. Set worktrees_dir in ~/.consonance.json (or CONSONANCE_WORKTREES).');

  // (a) TEMP
  const prefixes = o.prefixes || sourcePrefixes(o.repo);
  for (const root of o.tempDirs) {
    let es; try { es = fs.readdirSync(root, { withFileTypes: true }); } catch (_) { continue; }
    for (const e of es) {
      const p = path.join(root, e.name);
      if (e.isSymbolicLink()) { if (roomTempName(e.name, prefixes)) keep('a', 'a link', p); continue; }
      if (!e.isDirectory()) continue;
      if (!roomTempName(e.name.replace(ASIDE, ''), prefixes) && !isProfile(p)) { const k = (e.name.match(/^(.*?[-_])[A-Za-z0-9]{6,}$/) || [, e.name])[1]; out.unmatched[k] = (out.unmatched[k] || 0) + 1; continue; }
      let top; try { top = fs.statSync(p).mtimeMs; } catch (_) { continue; }
      if (now - top < tempAge(p)) { keep('a', 'young', p); continue; }
      const s = survey(p);
      if (s.links) { keep('a', 'a link inside', p); continue; }
      if (now - s.newest < tempAge(p)) { keep('a', 'young', p); continue; }
      let open = true; try { open = browserIn(p); } catch (_) { /* unreadable: kept */ }
      if (open) { keep('a', 'a browser has it open', p); continue; }
      if (onHold('a', p)) continue;
      out.classes.a.push({ path: p, root, bytes: s.bytes, newest: s.newest, act: 'delete' });
    }
  }

  // (b) LOGS
  const day = out.at.slice(0, 10);
  let cited = null;
  for (const proj of safeDirs(o.claudeTemp).filter((d) => ROOM_PROJECT.test(path.basename(d)))) for (const sess of safeDirs(proj)) {
    const tasks = path.join(sess, 'tasks');
    let es; try { es = fs.readdirSync(tasks, { withFileTypes: true }); } catch (_) { continue; }
    for (const e of es) {
      if (!e.isFile()) continue;
      const p = path.join(tasks, e.name);
      let st; try { st = fs.statSync(p); } catch (_) { continue; }
      if (now - st.mtimeMs < LOG_MIN_AGE) { keep('b', 'young', p); continue; }
      if (cited === null) cited = citedTokens(o.exo);
      const id = e.name.replace(/\.[^.]*$/, '');
      if (cited.has(id)) { keep('b', 'cited in exo_memory', p); continue; }
      if (!o.archiveRoot) { keep('b', 'no archive configured', p); continue; }
      if (!archiveReady(o.archiveRoot)) { keep('b', 'no archive drive', p); continue; }
      if (onHold('b', p)) continue;
      out.classes.b.push({ path: p, root: o.claudeTemp, bytes: st.size, newest: st.mtimeMs, act: 'move', to: path.join(o.archiveRoot, day, path.relative(o.claudeTemp, p)) });
    }
  }

  // (c) SCRATCH
  for (const proj of safeDirs(o.claudeTemp).filter((d) => ROOM_PROJECT.test(path.basename(d)))) for (const sess of safeDirs(proj)) {
    const pad = path.join(sess, 'scratchpad');
    for (const t of findTargets(pad)) {
      const s = survey(t);
      if (s.links) { keep('c', 'a link inside', t); continue; }
      if (now - s.newest < SCRATCH_MIN_IDLE) { keep('c', 'young', t); continue; }
      if (onHold('c', t)) continue;
      out.classes.c.push({ path: t, root: pad, bytes: s.bytes, newest: s.newest, act: 'delete' });
    }
  }

  // (e) WORKTREE REMOVED: the worktree itself. The cheap questions first: git status and the walk of its files are asked only of what is left.
  const locks = heldLocks(o), roots = standingRoots(o);
  if (locks.untreed) out.locked = 'a heavy-run lock records no tree';   // what this plan saw when it decided, not what stands when its list is written
  let used = null;
  const uses = () => (used = used || (o.paneText ? { text: slashes(o.paneText()), unread: null } : paneUses(o.claudeProjects, o.claudeAttic, now)));
  const open = openWork(o, now), openFor = (p, name) => (underScratch(o, p) ? openWhy(open, name) : null);   // only what is ours to take there: elsewhere the older rules stand
  const owned = ownedFolders(o.worktreesDirs || (o.worktreesDir ? [o.worktreesDir] : []), out.notes, roots);
  const work = new Map(), workIn = (folder) => { if (!work.has(folder)) work.set(folder, findWork(folder, (p) => standing(p, roots))); return work.get(folder); };
  const going = new Set();
  for (const folder of owned) for (const { path: wt, lap } of workIn(folder).worktrees) {
    let s = null;
    const before = lockWhy(locks, wt) || openFor(wt, lap) || inUse(wt, lap, o.paneDirs, uses()) || (o.askUntil && Date.now() > o.askUntil ? 'not asked in this short run' : null);
    const f = before ? null : (o.removalFacts || removalFacts)(wt);
    const why = before ? before
      : !f.git ? 'not a git worktree'
      : o.mainCheckouts.concat(f.mainCheckout ? [f.mainCheckout] : []).some((m) => norm(m) === norm(wt)) ? 'a main checkout'
      : !f.clean ? 'not clean'
      : unlandedStays(f) ? 'patches not in main'
      : f.onlyHere !== 0 ? 'a commit only on this machine'
      : f.ownOnly !== 0 ? 'a commit only its own history names'
      : f.odd !== null ? ODD
      : (s = survey(wt)).links ? 'a link inside'
      : now - Math.max(s.newest, f.touched || 0) < removeIdle(f) ? 'young'
      : null;
    if (why) { keep('e', why, wt); if (why === ODD) out.odd.push({ path: wt, name: f.odd }); continue; }
    if (onHold('e', wt)) continue;
    if (!f.ignored || f.ignored.length) { keep('e', 'ignored files git would delete with it', wt); out.ignored.push({ path: wt, files: f.ignored || ['(git could not list them)'] }); continue; }
    going.add(wt);
    out.classes.e.push({ path: wt, root: folder, lap, bytes: s.bytes, newest: Math.max(s.newest, f.touched || 0), act: 'remove', main: f.mainCheckout, head: f.head });
  }

  out.classes.e.sort((a, b) => b.bytes - a.bytes);   // largest first: a night can run out of time

  // (d) BUILDS: cargo's folders in the worktrees that stay, and the ones that stand outside any worktree
  const idleBuild = (t, x, touched = 0) => {
    const s = survey(t);
    if (s.links) { keep('d', 'a link inside', t); return; }
    const newest = Math.max(s.newest, touched);
    if (now - newest < WORKTREE_MIN_IDLE) { keep('d', 'young', t); return; }
    if (onHold('d', t)) return;
    const other = strangerWhy(t);   // after the hold, whose own file is a stranger too
    if (other) { keep('d', other, t); return; }
    out.classes.d.push({ path: t, ...x, bytes: s.bytes, newest, act: 'delete' });
  };
  for (const folder of ownedFolders([o.worktreesDir, ...(o.worktreesDirs || [])], [], roots)) {
    if (!o.onlyOutputs) for (const { path: wt, lap } of workIn(folder).worktrees) {
      if (going.has(wt)) continue;   // it goes with its worktree, and is counted there
      const targets = findTargets(wt, 4);
      if (!targets.length) continue;
      const before = lockWhy(locks, wt) || openFor(wt, lap) || inUse(wt, lap, o.paneDirs, uses());
      const f = before ? null : (o.worktreeFacts || worktreeFacts)(wt);
      const why = before ? before
        : !f.git ? 'not a git worktree'
        : o.mainCheckouts.concat(f.mainCheckout ? [f.mainCheckout] : []).some((m) => norm(m) === norm(wt)) ? 'a main checkout'
        : !f.merged ? 'HEAD is not in main'
        : null;
      for (const t of targets) if (why) keep('d', why, t); else idleBuild(t, { root: wt, lap }, f.touched || 0);
    }
    for (const { path: t, lap } of workIn(folder).builds) {
      const why = looseWhy(t, folder, lap, locks) || openFor(t, lap) || inUse(t, lap, o.paneDirs, uses());
      if (why) keep('d', why, t); else idleBuild(t, { root: folder, lap, loose: true });
    }
  }

  for (const repo of o.worktreeRepos || []) for (const w of listWorktrees(repo).slice(1)) {
    if (owned.some((d) => within(w.path, d))) continue;
    out.strays.push(w);
  }

  // (f) STORE
  const store = storeFacts(o, now);
  if (store.not) out.notes.push('(f) is not run: ' + store.not);
  else for (const sub of safeDirs(o.storeDir).filter((d) => /^[0-9a-f]{2}$/.test(path.basename(d)))) {
    let es; try { es = fs.readdirSync(sub, { withFileTypes: true }); } catch (_) { continue; }
    for (const e of es) {
      if (!e.isFile() || !BLOB_NAME.test(e.name) || !e.name.startsWith(path.basename(sub))) continue;
      const p = path.join(sub, e.name);
      let st; try { st = fs.statSync(p); } catch (_) { continue; }
      if (st.nlink > 1) { keep('f', 'linked', p); continue; }
      if (store.named.has(e.name)) { keep('f', 'named by a seal younger than ' + store.days + ' days', p); continue; }
      if (now - blobChanged(st) < STORE_MIN_IDLE) { keep('f', 'young', p); continue; }
      if (onHold('f', p)) continue;
      out.classes.f.push({ path: p, root: o.storeDir, bytes: st.size, newest: blobChanged(st), act: 'delete', sha256: e.name });
    }
  }

  // (g) IDLE: listed only, never a class
  const surveyed = new Map(), look = (d) => { if (!surveyed.has(d)) surveyed.set(d, survey(d)); return surveyed.get(d); };
  if (!o.onlyOutputs) for (const d of safeDirs(o.scratchDir).filter((x) => !path.basename(x).startsWith('.'))) {
    const r = readLap(d);
    if (r.state === 'none') {   // no LAP.json: listed by the seat letter its name starts with (librarian 03:50Z: the ring names only the last 24 h)
      const owner = (path.basename(d).match(UNLAPPED_OWNER) || [])[1];
      if (!owner) continue;
      const s = look(d);
      if (now - s.newest >= LAP_IDLE) out.unlapped.push({ path: d, owner: owner.toUpperCase(), bytes: s.bytes, newest: s.newest });
      continue;
    }
    if (r.state !== 'ok' || (r.record.state || 'open') !== 'open') continue;
    const s = look(d);
    if (now - s.newest < LAP_IDLE) continue;
    out.idle.push({ path: d, pane: String(r.record.pane || '?'), lap: r.record.lap || null, bytes: s.bytes, newest: s.newest });
  }

  // THE ARCHIVE: moved, never deleted
  let not = archiveNot(o), room = 0, carries = '';
  if (!not) try { room = freeBytes(o, o.archiveRoot) - ARCHIVE_ROOM; carries = carryText(o.exo); } catch (e) { not = e.message; }
  if (not) { out.notes.push('the archive is not run: ' + not); if (/heavy-run\.hold/.test(not)) out.locked = out.locked || 'heavy-run.hold stands'; }
  else {
    const consider = (d, kind, name, idle, to) => {
      const s = look(d), output = kind === 'output'; let git = null;
      try { git = s.links || now - s.newest < idle ? null : gitKnown(d); } catch (_) { git = d; }   // unreadable: kept
      const why = now - s.newest < idle ? 'young'
        : s.links ? 'a link inside'
        : git ? 'a checkout git still knows'
        : !output && names(carries, name) ? 'named in a carry'
        : lockWhy(locks, d) || openFolder(o, open, d, name) || visitWhy(o, d) || (output ? null : inUse(d, name, o.paneDirs, uses()))
        || (s.bytes > room ? 'no room on the archive drive' : null);
      if (why) { (out.archiveKept[why] = out.archiveKept[why] || []).push({ path: d, bytes: s.bytes }); return; }
      const h = holdOf(d);
      if (h) { (out.archiveKept['a hold'] = out.archiveKept['a hold'] || []).push({ path: d, bytes: s.bytes }); out.held.push({ cls: 'archive', path: d, why: h.why, lap: h.lap, where: h.where }); return; }
      out.archive.push({ path: d, kind, name, bytes: s.bytes, files: s.files, newest: s.newest, idle, to });
    };
    for (const d of buildFolders(o)) consider(d, 'build', '.build/' + path.basename(d), BUILD_IDLE, path.join(o.archiveRoot, day + BUILDS_TO));
    for (const d of lapFolders(o)) { const output = OUTPUT.test(path.basename(d)); consider(d, output ? 'output' : 'lap', path.basename(d), output ? OUTPUT_IDLE : FINISHED_IDLE, path.join(o.archiveRoot, 'laps')); }
    for (const d of sharedFolders(o)) consider(d, 'output', path.basename(d), OUTPUT_IDLE, path.join(o.archiveRoot, path.basename(path.dirname(d))));
    out.archive.sort((a, b) => b.bytes - a.bytes);
    out.classes.d = out.classes.d.filter((x) => !out.archive.some((y) => within(x.path, y.path)));   // it goes with its folder: taken out first, it would make the folder young again, and it would stay
  }
  out.ours = [...buildFolders(o), ...lapFolders(o), ...sharedFolders(o)].map((d) => ({ path: d, bytes: look(d).bytes })).sort((a, b) => b.bytes - a.bytes);

  out.total = Object.values(out.classes).flat().reduce((a, x) => a + x.bytes, 0);
  return out;
}

// THE FIRST NIGHT (D849). Nothing under the scratch root is removed, and nothing is moved to the archive, until somebody has read the list of what
// would go and said so: `--rehearse` writes the list (a night with no such word writes it too), `--read <who>` marks it read, once. The mark holds the
// list's sha256 and the folders it was made for; a mark that does not read, or was made for another scratch root or archive, is no mark.
const LIST = 'janitor-rehearsal.json', READ = 'janitor-read.json';
const sha256 = (t) => require('crypto').createHash('sha256').update(t).digest('hex');
/** Has the list been read, for this scratch root and this archive? */
function wasRead(o) {
  if (!o.dataDir) return false;
  let m; try { m = JSON.parse(fs.readFileSync(path.join(o.dataDir, READ), 'utf8')); } catch (_) { return false; }
  return !!(m && m.read_by && m.sha256 && m.rules === RULES && m.scratch && m.archive && o.scratchDir && o.archiveRoot && norm(m.scratch) === norm(o.scratchDir) && norm(m.archive) === norm(o.archiveRoot));
}
const underScratch = (o, p) => !!o.scratchDir && within(p, o.scratchDir);
/** The plan as this night may act on it: until the list has been read, without the archive and without (d) and (e) under the scratch root. */
function firstNight(p, opts = {}) {
  const o = { ...defaults(), ...opts };
  if (wasRead(o)) return { plan: p, waiting: null };
  const mine = [...p.classes.d, ...p.classes.e].filter((x) => underScratch(o, x.path)), sum = (xs) => +gb(xs.reduce((a, x) => a + x.bytes, 0));
  return { plan: { ...p, classes: { ...p.classes, d: p.classes.d.filter((x) => !mine.includes(x)), e: p.classes.e.filter((x) => !mine.includes(x)) }, archive: [] },
    waiting: mine.length + p.archive.length ? { list: o.dataDir ? path.join(o.dataDir, LIST) : null, remove: mine.length, remove_gb: sum(mine), move: p.archive.length, move_gb: sum(p.archive) } : null };
}
/** The whole list: what goes, where to, how much, and what stays and why. */
function listOf(p, opts = {}) {
  const o = { ...defaults(), ...opts }, g = (x) => +gb(x.bytes), idle = (x) => Math.floor((Date.parse(p.at) - x.newest) / DAY), sum = (xs) => +gb(xs.reduce((a, x) => a + x.bytes, 0));
  const ways = waysPlan(o);
  return { at: p.at, rules: RULES, locked: p.locked || null, scratch: o.scratchDir, archive: o.archiveRoot, owned: o.worktreesDirs || [o.worktreesDir], free_gb: o.scratchDir ? +gb(freeBytes(o, o.scratchDir)) : null,
    sums: { remove_worktrees: { n: p.classes.e.length, gb: sum(p.classes.e) }, remove_builds: { n: p.classes.d.length, gb: sum(p.classes.d) }, move: { n: p.archive.length, gb: sum(p.archive) }, ways_back: { copy: ways.copy.length, leave_the_app: ways.leave.length, gb: sum(ways.leave) }, other: Object.fromEntries(['a', 'b', 'c', 'f'].map((k) => [k, { n: p.classes[k].length, gb: sum(p.classes[k]) }])) },
    remove_worktrees: p.classes.e.map((x) => ({ path: x.path, gb: g(x), idle_days: idle(x), head: x.head, repo: x.main })), remove_builds: p.classes.d.map((x) => ({ path: x.path, gb: g(x), idle_days: idle(x) })),
    move: p.archive.map((x) => ({ path: x.path, to: x.to, gb: g(x), idle_days: idle(x) })),
    ways_back: { to: o.waysBack, copy: ways.copy.map((x) => x.path), leave_the_app: ways.leave.map((x) => x.path) },
    stays: { worktrees: p.kept.e, builds: p.kept.d, folders: Object.fromEntries(Object.entries(p.archiveKept).map(([k, v]) => [k, v.map((x) => ({ path: x.path, gb: g(x) }))])), ignored_files: p.ignored, odd: p.odd, held: p.held }, notes: p.notes };
}
function writeList(p, opts = {}) {
  const o = { ...defaults(), ...opts }; if (!o.dataDir) throw new Error('janitor: no data folder to write the list in');
  const f = path.join(o.dataDir, LIST); fs.writeFileSync(f, JSON.stringify(listOf(p, o), null, 1) + '\n'); return f;
}
/** Mark the list read. -> the mark. Throws where there is no list, or nobody is named. */
function markRead(who, opts = {}) {
  const o = { ...defaults(), ...opts };
  if (!who || !/^[\w][\w .-]*$/.test(who)) throw new Error('janitor: --read needs the name of who read the list');
  const f = path.join(o.dataDir, LIST); let text; try { text = fs.readFileSync(f, 'utf8'); } catch (e) { throw new Error('janitor: there is no list to have read (' + f + '): run --rehearse first'); }
  const l = JSON.parse(text);
  if (l.locked) throw new Error('janitor: that list was made while ' + l.locked + ', so it keeps everything and shows nothing of what would go: run --rehearse again');
  const mark = { read_by: who, at: new Date(o.now !== undefined ? o.now : Date.now()).toISOString(), rules: l.rules, list: f, sha256: sha256(text), list_at: l.at, scratch: l.scratch, archive: l.archive, sums: l.sums };
  fs.writeFileSync(path.join(o.dataDir, READ), JSON.stringify(mark, null, 1) + '\n'); return mark;
}

const BUILDS_TO = '-build-folders';
const buildFolders = (o) => (o.scratchDir && !o.onlyOutputs ? safeDirs(path.join(o.scratchDir, '.build')).filter((d) => !ASIDE.test(d)) : []);
/** The laps' own folders at the top of the scratch root: a LAP.json, or a seat's letter in front; never a standing folder, never one moved aside. */
const lapFolders = (o) => safeDirs(o.scratchDir).filter((d) => { const n = path.basename(d); return !n.startsWith('.') && !ASIDE.test(n) && (!o.onlyOutputs || OUTPUT.test(n)) && !standing(d, standingRoots(o)) && (UNLAPPED_OWNER.test(n) || readLap(d).state !== 'none'); });
/** The runs in the shared folders (SHARED) of the scratch root. */
const sharedFolders = (o) => (o.scratchDir ? SHARED.flatMap((n) => safeDirs(path.join(o.scratchDir, n))).filter((d) => !ASIDE.test(d)) : []);
/** Why a run in a shared folder stays, or null: its own state says it is not over (his files are still to be put back from it), or does not read. */
function visitWhy(o, d) {
  if (!sharedFolders(o).some((x) => norm(x) === norm(d))) return null;
  try { return JSON.parse(fs.readFileSync(path.join(d, 'state.json'), 'utf8')).phase === 'done' ? null : 'a visit that is not over'; } catch (_) { return 'a visit whose state does not read'; }
}
/** (e) Work that is not in main keeps a checkout, unless every commit of it is on a remote; that one waits longer. */
const unlandedStays = (f) => f.unlanded !== 0 && !(f.unlanded > 0 && f.onlyHere === 0);
const removeIdle = (f) => (f.unlanded ? PUSHED_IDLE : REMOVE_MIN_IDLE);
/** Does the text name this folder, whole? */
const names = (text, name) => new RegExp('(^|[^a-z0-9._-])' + name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![a-z0-9_-])', 'm').test(text);
/** Every seat's carry (exo_memory/pinned/*.md) as one text. A carry that cannot be read throws: what it names is not known. */
function carryText(exo) {
  const out = [];
  for (const d of [].concat(exo || [])) {
    let ns; try { ns = fs.readdirSync(path.join(d, 'pinned')); } catch (e) { if (e.code === 'ENOENT') continue; throw e; }
    for (const n of ns) if (n.endsWith('.md')) out.push(fs.readFileSync(path.join(d, 'pinned', n), 'utf8'));
  }
  return slashes(out.join('\n'));
}
/** Free bytes on the drive p stands on. */
function freeBytes(o, p) { if (o.free) return o.free(p); const s = fs.statfsSync(p); return s.bavail * s.bsize; }
/** Why nothing may be moved to the archive now, or null. */
function archiveNot(o) {
  if (!o.scratchDir) return 'no scratch root.';
  if (!o.dataDir) return 'no data folder for its ledger, and every move is a ledger line.';
  if (!o.archiveRoot) return 'no archive is configured. Set archive_dir in ~/.consonance.json (or CONSONANCE_ARCHIVE).';
  let ok = false; try { ok = fs.statSync(o.archiveRoot).isDirectory(); } catch (_) { ok = false; }
  if (!ok) return 'the archive ' + o.archiveRoot + ' is not there (is its disk plugged in?).';
  return fs.existsSync(path.join(o.dataDir, 'heavy-run.hold')) ? 'heavy-run.hold exists in ' + o.dataDir + '; it stands aside until it is gone.' : null;
}
/** What a run killed in a move left behind, finished or undone (scratch.js settle). -> settle's rows; { dry } only looks. */
function settleArchive(opts = {}, dry = false) {
  const o = { ...defaults(), ...opts };
  if (archiveNot(o)) return [];
  const builds = safeDirs(o.archiveRoot).filter((d) => d.endsWith(BUILDS_TO));
  return [...settle(path.join(o.scratchDir, '.build'), builds, () => true, { dry }), ...settle(o.scratchDir, [path.join(o.archiveRoot, 'laps')], (n) => UNLAPPED_OWNER.test(n), { dry }),
    ...SHARED.flatMap((n) => settle(path.join(o.scratchDir, n), [path.join(o.archiveRoot, n)], () => true, { dry }))];
}
/** Move what the plan put under archive. A folder that cannot be moved stays whole and is said. -> { n, bytes, skipped, errors, moved } */
async function archive(p, opts = {}) {
  const o = { ...defaults(), ...opts }, now = o.now !== undefined ? o.now : Date.now(), clock = o.clock || Date.now, began = o.began !== undefined ? o.began : clock();
  const res = { n: 0, bytes: 0, skipped: [], errors: [], moved: [] };
  const ledger = (line) => fs.appendFileSync(path.join(o.dataDir, 'janitor.jsonl'), JSON.stringify({ at: new Date(now).toISOString(), ...line }) + '\n');
  for (const x of p.archive || []) {
    const skip = (why) => res.skipped.push({ path: x.path, why });
    try {
      const not = archiveNot(o) || (o.aside ? o.aside() : null);
      if (not) { skip(not); continue; }
      if (clock() - began + moveMs(x) > ARCHIVE_TIME) { skip('no time left for it in this run'); continue; }
      const root = x.kind === 'build' ? path.join(o.scratchDir, '.build') : o.scratchDir;
      assertSafe(x.path, root, x.kind === 'build' ? [] : standingRoots(o));
      const s = survey(x.path);
      if (s.links || s.newest !== x.newest || s.files !== x.files || s.bytes !== x.bytes) { skip('changed since the plan'); continue; }
      const busy = lockWhy(heldLocks(o), x.path) || openFolder(o, openWork(o, now), x.path, x.name) || visitWhy(o, x.path) || (x.kind === 'output' ? null : inUse(x.path, x.name, o.paneDirs, o.paneText ? { text: slashes(o.paneText()), unread: null } : paneUses(o.claudeProjects, o.claudeAttic, now, Date.parse(p.at) || null)));
      if (busy) { skip(busy + ' since the plan'); continue; }
      ledger({ archiving: x.path, to: x.to, bytes: x.bytes, files: x.files });
      let r;
      try {
        r = await seal(x.path, { whole: true, leaveLink: x.kind !== 'build', root: o.scratchDir, sealRoot: x.to, dataDir: o.dataDir, now, afterCopy: o.afterCopy,
          adopt: { pane: (path.basename(x.path).match(UNLAPPED_OWNER) || [, path.basename(x.path)])[1].toUpperCase(), lap: path.basename(x.path) } });
      } catch (e) { ledger({ not_archived: x.path, why: e.message }); throw e; }
      ledger({ archived: x.path, to: r.dir, bytes: x.bytes, files: x.files });
      res.n++; res.bytes += x.bytes; res.moved.push({ path: x.path, to: r.dir });
    } catch (e) { if (archiveNot(o) || /is open in a program/.test(e.message)) skip(e.message); else res.errors.push({ path: x.path, error: e.message }); }
  }
  return res;
}
/** The scratch drive under LOW_DISK: { free, largest }, else null. `gone`: the paths moved off it in this run. */
function lowDisk(p, opts = {}, gone = []) {
  const o = { ...defaults(), ...opts };
  if (!o.scratchDir) return null;
  const free = freeBytes(o, o.scratchDir);
  return free >= LOW_DISK ? null : { drive: path.parse(path.resolve(o.scratchDir)).root, free, largest: (p.ours || []).filter((x) => !gone.includes(x.path)).slice(0, 5) };
}
/** Its line in the ledger, unless one was written in the last 20 hours (the task's hour moves with the machine's waking). -> was it written */
function sayLowDisk(low, opts = {}) {
  const o = { ...defaults(), ...opts }, now = o.now !== undefined ? o.now : Date.now();
  if (!low || !o.dataDir) return false;
  const file = path.join(o.dataDir, 'janitor.jsonl');
  let t = ''; try { t = fs.readFileSync(file, 'utf8'); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  for (const l of t.split('\n')) if (l.includes('"low_disk"')) { let j; try { j = JSON.parse(l); } catch (_) { continue; } if (now - Date.parse(j.at) < 20 * 60 * 60 * 1000) return false; }
  fs.appendFileSync(file, JSON.stringify({ at: new Date(now).toISOString(), low_disk: low.drive, free_gb: +gb(low.free), largest: low.largest.map((x) => ({ path: x.path, gb: +gb(x.bytes) })) }) + '\n');
  return true;
}

/** (f): a blob's last change. ctime moves when its link count does (Windows' ChangeTime, POSIX ctime); birthtime is when it was stored. */
const blobChanged = (st) => Math.max(st.mtimeMs || 0, st.ctimeMs || 0, st.birthtimeMs || 0);

/** (f)'s preconditions and the seal names: -> { not: why it is not run } or { days, named: Set of sha256 a seal younger than `days` names }.
 *  Every doubt is a reason not to run: a blob removed on a wrong guess is a hand-back's number gone for good. */
function storeFacts(o, now) {
  const raw = o.storeDays == null || o.storeDays === '' ? STORE_DAYS : o.storeDays;
  const days = typeof raw === 'number' ? raw : /^\d+$/.test(String(raw).trim()) ? Number(String(raw).trim()) : NaN;
  if (!Number.isInteger(days) || days < 1) return { not: 'store_days must be a whole number of days, 1 or more (it is ' + JSON.stringify(raw) + '). Set store_days in ~/.consonance.json (or CONSONANCE_STORE_DAYS).' };
  if (!o.storeDir) return { not: 'no scratch root, so no store.' };
  if (!o.dataDir) return { not: 'no data folder for its ledger, and every removal is a ledger line.' };
  if (fs.existsSync(path.join(o.dataDir, 'heavy-run.hold'))) return { not: 'heavy-run.hold exists in ' + o.dataDir + '; (f) stands aside until it is gone.' };
  if (!o.archiveRoot) return { not: 'no archive is configured, so the seals cannot be read. Set archive_dir in ~/.consonance.json (or CONSONANCE_ARCHIVE).' };
  let ok = false; try { ok = fs.statSync(o.archiveRoot).isDirectory(); } catch (_) { ok = false; }
  if (!ok) return { not: 'the archive ' + o.archiveRoot + ' cannot be read (is its disk plugged in?), so the seals cannot be read.' };
  const laps = path.join(o.archiveRoot, 'laps'), named = new Set();
  let es = []; try { es = fs.readdirSync(laps, { withFileTypes: true }); } catch (e) { if (e.code !== 'ENOENT') return { not: laps + ' cannot be read (' + e.code + ').' }; }
  for (const e of es) {
    if (!e.isDirectory()) continue;
    const file = path.join(laps, e.name, 'SEAL.json');
    let text; try { text = fs.readFileSync(file, 'utf8'); } catch (err) { if (err.code === 'ENOENT') continue; return { not: file + ' does not read (' + err.code + ').' }; }
    let rec; try { rec = JSON.parse(text.replace(/^\uFEFF/, '')); } catch (_) { rec = null; }
    const sealed = rec && typeof rec.sealed === 'string' ? Date.parse(rec.sealed) : NaN;
    if (!rec || !Array.isArray(rec.files) || !Number.isFinite(sealed)) return { not: file + ' (SEAL.json does not read: it needs a sealed date and a files list), so what it names is unknown.' };
    if (now - sealed >= days * DAY) continue;
    for (const x of rec.files) if (x && x.how === 'store' && typeof x.sha256 === 'string') named.add(x.sha256.toLowerCase());
  }
  return { days, named };
}
function safeDirs(dir) {
  let es; try { es = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return []; }
  return es.filter((e) => e.isDirectory() && !e.isSymbolicLink()).map((e) => path.join(dir, e.name));
}
function archiveReady(root) { try { return fs.existsSync(path.parse(path.resolve(root)).root) && driveOf(root) !== 'D:\\'; } catch (_) { return false; } }

/** Do what the plan says. Each act re-checks its target first (still under its root, still old, still no link); a failure is recorded, never fatal. */
function apply(p, opts = {}) {
  const o = { ...defaults(), ...opts }, now = o.now !== undefined ? o.now : Date.now(), roots = standingRoots(o);
  // only what somebody did since the plan: the plan read the rest
  const usedSince = (x) => (underScratch(o, x.path) ? openWhy(openWork(o, now), x.lap || path.basename(x.path)) : null) || inUse(x.path, x.lap || path.basename(x.path), o.paneDirs, o.paneText ? { text: slashes(o.paneText()), unread: null } : paneUses(o.claudeProjects, o.claudeAttic, now, Date.parse(p.at) || null));
  const res = { done: { a: { n: 0, bytes: 0 }, b: { n: 0, bytes: 0 }, c: { n: 0, bytes: 0 }, d: { n: 0, bytes: 0 }, e: { n: 0, bytes: 0 }, f: { n: 0, bytes: 0 } }, skipped: [], errors: [] };
  const minAge = { a: TEMP_MIN_AGE, b: LOG_MIN_AGE, c: SCRATCH_MIN_IDLE, d: WORKTREE_MIN_IDLE, e: REMOVE_MIN_IDLE, f: STORE_MIN_IDLE };
  // L363 C: one ledger line per held path, the plan's and any held since; a ledger that cannot be written is an error, never silent
  const ledgerHeld = (cls, x, h) => { if (o.dataDir) fs.appendFileSync(path.join(o.dataDir, 'janitor.jsonl'), JSON.stringify({ at: new Date(now).toISOString(), held_skip: x.path, cls, why: h.why, lap: h.lap }) + '\n'); };
  for (const h of p.held || []) { try { ledgerHeld(h.cls, h, h); } catch (e) { res.errors.push({ path: h.path, error: 'the held-skip ledger line was not written: ' + e.message }); } }
  const skip = (x, why) => { res.skipped.push({ path: x.path, why }); };
  /** removeLooked's answer: true when it is gone; else skipped, or an error when it could not be put back where it was. */
  const removed = (x, r) => { if (r.removed) return true; if (r.at === null || r.at === x.path) skip(x, r.why); else res.errors.push({ path: x.path, error: r.why }); return false; };
  // Written BEFORE a removal (removing_*) and again after it (removed_* or not_removed_*): one that fails half-way, or is killed, can still be traced
  // and undone. It throws when it cannot write, so a removal that could not be ledgered is not made.
  const ledger = (line) => { if (o.dataDir) fs.appendFileSync(path.join(o.dataDir, 'janitor.jsonl'), JSON.stringify({ at: new Date(now).toISOString(), ...line }) + '\n'); };
  /** removeLooked with its two ledger lines, `kind` naming them; true when it is gone. */
  const takeLedgered = (x, kind, facts, look, before) => {
    ledger({ ['removing_' + kind]: x.path, ...facts });
    const not = (why) => ledger({ ['not_removed_' + kind]: x.path, ...facts, why });
    let r; try { r = removeLooked(x.path, look, before); } catch (e) { not(e.message); throw e; }
    if (r.removed) ledger({ ['removed_' + kind]: x.path, ...facts }); else not(r.why);
    return removed(x, r);
  };
  for (const cls of ['a', 'b', 'c', 'd', 'e', 'f']) for (const x of p.classes[cls] || []) {
    try {
      const h = holdOf(x.path);   // L363 C: the act asks again; a hold placed since the plan wins
      if (h) { res.skipped.push({ path: x.path, why: 'a hold: ' + h.why, lap: h.lap }); ledgerHeld(cls, x, h); continue; }
      assertSafe(x.path, x.root, roots);
      if (cls === 'b') {
        const st = fs.statSync(x.path);
        if (now - st.mtimeMs < minAge.b) { res.skipped.push({ path: x.path, why: 'changed since the plan' }); continue; }
        assertSafe(x.to, o.archiveRoot);
        fs.mkdirSync(path.dirname(x.to), { recursive: true });
        fs.copyFileSync(x.path, x.to, fs.constants.COPYFILE_EXCL);
        if (fs.statSync(x.to).size !== st.size) throw new Error('the archived copy is not the same size; the original is kept');
        const r = removeLooked(x.path, (at) => { const s = fs.statSync(at); return s.size !== st.size || s.mtimeMs !== st.mtimeMs ? 'written to while it was being archived' : null; });
        if (!removed(x, r)) { fs.rmSync(x.to, { force: true }); continue; }   // the copy made just now is short of what the log holds
      } else if (cls === 'f') {
        // the act re-reads the blob: a link made since the plan, or a change, keeps it; the ledger line is written for every blob removed
        const st = fs.statSync(x.path);
        if (st.nlink > 1 || now - blobChanged(st) < minAge.f) { res.skipped.push({ path: x.path, why: 'changed since the plan' }); continue; }
        if (!o.dataDir) throw new Error('no data folder for the ledger; the blob is kept');
        if (fs.existsSync(path.join(o.dataDir, 'heavy-run.hold'))) { skip(x, 'heavy-run.hold came since the plan'); continue; }
        // the store keeps blobs read-only; the mode is the file's, so it is changed only once no lap links to it
        if (!takeLedgered(x, 'blob', { sha256: x.sha256, bytes: x.bytes }, (at) => (fs.statSync(at).nlink > 1 ? 'linked again since the plan' : null), (at) => fs.chmodSync(at, 0o644))) continue;
      } else if (cls === 'e') {
        if (o.began !== undefined && (o.clock || Date.now)() - o.began > REMOVE_TIME) { skip(x, 'no time left for it in this run'); continue; }
        const not = o.aside ? o.aside() : null; if (not) { skip(x, not); continue; }
        // the act re-reads what the plan decided on; git itself refuses a worktree that is not clean, and nothing here can force it
        const s = survey(x.path), f = (o.removalFacts || removalFacts)(x.path), locks = heldLocks(o);
        const changed = !f.git || !f.clean || unlandedStays(f) || f.onlyHere !== 0 || f.ownOnly !== 0 || s.links || now - Math.max(s.newest, f.touched || 0) < removeIdle(f) || lockWhy(locks, x.path);
        if (changed) { res.skipped.push({ path: x.path, why: 'changed since the plan' }); continue; }
        if (f.odd !== null) { skip(x, `its git folder holds ${f.odd}, which git does not normally keep there`); continue; }
        if (!f.ignored || f.ignored.length) { skip(x, 'holds ignored files git would delete with it: ' + (f.ignored || ['(git could not list them)']).slice(0, 3).join(', ')); continue; }
        const busy = usedSince(x);
        if (busy) { skip(x, busy + ' since the plan'); continue; }
        const main = f.mainCheckout || x.main;
        const branch = git(x.path, ['branch', '--show-current']).out || git(main, ['for-each-ref', '--points-at', f.head, '--format=%(refname:short)', 'refs/heads']).out.split('\n')[0] || null;
        const facts = { head: f.head, branch, repo: main };
        ledger({ removing_worktree: x.path, ...facts });
        const r = spawnSync('git', ['-C', main, 'worktree', 'remove', x.path], { encoding: 'utf8', timeout: 60000, windowsHide: true });
        if (r.status !== 0) {
          // git deletes the files first and forgets the worktree even when it could not delete them all
          const why = String(r.stderr || '').trim() || (r.error ? r.error.message : 'git was stopped'), left = listWorktrees(main), still = left.length ? left.some((w) => norm(w.path) === norm(x.path)) : null;
          ledger({ not_removed_worktree: x.path, ...facts, why, still_listed: still });
          throw new Error('git worktree remove refused: ' + why + (still === false ? '. git no longer lists it, so part of it is gone: its line in janitor.jsonl holds the HEAD to bring it back from' : ''));
        }
        ledger({ removed_worktree: x.path, ...facts });
      } else {
        if (cls === 'd') {   // the plan's own questions about the worktree, asked again
          const locks = heldLocks(o), f = x.loose ? null : (o.worktreeFacts || worktreeFacts)(x.root);
          const why = x.loose ? looseWhy(x.path, x.root, x.lap, locks) : lockWhy(locks, x.root) || (!f.git || !f.merged ? 'HEAD is not in main' : now - (f.touched || 0) < minAge.d ? 'changed since the plan' : strangerWhy(x.path));
          if (why) { skip(x, why); continue; }
          const busy = usedSince(x);
          if (busy) { skip(x, busy + ' since the plan'); continue; }
        }
        if (cls === 'a' && browserIn(x.path)) { skip(x, 'a browser has it open'); continue; }
        const s = survey(x.path);
        if (s.links || now - s.newest < (cls === 'a' ? tempAge(x.path) : minAge[cls])) { res.skipped.push({ path: x.path, why: s.links ? 'a link inside' : 'changed since the plan' }); continue; }
        const again = (at) => { const held = holdOf(at), t = survey(at); return held ? 'a hold: ' + held.why : t.links || t.newest !== s.newest || t.files !== s.files || t.bytes !== s.bytes ? 'changed since the plan' : null; };
        if (!(cls === 'd' ? takeLedgered(x, 'build', { bytes: x.bytes }, again) : removed(x, removeLooked(x.path, again)))) continue;
      }
      res.done[cls].n++; res.done[cls].bytes += x.bytes;
    } catch (e) { res.errors.push({ path: x.path, error: e.message }); }
  }
  return res;
}

function report(p, log = console.log) {
  const name = { a: '(a) temp test folders (%TEMP%, scratch root), older than 2 days', b: '(b) task-output logs older than 7 days, MOVED to the archive', c: '(c) cargo targets in Claude scratchpads, idle over 2 days', d: '(d) cargo build folders idle over 24 h: of merged worktrees, and outside any worktree', e: '(e) worktrees REMOVED: clean, every patch in main, idle over 24 h' };
  name.f = '(f) store blobs nothing links and no young seal names';
  log(`janitor ${p.at}`);
  for (const cls of ['a', 'b', 'c', 'd', 'e', 'f']) {
    const xs = p.classes[cls] || [], bytes = xs.reduce((a, x) => a + x.bytes, 0);
    log(`  ${name[cls]}: ${xs.length} → ${gb(bytes)} GB`);
    const kept = Object.entries(p.kept[cls] || {}).map(([why, v]) => `${why} ${v.length}`).join(', ');
    if (kept) log(`      kept: ${kept}`);
    if (cls === 'e') for (const g of p.ignored || []) log(`      kept ${g.path}: ignored files git would delete with it: ${g.files.slice(0, 5).join(', ')}${g.files.length > 5 ? `, and ${g.files.length - 5} more` : ''}  (move them out, or remove the worktree by hand)`);
    if (cls === 'e') for (const g of p.odd || []) log(`      kept ${g.path}: its git folder holds ${g.name}, which git does not normally keep there  (it can be the only copy of an edit, as when a rebase or merge stopped half-way: look before removing the worktree by hand)`);
    for (const h of (p.held || []).filter((y) => y.cls === cls)) log(`      held ${h.path}: ${h.why}${h.lap ? `  [${h.lap}]` : ''}`);
    for (const x of cls === 'a' ? [] : xs) log(`      ${x.act === 'move' ? 'move' : x.act === 'remove' ? 'git worktree remove' : 'delete'} ${x.path}  (${gb(x.bytes)} GB)${x.to ? ' → ' + x.to : ''}`);
  }
  const idle = p.idle || [], owners = [...new Set(idle.map((x) => x.pane))].sort();
  log(`  (g) open laps with no write for 3 days, never removed (seal them, or hold them): ${idle.length} → ${gb(idle.reduce((a, x) => a + x.bytes, 0))} GB`);
  for (const who of owners) log(`      ${who}: ${idle.filter((x) => x.pane === who).map((x) => `${path.basename(x.path)} (${Math.floor((Date.parse(p.at) - x.newest) / DAY)} d, ${gb(x.bytes)} GB)`).join(', ')}`);
  const un = p.unlapped || [], unOwners = [...new Set(un.map((x) => x.owner))].sort();
  log(`  (g) folders with no LAP.json and no write for 3 days, never removed (adopt and seal them, or remove them by hand): ${un.length} → ${gb(un.reduce((a, x) => a + x.bytes, 0))} GB`);
  for (const who of unOwners) { const xs = un.filter((x) => x.owner === who), names = xs.map((x) => path.basename(x.path)).sort(); log(`      ${who}: ${xs.length} (${gb(xs.reduce((a, x) => a + x.bytes, 0))} GB): ${names.slice(0, 8).join(', ')}${names.length > 8 ? `, and ${names.length - 8} more` : ''}`); }
  const moves = p.archive || [];
  log(`  THE ARCHIVE, finished work MOVED (builds idle 2 days, laps idle 3): ${moves.length} → ${gb(moves.reduce((a, x) => a + x.bytes, 0))} GB`);
  const keptMoves = Object.entries(p.archiveKept || {}).map(([why, v]) => `${why} ${v.length} (${gb(v.reduce((a, x) => a + x.bytes, 0))} GB)`).join(', ');
  if (keptMoves) log(`      kept: ${keptMoves}`);
  for (const x of moves) log(`      move ${x.path}  (${gb(x.bytes)} GB, ${Math.floor((Date.parse(p.at) - x.newest) / DAY)} d) → ${x.to}`);
  const strays = p.strays || [];
  log(`  worktrees OUTSIDE the worktrees folder (never removed; move or land them): ${strays.length}`);
  for (const w of strays) log(`      stray ${w.path}  ${w.branch ? '[' + w.branch + ']' : '(detached ' + String(w.head || '').slice(0, 8) + ')'}`);
  log(`  TOTAL: ${gb(p.total)} GB`);
  for (const n of p.notes || []) log(`  NOTE: ${n}`);
  const top = Object.entries(p.unmatched).sort((a, b) => b[1] - a[1]).slice(0, 8);
  if (top.length) log(`  not the room's (left alone; the most common names): ${top.map(([k, v]) => `${k} ${v}`).join(', ')}`);
}

/** The options that make plan() the short run: output folders and browser profiles, and while the drive is low the checkouts and loose builds of (d)(e). */
const outputsOnly = (o, low = false) => ({ ...o, onlyOutputs: true, prefixes: { js: [], rust: [] }, claudeTemp: null, worktreesDir: null, worktreesDirs: low && o.scratchDir ? [o.scratchDir] : [], askUntil: Date.now() + ASK_TIME, worktreeRepos: [], storeDir: null });
/** Why the short run stands aside, or null: a hold, a lone run that waits for the machine, a game of his. */
function asideWhy(o, processes) {
  if (o.dataDir && fs.existsSync(path.join(o.dataDir, 'heavy-run.hold'))) return 'heavy-run.hold stands';
  for (const n of o.dataDir ? fs.readdirSync(o.dataDir) : []) {
    if (!/^heavy-run\.wait-.*\.lock$/.test(n)) continue;
    try { const w = JSON.parse(fs.readFileSync(path.join(o.dataDir, n), 'utf8')); if (w.exclusive) { process.kill(w.pid, 0); return 'a lone run waits for the machine'; } } catch (e) { if (e.code !== 'ESRCH' && e.code !== 'ENOENT') return 'a lone run may wait: ' + n + ' does not read'; }
  }
  const H = require('./heavy-run.js'), rows = processes ? processes() : H.readProcesses();
  if (!rows) return 'the process list could not be read, so whether a game runs is not known';
  const games = H.gamesIn(rows);
  return games.length ? 'a game runs: ' + games[0].name : null;
}
/** The ledger lines of the short runs, oldest first. */
function outputRuns(dataDir) {
  let t; try { t = fs.readFileSync(path.join(dataDir, 'janitor.jsonl'), 'utf8'); } catch (e) { if (e.code === 'ENOENT') return []; throw e; }
  return t.split('\n').filter((l) => l.includes('"run":"outputs"')).flatMap((l) => { try { return [JSON.parse(l)]; } catch (_) { return []; } });
}
/** Is a short run due: at once while the scratch drive is low, else three hours after the last one that did not stand aside. */
function outputsDue(o, now = Date.now()) {
  if (freeBytes(o, o.scratchDir) < OUTPUT_LOW) return true;
  const last = outputRuns(o.dataDir).filter((x) => !x.stood_aside).pop();
  return !last || now - Date.parse(last.at) >= OUTPUT_EVERY;
}
/** The short run. -> its ledger line, written. A run that had folders to move and moved none says so (failed), and handoff-check reads that. */
async function outputs(opts = {}) {
  const base = { ...defaults(), ...opts }, now = base.now !== undefined ? base.now : Date.now(), t0 = Date.now(), aside = base.aside || (() => asideWhy(base));
  const o = { ...outputsOnly(base, !!base.scratchDir && !base.one && freeBytes(base, base.scratchDir) < OUTPUT_LOW), aside, began: base.began !== undefined ? base.began : t0 }, line = { at: new Date(now).toISOString(), run: 'outputs' };
  const end = () => { line.free_gb = +gb(freeBytes(o, o.scratchDir)); line.minutes = +((Date.now() - t0) / 60000).toFixed(1); fs.appendFileSync(path.join(o.dataDir, 'janitor.jsonl'), JSON.stringify(line) + '\n'); return line; };
  if (!o.dataDir || !o.scratchDir) throw new Error('janitor: no data folder or no scratch root');
  const why = aside(); if (why) { line.stood_aside = why; return end(); }
  settleArchive(o);
  const p = plan(o);
  if (o.one) { p.archive = p.archive.filter((x) => x.kind === 'output' && path.basename(x.path) === o.one); if (!p.archive.length) throw new Error(`janitor: ${o.one} is not among the output folders to move (--outputs without --apply lists them)`); for (const k of Object.keys(p.classes)) p.classes[k] = []; line.one = o.one; }
  const first = firstNight(p, o).plan, done = apply(first, o), r = await archive(first, o), sum = (xs) => +gb(xs.reduce((a, x) => a + x.bytes, 0));
  const ways = o.one || !wasRead(o) ? null : waysBack(o); if (ways && (ways.copied || ways.left || ways.errors.length)) line.ways_back = ways;
  Object.assign(line, { checkouts: done.done.e.n, builds: done.done.d.n, removed_gb: +gb(done.done.d.bytes + done.done.e.bytes), to_move: p.archive.length, to_move_gb: sum(p.archive), moved: r.n, moved_gb: +gb(r.bytes), profiles: done.done.a.n, profiles_gb: +gb(done.done.a.bytes), stays: Object.fromEntries(Object.entries(p.archiveKept).map(([k, v]) => [k, { n: v.length, gb: sum(v) }])) });
  if (!o.one) sayFull(o, line);
  const not = [...r.errors.map((x) => ({ path: x.path, why: x.error })), ...r.skipped]; if (not.length) line.not_moved = not.slice(0, 5);
  if (p.notes.some((n) => /archive is not run/.test(n))) line.failed = p.notes.find((n) => /archive is not run/.test(n));
  else if (p.archive.length && !r.n) { const w = aside(); if (w) line.stood_aside = w; else line.failed = first.archive.length ? 'none of ' + p.archive.length + ' could be moved' : 'its list has not been read'; }
  return end();
}

/** The old builds beside the app, newest first, and what is to be done: { copy: not yet with the ways back, leave: older than the newest two }. */
function waysPlan(o) {
  const now = o.now !== undefined ? o.now : Date.now(), none = { copy: [], leave: [] };
  if (!o.waysBack || !o.appDir) return none;
  let ns; try { ns = fs.readdirSync(o.appDir); } catch (e) { if (e.code === 'ENOENT') return none; throw e; }
  const all = ns.filter((n) => WAY.test(n)).map((n) => { const p = path.join(o.appDir, n), st = fs.lstatSync(p); return { path: p, name: n, st, bytes: st.size }; })
    .filter((x) => x.st.isFile() && now - x.st.birthtimeMs >= WAY_FRESH).sort((a, b) => b.st.mtimeMs - a.st.mtimeMs);
  const there = (x) => { const s = fs.statSync(path.join(o.waysBack, 'app', x.name), { throwIfNoEntry: false }); return !!s && s.size === x.bytes && Math.abs(s.mtimeMs - x.st.mtimeMs) < 2000; };
  return { copy: all.filter((x) => !there(x)), leave: all.slice(WAYS_BESIDE) };
}
/** A name in `dir` where nothing stands: the name itself, else ~2, ~3. */
function freeName(dir, name) { let at = path.join(dir, name); for (let n = 2; fs.existsSync(at); n++) at = path.join(dir, name + '~' + n); return at; }
const sameFile = (a, b) => { const x = hashFile(a), y = hashFile(b); return x.bytes === y.bytes && x.sha256 === y.sha256; };
const ledgerLine = (o, line) => fs.appendFileSync(path.join(o.dataDir, 'janitor.jsonl'), JSON.stringify({ at: new Date(o.now !== undefined ? o.now : Date.now()).toISOString(), ...line }) + '\n');
/** Every old build to the ways back, compared; then all but the newest two leave the app's folder. -> { copied, left, errors } */
function waysBack(opts = {}) {
  const o = { ...defaults(), ...opts }, p = waysPlan(o), res = { copied: 0, left: 0, errors: [] }, dir = o.waysBack && path.join(o.waysBack, 'app'), at = new Map();
  for (const x of [...new Set([...p.copy, ...p.leave])]) {
    try {
      assertSafe(x.path, o.appDir);
      const twin = [x.name, ...(fs.existsSync(dir) ? fs.readdirSync(dir).filter((n) => n.startsWith(x.name + '~')) : [])].map((n) => path.join(dir, n)).find((f) => fs.existsSync(f) && sameFile(f, x.path));
      if (twin) { at.set(x, twin); continue; }
      if (freeBytes(o, path.parse(path.resolve(o.waysBack)).root) - x.bytes < ARCHIVE_ROOM) throw new Error('no room for it on the drive of ' + o.waysBack);
      const to = copyCompared(x.path, freeName(dir, x.name), { afterCopy: o.afterCopy }); at.set(x, to); ledgerLine(o, { way_back: x.path, to, bytes: x.bytes }); res.copied++;
    } catch (e) { res.errors.push({ path: x.path, error: e.message }); }
  }
  for (const x of p.leave) {
    if (!at.has(x)) continue;
    try { const r = removeLooked(x.path, (f) => (sameFile(f, at.get(x)) ? null : 'it is not what was copied'), () => ledgerLine(o, { leaving_app: x.path, to: at.get(x) })); if (r.removed) res.left++; else res.errors.push({ path: x.path, error: r.why }); } catch (e) { res.errors.push({ path: x.path, error: e.message }); }
  }
  return res;
}
/** Keep a way back to one folder or file: a compared copy under ways_back_dir (a folder in worlds, a file in app). Nothing is taken away. -> where it is */
function keepWayBack(src, opts = {}) {
  const o = { ...defaults(), ...opts }, s = path.resolve(src);
  if (!o.waysBack) throw new Error('janitor: no place for ways back. Set ways_back_dir in ~/.consonance.json (or CONSONANCE_WAYS_BACK).');
  if (!o.dataDir) throw new Error('janitor: no data folder for its ledger');
  const dir = fs.statSync(s).isDirectory(), bytes = dir ? survey(s).bytes : fs.statSync(s).size;
  if (freeBytes(o, path.parse(path.resolve(o.waysBack)).root) - bytes < ARCHIVE_ROOM) throw new Error('janitor: no room for it on the drive of ' + o.waysBack);
  const to = copyCompared(s, freeName(path.join(o.waysBack, dir ? 'worlds' : 'app'), path.basename(s)), { afterCopy: o.afterCopy });
  ledgerLine(o, { way_back: s, to, bytes }); return to;
}
/** Where the folders went whose path has `part` in it, from the ledger, oldest first: one line each. */
function whereIs(part, opts = {}) {
  const o = { ...defaults(), ...opts }, want = slashes(part), out = [];
  let t; try { t = fs.readFileSync(path.join(o.dataDir, 'janitor.jsonl'), 'utf8'); } catch (e) { if (e.code === 'ENOENT') return out; throw e; }
  for (const l of t.split('\n')) {
    let j; try { j = JSON.parse(l); } catch (_) { continue; }
    const p = [j.archived, j.way_back, j.removed_worktree, j.removed_build].find((x) => typeof x === 'string'); if (!p || !slashes(p).includes(want)) continue;
    out.push(`${j.at.slice(0, 16)}  ${p}  ` + (j.archived ? '→ ' + j.to : j.way_back ? 'copied → ' + j.to : j.removed_worktree ? `a checkout let go by git; back with: git -C "${j.repo}" worktree add "${p}" ${j.branch || j.head}  (it stood at ${j.head})` : 'a build cache, deleted; cargo makes it again'));
  }
  return out;
}
// The sizes. Asking for each of millions of files one by one takes minutes in node; a Windows folder listing carries the sizes, so a listing is read.
const COUNT_CS = `using System; using System.IO; using System.Collections.Generic; using System.Threading.Tasks;
public static class Sizes { public static string[] Of(string[] roots) { var res = new string[roots.Length];
  Parallel.For(0, roots.Length, new ParallelOptions { MaxDegreeOfParallelism = 4 }, i => { long b = 0; var st = new Stack<DirectoryInfo>(); st.Push(new DirectoryInfo(@"\\\\?\\" + roots[i]));
    while (st.Count > 0) { FileSystemInfo[] es; try { es = st.Pop().GetFileSystemInfos(); } catch (Exception) { continue; }
      foreach (var e in es) { if ((e.Attributes & FileAttributes.ReparsePoint) != 0) continue; var d = e as DirectoryInfo; if (d != null) st.Push(d); else b += ((FileInfo)e).Length; } }
    res[i] = b.ToString(); }); return res; } }`;
/** Count our folders on the scratch drive and write <data>/scratch-sizes.json: { at, drive, free, largest: [{ path, bytes }] }. Throws when it cannot. */
function countSizes(opts = {}) {
  const o = { ...defaults(), ...opts }, drive = driveOf(o.scratchDir), roots = o.countRoots || [o.scratchDir, path.dirname(path.resolve(o.dataDir))];
  const dirs = [...new Set([...roots.flatMap(safeDirs), ...(o.countRoots ? [] : [o.room, o.claudeTemp].filter(Boolean))])].filter((d) => driveOf(d) === drive && fs.existsSync(d));
  const ps = "$ErrorActionPreference='Stop'; [Console]::InputEncoding=[Text.Encoding]::UTF8; $j = [Console]::In.ReadToEnd() | ConvertFrom-Json; Add-Type -TypeDefinition $j.cs; [Sizes]::Of([string[]]$j.dirs) -join ','";
  const r = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', ps], { input: JSON.stringify({ cs: COUNT_CS, dirs }), encoding: 'utf8', timeout: 5 * 60 * 1000, windowsHide: true });
  const n = String(r.stdout || '').trim().split(',').map(Number);
  if (r.status !== 0 || n.length !== dirs.length || !n.every(Number.isFinite)) throw new Error('janitor: the sizes were not counted: ' + (String(r.stderr || '').trim().slice(0, 300) || (r.error ? r.error.message : 'exit ' + r.status)));
  const out = { at: new Date(o.now !== undefined ? o.now : Date.now()).toISOString(), drive, free: freeBytes(o, o.scratchDir), largest: dirs.map((p, i) => ({ path: p, bytes: n[i] })).sort((a, b) => b.bytes - a.bytes).slice(0, 12) };
  const f = path.join(o.dataDir, SIZES), tmp = f + '.' + process.pid + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(out, null, 1) + '\n'); fs.renameSync(tmp, f); return out;
}
/** The sizes for the wake's line, while the drive is low; a count that failed is said in the run's own line. */
function sayFull(o, line) {
  if (process.platform !== 'win32' || o.free || freeBytes(o, o.scratchDir) >= OUTPUT_LOW) return;   // o.free: a test's drive
  try { countSizes(o); } catch (e) { line.not_counted = e.message; }
}

/** Why a night came to nothing though something stood in its way, or null: it is said in its ledger line, and by the exit code the task keeps (3). */
const nothingWhy = ({ did, still, waiting }) => (did ? null : still ? still + ', and it had not gone after ' + LOCK_WAIT / 60000 + ' minutes' : waiting ? 'its list has not been read' : null);

async function main(argv = process.argv.slice(2)) {
  const doApply = argv.includes('--apply'), json = argv.includes('--json');
  if (doApply) { try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (_) { /* it runs as it is */ } }   // the copying gives way to whoever is at the machine
  const whereAt = argv.indexOf('--where'), wayAt = argv.indexOf('--way-back');
  if (whereAt >= 0) { if (!argv[whereAt + 1]) throw new Error('janitor: --where needs a part of the folder\'s name'); const ls = whereIs(argv[whereAt + 1]); console.log(ls.length ? ls.join('\n') : 'janitor: it moved or removed no such folder'); if (!ls.length) process.exitCode = 3; return; }
  if (wayAt >= 0) { if (!argv[wayAt + 1]) throw new Error('janitor: --way-back needs the folder or file to keep'); console.log('janitor: the way back is ' + keepWayBack(argv[wayAt + 1])); return; }
  const readAt = argv.indexOf('--read');
  if (readAt >= 0) { const m = markRead(argv[readAt + 1]); console.log(`janitor: the list of ${m.list_at} is marked read by ${m.read_by}. From the next night on it acts.`); return; }
  const began = Date.now() - process.uptime() * 1000, o = { ...defaults(), deadLocks, began };
  if (argv.includes('--outputs')) {
    if (!doApply) { report(plan(outputsOnly(o, freeBytes(o, o.scratchDir) < OUTPUT_LOW))); console.log('  DRY RUN — nothing changed. --apply to act.'); return; }
    if (argv.includes('--when-due') && !outputsDue(o)) return;
    const at = argv.indexOf('--one'), one = at >= 0 ? argv[at + 1] : null; if (at >= 0 && (!one || one.startsWith('--'))) throw new Error('janitor: --one needs the name of one output folder');
    const l = await outputs(one ? { ...o, one } : o); console.log(JSON.stringify(l, null, 1)); if (l.failed) process.exitCode = 3; return;
  }
  const wait = doApply || argv.includes('--rehearse') ? await waitForLocks(o) : { waited: 0, why: null };
  const left = settleArchive(o, !doApply), whole = plan(o);
  if (argv.includes('--rehearse')) { const l = listOf(whole, o); console.log(`janitor: the list is ${writeList(whole, o)}\n` + JSON.stringify({ ...(l.locked ? { NOT_A_LIST: l.locked } : {}), free_gb: l.free_gb, ...l.sums, minutes: +((Date.now() - began) / 60000).toFixed(1) }, null, 1)); return; }
  const first = doApply ? firstNight(whole, o) : { plan: whole, waiting: null }, p = first.plan;
  if (first.waiting) writeList(whole, o);
  for (const x of left) p.notes.push(`a killed move: ${x.path} ${doApply ? x.did : 'would be ' + x.did}${x.why ? ' (' + x.why + ')' : ''}, from ${x.at}`);
  const low = (gone) => { const l = lowDisk(p, o, gone); if (l) p.notes.push(`LOW DISK: ${l.drive} has ${gb(l.free)} GB free, under ${gb(LOW_DISK)}. The largest of ours on it: ${l.largest.map((x) => `${x.path} (${gb(x.bytes)} GB)`).join(', ')}`); return l; };
  if (!doApply) low([]);
  if (!doApply) { if (json) console.log(JSON.stringify(p, null, 1)); else { report(p); console.log('  DRY RUN — nothing changed. --apply to act.'); } return; }
  const r = apply(p, o), a = await archive(p, o);
  sayLowDisk(low(a.moved.map((x) => x.path)), o);
  r.archive = a; r.skipped.push(...a.skipped); r.errors.push(...a.errors);
  const line = { at: p.at, apply: true, freed_gb: +gb(Object.values(r.done).reduce((a, x) => a + x.bytes, 0)), strays: (p.strays || []).length, classes: Object.fromEntries(Object.entries(r.done).map(([k, v]) => [k, { n: v.n, gb: +gb(v.bytes) }])), archived: { n: a.n, gb: +gb(a.bytes) }, skipped: r.skipped.length, held: (p.held || []).length, errors: r.errors.length,
    free_gb: o.scratchDir ? +gb(freeBytes(o, o.scratchDir)) : null, minutes: +((Date.now() - began) / 60000).toFixed(1) };
  if (wait.waited) line.waited_min = +(wait.waited / 60000).toFixed(1);
  if (first.waiting) line.waiting_to_be_read = first.waiting;
  const did = Object.values(r.done).reduce((n, x) => n + x.n, 0) + a.n, idleWhy = nothingWhy({ did, still: wait.why || lockedOut(o), waiting: first.waiting });
  if (idleWhy) { line.did_nothing = idleWhy; process.exitCode = 3; console.log('  A NIGHT THAT DID NOTHING: ' + idleWhy); }
  if (o.scratchDir && o.dataDir) sayFull(o, line);
  const dir = o.dataDir;
  if (dir) fs.appendFileSync(path.join(dir, 'janitor.jsonl'), JSON.stringify(line) + '\n');
  if (json) console.log(JSON.stringify({ plan: p, result: r }, null, 1)); else { report(p); console.log(`  APPLIED: freed ${line.freed_gb} GB · moved to the archive ${a.n}, ${line.archived.gb} GB · skipped ${r.skipped.length} · errors ${r.errors.length}`); for (const e of r.errors.slice(0, 20)) console.log(`    error ${e.path}: ${e.error}`); }
  if (r.errors.length) process.exitCode = 1;
}

if (require.main === module) main().catch((e) => { console.error(e); process.exitCode = 1; });
module.exports = { RULES, openWork, waysPlan, waysBack, keepWayBack, whereIs, countSizes, outputs, outputsOnly, outputsDue, outputRuns, asideWhy, waitForLocks, deadLocks, lockedOut, firstNight, listOf, writeList, markRead, wasRead, nothingWhy, LOCK_WAIT, REMOVE_TIME, plan, apply, archive, settleArchive, lowDisk, sayLowDisk, BUILD_IDLE, FINISHED_IDLE, LOW_DISK, report, setting, listSetting, ownedFolders, removalFacts, listWorktrees, paneUses, inUse, findWork, sourcePrefixes, roomTempName, survey, findTargets, citedTokens, heldLocks, worktreeFacts, assertSafe, isCargoTarget, TEMP_MIN_AGE, LOG_MIN_AGE, SCRATCH_MIN_IDLE, WORKTREE_MIN_IDLE, CARGO_TAG };
