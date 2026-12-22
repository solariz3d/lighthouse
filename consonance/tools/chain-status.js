#!/usr/bin/env node
'use strict';
// chain-status.js — ONE line: whose turn is it, and is anything uncommitted.
//
// WHY, measured. On 2026-08-25 the chair compacted while the librarian held four uncommitted files;
// the librarian's ring arrived after "ready to compact." SYMMETRIC BLINDNESS — no seat can see
// another seat's PHASE. The board carries CONTENT that has to be chosen to be read, and the
// [panes] digest only arrives attached to the keeper's message, which is why the keeper has been
// the clock. This reads the baton rows `lap-row.js --stage` writes and prints where the chain is.
//
//   node consonance/tools/chain-status.js
//   -> chain: L007 RETURN-LEG · holder librarian · dirty 4 repo-wide · 11m · this machine only
//
// IT IS A SENSOR. No thresholds, no verdicts, no advice — same law as sourced-stop.js and residue,
// and for the same reason: a check that tells you what to do is a check somebody turns off. The
// seat reading the line decides what it means.
//
// ABSENT LEDGER -> PRINTS NOTHING, EXITS 0. Deliberate, and load-bearing: this is meant to be
// called from the pulse hook, which fires on every prompt in every seat. A reader that can fail is
// a reader that takes the pulse down with it, and a hook that errors every turn gets uninstalled
// within a day. `--why` prints the reason for a silence on stderr, so a chosen silence can be told
// from a broken one — otherwise "it printed nothing" and "it crashed and was swallowed" look the
// same, which is the blindness this tool exists to end, one level down.
//
// WHAT IT CANNOT SEE, printed in the line rather than filed here, per P-UNIVERSE:
//
//   "this machine only"  — lap.jsonl lives in the machine-local data dir beside board.jsonl. The
//                          desktop has its own; neither can see the other. Cross-machine merge is
//                          OUT OF SCOPE and the librarian's plan said so — but out of scope
//                          SILENTLY is the false-green class, so the line says it every time.
//   "dirty N repo-wide"  — `git status --porcelain` counts the whole working tree. It CANNOT
//                          attribute those files to the holder. On a night with four panes dirty,
//                          "holder librarian · dirty 4" does not mean the librarian holds four.
//                          The word `repo-wide` is doing that work and must not be dropped to
//                          shorten the line.
//   "dirty ?"            — git could not be read. NEVER printed as 0: an unreadable count reported
//                          as a clean tree is precisely the false green this room keeps finding.
//   "N unreadable"       — ledger lines that will not parse are COUNTED, never filtered away. A
//                          row that cannot be read is an outcome that is UNKNOWN, not absent
//                          (residue.js, 2026-08-17).
//
// ── THE WORK LEG, AND WHAT "STALLED" MEANS HERE (2026-08-29) ────────────────────────────────────
//
// THE FAILURE THIS CLOSES. Twice, the chair's own: a lap reached MAP and never reached the panes.
// L010 and L011 both run `dispatched -> map -> filed`. The chain died in the chair's hands, and the
// second one was caught by the KEEPER rather than by anything here. This reader was blind to both
// BY CONSTRUCTION: openLaps() drops filed laps, so the instant the chair filed a dead lap it left
// the line permanently. The failure erased its own evidence from the only instrument watching.
//
// ELAPSED TIME IS THE WRONG AXIS, and the ledger refutes it rather than my asserting it. Measured
// over every chain transition on this machine:
//
//     L009  dispatched -> return-leg   3554s    panes DID work — four hand-backs, per the row's note
//     L010  map        -> filed        3557s    the lap died before the panes
//
// Three seconds apart, opposite classes. At the other end L011 died in 47s while the HEALTHY L008
// sat at map for 287s before crossing to `working`. A threshold low enough to catch L011 fires on
// L008 six times over; one high enough to spare L008 misses L011 entirely. No duration separates
// these, so no duration is used. The brief said not to invent one to look decisive.
//
// COMMITS ARE ALSO THE WRONG AXIS — my own second attack, and it failed. `git rev-list --count`
// across each lap's pre-work span: healthy L008 = 1, dead L011 = 1, dead L010 = 8. The healthy lap
// and a dead lap are IDENTICAL on this axis. Recorded because a discarded attack is the only
// evidence that the axis kept below was chosen rather than reached for.
//
// THE AXIS THAT SURVIVES IS WHETHER ANY ROW ATTESTS THE WORK LEG. Three stages can only be written
// once the panes have worked — `working`, `handbacks-in`, `return-leg`. So:
//
//     A lap's work leg is UNWITNESSED when the lap is FILED and carries none of those three.
//
// No threshold, no clock, nothing to tune. It fires on L010 and L011, and it SPARES L009 — which
// has no `working` row either, but reached `return-leg`: the lap where the panes demonstrably
// worked and only the bookkeeping was missing. That sparing is the whole test of the rule. A
// definition that caught L009 would be counting paperwork, not chain deaths.
//
// MEMBERSHIP, NEVER ORDERING. lap-row.js declares the vocabulary as map -> dispatched, and all four
// real laps on this ledger write dispatched -> map. Any rule computing "did it get past index N"
// would misread every lap in the record, so this asks only whether a row EXISTS.
//
// WHY IT CANNOT SPEAK EARLIER, said plainly because "detect it sooner" is the first thing to ask.
// Before the `filed` row there is no observable separating a lap being worked from one being
// abandoned — that is exactly what the two refutations above establish. The claim becomes true and
// checkable when the lap is filed, and this says so on the next turn the pulse fires. In practice
// that is near-immediate: L011 was filed 47s after its map. A lap ABANDONED and never filed is a
// DIFFERENT shape and was never invisible — it stays open, and this line has always printed its
// age. Nothing new is needed for it, and adding a timeout for it would import the axis the ledger
// just refuted.
//
// WHAT THE NEW CLAUSES CANNOT SEE, printed in the line and not only filed here:
//
//   "UNWITNESSED"      — a statement about ROWS, never about the world. This ledger is self-report
//                        (lap-row.js limit d). A lap where the panes worked and NOTHING was written
//                        afterwards reads identically to one that died in the chair's hands. L009
//                        is spared only because a later row happened to attest; had the librarian
//                        written nothing, this rule would have called a working lap dead. The word
//                        is `unwitnessed` and not `skipped` for that reason, and `rows only` rides
//                        the line whenever the clause fires.
//   "N of M chained"   — M IS THE UNIVERSE, printed with every claim rather than left to the
//                        reader: laps on THIS machine's ledger carrying any chain row, capped at
//                        the window. L001-L007 predate the chain entirely and are in no denominator
//                        here.
//   not every one is a fault — an inquiry can dissolve and be correctly closed. This reports the
//                        SHAPE; the `note` on the filed row is where a seat says which it was. Both
//                        L010's and L011's filed rows carry note: null, which is why neither could
//                        be told apart from the outside.

// ── THE COLLATION CLAIM (2026-08-29, pane B, non-author of everything above) ────────────────────
//
// THE FAILURE, AND ITS COVERAGE STATED HONESTLY BECAUSE THE FIRST DRAFT OVERSTATED IT. The chair
// left three laps stranded in one night and the KEEPER caught all three. THIS CLAUSE COVERS ONE OF
// THEM. Re-derived from the ledger rather than from the account:
//
//     L010  dispatched(librarian) -> map(chair) -> filed(chair)     holder never reaches panes
//     L011  dispatched(librarian) -> map(chair) -> filed(chair)     holder never reaches panes
//     L013  map(chair) -> working(PANES) 04:12:35 -> return-leg 05:32:17
//
// The two map-deaths never dispatched anyone, so no hand-back can be outstanding and this claim
// cannot fire on them — they are the UNWITNESSED clause's case, above. Only L013 is this one's.
// Two instruments, each covering the other's blind spot. Pane E made this correction to the first
// draft of this comment, which had claimed all three (attack, `loop/collation_alarm_attack_2026-08-29.md` §1).
//
// The clause above cannot see L013: it fires on a lap that is FILED with no work-attesting row, and
// this lap was open with its work leg live. The state is `holder panes` long after the panes stopped
// being the holders in any real sense.
//
// I WAS ASKED FOR A THRESHOLD — "all panes idle past N" — AND THERE IS NO N HERE, WHICH IS THE
// FINDING RATHER THAN A DODGE. Idle time cannot separate the two states that matter. A pane
// narrating tool calls writes a board entry per narration (board-digest.js:20-25), so a working
// pane is not idle; a pane inside one long silent tool call is idle and still working. The brief's
// own warning applies to its own proposal: a detector that cries wolf on a long-running pane is
// worse than none, and idleness is exactly the axis that would.
//
// THE AXIS THAT WORKS IS AN EVENT, NOT A DURATION — the same move Around made one clause up.
// A hand-back is a POSITIVE act with a row: the pane posts to the committee board. So:
//
//     A pane OWES while its newest dispatch has no committee post from it afterwards.
//     The claim fires when the chain holder is `panes` and NOBODY OWES.
//
// Nothing is inferred from silence; every member of the round has said, on the board, that it is
// done. There is no threshold to tune and none to lose by choosing.
//
// TWO LEDGERS, WHICH IS THE POINT. The holder comes from lap.jsonl; the dispatches and hand-backs
// come from board.jsonl. Neither can produce the conjunction alone, so the claim is not computed
// from the thing it asserts on. And the DENOMINATOR IS NOT SELF-REPORTED: the app writes a dispatch
// row when the text ARRIVES in the receiving pane, so a sender cannot suppress it — the same
// property BUILDING.md:339 rests its boundary check on. The numerator (a hand-back) is self-report,
// and that asymmetry runs the safe way: failing to post makes the claim STAY SILENT, never fire.
//
// THE ANCHOR IS A ROW, NOT A CLOCK. The round is the panes dispatched since the chain was last
// `filed`. Without it the claim is permanently mute: replayed over 206 historical dispatches, one
// pane that never posts leaves the outstanding set non-empty forever and every later cycle is
// suppressed. Measured, not feared.
//
// REPLAYED MOMENT BY MOMENT OVER EVERY LAP THAT REACHED holder=panes, using only rows older than
// each evaluated moment. This table is a COMMAND, not a figure somebody typed:
//
//     node consonance/tools/chain-status.js --replay
//
//     L008   round —        NEVER        chain moved 07:14:45   UNEVALUABLE — tail short of anchor
//     L009   round —        NEVER        chain moved 10:25:51   UNEVALUABLE — tail short of anchor
//     L012   round ABCEM    fires 00:59:17   chain moved 01:08:26    9m of true alarm
//     L013   round ABCEM    fires 04:27:05   chain moved 05:32:17   65m of true alarm   <- the failure
//
// ZERO false positives, and the lap it was built for is the longest by a factor of seven. The two
// UNEVALUABLE rows are the truncation guard working on real data rather than a defect: those laps
// predate the byte tail, and the tool says so instead of reporting "nobody owed". Read against the
// full 185 MB file — outside this tool's read budget, so NOT reproducible by the command above —
// they come out L008 silent with HIJKM still owing, and L009 firing 10:01:07 for a 24.7m window.
// Both are consistent with the rule; neither is evidence this tool can produce, which is why they
// are quoted here as a separate measurement and not as rows of that table.
//
// The 9m window on L012 is a TRUE statement during a healthy collation, which is why the elapsed
// time rides the line as a FACT and is never compared against anything: 9m and 65m read differently
// to a human, and choosing where between them to draw a line is the seat's job, not this file's.
// (The chair's account said 80 minutes; measured all-in to chain-moved it is 65.)
//
// WHAT THIS CLAIM CANNOT SEE — on the line, not only here:
//
//   "handbacks N of M"  — M IS THE UNIVERSE and rides every applicable line: panes dispatched since
//                         the last `filed` row. A pane that never posts sits in M forever and holds
//                         the claim silent; that is the safe direction and L008 is the measured
//                         case, so the OWING letters print rather than the silence being bare.
//   "collation UNKNOWN" — board.jsonl or letters.json unreadable, or the byte tail did not reach
//                         back to the anchor. NEVER silent on an unreadable source: silence here
//                         would mean "nobody owes", which is the false-green class this file exists
//                         to fight. Truncation is checked against the anchor, not assumed away.
//   "N board line(s) fused" — a line that held TWO complete rows glued `}{` with no newline between.
//                         This is a WRITE defect, not a read one: board_push (main.rs) appends with
//                         `writeln!` on an unbuffered File, which lands the row and its '\n' as two
//                         syscalls, so two writer threads interleave as A · B\n · \n. Measured
//                         2026-09-01: 30 of 152,806 board lines, every one exactly two rows from two
//                         different panes, every one followed by the stray empty line. Both rows
//                         are recovered and examined like any other — a dispatch inside a fused line
//                         is SEEN, not dropped — and the count prints so the defect stays visible.
//                         A line that does not decompose into complete objects is still unreadable
//                         and still UNKNOWN; salvage never guesses.
//   the librarian's letter — NOT IN THE UNIVERSE (2026-09-01, P3d). A chair ring to the librarian is
//                         a wake, not a dispatch; counting it as owing a hand-back made the counter
//                         wait for the seat that waits for the counter (live: `owing B,M`, M the
//                         librarian). Panes now hand back pane -> librarian by `call_librarian`, and
//                         the app's audit row for that edge (`call_librarian <L> -> LIB [...]`) is
//                         read as L's hand-back alongside the older board-post signal.
//   pane identity       — a hand-back is matched by the committee row's `pane` field. The board has
//                         historically stored free text there ('bravo', 'around', 'sibling-3d57124e'
//                         are all in the record), so whether that field is mount-resolved or
//                         poster-supplied is NOT verifiable from this seat. A pane posting under
//                         another's tag would satisfy this join falsely. Stated, not solved.
//   truncated ids       — the dispatch row carries an 8-hex PREFIX of the target, so the join to a
//                         letter goes through letters.json by prefix. An ambiguous or unmatched
//                         prefix leaves that pane OWING and counted as unresolved, never dropped.
//   the librarian seat  — it hands back through `call_chair`, which the board attributes to `chair`
//                         and not to the seat. If that seat is in a round and returns only that
//                         way it reads as owing and the claim stays silent. It did post committee
//                         rows in L012 and L013 so this did not bite there; it is a live hazard.
//   a post is not a     — the ONE limit that runs the UNSAFE way, so it is stated first among these.
//   hand-back             `post_board` is a general channel. A pane posting "starting now" clears
//                         its obligation exactly as a completed hand-back does, and the claim would
//                         fire early. Nothing here reads the text to tell them apart, deliberately:
//                         support cannot be inferred from position, and a classifier here would be
//                         wrong in the direction that reads clean. Every pane post on the night this
//                         was built was in fact a hand-back; nothing enforces that.
//   silenced by the     — pane E's §4, and it applies to this clause unchanged. `lap-row.js --stage
//   seat it watches       handbacks-in` moves the holder off `panes` and the claim is gone for that
//                         lap, with no collation done, in one command — by the seat whose failure it
//                         detects. And a fresh dispatch to any pane makes that pane owe again, so
//                         ASKING a pane whether it is done silences the claim about it. That
//                         direction is safe (silent, never false-firing) and it is still a hole.
//   partial collation   — reading one hand-back of four is indistinguishable from reading all four.
//                         This claim is about whether the WORK is in, never about whether it was
//                         read.
//   blind windows       — muted and declared, never silently. See the gate in collation().
//   not a verdict       — "nobody owes" is a fact about rows. Whether collation is late, or the
//                         chair is mid-read, is the seat's call. No advice is printed.
//
// WHAT PANE E'S ATTACK (`loop/collation_alarm_attack_2026-08-29.md`) CHANGED HERE, since a critique
// that lands should be visible in the thing it landed on: §1 corrected the coverage claim above
// (three failures -> one); §2b required the blind gate and it is in; §4 is the paragraph two up.
// What it does NOT apply to is most of the rest of it — §2a, §2c and §3 all attack an IDLE-TIME join
// computed from the rendered `[panes]` digest, which is the design the brief proposed and this is
// not. E and I converged independently on the same replacement: E's §2c says the bare-tag rows "are
// the better signal here — a pane posting to the board is a pane completing," which is the rule
// built above, reached from the other side.

