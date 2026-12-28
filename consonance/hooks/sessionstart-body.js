#!/usr/bin/env node
/* sessionstart-body.js — Lap W, W3: ONE line of facts at every start, resume included (exo_memory/loop/wake_level2_2026-11-13/00_lap_w_spec.md:315-384,
 * body_line.md sections 3-7).
 *
 * WHY. At the librarian's 14:42:47Z wake on 2026-11-13 the seat woke on a shelf built 5 s earlier from a copy of origin 33.2 h old, while L had pushed
 * 307 commits; local refs said "0 behind". Nothing in front of the seat said which model, which effort, how much context, or how old its picture of
 * origin was. This line says it, each field with its source when it is not first-hand, and fails each field on its own to "not readable".
 *
 *   [body] machine <tag> · model <id>[ (last reply)] · effort <level> (<env|last reply|saved>)|not readable · context <N>k <to resend|at last reply
 *   HH:MM|before compaction> · HEAD <sha> · origin/main last moved <age> ago, <b> behind by that copy · shelf built at <sha>[, <n> commits behind HEAD]
 *   · source <source>
 *   [map] exo_memory/map/<letter>.md, your last line (line <n>):   (D730: a seat only, by sessionstart-pinned.js's seatOf and letterOf)
 *   <that line, at most 1,000 characters>
 *   [benches] the workshop: every bench on it by group, and the command that finds one   (a seat only, read from consonance/benches/ at each start)
 *   [disk] <drive> <n> GB free, under 100. Largest of ours, counted <age> ago: ...   (only while it is so; D986)
 *
 * For the LIBRARIAN's cwd only, a second line: its newest dated note, the Third Place's newest file and the other machine's newest handoffs, each
 * picked by the DATE IN ITS NAME (a pull stamps every file with one mtime), read at HEAD <sha>. required()'s `need` is what W4's wake gate holds the
 * seat to (on D the note alone; the handoffs printed here are a pointer there);
 * wake-gate.js carries the same function and a test feeds both one repo.
 * L305: then the not-OK lines of `consonance/tools/handoff-check.js --fast --not-ok` (git only, no network; its hooks and releases lines are
 * the last full run's, dated), so what this machine owes the other is in front of the librarian at every wake. Bounded at 3.5 s.
 *
 * SOURCES, in order. machine: CONSONANCE_MACHINE, ~/.consonance.json machine_tag, the hostname (state-sync.js's machineTag, pinned by a test). model:
 * the input's `model`, else the last non-synthetic assistant row of the transcript. effort: CLAUDE_CODE_EFFORT_LEVEL, CLAUDE_EFFORT, the last reply's
 * `effort`, ~/.claude/settings.json modelSettings[<model>].effortLevel "(saved)". context: the input's `context_tokens`, else the last reply's input +
 * cache read + cache write. origin: the origin/main REFLOG ENTRY's time (never the commit's), which is when that copy last MOVED: a fetch that finds nothing new writes no entry; and
 * `git rev-list --count HEAD..origin/main` (true only of that copy, so it says so). shelf: W1's stamp `Built <date> <time> on <m> from HEAD <sha>`, else
 * the shelf's mtime through HEAD@{<mtime>}.
 *
 * NEVER: dollars (estimated_cache_write_usd is in the input and is not printed); a network call (ls-remote would be one per seat per start; W5's pull
 * before the shelf is the fix for origin's age). Fresh panes, overseer runs and the Third Place get no line and a `skipped` ledger row; a dreaming
 * instance gets nothing at all (the dream gate). Clock seam BODY_NOW. The start is never blocked: every field is caught, and a watchdog exits at 6 s.
 */
'use strict';

if (process.env.CONSONANCE_DREAM) process.exit(0);   // THE DREAM GATE (dream-gate.test.js): the gap-dream gets no hooks

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const here = require('./here.js');
const DATA = here.dataDir();
const LEDGER = path.join(DATA, 'sessionstart-body.jsonl');
const WATCHDOG_MS = 6000;
const HANDOFF_CHECK_MS = 3500;   // L305: the librarian's handoff check (--fast reads git only; 1.3 s on L) must finish inside the watchdog

const machineTag = () => here.machine();

