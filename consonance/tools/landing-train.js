#!/usr/bin/env node
'use strict';
// landing-train.js (B, L194, exo_memory/loop/plan_l194_landing_train_2026-11-13.md): landings stop being serial, by hand, and blocked by his play.
//
// Panes mark a branch READY; the train merges every READY branch onto main in ITS OWN worktree, builds and checks the batch there, and when it is
// green it fast-forwards main, scans what the push would publish, pushes, and promotes the build to the main checkout when no game is running.
//
//   node landing-train.js ready  --config FILE <branch> --pane P --lap L    mark a branch READY (its sha is the branch tip now)
//   node landing-train.js list   --config FILE                              the READY list
//   node landing-train.js run    --config FILE                              one train: as many passes as it takes to empty the READY list
//   node landing-train.js promote --config FILE [--wait]                    promote the last landed build (with --wait, until no game runs)
//
// The config is JSON (a machine's paths, so it lives in the data dir, never in this public repo):
//   repo       the main checkout (its branch `base` is what lands; its working tree is what his shortcut builds from)
//   worktree   the train's own worktree of that repo (`git worktree add <dir> --detach`); the train builds only here
//   base       'main'; remote 'origin'
//   check      [program, ...args]: run in the worktree, exit 0 = green (dreamzone-3: build.bat test, then both self-tests)
//   reread     [program, ...args] or absent: when `check` exits 3 AND its output carries the world self-test's "selftest: machine-bound red only"
//              line, this runs ONCE more inside the same hold; exit 0 there is green, with both readings kept in the result, the log and the
//              board line. Absent: a 3 is red. dreamzone-3: ["build\\bin\\dz-world.exe", "--selftest"] (D675, B)
//   gate       [program, ...args] or null: the memory gate, exit 0 = enough memory (memwatch --gate); retried for gate_wait_s
//   guard      [program, ...args] or null: exit 0 = a GAME IS RUNNING (dzrunning.cmd's sense); promotion waits while it does
//   promote    null, or { files: [rel, ...] or dirs, stamp: rel, stamp_text, launch_check: [program, ...args] or null,
//              staging: dir (default <worktree>.promote) }
//
// `run` and `promote` lower themselves to BelowNormal (children inherit it), so his game keeps the machine. `run` prints, last, one line
// beginning `BOARD:` that names what landed and what went back; the train has no path to the board (board_push is the app's funnel and the
// MCP speaks only for a seat), so the seat that ran the train posts that line.
//
// WHAT CAN GO WRONG, and what the train does:
//   - a merge conflict: that branch is dropped, its conflicting files named, the merge aborted (nothing half-merged stays);
//   - a red batch: the newest branch is set aside and the rest tried again, down to one; the largest green batch lands; the branches set aside
//     stay READY for the next pass, and a branch is named red (and leaves the list) only when it is red ALONE on main. Each pass lands at least
//     one branch or names one, so the train ends;
//   - the privacy scan finds an email address, an account path, an AppData path or a private folder in what the push would publish, or
//     cannot read it: NOTHING is pushed, and each hit is named by file, line, commit and kind, never shown (privacyScan);
//   - the scan finds a credential shape, or cannot run: NOTHING is pushed and main is not moved (fail CLOSED: the push-gate hook fails open so a
//     hook bug never traps a seat, but a push from a script is not seen by the hook at all, so here the scan is the only gate). The decision is
//     written to <data>/push-gate.jsonl in the hook's own shape;
//   - main moved under the train, or the main checkout has local changes: nothing lands; the next run starts from the new main;
//   - a game is running at promotion: the build waits, and `promote --wait` copies it when the guard clears. What is copied is the build the
//     landing CHECKED, staged at the landing (the worktree is then free for the next batch, and a later red pass never reaches his checkout);
//     and only while main is still the commit it was built at (a stale exe under a fresh stamp would make the launcher read "up to date");
//   - something in the worktree is not the train's (an edit, a new file, a commit no branch has), or a second train starts: nothing is reset, the
//     train stops and names it. A tracked file changed there during the check stops it too: what was checked is then not the commit that lands. A new
//     file git does not ignore cannot be told from one the check made, so it is moved to <worktree>.left and said, never deleted;
//   - the main checkout is on another branch than `base`: nothing lands, since a fast-forward moves the branch that is checked out;
//   - a file promotion would replace was made again in the main checkout after the landing: it is newer, so it stays, and no stamp is written;
//   - the train is killed (the low-memory reaper, a TaskStop): a hard kill on Windows runs no exit handler, so safety is by construction. main and
//     the READY list are written only in the landing step, after everything else has passed; every run starts by cleaning its own worktree (an
//     aborted merge, back to main; files a killed check left that git does not ignore are nobody's for certain, so those stop it); and a marker written just before the fast-forward lets the next run finish or report a landing cut in two.
//
// Each attempt takes the exclusive heavy-run hold for its own build and check and releases it after (a hold over 90 minutes is ignored by the
// lock, and a train of several passes could outlive one).
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const { processIdentity, sameHolder } = require('./heavy-run.js');
const { withLock, dropLock, removeLooked, renameSoon } = require('./scratch.js');

const READY_NAME = 'landing-ready.jsonl';
const LOG_NAME = 'landing-train.jsonl';
const MARK_NAME = 'landing-train.marker.json';
const GATE_LEDGER = 'push-gate.jsonl';

function dataDir(env = process.env) {
  const e = String(env.CONSONANCE_DATA || '').trim();
  if (e) return e;
  try {
    const cfg = env.CONSONANCE_CONFIG || path.join(os.homedir(), '.consonance.json');
    const d = String((JSON.parse(fs.readFileSync(cfg, 'utf8').replace(/^﻿/, '')) || {}).data_dir || '').trim();
    if (d) return d;
  } catch (_) { /* no config */ }
  return path.join(os.homedir(), '.consonance');
}

function git(dir, args, opts = {}) {
  const r = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true, ...opts });
  return { code: r.status === null ? 1 : r.status, out: (r.stdout || '').trim(), err: (r.stderr || '').trim() };
}
const sha = (dir, ref) => { const r = git(dir, ['rev-parse', '--verify', '-q', `${ref}^{commit}`]); return r.code === 0 ? r.out : null; };
const refused = (msg) => Object.assign(new Error(msg), { refused: true });   // the train stops, and nothing was touched
const isAncestor = (dir, a, b) => git(dir, ['merge-base', '--is-ancestor', a, b]).code === 0;