// ── THE RETURN LEG, AND THE TIMER I WAS ASKED FOR AND DID NOT BUILD (2026-09-09, pane B, L050) ──
//
// THE ASK. `RETURN-LEG · holder chair · chair idle > 10 min · dirty tree => STALLED-AT-CHAIR`,
// because the return leg is the only leg whose holder is the chair, and a chair that stops
// mid-landing is visible to nobody: the loop's next move is already assigned to it. The gap is
// real. The proposed detector is refused, and the refusal is a MEASUREMENT of tonight rather than
// a preference — the packet's own §3c asked whether idle can be told from working, and said that
// if the answer is no, that is the finding.
//
// WHAT TONIGHT ACTUALLY WAS. L049's return leg ran 06:54:16 -> 07:27:54 UTC (34m). The chair's own
// pane wrote its last row at 06:56:06 and its next at 07:25:47, a gap of 29m41s. So the chair WAS
// idle by the only signal available. And the timer would still have been wrong, twice over:
//
//   06:56:06 -> 07:12:38   THE CHAIR WAS CORRECTLY WAITING. It had rung A at 06:55:50 for three
//                          items E's landing depended on, and the delivery row is at 06:59:51. A
//                          was working. Nothing was wrong. A 10-minute idle timer fires at
//                          07:06:06 — SIX MINUTES OF ALARM OVER A CORRECT STATE, on the night the
//                          detector was built for.
//   07:12:39               THE FAULT BECAME OBSERVABLE, as an EVENT with a row the app writes:
//                            call_librarian REFUSED OUT OF TURN — mount A tried to speak while
//                            NO open lap is held by panes; open laps are held by ["chair"]
//                          A had filed its hand-back and its ring BOUNCED. The chair could not
//                          know, because the bounce is addressed to nobody.
//   after 07:12:39         NO `call_librarian A -> LIB` ROW EVER FOLLOWS. Scanned to the end of the
//                          board: A's follow-up was never delivered by the edge at all. It reached
//                          the chair at 07:25:47 because THE KEEPER CARRIED IT — which is the
//                          packet's own complaint, with its cause located one hop away from where
//                          the packet put it.
//
// SO THE CHAIR WAS NOT STALLED. THE CHANNEL WAS. And the difference is not pedantry: a timer on the
// chair reports the seat that was waiting correctly, and stays silent about the seat whose work
// could not get through. The failure had a row from the moment it existed; nothing was reading it.
//
// §3c ANSWERED HONESTLY: NO. Idle cannot be told from working here. The only signal is wall-clock
// since the chair's last board row, and this file has already refuted that axis twice on its own
// ledger — durations 3 seconds apart with opposite classes (the work-leg clause), and "a pane
// inside one long silent tool call is idle and still working" (the collation clause). A chair
// composing one careful landing writes no rows and is indistinguishable from a chair that stopped.
// Adding a third clause on the axis the first two refuted would make this instrument disagree with
// itself, and the disagreement would be invisible because both would be printing.
//
// §3a, THE THRESHOLD: there is none, and none is chosen. The room's standing answer, twice reached
// from opposite directions in this file: THE AXIS IS AN EVENT, NOT A DURATION.
//
// §3b, WHAT THE LINE SAYS: it names WHO was refused and WHEN, and separately names WHAT is sitting
// uncommitted. No verdict, no advice, no accusation — this file is a sensor and the seat reading it
// decides what it means.
//
//     undelivered A — call_librarian refused 12m ago, nothing since
//     dirty 21 repo-wide (2 hand-backs uncommitted: p-state-set_2026-09-09.md, p-live-host_…)
//
// ── CLAUSE 3: UNDELIVERED — a hand-back that bounced and never arrived ─────────────────────────
//
//     A mount is UNDELIVERED while its newest delivery REFUSAL since the anchor is newer than its
//     newest successful delivery.
//
// Opened by an app-written row and closed by an app-written row, exactly like the collation claim,
// and with the same asymmetry running the same safe way: the refusal is written by the control
// plane and a seat cannot suppress it, while the clear is a delivery the app also writes. Missing
// either makes the clause STAY SILENT rather than fire wrongly. No threshold exists to tune.
//
// IT APPLIES IN EVERY HOLDER STATE, which is the one place it departs from its neighbour. The
// collation claim is gated to `holder panes` so it does not ride lines where its question is
// meaningless; a bounced hand-back is a fault under any holder, and tonight's bounce happened
// while the holder was `chair` — which is exactly why the existing board scan never ran. The cost
// is real and is not hidden: the 8 MB board tail is now read on any turn with an open lap, not
// only on `holder panes` turns.
//
// WHAT THIS CLAUSE CANNOT SEE:
//
//   the keeper's hands  — a hand-back carried by a human, as A's was at 07:25:47, does not clear
//                         the refusal. It keeps printing until the edge carries it or the lap is
//                         filed and the anchor moves past it. That is deliberate and it is the
//                         SAFE direction: the mechanism did not work, and a human working around
//                         it is the thing this room keeps needing to see.
//   what was refused    — the refusal row names the mount and the reason. It does NOT carry the
//                         text or the path of the thing that bounced, so this can say who and
//                         when, never what.
//   a silent failure    — a delivery that fails without writing a refusal row is invisible here.
//                         This reads refusals, not deliveries that never happened.
//   truncation          — if the board tail does not reach the anchor a refusal could sit before
//                         the window. Reported as `delivery UNKNOWN`, never as clean.
//
// ── THE DIRTY COUNT, ATTRIBUTED FOR THE ONE CLASS THAT CAN BE ─────────────────────────────────
//
// `dirty N repo-wide` says, in this file's own words above, that it CANNOT attribute those files
// to the holder. That stands. But one subset can be named without inference: an UNTRACKED file in
// `exo_memory/handback/` is a hand-back written and not landed — the same third state as
// `ON-DISK-NOT-COMMITTED` (essay-provenance, L047): neither done nor never-started. Tonight there
// were two of them for the whole 31 minutes (`p-state-set` and `p-live-host`, both landed at
// 07:26:47 UTC), and the line said `dirty 21 repo-wide`, which is 21 files a reader cannot act on.
// The names cost one filter over the `git status --porcelain` output that was already being run.
//
// It is a FACT, not a verdict: a hand-back uncommitted one minute after it is filed is normal, and
// this says nothing about whether that is late. `repo-wide` still rides the line and still means
// what it said.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

/* Resolution order copied from lap-row.js deliberately and NOT imported: this file is called from
 * a hook that must keep working if the repo moves, the same exception ferry-watch.js:84-86 states
 * for its own duplicate. The authority is named here so the copy is auditable. */
function fromConfig(key) {
  try {
    const raw = fs.readFileSync(path.join(os.homedir(), '.consonance.json'), 'utf8').replace(/^\uFEFF/, '');
    const v = JSON.parse(raw);
    const d = v && v[key] != null ? String(v[key]).trim() : '';
    return d || null;
  } catch (_) { return null; }
}

// NO FATAL DEFAULT. This resolution was copied from lap-row.js:97, which ends in a hardcoded
// data-dir literal — grandfathered there by portable-paths' baseline, and RED here the moment
// this file was committed. Worth keeping as its own finding: portable-paths scans TRACKED files,
// so a new tool is invisible to it while untracked. "Green before the commit" was true and meant
// nothing; the instrument's universe only included this file once git did.
//
// Degrading LOUDLY, per that tool's own instruction, means something specific for a reader whose
// contract is to exit 0 in silence: it must NOT invent a path and then report 'no ledger there',
// which is a false statement about a machine it never looked at. Unresolved is its own reason,
// and --why says so on stderr.
const DATA_DIR = process.env.CONSONANCE_DATA || fromConfig('data_dir') || null;
const LEDGER = process.env.LAP_LEDGER || (DATA_DIR ? path.join(DATA_DIR, 'lap.jsonl') : null);
const BOARD = process.env.CONSONANCE_BOARD || (DATA_DIR ? path.join(DATA_DIR, 'board.jsonl') : null);
const LETTERS = process.env.CONSONANCE_LETTERS || (DATA_DIR ? path.join(DATA_DIR, 'letters.json') : null);
const SYNC_STATUS_ENV = process.env.CONSONANCE_SYNC_STATUS || null;

/**
 * The in-sync segment: one commit hash per machine, or the old admission when there is no sync.
 *
 * `this machine only` was accurate for as long as `lap.jsonl` lived on one disk and nothing
 * carried it anywhere — and it was printed in every measurement this room reported all night. It
 * stops being the honest answer the moment a state repo exists, so it is REPLACED rather than
 * kept beside: a line that says "this machine only" while a sync is running is a worse limit than
 * no limit at all.
 *
 * READ FROM A FILE, NEVER FROM GIT. This runs from the pulse hook on every prompt in every seat,
 * and a `git log` per machine per prompt is a subprocess tax on the one line everyone reads.
 * `state-sync.js` writes the hashes when it pushes or pulls; this reads them.
 *
 * WHAT IT CANNOT SEE, and why the wording says `as of`: the file records the other machine's head
 * AS OF THIS MACHINE'S LAST SYNC. A desktop that pushed one second ago is invisible here until
 * this machine pulls. Printing a bare pair of hashes would read as a live agreement it never
 * checked — the same false green `this machine only` was invented to avoid.
 *
 * RESOLVED BESIDE THE LEDGER IN USE, never from the module-level DATA_DIR — the rule already
 * written above the board's resolution, and the first version of this function broke it: driven
 * by a temp-dir fixture it read the LIVE machine's sync status and printed a real sync into a
 * fixture line. Caught by chain-status.test.js's byte-identical assertion on the first run, which
 * is the second time that test has caught exactly this defect in exactly this file.
 */
function inSync(store, now = Date.now()) {
  const p = SYNC_STATUS_ENV || (store ? path.join(store, 'state-sync.status.json') : null);
  if (!p) return 'this machine only';
  let st;
  try { st = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) { return 'this machine only'; }
  const ms = Array.isArray(st.machines) ? st.machines.filter((m) => m && m.machine) : [];
  if (!ms.length) return 'state repo, no machine has pushed';
  const seen = ms.map((m) => m.machine + ' ' + (m.commit || 'never')).join('/');
  const at = Date.parse(st.written || '');
  const asOf = Number.isFinite(at) ? ' as of ' + ago(now - at) + ' ago' : '';
  // D132 — "in sync" OVER TWO DIFFERENT HEADS WAS A FALSE GREEN. On D, 2026-09-24, every prompt read
  // `in sync D f70d50a/L 9486b30` while D had not published for 14 days and the launch sync was refusing 8 diverged
  // files. When the status names the state `head`, a machine whose last push is not that head is BEHIND, and the line
  // says so, with its last push and its age. Without a `head` (an older status file) the line is what it always was.
  const head = typeof st.head === 'string' && st.head ? st.head : null;
  if (head && ms.length > 1 && ms.some((m) => m.commit !== head)) {
    const age = (m) => { const t = Date.parse(m.at || ''); return Number.isFinite(t) ? ago(now - t) : null; };
    const parts = ms.map((m) => {
      if (!m.commit) return `${m.machine} never pushed`;
      const a = age(m);
      return m.commit === head ? `${m.machine} ${m.commit} (head${a ? ', ' + a + ' ago' : ''})`
        : `${m.machine} behind — last pushed ${m.commit}${a ? ' ' + a + ' ago' : ''}`;
    });
    return 'NOT in sync: ' + parts.join(' · ') + asOf;
  }
  return (ms.length === 1 ? 'in sync? ' : 'in sync ') + seen + asOf;
}
/* board.jsonl is 185 MB and grows forever; this runs from the pulse hook on every prompt in every
 * seat, so only a tail is read. The size is not a threshold on the CLAIM — it is a read budget, and
 * whether it reached far enough is CHECKED against the anchor rather than hoped for. Same tail
 * discipline as board-digest.js:165, one order larger because the anchor can be a cycle back. */
