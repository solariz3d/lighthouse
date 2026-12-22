#!/usr/bin/env node
'use strict';
// state-sync.js — the state set moves between two machines, and both can prove they hold the
// same one. P-STATE-REPO (L052), pane A, 2026-09-09.
//
//   node consonance/tools/state-sync.js --push [--dry-run] [--no-remote]
//   node consonance/tools/state-sync.js --pull [--install]
//   node consonance/tools/state-sync.js --verify        # no network, no writes
//   node consonance/tools/state-sync.js --status        # one commit hash per machine
//
// ─────────────────────────────────────────────────────────────────────────────────────────────
// WHY A COPY AND NOT A HARD LINK. Measured, not chosen (all numbers re-derivable — see §MEASURED
// below and the hand-back):
//
//   A hard link SURVIVES a write through either link, and it DOES NOT SURVIVE GIT. `git checkout`
//   — which is what a fast-forward `--pull` performs on every changed file — REPLACES the file
//   rather than writing into it, and the link is gone: `fsutil hardlink list` went from two paths
//   to one, the repo froze at the old bytes, the data dir moved on, and NOTHING SAID SO. From that
//   moment the state tree would push a stale board and report success forever.
//
//   Worse, and found in the same run: with a hard link in place, `git status --porcelain` printed
//   a CLEAN TREE after the file had changed through the other link (git's racily-clean stat cache;
//   the mtime is inside the index's own second). A push that trusted `status` would commit nothing
//   and exit 0.
//
//   So: hard links are REFUSED here, on two independent measured grounds, both of which fail
//   silently — which is the only failure mode this room actually fears.
//
// WHY A STABLE READ AND NOT `fs.copyFileSync`. Also measured, and this one is a hazard in the
// direction nobody looks — the SOURCE:
//
//   `copyFileSync` is `CopyFileW`, which opens the source with a share mode that LOCKS OUT THE
//   APP'S OWN WRITER. Racing one against a rewriter of a 4.7 MB capture: 5,877 of the writer's
//   attempts came back EBUSY against 4,368 that succeeded. Against the board's append path:
//   9,012 EBUSY against 30,773 rows. And in `main.rs` every one of those is discarded —
//   `let _ = fs::write(...)` (:818, :5336) and `if let Ok(mut f) = OpenOptions...` (board_push,
//   :1910). A SYNC THAT COPIES WITH CopyFileW SILENTLY DELETES THE APP'S OWN ROWS AND STITCHES.
//   Reading the file with an ordinary open instead: 0 EBUSY, both classes.
//
//   But a plain read is not enough on its own, because `fs::write` is truncate-then-write and is
//   NOT atomic: reading a capture mid-rewrite returned an EMPTY file on 1,812 of 1,833 reads, and
//   `CopyFileW` returned a FULL-LENGTH FILE OF NUL BYTES on 14 of 879. Both are valid files at the
//   destination and neither can be told from a good one by looking at it.
//
//   AND THE READ-SIDE GATE ALONE WAS NOT ENOUGH EITHER, which is this packet's own finding and
//   the reason `SETTLE_MS` exists. stat/read/stat/read agreeing four ways still accepted 6 torn
//   buffers out of 28 against a real second process — because a truncate-then-write leaves the
//   file at an intermediate LENGTH that holds steady, with one mtime, for as long as the writer
//   is descheduled, so every one of those four agreements is about the same half-written file.
//   THE READ SIDE CANNOT CERTIFY A REWRITTEN FILE. What it can certify is that nobody has written
//   it for SETTLE_MS, which is the quiescent-moment answer made checkable: the state moves
//   BETWEEN writes, and a file that never goes quiet is refused BY NAME rather than carried torn.
//
// THE CLASSES, AND WHAT EACH ONE TOLERATES (this is the per-class answer the packet asked for):
//
//   APPEND-ONLY   board.jsonl, every *.jsonl ledger, and a capture .txt while it is merely growing.
//                 A copy taken mid-append is a valid PREFIX: 897 of 897 copies ended on a complete,
//                 parseable JSON line. Prefix-safe, so a stable read that loses a race here costs
//                 at most the newest row, and the next push carries it. `--push` still gates them,
//                 because a prefix that is SHORTER than the last push would be a rewind, and the
//                 index records bytes so a rewind is visible rather than quiet.
//
//   REWRITTEN     captures/*.txt under stitch (main.rs:818) and under shell eviction (:5336),
//                 letters.json (:3447), panes.json (:3299) — all `fs::write`, truncate-then-write.
//                 A prefix is NOT valid state here: an empty or NUL-filled capture is a seat that
//                 wakes as a stranger. These are the files the gate exists for, and a path that
//                 will not come back stable ABORTS THE PUSH by name rather than travelling torn.
//
// WHAT THIS TOOL WILL NOT DO. It will not push while any single file is over GitHub's 100 MB hard
// limit — checked before git is touched at all, because a rejected push leaves a commit behind and
// the next reader cannot tell a refused set from a delivered one. It will not push to a repository
// it has not itself confirmed is private. It will not `git add -A` or take a bare `git commit`
// (the 2026-09-04 capture at 38ae5c2: `commit` needs no `add` and takes whatever is in the shared
// index). It does not push the record repo and never touches it.
//
// ─────────────────────────────────────────────────────────────────────────────────────────────

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const manifestMod = require('./state-manifest.js');
const { globToRe, walk } = manifestMod;

const REPO = path.resolve(__dirname, '..', '..');
const MANIFEST_PATH =
  (process.env.STATE_MANIFEST || '').trim() || path.join(REPO, 'consonance', 'state-manifest.json');

/** GitHub's hard per-file limit. Not a preference — a push over it is rejected by the server. */
const FILE_CAP = 100 * 1024 * 1024;

/** How many times the stable read may try before it gives up and names the path. */
const STABLE_TRIES = 8;

/**
 * How long a file must have gone UNWRITTEN before its bytes may be trusted.
 *
 * Measured, both ends: a whole-file rewrite of a 4.7 MB capture takes ~1.08 ms, and the harvest
 * loop that issues them polls every 250 ms. 150 ms is two orders of magnitude clear of the write
 * and comfortably inside the poll, so a pane that is actively streaming still has a window every
 * cycle in which its tail can be read whole. Raise it and a busy pane never syncs; lower it and
 * the gate goes back to certifying half-written files, which is the defect it was added to fix.
 */
const SETTLE_MS = 150;

const INDEX_NAME = 'state-set.json';
const STATUS_NAME = 'state-sync.status.json';
const COMPLETION_NAME = 'sync-completion.json';
const RECEIPT_NAME = 'state-sync.push.json';

/** An EMPTY file here where the state set's copy is not empty is most often a program between emptying a file and writing it again, and on a busy
 *  disk that takes longer than SETTLE_MS. It is believed only once it has been empty this long. */
const EMPTY_MS = 3000;

/**
 * THIS PROCESS, named so a caller can prove a receipt is about the run it just started.
 *
 * Tonight's failure, twice in one hour: a reading taken at 04:05 was reported at 04:33 as though it
 * were current, and "I re-checked" was written into a ring when no check had run. Both are one
 * defect — a READING treated as a STATE. A receipt with no run identity is that defect with a file
 * behind it: a caller finds `outcome: "PUSHED"` on disk and cannot tell whether this run wrote it
 * or last night's did. The pid is checkable by whoever SPAWNED the process, and needs no clock.
 */
const RUN_ID = `${process.pid}-${Date.now()}`;

// ── corpus resolution ────────────────────────────────────────────────────────────────────────
// Same law as state-manifest.js and portable-paths: env, then this machine's config, then REFUSE.
// A literal fallback is how a tool comes to report about a disk nobody asked about.

function dataDir() {
  return manifestMod.dataDir();
}

function stateDir() {
  const env = (process.env.CONSONANCE_STATE || '').trim();
  if (env) return env;
  try {
    const cfg = JSON.parse(
      fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^\ufeff/, '')
    );
    if (cfg.state_dir) return cfg.state_dir;
  } catch (_) { /* fall through */ }
  // No literal fallback (L065, pane E; portable-paths REVIEW at this line). A machine's own path returned
  // as everybody's default is another machine's disk the moment this file leaves the box that wrote it.
  throw new Error('no state dir declared: set state_dir in ~/.consonance.json or CONSONANCE_STATE. '
    + 'Nothing was read and nothing was sent.');
}

/**
 * Where THIS machine mints its instance directories.
 *
 * Resolved the same way `main.rs` resolves it (`instances_root()`, :753) and in the same order as
 * everything else here: env, then this machine's config, then the same literal default the app
 * falls back to. It is deliberately NOT read from the arriving set — an instances root taken from
 * the other machine's files is exactly the defect this packet exists to remove.
 */
function instancesRoot() {
  const env = (process.env.CONSONANCE_INSTANCES || '').trim();
  if (env) return env;
  try {
    const cfg = JSON.parse(
      fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^﻿/, '')
    );
    if (cfg.instances_dir && String(cfg.instances_dir).trim()) return String(cfg.instances_dir).trim();
  } catch (_) { /* fall through */ }
  return path.join(os.homedir(), 'claude-instances');
}

/**
 * This machine's name, for the per-machine rows.
 *
 * `machine_tag` from ~/.consonance.json when it is there, the hostname otherwise. NEVER
 * `install_id` — that file is FORBIDDEN under the data root by this manifest's own list, and the
 * reason is exactly this kind of use: an identity read from inside the travelling set is an
 * identity both machines share.
 */
function machineTag() {
  const env = (process.env.CONSONANCE_MACHINE || '').trim();
  if (env) return env;
  try {
    const cfg = JSON.parse(
      fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^\ufeff/, '')
    );
    if (cfg.machine_tag) return String(cfg.machine_tag);
  } catch (_) { /* fall through */ }
  return os.hostname();
}

// ── the stable read ──────────────────────────────────────────────────────────────────────────

/**
 * Read a file the app may be rewriting underneath us, or return null having touched nothing.
 *
 * stat → read → read again → stat, and size, mtime and bytes must all agree across the whole
 * operation. (There was a second stat between the reads; the mutation pass proved it dead — the
 * final one is strictly later and compares against the same first stat.) The second
 * read is not belt-and-braces: `fs::write` truncates first, so a read that begins inside the
 * window sees size 0 and returns an EMPTY BUFFER THAT MATCHES ITS OWN STAT. Only comparing two
 * reads separated in time catches that, and it is the case that was measured 1,812 times out of
 * 1,833 against a continuous rewriter.
 *
 * Returns { buf, attempts } or { buf: null, attempts } — never a partial answer, never a throw.
 */
function sleepSync(ms) {
  // A synchronous sleep, because the whole tool is synchronous and a settle window has to be
  // waited out rather than polled hot — polling hot is what turned the source read into a
  // denial of service against the app's own writer in the first measurement.
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function stableRead(p, tries = STABLE_TRIES, settleMs = SETTLE_MS) {
  let lastErr = null;
  for (let i = 1; i <= tries; i++) {
    let a, c, buf, buf2;
    try { a = fs.statSync(p); } catch (e) { lastErr = e; continue; }

    // THE QUIESCENCE GATE, and it is here because the stat/read/stat/read gate ALONE WAS NOT
    // ENOUGH — measured by this file's own test before it was added: racing a real second process
    // that truncate-rewrote a 200 KB file, the four-step gate ACCEPTED 6 TORN BUFFERS OUT OF 28.
    // The reason is the one thing the four steps cannot see: fs::write leaves the file at an
    // intermediate LENGTH that is stable for as long as the writer is descheduled, with the same
    // mtime throughout, so both reads agree with each other and with both stats — and every one
    // of those agreements is about the same half-written file.
    //
    // So the read side cannot certify a rewritten file at all. What CAN be certified is that
    // nobody has written it recently: a whole-file rewrite of a 4.7 MB capture was measured at
    // ~1.08 ms, and the harvest loop that issues them polls every 250 ms. A file whose mtime is
    // SETTLE_MS in the past is therefore not inside a write; it is between them.
    //
    // THIS IS THE QUIESCENT-MOMENT ANSWER, made checkable rather than argued: the state moves
    // between writes, not during one, and a file that never goes quiet is REFUSED BY NAME rather
    // than carried torn.
    const age = Date.now() - a.mtimeMs;
    if (a.mtimeMs > Date.now() + 1000) {
      // A future mtime means the clock moved or something is writing with a time we cannot
      // reason about. Refusing is the only honest reading: no wait makes a future file old.
      return { buf: null, attempts: i, err: 'FUTURE_MTIME' };
    }
    if (age < settleMs) { sleepSync(Math.min(settleMs - age + 5, settleMs)); continue; }

    try { buf = fs.readFileSync(p); } catch (e) { lastErr = e; continue; }

    // A SHORT READ IS ITS OWN CASE. `readFileSync` sizes its buffer from a stat and then reads;
    // a file that shrank in between comes back shorter than the stat that shaped it, and that is
    // a comparison of a BUFFER against a STAT, which no later stat-to-stat check can make.
    if (buf.length !== a.size) continue;

    try { buf2 = fs.readFileSync(p); } catch (e) { lastErr = e; continue; }
    if (!buf.equals(buf2)) continue;

    // ONE STAT AFTER BOTH READS, not two.
    //
    // There was a second `stat` between the reads, comparing size and mtime against `a`. The
    // mutation pass proved it dead: deleting its comparison changed no test, because this check
    // is strictly later, compares against the same `a`, and therefore subsumes it. Keeping it
    // would have been a line that cannot fail — the shape this room is otherwise careful to
    // distrust — so it is gone rather than explained. One syscall less per file, too.
    try { c = fs.statSync(p); } catch (e) { lastErr = e; continue; }
    if (c.size !== a.size || c.mtimeMs !== a.mtimeMs) continue;
    return { buf, attempts: i, err: null };
  }
  return { buf: null, attempts: tries, err: lastErr && lastErr.code ? lastErr.code : null };
}

/** A file's bytes, or null when there is none. Any other failure is tried again for a moment and then THROWN: a file that cannot be read now is not
 *  a file that is not there, and what follows from "not there" is writing over it. */
function readIfThere(p) {
  for (let i = 1; ; i++) {
    try { return fs.readFileSync(p); } catch (e) {
      if (e.code === 'ENOENT') return null;
      if (i >= 5) { e.message = `${p} is there and cannot be read: ${e.message}`; throw e; }
      sleepSync(50);
    }
  }
}

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

// ── classification, borrowed rather than reimplemented ───────────────────────────────────────

function loadManifest() {
  const man = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8').replace(/^\ufeff/, ''));
  // ONE IMPLEMENTATION OF THE RULE SET, and this was the last piece still duplicated. This
  // function used to carry its own copy of three of the four checks; a fourth added to the checker
  // would have been silently absent here, so the transport and its checker could disagree about
  // whether the manifest is valid while both printed green \u2014 the exact failure this file's
  // exported `globToRe` already exists to prevent.
  const errors = manifestMod.classErrorsFor(man);
  return {
    man,
    errors,
    rules: man.rules.map((r) => ({ ...r, re: globToRe(r.glob) })),
    forbidden: (man.forbidden || []).map((f) => ({ ...f, re: globToRe(f.glob) })),
  };
}

/**
 * Walk the data dir and split it the way the manifest says.
 *
 * `unplaced` and `violations` are returned rather than tolerated: a push under an unclassified
 * path is a path travelling or failing to travel BY ACCIDENT, which is the one outcome the
 * manifest was built to make impossible. The caller refuses on either.
 */
function classify(DATA, m) {
  const paths = walk(DATA);
  const travels = [];
  const unplaced = [];
  const violations = [];
  const broken = [];
  for (const p of paths) {
    if (p.kind === 'unreadable' || p.kind === 'unstattable') { broken.push(p); continue; }
    const f = m.forbidden.find((f) => f.re.test(p.rel));
    if (f) { violations.push({ rel: p.rel, why: f.why }); continue; }
    const r = m.rules.find((r) => r.re.test(p.rel));
    if (!r) { unplaced.push(p.rel); continue; }
    if (r.class === 'TRAVELS' && p.kind === 'file') travels.push({ rel: p.rel, bytes: p.bytes, why: r.glob });
  }
  travels.sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0));
  return { travels, unplaced, violations, broken, walked: paths.length };
}