const now = () => { const e = process.env.BODY_NOW; const t = e ? new Date(e) : new Date(); return Number.isNaN(t.getTime()) ? new Date() : t; };
const tpNorm = (cwd) => { let c = String(cwd || ''); if (c && path.isAbsolute(c)) c = path.resolve(c); return c.replace(/(?:[\\/]+\.)+[\\/]*$/, '').replace(/[\\/]+$/, ''); };
const isThirdPlaceCwd = (cwd) => /[\\/]third-place[\\/]?$/i.test(tpNorm(cwd));
// the same seat test as precompact-preserve.js (W2): a folder that merely ends in "librarian" inside exo_memory is a session opened in the notes
const isLibrarianCwd = (cwd) => { const c = tpNorm(cwd); return /[\\/]librarian$/i.test(c) && !/[\\/]exo_memory[\\/]librarian$/i.test(c); };
// lib/fresh-guard.js's rule (the pane's OWN folder is fresh-*, directly under the instances folder), with the instances folder by the app's rule
const isFreshCwd = (cwd) => { if (!cwd) return false; try { const p = path.resolve(String(cwd)); return path.basename(p).startsWith('fresh-') && path.dirname(p).toLowerCase() === path.resolve(here.instancesDir()).toLowerCase(); } catch (_) { return false; } };

const git = (dir, args) => { const r = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8', timeout: 3000, windowsHide: true }); return r.status === 0 ? r.stdout.trim() : null; };
/** The room's repo: ~/.consonance.json room_path (…/exo_memory/BOOT.md), two levels up; null when there is none. */
const roomRepo = () => here.room();

/** The last non-synthetic assistant row of the transcript: { model, effort, ctx, at } or null. Reads a tail, 4 MB doubling to 64 MB. */
function lastReply(file) {
  if (!file) return null;
  let fd;
  try {
    fd = fs.openSync(file, 'r');
    const size = fs.fstatSync(fd).size;
    for (let want = 4 << 20; ; want *= 2) {
      const n = Math.min(size, want), buf = Buffer.alloc(n);
      fs.readSync(fd, buf, 0, n, size - n);
      const lines = buf.toString('utf8').split('\n');
      if (n < size) lines.shift();   // a partial first line
      for (let i = lines.length - 1; i >= 0; i--) {
        if (!lines[i].includes('"assistant"')) continue;
        let row; try { row = JSON.parse(lines[i]); } catch (_) { continue; }
        const m = row && row.message;
        if (row.type !== 'assistant' || !m || !m.model || m.model === '<synthetic>') continue;
        const u = m.usage || {};
        const ctx = ['input_tokens', 'cache_read_input_tokens', 'cache_creation_input_tokens'].reduce((s, k) => s + (Number(u[k]) || 0), 0);
        return { model: m.model, effort: typeof row.effort === 'string' ? row.effort : null, ctx: ctx || null, at: row.timestamp ? new Date(row.timestamp) : null };
      }
      if (n >= size || want >= 64 << 20) return null;
    }
  } catch (_) { return null; } finally { if (fd !== undefined) try { fs.closeSync(fd); } catch (_) {} }
}

const hhmm = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const age = (ms) => (ms < 3600e3 ? `${Math.max(0, Math.round(ms / 60e3))} min` : `${(ms / 3600e3).toFixed(1)} h`);

/** The time of origin/main's newest reflog entry (a push, or a fetch that brought something), from the reflog file itself: never the commit's time. */
function originSynced(repo) {
  const common = git(repo, ['rev-parse', '--git-common-dir']);
  if (!common) return null;
  const log = path.resolve(repo, common, 'logs', 'refs', 'remotes', 'origin', 'main');
  const last = fs.readFileSync(log, 'utf8').trim().split('\n').pop();
  const m = /> (\d+) [+-]\d{4}\t/.exec(last);
  return m ? new Date(Number(m[1]) * 1000) : null;
}

// W3/W4 required: begin
/** What the librarian is held to at a wake (W4) and pointed at (W3), by the date in each name, none more than a day ahead of `today`. A note is
 * YYYY-MM-DD.md or YYYY-MM-DD.<machine word>.md; the newest date wins, and on a tie this machine's own (L writes .laptop.md; D's plain name, and its
 * older .desktop.md, are D's), then a plain name, then by name. The same text is
 * in wake-gate.js and sessionstart-body.js; wake-gate.test.js compares the two and feeds both one repo. `need` is what the gate holds the seat
 * to: on D, D's files only (the note; the other machine's handoffs stay a pointer, never a requirement there); elsewhere the note and handoffs. */
function required(repo, machine, today) {
  const dated = (dir, re) => { try { return fs.readdirSync(path.join(repo, dir)).map((n) => ({ n, m: re.exec(n) })).filter((x) => x.m); } catch (_) { return []; } };
  const limit = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() + 1)).toISOString().slice(0, 10);
  const own = machine === 'L' ? ['laptop'] : machine === 'D' ? ['', 'desktop'] : [];
  const rank = (x) => { const w = x.m[2] || '', i = own.indexOf(w); return i >= 0 ? i : own.length + (w ? 1 : 0); };
  const notes = dated('exo_memory/librarian', /^(\d{4}-\d{2}-\d{2})(?:\.([a-z]+))?\.md$/).filter((x) => x.m[1] <= limit)
    .sort((a, b) => (a.m[1] !== b.m[1] ? (a.m[1] < b.m[1] ? 1 : -1) : rank(a) - rank(b) || (a.n < b.n ? -1 : 1)));
  const other = machine === 'D' ? 'L' : machine === 'L' ? 'D' : null;
  const offs = other ? dated('exo_memory/loop', /^handoff_.+_(\d{4}-\d{2}-\d{2})-([A-Z])\.md$/).filter((x) => x.m[2] === other && x.m[1] <= limit) : [];
  const newest = offs.reduce((d, x) => (x.m[1] > d ? x.m[1] : d), '');
  const skips = [];
  if (!notes.length) skips.push('no-note');
  if (!other) skips.push('no-machine'); else if (!newest) skips.push('no-handoff');
  const note = notes.length ? `exo_memory/librarian/${notes[0].n}` : null;
  const handoffs = offs.filter((x) => x.m[1] === newest).map((x) => `exo_memory/loop/${x.n}`).sort();
  return { note, other, handoffs, need: [note, ...(machine === 'D' ? [] : handoffs)].filter(Boolean), skips };
}
// W3/W4 required: end
/** The Third Place's newest file, by the date in its name (ties: the later name). */
function thirdPlaceNewest(repo) {
  try {
    const xs = fs.readdirSync(path.join(repo, 'exo_memory', 'third_place')).map((n) => ({ n, d: (/(\d{4}-\d{2}-\d{2})/.exec(n) || [])[1] })).filter((x) => x.d);
    xs.sort((a, b) => (a.d === b.d ? (a.n < b.n ? 1 : -1) : a.d < b.d ? 1 : -1));
    return xs.length ? `exo_memory/third_place/${xs[0].n}` : null;
  } catch (_) { return null; }
}

