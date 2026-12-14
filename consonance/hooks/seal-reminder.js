// seal-reminder.js - the hand-back SEAL REMINDER (L363; plan: exo_memory/third_place/plan_sealed_scratch_2026-12-13.md §8, the librarian's
// default: "sealing is a reminder at hand-back first, and a gate only after a week runs clean"; ordered by the chair 03:18Z, 2026-12-14).
//
// A PostToolUse hook on mcp__consonance__call_librarian and mcp__consonance__call_chair, the two hand-back channels. By the time it fires the
// ring has been DELIVERED, so it cannot block, delay or alter one: it shows the RINGING seat, as `additionalContext` beside the tool result,
// its own lap folders still standing under the scratch root and the command that takes each one a step on. A REMINDER, NEVER A GATE: it never
// prints a decision, never exits non-zero, and every failure is silence.
//
// WHAT IT NAMES, from the top-level folders of the scratch root (scratch.js scratchRoot); the seat is CONSONANCE_PANE, its letter is in
// <data>/letters.json, as board-digest.js reads it:
//   open      a LAP.json that reads, names this seat's letter as its pane, is open, and is not held (holdOf: a held lap is kept on purpose and
//             seal refuses it anyway) -> the dry `scratch.js seal` command
//   unlapped  a folder named `<letter>-*` with NO LAP.json, WRITTEN IN THE LAST 24 H (its own mtime, or any entry one level down; no deeper
//             walk) -> the `scratch.js lap` command that adopts it (writes its LAP.json), since seal takes only a lap
//   broken    a folder named `<letter>-*` whose LAP.json does not read, written in the last 24 h: counted, never named (lap() and seal() refuse it)
// THE 24 H NARROWING (chair and librarian 03:50Z, 12-14): on 12-14 every seat on D had 12 to 54 old folders of the unlapped kind and none
// open, so a note naming them would fire on every ring of every seat, the always-on pulse that printed 345 times in one night and was
// skipped (exo_memory/librarian/2026-09-16.md:83). Older folders are janitor (g)'s list, by owner. Open laps are named however old.
// NOTHING RECENT AND NOTHING OPEN IS SILENCE.
// At most SHOW names per list. One readdir and one small read per folder; nothing is walked, so it stays well inside the hook's 10 s.
//
// A ledger row per note shown, in <data>/seal-reminder.jsonl: the seat, its letter, the open laps by name, the unlapped and broken counts. A
// week of these rows is what decides whether the reminder becomes a gate (§8).
'use strict';

if (process.env.CONSONANCE_DREAM) process.exit(0);   // THE DREAM GATE (dream-gate.test.js)

const fs = require('fs');
const os = require('os');
const path = require('path');

const RING_TOOLS = new Set(['mcp__consonance__call_librarian', 'mcp__consonance__call_chair']);
const LEDGER = 'seal-reminder.jsonl';
const SHOW = 8;
const SCRATCH_JS = path.join(__dirname, '..', 'tools', 'scratch.js');   // the repo's consonance/tools, and the installed tools\ beside hooks\
const LAP_ID = /^[A-Za-z0-9._-]+$/;
const RECENT = 24 * 3600 * 1000, ONE_LEVEL_CAP = 2000;   // the 24 h window; at most this many entries one level down are looked at

/** Was dir, or anything directly inside it, written in the last 24 h? One readdir and one lstat per entry, no deeper. */
function recent(dir, now) {
  if (now - fs.statSync(dir).mtimeMs < RECENT) return true;
  const names = fs.readdirSync(dir);
  for (const n of names.slice(0, ONE_LEVEL_CAP)) { try { if (now - fs.lstatSync(path.join(dir, n)).mtimeMs < RECENT) return true; } catch (_) { /* gone since the readdir */ } }
  return false;
}   // what scratch.js lap() takes as a lap id (it also refuses '..')

function dataDir() {
  const env = (process.env.CONSONANCE_DATA || '').trim();
  if (env) return env;
  try { const d = String((JSON.parse(fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^﻿/, '')) || {}).data_dir || '').trim(); if (d) return d; } catch (_) { /* no config */ }
  return path.join(os.homedir(), '.consonance');
}