// ── git, always by named path ────────────────────────────────────────────────────────────────

function git(cwd, args, opts = {}) {
  return execFileSync('git', ['-C', cwd, ...args], {
    encoding: 'utf8',
    stdio: opts.inherit ? 'inherit' : ['ignore', 'pipe', 'pipe'],
    maxBuffer: 64 * 1024 * 1024,
  });
}

function gitTry(cwd, args) {
  try { return { ok: true, out: git(cwd, args).trim() }; }
  catch (e) { return { ok: false, out: '', err: String((e.stderr || e.stdout || e.message || '')).trim() }; }
}

/**
 * Is the remote this tree pushes to actually private?
 *
 * FAILS CLOSED, and the reason is in the packet that asked for it: the chair ran this check and
 * reported the answer, which is precisely the arrangement this room does not trust. An answer
 * relayed is not an answer measured. If `gh` is absent, unauthenticated, or the repo cannot be
 * read, this returns `unknown` and the push REFUSES — a private repo and a repo nobody could ask
 * about read identically from here, and this one carries the keeper's board.
 */
function remotePrivacy(cwd) {
  const url = gitTry(cwd, ['remote', 'get-url', 'origin']);
  if (!url.ok || !url.out) return { state: 'unknown', why: 'no origin remote on the state tree', repo: null };
  const m = url.out.match(/github\.com[/:]([^/]+)\/([^/.]+)(?:\.git)?$/i);
  if (!m) return { state: 'unknown', why: `origin is not a github remote this check understands: ${url.out}`, repo: null };
  const repo = `${m[1]}/${m[2]}`;
  try {
    const out = execFileSync('gh', ['repo', 'view', repo, '--json', 'isPrivate,visibility'], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    });
    const j = JSON.parse(out);
    return { state: j.isPrivate === true ? 'private' : 'PUBLIC', why: `gh: visibility=${j.visibility}`, repo };
  } catch (e) {
    return { state: 'unknown', why: `gh repo view failed: ${String(e.stderr || e.message).trim().split('\n')[0]}`, repo };
  }
}

/**
 * One commit hash per machine, read from the state tree's own log.
 *
 * Each machine's push touches `machines/<tag>.json` and nothing else does, so the last commit to
 * touch that path IS that machine's last sync. Read locally, so it is honest about what it is:
 * the other machine's head AS OF THIS MACHINE'S LAST FETCH, never a live reading of a machine
 * that may have moved since.
 */