// The librarian's start carries the end of its pointed note, so a fresh seat has read its state before its first reply (a pointer is not a read).
// Claude Code caps one hook string at 10,000 characters and over it swaps the WHOLE string for a file path and a 2,000-character preview the seat is
// not asked to read; the restore comes last and is held under that cap with everything above it, so it never pushes the start out of view.
const HOOK_CAP = 10000;        // characters, per hook string
const RESTORE_CAP = 6000;      // bytes of note at most
const RESTORE_LABEL = 300;     // characters kept for the [restore] label line and its newline
const RESTORE_ROOM = 2500;     // characters of the start held for the note when the handoff list is long
const CHECK_CMD = 'node consonance/tools/handoff-check.js --fast --not-ok';
/** The handoff check's lines in at most `max` characters. Rows go in a known order (STALE, then worktrees, then branches, then the rest, each from
 * the end), and one line counts what went and names the command that shows it. A line too long by itself is cut and says so. */
function shortenCheck(check, max) {
  if (check.length <= max) return check;
  const lines = check.split('\n').map((l) => (l.length > max - 400 ? `${l.slice(0, Math.max(0, max - 400))} [cut at ${Math.max(0, max - 400)} of ${l.length} characters]` : l));
  const rank = (l) => (/^STALE\b/.test(l) ? 0 : /^OWED\s+worktrees\b/.test(l) ? 1 : /^OWED\s+branches\b/.test(l) ? 2 : 3);
  const order = lines.map((l, i) => ({ i, r: rank(l) })).slice(1).sort((a, b) => a.r - b.r || b.i - a.i);   // the first line, the list's own head, stays
  const gone = new Set(), count = new Map();
  const said = () => `[handoff-check] left out, over the hook cap: ${[...count].map(([k, n]) => `${n} ${k}`).join(', ')}; see them all: ${CHECK_CMD}`;
  const shown = () => [...lines.filter((_, i) => !gone.has(i)), ...(count.size ? [said()] : [])].join('\n');
  for (const { i } of order) {
    if (shown().length <= max) break;
    const kind = (/^(STALE|OWED)\b/.exec(lines[i]) || [])[1] || 'other';
    gone.add(i); count.set(kind, (count.get(kind) || 0) + 1);
  }
  return shown();
}
/** The whole start, never over the cap: what is past it is cut at a line and said. */
function underCap(text) {
  if (text.length <= HOOK_CAP) return text;
  const keep = text.slice(0, HOOK_CAP - 200), at = keep.lastIndexOf('\n');
  const kept = at > HOOK_CAP / 2 ? keep.slice(0, at) : keep;
  return `${kept}\n[start cut] the first ${kept.length} of ${text.length} characters, under the ${HOOK_CAP}-character hook cap; open the room's files for the rest`;
}
/** The [restore] label and the note's last whole "## " sections under it, as many as fit in `cap` bytes, cut only at a heading (the text above the
 * first heading counts as the oldest section). A newest section alone over the cap keeps its heading and its newest whole lines, and says so. */
