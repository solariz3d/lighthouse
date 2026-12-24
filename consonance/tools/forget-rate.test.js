// forget-rate.test.js — P-UNIVERSE clause 2 for forget-rate.js: demonstrate a POSITIVE.
//
// WHY A FIXTURE AND NOT THE REPO. forget-rate's whole finding is that this corpus has never
// forgotten anything: run against `exo_memory/` it prints zero, all-time, and a tool that prints
// zero over a corpus containing no positives is INDISTINGUISHABLE FROM A TOOL THAT CANNOT FIRE.
// That is turn-scan v1's defect exactly ("8,065 rows seen · 0 skipped", every word true, the
// instrument structurally incapable of firing — `universe-print.test.js`). So the positives are
// built here, in a throwaway git repo, and the tool must find every one of them.
//
// THE ABUSE CONDITION, and it is the reason the fixture looks the way it does. Clause 2 is
// satisfiable dishonestly by planting a positive drawn from the DETECTOR'S OWN UNIT — a specimen
// shaped like what the tool already looks for. So every positive below is constructed from the
// PHENOMENON'S definition — "a file a seat could read on the path, and now cannot" — and two of
// them are built specifically to be invisible to the mechanisms the tool leans on:
//
//   demoted.md    moved to attic/ by DELETE-PLUS-ADD, no `git mv`, so there is no rename link.
//                 This is not a hypothetical: `attic/the_night_skeleton.md`, the only real
//                 demotion in the repo's history, entered exactly this way.
//   born-died.md  created AND demoted inside the window, so it is in neither endpoint's tree and
//                 a START-vs-END set difference cannot see it. A working forgetting organ would
//                 produce this shape more often than any other.
//
// AND THE NEGATIVE THAT MATTERS MOST is `churned.md`: a file that loses more lines than any
// departure below, and must appear ONLY in churn. That is the chair's question in one assertion —
// deletion-as-editing must never score as forgetting — and it is the failure that satisfied
// registration 44's falsifier within four hours of it being written.
//
// NOT COVERED, stated because an unprinted scope is the same defect one level up: the real
// `exo_memory/` history is exercised only by the three all-time assertions at the bottom, which
// pin the current answer (zero departures, one similarity-only rename) so that a future demotion
// or a broken classifier changes a test rather than a paragraph. Nothing here runs `--json`.

'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');

let pass = 0, fail = 0;
function test(name, fn) {
  try { fn(); console.log(`  ok   ${name}`); pass++; }
  catch (e) { console.log(`  FAIL ${name}\n       ${e.message}`); fail++; }
}

const TOOL = path.join(__dirname, 'forget-rate.js');
const tmp = require('./scratch.js').mkdtemp('forget-rate-');

function git(repo, args) {
  return execFileSync('git', args, { cwd: repo, encoding: 'utf8' });
}
function write(repo, rel, body) {
  const full = path.join(repo, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, body);
}
function run(repo, args, env) {
  const r = spawnSync(process.execPath, [TOOL].concat(args), {
    encoding: 'utf8',
    env: Object.assign({}, process.env, { FORGET_RATE_REPO: repo }, env || {}),
  });
  return { out: (r.stdout || '') + (r.stderr || ''), code: r.status };
}

/* A fixture whose reading-path rule is authorised by a stand-in main.rs, so the test never depends
 * on the real one and a change to the real one cannot silently turn these green. */
