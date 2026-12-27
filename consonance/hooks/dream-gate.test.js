// THE DREAM GATE — a cross-hook invariant, tested as one rule rather than five times.
//
// THE RULE: dev/dream/dream_cycle.ps1 sets CONSONANCE_DREAM=1 in the `claude -p` environment it
// spawns, and every registered hook exits silently when it sees that. The gap-dream is an
// anti-instruction — no task, no question, no deliverable — and a hook that appends to a prompt
// defeats it by existing.
//
// WHY THIS IS DERIVED FROM THE MANIFEST AND NOT FROM A LIST IN THIS FILE. The bug the room spent
// tonight on (arch_test, 757bef1 -> 02b1e5e) was an assertion over a hand-kept list whose comment
// claimed it caught things not on the list. A list can only ever check what someone remembered to
// add; the hook registered next month is by definition not on it. So this reads
// dev/shell/install.ps1's own manifest — the file that decides what actually gets installed — and
// requires every entry to hold the invariant. Adding a hook without a gate fails here, without
// anyone having to remember this file exists.
//
// A BEHAVIOURAL ASSERTION THAT CANNOT DETECT ITS OWN VACUITY IS THE BUG, NOT THE TEST. The first
// version of this file spawned each hook with the variable set and asserted empty stdout. All
// five passed — and then the control run (same fixture, variable UNSET) showed that board-digest
// and transcript-watch are silent EITHER WAY here: they need a board.jsonl and a Main capture
// this suite has no hermetic seam for. Their green was measuring nothing. That is the third
// measures-nothing probe this room caught in one night, so it is designed out rather than noted:
//
//   Membership in the two groups below is DERIVED at run time, never declared. Each hook is run
//   WITHOUT the variable first. If it speaks, it is PROVEN and gets the real before/after
//   assertion. If it does not, the suite cannot exercise its emit path, says so by name, and
//   falls back to lexical + placement — which is weaker, and printed as weaker.
//
// So a hook that gains a test seam is promoted automatically, and a proven hook whose fixture
// rots is caught instead of quietly demoting itself to the weak check.
//
// ASSERTIONS:
//   LEXICAL    — the source contains the guard (every hook).
//   PLACEMENT  — the guard appears before the entry call, so it cannot sit after the work.
//   BEHAVIOURAL— speaks without the variable, silent with it (proven hooks only).
//
// Run:  node consonance/hooks/dream-gate.test.js
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');

const REPO = path.resolve(__dirname, '..', '..');
const INSTALL = path.join(REPO, 'dev', 'shell', 'install.ps1');

// RED UNTIL THE SUMMARY SAYS OTHERWISE. The hooks run asynchronously, so a promise that never settles would let node end with nothing left to
// do and exit 0. The code is therefore 1 from the start, only the summary at the bottom clears it, and ending without it is said out loud.
let finished = false;
process.exitCode = 1;
process.on('exit', () => {
  if (finished) return;
  process.exitCode = 1;
  console.error('dream-gate: ENDED BEFORE ITS SUMMARY - the assertions did not all run');
});

let pass = 0;
const fails = [];
function t(name, fn) {
  try {
    fn();
    pass++;
    console.log('  ok  ' + name);
  } catch (e) {
    fails.push(`${name} — ${e.message}`);
    console.log('FAIL  ' + name);
  }
}

// ── the manifest, read from the installer that owns it ──────────────────────
// Entries under lib\ are libraries required BY a hook, not hooks the host runs. They receive no
// stdin and emit nothing, so the invariant does not apply to them; skipping is explicit here
// rather than implicit in a hand-kept list.
function manifestHooks() {
  const src = fs.readFileSync(INSTALL, 'utf8');
  const out = [];
  // Whole manifest LINES, so a line's own `Lib = $true` is visible here. Matching only the From
  // value threw that away, which is why libraries could previously be identified by nothing but a
  // `\lib\` path — a convention blind.js cannot follow, since board-digest requires it as
  // './blind.js' from the same directory (2026-08-17).
  const re = /^.*From\s*=\s*'([^']+)'.*$/gm;
  let m;
  while ((m = re.exec(src)) !== null) {
    const line = m[0];
    const rel = m[1];
    if (/^\s*#/.test(line)) continue;          // a COMMENTED entry: retired and kept verbatim (jev-flags.js, :148), installed by nothing (D273 lap 5)
    if (/\\lib\\/i.test(rel)) continue;        // path-declared library (dev\shell\lib\ambient.js)
    if (/\bLib\s*=\s*\$true\b/i.test(line)) continue; // field-declared library (blind.js)
    out.push(rel);
  }
  return out;
}