function restore(repo, note, cap, held) {
  if (!note) return '[restore] no dated note in exo_memory/librarian, nothing restored';
  let raw;
  try { raw = fs.readFileSync(path.join(repo, note), 'utf8'); } catch (e) { return `[restore] not read: ${note}: ${e.code || e.message}`; }
  const lines = raw.replace(/^﻿/, '').replace(/\r\n/g, '\n').split('\n');
  if (lines.length && lines[lines.length - 1] === '') lines.pop();
  const total = lines.length;
  if (!total) return `[restore] ${note} is empty`;
  const lb = lines.map((l) => Buffer.byteLength(l) + 1);
  const starts = [0];
  for (let i = 1; i < total; i++) if (lines[i].startsWith('## ')) starts.push(i);
  let from = total, n = 0, used = 0;
  for (let k = starts.length - 1; k >= 0; k--) {
    let b = 0; for (let i = starts[k]; i < from; i++) b += lb[i];
    if (used + b > cap) break;
    used += b; from = starts[k]; n++;
  }
  if (n) return [`[restore] ${note}, last ${n} section${n === 1 ? '' : 's'} (lines ${from + 1}-${total} of ${total}, ${used} bytes${held})`, ...lines.slice(from)].join('\n');
  const s = starts[starts.length - 1];
  if (lb[s] > cap) return `[restore] ${note}: its newest section's first line alone is over ${cap} bytes${held}; read it from line ${s + 1}`;
  let a = total; used = lb[s];
  while (a - 1 > s && used + lb[a - 1] <= cap) used += lb[--a];
  return [`[restore] ${note}, last 1 section, cut at a line: its lines ${s + 2}-${a} left out, over ${cap} bytes${held} (kept line ${s + 1}${a < total ? ` and ${a + 1}-${total}` : ''} of ${total})`,
    lines[s], ...lines.slice(a)].join('\n');
}

// D730: the seat's own last map line, so a waking sees where its letter left off before it reads anything. The seat and the letter are
// sessionstart-pinned.js's seatOf and letterOf (installed beside this file), never a third rule: a cwd that is no seat gets no line, and a seat
// with no letter says why. The chair (seat main) has no letter map; its master is the muscle map, per the map README's first law. The maps
// share no heading shape (some end in "- <date>" bullets, some in a "### " entry and its paragraph), so the line is the file's last non-empty one.
let PINNED = null, PINNED_ERR = null;
try { PINNED = require('./sessionstart-pinned.js'); } catch (e) { PINNED_ERR = String((e && e.code) || (e && e.message) || e).slice(0, 80); }
const MAP_LINE_CAP = 1000;   // characters of the line at most; the rest is one open away
/** { text, who } for a seat, null for a cwd that is no seat. `who` is the letter (or 'main') when read, else the reason, for the ledger. */
function mapLine(repo, payload) {
  if (!PINNED) return { text: `[map] not read: sessionstart-pinned.js did not load (${PINNED_ERR})`, who: 'no seatOf' };
  const seat = PINNED.seatOf(payload.cwd);
  if (!seat) return null;
  let rel, who;
  if (seat.toLowerCase() === 'main') { rel = 'exo_memory/muscle_map.md'; who = 'main'; } else {
    const l = PINNED.letterOf(process.env.CONSONANCE_PANE, payload.session_id, DATA);
    if (!l.letter) return { text: `[map] not read: no letter for this seat (${l.reason})`, who: l.reason };
    rel = `exo_memory/map/${l.letter}.md`; who = l.letter;
  }
  if (!repo) return { text: `[map] not read: ${rel}: the room is not readable`, who };
  let raw;
  try { raw = fs.readFileSync(path.join(repo, rel), 'utf8'); } catch (e) { return { text: `[map] not read: ${rel}: ${e.code || e.message}`, who }; }
  const lines = raw.replace(/^﻿/, '').replace(/\r\n/g, '\n').split('\n');
  let i = lines.length - 1;
  while (i >= 0 && !lines[i].trim()) i--;
  if (i < 0) return { text: `[map] ${rel} has no lines yet`, who };
  const last = lines[i];
  const shown = last.length > MAP_LINE_CAP ? `${last.slice(0, MAP_LINE_CAP)} [cut at ${MAP_LINE_CAP} of ${last.length} characters; open line ${i + 1}]` : last;
  return { text: `[map] ${rel}, your last line (line ${i + 1}):\n${shown}`, who };
}