// ── the READY list: one JSON row a branch, in the order they became ready; rewritten whole, through a temporary file, only when it changes ──
/** { rows, torn: the lines that do not read, kept as they are }. No file is an empty list; a file that cannot be read is an error, never one. */
function parseReady(data) {
  let text = '';
  try { text = fs.readFileSync(path.join(data, READY_NAME), 'utf8'); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  const rows = [], torn = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    let r = null; try { r = JSON.parse(line); } catch (_) { /* a torn line is skipped, never a crash */ }
    if (r && r.branch && r.sha) rows.push(r); else torn.push(line);
  }
  return { rows, torn };
}
const readReady = (data) => parseReady(data).rows;
function writeReady(data, rows, torn = []) {
  fs.mkdirSync(data, { recursive: true });
  const file = path.join(data, READY_NAME), tmp = `${file}.${process.pid}.tmp`, lines = [...torn, ...rows.map((r) => JSON.stringify(r))];
  fs.writeFileSync(tmp, lines.join('\n') + (lines.length ? '\n' : ''));
  renameSoon(tmp, file);
}
/** Change the list as it is NOW: read, changed and written under a lock, since panes mark branches while a train builds. -> the rows it holds after. */
function editReady(data, change) {
  fs.mkdirSync(data, { recursive: true });
  return withLock(path.join(data, 'landing-ready.lock'), (mine) => {
    const { rows, torn } = parseReady(data), next = change(rows);
    if (!mine()) throw new Error('landing-train: the READY list\'s lock was taken over while it was being changed; nothing was written, run it again');
    writeReady(data, next, torn);
    return next;
  });
}
/** A branch marked again replaces its old row and goes to the back: it became ready again now. */
function addReady(rows, row) { return [...rows.filter((r) => r.branch !== row.branch), row]; }
const without = (rows, gone) => rows.filter((r) => !gone.some((g) => g.branch === r.branch && g.sha === r.sha));

function appendLog(data, row) {
  fs.mkdirSync(data, { recursive: true });
  fs.appendFileSync(path.join(data, LOG_NAME), JSON.stringify({ t: new Date().toISOString(), ...row }) + '\n');
}

// ── what a red check said: the lines that name a failing row, a failing suite or a compile error (at most 20) ──
function failingRows(text) {
  const out = [];
  for (const line of String(text || '').split(/\r?\n/)) {
    const l = line.trim();
    if (/^FAIL\b|\*\*\*Failed|CHECK(_[A-Z]+)? failed|tests failed|selftest: FAILED|selftest: machine-bound red only|SELFTEST RED|SELFTEST MACHINE-BOUND|SUITES RED|BUILD FAILED|error C\d+|: error\b|is not recognized as an internal or external command/.test(l)) out.push(l.slice(0, 240));
    if (out.length >= 20) break;
  }
  return out;
}

// The world self-test's own summary when its ONLY reds are machine-bound (dreamzone-3 selftest.cpp). An exit of 3 counts as that only when this
// line is in the output too: the MSVC runtime's abort() also exits 3 (registration_train_exit3_B_2026-11-14.md, amendment 2).
const MACHINE_BOUND_SUMMARY = /^selftest: machine-bound red only\b/m;
/** What a reading said, for the record: its own selftest summary lines, else its last line. */
function readingOf(text) {
  const lines = String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const s = lines.filter((l) => /^selftest: /.test(l));
  return (s.length ? s.join(' | ') : (lines[lines.length - 1] || '(no output)')).slice(0, 240);
}

// ── the push gate, called from here because the hook does not see a script's push (push-gate.js: "NOT CAUGHT ... a push run inside a script") ──
function scanForPush(repo, remote, pushSha, { gate = require('../hooks/push-gate.js') } = {}) {
  let d;
  try { d = gate.decide(`git push ${remote} ${pushSha}:refs/heads/main`, repo); } catch (e) { return { ok: false, decision: 'error', error: String(e && e.message || e).slice(0, 160) }; }
  // Fail CLOSED: only a clean 'allow' pushes. 'allow-error' (the hook's fail-open) and 'not-a-push' (a command the gate did not read) do not.
  return { ok: d.decision === 'allow', ...d };
}
// ── the privacy scan (the plan keeps "the credential and privacy scan" from today's landings): every line the push would publish
//    that is ADDED (each commit, first parent, as the gate reads them) and every commit message, against the room's privacy grep.
//    A hit is named by file, line, commit and kind, never shown. Fails CLOSED, as the credential scan does. ──
const PRIVACY = [
  { kind: 'an email address', re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.(?:com|net|org|io)\b/ },
  // Home-folder and AppData paths are not refused: the keeper, 2026-11-25 04:3x on L, "Push, and stop blocking" (his 09-28 word:
  // privacy here means passwords and keys, which push-gate.js's credential scan holds). exo_memory/briefs/lighthouse_the_room.md.
  { kind: 'a private folder', re: /\bprivate[\\/]|stays here/i },
];
const PRIVACY_ALLOW = /noreply@anthropic\.com|users\.noreply\.github\.com/i;   // the commits' own Co-Authored-By and author lines
function privacyScan(repo, remote, pushSha) {
  const not = ['--not', `--remotes=${remote}`];
  const log = git(repo, ['log', '-p', '--no-color', '--no-ext-diff', '-U0', '--diff-merges=first-parent', '--format=%x00%h', pushSha, ...not]);
  const msgs = git(repo, ['log', '--format=%x00%h%n%B', pushSha, ...not]);
  if (log.code !== 0 || msgs.code !== 0) return { ok: false, error: `git could not read what the push would publish: ${(log.err || msgs.err).slice(0, 160)}` };
  const found = [];
  const hit = (text) => (PRIVACY_ALLOW.test(text) ? null : (PRIVACY.find((p) => p.re.test(text)) || null));
  let commit = '', file = '', line = 0;
  for (const raw of log.out.split('\n')) {
    if (raw.startsWith('\u0000')) { commit = raw.slice(1).trim(); continue; }
    if (raw.startsWith('+++ ')) { file = raw.replace(/^\+\+\+ (b\/)?/, ''); continue; }
    const h = raw.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
    if (h) { line = Number(h[1]); continue; }
    if (raw.startsWith('+') && file) { const p = hit(raw.slice(1)); if (p) found.push({ file, line, commit, kind: p.kind }); line++; }
  }
  for (const block of msgs.out.split('\u0000').filter(Boolean)) {
    const [sha7, ...body] = block.split('\n');
    body.forEach((l, i) => { const p = hit(l); if (p) found.push({ file: '(commit message)', line: i + 1, commit: sha7.trim(), kind: p.kind }); });
  }
  return { ok: found.length === 0, found };
}
function recordGate(data, row) {
  try { fs.mkdirSync(data, { recursive: true }); fs.appendFileSync(path.join(data, GATE_LEDGER), JSON.stringify({ t: new Date().toISOString(), seat: 'landing-train', ...row }) + '\n'); return true; } catch (e) { process.stderr.write(`landing-train: the scan's decision was NOT written to ${GATE_LEDGER}: ${e.message}\n`); return false; }
}