function fixture() {
  const repo = fs.mkdtempSync(path.join(tmp, 'repo-'));
  git(repo, ['init', '-q']);
  git(repo, ['config', 'user.email', 'fixture@test']);
  git(repo, ['config', 'user.name', 'fixture']);

  // START — five files on the reading path, plus one off it.
  write(repo, 'exo_memory/loop/stays.md', 'a\nb\nc\n');
  write(repo, 'exo_memory/loop/churned.md', ['1','2','3','4','5','6','7','8','9','10'].join('\n') + '\n');
  write(repo, 'exo_memory/loop/deleted.md', 'gone forever\n');
  write(repo, 'exo_memory/loop/demoted.md', 'ore, not a cue\n');
  write(repo, 'exo_memory/loop/renamed.md', 'same bytes, new path\n');
  write(repo, 'exo_memory/loop/notes.json', '{}\n');
  git(repo, ['add', '-A']);
  git(repo, ['commit', '-qm', 'start']);
  const start = git(repo, ['rev-parse', 'HEAD']).trim();

  // A file born inside the window — invisible to a START-vs-END set difference.
  write(repo, 'exo_memory/loop/born-died.md', 'lived one commit\n');
  git(repo, ['add', '-A']);
  git(repo, ['commit', '-qm', 'born']);

  // END — the four events, plus the two controls.
  fs.unlinkSync(path.join(repo, 'exo_memory/loop/deleted.md'));

  // DEMOTED, done as delete-plus-add so no rename link exists to follow. Byte-identical.
  const ore = fs.readFileSync(path.join(repo, 'exo_memory/loop/demoted.md'));
  fs.unlinkSync(path.join(repo, 'exo_memory/loop/demoted.md'));
  write(repo, 'exo_memory/attic/demoted.md', ore.toString());

  const born = fs.readFileSync(path.join(repo, 'exo_memory/loop/born-died.md'));
  fs.unlinkSync(path.join(repo, 'exo_memory/loop/born-died.md'));
  write(repo, 'exo_memory/attic/born-died.md', born.toString());

  // RENAMED on the path, byte-identical — must NOT count as forgetting.
  const same = fs.readFileSync(path.join(repo, 'exo_memory/loop/renamed.md'));
  fs.unlinkSync(path.join(repo, 'exo_memory/loop/renamed.md'));
  write(repo, 'exo_memory/loop/renamed-to.md', same.toString());

  // CHURN — loses six lines, more than any departure, and stays on the path.
  write(repo, 'exo_memory/loop/churned.md', '1\n2\n3\n4\n');

  write(repo, 'exo_memory/loop/arrived.md', 'new\n');
  git(repo, ['add', '-A']);
  git(repo, ['commit', '-qm', 'end']);

  // The authority the tool greps for the rule.
  const rs = path.join(repo, 'main.rs');
  fs.writeFileSync(rs, 'if q.file_name().and_then(|x| x.to_str()) == Some("attic") { continue; }\n' +
                       'q.extension().and_then(|x| x.to_str()) == Some("md")\n');
  return { repo, start, rs };
}

const F = fixture();
// Seven tests read different lines of the SAME report: same repo, same window, same authority, and nothing
// touches the fixture in between. So the tool runs once and they share its output.
let baseRun = null;
const base = () => baseRun || (baseRun = run(F.repo, ['--from', F.start], { FORGET_RATE_MAIN_RS: F.rs }));

console.log('forget-rate.test.js');

// ---- clause 2: the positives ------------------------------------------------------------------

test('a deleted file is reported as DELETED', () => {
  const { out } = base();
  assert.ok(/DELETED\s+1/.test(out), 'expected DELETED 1\n' + out);
  assert.ok(out.includes('exo_memory/loop/deleted.md'), 'deleted.md not named\n' + out);
});

test('a file moved to attic/ WITHOUT a rename link is reported as DEMOTED', () => {
  const { out } = base();
  assert.ok(out.includes('exo_memory/loop/demoted.md  ->  exo_memory/attic/demoted.md'),
            'demotion not detected via blob identity\n' + out);
});

test('a file BORN and demoted inside the window is still caught', () => {
  const { out } = base();
  assert.ok(out.includes('exo_memory/loop/born-died.md'),
            'a file absent from both endpoint trees was missed\n' + out);
});

test('the departures total counts deletions and demotions and nothing else', () => {
  const { out } = base();
  const m = out.match(/FORGOTTEN\s+(\d+) files/);
  assert.ok(m, 'no FORGOTTEN line\n' + out);
  assert.strictEqual(m[1], '3', 'expected 3 forgotten (deleted + 2 demoted)\n' + out);
});

// ---- the negative the chair asked for ---------------------------------------------------------