function machineHeads(STATE) {
  const dir = path.join(STATE, 'machines');
  let names = [];
  try { names = fs.readdirSync(dir).filter((n) => n.endsWith('.json')); } catch (_) { return []; }
  const out = [];
  for (const n of names.sort()) {
    const tag = n.replace(/\.json$/, '');
    const r = gitTry(STATE, ['log', '-1', '--format=%h %ct', '--', `machines/${n}`]);
    const [sha, ct] = (r.ok ? r.out : '').split(/\s+/);
    let at = null;
    try { at = JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8')).at || null; } catch (_) { /* keep null */ }
    out.push({ machine: tag, commit: sha || null, committed_at: ct ? Number(ct) * 1000 : null, at });
  }
  return out;
}

function writeStatus(DATA, STATE, diverged) {
  const head = gitTry(STATE, ['rev-parse', '--short', 'HEAD']);
  const status = {
    written: new Date().toISOString(),
    by: 'state-sync.js',
    this_machine: machineTag(),
    state_dir: STATE,
    head: head.ok ? head.out : null,
    machines: machineHeads(STATE),
    limit: 'AS OF THIS MACHINE\'S LAST PUSH OR PULL. It cannot see a machine that has synced since.',
  };
  // D133: ADDED, never renamed — chain-status reads this file. `rows_compared` says whether DIVERGED could be seen.
  status.relation = { ...syncRelation(status, diverged), rows_compared: Array.isArray(diverged) };
  try { fs.writeFileSync(path.join(DATA, STATUS_NAME), JSON.stringify(status, null, 2)); } catch (_) { /* a status file is not worth failing a sync over */ }
  return status;
}

/**
 * What actually happened on this push, in a form a caller can GATE on.
 *
 * WHY THIS EXISTS AND WHY AN EXIT CODE WILL NOT DO. `--push` returns 0 from four different places
 * — pushed, nothing changed, --dry-run, --no-remote — and 1 from eight, of which exactly one (a
 * path that will not settle) is worth retrying and the rest are not. So the exit code cannot answer
 * either question a CLOSE has to ask: did the state actually reach the remote, and is this failure
 * one to wait out or one to stop on. The only alternative is for the caller to read this tool's
 * PROSE, which is a relayed answer — the thing this room keeps being wrong about.
 *
 * Written on EVERY termination of the push that got far enough to know where the data dir is. A
 * failure to write it is swallowed, because a caller that finds no receipt for its own run must
 * refuse, and refusing is the safe direction. STAYS in the manifest: a per-machine record of a
 * per-machine act, and a travelled copy would tell the desktop the laptop's push was its own.
 */
function writeReceipt(DATA, o) {
  if (!DATA) return;
  try {
    fs.writeFileSync(
      path.join(DATA, RECEIPT_NAME),
      JSON.stringify({ version: 1, run_id: RUN_ID, pid: process.pid, at: new Date().toISOString(), machine: machineTag(), ...o }, null, 2) + '\n'
    );
  } catch (_) { /* the caller refuses on a missing receipt; that is the safe way for this to fail */ }
}

// ── the state tree's own settings ────────────────────────────────────────────────────────────

/**
 * `* -text` in the state tree, and it is load-bearing rather than tidy.
 *
 * `core.autocrlf` is TRUE on this machine (measured in the clone the chair made). Without this
 * file git rewrites every LF to CRLF on checkout, so the desktop's `board.jsonl` would be
 * byte-different from the laptop's the moment it arrived: every sha256 in the index would
 * mismatch, and the completeness check would go red for a reason that has nothing to do with a
 * missing path. Worse if it went unnoticed — the room's readers would be parsing a file whose
 * every line ends differently from the one that was written.
 */
function ensureTreeSettings(STATE) {
  const written = [];
  const ga = path.join(STATE, '.gitattributes');
  const want =
    '# state-sync.js (L052). Byte-exact or the sha256 index is meaningless.\n' +
    '# core.autocrlf is true on at least one machine here; without this line git rewrites LF to\n' +
    '# CRLF on checkout and every file in this repo arrives byte-different from the one pushed.\n' +
    '* -text\n';
  let cur = null;
  try { cur = fs.readFileSync(ga, 'utf8'); } catch (_) { /* absent */ }
  if (cur !== want) { fs.writeFileSync(ga, want); written.push('.gitattributes'); }
  return written;
}

// ── the push's divergence gate (D133) ───────────────────────────────────────────────────────
//
// WHY. A push copies this machine's travelling files OVER the state tree's. For an append-only file
// with more than one writer (the manifest's `install: "fast-forward"` set) that is only safe when this
// machine already holds every row the state copy holds; otherwise the push REMOVES the other machine's
// rows from the head. cmdPush never checked (A's D132 §4: `appendOnlyCompare` ran only on the pull side),
// and it measured 0 only because D106's union had brought L's rows in. The Leave window is about to
// call this push with no one reading its output (A, D133), so the check is here, before the first byte.
//
// THE UNIT IS writeUnion's STEP 7: complete lines, as a MULTISET. A line the state copy holds twice and
// this machine once is one row short, not zero, so a set test cannot make this check (A's FATAL-1: the
// board carried 7,514 repeated lines). A partial last line on this side is a writer mid-line and is not
// yet a row (`completeLines`).
//
// TWO MORE QUESTIONS, asked before the first byte too. (1) Did another machine push last, and was its set only PULLED here and never installed? Then
// this machine's older letters, roster and captures would go back over the newer ones; no row test sees that, because those files are replaced
// whole. (2) Is every state copy, at the moment it is written over, still the one the gate read?

/** How many complete lines of `stateBuf` `localBuf` does not cover, as a multiset, and where the first sits. */
function stateOnlyLines(localBuf, stateBuf) {
  const have = new Map();
  for (const l of LU.completeLines(localBuf, 0).lines) have.set(l, (have.get(l) || 0) + 1);
  const stateLines = LU.completeLines(stateBuf, 0).lines;
  let short = 0, first = null;
  stateLines.forEach((l, i) => {
    const n = have.get(l) || 0;
    if (n > 0) have.set(l, n - 1);
    else { short++; if (first === null) first = i + 1; }
  });
  return { short, first, stateLines: stateLines.length };
}

/**
 * The travelling append-only files whose state copy holds rows this machine's copy lacks. `localBuf(rel)`
 * returns this machine's bytes (the push passes the stable reads it already took). A state copy that does
 * not exist yet holds nothing, so it can lack nothing: a first push of a file is allowed.
 */
function pushDivergence(travels, rules, stateDataRoot, localBuf) {
  const out = [];
  for (const t of travels) {
    if (installModeFor(t.rel, rules) !== 'fast-forward') continue;
    const stateBuf = readIfThere(path.join(stateDataRoot, t.rel.split('/').join(path.sep)));
    if (!stateBuf) continue;
    const local = localBuf(t.rel);
    if (!local) continue;
    const d = stateOnlyLines(local, stateBuf);
    if (d.short) out.push({ path: t.rel, state_only_lines: d.short, first_state_only_line: d.first, state_lines: d.stateLines });
  }
  return out;
}

/** The set another machine pushed last, when it was pulled into this state tree and never installed here: { machine, commit }, else null. An install
 *  is read from the trips in this machine's completion record. */
function notInstalled(DATA, STATE) {
  const last = gitTry(STATE, ['log', '-1', '--format=%H', '--name-only', '--', 'machines']);
  const [commit, ...names] = (last.ok ? last.out : '').split('\n').map((l) => l.trim()).filter(Boolean);
  if (!commit) return null;
  const tags = names.map((n) => path.posix.basename(n, '.json'));
  if (tags.includes(machineTag())) return null;
  let rec = {}; try { rec = JSON.parse(fs.readFileSync(path.join(DATA, COMPLETION_NAME), 'utf8').replace(/^\ufeff/, '')); } catch (_) { /* no record: nothing was installed here */ }
  const installed = [...(Array.isArray(rec.trips) ? rec.trips : []), rec].filter((t) => t && t.installed === true && t.head);
  return installed.some((t) => gitTry(STATE, ['merge-base', '--is-ancestor', commit, t.head]).ok) ? null : { machine: tags[0] || '?', commit };
}

/** The list of files the last commit's index holds, or null: the COMMITTED index, never the one in the working tree, which a push that failed at
 *  its commit has already written. */
function committedFiles(STATE) {
  const r = gitTry(STATE, ['show', `HEAD:${INDEX_NAME}`]);
  try { return r.ok ? JSON.parse(r.out).files : null; } catch (_) { return null; }
}

/** How many commits here are not on the remote, as far as the last fetch or push says. */
function unpushed(STATE) {
  const b = gitTry(STATE, ['rev-parse', '--abbrev-ref', 'HEAD']);
  const n = gitTry(STATE, ['rev-list', '--count', 'HEAD', '--not', `refs/remotes/origin/${b.ok ? b.out : 'main'}`]);
  return Number((n.ok ? n : gitTry(STATE, ['rev-list', '--count', 'HEAD'])).out || 0);
}

function divergenceRefusal(diverged, DATA) {
  return `DIVERGED — ${diverged.length} travelling append-only file(s) in the state tree hold rows this machine's copy lacks.\n` +
    '  Pushing would REMOVE them from the head, so NOTHING was written, committed or pushed:\n' +
    diverged.map((d) => `  ${d.path}  ${d.state_only_lines} row(s) only in the state copy (the first at its line ${d.first_state_only_line})`).join('\n') +
    '\n  RECOVER: union them into this machine first, one file at a time, then push again:\n' +
    diverged.map((d) => `      node consonance/tools/ledger-union.js --data "${DATA}" --write --file ${d.path}`).join('\n') +
    '\n  (the union keeps the original beside the file as <file>.pre-union-<stamp>).';
}

// ── push ─────────────────────────────────────────────────────────────────────────────────────

function cmdPush(args) {
  const dryRun = args.includes('--dry-run');
  const noRemote = args.includes('--no-remote');
  const DATA = dataDir();
  const STATE = stateDir();
  // Every exit below goes through this, so a caller can gate on WHAT HAPPENED rather than on an
  // exit code that four different outcomes share. See writeReceipt.
  const done = (rc, outcome, extra) => { writeReceipt(DATA, { outcome, rc, state_dir: STATE, data_dir: DATA, ...(extra || {}) }); return rc; };
  if (!DATA) return refuse('no corpus declared — CONSONANCE_DATA unset and ~/.consonance.json has no data_dir', 2);
  if (!fs.existsSync(DATA)) return refuse(`data dir does not exist: ${DATA}`, 2);
  if (!fs.existsSync(path.join(STATE, '.git'))) return done(refuse(`state tree is not a git repository: ${STATE}`, 2), 'NO_STATE_TREE', { why: `${STATE} is not a git repository` });

  const m = loadManifest();
  if (m.errors.length) {
    return done(refuse(
      'CLASS ERROR in the manifest — nothing is classified, so nothing is pushed:\n  ' + m.errors.join('\n  '), 1
    ), 'REFUSED_MANIFEST', { why: m.errors.join('; ') });
  }

  const c = classify(DATA, m);
  if (c.violations.length) {
    return done(refuse(
      'FORBIDDEN PATH PRESENT under the data root. Its existence here is the fault, not its column:\n' +
        c.violations.map((v) => `  ${v.rel}\n    ${v.why}`).join('\n'), 1
    ), 'REFUSED_FORBIDDEN', { paths: c.violations.map((v) => v.rel) });
  }
  if (c.unplaced.length) {
    return done(refuse(
      `${c.unplaced.length} path(s) match no rule. Each would travel or fail to travel by accident:\n` +
        c.unplaced.map((p) => '  ' + p).join('\n') +
        '\n  Rule them in consonance/state-manifest.json, then push.', 1
    ), 'REFUSED_UNPLACED', { paths: c.unplaced });
  }

  // A path that is there and cannot be read is in no class, so nothing below would miss it. One that is gone by now was a file that came and went.
  const unread = c.broken.filter((p) => {
    const r = m.rules.find((x) => x.re.test(p.rel));
    if (r && r.class !== 'TRAVELS') return false;
    try { fs.lstatSync(path.join(DATA, p.rel.split('/').join(path.sep))); return true; } catch (e) { return e.code !== 'ENOENT'; }
  });
  if (unread.length) {
    return done(refuse(`${unread.length} path(s) are there and cannot be read, so the set would have travelled without them. Nothing was pushed:\n` +
      unread.map((p) => `  ${p.rel || '(the data dir itself)'}  (${p.kind})`).join('\n') + '\n  Make them readable, or remove them, then push again.', 1),
    'REFUSED_UNREADABLE', { why: `${unread.length} path(s) cannot be read: ${unread.map((p) => p.rel).join(', ')}`, paths: unread.map((p) => p.rel) });
  }

  // THE CAP, CHECKED BEFORE GIT IS TOUCHED AT ALL. A push that gets as far as the server and is
  // rejected leaves a commit behind, and the next reader cannot tell a refused set from a
  // delivered one — which is the exact confusion this whole packet is against.
  const over = c.travels.filter((t) => t.bytes > FILE_CAP);
  if (over.length) {
    return done(refuse(
      'OVER GITHUB\'S 100 MB PER-FILE HARD LIMIT — refusing before touching git:\n' +
        over.map((t) => `  ${t.rel}  ${t.bytes} bytes (${mb(t.bytes)})  — cap is ${FILE_CAP}`).join('\n') +
        '\n  This is not a warning. The server rejects the push, and a half-delivered set at the\n' +
        '  destination reads exactly like a whole one. Compact first (P-BOARD-COMPACT), then push.', 1
    ), 'REFUSED_CAP', { paths: over.map((t) => t.rel) });
  }

  // ── the copy, per class, with the gate ──
  const destRoot = path.join(STATE, 'data');
  const files = [];
  const refused = [];
  // D133: every file is READ first and WRITTEN only after the divergence gate has passed. The first build wrote
  // each file into the state tree inside this loop, so a check placed after it would compare against bytes it
  // had just overwritten.
  const bufs = new Map();
  let attemptsMax = 0;
  const destOf = (rel) => path.join(destRoot, rel.split('/').join(path.sep));
  /** What stands at a state copy now: compared again at the moment it is written over. */
  const lookAt = (rel) => { try { const s = fs.statSync(destOf(rel)); return `${s.ino} ${s.size} ${s.mtimeMs}`; } catch (e) { return e.code; } };
  const seen = new Map(c.travels.map((t) => [t.rel, lookAt(t.rel)]));   // before the gate reads them
  const stateHolds = (rel) => { try { return fs.statSync(destOf(rel)).size > 0; } catch (_) { return false; } };
  for (const t of c.travels) {
    const src = path.join(DATA, t.rel.split('/').join(path.sep));
    let r = stableRead(src);
    const emptyFor = () => { try { return Date.now() - fs.statSync(src).mtimeMs; } catch (_) { return Infinity; } };
    while (r.buf && !r.buf.length && stateHolds(t.rel) && emptyFor() < EMPTY_MS) { sleepSync(100); r = stableRead(src); }
    attemptsMax = Math.max(attemptsMax, r.attempts);
    if (!r.buf) {
      refused.push({ rel: t.rel, attempts: r.attempts, err: r.err });
      continue;
    }
    const entry = { path: t.rel, bytes: r.buf.length, sha256: sha256(r.buf), attempts: r.attempts };
    files.push(entry);
    bufs.set(t.rel, r.buf);
  }

  // A REFUSED PATH ABORTS THE WHOLE PUSH. It does not push the rest and mention this one: a set
  // that is complete except for a capture tail is precisely a seat that wakes as a stranger while
  // every other check reads green.
  if (refused.length) {
    return done(refuse(
      `${refused.length} path(s) would not come back STABLE after ${STABLE_TRIES} attempts — the app is\n` +
        '  rewriting them right now, and a torn capture is indistinguishable from a good one at the\n' +
        '  destination. Nothing was pushed:\n' +
        refused.map((r) => `  ${r.rel}${r.err ? '  (last error ' + r.err + ')' : ''}`).join('\n') +
        '\n  Retry between turns. If a path never settles, say so — that is the quiescent-moment\n' +
        '  finding, and it changes the push CADENCE, not this tool.', 1
    ), 'DEFERRED_UNSETTLED', { paths: refused.map((r) => r.rel), tries: STABLE_TRIES });
  }

  // THE DIVERGENCE GATE (D133), before anything reaches the state tree — and before the dry run returns, so a dry run
  // cannot say a push is fine when the real one would refuse. Exit 1, like every other refusal here; the receipt's
  // outcome names it for a caller that gates on WHAT HAPPENED (the Leave window, A's D133).
  let diverged;
  try { diverged = pushDivergence(c.travels, m.rules, destRoot, (rel) => bufs.get(rel)); } catch (e) {
    return done(refuse(`${e.message}\n  Its rows could not be compared, so nothing was written, committed or pushed. Push again when it reads.`, 1), 'REFUSED_UNREADABLE', { why: e.message });
  }
  if (diverged.length) {
    return done(refuse(divergenceRefusal(diverged, DATA), 1), 'REFUSED_DIVERGED', { files: diverged });
  }

  const prevFiles = committedFiles(STATE);
  const other = notInstalled(DATA, STATE);
  if (other) {
    const was = new Map((prevFiles || []).map((f) => [f.path, f.sha256]));
    const extendsIt = (rel) => { const theirs = fs.readFileSync(destOf(rel)); return bufs.get(rel).subarray(0, theirs.length).equals(theirs); };   // everything theirs holds, and more: nothing goes back
    const back = files.filter((f) => was.has(f.path) && was.get(f.path) !== f.sha256 && installModeFor(f.path, m.rules) !== 'fast-forward' && !(stateHolds(f.path) && extendsIt(f.path))).map((f) => f.path);
    if (back.length) {
      const why = `${other.machine} pushed last (${other.commit.slice(0, 9)}) and that set was never installed on ${machineTag()}, so this push would put ${back.length} older file(s) back over it: ${back.join(', ')}`;
      return done(refuse(`${why}\n  Nothing was written, committed or pushed. Take that set in first (what it displaces here is kept under attic/), then push:\n` +
        '      node consonance/tools/state-sync.js --pull --install', 1), 'REFUSED_NOT_INSTALLED', { why, paths: back });
    }
  }

  if (!dryRun) {
    let wrote = 0;
    const moved = (rels) => {
      const why = `the state tree changed while this push was reading it (a pull, or another push): ${rels.join(', ')}`;
      return done(refuse(`${why}\n  What is there was left as it is, and nothing was committed or pushed${wrote ? `; ${wrote} other file(s) had been copied into the tree by then` : ''}. Push again.`, 1), 'REFUSED_STATE_MOVED', { why, paths: rels });
    };
    const late = [...bufs.keys()].filter((rel) => lookAt(rel) !== seen.get(rel));
    if (late.length) return moved(late);
    for (const [rel, buf] of bufs) {
      const dest = destOf(rel);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      if (lookAt(rel) !== seen.get(rel)) return moved([rel]);
      fs.writeFileSync(dest, buf);
      wrote++;
    }
  }

  const total = files.reduce((n, f) => n + f.bytes, 0);
  const tag = machineTag();

  if (dryRun) {
    console.log(`state-sync --push --dry-run · ${tag} · ${DATA} -> ${STATE}`);
    console.log(`  ${c.walked} paths walked · ${files.length} TRAVELS files · ${total} bytes (${mb(total)})`);
    console.log(`  stable-read attempts, max: ${attemptsMax}`);
    console.log('  nothing written, nothing committed, nothing pushed.');
    return done(0, 'DRY_RUN', { files: files.length, bytes: total });
  }

  // NOTHING CHANGED IS DECIDED ON CONTENT, NOT ON THE CLOCK.
  //
  // Found by this file's own test: the index and the machine row each carry an `at` timestamp, so
  // writing them unconditionally made EVERY push a commit — a repository that grows a commit per
  // turn whether or not one byte of state moved, and an in-sync line that shows both machines
  // advancing when neither has said anything. The comparison is the file list with its hashes;
  // the timestamps ride along only when something actually moved.
  const same =
    prevFiles &&
    prevFiles.length === files.length &&
    prevFiles.every((p, i) => p.path === files[i].path && p.bytes === files[i].bytes && p.sha256 === files[i].sha256);
  // NOTHING CHANGED IS NOT THE SAME CLAIM AS NOTHING IS OWED. With --no-remote the receipt says only that no commit was made HERE, and close.js
  // asks the remote itself. A plain --push is asked to reach the remote, so a commit an earlier push left here is pushed by this one.
  const owed = noRemote ? 0 : unpushed(STATE);
  const nothingNew = () => {
    const h = gitTry(STATE, ['rev-parse', '--short', 'HEAD']);
    console.log(`state-sync --push · ${tag} · nothing changed since ${h.ok ? h.out : '?'} — no commit made.`);
    if (owed) { console.log(`  ${owed} commit(s) here are not on the remote yet: pushing them now.`); return null; }
    printHeads(writeStatus(DATA, STATE));
    return done(0, 'NOTHING_CHANGED', { head: h.ok ? h.out : null, files: files.length, bytes: total });
  };
  if (same) { const rc = nothingNew(); if (rc !== null) return rc; }

  let head = gitTry(STATE, ['rev-parse', '--short', 'HEAD']), changed = [];
  if (!same) {

    // ── the index: what the other machine checks itself against ──
    const index = {
      version: 1,
      written_by: 'consonance/tools/state-sync.js',
      machine: tag,
      at: new Date().toISOString(),
      source_data_dir: DATA,
      manifest_version: m.man.version,
      totals: { files: files.length, bytes: total },
      files,
      how_to_verify: 'node consonance/tools/state-sync.js --verify',
    };
    fs.writeFileSync(path.join(STATE, INDEX_NAME), JSON.stringify(index, null, 2) + '\n');

    fs.mkdirSync(path.join(STATE, 'machines'), { recursive: true });
    fs.writeFileSync(
      path.join(STATE, 'machines', `${tag}.json`),
      JSON.stringify({ machine: tag, at: index.at, files: files.length, bytes: total }, null, 2) + '\n'
    );

    const extra = ensureTreeSettings(STATE);

    // ── git, BY NAMED PATH on the commit and not only on the add ──
    // 38ae5c2, 2026-09-04: `git commit` needs no `add` at all and takes whatever is in the shared
    // index. The state tree is not shared today and this rule still applies, because the day it is
    // shared nobody will remember to add the pathspec.
    const paths = ['data', INDEX_NAME, `machines/${tag}.json`, ...extra];
    const addR = gitTry(STATE, ['add', '--', ...paths]);
    if (!addR.ok) return done(refuse(`git add failed in the state tree: ${addR.err}`, 1), 'GIT_FAILED', { stage: 'add', why: addR.err });

    const staged = gitTry(STATE, ['diff', '--cached', '--name-only', '--', ...paths]);
    if (!staged.ok) return done(refuse(`git diff --cached failed: ${staged.err}`, 1), 'GIT_FAILED', { stage: 'diff --cached', why: staged.err });
    changed = staged.out ? staged.out.split('\n').filter(Boolean) : [];

    if (changed.length === 0 && head.ok) { const rc = nothingNew(); if (rc !== null) return rc; } else {
      const msg =
        `state: ${tag} ${index.at}\n\n` +
        `${files.length} files, ${total} bytes. Manifest v${m.man.version}, TRAVELS column.\n` +
        `Copied by stable read (stat/read/stat/read), never CopyFileW and never a hard link —\n` +
        `both of those were measured to fail silently (state-sync.js header).\n\n` +
        `Written by the pane A seat on ${tag}.\n`;
      const commit = gitTry(STATE, ['-c', 'core.autocrlf=false', 'commit', '-m', msg, '--', ...paths]);
      if (!commit.ok) return done(refuse(`git commit failed in the state tree: ${commit.err}`, 1), 'GIT_FAILED', { stage: 'commit', why: commit.err });
      head = gitTry(STATE, ['rev-parse', '--short', 'HEAD']);

      console.log(`state-sync --push · ${tag} · committed ${head.ok ? head.out : '?'} · ${changed.length} path(s) · ${mb(total)}`);
    }
  }

  if (noRemote) {
    console.log('  --no-remote: committed locally, NOT pushed. The other machine cannot see this yet.');
    const st = writeStatus(DATA, STATE);
    printHeads(st);
    return done(0, 'LOCAL_ONLY', { head: head.ok ? head.out : null, files: files.length, bytes: total, changed: changed.length });
  }

  // ── privacy, verified here and not accepted from anyone ──
  const priv = remotePrivacy(STATE);
  if (priv.state !== 'private') {
    console.error('');
    console.error(`  REFUSING TO PUSH: could not confirm ${priv.repo || 'the remote'} is private.`);
    console.error(`  ${priv.why}`);
    console.error('  The commit is made and is safe locally. Confirm with:');
    console.error(`      gh repo view ${priv.repo || '<owner/repo>'} --json isPrivate`);
    console.error('  then re-run --push. Failing closed is deliberate: from here, a private repo and');
    console.error('  a repo nobody could ask about read identically, and this one carries the board.');
    writeStatus(DATA, STATE);
    return done(1, 'REFUSED_PRIVACY', { privacy: priv, head: head.ok ? head.out : null });
  }
  console.log(`  privacy verified here: ${priv.repo} ${priv.why}`);

  const branch = gitTry(STATE, ['rev-parse', '--abbrev-ref', 'HEAD']);
  const push = gitTry(STATE, ['push', '-u', 'origin', branch.ok ? branch.out : 'main']);
  if (!push.ok) {
    console.error('');
    console.error(`  PUSH FAILED — the commit stands locally, the remote does not have it: ${push.err}`);
    writeStatus(DATA, STATE);
    return done(1, 'PUSH_FAILED', { why: push.err, privacy: priv, head: head.ok ? head.out : null });
  }
  console.log(`  pushed to origin/${branch.ok ? branch.out : 'main'}`);
  const st = writeStatus(DATA, STATE);
  printHeads(st);
  return done(0, 'PUSHED', { head: head.ok ? head.out : null, files: files.length, bytes: total, privacy: priv, branch: branch.ok ? branch.out : null });
}

// ── verify ───────────────────────────────────────────────────────────────────────────────────

/**
 * Check the checked-out tree against the index that came with it.
 *
 * EVERY FAILURE NAMES THE PATH, THE SIDE, AND WHAT WAS EXPECTED. "Incomplete" is not actionable
 * at 8am on another machine — that sentence is the whole reason this function is longer than a
 * boolean.
 */
function verifyTree(STATE) {
  const indexPath = path.join(STATE, INDEX_NAME);
  if (!fs.existsSync(indexPath)) {
    return {
      ok: false,
      why: `no ${INDEX_NAME} in the state tree (${STATE}) — nothing has ever been pushed to it, or the pull did not land it.`,
      failures: [], checked: 0, index: null,
    };
  }
  let index;
  try { index = JSON.parse(fs.readFileSync(indexPath, 'utf8')); }
  catch (e) { return { ok: false, why: `${INDEX_NAME} will not parse: ${e.message}`, failures: [], checked: 0, index: null }; }

  const failures = [];
  const destRoot = path.join(STATE, 'data');
  const claimed = new Set();
  for (const f of index.files) {
    claimed.add(f.path);
    const p = path.join(destRoot, f.path.split('/').join(path.sep));
    let st;
    try { st = fs.statSync(p); } catch (_) {
      failures.push({
        path: f.path, kind: 'ABSENT',
        expected: `${f.bytes} bytes, sha256 ${f.sha256.slice(0, 12)}…`,
        found: 'no such file in the pulled tree',
        where: path.join('data', f.path),
      });
      continue;
    }
    if (st.size !== f.bytes) {
      failures.push({
        path: f.path, kind: 'SIZE',
        expected: `${f.bytes} bytes`, found: `${st.size} bytes`,
        where: path.join('data', f.path),
        note: st.size < f.bytes ? 'SHORT — a truncated arrival, not a stale one' : 'LONGER than the pushed file',
      });
      continue;
    }
    const got = sha256(fs.readFileSync(p));
    if (got !== f.sha256) {
      failures.push({
        path: f.path, kind: 'CONTENT',
        expected: `sha256 ${f.sha256}`, found: `sha256 ${got}`,
        where: path.join('data', f.path),
        note: 'right length, wrong bytes — check .gitattributes `* -text`; a CRLF rewrite lands here',
      });
    }
  }

  // A file in the tree that the index does not claim is not a failure of completeness, but it is
  // a disagreement between the index and the tree and it is reported: it means a path stopped
  // travelling and its stale copy is still sitting at the destination looking current.
  const strays = [];
  (function rec(dir, rel) {
    let entries; try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return; }
    for (const e of entries) {
      const r = rel ? rel + '/' + e.name : e.name;
      if (e.isDirectory()) rec(path.join(dir, e.name), r);
      else if (!claimed.has(r)) strays.push(r);
    }
  })(destRoot, '');

  return {
    ok: failures.length === 0, why: null, failures, strays,
    checked: index.files.length, index,
  };
}