// ── running a configured command ──
function run(cmd, cwd, { env = process.env, logFile } = {}) {
  if (!cmd || !cmd.length) return { code: 0, text: '' };
  const r = spawnSync(cmd[0], cmd.slice(1), { cwd, env, encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true });
  const text = `${r.stdout || ''}${r.stderr || ''}${r.error ? `\n(could not start ${cmd[0]}: ${r.error.message})` : ''}`;
  if (logFile) { try { fs.appendFileSync(logFile, text); } catch (_) { /* the log is a convenience */ } }
  return { code: r.error ? 1 : (r.status === null ? 1 : r.status), text };
}
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

// ── the train's own worktree: cleaned at the start of every attempt, so a killed train leaves nothing the next one inherits ──
const real = (p) => { let r = path.resolve(p); try { r = fs.realpathSync.native(r); } catch (_) { /* not there: compared as written */ } return process.platform === 'win32' ? r.toLowerCase() : r; };
const within = (p, dir) => { const r = path.relative(real(dir), real(p)); return !r.startsWith('..') && !path.isAbsolute(r); };   // or the same folder
/** Why this config's folders may not be reset or deleted, or null: the worktree is one of the repo's own and not the main checkout, and the
 *  staging folder is neither of them, nor in or around one. */
function placeProblem(cfg) {
  const top = git(cfg.worktree, ['rev-parse', '--show-toplevel']), common = (d) => { const r = git(d, ['rev-parse', '--git-common-dir']); return r.code === 0 ? real(path.resolve(d, r.out)) : null; };
  const bad = top.code !== 0 ? `git does not read it: ${top.err.slice(0, 160)}` : real(top.out) !== real(cfg.worktree) ? `it is only a folder inside the checkout ${top.out}`
    : real(cfg.worktree) === real(cfg.repo) ? 'it is the main checkout' : common(cfg.worktree) !== common(cfg.repo) ? `it is not a worktree of ${cfg.repo}` : null;
  if (bad) return `the config's worktree ${cfg.worktree} is not the train's own: ${bad}. Nothing was touched. Make one: git -C "${cfg.repo}" worktree add --detach <new folder>, and name it in the config`;
  const s = stagingDir(cfg);
  return cfg.promote && [cfg.repo, cfg.worktree].some((d) => within(s, d) || within(d, s)) ? `the config's staging folder ${s} is in or around a checkout, and staging deletes that folder; name another. Nothing was touched` : null;
}
/** What git answers about the worktree; no answer is not "nothing there". */
function gitSays(dir, args) {
  const r = git(dir, args);
  if (r.code !== 0) throw refused(`git cannot say what is in ${dir} (git ${args[0]}: ${r.err.slice(0, 200)}), so nothing there was touched. See what git says: git -C "${dir}" status`);
  return r.out;
}
/** The files in the worktree git neither tracks nor ignores, each with its size and time. */
function untracked(cfg) {
  const out = new Map();
  for (const f of gitSays(cfg.worktree, ['ls-files', '--others', '--exclude-standard', '-z']).split('\0').filter(Boolean)) { let s = null; try { s = fs.statSync(path.join(cfg.worktree, f)); } catch (_) { continue; } out.set(f, `${s.size} ${s.mtimeMs}`); }
  return out;
}
const changedTracked = (cfg) => gitSays(cfg.worktree, ['diff', '--name-only', '-z', 'HEAD']).split('\0').filter(Boolean);
const some = (xs) => xs.slice(0, 5).join(', ') + (xs.length > 5 ? `, and ${xs.length - 5} more` : '');
const TRAIN_MERGE = /^Merge .* by the landing train$/m;
/** Throws when the worktree holds something the train did not make. `own` is what this run knows is its: { head: the commit it merged, left: the
 *  untracked files its check left }. A merge or a merge commit with the train's message is a killed train's. */
function noStrangers(cfg, own) {
  const wt = cfg.worktree, keep = `Nothing was reset. Keep it: git -C "${wt}"`, head = sha(wt, 'HEAD');
  if (head && head !== own.head) {
    const lone = gitSays(wt, ['log', '--format=%h %s', head, '--not', '--branches', '--tags', '--remotes']).split('\n').filter((l) => l && !TRAIN_MERGE.test(l.slice(l.indexOf(' ') + 1)));
    if (lone.length) throw refused(`the train's worktree ${wt} holds ${lone.length} commit(s) no branch has (${some(lone)}). ${keep} branch kept-${head.slice(0, 7)} ${head}, then run the train again`);
  }
  let msg = ''; try { const gd = path.resolve(wt, git(wt, ['rev-parse', '--git-dir']).out); if (fs.existsSync(path.join(gd, 'MERGE_HEAD'))) msg = fs.readFileSync(path.join(gd, 'MERGE_MSG'), 'utf8'); } catch (_) { /* no merge to read */ }
  const left = own.left || new Map(), files = [...(TRAIN_MERGE.test(msg) ? [] : changedTracked(cfg)), ...[...untracked(cfg)].filter(([f, s]) => left.get(f) !== s).map(([f]) => f)];
  if (files.length) throw refused(`the train's worktree ${wt} holds ${files.length} file(s) the train did not leave there (${some(files)}). ${keep} stash push --include-untracked, then run the train again`);
}
function cleanWorktree(cfg, baseSha, own = {}) {
  const wt = cfg.worktree;
  noStrangers(cfg, own);
  git(wt, ['merge', '--abort']);
  for (const f of (own.left || new Map()).keys()) {
    const to = path.join(own.leftTo, f);
    try { fs.mkdirSync(path.dirname(to), { recursive: true }); renameSoon(path.join(wt, f), to); } catch (e) { if (e.code !== 'ENOENT') throw refused(`${f} could not be moved out of the train's worktree ${wt} (${e.code}: a program may have it open); it is left there. When it is free, move it out yourself: git -C "${wt}" stash push --include-untracked, then run the train again`); }
  }
  // No reset --hard and no clean: nothing here is the train's to throw away any more, and a plain checkout keeps what it does not know
  const r = git(wt, ['checkout', '-q', '--detach', baseSha]);
  if (r.code !== 0) throw refused(`the train's worktree ${wt} could not be put at ${baseSha.slice(0, 7)} (git checkout: ${r.err.slice(0, 200)}); nothing there was thrown away. See what is in the way: git -C "${wt}" status`);
  noStrangers(cfg, { head: baseSha });   // something that came in between the look and here
}