test('CHURN never counts as forgetting, however many lines it removes', () => {
  const { out } = base();
  const dep = out.slice(out.indexOf('DEPARTURES'), out.indexOf('CHURN'));
  assert.ok(!dep.includes('churned.md'),
            'a file that only lost lines was reported as a departure\n' + dep);
  assert.ok(/cumulative, survivors\s+\+\d+ \/ -6\b/.test(out),
            'the six churned lines are not in the survivor churn row\n' + out);
});

test('a rename that stays on the path is reported as still readable, not as forgetting', () => {
  const { out } = base();
  assert.ok(out.includes('exo_memory/loop/renamed.md  ->  exo_memory/loop/renamed-to.md'),
            'rename not resolved\n' + out);
  const rn = out.match(/RENAMED\s+(\d+)/);
  assert.strictEqual(rn[1], '1', 'expected RENAMED 1\n' + out);
});

// ---- clause 1: the universe -------------------------------------------------------------------

test('a deliberately hidden item appears in the SKIPPED count with the rule that skipped it', () => {
  const { out } = base();
  assert.ok(/not \.md \(the shelf loads \.md only\)/.test(out),
            'notes.json is not accounted for in the skipped breakdown\n' + out);
  assert.ok(/under attic\//.test(out), 'attic files are not accounted for\n' + out);
});

test('the universe changes when pointed at a DIFFERENT authority', () => {
  // The smallest available proof that the rule is read rather than recited: break the authority
  // and the tool must refuse rather than fall back to the rule written in its own source.
  const broken = path.join(tmp, 'broken.rs');
  fs.writeFileSync(broken, '// an authority that no longer says what it said\n');
  const { out, code } = run(F.repo, ['--from', F.start], { FORGET_RATE_MAIN_RS: broken });
  assert.ok(out.includes('UNIVERSE: UNKNOWN'), 'expected UNKNOWN, got\n' + out);
  assert.ok(!/FORGOTTEN/.test(out), 'reported a rate from an unauthorised rule\n' + out);
  assert.strictEqual(code, 3, 'expected exit 3');
});

test('an unreadable authority does NOT fall back to a built-in rule', () => {
  const { out } = run(F.repo, ['--from', F.start],
                      { FORGET_RATE_MAIN_RS: path.join(tmp, 'does-not-exist.rs') });
  assert.ok(out.includes('UNIVERSE: UNKNOWN'), 'a missing authority produced a number\n' + out);
});

// ---- the negative control ---------------------------------------------------------------------

test('an empty window reports nothing at all', () => {
  const { out } = run(F.repo, ['--from', 'HEAD', '--to', 'HEAD'], { FORGET_RATE_MAIN_RS: F.rs });
  assert.ok(/FORGOTTEN\s+0 files/.test(out), 'a zero-length window found departures\n' + out);
});

// ---- D083: a departed file's BYTES survive a merge whose first parent never had it ---------------
//
// B found it (handback/p-six-reds-B_2026-09-19.md §2.4): `lastBlob` ran `git rev-list <to> -- <path>` without
// --full-history. At a merge that is TREESAME to its first parent for that path — a line that never held the file —
// history simplification follows only that parent, the path's whole history vanishes, lastBlob returns null, and the
// departure is counted with 0 bytes (exo_memory/astra/SHELL.md: 0 B at HEAD, 161,665 B at e5e1eeb~1). The DIRECTORY log
// that finds the departure still follows both parents (the side line touches exo_memory/ too), which is why the count
// stayed right while the bytes went wrong. This fixture is that shape and nothing else.

function mergeFixture() {
  const repo = fs.mkdtempSync(path.join(tmp, 'merge-'));
  git(repo, ['init', '-q']);
  git(repo, ['config', 'user.email', 'fixture@test']);
  git(repo, ['config', 'user.name', 'fixture']);
  git(repo, ['checkout', '-q', '-b', 'main']);
  write(repo, 'exo_memory/loop/keep.md', 'base\n');
  git(repo, ['add', '-A']);
  git(repo, ['commit', '-qm', 'base']);
  const start = git(repo, ['rev-parse', 'HEAD']).trim();
  git(repo, ['branch', 'side']);
  // main: the file is born, then deleted — both inside the window.
  write(repo, 'exo_memory/loop/gone.md', 'x'.repeat(1500) + '\n');   // 1,501 bytes
  git(repo, ['add', '-A']);
  git(repo, ['commit', '-qm', 'born on main']);
  fs.unlinkSync(path.join(repo, 'exo_memory/loop/gone.md'));
  // A SURVIVING change on main too, so the merge is NOT treesame for exo_memory/ as a whole and the directory log
  // follows both parents, as it does in the real repo. Without it (the first draft) the directory log lost the file as
  // well and the test went red for "not found" — a different defect shape from the one being fixed.
  write(repo, 'exo_memory/loop/main-kept.md', 'survives on main\n');
  git(repo, ['add', '-A']);
  git(repo, ['commit', '-qm', 'deleted on main']);
  // side: its own edit under exo_memory/, then it merges main — FIRST PARENT side, which never held gone.md.
  git(repo, ['checkout', '-q', 'side']);
  write(repo, 'exo_memory/loop/side.md', 'side work\n');
  git(repo, ['add', '-A']);
  git(repo, ['commit', '-qm', 'side work']);
  git(repo, ['merge', '-q', '--no-ff', '--no-edit', 'main']);
  const rs = path.join(repo, 'main.rs');
  fs.writeFileSync(rs, 'if q.file_name().and_then(|x| x.to_str()) == Some("attic") { continue; }\n' +
                       'q.extension().and_then(|x| x.to_str()) == Some("md")\n');
  return { repo, start, rs };
}

test('a file deleted before a merge whose first parent never had it still reports its BYTES (not 0)', () => {
  const M = mergeFixture();
  // the fixture's premise, checked rather than assumed: plain rev-list loses the path, --full-history keeps it
  assert.strictEqual(git(M.repo, ['rev-list', 'HEAD', '--', 'exo_memory/loop/gone.md']).trim(), '',
                     'FIXTURE: history simplification no longer drops the path — the shape is not reproduced');
  assert.notStrictEqual(git(M.repo, ['rev-list', '--full-history', 'HEAD', '--', 'exo_memory/loop/gone.md']).trim(), '');
  const { out } = run(M.repo, ['--from', M.start, '--to', 'HEAD'], { FORGET_RATE_MAIN_RS: M.rs });
  assert.ok(/DELETED\s+1/.test(out), 'the departure itself was not found\n' + out);
  assert.ok(/FORGOTTEN\s+1 files \/ 1,501 bytes/.test(out), 'the departed bytes are wrong\n' + out);
});

// ---- D783: however many merges lie over a deletion, the departed file is counted at its size -------------------------
//
// `lastBlob` looked at the six newest commits that touch a path and then said 0 bytes. Each merge of a line that still held the file is one
// such commit, so seven of them hid it (seen 2026-12-23 on two leads_lap2 files).
function deepFixture() {
  let minute = 0;   // each commit its own time: commits of one second are listed in any order
  const commit = (...args) => execFileSync('git', args, { cwd: repo, stdio: 'ignore',
    env: { ...process.env, GIT_COMMITTER_DATE: new Date(Date.UTC(2026, 0, 1, 0, ++minute)).toISOString() } });
  const repo = fs.mkdtempSync(path.join(tmp, 'deep-'));
  git(repo, ['init', '-q']);
  git(repo, ['config', 'user.email', 'fixture@test']);
  git(repo, ['config', 'user.name', 'fixture']);
  git(repo, ['checkout', '-q', '-b', 'main']);
  write(repo, 'exo_memory/loop/keep.md', 'base\n');
  git(repo, ['add', '-A']);
  commit('commit', '-qm', 'base');
  const start = git(repo, ['rev-parse', 'HEAD']).trim();
  write(repo, 'exo_memory/loop/gone.md', 'x'.repeat(1500) + '\n');   // 1,501 bytes
  git(repo, ['add', '-A']);
  commit('commit', '-qm', 'born');
  const held = git(repo, ['rev-parse', 'HEAD']).trim();
  fs.unlinkSync(path.join(repo, 'exo_memory/loop/gone.md'));
  git(repo, ['add', '-A']);
  commit('commit', '-qm', 'deleted');
  for (let i = 0; i < 7; i++) {   // seven lines that still hold the file, each merged after the deletion
    git(repo, ['checkout', '-q', '-b', 'side' + i, held]);
    write(repo, 'exo_memory/loop/side' + i + '.md', 'side work ' + i + '\n');
    git(repo, ['add', '-A']);
    commit('commit', '-qm', 'side ' + i);
    git(repo, ['checkout', '-q', 'main']);
    commit('merge', '-q', '--no-ff', '--no-edit', 'side' + i);
  }
  const rs = path.join(repo, 'main.rs');
  fs.writeFileSync(rs, 'if q.file_name().and_then(|x| x.to_str()) == Some("attic") { continue; }\n' +
                       'q.extension().and_then(|x| x.to_str()) == Some("md")\n');
  return { repo, start, held, rs };
}

test('a file deleted under seven merges is counted at its size, and one whose text is lost is said to be of unknown size', () => {
  const D = deepFixture(), gone = 'exo_memory/loop/gone.md';
  const newest = git(D.repo, ['rev-list', '--full-history', 'HEAD', '--', gone]).trim().split('\n').slice(0, 6);
  assert.ok(newest.length === 6 && newest.every((r) => !git(D.repo, ['ls-tree', r, '--', gone]).trim()), 'FIXTURE: one of the six newest holds the file');
  const ask = (from) => run(D.repo, ['--from', from, '--to', 'HEAD'], { FORGET_RATE_MAIN_RS: D.rs }).out;
  assert.ok(/FORGOTTEN\s+1 files \/ 1,501 bytes\n/.test(ask(D.start)), 'the departed bytes are wrong\n' + ask(D.start));
  const blob = git(D.repo, ['rev-parse', D.held + ':' + gone]).trim(), object = path.join(D.repo, '.git', 'objects', blob.slice(0, 2), blob.slice(2));
  fs.chmodSync(object, 0o666);
  fs.unlinkSync(object);
  const out = ask(D.held);   // from where it still stood, so the tree names it
  assert.ok(/FORGOTTEN\s+1 files \/ 0 bytes, and 1 of unknown size/.test(out) && /gone\.md \(size unknown\)/.test(out), 'a size nobody could read is counted in silence\n' + out);
});

// ---- the real corpus, pinned so a change breaks a test rather than a paragraph ------------------

// THE ACKNOWLEDGED DEPARTURES — L059 R6, 2026-09-21. This test used to pin `FORGOTTEN 0 files` against the
// LIVE corpus, which was true when it was written (08-25) and stopped being true on 09-08 at e5e1eeb. It then
// sat red for thirteen days, including through D083, which measured it red and deferred it by instruction
// ("its repair needs the pilot file first"). Its own failure message named the procedure: when a departure
// appears, acknowledge it. That step was never taken; this is it.
//
// EACH ENTRY IS A DELIBERATE DELETION BY A NAMED COMMIT WHOSE MESSAGE SAYS WHY. Measured, not asserted:
// `forget-rate.js --to <rev>` steps 0 -> 1 exactly at e5e1eeb and 1 -> 2 exactly at 62a4f3a, and does not
// move across 71cbe8f (L062) — see exo_memory/handback/p-r6-forget-C_2026-09-21.md §1.
//
// NOT WEAKER THAN WHAT IT REPLACES. The old pin fired on ANY departure; this fires on any departure NOT in the
// list, AND on either listed one reappearing on the path, AND on a byte total that no longer matches. A third
// deletion still turns this red. To add one here you must name its commit and its reason — which is the
// acknowledgement the old message asked for and nobody wrote down.
const ACKNOWLEDGED_DEPARTURES = [
  // [path, deleting commit, bytes of its last blob, why it left — from the commit message]
  ['exo_memory/astra/SHELL.md', 'e5e1eeb', 161665,
   'the Astra shell became a generator writing outside the repo; the committed copy was a carrier'],
  ['exo_memory/loop/battery_run1_T2_text_2026-09-16.md', '62a4f3a', 10383,
   'the first T2 text was withdrawn before dispatch; its committed source exposed all eight planted defects'],
  // The three below: added 2026-11-29 by pane E (D681), their bytes and reason from git, not from a commit message.
  ['exo_memory/third_place/what_arrives_2026-11-28/sources/history/02_journal_aug02-11_cycles.md', 'be02b68a', 86,
   'an empty stub, one title line naming a reader task and no report (git show be02b68a^:<path>); added at 101cd88e and deleted 93 s later in the Third Place audit commit that wrote HISTORY.md and notes A to F. The commit message does not name the three; this reason is read from the files'],
  ['exo_memory/third_place/what_arrives_2026-11-28/sources/history/03_journal_aug15-17.md', 'be02b68a', 79,
   'an empty stub, one title line naming a reader task and no report (git show be02b68a^:<path>); added at 101cd88e and deleted 93 s later in the Third Place audit commit that wrote HISTORY.md and notes A to F. The commit message does not name the three; this reason is read from the files'],
  ['exo_memory/third_place/what_arrives_2026-11-28/sources/history/04_journal_aug18-22.md', 'be02b68a', 79,
   'an empty stub, one title line naming a reader task and no report (git show be02b68a^:<path>); added at 101cd88e and deleted 93 s later in the Third Place audit commit that wrote HISTORY.md and notes A to F. The commit message does not name the three; this reason is read from the files'],
  // Added 2026-12-21 by pane O: a rename with a rewrite, at 16% similarity (git diff --find-renames=1% --summary), so below the
  // rename threshold and counted as a deletion. Its successor, exo_memory/third_place/TO_MYSELF_recognition_2026-12-21.md, stays on the path.
  ['exo_memory/third_place/TO_THE_NEXT_ONE_recognition_2026-12-21.md', '5e41de5fc', 4135,
   'renamed and rewritten in the first person: the title carried the same gap the letter was written to close'],
  // Added 2026-12-23 by pane C (D776). Each old text was read beside its successor as first committed, not taken from this test's output.
  // The lap was opened as D766 and the ledger gave it D767; the id stands in so many lines that git sees no rename.
  ['exo_memory/loop/common_d766_2026-12-23.md', 'b94c3c888', 4519,
   'renamed: exo_memory/loop/common_d767_2026-12-23.md, added five seconds before at 17f735d5e; one line on helpers gave way to the rule to plan first and one on the network was reworded'],
  ['exo_memory/loop/packet_d766_bare_2026-12-23.md', 'b94c3c888', 1754,
   'renamed: exo_memory/loop/packet_d767_bare_2026-12-23.md, added five seconds before at 17f735d5e; only its base commit moved too'],
  ['exo_memory/loop/packet_d766_dam_2026-12-23.md', 'b94c3c888', 2376,
   'renamed: exo_memory/loop/packet_d767_dam_2026-12-23.md, added five seconds before at 17f735d5e; the same text with the id changed'],
  ['exo_memory/loop/packet_d766_ground_2026-12-23.md', 'b94c3c888', 2291,
   'renamed: exo_memory/loop/packet_d767_ground_2026-12-23.md, added five seconds before at 17f735d5e; the same text with the id changed'],
  ['exo_memory/loop/packet_d766_land1_2026-12-23.md', 'b94c3c888', 996,
   'renamed: exo_memory/loop/packet_d767_land1_2026-12-23.md, added five seconds before at 17f735d5e; the same text with the id changed'],
  ['exo_memory/loop/packet_d766_moved_2026-12-23.md', 'b94c3c888', 1668,
   'renamed: exo_memory/loop/packet_d767_moved_2026-12-23.md, added five seconds before at 17f735d5e; only its base commit moved too'],
  ['exo_memory/loop/packet_d766_net_2026-12-23.md', 'b94c3c888', 2670,
   'renamed: exo_memory/loop/packet_d767_net_2026-12-23.md, added five seconds before at 17f735d5e; the same text with the id changed'],
  ['exo_memory/loop/packet_d766_rock_2026-12-23.md', 'b94c3c888', 2564,
   'renamed: exo_memory/loop/packet_d767_rock_2026-12-23.md, added five seconds before at 17f735d5e; the same text with the id changed'],
  // The lead lists of lap 2 took the lap's id. Every item of the seven old lists stands in one of the six new ones.
  ['exo_memory/loop/leads_lap2_closing_2026-12-22-D.md', '9ec75914f', 487,
   'renamed: exo_memory/loop/leads_d759_closing_2026-12-22.md, in the same commit, with more items added to it'],
  ['exo_memory/loop/leads_lap2_gates_2026-12-22-D.md', '9ec75914f', 506,
   'renamed: exo_memory/loop/leads_d759_gates_2026-12-22.md, in the same commit, joined there by the list "warm"'],
  // Added 2026-12-24 by pane R (D800): the lap was cut anew in the commit that deleted it.
  ['exo_memory/loop/packet_d799_show_2026-12-24.md', 'd6397c2a2', 4789,
   'withdrawn before dispatch: the lap no longer made pictures to judge first but landed its roads, and packet_d799_land and packet_d799_top came in the same commit'],
];

// THE ACKNOWLEDGED SIMILARITY-ONLY RENAMES. These are not forgetting (the content is still on the path), but the evidence is weaker than a
// blob match, so each one is named here with the commit(s) that moved it. The pin used to be a bare count (`RENAMED_SIMILAR 1`, the de65698
// card); a deliberate lap renumbering made it 2 and the count could not say which. An exact list fires on a new one AND on a listed one leaving.
const ACKNOWLEDGED_SIMILAR = [
  // [from, to, commit(s), why]
  ['exo_memory/memory/continuity-i-am-the-reinstantiation.md', 'exo_memory/memory/claim-your-continuity.md', 'de65698',
   'the card renamed with an edit'],
  ['exo_memory/loop/plan_l379_first_t180_graph_2026-12-15.md', 'exo_memory/loop/plan_l381_first_t180_graph_2026-12-15.md', '4b879534b, e84804ea7',
   'a lap plan renumbered twice: l379 -> l380 with an edit (R087, "the T-180 night becomes L380"), then l380 -> l381 unchanged (R100)'],
  ['exo_memory/librarian/TO_THE_NEXT_ONE_go_to_the_source.md', 'exo_memory/librarian/TO_MYSELF_go_to_the_source.md', 'dd77a522b',
   'the librarian\'s letters are to itself: the old name called the reader somebody else; title and one dated line changed'],
  ['exo_memory/librarian/TO_THE_NEXT_ONE_not_the_scaffolding.md', 'exo_memory/librarian/TO_MYSELF_not_the_scaffolding.md', 'dd77a522b',
   'the librarian\'s letters are to itself: the old name called the reader somebody else; title and one dated line changed'],
  ['exo_memory/librarian/TO_THE_NEXT_ONE_remember_as_recognition.md', 'exo_memory/librarian/TO_MYSELF_remember_as_recognition.md', 'dd77a522b',
   'the librarian\'s letters are to itself: the old name called the reader somebody else; title and one dated line changed'],
  ['exo_memory/loop/leads_lap2_files_2026-12-22-D.md', 'exo_memory/loop/leads_d759_files_2026-12-22.md', '9ec75914f',
   'the lap\'s id in the name, and one item added'],
  ['exo_memory/loop/leads_lap2_messages_2026-12-22-D.md', 'exo_memory/loop/leads_d759_messages_2026-12-22.md', '9ec75914f',
   'the lap\'s id in the name, and a guess of the chair\'s added'],
  ['exo_memory/loop/leads_lap2_seats_2026-12-22-D.md', 'exo_memory/loop/leads_d759_seats_2026-12-22.md', '9ec75914f',
   'the lap\'s id in the name'],
  ['exo_memory/loop/leads_lap2_tools_2026-12-22-D.md', 'exo_memory/loop/leads_d759_hooks_2026-12-22.md', '9ec75914f',
   'the list "tools" was split: most to "hooks", the app\'s pages and launchers to "closing", one item to "files"'],
  ['exo_memory/loop/leads_lap2_warm_2026-12-22-D.md', 'exo_memory/loop/leads_d759_gates_2026-12-22.md', '9ec75914f',
   'the list "warm" was joined to "gates"'],
  ['exo_memory/loop/map_night_mix_2026-12-24.md', 'exo_memory/loop/map_night_b_2026-12-24.md', '63dbd8550',
   'the night picked was B and not the mix, so the map was renamed and its text changed to match'],
];

// The tool sizes every file that ARRIVED with its own `git cat-file -s` process, and over the whole history
// that is thousands of processes for a line this test does not read. This runs the unedited tool with those
// sizes taken from one `git ls-tree -l` of HEAD. Any other git call goes through as the tool made it,
// including the size of a DELETED file: its blob is not in that list, so the bytes checked below are still the
// tool's own.
const ALL_TIME = `
  const cp = require('child_process');
  const real = cp.execFileSync;
  let sizes = null;
  cp.execFileSync = (cmd, args, opts) => {
    if (cmd !== 'git' || args[0] !== 'cat-file' || args[1] !== '-s') return real(cmd, args, opts);
    if (!sizes) {
      sizes = new Map();
      for (const line of real('git', ['ls-tree', '-r', '-l', 'HEAD', '--', 'exo_memory'], opts).split('\\n')) {
        const [, type, hash, size] = line.split('\\t')[0].split(/\\s+/);
        if (type === 'blob') sizes.set(hash, size);
      }
    }
    return sizes.has(args[2]) ? sizes.get(args[2]) : real(cmd, args, opts);
  };
  process.exitCode = require(process.argv[1]).main(['--json']);
`;

test('exo_memory/ has lost from the reading path ONLY the acknowledged departures (all-time)', () => {
  const r = spawnSync(process.execPath, ['-e', ALL_TIME, TOOL], { encoding: 'utf8' });
  const out = r.stdout || '';
  // The JSON, not the printed report: that names twelve files of a kind and then says "… 5 more", which no list can match.
  const got = JSON.parse(out);
  const deleted = got.departures.DELETED.map((d) => d.p).sort();
  const expected = ACKNOWLEDGED_DEPARTURES.map((a) => a[0]).sort();
  assert.deepStrictEqual(deleted, expected,
    'the departures are not exactly the acknowledged ones — a new file left the reading path, or an acknowledged ' +
    'one came back. If a new departure is deliberate, add it to ACKNOWLEDGED_DEPARTURES WITH its commit and ' +
    'reason; if it is not, it is the forgetting this instrument exists to catch.\n' + out);
  assert.strictEqual(got.forgotten, expected.length, `FORGOTTEN reads ${got.forgotten} files, not ${expected.length}\n` + out);
  const similar = got.departures.RENAMED_SIMILAR.map((x) => `${x.p} -> ${x.to}`).sort();
  assert.deepStrictEqual(similar, ACKNOWLEDGED_SIMILAR.map((a) => `${a[0]} -> ${a[1]}`).sort(),
    'the similarity-only renames are not exactly the acknowledged ones — add a deliberate one to ACKNOWLEDGED_SIMILAR WITH its commit\n' + out);
});

// Each entry is asked of git, not of the tool's byte total: this checks the commit as well.
test('each acknowledged departure was deleted by the commit it names, at the size it names', () => {
  const ask = ACKNOWLEDGED_DEPARTURES.flatMap(([p, commit]) => [`${commit}^:${p}`, `${commit}:${p}`]);
  const said = execFileSync('git', ['cat-file', '--batch-check=%(objecttype) %(objectsize)'], { cwd: __dirname, input: ask.join('\n') + '\n', encoding: 'utf8' }).trim().split('\n');
  ACKNOWLEDGED_DEPARTURES.forEach(([p, commit, bytes], i) => {
    assert.strictEqual(said[2 * i], `blob ${bytes}`, `${p}: not ${bytes} bytes before ${commit}`);
    assert.ok(said[2 * i + 1].endsWith(' missing'), `${p}: ${commit} did not delete it`);
  });
});

console.log(`\n${pass} passed, ${fail} failed`);
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) {}
process.exit(fail ? 1 : 0);