function reportVerify(v, STATE) {
  if (!v.index) {
    console.error(`state-sync --verify: ${v.why}`);
    return 1;
  }
  console.log(`state-sync --verify · ${STATE}`);
  console.log(`  index: ${v.index.files.length} files, ${v.index.totals.bytes} bytes, pushed by ${v.index.machine} at ${v.index.at}`);
  if (v.strays && v.strays.length) {
    console.log(`  ${v.strays.length} file(s) in the tree the index does not claim (stale, or a path that stopped travelling):`);
    for (const s of v.strays.slice(0, 20)) console.log(`    data/${s}`);
    if (v.strays.length > 20) console.log(`    … and ${v.strays.length - 20} more`);
  }
  if (v.ok) {
    console.log(`  COMPLETE — ${v.checked} of ${v.checked} files present, right length, right bytes.`);
    return 0;
  }
  console.error('');
  console.error(`  INCOMPLETE — ${v.failures.length} of ${v.checked} file(s) failed. Each one, by name:`);
  for (const f of v.failures) {
    console.error(`    ${f.kind.padEnd(8)} ${f.path}`);
    console.error(`             at:       ${STATE}${path.sep}${f.where}`);
    console.error(`             expected: ${f.expected}`);
    console.error(`             found:    ${f.found}`);
    if (f.note) console.error(`             note:     ${f.note}`);
  }
  console.error('');
  console.error('  This machine must not start on this set. Re-pull, or push again from the machine');
  console.error(`  that wrote the index (${v.index.machine}).`);
  return 1;
}

// ── pull ─────────────────────────────────────────────────────────────────────────────────────

function cmdPull(args) {
  const DATA = dataDir();
  const STATE = stateDir();
  const doInstall = args.includes('--install');
  if (!DATA) return refuse('no corpus declared — CONSONANCE_DATA unset and ~/.consonance.json has no data_dir', 2);
  if (!fs.existsSync(path.join(STATE, '.git'))) return refuse(`state tree is not a git repository: ${STATE}`, 2);

  const fetch = gitTry(STATE, ['fetch', 'origin']);
  if (!fetch.ok) {
    writeCompletion(DATA, STATE, { verified: false, installed: false, stage: 'fetch', why: fetch.err, failures: [] });
    return refuse(`git fetch failed — nothing changed locally: ${fetch.err}`, 1);
  }
  const branch = gitTry(STATE, ['rev-parse', '--abbrev-ref', 'HEAD']);
  const br = branch.ok && branch.out !== 'HEAD' ? branch.out : 'main';

  // FAST-FORWARD ONLY. A merge on the state tree would mean two machines wrote the same
  // append-only file between syncs, and the honest answer to that is a conflict a person looks
  // at — not a resolution this tool invents at 8am.
  const ff = gitTry(STATE, ['merge', '--ff-only', `origin/${br}`]);
  if (!ff.ok) {
    writeCompletion(DATA, STATE, { verified: false, installed: false, stage: 'fast-forward', why: ff.err, failures: [] });
    return refuse(
      `NOT A FAST-FORWARD — this machine has state the remote does not, or the histories diverged:\n  ${ff.err}\n` +
      '  Refusing to merge. Two machines appending to the same ledger between syncs is the case\n' +
      '  the manifest names as its own precondition; it wants a person, not an automatic merge.', 1
    );
  }

  const v = verifyTree(STATE);
  const rc = reportVerify(v, STATE);
  const head = gitTry(STATE, ['rev-parse', '--short', 'HEAD']);

  if (!v.ok) {
    writeCompletion(DATA, STATE, {
      verified: false, installed: false, stage: 'verify',
      why: v.why || `${v.failures.length} file(s) failed the completeness check`,
      failures: v.failures, head: head.ok ? head.out : null,
    });
    writeStatus(DATA, STATE);
    return rc || 1;
  }

  let installed = false;
  let installedInto = null;
  let rec = null;
  let counts = {};
  if (doInstall) {
    const r = installTree(DATA, STATE, v);
    if (r.rc !== 0) {
      // IT SAYS SO. Until D056-1 this branch exited non-zero and printed NOTHING — the record
      // carried `why` and the operator at the terminal got a bare exit code, which is the same
      // shape as the morning that started all of this. Found by a surviving mutant: nothing could
      // tell a refused install from a silent one, because there was nothing to read.
      console.error('');
      const refusedFiles = r.refused || [];
      if (refusedFiles.length) {
        // L070. The refused files were SKIPPED and every other file of the set landed, so "nothing further was
        // written" would be false here. Each refused file names the rows it would have cost, because a count alone
        // is the "installed 46" failure again: nobody can act on a number that names nothing.
        console.error(`  INSTALL REFUSED FOR ${refusedFiles.length} FILE(S) — ${r.why}`);
        for (const x of refusedFiles) {
          console.error(`    ${x.path} — ${x.kind}. This machine's copy is unchanged. Rows only this machine holds:`);
          for (const l of x.localOnly.slice(0, 10)) console.error(`      line ${l.line}: ${l.row.length > 200 ? l.row.slice(0, 200) + '…' : l.row}`);
          if (x.localOnly.length > 10) console.error(`      … and ${x.localOnly.length - 10} more; every line number is in ${COMPLETION_NAME} refused[].`);
        }
        // L070 rebuild: the pre-scan refuses before the first byte, so the ordinary case writes NOTHING and must say so —
        // the launch relays this exit as "the data dir was not promoted", and that sentence has to be true.
        if (refusedFiles.some((x) => x.raced)) {
          console.error(`  ${r.wrote} file(s) had landed before the ledger changed under the install; nothing after it was written.`);
        } else {
          console.error('  No file of the set was written; this machine\'s data dir is exactly as it was.');
        }
        console.error('  Two writers of one append-only file is a conflict for a person, not something this tool resolves by replacement.');
      } else {
        console.error(`  INSTALL REFUSED — nothing further was written: ${r.why}`);
        console.error(`  ${r.wrote} file(s) had already landed before the refusal; ${COMPLETION_NAME} records installed:false.`);
      }
      writeCompletion(DATA, STATE, {
        verified: true, installed: false, reconciled: false, stage: 'install', why: r.why, failures: [],
        missing: [], installed_files: r.wrote, head: head.ok ? head.out : null,
        refused: refusedFiles.map((x) => ({ path: x.path, kind: x.kind, local_only: x.localOnly.length,
          local_only_lines: x.localOnly.map((l) => l.line), incoming_only: x.incomingOnly })),
      });
      writeStatus(DATA, STATE);
      return r.rc;
    }
    // `installed_files` keeps exactly its old meaning — the arriving bytes were written. A merged ledger is reported
    // separately, because the two are different events and one number cannot carry both (§8). The word "installed" is
    // never printed for a merged file; in the record it is INSTALLED-BY-UNION, and to a person it is "merged".
    counts = { installed_files: r.wrote, skipped_identical: r.skipped, displaced_files: r.displaced,
      union: r.union ? { attempted: r.union.attempted, succeeded: r.union.merged.length, failed: r.union.failed.length, ms: r.union.ms, merged: r.union.merged, failures: r.union.failed } : null };
    console.log(`  installed ${r.wrote} file(s) into ${DATA}; ${r.skipped} already identical; ${r.displaced} displaced file(s) kept at ${r.backup || '(none)'}`);
    if (r.union && r.union.merged.length) {
      console.log(`  ${r.union.merged.length} ledger(s) held rows only this machine had. They were merged, not replaced:`);
      for (const m of r.union.merged) console.log(`    ${m.path} +${m.distinct_rows_added} rows  (merged in ${(m.ms / 1000).toFixed(1)}s)`);
      console.log('  The originals are kept beside them, and each merged file was checked against the original that is kept beside it.');
    }

    // AND NOW THE ONLY LINE THAT IS ENTITLED TO SAY THE SET ARRIVED. Everything above is this
    // process describing its own actions; reconcileInstall reads the destination. See its header.
    rec = reconcileInstall(DATA, v, { state: STATE, merged: new Set((r.installedByUnion || []).map((m) => m.path)) });
    reportReconcile(rec);
    if (!rec.ok) {
      // EXIT 1, AND `installed: false`.
      //
      // The competing option was to print loudly and exit 0 on the grounds that a launcher reading
      // sync-completion.json can already refuse. It is refused for three reasons. (1) The launcher
      // is not the only caller — a shell, a hook, a runbook step and every `&&` read the exit code
      // and read nothing else, and exit 0 over a set that did not arrive is the exact shape of the
      // morning this was written for: "the launch reported success". (2) This file is fail-closed
      // everywhere else it can be wrong about arrival (REFUSING TO PUSH on unconfirmed privacy;
      // exit 1 on an INCOMPLETE tree); a loud-but-zero path here would be a second, weaker standard
      // for the same class of fact. (3) Redundancy is the point, not the objection: the exit code
      // and the record are two independent refusals, and the failure being fixed is precisely one
      // channel being trusted alone.
      //
      // `installed: false` is C's vocabulary, not a new field — sync_launch.rs documents
      // `stage: "install"` with `installed: false` as "the data dir was PARTLY written", which is
      // exactly true here. The partial write is NOT undone: the bytes that landed are correct and
      // what they displaced is in the attic. This says the SET did not arrive, not that nothing did.
      writeCompletion(DATA, STATE, {
        verified: true, installed: false, reconciled: false, stage: 'install',
        why: shortfallWhy(rec), failures: rec.missing, missing: rec.missing,
        reconciled_files: rec.present, reconciled_at: rec.read_at, ...counts,
        head: head.ok ? head.out : null, files: v.checked, bytes: v.index.totals.bytes,
        pushed_by: v.index.machine, pushed_at: v.index.at,
      });
      writeStatus(DATA, STATE);
      return 1;
    }
    installed = true;
    installedInto = DATA;
  } else {
    console.log('');
    console.log('  VERIFIED BUT NOT INSTALLED. The state is in the tree, not in the data dir.');
    console.log('      node consonance/tools/state-sync.js --pull --install');
    console.log('  sync-completion.json records installed:false, so a launcher that reads it can');
    console.log('  refuse rather than start on a verified set that never arrived.');
  }

  const record = writeCompletion(DATA, STATE, {
    verified: true, installed, installed_into: installedInto, stage: 'done', why: null,
    // `null`, not `false`, when no install was attempted: nothing was reconciled because nothing
    // was landed, and a reader must not be able to mistake "not asked" for "asked and short".
    reconciled: rec ? rec.ok : null,
    reconciled_files: rec ? rec.present : null,
    reconciled_at: rec ? rec.read_at : null,
    missing: rec ? rec.missing : [],
    ...counts,
    failures: [], head: head.ok ? head.out : null, files: v.checked, bytes: v.index.totals.bytes,
    pushed_by: v.index.machine, pushed_at: v.index.at,
  });
  const st = writeStatus(DATA, STATE);
  printHeads(st);
  if (record.not_written) {
    console.error(`  THE PULL IS NOT ON RECORD: ${COMPLETION_NAME} still says what an earlier one did, and a launcher reads that. Make ${path.join(DATA, COMPLETION_NAME)} writable and pull again.`);
    return 1;
  }
  return 0;
}