/** Merge rows onto the base in the worktree, in order. Returns { merged, conflicts: [{ row, files }] }. A conflict is aborted at once. */
function mergeBatch(cfg, baseSha, rows, own = {}) {
  cleanWorktree(cfg, baseSha, own);
  const merged = [], conflicts = [];
  for (const row of rows) {
    const m = git(cfg.worktree, ['merge', '--no-ff', '--no-edit', '-m', `Merge ${row.branch} (${row.pane || '?'}, ${row.lap || '?'}) by the landing train`, row.sha]);
    if (m.code === 0) { merged.push(row); continue; }
    const files = git(cfg.worktree, ['diff', '--name-only', '--diff-filter=U']).out.split(/\r?\n/).filter(Boolean);
    git(cfg.worktree, ['merge', '--abort']);
    conflicts.push({ row, files: files.length ? files : ['(no conflicting file named; git said: ' + (m.err || m.out).slice(0, 160) + ')'] });
  }
  own.head = sha(cfg.worktree, 'HEAD'); own.left = new Map();
  return { merged, conflicts };
}

/** One train at a time in a worktree: a lock in its git folder, naming the process and when it started, since a dead train's number may be another
 *  program's by now (heavy-run.js's own rule: one it cannot ask about counts as the same). A lock with no start time holds while its number runs. -> { release } or { held: what the holder wrote }. */
function takeTrain(cfg) {
  const gd = git(cfg.worktree, ['rev-parse', '--git-dir']);
  if (gd.code !== 0) return { release: () => {} };
  const file = path.join(path.resolve(cfg.worktree, gd.out), 'landing-train.lock'), mine = JSON.stringify({ pid: process.pid, holder_start: new Date(Date.now() - process.uptime() * 1000).toISOString(), t: new Date().toISOString(), token: crypto.randomBytes(8).toString('hex') });
  for (let i = 0; ; i++) {
    try { fs.writeFileSync(file, mine, { flag: 'wx' }); return { release: () => { try { if (fs.readFileSync(file, 'utf8') === mine) fs.unlinkSync(file); } catch (_) { /* gone */ } } }; } catch (e) { if (e.code !== 'EEXIST' && e.code !== 'EPERM') throw e; }
    let st = null, held = null; try { st = fs.statSync(file, { bigint: true }); held = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) { /* gone, or being written */ }
    let alive = !held && !!st && Date.now() - Number(st.mtimeMs) < 3000;
    if (held && held.pid) { try { process.kill(held.pid, 0); alive = true; } catch (e) { alive = e.code === 'EPERM'; } }
    if (alive && held && held.holder_start && !sameHolder({ holder_start: held.holder_start }, processIdentity(held.pid))) alive = false;
    if (alive || i >= 20) return { held: `another train is running in ${cfg.worktree} (${held ? `pid ${held.pid}, since ${held.t}` : 'it has just started'}). Nothing was touched; run this one when it has ended (its lock is ${file})` };
    if (st) dropLock(file, st);
  }
}

/** One build-and-check of what the worktree holds, under the exclusive hold and the memory gate. */
function check(cfg, { hold, logFile, say }) {
  if (cfg.gate && cfg.gate.length) {
    const until = Date.now() + 1000 * (cfg.gate_wait_s || 1800);
    for (;;) {
      const g = run(cfg.gate, cfg.worktree);
      if (g.code === 0) break;
      if (Date.now() > until) return { green: false, gated: true, failing: ['MEMORY: the gate stayed short for ' + (cfg.gate_wait_s || 1800) + ' s: ' + g.text.trim().slice(-200)] };
      say(`memory gate short; waiting: ${g.text.trim().slice(-120)}`);
      sleep(30000);
    }
  }
  // A hold that is not free in time (heavy-run's 30-minute wait) stops the train cleanly, naming the holder; nothing has moved.
  let h = null;
  try { h = hold ? hold() : null; } catch (e) {
    if (e && e.code === 'HEAVY_RUN_TIMEOUT') return { green: false, gated: true, failing: [`the exclusive hold was not free in time: ${String(e.message).slice(0, 240)}`] };
    throw e;
  }
  try {
    const env = h && h.env ? h.env : process.env;
    const r = run(cfg.check, cfg.worktree, { logFile, env });
    if (r.code === 0) return { green: true, failing: [] };
    const first = failingRows(r.text).concat(failingRows(r.text).length ? [] : [`(exit ${r.code}; no failing row named in the output)`]);
    // D675 (B): an exit of 3 WITH the world self-test's machine-bound summary is read again ONCE, here, inside the same hold, by the one command
    // `cfg.reread` names. A second reading of 0 is green and keeps both readings; anything else is red with both named. No `reread` configured:
    // a 3 stays red. Any other red is never read again.
    if (r.code !== 3 || !MACHINE_BOUND_SUMMARY.test(r.text)) return { green: false, failing: first };
    if (!cfg.reread || !cfg.reread.length) return { green: false, failing: first };
    say(`machine-bound red only (exit 3); reading it once more in the same hold: ${first.join(' | ').slice(0, 160)}`);
    const r2 = run(cfg.reread, cfg.worktree, { logFile, env });
    const reread = { first, second: readingOf(r2.text), code: r2.code };
    if (r2.code === 0) return { green: true, failing: [], reread };
    return { green: false, failing: [`first reading (exit 3): ${first.join(' | ')}`, `second reading (exit ${r2.code}): ${reread.second}`], reread };
  } finally { if (h && h.release) h.release(); }
}

/** One train. Returns { landed: [rows], named: [{ row, reason, failing|files }], pushed, promoted, stopped } */
function runTrain(cfg, opts = {}) {
  const data = opts.data || dataDir();
  const say = opts.say || ((s) => process.stderr.write(`landing-train: ${s}\n`));
  const result = { landed: [], named: [], rereads: [], pushed: null, promoted: null, stopped: null, attempts: 0 }, own = {};
  if ((result.stopped = placeProblem(cfg))) return result;
  const train = takeTrain(cfg);
  if (train.held) { result.stopped = train.held; return result; }
  try {
    passes(cfg, data, { hold: opts.hold === undefined ? defaultHold : opts.hold, logDir: opts.logDir, say, result, own });
    if (own.head) cleanWorktree(cfg, sha(cfg.repo, cfg.base || 'main'), own);
  } catch (e) {
    if (!e.refused) throw e;
    if (!result.stopped) result.stopped = e.message; else say(e.message);
  } finally { train.release(); }
  // the lock is not held here: a promotion can wait hours for a game to end, and the next batch can already be building
  if (result.landed.length && cfg.promote) result.promoted = promote(cfg, data, { wait: !!opts.waitPromote, say });
  return result;
}