function pythonExe() {
  // Same resolution as install.ps1 (its "$py" block): never the Microsoft Store stub, which is not an interpreter.
  // 1. the first python.exe on PATH that is not under \WindowsApps\ (install.ps1's Get-Command python.exe -All);
  // D454: this step was missing, so a Python installed for all users and on PATH was never found here.
  for (const dir of String(process.env.PATH || '').split(path.delimiter)) {
    if (!dir || /\\WindowsApps(\\|$)/i.test(dir)) continue;
    const p = path.join(dir, 'python.exe');
    if (fs.existsSync(p)) return p;
  }
  // 2. else the newest %LOCALAPPDATA%\Programs\Python\Python3<digits>\python.exe, by version (install.ps1's fallback).
  const globbed = path.join(
    process.env.LOCALAPPDATA || '',
    'Programs', 'Python'
  );
  try {
    const ver = (d) => { const m = /^Python3(\d*)$/i.exec(d); return m ? (m[1] ? Number(m[1]) : 0) : -1; };
    for (const d of fs.readdirSync(globbed).filter((x) => ver(x) >= 0).sort((a, b) => ver(b) - ver(a))) {
      const p = path.join(globbed, d, 'python.exe');
      if (fs.existsSync(p)) return p;
    }
  } catch (_) {}
  return null;
}

// D454 (B, from E's stranger run, p-d454-install-E_2026-10-24.md §6): pythonExe() said "same resolution as install.ps1" and did only its second
// half (the %LOCALAPPDATA% glob), so a Python installed for all users, on PATH, made this suite throw where install.ps1 finds it.
t('D454: pythonExe() resolves as install.ps1 does: a python.exe on PATH outside \\WindowsApps\\ first, the Store stub never', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'dreamgate-py-'));
  const stub = path.join(d, 'WindowsApps'), real = path.join(d, 'Python312');
  for (const x of [stub, real]) { fs.mkdirSync(x, { recursive: true }); fs.writeFileSync(path.join(x, 'python.exe'), ''); }
  const saved = { PATH: process.env.PATH, LOCALAPPDATA: process.env.LOCALAPPDATA };
  try {
    process.env.LOCALAPPDATA = path.join(d, 'no-local-python');
    process.env.PATH = [stub, real].join(path.delimiter);
    const got = pythonExe();
    if (got !== path.join(real, 'python.exe')) throw new Error('a python.exe on PATH outside WindowsApps was not found: ' + got);
    process.env.PATH = stub;
    if (pythonExe() !== null) throw new Error('the Store stub was taken for an interpreter');
  } finally { process.env.PATH = saved.PATH; process.env.LOCALAPPDATA = saved.LOCALAPPDATA; fs.rmSync(d, { recursive: true, force: true }); }
});

const HOOKS = manifestHooks();

t('the manifest yields the hooks, and enough of them to be a real check', () => {
  // A green run over an empty set is worse than no test — the vacuity lesson from arch_test.
  if (HOOKS.length < 4) {
    throw new Error(`only ${HOOKS.length} hooks parsed from install.ps1 — the parser is broken and every assertion below is vacuous`);
  }
  for (const known of ['sessionstart-ambient.js', 'userprompt_pulse.py', 'board-digest.js']) {
    if (!HOOKS.some((h) => h.endsWith(known))) {
      throw new Error(`${known} not discovered — a silent miss reopens the hole this closes`);
    }
  }
});