// ── arrival transforms ───────────────────────────────────────────────────────────────────────

/**
 * A TRAVELS file may declare `on_arrival: "<name>"`, and the installer applies that transform
 * before the bytes reach the data dir.
 *
 * WHY THE CONTRACT EXISTS AT ALL, and it is the finding under the finding. `panes.json` travelled
 * with its condition written as a `precondition` — prose beside the rule saying the entry is wrong
 * if the two machines resolve different instance dirs. **A comment cannot fail.** It read as
 * clearance, it was scored as checked, and it was false in a way it could not have expressed: the
 * check PASSES here (both machines resolve `C:\Consonance\instances`) and the migrate still landed
 * a roster where 0 of 4 cwds resolved, because what is machine-bound is not the root — it is the
 * `sibling-<id>` directories minted inside it. The manifest had no way to say "TRAVELS, conditional
 * on a transform", so the condition became a comment. Now it is a name that is validated, dispatched
 * and reconciled, and a rule naming a transform nothing implements is a CLASS ERROR.
 *
 * WHY AT THE INSTALL BOUNDARY. `--install` is callable and IS called directly — B's runbook step, a
 * shell, a hook. A repair living in the launcher would let the installer land a wrong file that only
 * the launcher repairs, so every other caller gets the broken roster: a gate that exists and is not
 * on the path, which is this file's own §4 shape from L055.
 *
 * Each transform is a pair, and the second half is not optional:
 *   apply(srcBuf, ctx)            -> { buf } | { err }
 *   verify(destBuf, srcBuf, ctx)  -> { ok, why }
 * `verify` is what the reconciliation runs INSTEAD of the sha compare, because a transformed file
 * is supposed to differ from the index. It re-derives the property at the destination rather than
 * trusting that `apply` ran — same law as reconcileInstall itself.
 */
const ARRIVAL_TRANSFORMS = {
  'roster-cwds': { apply: rosterApply, verify: rosterVerify },
};

const ROSTER_NAME = 'panes.json';

function underRoot(p, root) {
  const a = path.resolve(p).toLowerCase();
  const b = path.resolve(root).toLowerCase();
  return a === b || a.startsWith(b.endsWith(path.sep) ? b : b + path.sep);
}

function readJsonArray(buf) {
  try {
    const v = JSON.parse(buf.toString('utf8').replace(/^﻿/, ''));
    return Array.isArray(v) ? { rows: v } : { err: 'not a JSON array' };
  } catch (e) { return { err: e.message }; }
}

/**
 * Mint this machine's directory for a pane, deterministically.
 *
 * DETERMINISTIC, AND THAT IS THE REQUIREMENT RATHER THAN A PREFERENCE. `main.rs`'s
 * `prepare_sibling_dir` names a dir from a FRESH uuid, which is right at birth and wrong here: a
 * random name would mint a new directory on every `--install` and orphan the previous one, so the
 * install would stop converging — and `--install` being re-runnable is what the whole reconcile
 * contract rests on. Naming from the pane id gives the same answer every time.
 *
 * `sibling-` is not decoration: `role_for_kept` decides a resumed pane is committee rather than
 * human by its cwd sitting under the instances root, so a dir minted anywhere else brings the seat
 * back as the wrong kind of thing.
 *
 * The dir is left EMPTY on purpose. `warm_resume_brief` (main.rs:5379) writes the seat's CLAUDE.md
 * from its own travelled capture tail at resume, so the intake is rebuilt from the thread rather
 * than shipped stale — but it writes with `fs::write`, which cannot create a missing parent, so the
 * directory itself must exist before the pane resumes. That is the whole reason this mints at all.
 */
function mintSiblingDir(root, pane, taken) {
  const flat = pane.replace(/-/g, '');
  for (const n of [8, 12, 16, 32]) {
    const cand = path.join(root, `sibling-${flat.slice(0, n)}`);
    if (!taken.has(cand.toLowerCase())) return cand;
  }
  return path.join(root, `sibling-${flat}`);
}

/**
 * THE ROSTER TRANSFORM. Adopt the ids and the labels; never the cwds.
 *
 * The ruling is the keeper's, verbatim (`one_house_two_machines_idea_2026-09-08.md:48`): *"the
 * laptop's seats become the seats on both machines"*, committee panes named explicitly. So the pane
 * ids are adopted — they key the capture tails, which are the thread — and the labels with them.
 *
 * The cwd is re-resolved against THIS machine, in one of two ways and no third:
 *   - the destination's own record. The roster already on disk here says which local directory held
 *     this id last time. (The copy `installTree` displaces into `attic/` is the same bytes; this
 *     reads the live file, so it does not depend on a backup having been made.)
 *   - a minted directory, for an id this machine has never seen.
 * On the FIRST sync the second arm does all the work: the two id sets were measured DISJOINT
 * (4 arrived, 5 local, no overlap), so nothing the destination held could supply a cwd for anything
 * that arrived. The first arm is what makes every LATER sync stable.
 *
 * REPLACEMENT, NOT UNION, and it is the standing ruling rather than my preference. A row the
 * destination holds and the arriving set does not is retired — which under `:48` is the design
 * executing ("a retired seat stays revivable"; its tail is in `captures/archive/`). E's D056-2
 * argues for a home-keyed union instead and its reasoning is good, but union RETAINS the
 * destination's rows on the first sync, which is the thing `:48` explicitly forbids. That is not
 * mine to overturn inside this packet. **What is mine is that a retirement must not be silent** —
 * E's F3 residual, that replacement cannot tell retire-by-design from retire-by-direction-of-sync
 * — so every dropped row is returned by name and printed.
 *
 * AMENDED 2026-09-21 (L070): this ruling is the ROSTER's. It was never about append-only files, and it must not be read
 * as one. For those — lap.jsonl and board.jsonl, `install: "fast-forward"` in the manifest — the keeper's word at 06:34
 * (to C's recommendation, `handback/p-l069-ledger-C_2026-09-21.md` §6, librarian notes 5427937) is: never replace;
 * install only when the arriving file extends this machine's row for row, else refuse that file and name the rows.
 * See installModeFor / appendOnlyCompare. The chair's packet called this ruling superseded for those files; read at
 * source, it did not cover them at all (C §3 says the same), so it is kept whole and this note marks its edge.
 *
 * `home` is RECORDED AND NOT CONSUMED, deliberately, on two independent grounds:
 *   - E's F4 residual: an absent home must never default to THIS machine. If it did, D would claim
 *     L's rows as home=D while L keeps them as home=L, and the round trip doubles the roster — the
 *     exact failure union is accused of. So home is taken from the arriving row, else from the
 *     destination's prior record of that pane, else from the INDEX's pusher (the machine that
 *     wrote the set, which on a first adopt is by construction where those seats live). Never from
 *     `machineTag()`.
 *   - `KeptPane` (main.rs:3309) has three fields, so the first `write_kept()` after launch ERASES
 *     this field. A transform that decided anything by reading `home` would be deciding on a value
 *     that vanishes. This one decides by POSITION — arrived rows versus the destination's prior
 *     rows — which cannot be erased. See the hand-back: persisting `home` needs C's struct.
 */
function rosterApply(srcBuf, ctx) {
  const a = readJsonArray(srcBuf);
  if (a.err) return { err: `the arriving roster will not parse (${a.err}) — refusing to write a roster nobody can read` };

  let prior = [];
  try {
    const p = readJsonArray(fs.readFileSync(path.join(ctx.DATA, ROSTER_NAME)));
    if (!p.err) prior = p.rows;
  } catch (_) { /* first arrival here, or nothing on disk */ }
  const priorByPane = new Map(prior.filter((r) => r && typeof r.pane === 'string').map((r) => [r.pane, r]));

  const taken = new Set();
  const rows = [];
  const minted = [];
  for (const r of a.rows) {
    if (!r || typeof r.pane !== 'string' || !r.pane.trim()) {
      return { err: 'the arriving roster has a row with no pane id — refusing to guess which seat it is' };
    }
    const was = priorByPane.get(r.pane);
    let cwd = was && typeof was.cwd === 'string' && underRoot(was.cwd, ctx.instances) ? was.cwd : null;
    if (!cwd || taken.has(path.resolve(cwd).toLowerCase())) {
      cwd = mintSiblingDir(ctx.instances, r.pane, taken);
      minted.push(cwd);
    }
    taken.add(path.resolve(cwd).toLowerCase());
    const row = { pane: r.pane, cwd, label: typeof r.label === 'string' ? r.label : '' };
    const home = r.home || (was && was.home) || ctx.pushedBy;
    if (home) row.home = home;
    rows.push(row);
  }

  const arrivedIds = new Set(rows.map((r) => r.pane));
  const retired = prior.filter((r) => r && r.pane && !arrivedIds.has(r.pane)).map((r) => r.pane);
  return {
    buf: Buffer.from(JSON.stringify(rows, null, 2) + '\n', 'utf8'),
    minted, retired, adopted: rows.length,
  };
}

/**
 * The postcondition, re-derived at the destination.
 *
 * AND THE FIRST CHECK IS THE IMPORTANT ONE. `read_kept()` (main.rs:3320) is
 * `from_str(&s).ok().unwrap_or_default()` — an unparseable roster is INDISTINGUISHABLE FROM AN
 * EMPTY ONE to every caller, and `gc_captures()` builds its keep-set from that call, so a roster
 * this transform garbled would not read as a broken roster: it would read as zero kept panes and
 * archive every committee tail in the house. That reader is E's D056-2 F1, and the librarian found
 * it already cost a visible failure on 2026-08-15 (`journal/2026-08-17.md:95`) with the writing
 * half fixed and the swallowing half left. This arrival path is about to become its second writer.
 * Fixing `read_kept()` is C's; refusing to be the writer that feeds it garbage is mine, and it is
 * this line.
 */
function rosterVerify(destBuf, srcBuf, ctx) {
  const d = readJsonArray(destBuf);
  if (d.err) {
    return { ok: false, why: `the roster at the destination will not parse (${d.err}). read_kept() reads that as ZERO kept panes, not as an error, and gc_captures() would archive every tail.` };
  }
  const s = readJsonArray(srcBuf);
  if (s.err) return { ok: false, why: `the arriving roster will not parse (${s.err})` };

  const want = s.rows.filter((r) => r && r.pane).map((r) => r.pane);
  const got = d.rows.map((r) => (r && r.pane) || '(no pane id)');
  if (got.length !== want.length || want.some((p, i) => got[i] !== p)) {
    return { ok: false, why: `the adopted ids are not the arriving set — wanted [${want.join(', ')}], found [${got.join(', ')}]` };
  }
  for (const r of d.rows) {
    if (typeof r.cwd !== 'string' || !r.cwd) return { ok: false, why: `${r.pane}: no cwd at the destination` };
    if (!underRoot(r.cwd, ctx.instances)) {
      return { ok: false, why: `${r.pane}: cwd is not under this machine's instances root (${ctx.instances}): ${r.cwd}` };
    }
    let st;
    try { st = fs.statSync(r.cwd); } catch (_) {
      return { ok: false, why: `${r.pane}: cwd does not resolve on this machine: ${r.cwd}` };
    }
    if (!st.isDirectory()) return { ok: false, why: `${r.pane}: cwd is not a directory: ${r.cwd}` };
  }
  return { ok: true, why: null };
}

/** The context every transform is handed. Resolved HERE, never from the arriving set. */
function arrivalCtx(DATA, STATE, v, over) {
  const o = over || {};
  let rules = o.rules;
  if (!rules) {
    const m = loadManifest();
    if (m.errors.length) return { err: m.errors };
    rules = m.rules;
  }
  return {
    DATA, rules,
    state: o.state || STATE,
    instances: o.instances || instancesRoot(),
    pushedBy: o.pushedBy || (v && v.index && v.index.machine) || null,
  };
}

/** The transform a path must go through on arrival, or null. First match wins, as classify does. */
function transformFor(rel, rules) {
  const r = (rules || []).find((r) => r.re.test(rel));
  return r && r.on_arrival ? { name: r.on_arrival, ...ARRIVAL_TRANSFORMS[r.on_arrival] } : null;
}

