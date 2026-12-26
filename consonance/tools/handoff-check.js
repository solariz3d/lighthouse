#!/usr/bin/env node
'use strict';
// handoff-check.js — L305 (exo_memory/loop/packet_room_handoff_check_2026-12-06.md): what this machine owes the other one, read from origin and
// the disk, never from a seat's memory. It reads and prints; it writes nothing in the repo and never blocks.
//
// WHY. On one night the librarian named the same handoff miss three times and wrote a rule each time, and each time it came back within the
// hour (librarian/2026-12-06.laptop.md: a handoff that rode only on a branch, a ring that never reached the waiting pane, a restart given before
// the close-out, approved items found unbuilt only when he asked). A rule held in memory did not hold. This prints the state instead.
//
//   node consonance/tools/handoff-check.js            all eight checks; writes its lines to <data>/handoff-check.json for --fast to reuse
//   node consonance/tools/handoff-check.js --fast     no network and no install.ps1: checks 4, 6 and 8 come from the last full run, with its time
//   --json   the lines as JSON        --repo <path>   another checkout (default: this file's repo)        --exe <path>   judge that exe
//
// Each line is OK, OWED or STALE, with its check and the sha or file. OWED: something is due and not yet done or not yet on origin. STALE: a
// record says done and the record is wrong (its sha is not on origin/main), or a local copy is behind origin. Exit 0 always: it warns.
//
// THE EIGHT CHECKS.
// 1 main       local main against origin/main; every handoff file in the working tree (a name with "handoff" under exo_memory/loop or
//              exo_memory/handback) that is absent on origin/main or differs from it; and the newest lighthouse handoff written FOR this
//              machine (handoff_lighthouse_<date>-<other machine>.md), read from origin/main.
// 2 branches   every origin branch with commits not in origin/main, newest first. archive/ and held/ are parked by name; a branch OWED.md rules
//              (an id `branch <name>` with status declined, done or held) reads OK with that ruling. The branches are refs/remotes/origin/*
//              as launch.ps1's pull last fetched them, every head (D731: it fetched main alone before, and the rest went stale). Not
//              ls-remote here: it gives tips without their commits, and --fast takes no network. A head deleted on origin stays until pruned.
// 3 app        the running consonance.exe's build time (its mtime) against origin/main's newest FIRST-PARENT commit touching consonance/src-tauri
//              (a merge's time is its landing time). Code landed after the exe is OWED. The HEAD it was built from is inferred by time.
// 3b board     <data>/board.jsonl's `NATIVE NOT SENT` rows newer than that exe, except the slash-command kind (the door working): OWED with the
//              count by kind and the newest time. Tail-read, so it runs under --fast too (L307).
// 3c output    <data>/janitor.jsonl's runs that move finished output to the archive drive: one that failed, none in 12 hours, or a full drive is OWED.
// 4 hooks      dev/shell/install.ps1 -Check, read only: DRIFT, ABSENT, DECLARED NOT REGISTERED and EXCLUDED BUT LIVE.
// 5 owed       exo_memory/loop/OWED.md on origin/main, a table `| id | his word (date, path) | machine | status | sha |`, and after it rows written
//              as list items, `- **id** (machine) status: text`. A list item that does not read so is said with its line number. Every row not done is
//              listed, except `branch <name>` rows ruled held: those are parked, and fold into one OK count line with the command that
//              lists them, shown under --not-ok too (D737). A done row whose sha is not an ancestor of origin/main is STALE.
// 7 lap        the open lap on this machine, by lap-open.js from exo_memory/loop/LAP.md (L306): OWED while one is open, with its id, chunk
//              and date, and one OWED per `parallel` lap; OK when none is; STALE when more than one is open on this machine, since only one
//              may be (his rule, 12-06 02:52; per machine, ruled 05:0x). The machine is machineTag(), the one the head line names.
//              Then the newest exo_memory/loop/scan_<lap>_<date>.md of a lap on this machine, at local HEAD or origin/main (D735): TIGHTEN
//              with no lap open since it (at or below its LAP.md row; D737, the chair's wake's rule) is OWED with its tighter vector's
//              heading, the next pass's pointer; MATCH, or a lap open since, is OK; a malformed line 3 is STALE.
// 6 releases   each private release the two newest handoffs name (`<tag>` on <repo>), its named assets and its "(N assets" count, by gh release view.
//
// 8 worktrees  every git worktree of this repo, and of each repo with a worktree directly under the scratch folder (scratch.js's root, read
//              from each one's .git file), main checkouts aside: changed tracked files, or a HEAD with commits on no origin ref, read OWED,
//              newest folder first, 8 a line and the rest folded into one OWED count line (its items in --json). Read only: it removes and
//              cleans nothing. Full runs only, like 4 and 6 (D745: about 13 s warm and 37 s cold over 107 lighthouse worktrees on D, from git
//              status); --fast shows the last full run's lines.
//
// LIMITS. It does not fetch: origin/main is as of the last fetch, and the header says how old that is. A branch landed by fast-forward keeps
// its commits' own times, so check 3 can miss code written before a build and fast-forwarded after it; the room lands by merge.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { listWorktrees } = require('./worktree-sweep.js');
const { scratchRoot } = require('./scratch.js');

const REPO_DEFAULT = path.resolve(__dirname, '..', '..');
const ORIGIN = 'refs/remotes/origin/main';
const OWED_PATH = 'exo_memory/loop/OWED.md';
const PARKED = /^origin\/(?:archive|held)\//;
const RULED = new Set(['declined', 'done', 'held']);

function git(repo, args, input) {
  const r = spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 28, input });
  return r.status === 0 ? r.stdout : null;
}
const L = (state, check, text) => ({ state, check, text });
const iso = (ms) => new Date(ms).toISOString().slice(0, 16) + 'Z';
const short = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

function configValue(key) {
  try { const v = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^﻿/, ''))[key]; return typeof v === 'string' ? v.trim() : ''; } catch (_) { return ''; }
}
function machineTag() { return (process.env.CONSONANCE_MACHINE || '').trim() || configValue('machine_tag') || os.hostname(); }
function dataDir() { return process.env.CONSONANCE_DATA || configValue('data_dir') || path.join(process.env.USERPROFILE || os.homedir(), '.consonance'); }