const BOARD_TAIL_BYTES = 8 * 1024 * 1024;
const REPO = process.env.LAP_REPO
  || (fromConfig('room_path') && path.resolve(path.dirname(fromConfig('room_path')), '..'))
  || path.resolve(__dirname, '..', '..');

/** Counting what will not parse instead of dropping it. */
function readLedger(file) {
  if (!fs.existsSync(file)) return { rows: [], unreadable: 0, missing: true };
  let text;
  try { text = fs.readFileSync(file, 'utf8'); }
  catch (_) { return { rows: [], unreadable: 0, missing: true }; }
  const lines = text.split(/\r?\n/).filter(Boolean);
  const out = [];
  let unreadable = 0;
  for (const l of lines) {
    try { out.push(JSON.parse(l)); } catch (_) { unreadable++; }
  }
  return { rows: out, unreadable, missing: false };
}

// An UNTRACKED file here is a hand-back written and not landed — the third state between done and
// never-started. It is the one subset of the dirty count that can be named without inferring who
// owns a file, which the count itself cannot do and says so.
const HANDBACK_DIR = 'exo_memory/handback/';

/**
 * The working tree in ONE git call, because this runs from the pulse on every prompt in every seat
 * and a second process for a second fact is a cost paid every turn for nothing.
 * `dirty` is null — never 0 — when git cannot answer, and `handbacks` is then EMPTY rather than
 * asserted: an unreadable tree must not read as a tree with nothing sitting in it.
 */
function tree(repo) {
  try {
    const out = execFileSync('git', ['-C', repo, 'status', '--porcelain'], {
      encoding: 'utf8', timeout: 5000, stdio: ['ignore', 'pipe', 'ignore'],
    });
    const lines = out.split(/\r?\n/).filter(Boolean);
    const handbacks = [];
    for (const l of lines) {
      // '?? path' — UNTRACKED only. A tracked hand-back carrying an edit is a different thing and
      // is not claimed here.
      const m = /^\?\? "?(.+?)"?$/.exec(l);
      if (!m) continue;
      const p = m[1].split('\\').join('/');
      if (p.startsWith(HANDBACK_DIR) && !p.endsWith('/')) handbacks.push(p.slice(HANDBACK_DIR.length));
    }
    return { dirty: lines.length, handbacks: handbacks.sort() };
  } catch (_) { return { dirty: null, handbacks: [] }; }
}

/** Working-tree count. null — never 0 — when git cannot answer. */
function dirtyCount(repo) {
  return tree(repo).dirty;
}

function ago(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 90) return s + 's';
  const m = Math.round(s / 60);
  if (m < 90) return m + 'm';
  return Math.round(m / 60) + 'h';
}

/**
 * The newest baton row per lap, laps whose newest row is `filed` dropped.
 *
 * NEWEST-PER-LAP FIRST, THEN FILTER — and the order is the whole correctness of it. Filtering
 * `filed` rows out of the stream and then taking the newest of what is left would resurrect a
 * finished lap from its own second-to-last row, and would do it silently, reporting a lap as
 * RETURN-LEG forever because that row can never stop being the newest non-filed one.
 */
function openLaps(rows) {
  const newest = new Map();
  for (const r of rows) {
    if (!r || r.stage !== 'chain' || !r.lap || EVENT_CHAINS.has(r.chain)) continue;
    const prev = newest.get(r.lap);
    if (!prev || (r.at || 0) >= (prev.at || 0)) newest.set(r.lap, r);
  }
  return [...newest.values()]
    .filter(r => r.chain !== 'filed')
    .sort((a, b) => (b.at || 0) - (a.at || 0));
}

/**
 * L277 THE HEAD LAP — the newest open lap that no OTHER lap has been filed after. Both head sites use it (owedVisit and
 * line()), so the pulse and the keep-warm's owed visit can never disagree about which lap the panes are in.
 *
 * THE CASE (loop/stall_trace_pulse_head_lap_L262_2026-12-02.md): L262 was dispatched on 11-27 and never filed, and every lap
 * after it was. When L276 was filed, `openLaps()[0]` fell back to L262, and every later dispatch and hand-back on the board
 * counted as L262's round: a keep-warm went to O as a work turn for a lap O was never in. A lap's newest row older than
 * another lap's FILING says the room moved on past it, whatever its own baton says.
 *
 * FILED here is openLaps()'s rule: a lap whose newest chain row is `filed`. A lap's LAST ROW is its newest row of ANY stage,
 * as staleLaps() reads age, so a lap given a `map` or `opened` row after the filing is live again and can lead.
 *
 * WHAT IT DOES NOT CHANGE: openLaps() and staleLaps() are untouched, so a skipped lap is still open, still counted in
 * "+N more open", and still named stale after a day. Only the choice of head moved.
 *
 * A LAP WITH NO FINITE `at` IS NEVER SKIPPED: its age cannot be told, and skipping it could hide a live lap.
 *
 * THE 24-HOUR FLOOR ("Ruled 05:2x"): a lap is skipped only when a later lap was filed after its last row AND that last row is
 * more than STALE_MS old at `now`, the stale rule's own floor and its own comparison (strictly greater). Laps run in
 * parallel: replayed over the real ledger, the rule without the floor passed over a LIVE lap 100 times (median 7 min, 88
 * while the panes held it) and the pulse went quiet each time; with the floor it keeps 99 of them, and the abandoned lap it
 * is for (L262, five days) is still skipped. The cost, stated: an abandoned lap can stay the head for up to a day.
 */
function headLap(rows, now = Date.now()) {
  const open = openLaps(rows);
  if (!open.length) return null;
  const last = new Map();
  for (const r of rows) {
    if (!r || typeof r !== 'object' || !r.lap || !Number.isFinite(r.at)) continue;
    if (!last.has(r.lap) || r.at > last.get(r.lap)) last.set(r.lap, r.at);
  }
  const filings = chainLaps(rows).filter((L) => L.filed && Number.isFinite(L.newest.at)).map((L) => ({ lap: L.lap, at: L.newest.at }));
  return open.find((o) => {
    const t = last.get(o.lap);
    if (!Number.isFinite(t)) return true;
    if (!(now - t > STALE_MS)) return true;   // the floor: a lap touched within a day is never skipped
    return !filings.some((f) => f.lap !== o.lap && f.at > t);
  }) || null;
}

/**
 * D072 P-STALE-LAP — the open laps nobody has touched in more than a day, oldest first.
 *
 * THE CASE, and the diagnosis it corrects. Lap D064 sat open from 2026-09-15 13:14:09 until the chair
 * parked it at 2026-09-16 13:15:38, holding the station for `chair` the whole time, and at 13:15:10 it
 * refused C's return leg OUT OF TURN (`loop/live_checks_trailer_seal_2026-09-16.md:47-48`). Replayed at
 * that second, this line already read `chain: D064 WORKING · holder chair · … · 24h` — it NAMED the
 * lap, the holder and the age. What it did not do is say anything was wrong: that is character for
 * character the shape of a healthy lap the chair is working. So this is not a missing name; it is a
 * missing VERDICT, and the segment `line()` builds from this is that verdict, placed first.
 *
 * AGE IS FROM THE LAP'S NEWEST ROW OF ANY STAGE, not only its baton rows: a lap that got a `map` or
 * `opened` row an hour ago is being worked, whatever its baton says. OPEN is still `openLaps`' rule
 * (newest baton row not `filed`), reused so the two can never disagree about which laps are open.
 *
 * THE THRESHOLD IS THE PLAN'S, STRICTLY GREATER THAN 24 h, AND ITS MARGIN ON ITS OWN CASE WAS 61 SECONDS.
 * D064 crossed 24 h at 13:14:09 and was refused at 13:15:10. Two minutes earlier this rule would have
 * been silent over identical harm; `chain-status.test.js` pins that boundary rather than hide it.
 *
 * A ROW WITH NO FINITE `at` CANNOT AGE A LAP, and this never invents one: such a lap is not named as
 * stale. A lap with no holder is named with `holder ?` — the gap shown, not skipped.
 */
const STALE_MS = 24 * 60 * 60 * 1000;
function staleLaps(rows, now) {
  const newest = new Map();
  for (const r of rows) {
    if (!r || typeof r !== 'object' || !r.lap || !Number.isFinite(r.at)) continue;
    if (!newest.has(r.lap) || r.at > newest.get(r.lap)) newest.set(r.lap, r.at);
  }
  return openLaps(rows)
    .filter(o => newest.has(o.lap) && now - newest.get(o.lap) > STALE_MS)
    .map(o => ({ lap: o.lap, holder: o.holder || '?', last: newest.get(o.lap), age: now - newest.get(o.lap) }))
    .sort((a, b) => a.last - b.last);
}

/* Stages that can only be written AFTER the panes have worked. `working` is the leg itself;
 * `handbacks-in` and `return-leg` sit downstream of it and each attests it happened. See the header
 * for why this is membership and never ordering. */
const WORK_ATTESTING = new Set(['working', 'handbacks-in', 'return-leg']);

/* The vocabulary, COPIED from lap-row.js CHAIN_STAGES and deliberately not imported — the same
 * exception this file already states at fromConfig() and ferry-watch.js:84-86 states for its own:
 * a hook that must survive the repo moving cannot require a sibling. The authority is named so the
 * copy is auditable, and a value here that lap-row.js would refuse to write shows up as `damaged`,
 * which is the safe direction for a drift between the two lists. */
const CHAIN_STAGES = new Set(['inquiry', 'map', 'dispatched', 'working', 'handbacks-in', 'return-leg', 'filed']);

/* L370 (pane C, piece 4 fix 6): rows that record an EVENT in a lap, never a move of its baton: the graph's `graph-edge` and the
 * `premise-disputed` back-edge (exo_memory/loop/plan_graph_build_2026-12-14-D.md, the seams). COPIED from lap_holders.rs
 * `EVENT_CHAINS`, as CHAIN_STAGES is copied from lap-row.js. Neither carries a holder, so read as a lap's newest row either would
 * hide whose turn it is, and outside CHAIN_STAGES either would mark a healthy lap damaged. The baton readers skip them; chainLaps
 * counts them. */
const EVENT_CHAINS = new Set(['graph-edge', 'premise-disputed']);

/* Borrowed from lap-row.js WINDOW, not minted here. It bounds the LISTING and nothing else: the
 * rule has no threshold, and this only stops a three-week-old death printing on every turn forever.
 * A hook that nags is a hook that gets uninstalled, which this file already says once above. */
const WINDOW = 10;
/* Display cap on the id list so one line stays one line; `+N` says when it bit. */
const LIST_CAP = 3;

/**
 * Chain rows folded per lap: oldest-first within a lap, laps newest-first by their newest row.
 *
 * `filed` reads the NEWEST row, deliberately matching openLaps() rather than asking whether a filed
 * row exists anywhere. The two must agree about what "closed" means or a lap continued after a
 * premature file would be reported open by one and dead by the other, in the same line.
 * `attested` reads ALL rows, because an attestation is a fact about the lap's history and cannot be
 * undone by a later row.
 */
function chainLaps(rows) {
  const by = new Map();
  const events = new Map();   // L370: event rows per lap, counted and kept out of the baton rows
  const disputes = new Map(); // L370 piece 5: premise-disputed back-edges, counted apart from edges and replans
  for (const r of rows) {
    if (!r || r.stage !== 'chain' || !r.lap) continue;
    if (EVENT_CHAINS.has(r.chain)) {
      events.set(r.lap, (events.get(r.lap) || 0) + 1);
      if (r.chain === 'premise-disputed') disputes.set(r.lap, (disputes.get(r.lap) || 0) + 1);
      continue;
    }
    if (!by.has(r.lap)) by.set(r.lap, []);
    by.get(r.lap).push(r);
  }
  const out = [];
  for (const [lap, rs] of by) {
    rs.sort((a, b) => (a.at || 0) - (b.at || 0));
    const newest = rs[rs.length - 1];
    out.push({
      lap, rows: rs, newest, at: newest.at || 0,
      filed: newest.chain === 'filed',
      attested: rs.some(r => WORK_ATTESTING.has(r.chain)),
      damaged: rs.some(r => !CHAIN_STAGES.has(r.chain)),
      events: events.get(lap) || 0,
      disputes: disputes.get(lap) || 0,
    });
  }
  return out.sort((a, b) => b.at - a.at);
}

/** Where a lap's round starts: the newest `filed` row before the lap's own FIRST row, 0 when there is none. Not before its newest row: another
 *  lap filed in the middle would then cut off the dispatches made before that filing, and the count would read all in while those panes
 *  still owe. `chain` is the ledger's chain rows (chainLaps' `rows`, any order). */
function roundStart(chain, lap) {
  const at = (r) => r.at || 0;
  const first = Math.min(...chain.filter(r => r.lap === lap).map(at));
  return chain.filter(r => r.chain === 'filed' && at(r) < first).reduce((m, r) => Math.max(m, at(r)), 0);
}

/**
 * Filed laps carrying no work-attesting row, newest first.
 *
 * Returns BOTH the in-window set and the count beyond it. The window used to be applied here and
 * the remainder dropped on the floor: pane E swept eleven fixtures and found L010 leaving the count
 * at +8 healthy laps and L011 at +9, after which `--why` reported "every lap with a baton row is
 * filed" over a ledger holding two chain deaths. A cap is fine; a SILENT cap is the false-green
 * class this file exists to fight, and the room's rule is to say what was dropped.
 *
 * DAMAGED LAPS ARE NEITHER, and that is the residue law rather than a convenience. A chain row whose
 * `chain` field is absent or outside the vocabulary parses fine, so `unreadable` never sees it — but
 * it could have BEEN the `working` row. Counting such a lap as a chain death would manufacture the
 * exact finding this tool reports, out of damage. Its attestation is UNKNOWN, so it is excluded and
 * counted separately, never filtered away. (Pane E, 2026-08-29.)
 */
