'use strict';
// lap-open.js — which lap is open, read from the ledger exo_memory/loop/LAP.md and origin/main; and the `LAP:` line a packet or an order
// carries. The packet gate (consonance/hooks/tier-gate.js) and the dispatch gate (consonance/hooks/dispatch-gate.js) code against these
// exports, and handoff-check.js prints the open lap. It reads and returns; it writes nothing.
//
// WHY. His rule (12-06 02:52): a lap is one substantial chunk of a project, only one is open at a time, and the panes work it as mini laps.
// On the night it was said, four laps ran at once, one per pane, and a rule held in memory did not hold. So the gates read it from here.
//
//   openSet(repoDir, machine) -> [{ id, machine, chunk, opened, status }]   the laps that may be named on that machine: the newest open
//                                row plus every `parallel` row, in table order; [] when none
//   openLap(repoDir, machine)  -> { id, chunk, opened } | null   the open lap on that machine: the LAST open row (see isOpen), or null
//   openLaps(repoDir, machine) -> [{ id, machine, chunk, opened, status, sha }]   every open row in table order; more than one is a fault
//   lapLine(text)              -> { id, chunk } | null   the `LAP: <id> — <chunk>` line in the first 15 lines; chunk is '' when absent
//   parseLaps(text)            -> rows of the table `| id | machine | chunk | opened | status | sha |`
//
// THE RULE (exo_memory/loop/LAP.md). status is the first word: open, parallel, landed or dropped. A row is open when its status is `open`,
// when it is `landed` and its sha is not an ancestor of origin/main (`git merge-base --is-ancestor <sha> origin/main`), or when its status
// is a word the ledger does not define: that reads as open, so a typo holds the gate shut and is seen, rather than letting a second lap
// through. `dropped` is closed. `parallel` is not the open lap; it joins the open set beside it (his words on a packet's PARALLEL: line).
// "Newer" is the later row in the table: the opened column is the librarian's words ("04:2x L"), not a time to sort by.
// MACHINE (ruled 05:0x, his to overrule): one lap open at a time per machine. A machine passed in keeps the rows on that machine (letters
// compared without case) and the rows that name none (blank or `-`), which bind every machine. No machine passed in reads every row.
//
// LIMITS. LAP.md is read from repoDir's working tree, so a lap the librarian has opened and not yet pushed already counts; pass the room's
// own checkout, not a pane's worktree, whose copy is as old as its branch. origin/main is as of the last fetch (a push moves it, a fetch on
// the other machine is needed there). A lap's landing commit cannot name its own sha: the landed row names the merge it lands.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const LAP_PATH = 'exo_memory/loop/LAP.md';
const ORIGIN = 'refs/remotes/origin/main';
const SHA = /^[0-9a-f]{7,40}$/i;

// The columns are found by the header row's names, so the ledger's earlier five-column shape (no machine) still reads, every row on
// machine ''.
const COLUMNS = ['id', 'machine', 'chunk', 'opened', 'status', 'sha'];
function parseLaps(text) {
  const cells = String(text || '').split(/\r?\n/).filter((l) => /^\s*\|/.test(l))
    .map((l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim()));
  const head = cells.find((c) => (c[0] || '').toLowerCase() === 'id');
  if (!head) return [];
  const at = Object.fromEntries(COLUMNS.map((k) => [k, head.findIndex((h) => h.toLowerCase() === k)]));
  if (['id', 'chunk', 'opened', 'status'].some((k) => at[k] < 0)) return [];
  const cell = (c, k) => (at[k] < 0 ? '' : (c[at[k]] || ''));
  return cells.filter((c) => c !== head && c[0] && !/^:?-+:?$/.test(c[0]) && c[0].toLowerCase() !== 'id')
    .map((c) => {
      const words = cell(c, 'status').split(/\s+/);
      const status = (words[0] || '').toLowerCase();
      // the sha column, or a sha written after the status word ("landed 1a2b3c4d5")
      const sha = SHA.test(cell(c, 'sha')) ? cell(c, 'sha') : (words.slice(1).find((w) => SHA.test(w)) || '');
      const machine = cell(c, 'machine');
      return { id: c[0], machine: machine === '-' ? '' : machine, chunk: cell(c, 'chunk'), opened: cell(c, 'opened'), status, sha };
    });
}

function onOrigin(repoDir, sha) {
  if (!SHA.test(sha)) return false;
  return spawnSync('git', ['-C', repoDir, 'merge-base', '--is-ancestor', sha, ORIGIN], { windowsHide: true }).status === 0;
}

/** The lap reads open (a `parallel` row is not counted here: it joins the open set beside the open lap, see openSet). */
function isOpen(row, repoDir) {
  if (row.status === 'dropped' || row.status === 'parallel') return false;
  if (row.status === 'landed') return !onOrigin(repoDir, row.sha);
  return true;   // `open`, or a status the ledger does not define
}

/** The row is on this machine: no machine asked for, no machine in the row (it binds every machine), or the same letter. */
function onMachine(row, machine) {
  const want = String(machine || '').trim().toLowerCase();
  return !want || !row.machine || row.machine.toLowerCase() === want;
}

function readRows(repoDir, machine) {
  let text;
  try { text = fs.readFileSync(path.join(repoDir, LAP_PATH), 'utf8'); } catch (_) { return []; }
  return parseLaps(text).filter((r) => onMachine(r, machine));
}

function openLaps(repoDir, machine) {
  return readRows(repoDir, machine).filter((r) => isOpen(r, repoDir));
}

function openLap(repoDir, machine) {
  const open = openLaps(repoDir, machine);
  if (!open.length) return null;
  const { id, chunk, opened } = open[open.length - 1];
  return { id, chunk, opened };
}

/** The laps an order or a packet may name on this machine: the newest open row, plus every `parallel` row, in table order. */
function openSet(repoDir, machine) {
  const rows = readRows(repoDir, machine);
  const open = rows.filter((r) => isOpen(r, repoDir));
  const newest = open[open.length - 1];
  return rows.filter((r) => r === newest || r.status === 'parallel')
    .map(({ id, machine: m, chunk, opened, status }) => ({ id, machine: m, chunk, opened, status }));
}

// A line that begins with LAP: (after an optional [seat:NAME] tag, a list bullet or bold), the id a letter run and digits (L306, D697b).
// A `>`-quoted line is never read (F4, ruled 05:0x): an order that quotes a packet's head is not naming that packet's lap.
const LINE = /^\s*(?:\[[^\]\n]*\]\s*)?(?:[-*]\s+)?(?:\*\*)?LAP:(?:\*\*)?\s+([A-Za-z]+\d+[A-Za-z0-9]*)(?:\*\*)?(?:(?:\s*(?:—|–|--|:)\s*|\s+(?:-\s+)?)(.*?))?\s*$/;
function lapLine(text) {
  if (typeof text !== 'string') return null;
  for (const line of text.split(/\r?\n/).slice(0, 15)) {
    const m = LINE.exec(line);
    if (m) return { id: m[1], chunk: (m[2] || '').replace(/\*\*$/, '').trim() };
  }
  return null;
}

module.exports = { openLap, openLaps, openSet, lapLine, parseLaps, LAP_PATH };