/** When origin/main was last written here (its reflog), or null. */
function originSynced(repo) {
  const out = git(repo, ['log', '-g', '-1', '--format=%ct', ORIGIN]);
  return out && out.trim() ? Number(out.trim()) * 1000 : null;
}

/** The handoffs on origin/main, newest first by the date in the name: { path, date, machine }. */
function handoffsOnOrigin(repo) {
  const out = git(repo, ['ls-tree', '--name-only', `${ORIGIN}:exo_memory/loop`]) || '';
  return out.split('\n').map((n) => /^handoff_lighthouse_(\d{4}-\d{2}-\d{2})-([A-Za-z0-9]+)\.md$/.exec(n.trim()))
    .filter(Boolean).map((m) => ({ path: `exo_memory/loop/${m[0]}`, date: m[1], machine: m[2] }))
    .sort((a, b) => (a.date === b.date ? (a.path < b.path ? 1 : -1) : a.date < b.date ? 1 : -1));
}
const lastTouch = (repo, p) => (git(repo, ['log', '-1', '--format=%h', ORIGIN, '--', p]) || '').trim() || '?';

// ---- 1. main ----------------------------------------------------------------------------------------------------------------------
function checkMain(repo, machine) {
  const out = [];
  const counts = git(repo, ['rev-list', '--left-right', '--count', `refs/heads/main...${ORIGIN}`]);
  if (!counts) out.push(L('OWED', 'main', 'local main or origin/main not readable here'));
  else {
    const [ahead, behind] = counts.trim().split(/\s+/).map(Number);
    if (ahead > 0) out.push(L('OWED', 'main', `local main has ${ahead} commit(s) not on origin/main: push owed`));
    if (behind > 0) out.push(L('STALE', 'main', `local main is ${behind} commit(s) behind origin/main: pull`));
    if (!ahead && !behind) out.push(L('OK', 'main', `local main = origin/main ${(git(repo, ['rev-parse', '--short=9', ORIGIN]) || '').trim()}`));
  }
  // every handoff file in the working tree, against origin/main's blob
  const tree = (git(repo, ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', 'exo_memory/loop', 'exo_memory/handback']) || '')
    .split('\0').filter((p) => p && /handoff/i.test(path.posix.basename(p)) && /\.md$/i.test(p) && fs.existsSync(path.join(repo, p)));
  const onOrigin = new Map((git(repo, ['ls-tree', '-r', ORIGIN, '--', 'exo_memory/loop', 'exo_memory/handback']) || '').split('\n')
    .map((l) => /^\d+ blob ([0-9a-f]+)\t(.+)$/.exec(l)).filter(Boolean).map((m) => [m[2], m[1]]));
  const blobs = tree.length ? (git(repo, ['hash-object', '--stdin-paths'], tree.join('\n') + '\n') || '').trim().split('\n') : [];
  let same = 0;
  tree.forEach((p, i) => {
    if (!onOrigin.has(p)) out.push(L('OWED', 'main', `${p} is in the working tree and not on origin/main`));
    else if (!blobs[i]) out.push(L('OWED', 'main', `${p}: not read (git could not hash it), so it was not compared with origin/main`));
    else if (blobs[i] !== onOrigin.get(p)) out.push(L('OWED', 'main', `${p} differs from origin/main (local changes not pushed)`));
    else same++;
  });
  if (same) out.push(L('OK', 'main', `${same} handoff file(s) in the working tree equal to origin/main`));
  // the newest handoff written for this machine, from origin/main
  const forMe = handoffsOnOrigin(repo).find((h) => h.machine.toLowerCase() !== String(machine).toLowerCase());
  if (forMe) out.push(L('OK', 'main', `newest handoff for ${machine} on origin/main: ${forMe.path} (${lastTouch(repo, forMe.path)}); read it with git show origin/main:${forMe.path}`));
  else out.push(L('OWED', 'main', `no handoff_lighthouse_<date>-<other machine>.md for ${machine} on origin/main`));
  return out;
}

/** For each tip, how many commits it reaches that origin/main does not (= rev-list --count origin/main..<tip>), from ONE rev-list: a Map, or
 *  null when git cannot answer. */
function notInMain(repo, tips) {
  const want = [...new Set(tips)];
  if (!want.length) return new Map();
  const raw = git(repo, ['rev-list', '--parents', '--stdin', `^${ORIGIN}`], want.join('\n') + '\n');
  if (raw === null) return null;
  const parents = new Map();
  for (const l of raw.split(/\r?\n/)) { const [c, ...p] = l.trim().split(' '); if (c) parents.set(c, p); }
  const out = new Map();
  for (const tip of want) {
    const seen = new Set(), stack = parents.has(tip) ? [tip] : [];
    while (stack.length) { const c = stack.pop(); if (seen.has(c)) continue; seen.add(c); for (const p of parents.get(c) || []) if (parents.has(p)) stack.push(p); }
    out.set(tip, seen.size);
  }
  return out;
}
// ---- 2. branches ------------------------------------------------------------------------------------------------------------------
function checkBranches(repo, owedRows) {
  const ruled = new Map();
  for (const r of owedRows || []) { const m = /^branch[:\s]+(\S+)$/i.exec(r.id); if (m && RULED.has(r.status)) ruled.set(m[1].replace(/^origin\//, ''), r); }
  // one call where git has %(ahead-behind:) (2.41+). Otherwise two: the refs NOT merged into main with their tips, then ONE rev-list of every
  // commit those reach that main does not, with parents, and each ref's count walked from its tip here; a rev-list per ref only if that fails
  // (D729: on D's git 2.40 a rev-list for each of 76 refs took --fast to 5.0-5.7 s, past the start hook's 3.5 s)
  const fast = git(repo, ['for-each-ref', '--sort=-committerdate', `--format=%(refname:short)%09%(committerdate:unix)%09%(ahead-behind:${ORIGIN})%09%(subject)`, 'refs/remotes/origin']);
  const raw = fast !== null ? fast : git(repo, ['for-each-ref', '--sort=-committerdate', `--no-merged=${ORIGIN}`, '--format=%(refname:short)%09%(committerdate:unix)%09%(objectname)%09%(subject)', 'refs/remotes/origin']);
  if (raw === null) return [L('OWED', 'branches', 'not read: git could not list the origin branches against origin/main')];
  const refs = raw.split('\n').filter(Boolean)
    .map((l) => { const [name, t, ab, ...s] = l.split('\t'); return { name, t: Number(t) * 1000, ahead: /^\d+ \d+$/.test(ab) ? Number(ab.split(' ')[0]) : null, tip: /^[0-9a-f]{40,64}$/.test(ab) ? ab : null, subject: s.join('\t') }; })
    .filter((r) => r.name && r.name !== 'origin/main' && r.name !== 'origin/HEAD' && r.name !== 'origin');
  const off = fast === null ? notInMain(repo, refs.filter((r) => r.tip && !PARKED.test(r.name)).map((r) => r.tip)) : null;
  if (off) for (const r of refs) if (r.tip && off.has(r.tip)) r.ahead = off.get(r.tip);
  const out = [];
  let parked = 0;
  for (const r of refs) {
    // a parked ref is counted before its rev-list: on the fallback every listed ref is already known to be ahead of main
    if (r.ahead === null && PARKED.test(r.name)) { parked++; continue; }
    const n = r.ahead !== null ? r.ahead : Number((git(repo, ['rev-list', '--count', `${ORIGIN}..refs/remotes/${r.name}`]) || 'x').trim());
    if (Number.isNaN(n)) { out.push(L('OWED', 'branches', `${r.name}: not read (git could not count its commits)`)); continue; }
    if (!(n > 0)) continue;
    const bare = r.name.replace(/^origin\//, '');
    if (PARKED.test(r.name)) { parked++; continue; }
    const rule = ruled.get(bare);
    const what = `${r.name} ${n} commit(s) not in main · last ${iso(r.t)} · ${short(r.subject, 70)}`;
    out.push(rule ? L('OK', 'branches', `${what} · ruled ${rule.status} in OWED.md`) : L('OWED', 'branches', what));
  }
  if (parked) out.push(L('OK', 'branches', `${parked} parked branch(es) under archive/ or held/`));
  if (!out.length) out.push(L('OK', 'branches', 'every origin branch is in origin/main'));
  return out;
}

// ---- 3. app -----------------------------------------------------------------------------------------------------------------------
/** The running consonance.exe, as whats-live.js reads it; null when none is running or it cannot be read. */
function runningExe() {
  if (process.platform !== 'win32') return null;
  const r = spawnSync('powershell', ['-NoProfile', '-Command', '$p = Get-Process -Name consonance -ErrorAction SilentlyContinue | Select-Object -First 1; if ($p) { $p.Path }'],
    { encoding: 'utf8', windowsHide: true, timeout: 15000 });
  const p = (r.stdout || '').trim();
  return p ? { path: p } : null;
}
function checkApp(repo, exe) {
  if (!exe || !exe.path) return [L('OK', 'app', 'no consonance process running here: nothing to compare')];
  let built; try { built = fs.statSync(exe.path).mtimeMs; } catch (_) { return [L('OWED', 'app', `the exe ${exe.path} is not readable`)]; }
  const log = git(repo, ['log', '--first-parent', '-n', '400', '--format=%h%x09%ct%x09%s', ORIGIN, '--', 'consonance/src-tauri']);
  if (log === null) return [L('OWED', 'app', 'not read: git could not list origin/main\'s app commits')];
  const landed = log.split('\n').filter(Boolean)
    .map((l) => { const [sha, ct, ...s] = l.split('\t'); return { sha, t: Number(ct) * 1000, subject: s.join('\t') }; });
  if (!landed.length) return [L('OK', 'app', 'origin/main has no commit touching consonance/src-tauri')];
  const newest = landed[0], from = landed.find((c) => c.t <= built);
  const fromText = from ? `built about ${from.sha} (inferred by time)` : 'built before every landed app commit';
  if (newest.t > built) {
    const after = landed.filter((c) => c.t > built).length;
    return [L('OWED', 'app', `${after} app commit(s) landed after the running exe (built ${iso(built)}, ${fromText}); newest ${newest.sha} ${iso(newest.t)} ${short(newest.subject, 70)}: rebuild and restart`)];
  }
  return [L('OK', 'app', `the running exe (built ${iso(built)}) is newer than the newest landed app commit ${newest.sha} ${short(newest.subject, 60)}`)];
}

// ---- 4. hooks ---------------------------------------------------------------------------------------------------------------------
function parseInstallCheck(text) {
  const n = (re) => { const m = re.exec(text); return m ? Number(m[1]) : 0; };
  return {
    drift: (text.match(/^DRIFT\s/gm) || []).length,
    absent: (text.match(/^ABSENT\b/gm) || []).length,
    declaredNotRegistered: n(/^\s+(\d+) DECLARED, NOT REGISTERED\b/m),
    excludedButLive: n(/^\s+(\d+) EXCLUDED BUT LIVE\b/m),
  };
}
function checkHooks(repo) {
  const script = path.join(repo, 'dev', 'shell', 'install.ps1');
  if (process.platform !== 'win32' || !fs.existsSync(script)) return [L('OWED', 'hooks', 'not read: install.ps1 -Check runs on Windows only, or the script is missing')];
  const r = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script, '-Check'], { encoding: 'utf8', windowsHide: true, timeout: 120000, maxBuffer: 1 << 26 });
  const text = (r.stdout || '') + (r.stderr || '');
  if (r.error || !/FILES|universe/.test(text)) return [L('OWED', 'hooks', `not read: install.ps1 -Check ${r.error ? r.error.code || r.error.message : 'printed no summary'}`)];
  const c = parseInstallCheck(text), bad = c.drift + c.absent + c.declaredNotRegistered + c.excludedButLive;
  const summary = `DRIFT ${c.drift} · ABSENT ${c.absent} · DECLARED NOT REGISTERED ${c.declaredNotRegistered} · EXCLUDED BUT LIVE ${c.excludedButLive} (dev/shell/install.ps1 -Check)`;
  return [L(bad ? 'OWED' : 'OK', 'hooks', summary)];
}

// ---- 5. owed ----------------------------------------------------------------------------------------------------------------------
const LIST_ITEM = /^(?:[-*+]|\d+[.)])\s+/;
const LIST_ROW = /^\s*[-*+]\s+\*\*(.+?)\*\*\s*\(([^)]*)\)\s+(owed|building|done|declined|held|open)\b(.*)$/i;
/** The rows of OWED.md in the file's order, and the list items after the table's start that do not read as rows: { rows, unread: [{ line, text }] }.
 *  Bullets above the table explain it. A list row's sha is the first one its text names, before any "Was:". */
function readOwed(text) {
  const rows = [], unread = []; let table = false;
  String(text || '').split(/\r?\n/).forEach((l, i) => {
    if (/^\s*\|/.test(l)) {
      table = true;
      const c = l.trim().replace(/^\||\|$/g, '').split('|').map((x) => x.trim());
      if (c.length >= 5 && !/^-+$/.test(c[0].replace(/:/g, '')) && c[0].toLowerCase() !== 'id') rows.push({ id: c[0], word: c[1], machine: c[2], status: (c[3].toLowerCase().match(/^[a-z]+/) || [''])[0], statusText: c[3], sha: c[4] });
      return;
    }
    const m = LIST_ROW.exec(l);
    if (m) rows.push({ id: m[1], word: m[4].replace(/^[:\s]+/, ''), machine: m[2], status: m[3].toLowerCase(), statusText: m[3], sha: (/\b(?=[a-f]*\d)[0-9a-f]{7,40}\b/.exec(m[4].split(/\bWas:/)[0]) || [''])[0], list: true });
    else if (table && LIST_ITEM.test(l)) unread.push({ line: i + 1, text: l });
  });
  return { rows, unread };
}
const parseOwed = (text) => readOwed(text).rows;
/** Which of `shas` are ancestors of origin/main: the Set of those that are. Two git processes however many shas there are. One process a
 *  sha took 72 ms each on L, and the done rows only grow: at 18 of them --fast ran past the start hook's 3.5 s (L378). The first process
 *  resolves each sha to the commit it names; one that names no commit here answers "<what was asked> missing" on its own line and the rest
 *  still read. The second lists the commits those reach that origin/main does not: a sha is on origin/main exactly when it is not listed. */
function onOriginMain(repo, shas) {
  const want = [...new Set(shas)];
  if (!want.length) return new Set();
  const named = (git(repo, ['cat-file', '--batch-check=%(objectname)'], want.map((s) => `${s}^{commit}`).join('\n') + '\n') || '').split(/\r?\n/);
  const full = new Map();   // the sha as the table writes it -> the commit id it names
  want.forEach((s, i) => { if (/^[0-9a-f]{40,64}$/.test(named[i] || '')) full.set(s, named[i]); });
  if (!full.size) return new Set();
  const off = git(repo, ['rev-list', '--stdin', `^${ORIGIN}`], [...new Set(full.values())].join('\n') + '\n');
  if (off === null) return new Set();   // git could not answer (no origin/main here): no sha is known to be on it, as when each was asked alone
  const notOn = new Set(off.split(/\r?\n/).filter(Boolean));
  return new Set([...full].filter(([, id]) => !notOn.has(id)).map(([s]) => s));
}
function checkOwed(repo) {
  const out = [];
  let text = git(repo, ['show', `${ORIGIN}:${OWED_PATH}`]);
  const local = (() => { try { return fs.readFileSync(path.join(repo, OWED_PATH), 'utf8'); } catch (_) { return null; } })();
  if (text === null) {
    out.push(L('OWED', 'owed', `${OWED_PATH} is not on origin/main${local !== null ? ' (read from the working tree instead)' : ''}`));
    text = local;
  } else if (local !== null && local.replace(/\r\n/g, '\n') !== text.replace(/\r\n/g, '\n')) out.push(L('OWED', 'owed', `${OWED_PATH} has local changes not on origin/main`));
  if (text === null) return out;
  const { rows, unread } = readOwed(text), noSha = [];
  for (const u of unread) out.push(L('OWED', 'owed', `${OWED_PATH} line ${u.line} is a list item this check cannot read as a row (- **id** (machine) status: text): ${short(u.text, 90)}`));
  const shaOf = (r) => (/^[0-9a-f]{7,40}$/i.exec(r.sha) || [])[0];
  const onMain = onOriginMain(repo, rows.filter((r) => r.status === 'done').map(shaOf).filter(Boolean));
  let done = 0, parked = 0;
  for (const r of rows) {
    // D737: a branch row OWED.md rules held is parked (check 2 reads the same ruling as OK). One count line for all of them, not one row
    // each: 16 such rows were half the librarian's wake list. A row with any other status that is not done or declined stays a row.
    if (r.status === 'held' && /^branch[:\s]+(\S+)$/i.test(r.id)) { parked++; continue; }
    if (r.status === 'done') {
      const sha = shaOf(r);
      const ok = sha && onMain.has(sha);
      if (r.list && !sha) noSha.push(short(r.id, 60)); else if (ok) done++; else out.push(L('STALE', 'owed', `${r.id} (${r.machine}) is marked done at ${r.sha || 'no sha'}, which is not on origin/main`));
    } else if (r.status === 'declined') out.push(L('OK', 'owed', `${r.id} (${r.machine}) declined: ${short(r.statusText, 90)}; his to overrule`));
    else out.push(L('OWED', 'owed', `${r.id} (${r.machine}) ${short(r.statusText, 60)} · ${short(r.word, 90)}`));
  }
  if (noSha.length) out.push(L('STALE', 'owed', `${noSha.length} list row(s) in ${OWED_PATH} marked done with no sha, so not checked against origin/main (put the sha of the commit that records it in the row): ${noSha.join(' · ')}`));
  if (parked) out.push({ ...L('OK', 'owed', `${parked} branch row(s) ruled held (parked) in ${OWED_PATH}, folded; list them: git show origin/main:${OWED_PATH} | grep -E '^\\| *branch[: ][^|]*\\|[^|]*\\|[^|]*\\| *held'`), folded: parked });
  out.push(L('OK', 'owed', `${done} done row(s), each sha on origin/main; ${rows.length} row(s) in ${OWED_PATH}`));
  return out;
}

// ---- 8. worktrees -----------------------------------------------------------------------------------------------------------------
// His 12-09 07:41: "noticed scratch folders get left behind lots". Work kept only in a worktree (a probe never committed, commits never
// pushed) is owed to the push like an unlanded branch, and git worktree list is where it shows. Read only: this check removes nothing.
const WORKTREE_CAP = 8;   // owing worktrees shown one a line, newest folder first; the rest fold into one OWED count line (the wake's hook cap)

/** The repositories that hold the worktrees directly under `dir` (the scratch folder), from each one's `.git` file
 *  (`gitdir: <repo>/.git/worktrees/<name>`). A folder with no such file, or a clone with a .git folder, is not a worktree. */
function reposOfScratch(dir) {
  let es; try { es = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return []; }
  const repos = new Map();
  for (const e of es) {
    if (!e.isDirectory()) continue;
    let t; try { t = fs.readFileSync(path.join(dir, e.name, '.git'), 'utf8'); } catch (_) { continue; }
    const m = /^gitdir:\s*(.+?)\s*$/m.exec(t);
    if (!m) continue;
    const gitdir = path.resolve(dir, e.name, m[1]);
    if (path.basename(path.dirname(gitdir)).toLowerCase() !== 'worktrees') continue;
    const common = path.dirname(path.dirname(gitdir));
    const repo = path.basename(common).toLowerCase() === '.git' ? path.dirname(common) : common;   // a bare repo is its own common dir
    if (!repos.has(repo.toLowerCase())) repos.set(repo.toLowerCase(), repo);
  }
  return [...repos.values()];
}

/** Every worktree of each repo but its main checkout (check 1 reads that one): changed tracked files, or a HEAD with commits on no origin
 *  ref, read OWED. Untracked files are not counted (build output and logs live there). One rev-list per repo answers every HEAD. */
function checkWorktrees(repos, { cap = WORKTREE_CAP } = {}) {
  const out = [], owing = [], seen = new Set();
  let read = 0;
  for (const repo of repos) {
    const key = path.resolve(repo).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const remotes = git(repo, ['remote']);
    if (remotes === null) { out.push(L('OWED', 'worktrees', `${repo}: not read (git remote failed)`)); continue; }
    if (!remotes.split(/\r?\n/).includes('origin')) { out.push(L('OWED', 'worktrees', `${repo}: no origin remote, so its worktrees were not read against one`)); continue; }
    let wts; try { wts = listWorktrees(repo); } catch (e) { out.push(L('OWED', 'worktrees', `${repo}: not read: ${short(String(e.message), 80)}`)); continue; }
    const rest = wts.slice(1).filter((w) => w.head && !w.prunable && fs.existsSync(w.path));
    const offOut = rest.length ? git(repo, ['rev-list', '--stdin', '--not', '--remotes=origin'], rest.map((w) => w.head).join('\n') + '\n') : '';
    if (offOut === null) { out.push(L('OWED', 'worktrees', `${repo}: not read (git rev-list against origin failed)`)); continue; }
    const off = new Set(offOut.split(/\r?\n/).filter(Boolean));   // a HEAD is listed exactly when it has a commit no origin ref reaches
    for (const w of rest) {
      read++;
      const st = git(w.path, ['status', '--porcelain', '--untracked-files=no']);
      const changed = st === null ? null : st.split(/\r?\n/).filter(Boolean).length;
      const ahead = off.has(w.head);
      if (changed === 0 && !ahead) continue;
      const why = [changed === null ? 'git status failed' : changed ? `${changed} tracked file(s) changed` : null,
        ahead ? `HEAD ${w.head.slice(0, 9)} is not on origin` : null].filter(Boolean).join('; ');
      let at = 0; try { at = fs.statSync(w.path).mtimeMs; } catch (_) { /* gone between the list and now: still owed as read */ }
      owing.push({ at, text: `${w.path} (${w.branch || 'detached'}): ${why}` });
    }
  }
  owing.sort((a, b) => b.at - a.at);
  for (const o of owing.slice(0, cap)) out.push(L('OWED', 'worktrees', o.text));
  if (owing.length > cap) {
    const more = owing.slice(cap);
    out.push({ ...L('OWED', 'worktrees', `${more.length} more worktree(s) with changed tracked files or commits not on origin, folded; each is in --json (this line's items)`), folded: more.length, items: more.map((o) => o.text) });
  }
  out.push(L('OK', 'worktrees', `${read} worktree(s) read in ${seen.size} repo(s): tracked files, and HEAD against origin`));
  return out;
}
function worktreeRepos(repo) {
  let scratch = null; try { scratch = scratchRoot(); } catch (_) { /* no scratch root: the checked repo alone */ }
  return [repo, ...(scratch ? reposOfScratch(scratch) : [])];
}

// ---- 7. lap ----------------------------------------------------------------------------------------------------------------------
// The laps on the machine this check names (one lap open at a time per machine, ruled 05:0x on 12-06): the open lap, each `parallel` lap
// beside it, and STALE when two rows read open at once on this machine. Then the newest scan file (checkScan).
function checkLap(repo, machine) {
  const reader = require('./lap-open.js');
  const laps = reader.openLaps(repo, machine);
  const parallel = reader.openSet(repo, machine).filter((l) => l.status === 'parallel');
  const faults = reader.ledgerFaults(repo, machine);
  const scanLines = checkScan(repo, machine);
  if (!laps.length && !parallel.length && !faults.length) return [L('OK', 'lap', `no lap open on ${machine || 'any machine'} (exo_memory/loop/LAP.md)`), ...scanLines];
  const out = [];
  // F10: a status the ledger does not define opens nothing, so without this line a typo would make its lap vanish from here unseen
  for (const f of faults) out.push(L('STALE', 'lap', `${f.id}'s status "${f.word}" is not open, parallel, landed or dropped; it opens nothing and the gates refuse while it stands: fix its row in exo_memory/loop/LAP.md`));
  const newest = laps[laps.length - 1];
  if (newest) out.push(L('OWED', 'lap', `${newest.id} ${newest.chunk} open since ${newest.opened}`));
  for (const p of parallel) out.push(L('OWED', 'lap', `${p.id} ${p.chunk} parallel since ${p.opened}`));
  if (laps.length > 1) out.push(L('STALE', 'lap', `${laps.length} laps open at once on ${machine || 'any machine'} (${laps.map((l) => l.id).join(', ')}); the gates read the newer, ${newest.id}; land or drop the rest in exo_memory/loop/LAP.md`));
  return [...out, ...scanLines];
}

// The pass loop's next-pass pointer (D735, gap 4 of loop/map_pass_loop_2026-12-18-D.md): the newest exo_memory/loop/scan_<lap>_<date>.md,
// newest by the date in its name, then the lap's number. Read from the local HEAD AND origin/main, since a scan is committed before the lap's
// `filed` row and may not be pushed yet. Line 3 must be `VERDICT: MATCH` or `VERDICT: TIGHTEN` (brief/LIBRARIAN.md, "The scan file"); on
// TIGHTEN the line carries the heading naming the tighter vector. TIGHTEN with no lap open SINCE it is OWED: a fresh chair opens the next pass
// from it. With a lap open since, or on MATCH, the line is OK. A malformed line 3, or a TIGHTEN with no tighter-vector heading, is STALE. No
// scan of a lap on this machine, no line.
// D737: "open since" is consonance/hooks/sessionstart-body.js nextPass's rule (D736), so check 7 and the chair's wake give one answer: only
// this machine's scans (a scan whose lap the ledger does not hold counts, as there), and only an open row at or below the scanned lap's row in
// LAP.md. A lap parked open above it does not count. A TIGHTEN whose lap the ledger does not hold is STALE: "open since" cannot be read. Before
// D737 any open lap made the scan OK, so D733, parked open above D735, hid an owed pass from check 7 while the chair's wake said OWED.
const SCAN = /^exo_memory\/loop\/scan_([^_/]+)_(\d{4}-\d{2}-\d{2})\.md$/;
const VERDICT = /^VERDICT: (MATCH|TIGHTEN)$/;
function scansAt(repo, ref) {
  const m = new Map();
  for (const row of (git(repo, ['ls-tree', ref, 'exo_memory/loop/']) || '').split(/\r?\n/)) {
    const t = /^\d+ blob ([0-9a-f]+)\t(.+)$/.exec(row);
    if (t && SCAN.test(t[2])) m.set(t[2], t[1]);
  }
  return m;
}
function checkScan(repo, machine) {
  const reader = require('./lap-open.js');
  let rows = [];
  try { rows = reader.parseLaps(fs.readFileSync(path.join(repo, reader.LAP_PATH), 'utf8')); } catch (_) { /* no ledger: no scan's lap is held, as nextPass reads it */ }
  const at = (id) => rows.findIndex((r) => r.id.toLowerCase() === String(id).toLowerCase());
  const want = String(machine || '').trim().toLowerCase();
  const mine = (r) => !want || !r.machine || r.machine.toLowerCase() === want;   // lap-open.js onMachine, text for text
  const local = scansAt(repo, 'HEAD'), origin = scansAt(repo, ORIGIN);
  const key = (p) => { const [, lap, date] = SCAN.exec(p); return [date, Number((/\d+/.exec(lap) || [])[0] || 0), p]; };
  const newer = (a, b) => { const x = key(a), y = key(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i] ? a : b; return a; };
  const all = [...new Set([...local.keys(), ...origin.keys()])].filter((p) => { const i = at(SCAN.exec(p)[1]); return i < 0 || mine(rows[i]); });
  if (!all.length) return [];
  const p = all.reduce(newer);
  const ref = local.has(p) ? 'HEAD' : ORIGIN, refName = local.has(p) ? 'HEAD' : 'origin/main';
  const where = !origin.has(p) ? ' (local HEAD, not on origin/main)' : !local.has(p) ? ' (origin/main, not on local HEAD)'
    : local.get(p) !== origin.get(p) ? ' (local HEAD; differs from origin/main)' : '';
  const text = git(repo, ['show', `${ref}:${p}`]);
  if (text === null || text === undefined) return [L('STALE', 'lap', `${p}${where}: not readable at ${refName}`)];
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const third = lines[2] === undefined ? '' : lines[2];
  const v = VERDICT.exec(third.trim());
  if (!v) return [L('STALE', 'lap', `${p}${where}: line 3 is not "VERDICT: MATCH" or "VERDICT: TIGHTEN"; it reads ${JSON.stringify(third)}: fix the scan file`)];
  const read = `read it with git show ${refName}:${p}`;
  if (v[1] === 'MATCH') return [L('OK', 'lap', `${p}: VERDICT: MATCH${where}; the all-clear is his`)];
  const vector = lines.find((l) => /^#{1,6}\s+.*\btighter vector\b/i.test(l));
  if (!vector) return [L('STALE', 'lap', `${p}${where}: VERDICT: TIGHTEN with no heading naming the tighter vector: fix the scan file`)];
  const head = vector.replace(/^#+\s+/, '').trim();
  const lap = SCAN.exec(p)[1], si = at(lap);
  if (si < 0) return [L('STALE', 'lap', `${p}${where}: VERDICT: TIGHTEN, and its lap ${lap} is not in ${reader.LAP_PATH}, so "open since" cannot be read: fix the ledger row or the scan's name`)];
  const since = reader.openLaps(repo, machine).filter((r) => at(r.id) >= si);
  if (since.length) return [L('OK', 'lap', `${p}: VERDICT: TIGHTEN · "${short(head, 90)}"${where}; a lap is open since ${lap}: ${since.map((r) => r.id).join(', ')}`)];
  return [L('OWED', 'lap', `next pass owed: ${p}: VERDICT: TIGHTEN · "${short(head, 90)}"${where}; no lap on ${machine || 'this machine'} is open since ${lap}; open the next pass from it (${read})`)];
}

// ---- 6. releases ------------------------------------------------------------------------------------------------------------------
/** The releases a handoff's text names: [{ tag, repo, assets[], count }]. */
function releasesNamed(text, defaultOwner) {
  const out = [];
  const re = /`([A-Za-z0-9][\w.-]*-\d{4}-\d{2}-\d{2})`\s+on\s+(?:([\w.-]+)\/)?([\w.-]+)/g;
  let m;
  while ((m = re.exec(text))) {
    if (out.some((r) => r.tag === m[1])) continue;
    const near = text.slice(m.index, m.index + 600);
    const count = (/\((\d+) assets?\b/.exec(near) || [])[1];
    const assets = [...new Set([...text.matchAll(/`([\w.-]+\.(?:tar\.xz|tar\.gz|tgz|zip|7z))`/g)].map((a) => a[1])
      .filter((a) => m[1].startsWith(a.replace(/\.(?:tar\.xz|tar\.gz|tgz|zip|7z)$/, '')) || near.includes(a)))];
    out.push({ tag: m[1], repo: `${m[2] || defaultOwner}/${m[3]}`, assets, count: count ? Number(count) : null });
  }
  return out;
}
function checkReleases(repo, machine) {
  if (git(repo, ['rev-parse', '--verify', '--quiet', ORIGIN]) === null) return [L('OWED', 'releases', 'not read: origin/main is not readable here')];
  const all = handoffsOnOrigin(repo);
  const mine = String(machine).toLowerCase();
  const picks = [all.find((h) => h.machine.toLowerCase() !== mine), all.find((h) => h.machine.toLowerCase() === mine)].filter(Boolean);
  const owner = (/github\.com[/:]([^/]+)\//.exec(git(repo, ['remote', 'get-url', 'origin']) || '') || [])[1] || 'solariz3d';
  const out = [];
  for (const h of picks) {
    const text = git(repo, ['show', `${ORIGIN}:${h.path}`]);
    if (text === null) { out.push(L('OWED', 'releases', `${h.path}: not read, so the releases it names were not checked`)); continue; }
    for (const rel of releasesNamed(text, owner)) {
      const r = spawnSync('gh', ['release', 'view', rel.tag, '-R', rel.repo, '--json', 'assets', '-q', '.assets[].name'], { encoding: 'utf8', windowsHide: true, timeout: 30000 });
      if (r.error) { out.push(L('OWED', 'releases', `${rel.tag}: not read (gh ${r.error.code || r.error.message})`)); continue; }
      if (r.status !== 0) { out.push(L('OWED', 'releases', `${rel.tag} on ${rel.repo}, named in ${h.path}: not found (${short((r.stderr || '').trim(), 60)})`)); continue; }
      const have = new Set((r.stdout || '').split('\n').map((s) => s.trim()).filter(Boolean));
      const missing = rel.assets.filter((a) => !have.has(a));
      if (missing.length) out.push(L('OWED', 'releases', `${rel.tag}: ${missing.join(', ')} named in ${h.path} and not on the release`));
      else if (rel.count !== null && have.size < rel.count) out.push(L('OWED', 'releases', `${rel.tag}: ${have.size} asset(s), ${h.path} says ${rel.count}`));
      else out.push(L('OK', 'releases', `${rel.tag}: ${have.size} asset(s) present${rel.assets.length ? `, including ${rel.assets.join(', ')}` : ''} (named in ${h.path})`));
    }
  }
  if (!out.length) out.push(L('OK', 'releases', 'the newest handoffs name no release'));
  return out;
}

// ---- 3b. board (L307) -------------------------------------------------------------------------------------------------------------
// The app's `NATIVE NOT SENT` rows on <data>/board.jsonl newer than the running exe's build time (its mtime, as check 3): the native door failing
// since this exe started. The slash-command kind is the door working (a /command is pasted, never posted) and is not counted. Read from the
// file's tail a chunk at a time, split only at newlines, until a chunk holds a row older than the build by BOARD_SLACK, so --fast stays fast on
// a board of tens of MB. Why: 13 such rows went unseen on 2026-12-06, two before a restart (exo_memory/handback/p-l307-live-C_2026-12-06.md §2).
const NATIVE = 'NATIVE NOT SENT -> ';
const BY_DESIGN = /^a slash command\b/;
const BOARD_SLACK = 30 * 60e3;   // rows are appended near time order, not exactly in it
function boardSince(file, since, chunk = 1 << 20) {
  const fd = fs.openSync(file, 'r');
  try {
    let end = fs.fstatSync(fd).size, tail = Buffer.alloc(0);
    const out = [];
    while (end > 0) {
      const start = Math.max(0, end - chunk), piece = Buffer.alloc(end - start);
      fs.readSync(fd, piece, 0, piece.length, start);
      end = start;
      const buf = Buffer.concat([piece, tail]);
      const cut = start > 0 ? buf.indexOf(10) : -1;   // before the first newline is a line that starts in an earlier chunk
      if (start > 0 && cut < 0) { tail = buf; continue; }
      tail = cut >= 0 ? buf.subarray(0, cut) : Buffer.alloc(0);
      let oldest = Infinity;
      for (const l of (cut >= 0 ? buf.subarray(cut + 1) : buf).toString('utf8').split('\n')) {
        if (!l.trim()) continue;
        let r; try { r = JSON.parse(l); } catch (_) { continue; }
        const ts = typeof r.ts === 'number' ? r.ts : Date.parse(r.ts);
        if (!Number.isFinite(ts)) continue;
        oldest = Math.min(oldest, ts);
        if (ts > since) out.push({ ts, text: String(r.text || '') });
      }
      if (oldest < since - BOARD_SLACK) break;
    }
    return out;
  } finally { fs.closeSync(fd); }
}
function checkBoard(exe, file, chunk) {
  if (!exe || !exe.path) return [L('OK', 'board', 'no consonance process running here: no native door to read')];
  let built; try { built = fs.statSync(exe.path).mtimeMs; } catch (_) { return [L('OWED', 'board', `the exe ${exe.path} is not readable`)]; }
  if (!fs.existsSync(file)) return [L('OK', 'board', `no board at ${file}`)];
  const fails = boardSince(file, built, chunk).filter((r) => r.text.startsWith(NATIVE))
    .map((r) => ({ ts: r.ts, kind: r.text.slice(NATIVE.length).replace(/^[^:]*:\s*/, '').split(/[:;]/)[0].trim() }))
    .filter((r) => !BY_DESIGN.test(r.kind));
  if (!fails.length) return [L('OK', 'board', `no NATIVE NOT SENT failure since the exe was built (${iso(built)})`)];
  const kinds = new Map(); for (const f of fails) kinds.set(f.kind, (kinds.get(f.kind) || 0) + 1);
  return [L('OWED', 'board', `${fails.length} NATIVE NOT SENT row(s) since the exe was built (${iso(built)}): ${[...kinds].map(([k, n]) => `${k} ×${n}`).join('; ')}, newest ${iso(Math.max(...fails.map((f) => f.ts)))}`)];
}

// ---- 9. output --------------------------------------------------------------------------------------------------------------------
// Finished output goes to the archive drive by itself (janitor.js --outputs, D938). A night once reported success with 115 folders to move and none
// moved, and nobody saw it for a day. So: a last run that failed, no run that worked for 12 hours, or a full scratch drive is OWED.
function checkOutput(dir, { archive = configValue('archive_dir'), now = Date.now() } = {}) {
  if (!archive) return [L('OK', 'output', 'no archive drive on this machine')];
  const runs = require('./janitor.js').outputRuns(dir), last = runs[runs.length - 1], worked = runs.filter((r) => !r.stood_aside && !r.failed).pop();
  if (!last) return [L('OWED', 'output', 'finished output has never been moved by the job (janitor-task.ps1 registers it)')];
  const out = [], hours = (r) => Math.round((now - Date.parse(r.at)) / 36e5);
  const judged = runs.filter((r) => !r.stood_aside).pop();
  if (judged && judged.failed) out.push(L('OWED', 'output', `the run of ${judged.at} moved nothing: ${judged.failed}${judged.not_moved ? '; first: ' + judged.not_moved[0].path + ': ' + short(judged.not_moved[0].why, 120) : ''}`));
  if (!worked || hours(worked) >= 12) out.push(L('OWED', 'output', `no run has worked ${worked ? 'for ' + hours(worked) + ' hours' : 'yet'}${last.stood_aside ? '; the last stood aside: ' + last.stood_aside : ''}`));
  if (last.free_gb < 60) out.push(L('OWED', 'output', `the scratch drive had ${last.free_gb} GB free at ${last.at}`));
  return out.length ? out : [L('OK', 'output', `last run ${last.at}: ${worked.moved} of ${worked.to_move} moved, ${last.free_gb} GB free`)];
}

// ---- the run ----------------------------------------------------------------------------------------------------------------------
function cachePath() { return path.join(dataDir(), 'handoff-check.json'); }
function run({ repo = REPO_DEFAULT, fast = false, exe } = {}) {
  const machine = machineTag();
  const owedRows = parseOwed(git(repo, ['show', `${ORIGIN}:${OWED_PATH}`]) || (() => { try { return fs.readFileSync(path.join(repo, OWED_PATH), 'utf8'); } catch (_) { return ''; } })());
  const guard = (check, f) => { try { return f(); } catch (e) { return [L('OWED', check, `not read: ${short(String(e && e.message || e), 80)}`)]; } };
  const running = exe === undefined ? runningExe() : exe;
  let lines = [
    ...guard('main', () => checkMain(repo, machine)),
    ...guard('branches', () => checkBranches(repo, owedRows)),
    ...guard('app', () => checkApp(repo, running)),
    ...guard('board', () => checkBoard(running, path.join(dataDir(), 'board.jsonl'))),
    ...guard('output', () => checkOutput(dataDir())),
  ];
  if (fast) {
    let cached = null; try { cached = JSON.parse(fs.readFileSync(cachePath(), 'utf8')); } catch (_) { /* no full run yet */ }
    for (const check of ['hooks', 'releases', 'worktrees']) {
      const got = cached && Array.isArray(cached.lines) ? cached.lines.filter((l) => l.check === check) : [];
      if (got.length) lines.push(...got.map((l) => L(l.state, check, `${l.text} (as of the full run at ${cached.at})`)));
      else lines.push(L('OWED', check, 'not read in --fast and no full run cached: run node consonance/tools/handoff-check.js'));
    }
  } else {
    lines.push(...guard('hooks', () => checkHooks(repo)), ...guard('releases', () => checkReleases(repo, machine)),
      ...guard('worktrees', () => checkWorktrees(worktreeRepos(repo))));
  }
  lines.push(...guard('owed', () => checkOwed(repo)), ...guard('lap', () => checkLap(repo, machine)));
  const order = ['main', 'branches', 'worktrees', 'app', 'board', 'output', 'hooks', 'owed', 'lap', 'releases'];
  lines = lines.sort((a, b) => order.indexOf(a.check) - order.indexOf(b.check));
  const synced = originSynced(repo);
  const head = `[handoff-check] machine ${machine} · ${iso(Date.now())} · origin/main ${(git(repo, ['rev-parse', '--short=9', ORIGIN]) || '?').trim()}, last fetched ${synced ? iso(synced) : 'not readable'}${fast ? ' · --fast' : ''}`;
  const count = (s) => lines.filter((l) => l.state === s).length;
  const result = { at: iso(Date.now()), machine, fast, head, lines, owed: count('OWED'), stale: count('STALE'), ok: count('OK') };
  if (!fast) { try { fs.mkdirSync(dataDir(), { recursive: true }); fs.writeFileSync(cachePath(), JSON.stringify(result, null, 1)); } catch (_) { /* a cache is a convenience */ } }
  return result;
}
function render(result, { onlyNotOk = false } = {}) {
  const shown = onlyNotOk ? result.lines.filter((l) => l.state !== 'OK' || l.folded) : result.lines;   // a fold's count line shows in --not-ok: nothing folds unseen
  return [result.head, ...shown.map((l) => `${l.state.padEnd(5)} ${l.check.padEnd(8)} ${l.text}`),
    `handoff-check: ${result.owed} OWED · ${result.stale} STALE · ${result.ok} OK${onlyNotOk && result.ok ? ' (OK lines not shown)' : ''}`].join('\n');
}

function main(argv) {
  const at = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
  const exeArg = at('--exe');
  const result = run({ repo: at('--repo') ? path.resolve(at('--repo')) : REPO_DEFAULT, fast: argv.includes('--fast'), exe: exeArg ? { path: exeArg } : undefined });
  process.stdout.write((argv.includes('--json') ? JSON.stringify(result, null, 1) : render(result, { onlyNotOk: argv.includes('--not-ok') })) + '\n');
}

module.exports = { checkMain, checkBranches, checkWorktrees, reposOfScratch, checkApp, checkBoard, checkOutput, checkHooks, checkOwed, checkLap, checkReleases, parseInstallCheck, parseOwed, releasesNamed, run, render, machineTag };

if (require.main === module) main(process.argv.slice(2));
