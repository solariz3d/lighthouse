'use strict';
// lap-open.js — which lap is open, read from the ledger exo_memory/loop/LAP.md and origin/main; and the `LAP:` line a packet or an order
// carries. The packet gate (consonance/hooks/tier-gate.js) and the dispatch gate (consonance/hooks/dispatch-gate.js) code against these
// exports, and handoff-check.js prints the open lap. It reads and returns; it writes nothing.
//
// WHY. His rule (12-06 02:52): a lap is one substantial chunk of a project, only one is open at a time, and the panes work it as mini laps.
// On the night it was said, four laps ran at once, one per pane, and a rule held in memory did not hold. So the gates read it from here.
//
//   openLap(repoDir)  -> { id, chunk, opened } | null   the open lap: the LAST row of the table that is open (see isOpen), or null
//   openLaps(repoDir) -> [{ id, chunk, opened, status, sha }]   every open row in table order; more than one is a fault the ledger owes
//   lapLine(text)     -> { id, chunk } | null           the `LAP: <id> — <chunk>` line in the first 15 lines; chunk is '' when absent
//   parseLaps(text)   -> rows of the table `| id | chunk | opened | status | sha |`
//
// THE RULE (exo_memory/loop/LAP.md). status is the first word: open, landed or dropped. A row is open when its status is `open`, when it
// is `landed` and its sha is not an ancestor of origin/main (`git merge-base --is-ancestor <sha> origin/main`), or when its status is a word
// the ledger does not define: that reads as open, so a typo holds the gate shut and is seen, rather than letting a second lap through.
// `dropped` is closed. "Newer" is the later row in the table: the opened column is the librarian's words ("04:2x L"), not a time to sort by.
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

function parseLaps(text) {
  return String(text || '').split(/\r?\n/).filter((l) => /^\s*\|/.test(l))
    .map((l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim()))
    .filter((c) => c.length >= 5 && c[0] && !/^:?-+:?$/.test(c[0]) && c[0].toLowerCase() !== 'id')
    .map((c) => {
      const words = c[3].split(/\s+/);
      const status = (words[0] || '').toLowerCase();
      // the sha column, or a sha written after the status word ("landed 1a2b3c4d5")
      const sha = SHA.test(c[4]) ? c[4] : (words.slice(1).find((w) => SHA.test(w)) || '');
      return { id: c[0], chunk: c[1], opened: c[2], status, sha };
    });
}

function onOrigin(repoDir, sha) {
  if (!SHA.test(sha)) return false;
  return spawnSync('git', ['-C', repoDir, 'merge-base', '--is-ancestor', sha, ORIGIN], { windowsHide: true }).status === 0;
}

function isOpen(row, repoDir) {
  if (row.status === 'dropped') return false;
  if (row.status === 'landed') return !onOrigin(repoDir, row.sha);
  return true;   // `open`, or a status the ledger does not define
}

function openLaps(repoDir) {
  let text;
  try { text = fs.readFileSync(path.join(repoDir, LAP_PATH), 'utf8'); } catch (_) { return []; }
  return parseLaps(text).filter((r) => isOpen(r, repoDir));
}

function openLap(repoDir) {
  const open = openLaps(repoDir);
  if (!open.length) return null;
  const { id, chunk, opened } = open[open.length - 1];
  return { id, chunk, opened };
}

// A line that begins with LAP: (after an optional [seat:NAME] tag, a list bullet or bold), the id a letter run and digits (L306, D697b).
const LINE = /^\s*(?:\[[^\]\n]*\]\s*)?(?:[-*>]\s+)?(?:\*\*)?LAP:(?:\*\*)?\s+([A-Za-z]+\d+[A-Za-z0-9]*)(?:\*\*)?(?:(?:\s*(?:—|–|--|:)\s*|\s+(?:-\s+)?)(.*?))?\s*$/;
function lapLine(text) {
  if (typeof text !== 'string') return null;
  for (const line of text.split(/\r?\n/).slice(0, 15)) {
    const m = LINE.exec(line);
    if (m) return { id: m[1], chunk: (m[2] || '').replace(/\*\*$/, '').trim() };
  }
  return null;
}

module.exports = { openLap, openLaps, lapLine, parseLaps, LAP_PATH };