/** The passes of one train, in its worktree. Fills result; returns early when it stops. */
function passes(cfg, data, { hold, logDir, say, result, own }) {
  const base = cfg.base || 'main';
  const marker = readMarker(data);
  if (marker) { result.stopped = marker.sha ? `a landing was cut in two (marker for ${marker.sha.slice(0, 7)}, ${marker.t}); run 'reconcile' first` : unreadMarker(cfg, data); return; }

  let ready = readReady(data);
  // Rows already on main (a pane landed by hand) leave the list at once.
  const baseSha0 = sha(cfg.repo, base);
  const already = ready.filter((r) => isAncestor(cfg.repo, r.sha, baseSha0));
  if (already.length) { ready = editReady(data, (rows) => without(rows, already)); appendLog(data, { event: 'already-on-main', rows: already }); }

  for (let pass = 0; ready.length && pass < (cfg.max_passes || 8); pass++) {
    const baseSha = sha(cfg.repo, base);
    let batch = ready.slice();
    let landedThisPass = false;
    for (;;) {
      const { merged, conflicts } = mergeBatch(cfg, baseSha, batch, own);
      for (const c of conflicts) { result.named.push({ row: c.row, reason: 'conflict', files: c.files }); say(`conflict: ${c.row.branch} (${c.files.join(', ')})`); }
      if (conflicts.length) { ready = editReady(data, (rows) => without(rows, conflicts.map((c) => c.row))); appendLog(data, { event: 'conflict', rows: conflicts }); }
      if (!merged.length) break;
      result.attempts++;
      const logFile = logDir ? path.join(logDir, `attempt-${result.attempts}.log`) : null;
      say(`attempt ${result.attempts}: ${merged.map((r) => r.branch).join(', ')} on ${baseSha.slice(0, 7)}`);
      const c = check(cfg, { hold, logFile, say });
      if (c.gated) { result.stopped = c.failing[0]; return; }
      own.left = untracked(cfg);   // the check's own leavings: whatever else is there later is not the train's
      own.leftTo = path.join(`${cfg.worktree}.left`, `${new Date().toISOString().replace(/[:.]/g, '-')}-${result.attempts}`);
      if (own.left.size) say(`after the check the worktree holds ${own.left.size} new file(s) git does not ignore: ${some([...own.left.keys()])}. They are moved to ${own.leftTo}; if the check makes them, ignore them in git`);
      const now = sha(cfg.worktree, 'HEAD'), edited = changedTracked(cfg);
      if (now !== own.head || edited.length) {
        throw refused(`the worktree ${cfg.worktree} changed while the check ran (${now !== own.head ? `it is at ${String(now).slice(0, 7)}, and the train merged ${own.head.slice(0, 7)}` : some(edited)}), so what was checked is not what would land. Nothing landed and nothing was reset. Keep that work: git -C "${cfg.worktree}" ${now !== own.head ? `branch kept-${String(now).slice(0, 7)} ${now}` : 'stash push --include-untracked'}, then run the train again`);
      }
      if (c.green) {
        const landed = land(cfg, data, { baseSha, trainSha: own.head, rows: merged, say, result, reread: c.reread });
        if (!landed) return;
        ready = without(readReady(data), merged);   // the landing step already wrote it
        landedThisPass = true;
        break;
      }
      if (merged.length === 1) {
        result.named.push({ row: merged[0], reason: 'red alone on main', failing: c.failing });
        ready = editReady(data, (rows) => without(rows, merged));
        appendLog(data, { event: 'red', row: merged[0], failing: c.failing });
        say(`red alone: ${merged[0].branch}`);
        break;
      }
      const newest = merged[merged.length - 1];
      say(`red with ${merged.length}; setting ${newest.branch} aside and trying the rest`);
      appendLog(data, { event: 'red-batch', rows: merged, set_aside: newest, failing: c.failing });
      batch = merged.slice(0, -1);
    }
    if (!landedThisPass && !ready.length) break;
  }
}

/** The marker, null when there is none, and {} when the file is there and does not read: a landing was cut in two all the same. */
function readMarker(data) {
  let text; try { text = fs.readFileSync(path.join(data, MARK_NAME), 'utf8'); } catch (e) { return e.code === 'ENOENT' ? null : {}; }
  try { const m = JSON.parse(text); return m && m.sha ? m : {}; } catch (_) { return {}; }
}
const unreadMarker = (cfg, data) => `a landing was cut in two and its marker ${path.join(data, MARK_NAME)} does not read, so it cannot be finished from here. See what main holds that ${cfg.remote || 'origin'} does not: git -C "${cfg.repo}" log --oneline ${cfg.remote || 'origin'}/${cfg.base || 'main'}..${cfg.base || 'main'}, push it or not, then delete the marker`;

