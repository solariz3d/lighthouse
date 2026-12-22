'use strict';
// lap-open.js — which lap is open, read from the ledger exo_memory/loop/LAP.md and origin/main; and the `LAP:` line a packet or an order
// carries. The packet gate (consonance/hooks/tier-gate.js) and the dispatch gate (consonance/hooks/dispatch-gate.js) code against these
// exports, and handoff-check.js prints the open lap. It reads and returns; it writes nothing.
//
// WHY. His rule (12-06 02:52): a lap is one substantial chunk of a project, only one is open at a time, and the panes work it as mini laps.
// On the night it was said, four laps ran at once, one per pane, and a rule held in memory did not hold. So the gates read it from here.
//
//   openSet(repoDir, machine) -> [{ id, machine, chunk, opened, status }]   the laps that may be named on that machine: the newest open
//                                row plus every `parallel` row, in table order; [] when none. No machine: each machine's newest open row
//   openLap(repoDir, machine)  -> { id, chunk, opened } | null   the open lap on that machine: the LAST open row (see isOpen), or null
//   openLaps(repoDir, machine) -> [{ id, machine, chunk, opened, status, sha }]   every open row in table order; more than one is a fault
//   ledgerFaults(repoDir, machine) -> [{ id, machine, word, row }]   the rows on that machine whose status is a word the ledger does not
//                                define (F10); the gates deny while one stands. [] when none
//   lapLine(text)              -> { id, chunk } | null   the `LAP: <id> — <chunk>` line in the first 15 lines, never `>`-quoted or fenced;
//                                chunk is '' when absent
//   rowWriteFaults(beforeText, afterText) -> [{ id, machine, kind, other, row }]   the rows a write of the ledger may not leave: a second open
//                                row on a machine, a `parallel` row without the words that asked for it; [] when none
//   parseLaps(text)            -> rows of the table `| id | machine | chunk | opened | status | sha |`
//
// THE RULE (exo_memory/loop/LAP.md). status is the first word: open, parallel, landed or dropped. A row is open when its status is `open`,
// or when it is `landed` and its sha is not an ancestor of origin/main (`git merge-base --is-ancestor <sha> origin/main`). `dropped` is
// closed. `parallel` is not the open lap; it joins the open set beside it (his words on a packet's PARALLEL: line). A status the ledger does
// not define opens nothing and joins no set: it is a ledger fault, which ledgerFaults returns so the gates can deny on it (F10, ruled 05:5x;
// read as open before, a misspelt `paralel` let a second lap through and shut the real one).
// ANOTHER REPOSITORY (D729): a lap based in another repository (a t180 lap) lands there, so its sha is asked of origin/main in each
// repository its graph names ("base" in exo_memory/loop/graph_<id>.json) once repoDir's origin/main does not have it. A lap with no graph is
// read against repoDir alone, as before (until D729 the chair wrote a room commit in such a row's sha column: LAP.md D724, D725).
// "Newer" is the later row in the table: the opened column is the librarian's words ("04:2x L"), not a time to sort by.
// MACHINE (ruled 05:0x, his to overrule): one lap open at a time per machine. A machine passed in keeps the rows on that machine (letters
// compared without case) and the rows that name none (blank or `-`), which bind every machine. No machine passed in reads every row; there
// openSet is each machine's newest open row (B3, ordered 11:55Z), while openLap stays the newest open row in the table.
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
const parseLaps = (text) => tableRows(text).map((r) => r.row);
/** The table's rows, each beside its line as written: [{ row, line }]. */
function tableRows(text) {
  const lines = new Map();   // a row's cells -> its line
  const cells = String(text || '').split(/\r?\n/).filter((l) => /^\s*\|/.test(l)).map((l) => {
    const c = l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((x) => x.trim());
    lines.set(c, l.trim());
    return c;
  });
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
      return { row: { id: c[0], machine: machine === '-' ? '' : machine, chunk: cell(c, 'chunk'), opened: cell(c, 'opened'), status, sha }, line: lines.get(c) };
    });
}

/** Which of `shas` are ancestors of origin/main: the Set of those that are. Two git processes however many shas there are, and none when
 *  there are no shas. One `git merge-base --is-ancestor` a landed row cost 65 ms each on L, at every dispatch and twice in handoff-check, and
 *  a row is added at every lap (L378). The first process resolves each sha to the commit it names; one that names no commit here (a landing
 *  on the other machine, not fetched) answers "<what was asked> missing" on its own line and the rest still read. The second lists the
 *  commits those reach that origin/main does not: a sha is on origin/main exactly when it is not listed. */