function record(dir, row) {
  try { fs.appendFileSync(path.join(dir, LEDGER), JSON.stringify({ t: new Date().toISOString(), ...row }) + '\n'); } catch (_) { /* bookkeeping must not break a turn */ }
}

/** -> { open: [names], unlapped: [names], broken: n } for this seat's letter. */
function survey(root, letter, scratch, now = Date.now()) {
  const open = [], unlapped = [], prefix = letter.toLowerCase() + '-';
  let broken = 0;
  const fresh = (dir) => { try { return recent(dir, now); } catch (_) { return false; } };   // unreadable: not named (fail quiet)
  for (const e of fs.readdirSync(root, { withFileTypes: true })) {
    if (!e.isDirectory() || e.name.startsWith('.')) continue;
    const dir = path.join(root, e.name), mine = e.name.toLowerCase().startsWith(prefix);
    let lap; try { lap = scratch.readLap(dir); } catch (_) { lap = { state: 'invalid' }; }
    if (lap.state === 'none') { if (mine && fresh(dir)) unlapped.push(e.name); continue; }
    if (lap.state !== 'ok') { if (mine && fresh(dir)) broken++; continue; }
    const r = lap.record;
    if (String(r.pane || '').toUpperCase() !== letter.toUpperCase()) continue;
    if (r.state && r.state !== 'open') continue;
    let held = null; try { held = scratch.holdOf(dir, { cap: 2000 }); } catch (_) { held = { why: 'unreadable' }; }   // unsure: not named
    if (held) continue;
    open.push(e.name);
  }
  return { open: open.sort(), unlapped: unlapped.sort(), broken };
}

function render(root, letter, s) {
  const list = (names) => { const shown = names.slice(0, SHOW), more = names.length - shown.length; return shown.join(', ') + (more ? `, and ${more} more` : ''); };
  const prefix = letter.toLowerCase() + '-';
  const lines = [`[seal reminder, L363] Your ring was delivered; this is a reminder, not a gate. Under ${root}:`];
  if (s.open.length) {
    lines.push(`${s.open.length} lap folder(s) of yours are open and unsealed: ${list(s.open)}.`);
    lines.push(`To seal one once its hand-back is written (dry; add --apply to act): node "${SCRATCH_JS}" seal ${s.open[0]} --handback <your hand-back file>`);
  }
  if (s.unlapped.length) {
    lines.push(`${s.unlapped.length} folder(s) named ${prefix}* were written in the last 24 h and have no LAP.json (seal takes only a lap): ${list(s.unlapped)}.`);
    const first = s.unlapped.map((n) => n.slice(prefix.length)).find((id) => LAP_ID.test(id) && !id.includes('..'));
    if (first) lines.push(`To adopt one as a lap (writes its LAP.json, moves nothing): node "${SCRATCH_JS}" lap ${letter} ${first}`);
  }
  if (s.broken) lines.push(`${s.broken} folder(s) of yours written in the last 24 h hold a LAP.json that does not read; lap and seal both refuse them.`);
  return lines.join('\n');
}

function main() {
  let payload; try { payload = JSON.parse(fs.readFileSync(0, 'utf8')); } catch (_) { return; }
  if (!payload || !RING_TOOLS.has(payload.tool_name)) return;
  const seat = (process.env.CONSONANCE_PANE || '').trim();
  if (!seat) return;
  const dir = dataDir();
  let letter; try { letter = JSON.parse(fs.readFileSync(path.join(dir, 'letters.json'), 'utf8').replace(/^﻿/, ''))[seat]; } catch (_) { return; }
  if (typeof letter !== 'string' || !/^[A-Z]\d{0,2}$/.test(letter)) return;
  let scratch; try { scratch = require('../tools/scratch.js'); } catch (_) { return; }   // a literal, so install.ps1's require check sees it
  const root = scratch.scratchRoot();
  let s; try { s = survey(root, letter, scratch); } catch (_) { return; }
  if (!s.open.length && !s.unlapped.length && !s.broken) return;
  record(dir, { seat, letter, tool: payload.tool_name, open: s.open, unlapped: s.unlapped.length, broken: s.broken });
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: render(root, letter, s) } }));
}

if (require.main === module) { try { main(); } catch (_) { /* fail OPEN */ } process.exit(0); }

module.exports = { RING_TOOLS, survey, render };