/** The landing: scan, fast-forward main, push, verify, then the READY list and the log. Nothing before this step changes main or the list. */
function land(cfg, data, { baseSha, trainSha, rows, say, result, reread }) {
  const base = cfg.base || 'main', remote = cfg.remote || 'origin';
  /** Why main cannot take the landing now, or null. A fast-forward moves whatever branch is checked out, so that is asked too. */
  const mainNow = () => {
    if (sha(cfg.repo, base) !== baseSha) return `main moved under the train (was ${baseSha.slice(0, 7)}); nothing landed`;
    const on = git(cfg.repo, ['symbolic-ref', '--quiet', '--short', 'HEAD']).out;
    if (on !== base) return `the main checkout ${cfg.repo} is on ${on || 'no branch'}, not ${base}; nothing landed. Put it back when that work is done: git -C "${cfg.repo}" switch ${base}`;
    const dirty = git(cfg.repo, ['status', '--porcelain', '--untracked-files=no']).out;
    return dirty ? `the main checkout has local changes; nothing landed:\n${dirty.slice(0, 400)}` : null;
  };
  if ((result.stopped = mainNow())) return false;
  const scan = scanForPush(cfg.repo, remote, trainSha, opts_gate(cfg));
  recordGate(data, { cwd: cfg.repo, decision: scan.decision, by: 'landing-train', sha: trainSha, ...(scan.error ? { error: scan.error } : {}), ...(scan.scanned ? { scanned: scan.scanned } : {}), ...(scan.found ? { found: scan.found.slice(0, 50).map((h) => ({ file: h.file, line: h.line, commit: h.commit, kind: h.kind })) } : {}) });
  if (!scan.ok) { result.stopped = `the scan refused the push (${scan.decision}${scan.found ? `: ${scan.found.length} credential-shaped line(s), e.g. ${scan.found[0].file}:${scan.found[0].line} in ${scan.found[0].commit}` : ''}${scan.error ? `: ${scan.error}` : ''}); nothing landed`; result.pushed = false; return false; }
  const priv = privacyScan(cfg.repo, remote, trainSha);
  if (!priv.ok) {
    result.stopped = `the privacy scan refused the push (${priv.error || `${priv.found.length} line(s): ${priv.found.slice(0, 3).map((h) => `${h.file}:${h.line} in ${h.commit} (${h.kind})`).join('; ')}`}); nothing landed`;
    result.pushed = false;
    appendLog(data, { event: 'privacy-refused', sha: trainSha, found: priv.found, error: priv.error });
    return false;
  }
  if ((result.stopped = mainNow())) return false;   // the scans took a while
  fs.writeFileSync(path.join(data, MARK_NAME), JSON.stringify({ t: new Date().toISOString(), sha: trainSha, base: baseSha, rows }));
  const ff = git(cfg.repo, ['merge', '--ff-only', '-q', trainSha]);
  if (ff.code !== 0) { fs.rmSync(path.join(data, MARK_NAME), { force: true }); result.stopped = `main would not fast-forward: ${ff.err.slice(0, 200)}`; return false; }
  if (sha(cfg.repo, base) !== trainSha) { result.stopped = `main is not at the landing ${trainSha.slice(0, 7)} after the fast-forward; nothing was pushed, and the marker stays for 'reconcile'`; result.pushed = false; return false; }
  const push = git(cfg.repo, ['push', '-q', remote, `${trainSha}:refs/heads/${base}`]);
  const remoteSha = (git(cfg.repo, ['ls-remote', remote, `refs/heads/${base}`]).out.split(/\s+/)[0] || '');
  result.pushed = push.code === 0 && remoteSha === trainSha;
  if (!result.pushed) { result.stopped = `pushed? no: git said ${(push.err || push.out).slice(0, 200)}; the remote reads ${remoteSha.slice(0, 7)}. main is at ${trainSha.slice(0, 7)} locally; the marker stays for 'reconcile'`; return false; }
  editReady(data, (now) => without(now, rows));
  appendLog(data, { event: 'landed', sha: trainSha, base: baseSha, rows, ...(reread ? { reread } : {}) });
  fs.rmSync(path.join(data, MARK_NAME), { force: true });
  result.landed.push(...rows);
  if (reread) (result.rereads = result.rereads || []).push({ rows, ...reread });
  result.sha = trainSha;
  if (cfg.promote) { try { result.staged = stage(cfg, trainSha); } catch (e) { result.staged = null; say(`NOT staged for promotion: ${e.message}`); appendLog(data, { event: 'not-staged', sha: trainSha, error: e.message }); } }
  say(`landed ${rows.map((r) => r.branch).join(', ')} as ${trainSha.slice(0, 7)}; ${remote}/${base} reads ${remoteSha.slice(0, 7)}`);
  return true;
}
const opts_gate = (cfg) => (cfg.push_gate ? { gate: require(cfg.push_gate) } : {});

// ── promotion's own copy of the CHECKED build, taken at the landing: the worktree is then free for the next batch (the plan: "the next batch can
//    already be building"), and a later red pass of the same train never reaches his checkout. Staged beside the worktree, never in it. ──
const stagingDir = (cfg) => (cfg.promote && cfg.promote.staging) || `${cfg.worktree}.promote`;
const STAGED = 'staged.json';
const digest = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
function promotable(cfg, root) {
  const out = [];
  for (const rel of cfg.promote.files || []) {
    const from = path.join(root, rel);
    if (!fs.existsSync(from)) continue;
    if (!fs.statSync(from).isDirectory()) { out.push(rel); continue; }
    for (const f of fs.readdirSync(from)) if (fs.statSync(path.join(from, f)).isFile()) out.push(path.join(rel, f));
  }
  return out;
}
/** Why a staging folder is not only the train's own earlier one, or null. */
function notStaging(dir) {
  let s = null; try { s = JSON.parse(fs.readFileSync(path.join(dir, STAGED), 'utf8')); } catch (_) { /* said below */ }
  if (s && s.partial) return null;   // a train was killed while it was staging
  const all = fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => !e.isDirectory()).map((e) => path.relative(dir, path.join(e.parentPath, e.name)));
  if (!s || !Array.isArray(s.files)) return all.length ? `it has no ${STAGED} that reads, so the train did not make it, and it holds ${some(all)}` : null;
  const own = new Set([STAGED, ...s.files.map((f) => path.normalize(f.rel))]), more = all.filter((f) => !own.has(f));
  return more.length ? `it holds ${more.length} file(s) the train did not put there (${some(more)})` : null;
}
const statOf = (p) => { try { const s = fs.statSync(p); return { size: s.size, mtimeMs: s.mtimeMs }; } catch (e) { if (e.code === 'ENOENT') return null; throw e; } };
const sameStat = (a, b) => (a === null || b === null ? a === b : a.size === b.size && a.mtimeMs === b.mtimeMs);
/** Copy the promotable files of the build just checked and landed as `trainSha` into the staging dir, each with its sha256, and with what the main
 *  checkout holds in its place now (`was`): promotion replaces that, and nothing newer. */
function stage(cfg, trainSha) {
  const dir = stagingDir(cfg);
  if (fs.existsSync(dir)) {
    const r = removeLooked(dir, notStaging);
    if (!r.removed && r.at !== null) throw new Error(`the staging folder ${dir} was left as it is: ${r.why}. Move it away, then the next landing stages its own`);
  }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, STAGED), JSON.stringify({ sha: trainSha, partial: true, files: [] }));
  const files = promotable(cfg, cfg.worktree).map((rel) => {
    const to = path.join(dir, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(path.join(cfg.worktree, rel), to);
    const d = digest(to);
    if (d !== digest(path.join(cfg.worktree, rel))) throw new Error(`landing-train: the staged copy of ${rel} is not the built one`);
    return { rel, sha256: d, was: statOf(path.join(cfg.repo, rel)) };
  });
  fs.writeFileSync(path.join(dir, STAGED), JSON.stringify({ sha: trainSha, t: new Date().toISOString(), files }));
  return files.length;
}

/** Copy the staged build to the main checkout, then the stamp; only when the guard says no game is running, and only while main is still
 *  the commit that build was checked at (a stale exe under a fresh stamp would make the launcher read "up to date" over older code). */