function onOrigin(repoDir, shas) {
  const want = [...new Set(shas.filter((s) => SHA.test(s)))];
  if (!want.length) return new Set();
  const git = (args, input) => { const r = spawnSync('git', ['-C', repoDir, ...args], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 28, input }); return r.status === 0 ? r.stdout : null; };
  const named = (git(['cat-file', '--batch-check=%(objectname)'], want.map((s) => `${s}^{commit}`).join('\n') + '\n') || '').split(/\r?\n/);
  const full = new Map();   // the sha as the ledger writes it -> the commit id it names
  want.forEach((s, i) => { if (/^[0-9a-f]{40,64}$/.test(named[i] || '')) full.set(s, named[i]); });
  if (!full.size) return new Set();
  const off = git(['rev-list', '--stdin', `^${ORIGIN}`], [...new Set(full.values())].join('\n') + '\n');
  if (off === null) return new Set();   // git could not answer (no origin/main here): no sha is known to be on it, so each landed row reads open
  const notOn = new Set(off.split(/\r?\n/).filter(Boolean));
  return new Set([...full].filter(([, id]) => !notOn.has(id)).map(([s]) => s));
}

/** The repositories other than repoDir that the lap's graph is based in: the keys of "base" in exo_memory/loop/graph_<id>.json (the lap id
 *  matched without case: graph_l382.json is L382's), resolved from repoDir. [] when the lap has no graph, the graph cannot be read or it
 *  has no base: the row is then read against repoDir alone, as before. `names` is the loop folder's listing, read once by the caller. */
function graphRepos(repoDir, id, names) {
  const file = names.find((n) => n.toLowerCase() === `graph_${id}.json`.toLowerCase());
  if (!file) return [];
  let base;
  try { base = JSON.parse(fs.readFileSync(path.join(repoDir, path.dirname(LAP_PATH), file), 'utf8').replace(/^﻿/, '')).base; } catch (_) { return []; }
  if (!base || typeof base !== 'object') return [];
  const self = path.resolve(repoDir).toLowerCase();
  return Object.keys(base).map((k) => path.resolve(repoDir, k)).filter((k) => k.toLowerCase() !== self);
}

/** The rows of `rows` that read open: status `open`, or `landed` at a sha that is not on origin/main (a `parallel` row is not counted here:
 *  it joins the open set beside the open lap, see openSet). `dropped`, `parallel` and a word the ledger does not define (a fault:
 *  ledgerFaults) are not open. Every landed row is asked about together. A landed sha that is not on repoDir's origin/main is asked again of
 *  origin/main in each other repository the lap's graph is based in (a t180 lap lands on t180's main, D729): the rows for one repository
 *  together, so each such repository costs two more git processes however many rows name it. */
function isOpen(rows, repoDir) {
  const landed = rows.filter((r) => r.status === 'landed');
  const on = onOrigin(repoDir, landed.map((r) => r.sha));
  const off = landed.filter((r) => SHA.test(r.sha) && !on.has(r.sha));
  if (off.length) {
    let names = [];
    try { names = fs.readdirSync(path.join(repoDir, path.dirname(LAP_PATH))); } catch (_) { /* no loop folder: no graphs */ }
    const based = off.map((r) => [r, graphRepos(repoDir, r.id, names)]);
    const ask = new Map();   // repository -> the shas its rows name
    for (const [r, repos] of based) for (const repo of repos) ask.set(repo, [...(ask.get(repo) || []), r.sha]);
    const there = new Map([...ask].map(([repo, shas]) => [repo, onOrigin(repo, shas)]));
    for (const [r, repos] of based) if (repos.some((repo) => there.get(repo).has(r.sha))) on.add(r.sha);
  }
  return rows.filter((r) => r.status === 'open' || (r.status === 'landed' && !on.has(r.sha)));
}

// The words a status may start with (exo_memory/loop/LAP.md).
const STATUSES = ['open', 'parallel', 'landed', 'dropped'];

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
  return isOpen(readRows(repoDir, machine), repoDir);
}

function openLap(repoDir, machine) {
  const open = openLaps(repoDir, machine);
  if (!open.length) return null;
  const { id, chunk, opened } = open[open.length - 1];
  return { id, chunk, opened };
}

/** The laps an order or a packet may name on this machine: the newest open row, plus every `parallel` row, in table order. With no machine,
 *  each machine's newest open row (the union of what each machine the ledger names would read), so a seat with no tag is not refused L's lap
 *  because D's row sits lower (B's read of A, B3); a ledger that names no machine is one machine. */
function openSet(repoDir, machine) {
  const rows = readRows(repoDir, machine);
  const open = isOpen(rows, repoDir);
  // the machines the rows name (with a machine passed, readRows kept only that one and the rows naming none)
  const machines = [...new Set(rows.map((r) => r.machine).filter(Boolean))];
  const newest = new Set((machines.length ? machines : ['']).map((m) => open.filter((r) => onMachine(r, m)).pop()).filter(Boolean));
  return rows.filter((r) => newest.has(r) || r.status === 'parallel')
    .map(({ id, machine: m, chunk, opened, status }) => ({ id, machine: m, chunk, opened, status }));
}

/** The rows on this machine whose status is a word the ledger does not define (F10): each opens nothing and joins no set, and the gates deny
 *  while one stands. [{ id, machine, word, row }]: word is the status as read (first word, lower case, '' when empty); row is parseLaps's. */