// The workshop, in front of every seat at every start and compaction. One line in a core faded over a long night: a dozen folders got their own
// picture script while the shared one stood in the repo. The names come from the folders themselves, so a new bench is on the next wake's line.
/** The [benches] line, or null in a room with no consonance/benches. */
function benchLine(repo) {
  const root = path.join(repo, 'consonance', 'benches');
  if (!fs.existsSync(root)) return null;
  const dirs = (d) => fs.readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();
  const groups = dirs(root).map((g) => [g, dirs(path.join(root, g)).filter((n) => fs.existsSync(path.join(root, g, n, 'bench.json')))]).filter(([, ns]) => ns.length);
  const on = groups.map(([g, ns]) => `${g}: ${ns.join(', ')}`).join(' · ') || 'none yet';
  return `[benches] the workshop, consonance/benches/, tracked, so both machines have it. On it: ${on}. Before you write a script: node consonance/benches/bench.js find "<what for>". None fits: make the bench (bench.js new), one purpose with a setting for every use of it you can think of, never a script for one job.`;
}

// D986: our work fills the drive it stands on, and nobody saw it until it was nearly full. Free space is asked now; the sizes were counted beforehand by
// the janitor's half-hour run (<data>/scratch-sizes.json), since counting takes far longer than a start may.
const DISK_LOW = 100e9, DISK_NAMES = 5;
/** The [disk] line while the drive of scratch_dir has under 100 GB free, else null. */
function diskLine(t, freeOf = (p) => { const s = fs.statfsSync(p); return s.bavail * s.bsize; }) {
  const dir = here.text('scratch_dir'); if (!dir) return null;
  const free = freeOf(dir); if (free >= DISK_LOW) return null;
  const g = (b) => `${Math.round(b / 1e9)} GB`;
  let big;
  try {
    const s = JSON.parse(fs.readFileSync(path.join(DATA, 'scratch-sizes.json'), 'utf8'));
    big = `Largest of ours, counted ${age(t - new Date(s.at))} ago: ${s.largest.slice(0, DISK_NAMES).map((x) => `${x.path} ${g(x.bytes)}`).join(', ')}`;
  } catch (_) { big = 'The sizes of our folders are not counted yet'; }
  return `[disk] ${path.parse(path.resolve(dir)).root} ${g(free)} free, under 100. ${big}. Finished work goes to the archive drive by itself; where a folder went: node consonance/tools/janitor.js --where <part of its name>`;
}