/**
 * THE INSTALL MODE a rule declares, or null. First match wins, as classify and transformFor do.
 *
 * `install: "fast-forward"` (L070, the keeper's word at 06:34 on 2026-09-21, to C's L069 recommendation) marks an
 * APPEND-ONLY file with more than one writer. Replacing one of those is how L's lap ledger lost L058-L065 five times
 * over: every L launch MIGRATEd, and the install wrote D's 09-10 ledger — 419 rows, a strict prefix of L's 488 — over
 * it, moving L's rows to the attic where nothing reads them (`handback/p-l069-ledger-C_2026-09-21.md` §1-§2).
 */
function installModeFor(rel, rules) {
  const r = (rules || []).find((r) => r.re.test(rel));
  return r && r.install ? r.install : null;
}

const INSTALL_MODES = ['fast-forward'];

/* ══ UNION AT LAUNCH (D114) ══════════════════════════════════════════════════════════════════════
 * Built to `exo_memory/loop/union_at_launch_2026-09-22.md` (E, D113, amended after A's §-ATTACK; blob e4b2e816).
 * The seam is INSIDE installTree, between the pre-scan and the write loop, because that is the one place where the
 * refusal set is already computed and nothing has been written yet.
 *
 *   PHASE 0  the pre-scan, unchanged. No refusals -> today's install.
 *   PHASE 1  union each refused ledger, one at a time, in manifest order, under one lock.
 *   PHASE 2  RE-JUDGE, and NOT with the pre-scan's test: a union interleaves rows, so the line-prefix test still says
 *            DIVERGED after a perfect union. (a) per canonical key, local count >= arriving count — a COUNT, never a
 *            set test (A's FATAL-1: board.jsonl holds 7,514 duplicate rows on D, so presence would pass while rows
 *            were dropped). (b) the arriving copy's keyless lines must all be here already (A's FATAL-2).
 *   PHASE 3  fall back to today's behaviour exactly: refuse, write nothing of the set, name the rows — reachable from
 *            every failure, including a throw.
 *   PHASE 4  the write loop, unchanged, skipping the files PHASE 2 passed.
 *
 * The switch is `CONSONANCE_UNION_AT_LAUNCH`, and ONLY the exact value `on` turns it on: unset, unparseable or unknown
 * is today's behaviour. It has to be set for the APP (an HKCU user variable or launch.ps1), because main.rs spawns the
 * pull without env_clear and a terminal export never reaches a shortcut launch (§1, A's NOTE-11).
 */
const LU = require('./ledger-union.js');

const unionAtLaunchOn = (env = process.env) => String(env.CONSONANCE_UNION_AT_LAUNCH || '').trim().toLowerCase() === 'on';

/** Count rows per canonical key. The unit is ROWS, not distinct keys — that distinction is the whole of A's FATAL-1. */
function countsByKey(rows) {
  const m = new Map();
  for (const r of rows) m.set(r.key, (m.get(r.key) || 0) + 1);
  return m;
}

/**
 * PHASE 2 — is this machine now holding at least as much as the arriving copy would have given it?
 * `{ ok: true }`, or the reason it is not, with the numbers rather than the verdict.
 */
function phase2(localText, arrivingText, time) {
  const L = LU.parseJsonl(localText);
  const A = LU.parseJsonl(arrivingText);
  // (a) PER-KEY COUNTS. A set test is the special case where every count is 1, and these files are not that.
  const lc = countsByKey(L.rows);
  for (const [key, need] of countsByKey(A.rows)) {
    const have = lc.get(key) || 0;
    if (have < need) {
      return { ok: false, kind: 'COUNT-SHORT', key, local: have, arriving: need,
        // §10b: a deficit CANNOT be repaired by unioning again — union() adds one row per distinct key it lacks, so a
        // second pass changes nothing. This file goes to a person; retrying is the degenerating move by name.
        why: `a row is held ${have}× here and ${need}× in the arriving copy, and a union cannot add the ${need - have} ` +
          `missing copy(ies): it writes one row per distinct key. This file needs a person, not another union. Key: ${key.slice(0, 120)}` };
    }
  }
  // (b) KEYLESS LINES. A line that does not parse has no key at all, so it is invisible to any count.
  const here = new Set(L.invalid.map((x) => x.hash));
  const orphan = A.invalid.filter((x) => !here.has(x.hash));
  if (orphan.length) {
    return { ok: false, kind: 'KEYLESS-ARRIVING', lines: orphan.map((x) => x.line),
      why: `the arriving copy holds ${orphan.length} line(s) that do not parse as JSON and are not here: ` +
        `line(s) ${orphan.map((x) => x.line).slice(0, 20).join(', ')}${orphan.length > 20 ? ' …' : ''}. A fused line is never ` +
        `merged — splitting one is a guess — so this file is refused and the lines are named to be read.` };
  }
  return { ok: true, local_rows: L.rows.length, arriving_rows: A.rows.length, keyless_here: L.invalid.length, keyless_arriving: A.invalid.length };
}

/**
 * §7.3 (A's AMEND-6): refuse the file if ANY row of either copy has no parseable time. The interleave orders by
 * `timeOf`, and A measured the population at 0.00% across all eleven files and both copies — a percentage threshold
 * chosen against a measured zero is a guess with a percent sign.
 */
function timeParseRefusal(localText, arrivingText, time) {
  const bad = (text, side) => {
    const n = LU.parseJsonl(text).rows.filter((r) => !Number.isFinite(LU.timeOf(r.obj, time))).length;
    return n ? `${n} row(s) of the ${side} copy have no parseable time field (${Array.isArray(time) ? time.join('|') : time})` : null;
  };
  return bad(localText, 'local') || bad(arrivingText, 'arriving');
}

/**
 * Did this file's union earn INSTALLED-BY-UNION? Two gates, in order, and neither is the pre-scan's test:
 * the tool's own verify (step 7), then PHASE 2 against the file as it now stands. Separate from the loop so that both
 * refusals can be driven by a test — a branch no test can reach is a branch no mutant can be caught in (D114: this
 * one survived its first mutant run for exactly that reason).
 */
function unionVerdict(r, j) {
  if (!r.verified) {
    return { ok: false, stage: 'verify',
      why: `the union reported ${r.missingLines} missing line(s) and ${r.missingRows} missing row(s); the original is at ${r.backup}` };
  }
  if (!j.ok) return { ok: false, stage: 'phase2', kind: j.kind, why: j.why };
  return { ok: true };
}

/**
 * The launch-start scan (§4, A's AMEND-4): between the freeze and the link the ledger does not exist, and a process
 * killed there leaves nothing for the next pre-scan to refuse — the arriving copy installs cleanly and the local-only
 * rows sit in a backup nobody reads again. A `started` with no `finished` is that crash, and it refuses the install.
 *
 * DEVIATION FROM THE DESIGN'S LETTER, AND IT IS DELIBERATE — see the hand-back. §4 also says "or any stray
 * `*.pre-union-*` beside a ledger" refuses. Taken literally that refuses EVERY install on D today: D106 left nine
 * legitimate backups, kept on purpose by their own STAYS rules (L071/L076), written before this receipt file existed.
 * A guard that fires forever on a correct state is not a guard. So a backup counts as stray ONLY when no `finished`
 * receipt names it — which is exactly the crash signature, and is silent about backups made before receipts existed.
 */
function danglingUnions(DATA, receiptsPath = path.join(DATA, 'union_receipts.jsonl')) {
  let lines = [];
  try { lines = fs.readFileSync(receiptsPath, 'utf8').split('\n').filter(Boolean); } catch (_) { return []; }
  const started = new Map();
  const finished = new Set();
  for (const l of lines) {
    let r; try { r = JSON.parse(l); } catch (_) { continue; }
    if (r.state === 'started') started.set(`${r.file}@${r.stamp}`, r);
    if (r.state === 'finished') finished.add(`${r.file}@${r.stamp}`);
  }
  return [...started.entries()].filter(([k]) => !finished.has(k)).map(([, r]) => r);
}

/**
 * Compare two append-only files ROW FOR ROW, not byte for byte. A byte prefix is not a row prefix: a torn last row
 * (`{"lap":"L05`) is a byte prefix of `{"lap":"L058"}` and is still a different row, so a byte test would call it a
 * fast-forward and overwrite the one piece of evidence that a write was interrupted.
 *   { ff: true }                                   the incoming file extends the local one — install it
 *   { ff: false, kind: 'LOCAL-AHEAD' | 'DIVERGED',  anything else — the local rows the incoming file does not carry,
 *     localOnly: [{ line, row }], incomingOnly }     each with its 1-based line, and how many the other side has alone
 */
function appendOnlyCompare(curBuf, wantBuf) {
  const split = (b) => { const a = b.toString('utf8').split('\n'); if (a[a.length - 1] === '') a.pop(); return a; };
  const cur = split(curBuf);
  const inc = split(wantBuf);
  let i = 0;
  while (i < cur.length && i < inc.length && cur[i] === inc[i]) i++;
  if (i === cur.length) return { ff: true };
  if (i === inc.length) {
    return { ff: false, kind: 'LOCAL-AHEAD', incomingOnly: 0,
      localOnly: cur.slice(i).map((row, k) => ({ line: i + k + 1, row })) };
  }
  const incSet = new Set(inc);
  const curSet = new Set(cur);
  return { ff: false, kind: 'DIVERGED', incomingOnly: inc.filter((r) => !curSet.has(r)).length,
    localOnly: cur.map((row, k) => ({ line: k + 1, row })).filter((x) => !incSet.has(x.row)) };
}

/**
 * Write the verified tree into the data dir, keeping whatever it displaces.
 *
 * Every file it is about to overwrite goes to `attic/pre-sync-<stamp>/` FIRST. This machine's own
 * board and tails are the only copy of what happened here, and a sync that arrives wrong must be
 * reversible on the machine it arrived at — otherwise the first bad sync is permanent on both.
 */