function ledgerFaults(repoDir, machine) {
  return readRows(repoDir, machine).filter((r) => !STATUSES.includes(r.status)).map((r) => ({ id: r.id, machine: r.machine, word: r.status, row: r }));
}

// The words that asked for a second lap, anywhere in its row: PARALLEL: "<words>" (<YYYY-MM-DD>, <the path that records them>), in any quote pair
// the packet gate reads (tier-gate.js QUOTE_PAIRS), and whatever follows the path inside the brackets.
const WORDED = [['"', '"'], ['“', '”'], ["'", "'"], ['‘', '’'], ['«', '»']]
  .map(([o, c]) => new RegExp(String.raw`PARALLEL(?:\*\*)?\s*:(?:\*\*)?\s*${o}(.+?)${c}\s*\(\s*\d{4}-\d{2}-\d{2}\b[^,()|]*,([^()|]*)`, 'gi'));
const carriesWords = (line) => WORDED.some((re) => [...line.matchAll(re)].some((m) => /\p{L}/u.test(m[1]) && /[\\/]|\.md\b/i.test(m[2])));

/** The rows a write of the ledger may not leave, from its text before and after, matched by id: [{ id, machine, kind, other, row }], row as
 *  parseLaps gives it. 'second-open': the write opens the row while another row (other, its id) is open on its machine. openSet keeps only the
 *  newest open row, so the first lap would be shut and its orders refused later, with nothing said here. 'parallel-unworded': the write makes the
 *  row parallel and it does not carry the words. Only what the write opens is judged; what the ledger already held is not, and a row moved to
 *  another machine is opened there. The status WORD is
 *  read alone: a landed sha is not on origin/main yet when its row closes, and closing one lap and opening the next is one edit. */
function rowWriteFaults(beforeText, afterText) {
  const low = (s) => String(s).toLowerCase();
  // A row is one the ledger already held when its status, id and machine are as they were; when only its machine cell differs (a corrected
  // machine, judged below); or when only its id differs, which is a corrected id and not a new row. Each held row answers for one row of the
  // write, so a second row under an id already open is an added row.
  const exact = (a, b) => a.status === b.status && low(a.id) === low(b.id) && low(a.machine) === low(b.machine);
  const moved = (a, b) => a.status === b.status && low(a.id) === low(b.id);
  const reIded = (a, b) => a.status === b.status && low(a.machine) === low(b.machine) && a.chunk === b.chunk && a.opened === b.opened;
  const held = parseLaps(beforeText).map((row) => ({ row, taken: false }));
  const take = (is, row) => { const h = held.find((x) => !x.taken && is(x.row, row)); if (h) h.taken = true; return h ? h.row : null; };
  const after = tableRows(afterText), open = after.map((r) => r.row).filter((r) => r.status === 'open');
  const rest = after.filter(({ row }) => !take(exact, row)).map((r) => ({ ...r, was: take(moved, r.row) }));
  const added = rest.filter((r) => r.was || !take(reIded, r.row));
  return added.map(({ row, line, was }) => {
    const fault = (kind, other) => ({ id: row.id, machine: row.machine, kind, other, row });
    // a held row whose machine cell changed opens nothing where it already stood: only a lap it shared no machine with can now stand beside it
    if (was) {
      const beside = row.status === 'open' && was.machine && open.find((r) => r !== row && onMachine(r, row.machine) && !onMachine(r, was.machine));
      return beside ? fault('second-open', beside.id) : null;
    }
    if (row.status === 'parallel') return carriesWords(line) ? null : fault('parallel-unworded', null);
    const beside = row.status === 'open' && open.find((r) => r !== row && onMachine(r, row.machine));
    return beside ? fault('second-open', beside.id) : null;
  }).filter(Boolean);
}

// A line that begins with LAP: (after an optional [seat:NAME] tag, a list bullet or bold), the id a letter run and digits (L306, D697b).
// A `>`-quoted line is never read (F4, ruled 05:0x): an order that quotes a packet's head is not naming that packet's lap. Nor is a line in a
// fenced block, or the fence itself (F11, ruled 05:5x): an example is shown, not said. The 15 lines count every line, fenced or not.
const FENCE = /^\s*(?:```|~~~)/;
const LINE = /^\s*(?:\[[^\]\n]*\]\s*)?(?:[-*]\s+)?(?:\*\*)?LAP:(?:\*\*)?\s+([A-Za-z]+\d+[A-Za-z0-9]*)(?:\*\*)?(?:(?:\s*(?:—|–|--|:)\s*|\s+(?:-\s+)?)(.*?))?\s*$/;
function lapLine(text) {
  if (typeof text !== 'string') return null;
  let fenced = false;
  for (const line of text.split(/\r?\n/).slice(0, 15)) {
    if (FENCE.test(line)) { fenced = !fenced; continue; }
    if (fenced) continue;
    const m = LINE.exec(line);
    if (m) return { id: m[1], chunk: (m[2] || '').replace(/\*\*$/, '').trim() };
  }
  return null;
}

module.exports = { openLap, openLaps, openSet, ledgerFaults, rowWriteFaults, lapLine, parseLaps, LAP_PATH };