/* AN OBJECT, NOT AN ARRAY WITH FIELDS HUNG OFF IT. The first version of this returned the in-window
 * array with `.older` and `.damaged` set as expandos on it — which is verbatim the defect pane B
 * landed on 2026-08-17: residue's count-what-you-cannot-parse safeguard was invisible in every
 * output mode, always, because it was an expando on an Array. Survives a `.filter`, survives a
 * `.slice`, dies in JSON, and reads as zero. Caught here before it shipped only because the record
 * names it. */
function unwitnessed(laps, window = WINDOW) {
  const dead = laps.filter(L => L.filed && !L.attested && !L.damaged);
  const inWindow = new Set(laps.slice(0, window).map(L => L.lap));
  const shown = dead.filter(L => inWindow.has(L.lap));
  return { laps: shown, older: dead.length - shown.length, damaged: laps.filter(L => L.damaged).length };
}

/**
 * The last N bytes of a file, whole lines only, plus whether the read was truncated.
 * Truncation is RETURNED, never swallowed: a tail that did not reach the anchor cannot support a
 * "nobody owes" claim, and reporting one anyway is the false green.
 */
function tail(file, maxBytes) {
  let fd;
  try {
    const size = fs.statSync(file).size;
    const from = Math.max(0, size - maxBytes);
    const buf = Buffer.alloc(size - from);
    fd = fs.openSync(file, 'r');
    fs.readSync(fd, buf, 0, buf.length, from);
    const text = buf.toString('utf8');
    // A partial first line is dropped; that is the only byte the truncation costs.
    const lines = text.split(/\r?\n/).filter(Boolean);
    if (from > 0) lines.shift();
    return { lines, truncated: from > 0 };
  } catch (_) {
    return null;
  } finally {
    if (fd !== undefined) try { fs.closeSync(fd); } catch (_) { /* nothing to do */ }
  }
}

/**
 * One board line -> its rows, or null if the line is unreadable.
 *
 * The common case is one row. The salvaged case is a FUSED line: two complete rows glued `}{` with
 * no newline between, the torn-append shape board_push produces when two writers race (see the
 * header). Salvage never guesses: it only splits at a `}{` boundary where the prefix is itself a
 * complete JSON object, and JSON permits exactly one top-level value, so that boundary is unique —
 * a prefix that parses cannot be extended to a longer one that also parses. Every recovered piece
 * must be a plain object; a line that leaves any remainder unparsed is unreadable, not partially
 * readable, because a half-recovered line is the false green wearing a repair.
 *
 * @returns {{ rows: object[], fused: boolean } | null}
 */
function parseBoardLine(raw) {
  const isRow = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  let e;
  try { e = JSON.parse(raw); } catch (_) { e = undefined; }
  // A whole line that parses is returned as-is, object or not — the caller's role/ts guard has
  // always skipped non-rows silently, and this repair changes only what happens on a parse FAILURE.
  if (e !== undefined) return { rows: [e], fused: false };

  const rows = [];
  let rest = String(raw);
  while (rest.length) {
    let cut = -1;
    let head;
    for (let i = rest.indexOf('}{'); i !== -1; i = rest.indexOf('}{', i + 1)) {
      try { head = JSON.parse(rest.slice(0, i + 1)); } catch (_) { continue; }
      cut = i + 1;
      break;
    }
    if (cut === -1) {
      // No fused boundary left: the remainder must be a whole row on its own, or the line is bad.
      try { head = JSON.parse(rest); } catch (_) { return null; }
      if (!isRow(head)) return null;
      rows.push(head);
      break;
    }
    if (!isRow(head)) return null;
    rows.push(head);
    rest = rest.slice(cut);
  }
  return rows.length > 1 ? { rows, fused: true } : null;
}

/* A→ALPHA and back. Copied rather than imported for the reason stated at fromConfig(): this is
 * called from a hook that must survive the repo moving. Only the letters this room has assigned. */
const CALLSIGN_TO_LETTER = {
  ALPHA: 'A', BRAVO: 'B', CHARLIE: 'C', DELTA: 'D', ECHO: 'E', FOXTROT: 'F', GOLF: 'G',
  HOTEL: 'H', INDIA: 'I', JULIETT: 'J', KILO: 'K', LIMA: 'L', MIKE: 'M', AROUND: 'C',
};

/** The dispatch row the app writes on arrival. The target id is TRUNCATED in the text. */
const DISPATCH_RE = /^chair injected \([^)]*\) -> ([0-9a-fA-F][0-9a-fA-F-]{5,}) \[([^\]]+)\]/;

/** The audit row the app writes when a pane hands back by `call_librarian` (main.rs
 *  `pane_call_librarian_exec`). Group 1 is the MOUNT LETTER, written by the system. Receipt state is
 *  deliberately not required to read `Received`: a written-but-unconfirmed hand-back is still a
 *  hand-back the pane made, and the existing board-post signal never required a receipt either. */