function promote(cfg, data, { wait = false, say = () => {} } = {}) {
  const p = cfg.promote;
  if (!p) return null;
  const dir = stagingDir(cfg);
  let staged;
  try { staged = JSON.parse(fs.readFileSync(path.join(dir, STAGED), 'utf8')); } catch (_) { /* said below */ }
  if (!staged || staged.partial) return { done: false, error: 'nothing staged: no landed build to promote' };
  for (;;) {
    const g = cfg.guard ? run(cfg.guard, cfg.repo) : { code: 1 };
    if (g.code !== 0) break;
    if (!wait) { say('a game is running: promotion waits (promote --wait)'); return { done: false, waiting: true }; }
    sleep(cfg.guard_poll_ms || 30000);
  }
  const head = sha(cfg.repo, cfg.base || 'main');
  const no = (error) => { const out = { done: false, error }; appendLog(data, { event: 'not-promoted', ...out }); say(error); return out; };
  if (head !== staged.sha) return no(`main has moved to ${String(head).slice(0, 7)} past the staged build of ${staged.sha.slice(0, 7)}; nothing promoted (the next landing stages its own)`);
  let mismatched, leftover;
  try { ({ mismatched, leftover } = putInPlace(cfg, dir, staged.files)); } catch (e) { return no(`nothing promoted: ${e.message}`); }
  let unstamped = null;
  if (p.stamp && !mismatched.length) {
    try { const at = path.join(cfg.repo, p.stamp); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, `${p.stamp_text || 'built by the landing train'} (${staged.sha.slice(0, 7)}, ${new Date().toISOString()})\n`); } catch (e) { unstamped = `the build is in place, and its stamp ${p.stamp} could not be written (${e.code || e.message}), so the launcher will build again`; }
  }
  const lc = p.launch_check && !mismatched.length ? run(p.launch_check, cfg.repo) : null;
  const last = lc ? lc.text.trim().split(/\r?\n/).slice(-1)[0] : null;
  const error = mismatched.length ? 'a copy was not byte-identical, so nothing was replaced' : unstamped || (lc && lc.code !== 0 ? `the build is in place, and its launch check failed (exit ${lc.code}): ${last}` : null);
  const out = { done: !error, ...(error ? { error } : {}), files: staged.files.length, mismatched, built: staged.sha, head, launch_check: last, ...(leftover.length ? { leftover } : {}) };
  if (leftover.length) say(`the build is in place; ${leftover.length} replaced file(s) could not be deleted and can go by hand: ${some(leftover)}`);
  appendLog(data, { event: 'promoted', ...out });
  say(`promoted ${staged.files.length} file(s)${mismatched.length ? `, ${mismatched.length} NOT byte-identical (no stamp written)` : ', byte-identical'}${out.launch_check ? `; launch check: ${out.launch_check}` : ''}`);
  return out;
}

/** Put the staged files in the main checkout, all of them or none: each is copied beside its place first, then what is there is moved aside, looked at,
 *  and the copy takes its name. Throws, with everything put back, when a file there changed since the landing (someone built it again, so it is newer),
 *  is in use, or cannot be written. Once every file is in place there is no way back and none is needed: an old file that cannot be deleted then is
 *  only left over. -> { mismatched: the files whose copy was not byte-identical (nothing is replaced then), leftover: old files still on disk } */
function putInPlace(cfg, dir, files) {
  const xs = files.map((f) => { const to = path.join(cfg.repo, f.rel); return { ...f, to, copy: `${to}.promoting-${process.pid}`, old: `${to}.replaced-${process.pid}` }; }), done = [];
  /** Does something stand at `at` that is not what the landing saw there, nor this very build? Nothing there is nothing to lose. */
  const newer = (x, at) => x.was !== undefined && statOf(at) !== null && !sameStat(statOf(at), x.was) && digest(at) !== x.sha256;
  const changed = (rels) => new Error(`${some(rels)} changed in the main checkout after the landing, so it is newer than the staged build and stays. To put the staged build there all the same, delete it and run promote again`);
  try {
    const late = xs.filter((x) => newer(x, x.to)); if (late.length) throw changed(late.map((x) => x.rel));
    for (const x of xs) {
      fs.mkdirSync(path.dirname(x.to), { recursive: true });
      fs.copyFileSync(path.join(dir, x.rel), x.copy);
      if (fs.existsSync(x.to)) fs.closeSync(fs.openSync(x.to, 'r+'));   // refused while a program runs from it
    }
    const mismatched = xs.filter((x) => digest(x.copy) !== x.sha256).map((x) => x.rel);
    if (mismatched.length) return { mismatched, leftover: [] };
    for (const x of xs) {
      done.push(x);
      if (fs.existsSync(x.to)) { renameSoon(x.to, x.old); x.moved = true; if (newer(x, x.old)) throw changed([x.rel]); }
      renameSoon(x.copy, x.to); x.placed = true;
    }
  } catch (e) {
    const stuck = [];
    for (const x of done.reverse()) { try { if (x.placed) renameSoon(x.to, x.copy); if (x.moved) renameSoon(x.old, x.to); } catch (_) { stuck.push(`${x.rel} is at ${x.old}`); } }
    e.message += stuck.length ? `. NOT put back: ${stuck.join('; ')}` : '. The main checkout\'s files are as they were';
    throw e;
  } finally { for (const x of xs) fs.rmSync(x.copy, { force: true }); }
  const leftover = [];
  for (const x of xs) if (x.moved) { try { fs.rmSync(x.old, { force: true }); } catch (_) { leftover.push(x.old); } }
  return { mismatched: [], leftover };
}