function installTree(DATA, STATE, v, over) {
  const ctx = arrivalCtx(DATA, STATE, v, over);
  if (ctx.err) {
    return { rc: 1, wrote: 0, displaced: 0, skipped: 0, backup: null, notes: [],
      why: `the manifest has class errors, so nothing can be classified or transformed: ${ctx.err.join('; ')}` };
  }
  const destRoot = path.join(STATE, 'data');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backup = path.join(DATA, 'attic', `pre-sync-${stamp}`);
  let wrote = 0;
  let displaced = 0;
  let skipped = 0;
  let madeBackup = false;
  const notes = [];
  // The arriving bytes are written here first: the same disk as the data dir, so taking their place is one rename, and a folder the manifest rules.
  const arriving = path.join(backup, '.arriving'), hadAttic = fs.existsSync(path.dirname(backup));
  const tidy = () => { fs.rmSync(arriving, { recursive: true, force: true }); for (const d of [backup, ...(hadAttic ? [] : [path.dirname(backup)])]) { try { fs.rmdirSync(d); } catch (_) { /* it holds something, or was never made */ } } };
  // STOP BEFORE WRITE (L070 rebuild, 2026-09-22 — A's correction ead6e8d, option (a)). Every file that declares an install
  // mode is judged FIRST, against the arriving bytes, and if any one would be refused the WHOLE install is refused before
  // the first byte lands: no file written, no attic copy made, the rows named. The first build SKIPPED a refused file and
  // installed the rest, and the launch then read the exit as "the data dir was not promoted" (sync_launch.rs:257-264)
  // over a data dir that mostly was. This is cmdPush's own rule turned around ("A REFUSED PATH ABORTS THE WHOLE PUSH"),
  // and it is order-independent by construction: nothing is written until every file has been judged.
  // LIMIT: the scan compares the ARRIVING bytes, so a file that declared both an install mode and an arrival transform
  // would be judged untransformed here. No rule does today; the re-check in the loop judges the transformed bytes.
  const refused = [];
  for (const f of v.index.files) {
    const src = path.join(destRoot, f.path.split('/').join(path.sep));
    const dst = path.join(DATA, f.path.split('/').join(path.sep));
    if (!installModeFor(f.path, ctx.rules)) continue;
    let cur;
    try { cur = readIfThere(dst); } catch (e) {
      return { rc: 1, wrote: 0, displaced: 0, skipped: 0, notes, refused: [], backup: null, why: `${f.path}: ${e.message}. NOTHING WAS WRITTEN: its rows could not be compared.` };
    }
    const x = installRefusal(f.path, cur, fs.readFileSync(src), ctx.rules);
    if (x) refused.push(x);
  }
  // ── PHASE 1-3 · UNION AT LAUNCH (D114) ────────────────────────────────────────────────────────
  // Only when the switch is exactly `on`, and only over files the MANIFEST marks fast-forward (§7.4: the union step
  // reads the manifest, never ledger-union's own list — two lists would drift and the drift would be found as a
  // corrupted ledger). Every failure path below falls to PHASE 3, which is today's refusal, unchanged.
  const union = { attempted: 0, merged: [], failed: [], ms: 0, on: unionAtLaunchOn(over && over.env ? over.env : process.env) };
  const mergedPaths = new Set();
  if (refused.length && union.on) {
    const t0 = Date.now();
    const dangling = danglingUnions(DATA);
    if (dangling.length) {
      return { rc: 1, wrote: 0, displaced: 0, skipped: 0, notes, refused, backup: null, union,
        why: `a previous union did not finish: ${dangling.map((d) => `${d.file} (backup ${d.backup}, started ${d.at})`).join('; ')}. ` +
          `NOTHING WAS WRITTEN. That backup holds rows the live file may not, and installing over it would hide them — read it first.` };
    }
    let lock = null;
    try {
      lock = LU.takeUnionLock({ dataDir: DATA, name: '(launch)' });
      for (const x of refused) {
        const spec = LU.fileSpec(x.path);
        const mode = installModeFor(x.path, ctx.rules);
        const why = x.kind === 'UNKNOWN-MODE'
          ? `the manifest names install mode '${x.mode}', which this code does not implement — an unimplemented mode means the room does not know what these rows are (§7.1)`
          : mode !== 'fast-forward' ? `the manifest does not mark it fast-forward (§7.4)`
            : transformFor(x.path, ctx.rules) ? `it carries BOTH an install mode and an arrival transform, and the order is not designed (§7.2)`
              : !spec ? `ledger-union has no spec for it, so no time field is known` : null;
        if (why) { union.failed.push({ path: x.path, stage: 'eligibility', why }); continue; }

        const arrivingPath = path.join(destRoot, x.path.split('/').join(path.sep));
        const livePath = path.join(DATA, x.path.split('/').join(path.sep));
        const arriving = fs.readFileSync(arrivingPath, 'utf8');
        const tbad = timeParseRefusal(fs.readFileSync(livePath, 'utf8'), arriving, spec.time);
        if (tbad) { union.failed.push({ path: x.path, stage: 'time', why: tbad }); continue; }

        union.attempted++;
        const f0 = Date.now();
        let r;
        try {
          r = LU.writeUnion({ dataDir: DATA, name: spec.name, time: spec.time, stateDir: STATE,
            trigger: 'launch', stateHead: v && v.head ? v.head : null, machine: over && over.machine ? over.machine : null, lock: null,
            ...(over && over.writeUnionOpts ? over.writeUnionOpts : {}) });
        } catch (e) {
          union.failed.push({ path: x.path, stage: 'union', why: `the union threw and nothing of the set was installed: ${e.message}` });
          continue;
        }
        const ms = Date.now() - f0;
        // PHASE 2 — the re-judge, against the file as it now stands — behind the tool's own verify.
        const j = r.verified ? phase2(fs.readFileSync(livePath, 'utf8'), arriving, spec.time) : { ok: false };
        const verdict = unionVerdict(r, j);
        if (!verdict.ok) { union.failed.push({ path: x.path, ms, backup: r.backup, ...verdict }); continue; }
        mergedPaths.add(x.path);
        union.merged.push({ path: x.path, action: 'INSTALLED-BY-UNION', distinct_rows_added: r.added,
          lines_caught_up: r.caughtUp, lines_reconciled: r.reconciled, lines_partial_carried: r.partialCarried,
          backup: r.backup, backup_lines: r.backupLines, backup_bytes: r.backupBytes,
          invalid_live: r.invalidLive, invalid_arriving: r.invalidArriving, invalid_not_in_live: r.invalidNotInLive,
          verified: r.verified, ms });
      }
    } catch (e) {
      union.failed.push({ path: '(the union phase)', stage: 'lock', why: e.message });
    } finally { LU.releaseUnionLock(lock); }
    union.ms = Date.now() - t0;
  }

  // PHASE 3 — anything still refused means the install is refused, exactly as today. What changed is that the report
  // must say BOTH things, and the CHANGE goes first (§8, A's NOTE-10.2): a merged ledger GAINED rows, nothing was
  // replaced, and "installed" is never printed for it.
  const stillRefused = refused.filter((x) => !mergedPaths.has(x.path));
  if (stillRefused.length) {
    const mergedNote = union.merged.length
      ? ` ${union.merged.length} ledger(s) here were merged before the stop (${union.merged.map((m) => m.path).join(', ')}) — they GAINED rows; nothing was replaced, and the originals are beside them.`
      : '';
    const failedNote = union.failed.length ? ` The union did not take ${union.failed.length} file(s): ${union.failed.map((f) => `${f.path} — ${f.why}`).join('; ')}` : '';
    return { rc: 1, wrote: 0, displaced: 0, skipped: 0, notes, refused: stillRefused, backup: null, union,
      why: `${stillRefused.length} append-only file(s) would lose rows, so NOTHING WAS WRITTEN — no file of the state set was ` +
        `installed and this machine's data dir is exactly as it was: ${refusalWhy(stillRefused)}.${mergedNote}${failedNote}` };
  }

  for (const f of v.index.files) {
    // A file PHASE 2 passed is not installed: this machine already holds at least as much of it, and writing the
    // arriving bytes over it would be the row loss the refusal exists to prevent. It is merged, never installed.
    if (mergedPaths.has(f.path)) continue;
    const src = path.join(destRoot, f.path.split('/').join(path.sep));
    const dst = path.join(DATA, f.path.split('/').join(path.sep));

    // WHAT IS HERE IS READ FIRST, before the transform reads its own part of it: whatever changes after this line is seen by replaceLooked below.
    const stop = (why) => { tidy(); return { rc: 1, wrote, displaced, skipped, notes, refused: [], backup: madeBackup ? backup : null, why }; };
    let cur;
    try { cur = readIfThere(dst); } catch (e) { return stop(`${f.path}: ${e.message}. It was left as it is`); }

    // THE TRANSFORM RUNS BEFORE THE COMPARE, and that ordering is not cosmetic: comparing the
    // destination against the UNtransformed bytes would rewrite the file on every install and
    // report it as changed forever, because a transformed file is supposed to differ from what
    // arrived. `want` is what this machine is entitled to have on disk.
    const t = transformFor(f.path, ctx.rules);
    let want;
    if (t) {
      if (!t.apply) {
        return { rc: 1, wrote, displaced, skipped, backup: madeBackup ? backup : null, notes,
          why: `${f.path}: the manifest names arrival transform '${t.name}' and nothing implements it` };
      }
      const r = t.apply(fs.readFileSync(src), ctx);
      if (r.err) {
        return { rc: 1, wrote, displaced, skipped, backup: madeBackup ? backup : null, notes,
          why: `${f.path}: the '${t.name}' arrival transform refused — ${r.err}` };
      }
      want = r.buf;
      // EVERY directory the roster promises is made to exist HERE, before anything reads the file:
      // a cwd naming a directory that is not there is not this machine's roster. It walks the
      // OUTPUT rather than just the newly-minted ones on purpose — a dir recorded last time and
      // deleted since is the same defect arriving by a different door, and `mkdir -p` on one that
      // already exists costs nothing and keeps the install idempotent.
      for (const row of readJsonArray(want).rows || []) {
        if (row && row.cwd) fs.mkdirSync(row.cwd, { recursive: true });
      }
      notes.push({
        path: f.path, transform: t.name,
        adopted: r.adopted, minted: (r.minted || []).length, retired: r.retired || [],
      });
    } else {
      want = fs.readFileSync(src);
    }

    // FAST-FORWARD OR REFUSE — never replace (L070). `cmdPull`'s own git step already refuses a merge for exactly this
    // reason ("two machines appending to the same ledger between syncs … wants a person"); this is that rule applied
    // one level down, at the file, where until now the install resolved the same conflict by replacement. An unknown
    // mode refuses too: falling back to replacement is the one outcome the mode exists to rule out.
    //
    // THE RE-CHECK, right before the write. The pre-scan above already refused the whole install if any append-only file
    // would lose rows, so reaching a refusal HERE means the file changed between the scan and now — the app appended to
    // it mid-install. That is the one partial install this function still allows, and it STOPS and says so: the files
    // written so far are named by count, and this file is left exactly as the other writer left it.
    const late = installRefusal(f.path, cur, want, ctx.rules);
    if (late) {
      tidy();
      return { rc: 1, wrote, displaced, skipped, notes, refused: [{ ...late, raced: true }], backup: madeBackup ? backup : null,
        why: `${f.path} CHANGED DURING THE INSTALL — it would have been refused at the scan as it stands now ` +
          `(${late.kind}), so this machine wrote to it while the set was landing. Stopped before touching it; ` +
          `${wrote} file(s) had already landed. ${refusalWhy([late])}` };
    }

    if (cur) {
      // ALREADY IDENTICAL IS COUNTED, NOT DROPPED. `wrote` alone made a benign skip and a file
      // that never arrived print the same smaller number — which is how `installed 46 file(s)`
      // over a set of 47 read as a mystery on 2026-09-09 instead of as arithmetic that closes.
      if (cur.equals(want)) { skipped++; continue; } // touching it would only churn mtimes
    }
    const kept = path.join(backup, f.path.split('/').join(path.sep));
    const left = replaceLooked(dst, cur, want, kept, path.join(arriving, f.path.split('/').join(path.sep)));
    if (cur && fs.existsSync(kept)) { madeBackup = true; displaced++; }
    if (left) return stop(`${f.path} ${left}. Stopped there; ${wrote} file(s) had already landed`);
    wrote++;
  }
  tidy();
  // `installed`/`wrote` keeps exactly what it has always meant — the arriving bytes were written — and a file repaired
  // by union is NOT counted in it. Two different events; one number cannot carry both (§8).
  return { rc: 0, wrote, displaced, skipped, notes, refused: [], backup: madeBackup ? backup : null, why: null, union,
    installedByUnion: union.merged };
}

/**
 * Put `want` at dst in place of `cur` (null: nothing was there), and of nothing else. What stands at dst is MOVED to `kept`, not copied from an
 * earlier read, so a byte another program wrote a moment ago is either still at dst or whole at `kept`; there is no third case. If what was moved
 * is not `cur`, it goes back. -> null when it is done, or what happened, to be read after the file's name.
 */
function replaceLooked(dst, cur, want, kept, fresh) {
  for (const p of [kept, fresh, dst]) fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(fresh, want);
  if (cur) {
    for (let i = 1; ; i++) {
      try { fs.renameSync(dst, kept); break; } catch (e) {
        if (e.code === 'ENOENT') return 'was removed here DURING THE INSTALL, and was not put back';
        if (!['EPERM', 'EBUSY', 'EACCES'].includes(e.code) || i >= 40) return `is open in a program here (${e.code}), and was left as it is`;
        sleepSync(50);
      }
    }
    if (!readIfThere(kept).equals(cur)) {
      try { fs.linkSync(kept, dst); fs.unlinkSync(kept); } catch (e) { return `CHANGED DURING THE INSTALL, and a program here has made it again since: the one it made is in place, and the one before it is at ${kept}`; }
      return 'CHANGED DURING THE INSTALL: this machine wrote to it while the set was landing, and it was left as it is';
    }
  }
  try { fs.linkSync(fresh, dst); } catch (e) {
    return `could not be put in place (${e.code})${e.code === 'EEXIST' ? ': a program here made it again, and that one was left' : ''}${cur ? `. What was there before is at ${kept}` : ''}`;
  }
  fs.unlinkSync(fresh);
  return null;
}

/** The one judgement, used by the pre-scan AND by the re-check before each write, so the two cannot disagree. */
function installRefusal(rel, cur, want, rules) {
  const mode = installModeFor(rel, rules);
  if (!mode) return null;
  if (!INSTALL_MODES.includes(mode)) return { path: rel, kind: 'UNKNOWN-MODE', mode, localOnly: [], incomingOnly: 0 };
  if (!cur || cur.equals(want)) return null;
  const c = appendOnlyCompare(cur, want);
  return c.ff ? null : { path: rel, kind: c.kind, localOnly: c.localOnly, incomingOnly: c.incomingOnly };
}

function refusalWhy(refused) {
  return refused.map((x) =>
    x.kind === 'UNKNOWN-MODE' ? `${x.path} (install mode '${x.mode}' is not one of ${INSTALL_MODES.join(', ')})`
      : `${x.path} (${x.kind}: ${x.localOnly.length} row(s) only this machine holds would have been lost`
        + (x.incomingOnly ? `; ${x.incomingOnly} arriving row(s) this machine lacks` : '') + ')').join('; ');
}

/**
 * Ask the DATA DIR what it holds, and NAME the difference from what verified.
 *
 * WHY THIS EXISTS, verbatim from the morning it was written. `--install` printed
 *
 *     COMPLETE — 47 of 47 files present, right length, right bytes.
 *     installed 46 file(s) into C:\Consonance\data; 16 displaced file(s) kept at …
 *
 * and the line did not name the one. It was `data/captures/0c0c0c0b-…-115b.txt`, the librarian
 * seat's own capture tail, and that seat then woke with no past at all. Nobody could act on `46`,
 * because 46 names nothing; the launch reported success.
 *
 * THE DEFECT IS NOT THE MISSING FILE. It is that `installed 46 file(s) into <DATA>` is a claim
 * ABOUT THE DATA DIR taken from the tool's own bookkeeping — `wrote` counts calls to
 * `fs.writeFileSync` and nothing else. It cannot see a file skipped as already-identical (present
 * and correct), and it cannot see a file removed after the write by anything else on the machine.
 * Both print as a smaller number and neither prints as a path.
 *
 * So this function takes NOTHING from `installTree`. It walks the INDEX — the artefact the caller
 * holds and can re-derive — and stats and hashes each path AT THE DESTINATION. Same rule as
 * close.js: a reading is not a state, and the only thing entitled to say what the data dir holds
 * is the data dir.
 *
 * Its vocabulary is verifyTree's on purpose (ABSENT / SIZE / CONTENT): whoever can read one report
 * at 8am on the other machine can read this one, and the two are about the two different places a
 * set can go wrong — the tree, and the dir the app actually opens.
 *
 * WHAT IT DOES NOT CLAIM. It is a reading taken at one instant, and a process that removes a file
 * AFTER it returns leaves it green. That is not hypothetical: it is precisely what happened here
 * (gc_captures() renamed the tail away at 14:59:06.000Z; this tool wrote `installed: true` at
 * 14:59:06.172Z). A reading cannot be a lock. What it changes is that the record now says what was
 * read, when, and which paths — so the next investigation starts from evidence and not from 46.
 */