// Added 2026-10-09 (D273 lap 5, pane B). install.ps1 keeps a retired entry as a COMMENT, verbatim (jev-flags.js at :148, ruling 5), and the
// line regex read it as a live hook. In the dev tree the file is still there, so this suite ran a hook nothing installs; in the consumer
// tree, where it does not ship, the suite crashed (B's parity run at 5d087a64).
t('a commented-out manifest line (a retired entry kept verbatim) is not a hook', () => {
  const commented = [...fs.readFileSync(INSTALL, 'utf8').matchAll(/^\s*#.*From\s*=\s*'([^']+)'/gm)].map((c) => c[1]);
  if (!commented.length) throw new Error('no commented manifest line found: this row checks nothing (jev-flags.js was one at :148)');
  const live = commented.filter((rel) => HOOKS.includes(rel));
  if (live.length) throw new Error(`discovered from a commented line, though nothing installs it: ${live.join(', ')}`);
});

// The entry call each hook's guard must precede — the point where work actually begins.
// The entry call each hook's guard must precede — the point where work actually begins. These
// must be unique to the CALL SITE: `resolveAmbient()` alone matched the function DEFINITION,
// which sits above the guard, and reported a correctly-placed guard as misplaced.
const ENTRY = {
  'sessionstart-ambient.js': 'const lib = resolveAmbient();',
  'userprompt_pulse.py': 'STATE = os.path.join',
  'board-digest.js': 'withStdin((input)',
  // Updated 2026-08-17 alongside transcript-watch.js moving to streaming stdin: its call site is
  // now `withStdin(main)` and the bare `\nmain();` no longer exists in the file. This one line is
  // the ONLY real content of the held branch's copy of this file — the copy itself was DROPPED,
  // because it predates ce02d5a and carries no sourced-stop entry, so landing it verbatim would
  // have deleted that entry and re-created the day-long red that ce02d5a fixed. Ported by hand
  // rather than checked out, on pane B's finding.
  'transcript-watch.js': 'withStdin(main)',
  'dream-watch.js': 'if (require.main === module)',
  // Unique to the CALL SITE, not the definition: ferry-watch defines `function main()` above the
  // guard and calls it at the bottom, so matching the bare name would compare the guard against
  // the definition and report a correctly-placed guard as misplaced - the exact trap the comment
  // above this table records.
  'ferry-watch.js': 'try { main(); }',
  // Added 2026-08-24 with dispatch-gate.js itself. Call site, not definition, for the reason the
  // header of this table records: `function main()` is declared above the guard.
  'dispatch-gate.js': 'try { main(); }',
  // Added 2026-08-24 with carrier-drift-watch.js itself, in the same change as its install.ps1
  // manifest entry. Landing the manifest line without this one is the guard-census failure in
  // miniature: the roster is discovered and this table is hand-kept, so the suite would have
  // gone red on a hook that was fine. Call site, not definition, per this table's header.
  'carrier-drift-watch.js': 'try { main(); }',
  // Added 2026-10-01 (D203) with second-reader.js, in the same change as its install.ps1 entry: the roster is discovered, this table is hand-kept.
  // Call site, not definition, per this table's header.
  'second-reader.js': 'try { main(); }',
  // Added 2026-11-03 (D631) with second-reader-note.js, in the same change as its install.ps1 entry. Call site, not definition, per this table's header.
  'second-reader-note.js': 'main().then(',
  // Added 2026-10-02 (D212) with sources-gate.js, in the same change as its install.ps1 entry. Call site, not definition, per this table's header.
  'sources-gate.js': 'try { main(); }',
  // ring-status.js (L304) had a row here; it was removed at D698 (L309, 2026-12-06), and its row with it.
  // Added 2026-10-08 (D273) for push-gate.js, delete-gate.js and ask-ending.js: all three were registered in install.ps1 with no row here, and this suite
  // refused them by name ("add one rather than skipping"): the roster is discovered and this table is hand-kept, the seam its header describes. Each hook
  // already has the CONSONANCE_DREAM guard at the top of the file (push-gate.js:25, delete-gate.js:24, ask-ending.js:18), above `function main()` and above
  // the call site, which is the entry marker; `try { main(); }` is on one line in each, under require.main. Call site, not definition, per this table's header.
  'push-gate.js': 'try { main(); }',
  'delete-gate.js': 'try { main(); }',
  'ask-ending.js': 'try { main(); }',
  // address-gate.js: the guard is the first statement after 'use strict'; call site, not definition, per this table's header.
  'address-gate.js': 'try { main(); }',
  // Added 2026-10-09 (D281) with release-chime.js, in the same change as its install.ps1 entry: the CONSONANCE_DREAM guard is at the top of the file, above `function main()` and above the
  // call site, which is the entry marker (`try { main(); }` on one line under require.main). Call site, not definition, per this table's header.
  'release-chime.js': 'try { main(); }',
  // Added 2026-11-13 (Lap W, W3, pane P) with sessionstart-body.js, in the same change as its install.ps1 entry: the CONSONANCE_DREAM guard is the first
  // statement, above `function main()` and above the call site, which is the entry marker (`try { main(); }` on one line under require.main).
  'sessionstart-body.js': 'try { main(); }',
  // Added 2026-12-02 (D689, pane C) with sessionstart-pinned.js, in the same change as its install.ps1 entry: the guard is the first statement, above
  // the call site, which is the entry marker (`try { main(); }` on one line under require.main).
  'sessionstart-pinned.js': 'try { main(); }',
  // Added 2026-11-13 (Lap W, W4, pane P) with wake-gate.js, in the same change as its install.ps1 entry: the guard is the first statement, above the
  // call site, which is the entry marker (`try { main(); }`, under require.main beside the --replay branch).
  'wake-gate.js': 'try { main(); }',
  // Added 2026-12-02 (D688, pane C) with tier-gate.js, in the same change as its install.ps1 entry: the CONSONANCE_DREAM guard is above `function main()`
  // and above the call site, which is the entry marker (`try { main(); }` on one line under require.main).
  'tier-gate.js': 'try { main(); }',
  // Added 2026-12-14 (L363, pane O) with seal-reminder.js, in the same change as its install.ps1 entry; this suite refused it by name on the first run.
  // The CONSONANCE_DREAM guard is the first statement after 'use strict', above the call site, which is the entry marker (`try { main(); }` under require.main).
  'seal-reminder.js': 'try { main(); }',
  // Added 2026-12-05 (L299, pane P, landing O's and E's gates) with fetch-foreground.js and send-gate.js, in the same change as their install.ps1 entries;
  // this suite refused both by name on the first run. The CONSONANCE_DREAM guard is the first statement in each (fetch-foreground.js:19, send-gate.js:35),
  // above `function main()` and above the call site, which is the entry marker (`try { main(); }` under require.main). Call site, not definition.
  // fetch-foreground.js was removed at D698 (L309, 2026-12-06), and its row with it.
  'send-gate.js': 'try { main(); }',
  // Added 2026-12-14 (L370 piece 1, pane E) with graph-write-gate.js, in the same change as its install.ps1 entry. The CONSONANCE_DREAM guard is the first
  // statement after 'use strict', above the call site, which is the entry marker (`try { main(); }` under require.main).
  'graph-write-gate.js': 'try { main(); }',
  // Added 2026-12-20 (D752, pane A): log-trim.js was registered in install.ps1 at D738 with no row here, and this suite refused it by name. Call site,
  // not definition: `function main()` is at :179 and the call is `try { main(); }` under require.main at :191. Its CONSONANCE_DREAM guard is at
  // :28, above both.
  'log-trim.js': 'try { main(); }',
  // Added 2026-12-21 (L395, pane A's readguard, landed by Harmonia) with reread-guard.js, in the same change as its install.ps1 entry; this
  // suite refused it by name. Call site, not definition: `try { main(); }` under require.main.
  'reread-guard.js': 'try { main(); }',
  // Added 2026-12-22 (pane P) with leads-lock.js, in the same change as its install.ps1 entry. The CONSONANCE_DREAM guard is above every require,
  // `function main()` and the call site, which is the entry marker (`try { main(); }` under require.main). Call site, not definition.
  'leads-lock.js': 'try { main(); }',
  // Added 2026-12-24 (pane B's hook, landed by Harmonia) with bench-cue.js, in the same change as its install.ps1 entry. The CONSONANCE_DREAM guard is the
  // first statement after 'use strict', above `function main()` and the call site, which is the entry marker (`try { main(); }` under require.main).
  'bench-cue.js': 'try { main(); }',
  // Added 2026-12-26 (D947, pane A) with test-gate.js (D927), which install.ps1 registers. The CONSONANCE_DREAM guard is at :17, above `function main()` and the call
  // site, which is the entry marker (`try { main(); }` under require.main). Call site, not definition.
  'test-gate.js': 'try { main(); }',
  // Added 2026-10-03 (D218) with reply-slot.js, in the same change as its install.ps1 entry. Call site, not definition, per this table's header.
  'reply-slot.js': 'try { main(); }',
  // Added 2026-09-06 with the ready stamp's two hooks (P-READY-SIGNAL), in the same change as
  // their install.ps1 manifest entries — this suite refused them by name on the first run, which
  // is the roster-discovered/table-hand-kept seam working exactly as its header describes. Both
  // files are ten lines and their entry point is the require of the shared lib: nothing is read,
  // written or resolved before it, so the guard above it guards everything.
  'ready-stop.js': "const ready = require(path.join(SHELL_DIR, 'lib', 'ready.js'));",
  'ready-prompt.js': "const ready = require(path.join(SHELL_DIR, 'lib', 'ready.js'));",
  // Added 2026-08-18 with precompact-preserve.js itself. Call site, not definition: `function
  // main()` is declared above the guard and invoked at the bottom under require.main, so the
  // bare name would compare the guard against the definition — the trap this table's header
  // records twice already.
  'precompact-preserve.js': 'if (require.main === module) main();',
  // Added 2026-09-23 with jev-flags.js's install.ps1 manifest entry (L089), in the same change, by this table's own rule.
  // Call site, not definition: the guard is the first line of `function main()`, declared above, and the only work at
  // load is requires and function definitions — the call at the bottom is where it begins.
  'jev-flags.js': 'try { text = main(); }',
  // Call site, not definition, same trap as the entries above.
  'sessionstart-state.js': 'if (require.main === module) main();',
  // Same call-site-not-definition shape as ferry-watch: `function main()` is defined at :208, well
  // above the guard, and the call sits at the bottom. Added 2026-08-16 — sourced-stop.js shipped
  // 2026-08-15 (d29d31e) and the HOOKS roster discovers files automatically while this table is
  // hand-maintained, so the suite went red the moment the hook landed and stayed red for a day.
  // That is the table working as designed: it refused to skip what it could not check.
  'sourced-stop.js': 'try { main(); }',
  // Added 2026-11-21 (L213) with usage-ledger.js's install.ps1 manifest entry, in the same change, by this table's own rule. Call site, not definition:
  // the guard is at the top, above `function main()`, and the call is `if (require.main === module) main();` at the bottom.
  'usage-ledger.js': 'if (require.main === module) main();',
  // Added 2026-11-21 (L214) with model-switch-note.js's install.ps1 manifest entry, same shape: guard at the top, call site `if (require.main === module) main();` at the bottom.
  'model-switch-note.js': 'if (require.main === module) main();',

  // Added 2026-08-17, and the reason is the same one the sourced-stop comment above records, at a
  // larger scale. install.ps1's manifest grew from 8 files to 22 that morning: NINE hooks were
  // running on the machine, registered in settings.json, and present in no repository at all —
  // including l3-overseer.js, which writes the arc-perceptions, and precompact.js, which writes
  // the keeper's checkpoints. This table discovers from the manifest, so those files had never
  // been inside the gate. The moment they entered it, it failed, correctly, on three counts:
  // l3-overseer.js carried NO CONSONANCE_DREAM GUARD AT ALL and demonstrably "spoke to a dream".
  //
  // The invariant was not new and the violation was not new. Only the visibility was. A file
  // outside the manifest is outside every check the manifest drives, which is a second, quieter
  // reason an unmanaged file is worse than a wrong one.
  //
  // Call site, not definition, per the trap this table already documents twice: findings-return
  // defines `function main()` at :171 and calls it at :275; l3-overseer defines at :112, calls at
  // :161 with a bare `main();` that the guard now precedes.
  'findings-return.js': 'try { main(); }',
  'l3-overseer.js': 'main();',
  'l2-overseer.js': 'main();',
  'session-start.js': 'main();',
  'userprompt-submit.js': 'main();',
  'stop.js': 'main();',
  'session-end.js': 'main();',
  // precompact.js has no main() at all — it is a flat top-to-bottom script, so "where work begins"
  // is the first statement that touches the world: reading stdin. Marker chosen for the call site
  // for the same reason as ferry-watch above.
  'precompact.js': 'fs.readFileSync(0, "utf8")',
};

// A FRESH DATA DIR PER RUN, for two reasons found the hard way. dream-watch is stateful — it has
// a reason-keyed cooldown — so the control run stamped the state and the very next run went
// silent, which the suite then read as "cannot be exercised". A stale-by-one-run classification
// would have flapped forever. And the state it stamped was the LIVE one: a test with a side
// effect on the instrument it is testing. Hooks that honour CONSONANCE_DATA (dream-watch.js:256)
// are isolated by this; the ones that don't are unaffected either way.
// PER INVOCATION, not per suite: the control runs each hook ungated TWICE (once to classify, once
// to prove the fixture still works), and one shared dir would put the second call inside the
// cooldown the first one stamped — reporting a rotted fixture that is fine.
// The runs overlap, so each has its own instances folder too: a run's folder holds data/ and instances/, and no two runs share either.
const scratch = require('../tools/scratch.js');
const tmpDirs = [];

const MAIN_SID = '0c0c0c0a-0000-4000-8000-000000000a01';

// Enough of a bed for every hook to REACH its emit path. Without this, board-digest and
// transcript-watch were silent with or without the variable, so their spawn assertion proved
// nothing and the gate on the two hooks the gate most exists for rested on a text search.
// board-digest needs a board with other panes' turns from today; transcript-watch needs Main's
// capture to contain the survey marker.
function seedBed(dataDir) {
  const now = Date.now();
  fs.writeFileSync(
    path.join(dataDir, 'board.jsonl'),
    [
      { pane: 'aaaaaaaa-1111-4000-8000-000000000001', role: 'user', text: 'a prompt from another pane', ts: now - 60_000 },
      { pane: 'aaaaaaaa-1111-4000-8000-000000000001', role: 'assistant', text: 'a reply long enough to count as a report rather than tool narration, said by a pane that is not the reader', ts: now - 30_000 },
    ].map((o) => JSON.stringify(o)).join('\n') + '\n'
  );
  const caps = path.join(dataDir, 'captures');
  fs.mkdirSync(caps, { recursive: true });
  fs.writeFileSync(
    path.join(caps, `${MAIN_SID}.log`),
    'some pane output\r\nCan Anthropic look at your session transcript to improve Claude?\r\nmore output\r\n'
  );
}

// A SMALL ROOM FOR THE TWO HOOKS THAT WORK ON A WHOLE CHECKOUT. carrier-drift-watch scans one and precompact runs its checkpoint.py --write.
// Unseamed, both resolve ~/.consonance.json's room_path, so this suite scanned the machine's LIVE checkout (over ten seconds a run) and
// overwrote its CHECKPOINT.md on every run. Here they get this tree's own copies of the same scripts in an otherwise empty room, where the
// real registry's named files are missing, so carrier-drift is always red and always has something to say, whatever state the checkout is in.
// A script this tree does not ship is not copied: its hook is then silent and is listed as unproven, like any other.
const ROOM_FILES = ['consonance/tools/carrier-drift.js', 'consonance/tools/carrier-drift.registry.json', ['exo_memory', 'loop', 'checkpoint.py'].join('/')];   // joined: checkpoint.py ships, but the consumer build reports a literal path into that folder as dangling
function seedRoom(runDir) {
  const room = path.join(runDir, 'room'), home = path.join(runDir, 'home');
  for (const rel of ROOM_FILES) {
    const from = path.join(REPO, rel), to = path.join(room, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    if (fs.existsSync(from)) fs.copyFileSync(from, to);
  }
  const boot = path.join(room, 'exo_memory', 'BOOT.md');
  fs.writeFileSync(boot, '# a fixture room\n');
  fs.mkdirSync(home, { recursive: true });
  fs.writeFileSync(path.join(home, '.consonance.json'), JSON.stringify({ room_path: boot, data_dir: path.join(runDir, 'data') }));
  return { room, home };
}
const ROOM_ENV = {
  'carrier-drift-watch.js': (r) => ({ CARRIER_DRIFT_REPO: r.room }),
  'precompact.js': (r) => ({ USERPROFILE: r.home, HOME: r.home }),   // its only seam is the home folder the config is read from
};

// One child run. Resolves to its trimmed stdout; rejects, as execFileSync threw, when it cannot start, exits nonzero or dies on a signal.
async function runHook(abs, withGate) {
  const exe = abs.endsWith('.py') ? pythonExe() : process.execPath;
  if (!exe) throw new Error('no python.exe found outside the Store stub (neither on PATH nor under %LOCALAPPDATA%\\Programs\\Python); Python is a prerequisite (consonance/GUIDE.md), so install it, then this suite can verify the pulse gate');
  const runDir = scratch.mkdtemp('dreamgate-data-');
  tmpDirs.push(runDir);
  const instances = path.join(runDir, 'instances'), dataDir = path.join(runDir, 'data');
  const cwd = path.join(instances, 'sibling-gate-test');
  fs.mkdirSync(cwd, { recursive: true });
  fs.mkdirSync(dataDir);
  seedBed(dataDir);
  const env = {
    ...process.env,
    CONSONANCE_INSTANCES: instances,
    CONSONANCE_DATA: dataDir,
    // D098: the dev/shell hooks isolate through their own seam now; without this they write the real ~/.claude/shell.
    CONSONANCE_SHELL_DIR: dataDir,
    CONSONANCE_WATCH_STATE: path.join(dataDir, 'watch-state.json'),
  };
  const roomEnv = ROOM_ENV[path.basename(abs)];
  if (roomEnv) Object.assign(env, roomEnv(seedRoom(runDir)));
  if (withGate) env.CONSONANCE_DREAM = '1';
  else delete env.CONSONANCE_DREAM;
  return new Promise((resolve, reject) => {
    const child = execFile(exe, [abs], { encoding: 'utf8', env }, (err, stdout, stderr) => {
      if (stderr) process.stderr.write(stderr);   // as execFileSync did
      if (err) reject(err); else resolve(stdout.trim());
    });
    // A gated hook exits before it reads stdin, so the write can fail; the exit code and stdout are what judge the run.
    child.stdin.on('error', () => {});
    child.stdin.end(JSON.stringify({ cwd, session_id: '0c0c0c0a-0000-4000-8000-000000000a01', source: 'startup' }));
  });
}

// EVERY CHILD RUN HAPPENS HERE, AND NOTHING IS JUDGED HERE. Up to CONCURRENCY hooks at once; one hook's own runs stay in order: ungated, then
// (only if it spoke) gated, then ungated again. A run that failed is kept as its error and rethrown where the assertions read it.
const CONCURRENCY = 6;
const settle = (p) => p.then((out) => () => out, (err) => () => { throw err; });
async function runAll() {
  const runs = new Map();
  const queue = [...HOOKS];
  const worker = async () => {
    for (let rel; (rel = queue.shift()) !== undefined;) {
      const abs = path.join(REPO, rel);
      const r = { control: await settle(runHook(abs, false)) };
      runs.set(rel, r);
      let spoke = false;
      try { spoke = r.control() !== ''; } catch (_) { /* reported in manifest order below */ }
      if (!spoke) continue;
      r.gated = await settle(runHook(abs, true));
      r.again = await settle(runHook(abs, false));
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return runs;
}

// MATCH THE STATEMENT, NEVER THE WORD — and match it in CODE, not in prose.
//
// Three rounds got this here, and the history is the argument for the current shape:
//   1. Grepping for "CONSONANCE_DREAM" passed on the gate's own COMMENT. Deleting the real guard
//      from board-digest left the suite fully green on an ungated hook.
//   2. Anchoring the statement at line start fixed the `//` form — and Bravo falsified it with a
//      `/* */` block, whose interior lines have no prefix to break the anchor. Same hole, one
//      syntax over. Chasing comment syntaxes is the wardrobe problem: there is always one more.
//   3. So comments are REMOVED before matching, which kills the whole family at once, and the
//      formatting anchor is then unnecessary — which also fixes the false negative Bravo found,
//      where the idiomatic `if (...) {\n  process.exit(0);\n}` gated perfectly and FAILED two
//      assertions. A test that fails on correct code teaches people to weaken it, and the natural
//      weakening is to drop the anchor, which reopens (1). Removing the anchor deliberately is
//      better than having it removed under time pressure.
//
// HONEST BOUND: stripComments is a lexer's job done with regexes. It does not understand strings,
// so a `/*` inside a string literal would confuse it. Nothing in these five files does that, and
// the failure direction is safe — a mangled source loses the guard and FAILS, rather than passing.
function stripComments(src, ext) {
  if (ext === '.py') return src.replace(/(^|\n)\s*#[^\n]*/g, '$1');
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\n)\s*\/\/[^\n]*/g, '$1');
}

// The guard in either accepted shape: one-liner, or `if (...) { … process.exit(0); }`. No
// line-start anchor — comments are gone by the time this runs, so indentation proves nothing.
const GUARD = {
  '.js': /if \(process\.env\.CONSONANCE_DREAM\)\s*\{?\s*process\.exit\(0\)\s*;/,
  '.py': /if os\.environ\.get\(["']CONSONANCE_DREAM["']\)\s*:\s*(?:\r?\n)?\s*raise SystemExit\(0\)/,
};

function guardAt(abs, src) {
  const ext = path.extname(abs);
  const re = GUARD[ext];
  if (!re) throw new Error(`no guard pattern registered for ${ext} files`);
  const m = re.exec(stripComments(src, ext));
  return m ? m.index : -1;
}

const unproven = [];

async function main() {
const runs = await runAll();

for (const rel of HOOKS) {
  const abs = path.join(REPO, rel);
  const name = path.basename(rel);

  t(`${name}: the guard is in the source`, () => {
    const src = fs.readFileSync(abs, 'utf8');
    if (guardAt(abs, src) < 0) {
      throw new Error('no executable CONSONANCE_DREAM guard — a hook the dream runner cannot switch off');
    }
  });

  t(`${name}: the guard precedes the entry point`, () => {
    // Both indices must come from the SAME string. guardAt searches the comment-stripped source,
    // so the entry marker has to be located there too — mixing a stripped index with a raw one
    // compares two different coordinate systems and silently reports nonsense.
    const src = stripComments(fs.readFileSync(abs, 'utf8'), path.extname(abs));
    const entry = ENTRY[name];
    if (!entry) throw new Error(`no entry marker registered for ${name} — add one rather than skipping`);
    const at = guardAt(abs, fs.readFileSync(abs, 'utf8'));
    const work = src.indexOf(entry);
    if (work < 0) throw new Error(`entry marker ${JSON.stringify(entry)} not found — it moved; fix this map`);
    if (!(at >= 0 && at < work)) {
      throw new Error('the guard sits at or after the entry point, so the work runs before it');
    }
  });

  // The control decides which check this hook gets. It is run FIRST, on purpose.
  const { control, gated: gatedRun, again } = runs.get(rel);
  let speaksUngated;
  try { speaksUngated = control() !== ''; } catch (e) {
    // Not silence: a hook that could not run is a failure, never an unproven hook.
    t(`${name}: the ungated control run exits cleanly`, () => { throw e; });
    continue;
  }
  if (!speaksUngated) {
    unproven.push(name);
    continue;
  }

  t(`${name}: speaks without the variable, silent with it`, () => {
    const gated = gatedRun();
    if (gated !== '') throw new Error(`spoke to a dream: ${gated.slice(0, 160)}`);
    if (again() === '') {
      throw new Error('no longer speaks ungated — the fixture rotted and this assertion went vacuous');
    }
  });
}

t('the runner sets the variable it asks the hooks to honour', () => {
  // The gate has two halves and neither is worth anything alone. Tested here rather than in the
  // PowerShell, because the PowerShell has no suite and this is the half that can silently rot.
  const runner = fs.readFileSync(path.join(REPO, 'dev', 'dream', 'dream_cycle.ps1'), 'utf8');
  if (!/\$env:CONSONANCE_DREAM\s*=\s*"1"/.test(runner)) {
    throw new Error('dream_cycle.ps1 does not set CONSONANCE_DREAM — every hook gate is dead code');
  }
  if (!/Remove-Item\s+Env:\\CONSONANCE_DREAM/.test(runner)) {
    throw new Error('the runner never clears CONSONANCE_DREAM — a -SyncOnly or attended run could leak it');
  }
  // It must wrap the claude invocation, not the whole script: set before, cleared after.
  const setAt = runner.indexOf('$env:CONSONANCE_DREAM = "1"');
  const callAt = runner.indexOf('& $claude -p');
  const clearAt = runner.indexOf('Remove-Item Env:\\CONSONANCE_DREAM');
  if (!(setAt < callAt && callAt < clearAt)) {
    throw new Error('the variable does not bracket the claude call (set -> invoke -> clear)');
  }
});

for (const d of tmpDirs) {
  try { fs.rmSync(d, { recursive: true, force: true }); } catch (_) {}
}

// Never let partial coverage read as full coverage. This prints every time, not only on failure.
if (unproven.length) {
  console.log(
    `\n  NOT BEHAVIOURALLY PROVEN (${unproven.length}/${HOOKS.length}): ${unproven.join(', ')}\n` +
      '  These are silent in this fixture with OR without the variable — they need a board.jsonl\n' +
      '  and a Main capture that this suite has no hermetic seam for, so their emit path is never\n' +
      '  reached and a green spawn would measure nothing. Covered by lexical + placement only,\n' +
      '  which is weaker. Give either hook a CONSONANCE_DATA seam (dream-watch.js:256 is the\n' +
      '  pattern) and it promotes itself here with no edit to this file.'
  );
}

console.log(`\ndream-gate: ${pass} passed, ${fails.length} failed`);
if (fails.length) {
  for (const f of fails) console.log('  FAIL  ' + f);
}
finished = true;
process.exitCode = fails.length ? 1 : 0;
}

main().catch((e) => { console.error(e); process.exit(1); });