/** After a kill between the fast-forward and the push: push what main already holds (after the scan), or clear a marker that is already true. */
function reconcile(cfg, data, opts = {}) {
  const train = takeTrain(cfg);   // a train between its fast-forward and its push has a marker too, and it is not cut in two
  if (train.held) return { marker: !!readMarker(data), done: null, stopped: train.held };
  try { return reconcileMarker(cfg, data, opts); } finally { train.release(); }
}
function reconcileMarker(cfg, data, { say = () => {} }) {
  const m = readMarker(data);
  if (!m) return { marker: false };
  if (!m.sha) return { marker: true, done: null, stopped: unreadMarker(cfg, data) };
  const base = cfg.base || 'main', remote = cfg.remote || 'origin';
  const local = sha(cfg.repo, base), remoteSha = (git(cfg.repo, ['ls-remote', remote, `refs/heads/${base}`]).out.split(/\s+/)[0] || '');
  if (remoteSha === m.sha || (remoteSha && isAncestor(cfg.repo, m.sha, remoteSha))) { editReady(data, (rows) => without(rows, m.rows)); appendLog(data, { event: 'reconciled', sha: m.sha, how: 'already pushed' }); fs.rmSync(path.join(data, MARK_NAME), { force: true }); return { marker: true, done: 'already pushed' }; }
  if (local !== m.sha && !isAncestor(cfg.repo, m.sha, local)) { fs.rmSync(path.join(data, MARK_NAME), { force: true }); appendLog(data, { event: 'reconciled', sha: m.sha, how: 'main never moved; nothing landed' }); return { marker: true, done: 'nothing landed' }; }
  const scan = scanForPush(cfg.repo, remote, m.sha, opts_gate(cfg));
  recordGate(data, { cwd: cfg.repo, decision: scan.decision, by: 'landing-train reconcile', sha: m.sha });
  if (!scan.ok) return { marker: true, done: null, stopped: `the scan refused (${scan.decision})` };
  const push = git(cfg.repo, ['push', '-q', remote, `${m.sha}:refs/heads/${base}`]);
  if (push.code !== 0) return { marker: true, done: null, stopped: push.err.slice(0, 200) };
  editReady(data, (rows) => without(rows, m.rows));
  appendLog(data, { event: 'reconciled', sha: m.sha, how: 'pushed' });
  fs.rmSync(path.join(data, MARK_NAME), { force: true });
  say(`reconciled: pushed ${m.sha.slice(0, 7)}`);
  return { marker: true, done: 'pushed' };
}

function defaultHold() { return require('./heavy-run.js').acquire({ cmd: 'landing-train: build and check a batch', exclusive: true }); }

function loadConfig(file) {
  const cfg = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, ''));
  for (const k of ['repo', 'worktree', 'check']) if (!cfg[k]) throw new Error(`landing-train: the config has no '${k}'`);
  return cfg;
}

/** The one board line a train owes (the plan: "one board line names what landed"). The train has no path to the board: board_push is the app's
 *  funnel and the MCP speaks only for a seat. So it prints this line last and the seat that ran it posts it. null when there is nothing to say. */
function boardLine(r, base = 'main') {
  if (!r.landed.length && !r.named.length) return null;
  const who = (x) => `${x.branch} ${String(x.sha).slice(0, 7)} (${[x.pane, x.lap].filter(Boolean).join(' ')})`;
  const parts = [r.landed.length
    ? `landing train: landed ${r.landed.map(who).join(', ')} as ${base} ${String(r.sha || '?').slice(0, 7)}, ${r.pushed ? 'pushed and read back' : 'NOT pushed'}`
    : 'landing train: nothing landed'];
  for (const x of r.rereads || []) parts.push(`green on a machine-bound re-read (${x.rows.map((y) => y.branch).join(', ')}): first ${x.first.join(' | ')}; second ${x.second}`);
  for (const n of r.named) parts.push(`sent back ${who(n.row)}: ${n.reason}: ${(n.files || n.failing || []).slice(0, 3).join('; ')}`);
  return parts.join('. ');
}

function main(argv) {
  const cmd = argv[0];
  // Kept from the hand landings: the build and suites run at BelowNormal so his game keeps the machine. A child inherits a BelowNormal class.
  if (cmd === 'run' || cmd === 'promote') { try { os.setPriority(process.pid, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { process.stderr.write(`landing-train: priority not lowered: ${e.message}\n`); } }
  const ci = argv.indexOf('--config');
  if (ci < 0) { process.stderr.write('landing-train: --config FILE is required\n'); return 2; }
  const cfg = loadConfig(argv[ci + 1]);
  const data = dataDir();
  const flag = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
  if (cmd === 'ready') {
    // The branch is the one word that is neither a flag nor a flag's value (`ready --config FILE <branch> --pane P --lap L`).
    const valued = new Set(['--config', '--pane', '--lap', '--log-dir']);
    const words = [];
    for (let i = 1; i < argv.length; i++) { if (valued.has(argv[i])) { i++; continue; } if (!argv[i].startsWith('--')) words.push(argv[i]); }
    const branch = words[0];
    const s = branch && sha(cfg.repo, branch);
    if (!s) { process.stderr.write(`landing-train: no branch '${branch}' in ${cfg.repo}\n`); return 2; }
    editReady(data, (rows) => addReady(rows, { branch, sha: s, pane: flag('--pane'), lap: flag('--lap'), t: new Date().toISOString() }));
    console.log(`READY ${branch} ${s.slice(0, 7)}`);
    return 0;
  }
  if (cmd === 'list') { for (const r of readReady(data)) console.log(`${r.branch} ${r.sha.slice(0, 7)} ${r.pane || ''} ${r.lap || ''} ${r.t || ''}`); return 0; }
  if (cmd === 'run') {
    const logDir = flag('--log-dir');
    if (logDir) fs.mkdirSync(logDir, { recursive: true });
    const r = runTrain(cfg, { data, logDir, waitPromote: argv.includes('--wait-promote') });
    console.log(JSON.stringify({ landed: r.landed.map((x) => x.branch), sha: r.sha || null, named: r.named.map((n) => ({ branch: n.row.branch, reason: n.reason, files: n.files, failing: n.failing })), rereads: (r.rereads || []).map((x) => ({ branches: x.rows.map((y) => y.branch), first: x.first, second: x.second })), pushed: r.pushed, staged: r.staged, promoted: r.promoted, stopped: r.stopped, attempts: r.attempts }));
    const line = boardLine(r, cfg.base || 'main');
    if (line) console.log(`BOARD: ${line}`);
    return r.stopped || r.staged === null || (r.promoted && r.promoted.error) ? 1 : 0;   // landed, and a step after it failed, is not a 0
  }
  if (cmd === 'promote') { const r = promote(cfg, data, { wait: argv.includes('--wait'), say: (s) => process.stderr.write(`landing-train: ${s}\n`) }); console.log(JSON.stringify(r)); return r && r.done ? 0 : 1; }
  if (cmd === 'reconcile') { const r = reconcile(cfg, data); console.log(JSON.stringify(r)); return r.stopped ? 1 : 0; }
  process.stderr.write('landing-train: ready | list | run | promote | reconcile\n');
  return 2;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));

module.exports = { privacyScan, stage, stagingDir, READY_NAME, LOG_NAME, MARK_NAME, dataDir, readReady, writeReady, addReady, without, failingRows, boardLine, scanForPush, recordGate, runTrain, promote, reconcile, cleanWorktree, mergeBatch, loadConfig, main };