function reconcileInstall(DATA, v, over) {
  const missing = [];
  // The state dir is resolved LAZILY, and only by the one branch that reads it (a transformed path's
  // arriving copy, below). Resolving it up front made every reconcile — including ones with no
  // transformed path at all — depend on stateDir(), so a machine with no state_dir declared could not
  // reconcile an ordinary install (L065, pane E; found as six red reconcileInstall tests in L062 R-C1 §3).
  const ctx = arrivalCtx(DATA, (over && over.state) || null, v, over);
  const rules = ctx.err ? [] : ctx.rules;
  for (const f of v.index.files) {
    const p = path.join(DATA, f.path.split('/').join(path.sep));
    const expectedShort = `${f.bytes} bytes, sha256 ${f.sha256.slice(0, 12)}…`;

    // A TRANSFORMED PATH IS NOT RECONCILED BY ITS HASH, because it is SUPPOSED to differ from the
    // index — the whole point of the transform is that the bytes this machine should hold are not
    // the bytes that arrived. Hashing it would fail the roster on every single install. So the
    // claim is re-derived instead: the transform's own postcondition, run against the destination.
    // That keeps the L055 law intact — the answer still comes from reading the destination, never
    // from the tool's record of having run.
    // A MERGED PATH IS NOT RECONCILED BY ITS HASH EITHER, and for the same reason as a transformed one: it is SUPPOSED
    // to differ from the index — a union adds this machine's own rows, so the file is longer than the copy that
    // arrived, and hashing it would report a SHORTFALL on every successful merge (D114; caught by its own end-to-end
    // test). The claim is re-derived from the destination instead, and the postcondition is PHASE 2 itself: the file on
    // disk holds at least as many rows per canonical key as the arriving copy, and none of its keyless lines is
    // missing. That keeps the L055 law intact — the answer still comes from reading the destination.
    if (over && over.merged && over.merged.has(f.path)) {
      const spec = LU.fileSpec(f.path);
      const arriving = path.join((over && over.state) || '', 'data', f.path.split('/').join(path.sep));
      let destText, arrivingText;
      try { destText = fs.readFileSync(p, 'utf8'); } catch (_) {
        missing.push({ path: f.path, kind: 'ABSENT', expected: 'a merged ledger', found: 'no such file in the data dir', where: p });
        continue;
      }
      try { arrivingText = fs.readFileSync(arriving, 'utf8'); } catch (_) {
        missing.push({ path: f.path, kind: 'UNION-UNCHECKABLE', expected: 'the arriving copy, to re-judge the merge against',
          found: `cannot read ${arriving}`, where: p });
        continue;
      }
      const j = phase2(destText, arrivingText, spec ? spec.time : 'ts');
      if (!j.ok) {
        missing.push({ path: f.path, kind: 'UNION-SHORT', expected: 'every arriving row, counted with multiplicity',
          found: j.why, where: p });
      }
      continue;
    }

    const t = transformFor(f.path, rules);
    if (t && t.verify) {
      let destBuf, srcBuf;
      try { destBuf = fs.readFileSync(p); } catch (_) {
        missing.push({ path: f.path, kind: 'ABSENT', expected: expectedShort,
          found: 'no such file in the data dir', where: p });
        continue;
      }
      try { srcBuf = fs.readFileSync(path.join(ctx.state || stateDir(), 'data', f.path.split('/').join(path.sep))); }
      catch (e) {
        missing.push({ path: f.path, kind: 'TRANSFORM', expected: `the '${t.name}' postcondition`,
          found: `the arriving copy could not be re-read from the state tree: ${e.message}`, where: p });
        continue;
      }
      const r = t.verify(destBuf, srcBuf, ctx);
      if (!r.ok) {
        missing.push({ path: f.path, kind: 'TRANSFORM',
          expected: `the '${t.name}' arrival transform's postcondition`,
          found: r.why, where: p,
          note: 'the bytes are allowed to differ from the index here; the PROPERTY is not' });
      }
      continue;
    }

    let st;
    try { st = fs.statSync(p); } catch (_) {
      missing.push({
        path: f.path, kind: 'ABSENT', expected: expectedShort,
        found: 'no such file in the data dir', where: p,
      });
      continue;
    }
    if (!st.isFile()) {
      missing.push({
        path: f.path, kind: 'ABSENT', expected: expectedShort,
        found: 'a directory stands here, not a file', where: p,
      });
      continue;
    }
    if (st.size !== f.bytes) {
      missing.push({
        path: f.path, kind: 'SIZE', expected: `${f.bytes} bytes`, found: `${st.size} bytes`, where: p,
        note: st.size < f.bytes ? 'SHORT — a truncated landing, not a stale one' : 'LONGER than the verified file',
      });
      continue;
    }
    let got;
    try { got = sha256(fs.readFileSync(p)); } catch (e) {
      missing.push({
        path: f.path, kind: 'UNREADABLE', expected: expectedShort,
        found: `right length, but this machine cannot read it: ${e.message}`, where: p,
      });
      continue;
    }
    if (got !== f.sha256) {
      missing.push({
        path: f.path, kind: 'CONTENT', expected: `sha256 ${f.sha256}`, found: `sha256 ${got}`, where: p,
        note: 'right length, wrong bytes — something on THIS machine rewrote it after the install',
      });
    }
  }
  return {
    ok: missing.length === 0, missing,
    claimed: v.index.files.length, present: v.index.files.length - missing.length,
    read_at: new Date().toISOString(), data_dir: DATA,
  };
}

/** The `why` that rides to C's board row: short enough for one line, and it carries PATHS. */
function shortfallWhy(rec) {
  const named = rec.missing.map((m) => `${m.kind} ${m.path}`);
  return `${rec.missing.length} of ${rec.claimed} verified file(s) are not in the data dir: `
    + named.slice(0, 3).join('; ')
    + (named.length > 3 ? `; and ${named.length - 3} more (all of them under missing[])` : '');
}

function reportReconcile(rec) {
  if (rec.ok) {
    console.log(`  RECONCILED — ${rec.present} of ${rec.claimed} verified file(s) are in ${rec.data_dir}, right length, right bytes.`);
    return 0;
  }
  console.error('');
  console.error(`  SHORTFALL — the tree verified ${rec.claimed} file(s); ${rec.data_dir} holds ${rec.present}. Each difference, BY NAME:`);
  for (const m of rec.missing) {
    console.error(`    ${m.kind.padEnd(10)} ${m.path}`);
    console.error(`             at:       ${m.where}`);
    console.error(`             expected: ${m.expected}`);
    console.error(`             found:    ${m.found}`);
    if (m.note) console.error(`             note:     ${m.note}`);
  }
  console.error('');
  console.error('  A COUNT IS NOT ACTIONABLE AND A PATH IS. Do not wake a seat from this set: the bytes');
  console.error('  are still in the state tree and every path above is recoverable from it —');
  console.error('      git -C <state tree> show origin/main:data/<path>');
  console.error(`  ${COMPLETION_NAME} records installed:false with these paths under \`missing\`, and the`);
  console.error('  exit code is 1, so a caller that reads only the exit code still refuses.');
  return 1;
}

/**
 * The record C's launch reads.
 *
 * STAYS by the manifest: if it travelled, the desktop would read the laptop's verification as its
 * own — foreign state read as self, which is install_id's failure in a second costume. `verified`
 * and `installed` are SEPARATE fields on purpose: a set that verified and never reached the data
 * dir is the quiet half-arrival this packet exists to prevent, and a launcher that only asks
 * "verified?" would start on it.
 */
//
// EVERY LAUNCH LEAVES A TRIP ROW (L091; C's D112 §5 item 2, owed so the keeper's "a clean week" — seven days with no
// bad trip — can be read back). Before this the file was OVERWRITTEN, so a week of launches left one record and every
// earlier refusal vanished under the next clean pull. Now:
//   · the TOP LEVEL is still the latest record, field for field — trip-check's `installRow` and this suite's tests
//     read it unchanged (the launcher read it too, until moving seats between computers was removed). The file is
//     still ONE JSON object: appending JSONL lines to it would make every one of those readers see nothing.
//   · `trips` is APPEND-ONLY: every earlier trip is carried forward and this launch's compact row is added last. A
//     trip keeps the fields trip-check reads (at, machine, stage, verified, installed, installed_files, head, why and
//     the refusal COUNTS) — not the per-line lists, which stay on the top-level record of their own launch.
//   · a previous record written before `trips` existed becomes the first trip. A previous file that will not parse is
//     not erased silently: `trips_note` says the launches before this one are not on record.
// Why a list INSIDE this file and not a new ledger beside it: the manifest classes this file STAYS (per machine, never
// unioned), and a new data file would be UNPLACED until state-manifest.json and close.js learned its name — neither is
// this tool's file. The cost is a rewrite per launch of a file that grows one small row per launch.
const tripOf = (r) => ({
  at: r.at, machine: r.machine, stage: r.stage ?? null, verified: r.verified ?? null, installed: r.installed ?? null,
  installed_files: r.installed_files ?? null, head: r.head ?? null, why: r.why ?? null,
  refused: (r.refused || []).map((x) => ({ path: x.path, kind: x.kind, local_only: x.local_only, incoming_only: x.incoming_only })),
});
function writeCompletion(DATA, STATE, o) {
  const rec = {
    version: 1,
    written_by: 'consonance/tools/state-sync.js',
    at: new Date().toISOString(),
    machine: machineTag(),
    state_dir: STATE,
    data_dir: DATA,
    ...o,
  };
  const file = path.join(DATA, COMPLETION_NAME);
  let trips = [];
  let note = null;
  if (fs.existsSync(file)) {
    try {
      const prev = JSON.parse(readIfThere(file).toString('utf8').replace(/^\ufeff/, ''));
      trips = Array.isArray(prev.trips) ? prev.trips : [tripOf(prev)];
      if (prev.trips_note) note = prev.trips_note;
    } catch (e) {
      const old = path.join(DATA, 'attic', `pre-sync-${rec.at.replace(/[:.]/g, '-')}`, COMPLETION_NAME);
      let where; try { fs.mkdirSync(path.dirname(old), { recursive: true }); fs.renameSync(file, old); where = `its bytes are at ${old}`; } catch (e2) { where = `it could not be moved aside (${e2.code})`; }
      note = `the previous ${COMPLETION_NAME} was unreadable (${e.message}) when the launch at ${rec.at} wrote this one; launches before it are not on record; ${where}`;
    }
  }
  const out = { ...rec, trips: trips.concat([tripOf(rec)]) };
  if (note) out.trips_note = note;
  try { fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n'); }
  catch (e) { console.error(`  could not write ${COMPLETION_NAME}: ${e.message}`); rec.not_written = e.message; }
  return rec;
}

// ── output helpers ───────────────────────────────────────────────────────────────────────────

const mb = (n) => (n / 1048576).toFixed(1) + ' MB';

function refuse(msg, code) {
  console.error('state-sync: ' + msg);
  return code;
}

/**
 * THE RELATION, as one of three states (D133). The line this replaced printed `in sync: <every machine's head>`
 * whenever any machine had pushed, so on D, 352 hours behind L's head, it said "in sync" (A's D132 §4). Pure:
 *   DIVERGED  the state copy of a travelling append-only file holds rows this machine lacks (only when `diverged`
 *             was measured — `--status` measures it; the push and pull lines do not, and say only the heads);
 *   IN_SYNC   this machine authored the head (its machine row's commit IS the head);
 *   BEHIND    another machine authored the head, or this one never pushed.
 * Hashes are compared by prefix, because `rev-parse --short` and `%h` may abbreviate to different lengths.
 */
function syncRelation(st, diverged) {
  const me = st.this_machine;
  const same = (a, b) => !!a && !!b && (a.startsWith(b) || b.startsWith(a));
  const heads = st.machines.map((x) => `${x.machine} ${x.commit || 'never'}`).join(' · ');
  const mine = st.machines.find((x) => x.machine === me);
  const author = st.machines.find((x) => same(x.commit, st.head));
  if (diverged && diverged.length) {
    return { state: 'DIVERGED', line: `NOT in sync: DIVERGED — the state copy holds rows ${me} lacks in ` +
      diverged.map((d) => `${d.path} (${d.state_only_lines})`).join(', ') + ` · heads ${heads}. A push is refused until they are unioned in.` };
  }
  if (!st.machines.length) return { state: 'NONE', line: 'no machine has pushed yet' };
  if (mine && same(mine.commit, st.head)) return { state: 'IN_SYNC', line: `in sync: ${me} authored the head ${st.head} · heads ${heads}` };
  return { state: 'BEHIND', line: `NOT in sync: ${me} behind — the head ${st.head || '?'} is ${author ? author.machine + "'s" : 'not any machine row\'s'}; ` +
    `${me} last pushed ${mine && mine.commit ? mine.commit : 'never'} · heads ${heads}` };
}

function printHeads(st) {
  console.log('  ' + syncRelation(st).line);
}

function cmdStatus() {
  const DATA = dataDir();
  const STATE = stateDir();
  if (!fs.existsSync(path.join(STATE, '.git'))) return refuse(`state tree is not a git repository: ${STATE}`, 2);
  // --status is the one reader that COMPARES ROWS, with the push gate's own function and unit, so "behind" (a push
  // would bring the head here) is told apart from "diverged" (a push would be refused).
  let diverged = null;
  if (DATA && fs.existsSync(DATA)) {
    const m = loadManifest();
    if (!m.errors.length) {
      const c = classify(DATA, m);
      diverged = pushDivergence(c.travels, m.rules, path.join(STATE, 'data'), (rel) => {
        try { return fs.readFileSync(path.join(DATA, rel.split('/').join(path.sep))); } catch (_) { return null; }
      });
    }
  }
  const st = writeStatus(DATA, STATE, diverged);
  console.log(st.relation.line);
  console.log(JSON.stringify(st, null, 2));
  return 0;
}

function main() {
  const args = process.argv.slice(2);
  let rc;
  if (args.includes('--push')) rc = cmdPush(args);
  else if (args.includes('--pull')) rc = cmdPull(args);
  else if (args.includes('--verify')) rc = reportVerify(verifyTree(stateDir()), stateDir());
  else if (args.includes('--status')) rc = cmdStatus();
  else {
    console.error('usage: state-sync.js --push [--dry-run] [--no-remote] | --pull [--install] | --verify | --status');
    rc = 2;
  }
  process.exit(rc);
}

if (require.main === module) main();
module.exports = {
  stableRead, sha256, classify, loadManifest, verifyTree, installTree, reconcileInstall,
  ARRIVAL_TRANSFORMS, instancesRoot, transformFor, appendOnlyCompare, underRoot, mintSiblingDir,
  machineHeads, machineTag, stateDir, dataDir, ensureTreeSettings, remotePrivacy, writeStatus, gitTry,
  FILE_CAP, STABLE_TRIES, SETTLE_MS, INDEX_NAME, STATUS_NAME, COMPLETION_NAME, RECEIPT_NAME,
  unionAtLaunchOn, phase2, countsByKey, timeParseRefusal, danglingUnions, installModeFor, unionVerdict,
  stateOnlyLines, pushDivergence, syncRelation, notInstalled,
  writeCompletion,
};