const CALL_LIB_RE = /^(?:call_librarian ([A-Z][A-Z0-9]*) -> LIB|landing-ring ([A-Z][A-Z0-9]*) -> Harmonia) \[/;
// D746 (gap 8): the end ring has gone to Harmonia since L383, and its row now says so (main.rs `counted_ring_row`:
// `landing-ring <L> -> Harmonia [<receipt>]`). The old `call_librarian <L> -> LIB` shape still reads, for board history.
const callLibLetter = (m) => m[1] || m[2];
// L395 (O): the graph route. A pane hands back by `hand_on`, and the app logs the accepted one as a chair row (graph.rs:
// `hand_on {letter}: lap {lap} {from}→{to} accepted; ...`). Group 1 is the letter. REFUSED and RETURNED rows do not match.
const HAND_ON_RE = /^hand_on ([A-Z][A-Z0-9]*): lap \S+ [^;]*→[^;]* accepted;/;   // a fan-out's `to` is a list: `tips→briefs, mapform, carry`
// D628: the hand-back pointer inside a call_librarian audit row (the row clips the ring's text, and a pointer comes first by the rule).
const HANDBACK_PTR_RE = /exo_memory\/handback\/[A-Za-z0-9._\-\/]+?\.md\b/;

/** The librarian's fixed session id (main.rs LIBRARIAN_SID). Copied for the reason fromConfig()
 *  states: a hook must survive the repo moving. Used only to find the librarian's LETTER in
 *  letters.json so a chair ring to that seat is read as a wake rather than a dispatch. */
// THE BOUNCE. Written by the control plane when a mount speaks out of turn, so a seat cannot
// suppress its own — the same unsuppressable property the dispatch row has, running the same safe
// way. Contract with main.rs's refusal text. The mount token is already a letter in every row on
// this board; anything that will not resolve is COUNTED unresolved, never dropped.
const REFUSED_RE = /^(?:call_librarian|call_chair) REFUSED[\s\S]*?mount ([A-Za-z0-9]+) tried to speak/;

const LIBRARIAN_SID = '0c0c0c0b-0000-4000-8000-00000000115b';
const MAIN_SID = '0c0c0c0a-0000-4000-8000-000000000a01';   // the chair's fixed id, main.rs MAIN_SID — copied as LIBRARIAN_SID is

// ── CLAUSE 4: QUEUED — a delivery waiting at a busy seat (L095; exo_memory/loop/stall_trace_2026-09-23.md, fix 1) ──
//
// The app writes both ends to the board, so nothing here is inferred: `gate_or_queue` (main.rs:10189) writes
// `QUEUED -> <id8> (<n> waiting, <gate>): <label>` when a delivery cannot go now, and `drain_inboxes` (:10321, :10338)
// writes `WITHDRAWN NOT DELIVERED -> <id8> (…): <label>` or `DELIVERED -> <id8> [<note>]: <label>` when it is taken —
// with the SAME label the queue stored. Those are the only three writers of those prefixes. So a QUEUED row with no later
// drain row for the same receiver and label is still waiting. Measured on L's board 2026-09-23: 258 QUEUED, 256 paired
// with their drain row, 0 orphan drains, 2 unpaired — and both unpaired predate a later launch (below).
//
// WHY A DURATION AT ALL, since this file's rule is "the axis is an event, not a duration" (§3a): the QUEUED row IS the
// event; the duration only separates a stalled wait from an ordinary one, because every ring to a busy seat queues.
// And the duration is per gate, from the app's own hold rule (main.rs `drain_decision`):
//   · behind `stamp=working` the hold is UNBOUNDED — `PaneGate::Working => Drain::Hold` — so the wait ends only when that
//     seat's turn does. That is where tonight's stalls lived (measured: n 67, median 140 s, p90 968 s, max 2,119 s), and
//     it prints after QUEUED_WORKING_MS, the spec's 3 minutes;
//   · behind every OTHER gate the app force-delivers at MAX_HOLD_MS (240 s, main.rs:9533) and says so. Measured: 135
//     behind `stamp=ready`, median AND p90 exactly 240 s. Printing those at 3 minutes would put ~116 lines a night in every
//     seat for a wait the app ends by itself — a reminder that prints every turn is wallpaper (BUILDING.md, the 345 prints).
//     So they print only past the bound plus one drain tick, when the forced delivery should already have happened.
//
// A RESTART KEEPS WHAT WAS WAITING, in `<data>/waiting-messages.json` (waiting.rs), and writes no row for each message. So a row older
// than the last launch still waits only while that list holds its message (`keptWaiting`); a row from before the list existed, or of a
// message a restart does not keep, will never drain. The last launch is the app's own stamp, `<data>/app-started.json` (`at`:
// APP_STARTED_AT, RFC 3339 with ms, UTC; `pid`), written once at startup. If the stamp is absent, or the stamp or the list is
// unreadable, nothing is excluded: the error then runs toward printing, never toward silence.
const QUEUED_WORKING_MS = 3 * 60 * 1000;
const HOLD_BOUND_MS = 240 * 1000;                  // main.rs MAX_HOLD_MS — a copy; if that constant moves, move this
const QUEUED_BOUNDED_MS = HOLD_BOUND_MS + 60 * 1000;
// D424: a ring refused in the queue because its pane exited ends its wait too (main.rs `pane_exit::refused_row`).
const QUEUE_ROW_RE = /^(QUEUED|DELIVERED|WITHDRAWN NOT DELIVERED|REFUSED NOT DELIVERED) -> ([0-9a-f]{8})/;
// The same wait under another name: an order that waits for a draft, a dialog, a git step or an unreadable composer, or a delivery held
// for a pending cut (delivery.rs `gate_or_queue`, warm.rs `hold_for_pending_cut`). The reason stands before the label, and holds no ": ".
const WAIT_ROW_RE = /^(?:((?:ORDER|STOP|HOLD) WAITING) -> |(HELD) -> held for )([0-9a-f]{8}) \(\d+ waiting\): /;
const WAIT_KINDS = new Set(['QUEUED', 'ORDER WAITING', 'STOP WAITING', 'HOLD WAITING', 'HELD']);

/** One of the queue rows, split into kind, receiver (8 hex), gate (QUEUED only) and label; or null. */
function queueRow(text) {
  const w = WAIT_ROW_RE.exec(String(text || ''));
  if (w) {
    const why = text.slice(w[0].length), at = why.indexOf(': ');
    return at < 0 ? null : { kind: w[1] || w[2], who: w[3], gate: null, label: why.slice(at + 2) };
  }
  const m = QUEUE_ROW_RE.exec(String(text || ''));
  if (!m) return null;
  const rest = text.slice(m[0].length);
  let cut = 0, gate = null;
  if (rest.startsWith(' (')) { cut = rest.indexOf(')') + 1; gate = rest.slice(2, cut - 1).replace(/^\d+ waiting, /, ''); }
  else if (rest.startsWith(' [')) cut = rest.indexOf(']') + 1;
  if (cut < 0) return null;
  const after = rest.slice(cut);
  const i = after.indexOf(': ');
  if (i < 0) return null;
  return { kind: m[1], who: m[2], gate, label: after.slice(i + 2) };
}

/** Does this drain row (`q`, from `text`) end the wait `o`? A FORCED drain row's note has its own ": " ("; composer: …") before the
 *  label, so `q.label` can be the wrong cut. The drain row always ENDS with ": " + the queued label (main.rs writes the same label), so
 *  that pairs it too. */
const ends = (o, q, text) => o.who === q.who && (o.label === q.label || text.endsWith(': ' + o.label));

/**
 * The chair's orders that waited in a pane's inbox, which leave no `chair injected` row: [{ who, at, pending, unconfirmed }], `at` the
 * delivery's time, or the wait's own while `pending`. A graph edge and the librarian's change to a piece wait at the same doors and are
 * not the chair's dispatch, as they are not when they go at once. A plain QUEUED row names no sender, so an order that waited only under
 * one is seen here when its delivery says "a waiting order", and not otherwise. Withdrawn, refused, unwritten or lost at a launch: none.
 * One the app kept across the launch (`kept`, keptWaiting) still waits.
 */
function waitedOrders(rows, now, launched, kept = () => false) {
  const sorted = rows.filter(e => e && e.pane === 'chair' && e.role === 'committee' && e.ts && e.ts <= now).sort((a, b) => a.ts - b.ts);
  const change = sorted.map(e => String(e.text || '')).filter(t => /^send_to_pane LIB -> \S+ (?:QUEUED|HELD) /.test(t));
  const notChair = (label) => label.startsWith('[graph:') || change.some(t => t.endsWith(': "' + label + '"'));
  const open = [], out = [];
  for (const e of sorted) {
    const q = queueRow(e.text);
    if (!q) continue;
    if (WAIT_KINDS.has(q.kind)) {
      if ((q.kind === 'ORDER WAITING' || q.kind === 'HELD') && !notChair(q.label)) open.push({ who: q.who, label: q.label, at: e.ts });
      continue;
    }
    const i = open.findIndex(o => ends(o, q, e.text)), o = i >= 0 ? open.splice(i, 1)[0] : null;
    if (q.kind !== 'DELIVERED') continue;
    if (!o && (!/^DELIVERED -> \S+ \(a waiting order,/.test(e.text) || notChair(q.label))) continue;
    const note = e.text.slice(0, e.text.length - (o || q).label.length);
    if (note.includes(' [WRITE FAILED]')) continue;                 // it never reached the pane
    out.push({ who: q.who, at: e.ts, pending: false, unconfirmed: /\[(?:NOT SUBMITTED|SUBMIT UNCONFIRMED) /.test(note) });
  }
  for (const o of open) if (o.at >= launched || launched > now || kept(o)) out.push({ who: o.who, at: o.at, pending: true, unconfirmed: false });
  return out;
}

/**
 * The deliveries still waiting, per receiver, that have waited past their gate's threshold. Pure: rows in, list out.
 * @returns {{ who: string, seat: string, since: number, age: number, waiting: number, gate: string }[]}
 */
function queuedWaiting(rows, now, opts = {}) {
  const launchedAt = opts.launchedAt || 0;
  const kept = opts.kept || (() => false);
  const letters = opts.letters || {};
  const open = [];
  const sorted = rows.filter(e => e && e.pane === 'chair' && e.role === 'committee' && e.ts)
    .sort((a, b) => a.ts - b.ts);
  for (const e of sorted) {
    const q = queueRow(e.text);
    if (!q) continue;
    if (WAIT_KINDS.has(q.kind)) { open.push({ ...q, ts: e.ts }); continue; }
    const i = open.findIndex(o => ends(o, q, e.text));
    if (i >= 0) open.splice(i, 1);
  }
  const bySeat = new Map();
  for (const o of open) {
    if (o.ts < launchedAt && !kept(o)) continue;           // the launch did not keep it
    const limit = o.gate === 'stamp=working' ? QUEUED_WORKING_MS : QUEUED_BOUNDED_MS;
    const cur = bySeat.get(o.who);
    if (cur) { cur.waiting++; if (o.ts < cur.since) { cur.since = o.ts; cur.gate = o.gate; } }
    else bySeat.set(o.who, { who: o.who, since: o.ts, waiting: 1, gate: o.gate, limit });
  }
  const seatOf = (id8) => {
    if (MAIN_SID.startsWith(id8)) return 'chair';
    if (LIBRARIAN_SID.startsWith(id8)) return 'librarian';
    const k = Object.keys(letters).find(s => s.startsWith(id8));
    return k ? letters[k] : id8;
  };
  return [...bySeat.values()]
    .map(s => ({ ...s, age: now - s.since, seat: seatOf(s.who), limit: s.gate === 'stamp=working' ? QUEUED_WORKING_MS : QUEUED_BOUNDED_MS }))
    .filter(s => s.age > s.limit)
    .sort((a, b) => b.age - a.age);
}

/** `<data>/app-started.json`'s `at`, the app's own launch stamp; 0 when absent or unreadable. */
function launchedAt(store) {
  try { return Date.parse(JSON.parse(fs.readFileSync(path.join(store, 'app-started.json'), 'utf8')).at) || 0; }
  catch (_) { return 0; }
}

/** Which waits the app still holds, from its own list (`waiting-messages.json`): a test on { who, label }. No list is nothing kept; a list
 *  that does not read or parse keeps everything, so a real wait is never hidden. A withdrawn message is not waiting. */
function keptWaiting(store) {
  let list;
  try { list = JSON.parse(fs.readFileSync(path.join(store, 'waiting-messages.json'), 'utf8').replace(/^\ufeff/, '')); }
  catch (e) { return e.code === 'ENOENT' ? () => false : () => true; }
  if (!Array.isArray(list)) return () => true;
  const held = list.filter(m => m && !m.withdrawn);
  return (o) => held.some(m => String(m.pane).startsWith(o.who) && m.label === o.label);
}

/**
 * Clause 4 against a store: the board and letters.json BESIDE THE LEDGER IN USE (this file's rule, never the module-level
 * data dir), the blind window honoured exactly as `collation` honours it. `{ list, why }` — `why` set when it could not
 * look, so the line can say UNKNOWN instead of going quiet.
 */
function queuedScan(store, now, opts = {}) {
  const board = opts.board !== undefined ? opts.board : path.join(store, 'board.jsonl');
  if (!board || !fs.existsSync(board)) return { list: [], why: null };   // no board: not a room running a committee
  let st;
  try { st = (opts.blindState || require('../hooks/blind.js').blindState)(path.join(path.dirname(board), 'blind.lock')); }
  catch (_) { st = { blind: true, reason: 'blind.js unavailable' }; }
  if (st && st.blind) return { list: [], why: null };                  // withheld with the rest of cross-pane state
  const t = opts.boardLines ? { lines: opts.boardLines } : tail(board, BOARD_TAIL_BYTES);
  if (!t) return { list: [], why: 'board unreadable' };
  let letters = {};
  try { letters = JSON.parse(fs.readFileSync(path.join(path.dirname(board), 'letters.json'), 'utf8').replace(/^﻿/, '')); }
  catch (_) { /* seats print by id instead of letter — never a reason to go quiet */ }
  const rows = [];
  for (const raw of t.lines) { const p = parseBoardLine(raw); if (p) for (const e of p.rows) rows.push(e); }
  return { list: queuedWaiting(rows, now, { letters, launchedAt: launchedAt(path.dirname(board)), kept: keptWaiting(path.dirname(board)) }),
    unreceived: unreceived(rows, now),                                // clause 5 reads the same rows (D137)
    waiting: waitingOnAnswer(rows, { letters, launchedAt: launchedAt(path.dirname(board)), projectsDir: opts.projectsDir }),
    rows,                                                             // D675: the idle clause reads the same rows
    why: null };                                                      // clause 6: the same rows name the live seats (D138)
}

/**
 * D675 (pane P, 2026-11-14): THE IDLE HOLDER. heavy-run's guard (reportIdle) names a holder whose whole process tree used no CPU for five
 * minutes, on the BOARD, which no seat reads: on 11-14 E's filter landing held slot 2 for 50 minutes with nothing under it, named three
 * times. This clause puts it in the one line the chair and the librarian read at every prompt (D: userprompt-submit.js:263-268; L:
 * userprompt_pulse.py:322; both keep the first line), WHILE THAT HOLDER STILL HOLDS:
 *   - a lock file of the store names a holder, and a guard row names EXACTLY that holder (heavy-run's own description: seat, pid, cmd,
 *     since), posted at or after the holder took the lock;
 *   - heavy-run's status() judges that holder live by --run's own rules (a released or re-taken lock has a different description).
 * It reads the lock files first and calls status() only when a guard row names a current holder, so the usual pulse spawns nothing.
 * Its line is a prompt to look, never grounds to stop a holder (the guard's own rule). The guard never takes a name back, so the line
 * says when it was last named. `rows` are the board rows the queued scan already parsed; it reads the board itself only when it has none.
 */
const IDLE_PREFIX = 'heavy-run: IDLE HOLDER — ';
function idleHolders(store, now, opts = {}, rows = null) {
  const HR = require('./heavy-run.js');
  const named = [];
  for (let k = 1; k <= HR.MAX_SLOTS; k++) {
    const h = (() => { try { return JSON.parse(fs.readFileSync(HR.slotFile(store, k), 'utf8')); } catch (_) { return null; } })();
    if (h && h.pid) named.push({ k, h });
  }
  if (!named.length) return { list: [], why: null };
  if (!rows) {
    const board = opts.board !== undefined ? opts.board : path.join(store, 'board.jsonl');
    if (!board || !fs.existsSync(board)) return { list: [], why: null };   // no board: not a room running a committee
    const t = opts.boardLines ? { lines: opts.boardLines } : tail(board, BOARD_TAIL_BYTES);
    if (!t) return { list: [], why: 'board unreadable' };
    rows = [];
    for (const raw of t.lines) { const p = parseBoardLine(raw); if (p) for (const e of p.rows) rows.push(e); }
  }
  const cands = [];
  for (const x of named) {
    const want = IDLE_PREFIX + HR.describeHolder(x.h);
    const since = Date.parse(x.h.started);
    const hits = rows.filter(r => r && typeof r.text === 'string' && r.text.startsWith(want) && Number.isFinite(r.ts) && (!Number.isFinite(since) || r.ts >= since));
    if (hits.length) cands.push({ x, since, n: hits.length, last: Math.max(...hits.map(r => r.ts)) });
  }
  if (!cands.length) return { list: [], why: null };
  const s = HR.status({ dataDir: store, env: {}, now: () => now, ...(opts.idleWitness || {}) });
  const key = (k, h) => k + ' ' + h.pid + ' ' + h.started;
  const live = new Set(s.slots.filter(x => x.state === 'held' && x.holder && !x.holder.unreadable).map(x => key(x.k, x.holder)));
  const list = cands.filter(c => live.has(key(c.x.k, c.x.h)))
    .map(c => ({ seat: c.x.h.seat || '?', slot: c.x.k, held: Number.isFinite(c.since) ? now - c.since : null, n: c.n, last: c.last }));
  return { list, why: null };
}
function idlePart(list) {
  if (!list.length) return '';
  const z = (ms) => new Date(ms).toISOString().slice(11, 16) + 'Z';
  return list.map(i => 'IDLE HOLDER ' + i.seat + ' slot ' + i.slot + ', held ' + (i.held === null ? '?' : ago(i.held)) + ', nothing under it (named ' + i.n + 'x, last ' + z(i.last) + ')').join(', ');
}

const hhmm = (ms) => { const d = new Date(ms); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
function queuedPart(list, now) {
  if (!list || !list.length) return null;
  return 'QUEUED ' + list.map(s => s.seat + ' ' + Math.floor(s.age / 60000) + 'm'
    + (s.waiting > 1 ? ', ' + s.waiting + ' waiting' : '') + ' (receiver busy since ' + hhmm(s.since) + ')').join(', ');
}

// ── CLAUSE 5: UNRECEIVED — a ring the app wrote but never saw rendered, and no receipt followed (D137) ──────────────
//
// THE SEND RECORD IS THE APP'S AUDIT ROW. There is no separate "sent" row: librarian_call_exec and
// pane_call_librarian_exec (main.rs:11473, :11530) write `call_chair -> Main [<receipt>]: "<preview>"` /
// `call_librarian <L> -> LIB [<receipt>]: "<preview>"` in the SAME call that answers the sender, after await_render
// has looked for the text in the receiver's capture. So the row's ts is the send time, and its receipt says what
// the app saw:
//   · [Received]    — the text was drawn in the receiver's pane. The sender was told "delivered". TRUSTED here, not
//     re-checked: measured on D's board 2026-09-17→24, 433 of 436 such rings have the receiver's transcript row
//     (lag −512 ms..+1,444 ms), and the 3 without one were each acted on by the receiver within seconds — the
//     tailer dropped the row, not the ring. Re-checking would print a false UNRECEIVED about every other day.
//   · [Unconfirmed] — written, no render inside the budget; the sender was told "UNCONFIRMED". THIS is the ring
//     that can be lost silently, so it is the one read here.
// THE RECEIPT THAT CAN STILL ARRIVE is the receiver's own transcript row: role `user`, pane = MAIN_SID (call_chair)
// or LIBRARIAN_SID (call_librarian), text carrying the system-written sender tag — `[librarian:LIB] ` or
// `[pane:<L>] ` — followed by the ring's text. PAIRING: same receiver, and the row's whitespace-collapsed text
// contains the tag plus the first 60 characters of the preview (the audit's own 110-char cut, its "…" dropped).
// TWO RINGS ARE TOLD APART by order: each receiver row pays for one ring only, the earliest unpaid one it matches,
// and only a row no earlier than 5 s before the send counts (the transcript row can precede the audit row: −512 ms).
// NO OVERLAP WITH CLAUSE 4 by construction: a ring that queues returns at gate_or_queue (main.rs:11490, :11556)
// BEFORE the audit row is written, so a queued ring has QUEUED/DELIVERED rows and never a call_* row.
// THE CASE THAT COMMISSIONED THIS was not this fault. The stall_trace's "delivered ~20:15, received 23:32:48" was a
// ring CALLED at 05:32:48.184Z (the librarian's transcript) and rendered in 0.36 s; the 3 h 27 m was an
// AskUserQuestion waiting on the keeper (02:04:45Z → 05:32:16Z). The test fixes it as SILENT.
const UNRECEIVED_MS = 10 * 60 * 1000;
const UNRECEIVED_LOOKBACK_MS = 24 * 60 * 60 * 1000;   // an older unpaid ring is history, not a live fault
const RING_ROW_RE = /^(?:call_chair -> Main|call_librarian ([A-Z][A-Z0-9]*) -> LIB|landing-ring ([A-Z][A-Z0-9]*) -> Harmonia) \[(\w+)\]: "([\s\S]*)"$/;
const HARMONIA_SID = '4a000000-0000-4000-8000-0000004a4a01';   // main.rs HARMONIA_SID, copied for the reason fromConfig() states
const squash = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ');

/** A call_chair / call_librarian audit row, split; or null. */
function ringRow(text) {
  const m = RING_ROW_RE.exec(String(text || ''));
  if (!m) return null;
  if (m[2]) {   // D746: the landing ring, whose receiver is Harmonia
    return { from: m[2], to: 'Harmonia', receiver: HARMONIA_SID, receipt: m[3],
      key: squash('[pane:' + m[2] + '] ' + squash(m[4].replace(/…$/, '')).slice(0, 60)) };
  }
  const toMain = !m[1];
  return {
    from: toMain ? 'librarian' : m[1], to: toMain ? 'chair' : 'librarian',
    receiver: toMain ? MAIN_SID : LIBRARIAN_SID, receipt: m[3],
    key: squash((toMain ? '[librarian:LIB] ' : '[pane:' + m[1] + '] ') + squash(m[4].replace(/…$/, '')).slice(0, 60)),
  };
}

/**
 * Rings written [Unconfirmed] with no receiver row after UNRECEIVED_MS. Pure: rows in, list out, oldest first.
 * @returns {{ from: string, to: string, since: number, age: number, receipt: string }[]}
 */
function unreceived(rows, now) {
  const sorted = rows.filter(e => e && e.ts).sort((a, b) => a.ts - b.ts);
  const rings = [];
  for (const e of sorted) {
    if (e.pane !== 'chair' || e.role !== 'committee') continue;
    const r = ringRow(e.text);
    if (r && r.receipt !== 'Received') rings.push({ ...r, since: e.ts, paid: false });
  }
  if (!rings.length) return [];
  for (const e of sorted) {
    if (e.role !== 'user' || (e.pane !== MAIN_SID && e.pane !== LIBRARIAN_SID && e.pane !== HARMONIA_SID)) continue;
    const text = squash(e.text);
    const r = rings.find(x => !x.paid && x.receiver === e.pane && e.ts >= x.since - 5000 && text.includes(x.key));
    if (r) r.paid = true;
  }
  return rings
    .filter(r => !r.paid && now - r.since > UNRECEIVED_MS && now - r.since <= UNRECEIVED_LOOKBACK_MS)
    .map(r => ({ from: r.from, to: r.to, since: r.since, age: now - r.since, receipt: r.receipt }));
}

function unreceivedPart(list) {
  if (!list || !list.length) return null;
  return list.map(u => 'UNRECEIVED ' + u.from + '→' + u.to + ' ' + Math.floor(u.age / 60000) + 'm (sent ' + hhmm(u.since)
    + ', written "' + u.receipt + '", no render and no receipt since)').join(', ');
}

// ── CLAUSE 6: WAITING ON YOUR ANSWER — a seat whose turn is an open AskUserQuestion (D138) ───────────────────────────
//
// THE CASE (loop/stall_trace_2026-09-23.md, corrected at b348c7f; handback/p-d137-stall-A_2026-09-24.md §3): the
// librarian's turn sat on an AskUserQuestion from 02:04:45Z to 05:32:16Z. Nothing said so — the keeper saw a dead
// room, and the seat itself read its own wait as a delivery fault. A seat in that state is not stalled and not
// running: it is waiting on the keeper, and the line says exactly that.
// THE TEST, from the seat's own transcript: its LAST MESSAGE row (type `user` or `assistant`; attachment, system and
// snapshot rows are skipped, as they are written around a turn and are neither side of it) is an assistant row
// carrying a `tool_use` named AskUserQuestion. Its `tool_result` is a later `user` row, so while the tool_use is the
// last message there is by construction no result — and the moment the result lands, the last message is that row.
// FINDING THE TRANSCRIPT is board-digest.js's findTranscript (hooks/board-digest.js:192), copied for the reason
// fromConfig() states: scan the project dirs for `<session id>.jsonl` rather than reconstruct Claude Code's
// dir-name encoding. Two bounds keep it cheap, since this runs on every prompt in every seat (measured on D: 585
// project dirs, 96 ms for 15 seats scanned blind): (1) only seats with a row in the board tail already read here —
// the chair, the librarian and lettered panes that are actually live — and (2) the room's own `*Consonance-instances*`
// dirs are tried first, the rest after (an ORDER, never a filter, so a seat elsewhere is still found). The transcript
// is read by its last FILE_TAIL_BYTES, never whole.
// A LAUNCH ENDS IT: a question opened before the app last started (app-started.json, the stamp QUEUED uses) died with
// that process's dialog, so it is not reported as waiting.
const FILE_TAIL_BYTES = 256 * 1024;                   // board-digest.js FILE_TAIL_BYTES
const PROJECTS_DIR = process.env.CONSONANCE_PROJECTS_DIR || path.join(os.homedir(), '.claude', 'projects');

/** board-digest.js findTranscript, with the room's own dirs tried first. Null when absent. */
function findTranscript(projectsDir, paneId) {
  try {
    const dirs = fs.readdirSync(projectsDir);
    const own = (d) => (/Consonance-instances/i.test(d) ? 0 : 1);
    for (const d of dirs.sort((a, b) => own(a) - own(b))) {
      const p = path.join(projectsDir, d, `${paneId}.jsonl`);
      if (fs.existsSync(p)) return p;
    }
  } catch (_) { /* no projects dir on this bed: the clause simply says nothing */ }
  return null;
}

/** From transcript TEXT (a tail): the open AskUserQuestion's start (ms), or null. Pure. */
function openQuestion(text) {
  const lines = String(text || '').split('\n');
  for (let i = lines.length - 1; i >= 0; i--) {
    let r;
    try { r = JSON.parse(lines[i]); } catch (_) { continue; }   // a torn first line of a tail, or a blank
    if (!r || (r.type !== 'user' && r.type !== 'assistant')) continue;
    if (r.isSidechain === true) continue;                      // subagent traffic, as main.rs last_request drops it
    if (r.type !== 'assistant') return null;
    const c = r.message && Array.isArray(r.message.content) ? r.message.content : [];
    const ask = c.some(b => b && b.type === 'tool_use' && b.name === 'AskUserQuestion');
    return ask ? (Date.parse(r.timestamp) || null) : null;
  }
  return null;
}

function readTail(file, maxBytes) {
  let fd;
  try {
    fd = fs.openSync(file, 'r');
    const size = fs.fstatSync(fd).size;
    const len = Math.min(size, maxBytes);
    const buf = Buffer.alloc(len);
    fs.readSync(fd, buf, 0, len, size - len);
    return buf.toString('utf8');
  } catch (_) { return null; } finally { if (fd !== undefined) { try { fs.closeSync(fd); } catch (_) {} } }
}

/**
 * The seats (among those with a row in `rows`) whose transcript ends on an open AskUserQuestion. Oldest first.
 * @returns {{ seat: string, since: number }[]}
 */
function waitingOnAnswer(rows, opts = {}) {
  const projectsDir = opts.projectsDir !== undefined ? opts.projectsDir : PROJECTS_DIR;
  const letters = opts.letters || {};
  const known = new Set([MAIN_SID, LIBRARIAN_SID, ...Object.keys(letters)]);
  const live = [...new Set(rows.map(e => e && e.pane).filter(p => known.has(p)))];
  const out = [];
  for (const sid of live) {
    const file = findTranscript(projectsDir, sid);
    if (!file) continue;
    const since = openQuestion(readTail(file, FILE_TAIL_BYTES));
    if (!since || since < (opts.launchedAt || 0)) continue;
    out.push({ seat: sid === MAIN_SID ? 'chair' : sid === LIBRARIAN_SID ? 'librarian' : (letters[sid] || sid.slice(0, 8)), since });
  }
  return out.sort((a, b) => a.since - b.since);
}

function waitingPart(list) {
  if (!list || !list.length) return null;
  return list.map(w => w.seat + ' waiting on YOUR answer since ' + hhmm(w.since)).join(', ');
}

/**
 * A pane identifier as it appears on the board -> its letter, or null.
 * Null is a real answer here and is counted as UNRESOLVED; it never falls back to a guess, because
 * a wrong letter would either invent a hand-back or invent an obligation.
 */
function toLetter(raw, letters) {
  const s = String(raw == null ? '' : raw).trim();
  if (!s) return null;
  if (letters && Object.prototype.hasOwnProperty.call(letters, s)) return letters[s];
  if (/^[0-9a-f]{6,}$/i.test(s) && letters) {
    const hits = Object.keys(letters).filter(k => k.toLowerCase().startsWith(s.toLowerCase()));
    return hits.length === 1 ? letters[hits[0]] : null;   // ambiguous prefix resolves to nothing
  }
  const u = s.toUpperCase();
  if (CALLSIGN_TO_LETTER[u]) return CALLSIGN_TO_LETTER[u];
  return /^[A-Z]$/.test(u) ? u : null;
}

/**
 * Who was dispatched since the chain was last filed, and who has posted a hand-back since.
 *
 * @returns {{state:'n/a'|'unknown'|'owing'|'all-in', ...}} — `unknown` whenever a source could not
 * be read or the byte tail did not reach the anchor. There is deliberately no path that returns
 * 'all-in' from missing data.
 */
function collation(opts = {}) {
  const now = opts.now != null ? opts.now : Date.now();
  const anchor = opts.anchor || 0;      // the previous `filed` row; 0 means "no cycle boundary yet"

  // ── THE BLIND GATE, and it is pane E's attack §2b, which said not to ship without it ──────────
  // This claim carries CROSS-PANE STATE — which panes are in the round, which of them still owe —
  // onto a line the pulse prints in every seat. `blind.js` exists to mute exactly that traffic, and
  // reading board.jsonl directly routes around it: not a bug in this code, but the leak blind.js
  // was built to close, re-opened one hook over. Gated here, at the source of the cross-pane facts,
  // rather than at the printer, so no later caller can forget.
  //
  // FAIL CLOSED AND DECLARE, per blind.js's own decisions 3 and 5: a marker present but unreadable
  // MUTES, and every mute says so on the line. The require is wrapped because this file's standing
  // rule is that it must survive the repo moving — and an unloadable blind module mutes too, which
  // is the only direction that cannot leak.
  const boardPath = opts.board !== undefined ? opts.board : BOARD;
  const lettersPath = opts.letters !== undefined ? opts.letters : LETTERS;
  if (!boardPath) return { state: 'unknown', why: 'no board path resolved' };

  // The marker is read from the SAME STORE as the board, never from the module-level data dir —
  // the store is the unit for every other file this claim joins, and a fixture must not consult the
  // live machine's window.
  {
    let st;
    try {
      st = (opts.blindState || require('../hooks/blind.js').blindState)(
        path.join(path.dirname(boardPath), 'blind.lock'));
    } catch (_) { st = { blind: true, reason: 'blind.js unavailable' }; }
    if (st && st.blind) return { state: 'unknown', why: 'blind window — cross-pane state withheld (' + st.reason + ')' };
  }

  let letters = opts.lettersMap;
  if (!letters) {
    try { letters = JSON.parse(fs.readFileSync(lettersPath, 'utf8').replace(/^﻿/, '')); }
    catch (_) { return { state: 'unknown', why: 'letters.json unreadable', deliveryUnknown: 'letters.json unreadable' }; }
  }

  const t = opts.boardLines ? { lines: opts.boardLines, truncated: !!opts.boardTruncated }
    : tail(boardPath, BOARD_TAIL_BYTES);
  if (!t) return { state: 'unknown', why: 'board unreadable', deliveryUnknown: 'board unreadable' };

  const dispatched = new Map();   // letter -> newest dispatch ts
  const posted = new Map();       // letter -> newest committee post ts
  const refused = new Map();      // letter -> newest delivery-refusal ts (clause 3)
  let refusedUnresolved = 0;
  let unresolved = 0;
  let unconfirmed = 0;
  let earliest = Infinity;
  let unreadable = 0;
  let fused = 0;
  const pointers = new Map();     // D628, withPointers only: letter -> its newest call_librarian pointer since the anchor
  const rows = [];
  for (const raw of t.lines) {
    // COUNTED, never filtered away — residue.js's law, and it caught this file's own first draft.
    // A board that parses to nothing yielded an empty round, which yielded `n/a`, which printed
    // SILENT. A damaged source reading as "nothing to say" is the false green the brief warned
    // about, reproduced inside the fix for it.
    const parsed = parseBoardLine(raw);
    if (!parsed) { unreadable++; continue; }
    if (parsed.fused) fused++;
    for (const e of parsed.rows) rows.push(e);
  }
  // THE LIBRARIAN IS NOT IN THE UNIVERSE (2026-09-01, P3d). A chair ring to the librarian is a WAKE,
  // not a dispatch: the librarian is the seat that collates the hand-backs, so counting it as owing
  // one made the counter wait for the librarian while the librarian waited for the counter — the
  // deadlock the live line printed as `owing B,M` with M the librarian's letter. Resolved from
  // letters.json by the fixed session id, the same way the app resolves the seat.
  const librarianLetter = letters && Object.prototype.hasOwnProperty.call(letters, LIBRARIAN_SID)
    ? letters[LIBRARIAN_SID] : null;
  for (const e of rows) {
    if (!e || e.role !== 'committee' || !e.ts) continue;
    if (e.ts < earliest) earliest = e.ts;
    if (e.ts > now) continue;
    // CLAUSE 3, and it is read BEFORE the dispatch join because a refusal row is the chair's own
    // traffic and would otherwise be skipped below with the rest of it.
    const rf = REFUSED_RE.exec(String(e.text || ''));
    if (rf) {
      if (e.ts > anchor) {
        const L = /^[A-Z]$/.test(rf[1]) ? rf[1] : toLetter(rf[1], letters);
        if (!L) refusedUnresolved++;
        else if (e.ts > (refused.get(L) || 0)) refused.set(L, e.ts);
      }
      continue;
    }
    const m = DISPATCH_RE.exec(String(e.text || ''));
    if (m) {
      if (e.ts <= anchor) continue;
      const L = toLetter(m[1], letters);
      if (!L) { unresolved++; continue; }
      if (librarianLetter && L === librarianLetter) continue;   // a wake, not an obligation
      if (!/^delivered/i.test(m[2])) unconfirmed++;
      if (e.ts > (dispatched.get(L) || 0)) dispatched.set(L, e.ts);
      continue;
    }
    // THE NEW ROUTE (P3d): a pane's hand-back now goes pane -> librarian by `call_librarian`, and the
    // audit row the app writes for it is the strongest hand-back signal there is — the edge itself,
    // with a receipt. Read it as the letter's hand-back. The chair writes this row, so it is read
    // BEFORE the chair's other traffic is skipped below. Shape is a contract with main.rs
    // `pane_call_librarian_exec` (its test names this reader).
    const c = CALL_LIB_RE.exec(String(e.text || ''));
    if (c) {
      const L = toLetter(callLibLetter(c), letters);
      if (L && e.ts > (posted.get(L) || 0)) posted.set(L, e.ts);
      // D628: the pointer the ring carried, for the librarian's owed visit. Only when asked, so every other caller's result is unchanged.
      if (opts.withPointers && L && e.ts > anchor) {
        const p = HANDBACK_PTR_RE.exec(String(e.text || ''));
        if (p && e.ts >= ((pointers.get(L) || {}).at || 0)) pointers.set(L, { path: p[0], at: e.ts });
      }
      continue;
    }
    // L395 (O): the graph route's accepted hand_on, read before the chair's traffic is skipped, as the row above is.
    const h = HAND_ON_RE.exec(String(e.text || ''));
    if (h) {
      const L = toLetter(h[1], letters);
      if (L && e.ts > (posted.get(L) || 0)) posted.set(L, e.ts);
      continue;
    }
    if (String(e.pane) === 'chair') continue;   // the chair's own traffic is not a hand-back
    const L = toLetter(e.pane, letters);
    if (L && e.ts > (posted.get(L) || 0)) posted.set(L, e.ts);
  }

  // An order that waited in the inbox is a dispatch when it is delivered. Until then its pane owes, whatever it posts: that answers older work.
  for (const o of waitedOrders(rows, now, launchedAt(path.dirname(boardPath)), keptWaiting(path.dirname(boardPath)))) {
    if (o.at <= anchor) continue;
    const L = toLetter(o.who, letters);
    if (!L) { unresolved++; continue; }
    if (librarianLetter && L === librarianLetter) continue;
    if (o.unconfirmed) unconfirmed++;
    const at = o.pending ? now : o.at;
    if (at > (dispatched.get(L) || 0)) dispatched.set(L, at);
  }

  /* CLAUSE 3's verdict, computed before the collation returns so it can ride EVERY one of them.
   * A mount is undelivered while its newest refusal is newer than its newest successful delivery.
   * `posted` already holds that delivery for both routes — the `call_librarian X -> LIB` audit row
   * and the older bare committee post — so the clear condition is the existing join, not a new one. */
  const undelivered = [];
  for (const [L, at] of refused) {
    const ok = posted.get(L) || 0;
    if (at > ok) undelivered.push({ letter: L, at });
  }
  undelivered.sort((a, b) => a.letter.localeCompare(b.letter));
  const c3 = { undelivered, refusedUnresolved };

  // THE TRUNCATION CHECK, and it is the whole reason the tail is allowed to be a tail. If the bytes
  // read do not reach back past the anchor, a dispatch could sit before the window and be invisible
  // — which would understate M and could turn an owing round into a false 'all-in'.
  if (unreadable) {
    return { state: 'unknown', why: unreadable + ' board line(s) unreadable', unreadable, fused,
      examined: dispatched.size, ...c3, deliveryUnknown: unreadable + ' board line(s) unreadable' };
  }
  if (t.truncated && earliest !== Infinity && earliest > anchor) {
    return { state: 'unknown', why: 'board tail did not reach the anchor', examined: dispatched.size, fused,
      ...c3, deliveryUnknown: 'board tail did not reach the anchor' };
  }
  if (unresolved) {
    return { state: 'unknown', why: unresolved + ' dispatch target(s) unresolved to a letter',
      examined: dispatched.size, unresolved, fused, ...c3 };
  }
  if (!dispatched.size) return { state: 'n/a', why: 'no dispatches since the anchor', fused, ...c3 };

  const owing = [];
  let allIn = 0;
  for (const [L, at] of dispatched) {
    const back = posted.get(L);
    if (!back || back <= at) owing.push(L);
    else if (back > allIn) allIn = back;
  }
  const examined = dispatched.size;
  const round = [...dispatched.keys()].sort();
  const ptr = opts.withPointers
    ? { pointers: Object.fromEntries(round.filter((L) => pointers.has(L)).map((L) => [L, pointers.get(L).path])) } : {};
  if (owing.length) {
    return { state: 'owing', examined, round, owing: owing.sort(), in: examined - owing.length, unconfirmed, fused, ...c3, ...ptr };
  }
  return { state: 'all-in', examined, round, in: examined, allIn, unconfirmed, fused, ...c3, ...ptr };
}

/**
 * D628: WHO IS OWED AN ACTION, for the keep-warm actuator (main.rs keep_warm_send, read_owed_state). The SAME verdict the
 * pulse line prints, from the same code and the same anchor: `line()` shows the hand-back count only when the head lap's
 * holder is `panes`, so this answers only then, and `n/a` otherwise. `owing` names the panes owed a hand-back; `all-in`
 * means the librarian is owed the collation, with each letter's newest hand-back pointer from its call_librarian row.
 * Read-only: it reads the ledger, the board and letters.json, and writes nothing.
 */
/**
 * L368: A FANOUT ROUND'S COUNT. Under `fanout` the builders ring the chair, and main.rs `fanout_collect_at` keeps each hand-back
 * in `fanout-collect.jsonl` beside the ledger until every `--to` letter is in, then releases them to the chair in one ring. This
 * reads that file for the head lap's round (the round is the fanout row's `at`). Read-only. `unknown` when the file exists and
 * cannot be read; `no-to` when the row names no builders (each hand-back then rings the chair as before).
 */
function fanoutCount(head, store) {
  const to = Array.isArray(head.to) ? head.to.map((x) => String(x).toUpperCase()) : [];
  if (!to.length) return { state: 'no-to' };
  const p = path.join(store, 'fanout-collect.jsonl');
  let rows = [];
  try {
    rows = fs.readFileSync(p, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch (_) { return null; } }).filter(Boolean);
  } catch (e) {
    if (e.code !== 'ENOENT') return { state: 'unknown', why: 'cannot read ' + p + ' (' + e.code + ')' };
  }
  const mine = rows.filter((r) => r.lap === head.lap && r.round === head.at);
  if (mine.some((r) => r.released === true)) return { state: 'released', of: to.length };
  const got = new Set(mine.map((r) => String(r.letter || '').toUpperCase()));
  const owing = to.filter((L) => !got.has(L));
  return { state: 'owing', in: to.length - owing.length, of: to.length, owing };
}

function owedVisit(opts = {}) {
  const now = opts.now != null ? opts.now : Date.now();
  const ledger = opts.ledger || LEDGER;
  if (!ledger) return { state: 'unknown', why: 'cannot locate the ledger' };
  const led = readLedger(ledger);
  if (led.missing) return { state: 'unknown', why: 'no ledger at ' + ledger };
  const head = headLap(led.rows, now);   // L277: never a lap another lap has been filed after (and over a day old)
  if (!head) return { state: 'n/a', why: openLaps(led.rows).length ? 'no live open lap: every open lap has a later lap filed after its last row, which is over a day old' : 'no open lap' };
  // L368: under `fanout` the chair's executor collects the round itself (`fanoutCount`), so there is no visit to owe.
  if (head.holder === 'fanout') return { state: 'n/a', lap: head.lap, holder: head.holder, why: 'fanout: the chair collects the round itself (fanout-collect.jsonl); the librarian is owed nothing until the lander rings' };
  if (head.holder !== 'panes') return { state: 'n/a', lap: head.lap, holder: head.holder, why: 'the panes are not the holder' };
  const store = path.dirname(ledger);
  const board = opts.board !== undefined ? opts.board : path.join(store, 'board.jsonl');
  const letters = opts.letters !== undefined ? opts.letters : path.join(store, 'letters.json');
  if (!board || !fs.existsSync(board)) return { state: 'n/a', lap: head.lap, holder: head.holder, why: 'no board.jsonl in ' + store };
  const col = collation({ now, anchor: roundStart(chainLaps(led.rows).flatMap(L => L.rows), head.lap), board, letters, withPointers: true, blindState: opts.blindState });
  return { lap: head.lap, holder: head.holder, ...col };
}

/* D633, fix 5 (the keeper 08:29; plan_room_fixes_2_5 part D633; D627 part 3 measured each item): the kinds the PULSE prints. KEPT: QUEUED,
 * the hand-back counts (what D628's owed visit reads) and HANDBACKS IN, plus what the plan named neither way: the ledger's own health, a
 * bounced or unknown delivery, and a seat waiting on the keeper. DROPPED: STALE, dirty, the sync segment, the chain/holder/age/+N tail,
 * unwitnessed/older/rows-only, fused, UNRECEIVED and delivery-unconfirmed (the chair's ruling, 08:48: D627 measured it false 32 of 32,
 * and it cost seats checks; if D621's board receipt makes it real, 'unconfirmed' comes back here by name). Everything is still COMPUTED;
 * only the print is trimmed, and `--full` prints the whole line. */
const PULSE_KEEPS = new Set(['ledger', 'delivery', 'queued', 'waiting', 'handbacks', 'idle']);

function line(opts = {}) {
  const now = opts.now != null ? opts.now : Date.now();
  const led = readLedger(opts.ledger || LEDGER);
  if (!(opts.ledger || LEDGER)) {
    return { text: null, why: 'cannot locate the ledger — no CONSONANCE_DATA and no data_dir in ~/.consonance.json' };
  }
  if (led.missing) return { text: null, why: 'no ledger at ' + (opts.ledger || LEDGER) };

  const open = openLaps(led.rows);
  // Never lets a defect in its own arithmetic take the pulse down (this file's first rule, :20): a throw
  // is reported IN the line as UNKNOWN, the same as collation's and delivery's, never swallowed silent.
  let stale = [], staleWhy = null;
  // `opts.staleLaps` is a TEST SEAM, the same shape as `opts.collation` and `opts.blindState`: nothing the ledger
  // reader produces can make staleLaps throw, so without it the one line that keeps a throw out of the pulse
  // would be unwatched.
  try { stale = (opts.staleLaps || staleLaps)(led.rows, now); } catch (e) { staleWhy = (e && e.message) || String(e); }
  const cl = chainLaps(led.rows);
  const un = unwitnessed(cl);
  const claim = un.laps.length || un.older || un.damaged || led.unreadable;

  // THE WORK-LEG CLAIM HAS ITS OWN EXIT, and this is pane E's 3.1 repaired rather than argued with.
  // v1 gated it on the newest lap being the dead one, which made it a PASSENGER on an open lap: E
  // swept eleven fixtures with L012 closed healthily and stdout was empty at every one, the finding
  // surviving only on `--why` \u2014 the channel `userprompt_pulse.py:151-153` deliberately does not
  // read. So the alarm went mute one healthy lap after the deaths, and the state it went mute in is
  // A QUIET LEDGER, which is precisely what a stalled loop produces. The instrument was loudest
  // while the loop ran and silent once it stopped: exactly backwards.
  //
  // The contract "prints nothing, exits 0" is about HAVING NOTHING TO SAY. Here there is something
  // to say, so silence now means the ledger is CLEAN rather than merely quiet \u2014 which is what a
  // reader has always been entitled to assume it meant.
  let head = headLap(led.rows, now);   // L277: never a lap another lap has been filed after, over a day ago (`open` still counts them all)
  let headUnwitnessed = false;
  if (!head && cl.length && un.laps.length && un.laps[0].lap === cl[0].lap) {
    head = cl[0].newest;   // the newest lap IS the dead one \u2014 name it as the chain's position
    headUnwitnessed = true;
  }
  // CLAUSE 4 IS READ BEFORE THE NO-LAP EXIT, because a ring backs up whether or not a lap is open (keep-warm, freestyle,
  // the chair ringing an idle seat), and a clause that runs only inside an open lap is silent in exactly that state.
  let queued = { list: [], why: null };
  try {
    queued = opts.queued !== undefined ? opts.queued
      : queuedScan(path.dirname(opts.ledger || LEDGER || '.'), now, { board: opts.board, blindState: opts.blindState, projectsDir: opts.projectsDir });
  } catch (e) { queued = { list: [], why: (e && e.message) || String(e) }; }
  const unrec = queued.unreceived || [];
  const waiting = queued.waiting || [];
  // D675: the idle holder rides every holder state and no lap, like clause 4, so it is read before the exit below.
  let idle = { list: [], why: null };
  try {
    idle = opts.idle !== undefined ? opts.idle
      : idleHolders(path.dirname(opts.ledger || LEDGER || '.'), now, { board: opts.board, idleWitness: opts.idleWitness }, queued.rows || null);
  } catch (e) { idle = { list: [], why: (e && e.message) || String(e) }; }
  if (!head && !claim && !queued.list.length && !queued.why && !unrec.length && !waiting.length && !idle.list.length && !idle.why) {
    const any = led.rows.some(r => r && r.stage === 'chain');
    return {
      text: null,
      why: any ? 'every lap with a baton row is filed' : 'the ledger carries no baton rows yet',
      unwitnessed: 0,
    };
  }

  // D633: every part carries its KIND, so the trimmed pulse (opts.trim, the CLI's default) prints only the kinds it keeps.
  const parts = [], kinds = [];
  const put = (k, s) => { kinds.push(k); parts.push(s); };
  // FIRST, by the plan's bar and for the reason the case gives: the verdict has to arrive before a head
  // that reads exactly like a healthy lap. Every stale open lap, not only the head — a stale lap behind a
  // newer open one used to be nothing but "+1 more open".
  if (stale.length) {
    put('stale', 'STALE ' + stale.slice(0, LIST_CAP).map(s => s.lap + ' ' + ago(s.age) + ' (holder ' + s.holder + ')').join(', ')
      + (stale.length > LIST_CAP ? ', +' + (stale.length - LIST_CAP) : ''));
  } else if (staleWhy) {
    put('stale', 'STALE UNKNOWN \u2014 ' + staleWhy);
  }
  if (head) {
    put('chain', 'chain: ' + head.lap + ' ' + (CHAIN_STAGES.has(head.chain) ? String(head.chain).toUpperCase() : 'MALFORMED'));
    put('chain', 'holder ' + head.holder);
    if (headUnwitnessed) put('chain', 'WORK LEG UNWITNESSED');
  } else {
    // No live position and something to report. `no open lap` is the honest head: the chain is
    // nowhere, and that is the state in which the count below matters most.
    put('chain', 'chain: no open lap');
  }
  // THE COLLATION CLAIM, and it is applicable in exactly one state. `holder chair` and
  // `holder librarian` lines stay byte-identical to what they printed before this existed: the
  // question "have the panes handed back" is meaningless when the panes are not the holder, and a
  // segment that rides every line is a segment that stops being read.
  //
  // THE BOARD IS RESOLVED BESIDE THE LEDGER IN USE, never from the module-level DATA_DIR. The first
  // version read the live C:\Consonance\data board while driven by a temp-dir fixture, and Around's
  // byte-identical test caught it on the first run: a fixture lap was being joined against a real
  // night's dispatches. Two ledgers only make a conjunction when they are the SAME STORE.
  //
  // A STORE WITH NO board.jsonl IS NOT A ROOM RUNNING A COMMITTEE, so the claim is n/a and silent —
  // the same applicability cut carrier-drift.js makes for CH-4 over a tree with no roots, and for
  // the same reason: a tool must not report a defect against its own test harness. A board that
  // EXISTS and cannot be read is the other case entirely, and that one is loud.
  // CLAUSE 3 CHANGES WHEN THIS RUNS, and that is the one real cost of it. The collation claim is
  // gated to `holder panes`; a bounced hand-back is a fault under ANY holder, and tonight's bounce
  // happened while the holder was `chair`, which is exactly why this scan never ran. So the scan is
  // gated on there being an open lap, and the collation SEGMENTS stay gated on the holder — the
  // `holder chair` line gains clause 3 and nothing else.
  let col = null;
  if (head) {
    const store = path.dirname(opts.ledger || LEDGER || '.');
    const board = opts.board !== undefined ? opts.board : path.join(store, 'board.jsonl');
    const letters = opts.letters !== undefined ? opts.letters : path.join(store, 'letters.json');
    if (opts.collation !== undefined) col = opts.collation;
    else if (!board || !fs.existsSync(board)) col = { state: 'n/a', why: 'no board.jsonl in ' + store };
    else col = collation({ now, anchor: roundStart(cl.flatMap(L => L.rows), head.lap), board, letters });
  }
  // The collation question is meaningless when the panes are not the holder; clause 3's is not.
  const showCollation = Boolean(head && head.holder === 'panes' && !headUnwitnessed);

  const t = (opts.dirty !== undefined || opts.handbacks !== undefined)
    ? { dirty: opts.dirty !== undefined ? opts.dirty : null,
        handbacks: opts.handbacks !== undefined ? opts.handbacks : [] }
    : tree(opts.repo || REPO);
  const d = t.dirty;
  let dirtyPart = 'dirty ' + (d === null ? '?' : d) + ' repo-wide';
  // The one subset of that count that can be NAMED. Never a verdict: a hand-back uncommitted a
  // minute after it is filed is normal, and this says only that it is sitting there.
  if (t.handbacks && t.handbacks.length) {
    dirtyPart += ' (' + t.handbacks.length + ' hand-back' + (t.handbacks.length === 1 ? '' : 's')
      + ' uncommitted: '
      + t.handbacks.slice(0, LIST_CAP).join(', ')
      + (t.handbacks.length > LIST_CAP ? ', +' + (t.handbacks.length - LIST_CAP) : '') + ')';
  }
  put('dirty', dirtyPart);
  if (head && head.at) put('chain', ago(now - head.at));
  if (open.length > 1) put('chain', '+' + (open.length - 1) + ' more open');
  if (led.unreadable) put('ledger', led.unreadable + ' unreadable');
  if (un.damaged) put('ledger', un.damaged + ' lap(s) UNKNOWN, damaged rows');
  if (un.laps.length || un.older) {
    // The denominator IS the universe print, and it rides every claim rather than being filed in a
    // header the reader of the number never opens.
    const others = un.laps.filter(l => !head || l.lap !== head.lap);
    let s = un.laps.length + ' of ' + Math.min(cl.length, WINDOW) + ' chained laps unwitnessed';
    if (others.length) {
      s += ' (' + others.slice(0, LIST_CAP).map(l => l.lap).join(',')
        + (others.length > LIST_CAP ? ',+' + (others.length - LIST_CAP) : '') + ')';
    }
    // NO SILENT CAP. What the window dropped is named in the line, not left for a reader to infer
    // from a count that quietly shrank (pane E, 3.2).
    if (un.older) s += ' \u00b7 ' + un.older + ' older beyond the ' + WINDOW + '-lap window';
    put('unwitnessed', s);
  }
  // The universe rides the claim, and the UNKNOWN rides it too. Never silent on an unreadable
  // source: silence here reads as "nobody owes", which is the state the claim exists to announce.
  // CLAUSE 3 RIDES EVERY HOLDER. Printed before the collation segments because a hand-back that
  // could not be delivered outranks the question of who has handed back.
  if (col && col.undelivered && col.undelivered.length) {
    put('delivery', 'UNDELIVERED ' + col.undelivered.map(u => u.letter + ' (refused ' + ago(now - u.at) + ' ago)').join(', '));
  }
  // CLAUSE 4 RIDES EVERY HOLDER, like clause 3, and for the same reason: a ring waiting at a busy seat is a fault under
  // any holder, and it is the one fault the sender cannot see after its first "queued" reply.
  const ip = idlePart(idle.list);
  if (ip) put('idle', ip);
  if (idle.why) put('idle', 'idle UNKNOWN — ' + idle.why);
  const qp = queuedPart(queued.list, now);
  if (qp) put('queued', qp);
  // CLAUSE 5 rides with clause 4: a ring written but never seen rendered is the same class of fault, one step later.
  const up = unreceivedPart(unrec);
  if (up) put('unreceived', up);
  // CLAUSE 6: a seat waiting on the keeper says so, in the keeper's words — not a stall, not a turn running (D138).
  const wp = waitingPart(waiting);
  if (wp) put('waiting', wp);
  if (queued.why) put('queued', 'queue UNKNOWN — ' + queued.why);
  if (col && col.refusedUnresolved) {
    put('delivery', col.refusedUnresolved + ' refusal(s) UNRESOLVED to a letter');
  }
  if (col && col.deliveryUnknown) {
    put('delivery', 'delivery UNKNOWN — ' + col.deliveryUnknown);
  }
  if (showCollation && col && col.state === 'unknown') {
    put('handbacks', 'collation UNKNOWN — ' + col.why);
  } else if (showCollation && col && col.state === 'owing') {
    put('handbacks', 'handbacks ' + col.in + ' of ' + col.examined + ' (owing ' + col.owing.join(',') + ')');
  } else if (showCollation && col && col.state === 'all-in') {
    put('handbacks', 'HANDBACKS IN, NOT COLLATED — ' + col.examined + ' of ' + col.examined +
      ' (' + col.round.join(',') + '), last ' + ago(now - col.allIn) + ' ago');
  }
  // L368: a fanout round's count, from the chair's collect file (the board count above is the panes' holder's).
  if (head && head.holder === 'fanout' && !headUnwitnessed) {
    const f = opts.fanout !== undefined ? opts.fanout : fanoutCount(head, path.dirname(opts.ledger || LEDGER || '.'));
    if (f.state === 'owing') put('handbacks', 'fanout ' + f.in + ' of ' + f.of + ' collected' + (f.owing.length ? ' (owing ' + f.owing.join(',') + ')' : ''));
    else if (f.state === 'released') put('handbacks', 'fanout ' + f.of + ' of ' + f.of + ' in, released to the chair once');
    else if (f.state === 'no-to') put('handbacks', 'fanout with no --to: each hand-back rings the chair as before');
    else put('handbacks', 'fanout count UNKNOWN — ' + f.why);
  }
  if (col && col.unconfirmed) put('unconfirmed', col.unconfirmed + ' dispatch(es) delivery-unconfirmed');
  // A fused line is recovered, not cleaned: the count prints so the torn-append defect in
  // board_push stays visible from the one line everyone reads, instead of vanishing into a repair.
  if (col && col.fused) put('fused', col.fused + ' board line(s) fused, rows recovered');

  put('sync', inSync(path.dirname(opts.ledger || LEDGER || '.'), now));
  // Only where a work-leg claim was actually made: a healthy lap's line stays byte-identical to what
  // it printed before this section existed. `rows only` is the limit belonging to THIS claim \u2014 that
  // `unwitnessed` is a fact about the ledger and not about the panes.
  if (claim) put('unwitnessed', 'rows only');
  const shown = opts.trim ? parts.filter((_, i) => PULSE_KEEPS.has(kinds[i])) : parts;
  return {
    text: shown.length ? shown.join(' \u00b7 ') : null, why: shown.length ? null : 'nothing the trimmed pulse keeps (D633)', laps: open.length,
    unwitnessed: un.laps.length, older: un.older, damaged: un.damaged,
  };
}

/**
 * The collation rule replayed over history, evaluated at successive moments using ONLY rows older
 * than each moment. This exists so the four-lap table in the header is a COMMAND rather than a
 * figure somebody typed: `node consonance/tools/chain-status.js --replay`. The room's rule is that
 * every number in prose re-derives from one run of a visible instrument, and a table about the
 * tool's own accuracy is the last place to break it.
 */
function replay(opts = {}, out = console.log) {
  const led = readLedger(opts.ledger || LEDGER);
  const store = path.dirname(opts.ledger || LEDGER || '.');
  const board = opts.board !== undefined ? opts.board : path.join(store, 'board.jsonl');
  const letters = opts.letters !== undefined ? opts.letters : path.join(store, 'letters.json');
  const chain = led.rows.filter(r => r && r.stage === 'chain' && r.lap && !EVENT_CHAINS.has(r.chain)).sort((a, b) => (a.at || 0) - (b.at || 0));
  const at = (T) => {
    const seen = chain.filter(r => (r.at || 0) <= T);
    if (!seen.length) return null;
    const head = seen[seen.length - 1];
    if (head.holder !== 'panes') return { fire: false };
    const c = collation({ now: T, anchor: roundStart(seen, head.lap), board, letters });
    return { fire: c.state === 'all-in', c };
  };
  const STEP = 30000;
  out('lap    holder=panes at   round        first fires   chain moved   window');
  for (const lap of [...new Set(chain.map(r => r.lap))]) {
    const rs = chain.filter(r => r.lap === lap);
    const work = rs.find(r => r.holder === 'panes');
    if (!work) continue;
    const next = rs.find(r => r.holder !== 'panes' && (r.at || 0) > work.at);
    const end = next ? next.at : Date.now();
    let first = null;
    for (let T = work.at; T <= end && !first; T += STEP) if ((at(T) || {}).fire) first = T;
    const last = at(end - 1000) || {};
    const hm = (t) => (t ? new Date(t).toTimeString().slice(0, 8) : '—');
    // The last column names the STATE, never a bare "silent". A row that could not be evaluated
    // and a row that was evaluated and found nobody owing must not read the same way; that is the
    // whole defect class this file is about, and it applies to this file's own output first.
    const why = first && next ? ago(next.at - first) + ' of true alarm'
      : !last.c ? 'not applicable — holder was not panes at the end of the span'
        : last.c.state === 'unknown' ? 'UNEVALUABLE — ' + last.c.why
          : last.c.state === 'n/a' ? 'n/a — ' + last.c.why
            : last.c.owing && last.c.owing.length ? 'silent — owing ' + last.c.owing.join(',')
              : 'silent';
    out([lap.padEnd(6), hm(work.at).padEnd(17),
      ((last.c && last.c.round ? last.c.round.join('') : '—') || '—').padEnd(12),
      (first ? hm(first) : 'NEVER').padEnd(13), hm(next && next.at).padEnd(13), why].join(' '));
  }
  out('');
  out('Rows only, this machine only. NEVER has two causes and the last column separates them:');
  out('`silent — owing X` is a lap where somebody still owed a hand-back for its whole span (the');
  out('safe direction); `UNEVALUABLE` is a lap the tool could not read far enough back to judge,');
  out('and it is not evidence of anything.');
  return 0;
}

function main(argv, out = console.log, err = console.error) {
  const i = argv.indexOf('--ledger');
  const ledger = i >= 0 ? argv[i + 1] : undefined;
  if (argv.includes('--replay')) return replay({ ledger }, out);
  // D628: the keep-warm actuator's question, one JSON object on stdout (owedVisit). Read-only, like every mode here.
  if (argv.includes('--owed-json')) { out(JSON.stringify(owedVisit({ ledger }))); return 0; }
  // D633: the CLI is the channel the pulse reads, so its default is the trimmed line; --full prints the whole one.
  const r = line({ ledger, trim: !argv.includes('--full') });
  // D273 lap 2: the reason for a silence goes to stderr whether or not --why was given (still accepted). Run by a person it said nothing at all, which the
  // parity cold sweep scores MUTE; both pulse callers read stdout only, so the pulse is unchanged
  if (r.text) out(r.text);
  else err('chain-status: silent — ' + r.why);
  return 0;
}

if (require.main === module) process.exit(main(process.argv.slice(2)));

module.exports = {
  line, openLaps, headLap, fanoutCount, staleLaps, STALE_MS, chainLaps, unwitnessed, readLedger, dirtyCount, tree, ago, main, collation, toLetter, tail, replay, owedVisit,
  queueRow, queuedWaiting, keptWaiting, roundStart, queuedScan, QUEUED_WORKING_MS, QUEUED_BOUNDED_MS, idleHolders, idlePart, IDLE_PREFIX,
  ringRow, unreceived, UNRECEIVED_MS, UNRECEIVED_LOOKBACK_MS,
  openQuestion, waitingOnAnswer, findTranscript,
  LEDGER, REPO, BOARD, LETTERS, WORK_ATTESTING, EVENT_CHAINS, WINDOW, LIST_CAP, BOARD_TAIL_BYTES, DISPATCH_RE, REFUSED_RE,
  HANDBACK_DIR, parseBoardLine,
};