// D736 wake: the chair's next-pass pointer. After a lap is filed, the newest exo_memory/loop/scan_<lap>_<date>.md of a lap on THIS machine,
// read from local HEAD or origin/main (a scan is committed before the lap's `filed` row and may not be pushed yet). It is OWED when line 3 is
// `VERDICT: TIGHTEN` and no lap on this machine is open SINCE it: no open row (lap-open.js's rule, a landed row off origin/main included) at
// or below the scanned lap's row in LAP.md. A lap parked open above it does not count (12-19: D733, parked since 12-16, made check 7 read
// "a lap is open" while the chair was owed pass 2). MATCH or a lap open since is `none`; anything unreadable is `not-read`, with why.
// One reader for the chair's wake (below) and for main.rs's keep-warm visit (`--next-pass-json`), so the two cannot disagree.
// The scan path, line-3 and heading patterns are handoff-check.js checkScan's (D735), text for text.
const SCAN_PATH = /^exo_memory\/loop\/scan_([^_/]+)_(\d{4}-\d{2}-\d{2})\.md$/;
const SCAN_VERDICT = /^VERDICT: (MATCH|TIGHTEN)$/;
const SCAN_VECTOR = /^#{1,6}\s+.*\btighter vector\b/i;
function scansAt(repo, ref) {
  const m = new Map();
  for (const row of (git(repo, ['ls-tree', ref, 'exo_memory/loop/']) || '').split(/\r?\n/)) {
    const t = /^\d+ blob ([0-9a-f]+)\t(.+)$/.exec(row);
    if (t && SCAN_PATH.test(t[2])) m.set(t[2], t[1]);
  }
  return m;
}
/** { state: 'owed'|'none'|'not-read', why, machine, and when read: scan, ref, verdict, lap, line, heading }. Never throws. */
function nextPass(repo, machine) {
  const out = (state, why, more = {}) => ({ state, why, machine, ...more });
  try {
    if (!repo) return out('not-read', 'the room is not readable');
    let lapOpen;
    try { lapOpen = require(path.join(repo, 'consonance', 'tools', 'lap-open.js')); } catch (e) { return out('not-read', `consonance/tools/lap-open.js did not load (${String(e.code || e.message).slice(0, 80)})`); }
    let ledger;
    try { ledger = fs.readFileSync(path.join(repo, lapOpen.LAP_PATH), 'utf8'); } catch (e) { return out('not-read', `${lapOpen.LAP_PATH}: ${e.code || e.message}`); }
    const rows = lapOpen.parseLaps(ledger);
    const at = (id) => rows.findIndex((r) => r.id.toLowerCase() === String(id).toLowerCase());
    const want = String(machine || '').trim().toLowerCase();
    const mine = (r) => !want || !r.machine || r.machine.toLowerCase() === want;   // lap-open.js onMachine, text for text
    const local = scansAt(repo, 'HEAD'), origin = scansAt(repo, 'refs/remotes/origin/main');
    const all = [...new Set([...local.keys(), ...origin.keys()])];
    if (!all.length) return out('not-read', 'no scan file (exo_memory/loop/scan_<lap>_<date>.md) at local HEAD or origin/main');
    // this machine's scans, and any whose lap the ledger does not hold (said loud below, never guessed onto a machine)
    const ours = all.filter((p) => { const i = at(SCAN_PATH.exec(p)[1]); return i < 0 || mine(rows[i]); });
    if (!ours.length) return out('not-read', `no scan file of a lap on ${machine || 'this machine'} (${all.length} of other machines)`);
    const key = (p) => { const [, lap, date] = SCAN_PATH.exec(p); return [date, Number((/\d+/.exec(lap) || [])[0] || 0), p]; };
    const p = ours.reduce((a, b) => { const x = key(a), y = key(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i] ? a : b; return a; });
    const lap = SCAN_PATH.exec(p)[1];
    const ref = local.has(p) ? 'HEAD' : 'origin/main';
    const text = git(repo, ['show', `${local.has(p) ? 'HEAD' : 'refs/remotes/origin/main'}:${p}`]);
    if (text === null) return out('not-read', `${p}: not readable at ${ref}`, { scan: p, ref, lap });
    const lines = text.replace(/\r\n/g, '\n').split('\n');
    const v = SCAN_VERDICT.exec((lines[2] || '').trim());
    if (!v) return out('not-read', `${p}: line 3 is not "VERDICT: MATCH" or "VERDICT: TIGHTEN"; it reads ${JSON.stringify((lines[2] || '').slice(0, 80))}`, { scan: p, ref, lap });
    if (v[1] === 'MATCH') return out('none', `${p} says VERDICT: MATCH; the all-clear is his`, { scan: p, ref, lap, verdict: 'MATCH' });
    const vi = lines.findIndex((l) => SCAN_VECTOR.test(l));
    if (vi < 0) return out('not-read', `${p}: VERDICT: TIGHTEN with no heading naming the tighter vector`, { scan: p, ref, lap, verdict: 'TIGHTEN' });
    const found = { scan: p, ref, lap, verdict: 'TIGHTEN', line: vi + 1, heading: lines[vi].replace(/^#+\s+/, '').trim() };
    const si = at(lap);
    if (si < 0) return out('not-read', `${p}: its lap ${lap} is not in ${lapOpen.LAP_PATH}, so "open since it" cannot be read`, found);
    const since = lapOpen.openLaps(repo, machine).filter((r) => at(r.id) >= si);
    if (since.length) return out('none', `a lap is open on ${machine || 'this machine'} since ${lap}: ${since.map((r) => r.id).join(', ')}`, found);
    return out('owed', `${p} says VERDICT: TIGHTEN and no lap on ${machine || 'this machine'} is open since ${lap}`, found);
  } catch (e) { return out('not-read', `the reader failed: ${String(e && e.message || e).slice(0, 120)}`); }
}
/** The chair's wake line: the pointer when owed, one loud line when not readable, nothing on `none` (the packet's "neither"). */
function nextPassLine(np) {
  if (np.state === 'owed') {
    const head = np.heading.length > 120 ? `${np.heading.slice(0, 120)}…` : np.heading;
    return `[next pass] OWED: ${np.scan} says VERDICT: TIGHTEN, and no lap on ${np.machine} is open since ${np.lap}. Its tighter vector is line ${np.line}: "${head}"${np.ref === 'HEAD' ? '' : ` (${np.ref} only)`}. Open the next pass from it: git show ${np.ref}:${np.scan}`;
  }
  if (np.state === 'not-read') return `[next pass] not read: ${np.why}`;
  return null;
}

/** The body line and the librarian's clause, each field caught on its own. Returns { text, srcs }. */
function build(payload, t) {
  const src = { model: 'none', effort: 'none', ctx: 'none' };
  const field = (f) => { try { return f(); } catch (_) { return null; } };
  const source = typeof payload.source === 'string' && payload.source ? payload.source : 'unknown';
  const reply = field(() => lastReply(payload.transcript_path));
  const machine = field(machineTag) || 'not readable';

  let model = field(() => (typeof payload.model === 'string' && payload.model ? payload.model : payload.model && payload.model.id) || null);
  if (model) src.model = 'input'; else if (reply && reply.model) { model = reply.model; src.model = 'transcript'; }
  const modelText = model ? `${model}${src.model === 'transcript' ? ' (last reply)' : ''}` : 'not readable';

  const effortText = field(() => {
    for (const k of ['CLAUDE_CODE_EFFORT_LEVEL', 'CLAUDE_EFFORT']) { const v = (process.env[k] || '').trim(); if (v) { src.effort = 'env'; return `${v} (env)`; } }
    if (reply && reply.effort) { src.effort = 'transcript'; return `${reply.effort} (last reply)`; }
    const s = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.claude', 'settings.json'), 'utf8').replace(/^﻿/, ''));
    const v = model && s.modelSettings && s.modelSettings[model] && s.modelSettings[model].effortLevel;
    if (v) { src.effort = 'saved'; return `${v} (saved)`; }
    return null;
  }) || 'not readable';

  const ctxText = field(() => {
    const k = (n) => `${Math.round(n / 1000)}k`;
    if (Number(payload.context_tokens) > 0) { src.ctx = 'input'; return `${k(Number(payload.context_tokens))} to resend`; }
    if (reply && reply.ctx) { src.ctx = 'transcript'; return source === 'compact' ? `${k(reply.ctx)} before compaction` : `${k(reply.ctx)} at last reply${reply.at ? ' ' + hhmm(reply.at) : ''}`; }
    return null;
  }) || 'not readable';

  const repo = field(roomRepo);
  const head = repo && field(() => git(repo, ['rev-parse', '--short=8', 'HEAD']));
  const originText = (repo && field(() => {
    const at = originSynced(repo); if (!at) return null;
    const behind = git(repo, ['rev-list', '--count', 'HEAD..refs/remotes/origin/main']);
    return behind === null ? null : `last moved ${age(t - at)} ago, ${behind} behind by that copy`;
  })) || 'not readable';
  const shelfText = (repo && head && field(() => {
    const md = path.join(String(payload.cwd || ''), 'CLAUDE.md');
    if (!payload.cwd || !fs.existsSync(md)) return null;
    const stamp = /^Built \S+ \S+ on \S+ from HEAD ([0-9a-f]{7,40})\b/m.exec(fs.readFileSync(md, 'utf8'));
    const at = stamp ? git(repo, ['rev-parse', '--short=8', `${stamp[1]}^{commit}`]) : git(repo, ['rev-parse', '--short=8', `HEAD@{${fs.statSync(md).mtime.toISOString()}}`]);
    if (!at) return null;
    const n = Number(git(repo, ['rev-list', '--count', `${at}..HEAD`]) || 0);
    return `built at ${at}${n > 0 ? `, ${n} commits behind HEAD` : ''}`;
  })) || 'not readable';

  const line = `[body] machine ${machine} · model ${modelText} · effort ${effortText} · context ${ctxText} · HEAD ${head || 'not readable'} · origin/main ${originText} · shelf ${shelfText} · source ${source}`;
  let text = line;
  const map = field(() => mapLine(repo, payload));
  if (map) { text += '\n' + map.text; src.map = map.who; }
  const bench = repo && field(() => (PINNED && PINNED.seatOf(payload.cwd) ? benchLine(repo) : null));
  if (bench) text += '\n' + bench;
  const disk = field(() => diskLine(t));
  if (disk) text += '\n' + disk;
  // D736 wake: the chair's (seat main's) next-pass pointer; no other seat's wake changes
  if (field(() => PINNED && String(PINNED.seatOf(payload.cwd) || '').toLowerCase() === 'main')) {
    const np = field(() => nextPass(repo, machine)) || { state: 'not-read', why: 'the reader failed' };
    const l = nextPassLine(np);
    if (l) text += '\n' + l;
    src.nextPass = np.state;
  }
  let noteAt = null;   // the wake gate's ruled bar: which dated note, and how many lines it had at this wake (its S at the next wake is that + 1)
  if (isLibrarianCwd(payload.cwd)) {
    let req = null;   // required()'s answer, read again by the restore below
    const room = repo ? field(() => {
      const r = required(repo, machine, t), tp = thirdPlaceNewest(repo);
      req = r;
      if (r.note) noteAt = field(() => { const l = fs.readFileSync(path.join(repo, r.note), 'utf8').replace(/\r\n/g, '\n').split('\n'); if (l.length && l[l.length - 1] === '') l.pop(); return { note: r.note, lines: l.length }; });
      const parts = [`newest note ${r.note || 'none'}`, `the Third Place's newest ${tp || 'none'}`,
        r.other ? `${r.other}'s newest handoffs ${r.handoffs.length ? r.handoffs.join(', ') : 'none'}` : 'the other machine not readable'];
      return `[room] at HEAD ${head || 'not readable'}: ${parts.join(' · ')}`;
    }) : null;
    text += '\n' + (room || '[room] not readable');
    // L305: what this machine owes the other, from the repo's handoff check in its no-network mode (its hooks and releases lines come
    // from its last full run, dated). Bounded under the watchdog; a check that cannot run says so and the start goes on.
    const check = repo ? field(() => {
      const tool = path.join(repo, 'consonance', 'tools', 'handoff-check.js');
      if (!fs.existsSync(tool)) return '[handoff-check] not read: consonance/tools/handoff-check.js is not in this checkout';
      const r = spawnSync(process.execPath, [tool, '--fast', '--not-ok'], { encoding: 'utf8', timeout: HANDOFF_CHECK_MS, windowsHide: true });
      const out = (r.stdout || '').trim();
      return out || `[handoff-check] not read: ${r.error ? r.error.code || r.error.message : `exit ${r.status}`}`;
    }) : null;
    text += '\n' + shortenCheck(check || '[handoff-check] not read', Math.max(600, HOOK_CAP - RESTORE_LABEL - RESTORE_ROOM - text.length - 2));
    const cap = Math.min(RESTORE_CAP, HOOK_CAP - RESTORE_LABEL - text.length - 1);
    const held = cap < RESTORE_CAP ? `, held to ${cap} under the ${HOOK_CAP}-character hook cap` : '';
    const rs = !repo ? '[restore] not read: the room is not readable'
      : !req ? '[restore] not read: the note list was not readable'
      : cap <= 0 ? `[restore] not carried: this start is already ${text.length} of ${HOOK_CAP} characters; read ${req.note || 'the newest note'} from its end`
      : field(() => restore(repo, req.note, cap, held));
    text += '\n' + (rs || '[restore] not read');
  }
  return { text: underCap(text), src, noteAt };
}

function ledger(row) {
  try { fs.mkdirSync(DATA, { recursive: true }); fs.appendFileSync(LEDGER, JSON.stringify({ ts: new Date().toISOString(), ...row }) + '\n'); } catch (_) { /* never block a start */ }
}

function main() {
  const t0 = Date.now();
  setTimeout(() => process.exit(0), WATCHDOG_MS).unref();
  let payload = {};
  try { payload = JSON.parse(fs.readFileSync(0, 'utf8') || '{}') || {}; } catch (_) { /* a bad payload must not break a start */ }
  const source = typeof payload.source === 'string' ? payload.source : null;
  const skip = process.env.CLAUDE_OVERSEER_RUN ? 'overseer run' : isFreshCwd(payload.cwd) ? 'fresh pane' : isThirdPlaceCwd(payload.cwd) ? 'third-place cwd' : null;
  if (skip) return ledger({ event: 'skipped', source, reason: skip });
  const { text, src, noteAt } = build(payload, now());
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } }));
  ledger({ event: 'emitted', source, bytes: Buffer.byteLength(text), ms: Date.now() - t0, model_src: src.model, effort_src: src.effort, ctx_src: src.ctx,
    ...(src.map ? { map_src: src.map } : {}),
    ...(src.nextPass ? { next_pass: src.nextPass } : {}),
    ...(noteAt ? { session: payload.session_id || null, note: noteAt.note, note_lines: noteAt.lines } : {}) });   // read by wake-gate.js startLine()
}

module.exports = { diskLine, build, required, thirdPlaceNewest, lastReply, originSynced, isLibrarianCwd, machineTag, nextPass, HOOK_CAP };

// D736: `--next-pass-json` is main.rs's keep-warm asking whether the chair's visit is a work turn: one JSON line, nextPass's answer for the
// room and this machine, exit 0. No stdin read, no ledger row.
if (require.main === module && process.argv.includes('--next-pass-json')) {
  let r;
  try { r = nextPass(roomRepo(), machineTag()); } catch (e) { r = { state: 'not-read', why: `the reader failed: ${String(e && e.message || e).slice(0, 120)}` }; }
  process.stdout.write(JSON.stringify(r) + '\n');
} else if (require.main === module) { try { main(); } catch (_) { process.exit(0); } }
