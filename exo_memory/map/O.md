# Map — O

One writer: seat O. Append clean, dated entries; correct by appending, never by rewriting (`README.md` in this folder).

### node 24's `--test-reporter=tap` carries no file path, so per-file wall time cannot be read from a T-180 TAP
2026-10-19, D412 part 1 — checked on a two-file scratch run before the heavy one, then on the full suite at b306309.
Its top level is each file's top-level tests, flattened, with names and durations only. Each file's own test exists only as a
reporter event: `test:complete` at nesting 0, named by the path as globbed, `duration_ms` = that file's subprocess wall. A
custom reporter beside TAP gets it (`exo_memory/handback/p-d412-part1-O_2026-10-19_evidence/file-events-reporter.mjs`).
General form: check that an instrument can carry the figure on something cheap before a heavy run is spent producing it.
→ `exo_memory/handback/p-d412-part1-O_2026-10-19.md`

### The T-180 full suite's floor is one file: core-mutation.test.js, 1,991 s of a 2,422 s wall, so concurrency cannot reach 20 min
2026-10-19, D412 part 1 — `parse-tap.js` over the run's events: it starts at +24 s and ends at +2,015 s; the 15 mutation files are
70.5% of the per-file sum; at concurrency 4 the machine already averages 11.4 of 16 cores busy (machine-wide samples).
Could be wrong if that file's time was inflated by other seats' load in the window, which a machine-wide sample cannot separate.
→ `exo_memory/handback/p-d412-part1-O_2026-10-19.md`

### A gate of "git log -p <range> | grep -c <name> = 0" cannot pass while the range holds the commit that removes public lines
2026-10-19, D413 — the plain scrub commit fe5f9951 shows its 14 removed lines in `git log -p`, and one is context beside another
commit; 0 added lines and 0 messages remain, and every remaining match is already public at origin. The count that answers
"does this push publish anything new" is the ADDED lines plus the messages, not every line the log prints.
→ `exo_memory/handback/p-d413-housekeeping-O_2026-10-19.md`

### In core-mutation.test.js a mutant's time is its inner run, not its copy: ~21 s running 76 tests, against ~100 ms copying
2026-10-19, D412 part 2 (a) — `measure-one-mutant.js` on a control and three mutants at b306309, under the lock: copy 97–121 ms
(191 files, 2.2 MB); the inner run 20.0–22.5 s for all 76 tests; narrowed to the caughtBy test 127–536 ms, 2–4 tests, all caught.
Could be wrong for the other two big harnesses, which copy differently and were not measured.
→ `exo_memory/handback/p-d412-part2a-O_2026-10-19.md`

### Narrowing each mutant to its named test took the big three harnesses from 4,354 s to 649 s with all 579 verdicts unchanged; the suite is now bound by total work, ~21 min
2026-10-19, D412 part 2 (b) — d412-suite-speed 35e8628..5bb6d41; two plain full runs, 1,270 s and 1,274.5 s; 579/579 per mutant against
0.4.8 (compare-mutants.js); harness-time.js for the per-harness sums. Could be wrong about "bound by total work" if the largest
remaining harness also sits on a critical path; core_piece_mutation (513 s) is the one to look at.
Also: node 24 reports a file in which --test-name-pattern matches nothing as ONE passing test named by its path, so "ℹ tests" cannot
say whether a named test ran (test/inner_run.js `ran`).
→ `exo_memory/handback/p-d412-part2b-O_2026-10-19.md`

### A side-effecting shell loop piped into `| head -N` stops doing its work once N lines are printed, not only stops printing
2026-10-20, D420 part 2 — my d411 archive loop (`for w in …; do archive; echo; done | head -12`) archived 7 of 12 worktrees; the
removal step's own "not archived: stop" check caught it before any unarchived worktree went. Could be wrong in detail (which
iteration the pipe closes on varies with output), not in kind.
General form: never truncate the output of a loop that writes; truncate a separate read of its results, and make the destructive
step re-check the precondition itself, which is what saved this one.
→ `exo_memory/handback/p-d420-cleanup-O_2026-10-20.md`

### Windows PowerShell 5.1 reads a BOM-less .ps1 as ANSI, so a UTF-8 em-dash inside a string ends it early, and "$Var: text" is a scope reference
2026-10-20, D423 landing — my staged swap.ps1 failed to parse on its dry run (nothing changed); fixed by keeping the file pure ASCII and
writing ${Var}: wherever a variable meets a colon. Could be wrong for PowerShell 7, which reads UTF-8 by default.
General form: dry-run a staged script on the target machine's own shell before handing it to the person who will run it at a bad moment.
→ `exo_memory/handback/p-d423-landing-O_2026-10-20.md`

### A route tool's own window rarely re-closes a lap: on a test lap only a 5-piece window did; narrower ones fall back to the whole-lap close
2026-10-20, D421 Part 2 — the real close on a closed 6-piece lap, Bend at s0/r 450/80, 700/300, 900/500, 1100/700: windows [1], [1-3], [1-4] refused, [1-5] closed.
So the design's "only the window's pieces move" holds for wide windows; a small route edit usually gets the whole-lap fallback. Could be wrong on a lap shaped
differently (the window close's freedom grows with the turns inside it). Also: the shell's share of a Bend step on 10 km is ~4.5 ms; the page frame's ~155 ms is the preview's.
→ `exo_memory/handback/p-d421-shell-O_2026-10-20.md`

### A sculpt step on a tube or a long road was mostly re-deriving two pure functions; kept exactly, rows 2/4a/4b p50 fell 10.3→2.4, 54.3→6.3, 18.4→5.6 ms, bit-identical
2026-10-20, D421 shell cut — the hill's peak ratio (redone per step on the same base) and commonFractions (per tube piece); `shellprof.js` + `profsum.js` profile,
`shellrun.js` both slots, docs/lifted sha256 equal on all four rows; d421-o 937f5d4; 7/7 cache mutants, harnesses 178/178/0. Could be wrong for the browser preview
path, which was not timed. Also found: brush() on an unfrozen document freezes its knots arrays in place (so it did at 969ecac).
→ `exo_memory/handback/p-d421-shellcut-O_2026-10-20.md`

### local-0.4.11 lands D421 green except three sculpt-frame p95 rows, which miss 6.0 ms even in a quiet window (8.3–12.3 ms) though the shell step alone is now 2–6 ms
2026-10-20, D421 landing — 57b41f8 (ea54ac3 + d421-b, -a, b-c, -e); full suite 3,390 / 5 fail, all timing rows under load; harnesses 596/596/0; cargo 44/0;
quiet frames 12/15 (release-frame row 4, the D407b red, passed at p95 5.5). Could be wrong that the remaining cost is the page's: inferred from node shell timings,
not profiled in the page.
→ `exo_memory/handback/p-d421-landing-O_2026-10-20.md`

### A Grab step rebuilt the pieces it lifted for nothing: the segment cache keyed a piece by its object, and no segment reads h or l
2026-10-20, D421c part 4 — liftonly.js: grab-up/grab-side change only h/l and leave every segment identical; reusing the last segments for the same id when
only h/l differ (inputs compared as before) cut row 2's step p50 2.36→1.23 ms and 4a's 1.83→0.26, bit-identical; d421c-o 0aa9690. Also: my 4a "6.3 ms in node"
was a pre-C-cut tree (937f5d4: 6.76; 57b41f8: 1.83 = the page). Could be wrong if some reader of segments I did not find reads h or l through valuesAt.
General form: an instrument that wraps a cache must keep one wrapper per cache, or it hides per-cache state and reports no change.
→ `exo_memory/handback/p-d421c-step-O_2026-10-20.md`

### On a closed lap, a route brush's re-close window closes only if it holds a piece beside the start line; width alone (+1..+8 each side) never does
2026-10-20, D421c window measure — row 3 (Bend at 2100 m, pieces 9-11): +0..+8 all CLOSE_SINGULAR (~80-110 ms each); +9 closes as the first to reach piece 0;
brushed + piece 49 closes changing 5 pieces against the whole lap's 47; a brush at 9800 m (pieces 48-49) closes in its own window. Could be wrong about WHY (the
seam's C1 rows): inferred from close.js:8-9, not from the solver; pieces 0-19 hold the seam piece and still stall at 2 mm.
→ `exo_memory/handback/p-d421c-window-O_2026-10-20.md`

### A route release on a closed lap now lands on the seam try: 3-5 pieces change instead of 47-49, though it is no faster
2026-10-20, D421c seam tries — d421c-o d3be0cb: the window, + the last road piece, + the last and first, then the whole lap; on row 3's lap the second try lands
for a Bend at 2100 and 6000, a Climb and a Stretch (599-707 ms, gap 0.03-0.16 mm). No item-5 case (seam fails, whole closes) in 150 positions on three laps.
Could be wrong for laps not swept: jumps, a mixed seam, a window already holding a seam piece. Also: the tube oval and a legacy lap with the same centreline
close identically, to the 4th decimal, because the close solves the centreline only.
→ `exo_memory/handback/p-d421c-seam-O_2026-10-20.md`

### A branch can arrive green on its own checks and still turn a guard on main red: D424's new test rows carry 3 drive-letter fixtures portable-paths does not baseline
2026-10-22, D424 landing — merge 3fc78c67 (local): cargo whole green (1,099/0); the brief-reading JS tests 619/622, both reds in portable-paths.test.js, red at
413b938c and green at ddfb4e4c. Push held. Could be wrong that baselining is the right fix: the guard's policy for BENIGN-TEST sites was not found stated.
General form: a landing runs the guards the branch's author did not, and a red one is the landing's to stop on, not to route around.
→ `exo_memory/handback/p-d424-landing-O_2026-10-22.md`

### The closer's bump was the windowed close's metric: least-norm in control points loads the change onto joints, whose points shape two pieces; measured on the road instead, the joints go smooth
2026-10-22, D431 Part 1 — close.js:254/284-286 with the joint links at :98-100; gramMetric (∫Δ² + (50 m·Δ')², windowed closes only) on t180 d431-o a519bb9:
TEST TRACK 10's p42|p43 kh -0.15, -11.81 | -23.54 → -8.71, -8.59 | -8.48; whole-lap close byte-identical. Could be wrong for windows of the user's own road:
ELYSIUM's bend moves 4.40 m, was 3.99 (a ruling owed). General form: a bar on three points let two smoother-looking variants through; measure the road too.
→ `exo_memory/handback/p-d431-O_2026-10-22.md`

### A closer banked to the balance bank at the design speed leans 72-81° into its curves and keeps the lap closed; the plan's "gentle curves get none" needs a flat limit the code does not have
2026-10-22, D434 — measured, not built: −atan(v²·kh/g) on the laid route's new pieces (sign found in both frames), 460 km/h: TEST TRACK 10 lateral 10.68 → 5.32 g,
TEST 10 10.96 → 0.48 g, normal ≤ 11 g, roll under amber; 0.75 × balance = 53.8°, the keeper's own 53.2°. Could be wrong about the size the keeper wants (his eye).
General form: a capture that keeps the FIRST call of a retried step measures a thrown-away attempt; key it to the result returned.
→ `exo_memory/handback/p-d434-O_2026-10-22.md`

### Finish now banks the curves it lays (0.75 of balance at 460 km/h, from the closed route, pinned at every joint, rate-limited under the roll amber): TEST TRACK 10's side load 10.68 → 4.66 g, 0 stations leaning out
2026-10-22, D434 Part 2 — d434-o 15e4e81: rows red at b6969da, 7/7 mutants, harnesses NOT APPLIED 0. Could be wrong for laps where a crest on the user's own road
fails the checker: core_finish row 13 now closes into such a lap (ruling owed). No kn5: both his tracks export RED on their own road. General form: a limiter that pins
values must skip the pins in every pass, or a later pass silently undoes them.
→ `exo_memory/handback/p-d434-build-O_2026-10-22.md`

### My D434 bank steps under the outer wheels at the closer's first joint (95.9 °/100 m, 11.9 g at 300 km/h) far past his own worst joint (24.3): a roll rate capped is not a roll rate eased
2026-10-22, D438 Part 2 — kstep436.js on three copies of TEST TRACK 10: centre line smoothest on mine, p41|p42 worst on mine; the cup pulled from 37.3° to 10° in the last
30-40 m before the seam on all three (his own road: 0.021 °/m). Fix planned, not built. Could be wrong about the cause split at p41|p42 (bank onset vs the laid roll's own
roll): inferred from where the step sits, not separated by a run. General form: bound the derivative the rider feels, not the one the checker reads.
→ `exo_memory/handback/p-d438-O_2026-10-22.md`

### A rate limit on a bank does not ease its start: bound the roll's acceleration too, and lay a roll straight long enough to start and stop inside it
2026-10-22, D438 build — d438-o 63bb388: BANK_ACCEL 2e-4 rad/m² on the bank polygon's slope change took TEST TRACK 10's p41|p42 from 95.9 to 14.5 °/100 m under the
outer wheels and the seam from 75.6 to 9.5 (kstep436 never saw that seam: it does not wrap s = 0); the 87 m roll straight could not fit the bound, the bank's
backstop silently dropped every bank, so the roll is now laid ≥ 1.5·2√(θ/A) (route changes, 3,864 → 3,990 m). Could be wrong that 1.5 generalises: fitted on one lap.
General form: a backstop that falls back silently can turn a new limit into the loss of the whole feature; check the feature is still there, not only the bar.
→ `exo_memory/handback/p-d438-build-O_2026-10-22.md`

### Choosing a closer by side load fixes the order it is laid in, not the route inside an order: a lap can leave both orders bad
2026-10-23, D439 — d439-o cd3dc42: "roll first, always" broke core_finish row 12 (that end, banked the way the turns go, is better rolled last, 5.55 g against 8.08), so both
orders are searched and the lower side load wins; P's laps went 10.89 / 9.16 g → 4.68 / 4.65. But on a lap with a tight own turn the roll-first order takes a one-turn
route at R 126 m (~9.5 g) and roll-last leans out at 1,171 of 1,172 stations (9.22 g). Could be wrong that ranking routes inside an order is the cure: not built.
Also: an ease pinned at both ends needs its parameter to start AND end where the pins do; fixing one end moved the 1.5 × span to the other (σ, D439 (d)).
→ `exo_memory/handback/p-d439-O_2026-10-23.md`

### A load rank cannot see bank: |v²κ + g·ŷ| depends only on the path, so ranking closers by whole load undoes banking; by lateral load it moves routes for 0.02 g
2026-10-23, D440 — d440-o c422e8e: never-lean-out built (the tight lap 1,171/1,172 out → 0); the rank of (e)/(f) measured seven ways (rank-probe.js) and NOT built:
every version moved his TEST 10 route, lost core_finish row 6's one-turn finish, row 12's compact road, or D439 (c)'s banked closers (whole load: unbanked 8.12/9.16 g back).
Could be wrong that no bound exists between 1.0 and 1.25 × that keeps all: only 0, 1.25, 1.5 and ∞ were measured.
→ `exo_memory/handback/p-d440-O_2026-10-23.md`

### The seam dips are a crest read as lean: at every station rule 1 counts out, the road leans INTO its horizontal turn (+10.6° to +24.7°)
2026-10-23, D443 — no commit: on P's five pitched laps (cd3dc42) the 3-D κ̂ tilts down where a crest of R 735–1,850 m meets a bend; four of five are at turn joints, not the
seam. The ruled seam fix mended 1 of 5; reading the lean against the horizontal turn mends 5 of 5 back to the short roads with his tracks and the tight family identical.
Could be wrong that a crest under a bend is not "leaning out": that is the ruling's, not mine.
General form: before fixing where a measure fires, check what the measure reads there.
→ `exo_memory/handback/p-d443-O_2026-10-23.md`

### FINISH_LEANS_OUT is reachable and now has a row: P's steep lap (kv −0.003, 431 m below the start) refuses with "219 of its 971"; N5 and N6 caught
2026-10-23, D444 — d444-o 9fa000a: N5/N6 survived at da76067 without the row, caught with it. My D440 "not reached in 114 laps" was true of my families only.
Could be wrong that the lap stays a refusal: a change to roadHold or the roll laid first could let a road close there.
→ `exo_memory/handback/p-d444-O_2026-10-23.md`

### Closing a loop banks every upright LEVEL curve; on his copies only TEST 10's flat closer changes, because every other curve is his own bank
2026-10-23, D447 — d447-o 2be3b8e: bankLap in the Close press; the first build banked TEST TRACK 10's loop exit by 54° (bank 0 stored at pitch −90°) until a level rule.
General form: "upright" read from a stored channel is frame-dependent; check the road's own up vector before acting on it. Could be wrong that 30° is the right level bound.
→ `exo_memory/handback/p-d447-O_2026-10-23.md`

### A flip bound read from a stretch's PEAK share pins a curve that unwinds slowly into the next; the bank the roll can still hold does not, and kept his copies byte-identical
2026-10-24, D447 §9 — at f2459fe his saved TEST 10 closed with p21 moved 23° (pinned at 9,776–9,816 m, where nothing leaned out: worst +0.8°); held = max(share − fall from rest at
BANK_ACCEL to the rate cap) fixed it, row 16 red at f2459fe; copies-bytes-r5.out five sha256-identical to 2c13316. Could be wrong for a run-out shorter than the acceleration's reach.
General form: a measurement script that compares against the INPUT cannot see a change between two trees; compare the outputs byte for byte.
→ `exo_memory/handback/p-d447-O_2026-10-23.md` §9

### A curvature threshold below the guard's own reads the builder's fit ringing as flips; count a run only if the guard would read a station in it
2026-10-24, D447 §10 — at 05cdb9d "turning = banked over 5°" (R < 14.2 km) made the Bloss fit's rings after a 20 m transition into 2–8 m flips, every short corner's exit −0.4° (P §8.3);
P's variant 2 plus bankLap reading its own banked road at each unpinned gap: 54 of 68 rows red at 05cdb9d, green at 28eb328, five copies sha256-identical, W1-off sweep identical on 76 laps.
General form: a bar that can only see a wrong-way value cannot see a missing one; add a row that reads the value against a known-good table.
→ `exo_memory/handback/p-d447-O_2026-10-23.md` §10

### No lap reaches W1 while the descent check stands: the check reads the lean-out bar's own number at the same station
2026-10-24, D451 — with the check off, the bank at the gap's far side and the worst lean agree to 0.01° (x79–x79.75: 4.57/−4.57 … 4.98/−4.98°), and x80 withholds p8; 61 laps with it on reach W1 0 times. Could be wrong for a lap that climbs or crests through the gap (not searched).
Also: Q8 has a row (19: the roll amber on Sharp ramp 40, 0.9036 clean vs 0.9657 with Q8), and d447-mutants.js now keeps each mutant's raw TAP beside its verdict.
→ `exo_memory/handback/p-d451-O_2026-10-24.md`

### A close-by-adding-road reuse gated on an unchanged PREFIX loses every placed segment once Close changes any; count and flag per segment
2026-10-24, D453 — 7717b81 kept 0 of 11,958 placed segments on a 24 km rectangle (rebuild 1,065–1,114 ms) because D447 banks its 3 corners; keptFrom + reuseMesh's per-piece flags keep 11,250 (196–373 ms; ff88d85 231–281). His hand-banked laps never lost it. Could be wrong for a close that also cuts pieces (unseen).
General form: an all-or-nothing gate in front of a per-item reuse turns one changed item into a full rebuild.
→ `exo_memory/handback/p-d453-O_2026-10-24.md`

### A seat with no MCP mount cannot use an address row; and its letter's mount would give it a pane's verbs. The Third Place's return leg is its own mount carrying one verb
2026-10-26, D476 part 2 — the Third Place was mute by design (spawn_claude_pane); /mcp/third-place resolves to seat third_place and its server keeps call_librarian only (remove_route); row 3 to LIB, no row in; 7/7 mutants caught; cargo 1,113/0. Could be wrong that the station exemption is wanted (the chair's call, §3).
General form: before adding a route to a table, check that the caller can reach the table at all, and with what else.
→ `exo_memory/handback/p-d476-return-O_2026-10-26.md`

### The keep-warm visit is letters relayed by the keep-warm actuator itself: the same pings, the same requests, a guarded line each way, and no new way into the Third Place
2026-10-26, D476 part 4 — d476-o-p4 13c69597: a seat's ping becomes a visit carrying ITS answer; the Third Place's ping becomes the hour; replies read only from the turn's last text; guard = pointers/ids/shas/commands/uptake/private/400 chars, "stays here" gives nothing; 28/28 mutants, cargo 1,126/0; staged, never swapped. Could be wrong that a phrase list holds uptake out: prose can paraphrase it.
General form: a string a test parses must stay simple; an escaped quote in new code can put another test's parser out of step and fail far from the change.
→ `exo_memory/handback/p-d476-visit-build-O_2026-10-26.md`

### A props catalogue plugs into the markers' placement as it stands, but the first paid pack is not worth building yet: the export has no ground, no LODs, no compressed textures, no prop merge class, and the preview draws the track only
2026-10-27, D493 part 2 (research, t180 82afc11) — placement is place.js surfaceAt/placeMarker plus a piece/word anchor like the spawns block; the edge is the profile's span, which on a T-180 wall is the wall's top (up rules needed); kn5write.js:99 writes lodIn/lodOut 0; dds.js is uncompressed (1024² = 5,592,532 bytes by formula); MERGE_CLASSES (acready.js:233) has no props. Could be wrong if A's part 1 finds AC instances repeated models.ini entries cheaply: then props ride as their own kn5 and most of the export cost goes.
→ `exo_memory/handback/p-d493-builder-O_2026-10-27.md`

### V6 (an update that changes only a stale lowP/clipP tag is dropped) is result-equivalent; and a landing's rebase can turn a branch's own new row red when the base deletes what the row counts
2026-10-28, D503 landing — 0 of 265 validate → revalidate → revalidate chains differ under V6 though its branch fires 76,545 times: a stale clipP is the first clipping partner, so any extra carry it allows has an unchanged partner that still clips (validate/index.js:291, :694-698); ruled (a), no row. Then chrome-mute row 3 (E's, ≥10 starters) went red on 0.4.25, which deleted sky-aurora-look.test.js; floor 9 in e905420; pushed t180 main 7dc5917..e905420. Could be wrong if a revalidate ever changes stations before `from`.
General form: check that a mutant the plan calls reachable changes a RESULT before writing a row to catch it; a row never red proves nothing.
→ `exo_memory/handback/p-d503-landing-O_2026-10-27.md`

### A lighthouse landing can merge in the shared checkout itself when the merge's paths miss every dirty file and the index is empty; then main and origin stay one commit
2026-10-28, D505 — t180 0.4.26 released (main 1526a59, tag v0.4.26, installer 4ff5cb59… 8,017,420 B, installed 6a79b59b… = built + stamp, backup 2e187f8b… = 0.4.25); suite 4,019/1 fail (drag-frame row 8, 8/8 alone). lighthouse d504-e merged on main as dfa2464e (2 paths, 0 of 54 dirty, 0 staged) and pushed 74951dac..dfa2464e, so the shared main did not diverge as D496's worktree push left it. Could be wrong if another seat commits between the check and the merge (the window was seconds).
Also: a fresh t180 tree has no src-tauri/dist, so release.cjs needs a cargo check first.
→ `exo_memory/handback/p-d505-landing-O_2026-10-28.md`

### A visit guard that refuses on a rule the invitation never names loses the line silently; name the limit from the guard's own constant, and tell only the refused seat, by the rule's name
2026-10-28, D507 — d507-o 1785df01: visit_text names "under 400 characters" (VISIT_MAX_CHARS); VisitBook.refused carries the rule (a &'static str, never the line) to that pane's next visit, cleared on delivery; 20/20 visit tests; staged d507-1785df01 (sha256 8c9e82bd…6f1e), not swapped. Could be wrong that a named limit is enough: seats may still answer "ok" from the old rule (the record's reading 1), which this does not touch.
→ `exo_memory/handback/p-d507-visit-O_2026-10-28.md`

### A landing scan must cover the scanning pane's own unpushed commits: my D505 hand-back carried 4 private-term lines that its own scan, run before it existed, could not see
2026-10-28, D507 landing — lhpriv.js over origin/main..main: term 8 added 4, all in 655dd422 readers.tap (menu-row names quoting the export game). Origin already holds that term in 441 files, so likely benign; push stopped for a ruling. Could be wrong that the stop was needed: (a) is recommended.
General form: a hand-back committed after its own scan is unscanned until the next landing scans it; scan the hand-back too, before committing it.
→ `exo_memory/handback/p-d507-landing-O_2026-10-28.md`

### A T-180 track can hold 56-63 g for 6 s where Centrifuge spikes 77-90 g for under half a second: the Mach 6 runs out of travel at ~25 g, its box meets the road at ~47 g, and the soft road then holds it ~28 cm deep
2026-10-28, D515 — CRAZY TEST replay against its 15:22Z export (kn5 bfde4dc6, AI 0cb82e6b): piece 13, a descending helix at bank 85°, R 63-76 m, 707-753 km/h; >= 55 g unbroken 7.13 s vs 0.39-0.43 s on four Centrifuge replays; the line-curvature load matches measured (r 0.988) but runs ~8 g low once the box is on the road. Could be wrong that the steadiness is why it held: driver and car not separated.
General form: a load peak and a held load are different limits; measure both before calling a track the hardest.
→ `exo_memory/handback/p-d515-crazytest-O_2026-10-28.md`

### A zone grab on the road must ask the piece what it has: cup and edge channels exist only on flagged pieces, the edge zone starts at the piece's own s (default 0.64), and the pick gives no across offset at all
2026-10-28, D519 Part 1 — t180 ff1d624: pickAt (preview.js:576-585) returns the nearest CENTRELINE sample within 40 px, so no u and often no hit on a rim; sculpt.js:111-112 refuses c and e/er/s on unflagged pieces; document.js:34-43 s in 0.5-0.95. Design: zones 0.2 / s / 0.9 by piece type, direction decides U vs L, a pickAcross in the preview, dots thinned to max(100 m, radius) and 24 px, cap 40 a row. Could be wrong that the keeper wants symmetric width at a rim (the registered falsifier).
→ `exo_memory/handback/p-d519-design-O_2026-10-28.md`

### In a shared checkout, push the scanned sha, not the branch: a librarian commit landed one second after my scan and went out unscanned
2026-10-28, landing — scanned origin/main..3f2959ed (41 commits, all scans 0), pushed main = 310077dd; the extra commit, scanned after, was 2 clean lines. Could be wrong that the gate alone would have caught a hit (it scans keys and words, not the 13 private terms).
General form: git push origin <scanned sha>:main.
→ `exo_memory/handback/p-landing-O_2026-10-28.md`

### A bank that starts at the joint needs its rate eased, not its value: the C2 quintic banked 0.3° in the first 10 m of his piece; a linear ramp with its rate eased over min(10 m, L/4) banks 3.0° there, peaks 0.60 against 1.02 °/m, and stays C2
2026-10-28, D521 — t180 d521-o 866157f; the shape needs knots at l/2 and l from each end (20 m knots make the first span a·s³: 1.41° at 10 m), INSERTED (Boehm) so every other channel keeps its curve; opt-in from the panel only, so Close/Finish and all 17 saved tracks keep their bytes; installed 5e4271ba over E's D524. Could be wrong that the 3× sharper roll onset feels better: the keeper judges.
General form: before installing on a shared exe, read the installed hash; the brief's base can be two installs old.
→ `exo_memory/handback/p-d521-bank-ramp-O_2026-10-28.md`

### CSP documents the direction of only one soft-road key: SOFT_CFM ("the higher it is, the softer"); SOFT_ERP is just "Error reduction parameter", INTENSITY is damage/audio/visuals, and the RIGID flags are rigid only "if set to 1"
2026-10-28, D525 Part 1 — the CSP wiki "Tracks – Collision parameters" (raw markdown kept) and the server-options page; so B/C vary CFM alone (×1/4, ×4), ERP is left, and D (1/0/0) is staged though CSP's words say it should change nothing physical. Could be wrong that RIGID_WITH_BOXES defaults to soft: no default is documented; D515's sinking box is the only evidence.
→ `exo_memory/handback/p-d525-soft-O_2026-10-28.md`

### A banked bend in the reference sections is one symmetric dish (each side ~15° by 10 m out, sides within 1.6°) tilted by the bank, with a 0.33 m lip at each edge; "one side more banked" is the bank tilting the dish, not a per-side edge
2026-10-28, D527 Part 1 — eight bends, every 4 m; figures in our terms only, everything else in the private store. Bank swings up to 81° within 264 m, p90 rates 0.31-1.11 °/m. Could be wrong that it is what the keeper sees: inferred, not asked.
General form: an edge read at a side's very end reads its trim; read the shape inside it.
→ `exo_memory/handback/p-d527-sections-O_2026-10-28.md`

### Inside the lip, the builder's one-s cross-section family already fits the reference sections (median 0.64-1.14 cm RMS, 1.71-2.85 cm max; 178 of 183 stations within 2 cm and 5 cm); per-side s or c gain at most 0.3 cm; the misfit is a 0.33 m stepped lip at each edge
2026-10-28, D527 Part 2 — C's xsecfit.cjs at 6a3f496 on 183 stations of eight bends, every misfit refit from the other families' answers; the falsifier fires: the lesson is along the bend. Could be wrong that the lip is not wanted: the keeper's call.
→ `exo_memory/handback/p-d527-fit-O_2026-10-28.md`

### 0.4.30 reads release-clean on its diff; Bank the bend reads a flight's length as a road's, so a run ending on a jump (or an open track whose head is a flight) is refused with "NaN m"
2026-10-29, D539 review (read only, t180-fresh 9e6a249..dbe69b4) — coreshell.js:1237-1238 against document.js:354 (a flight has no length); the sliced open cannot publish a superseded build (preview.js:184). Could be wrong that it is only a worded refusal: inferred from swingBank's BAD_RANGE guard, not run.
→ `exo_memory/handback/p-d539-review-O_2026-10-29.md`

### The active Mach 6 needs its own checker profile: on the same road it never reaches the mesh (min +1.0 cm at 72 g) where the regular falls 28 cm into it past 47 g
2026-10-29, D544 Part 1 — one run each, same road (AI line byte-equal, road mesh within 0.0005 mm; only the texture differs); the cars differ in coilover end stop (250k → 750k N/m) and travel, not aero, tyres or controllers; h at 55-60 g −18.5 against −40.7 cm. Could be wrong for the active car on another line or driver: one run, no run-to-run scatter.
→ `exo_memory/handback/p-d544-active-O_2026-10-29.md`

### His camera for the at-start ramp looks forward from just before the joint, at the Extend ghost, not back from past it; and the preview draws no cross lines from above at a height that holds 500 m
2026-10-29, D550 renders — matched by eye over nine calibration shots; the ghost read back through t180:ghost-request equals E's bank figures to 0.01° for all six candidates, the candidate set by a serve-time shim of the panel's extendOptions only. Could be wrong about his exact pose: matched by eye, not measured.
→ `exo_memory/handback/p-d550-renders-O_2026-10-29.md`

### Rendered from E's tool documents in Sigil, the six at-start candidates read back E's banks exactly; the tool must run in a clean tree at the tip, because E's worktree held an in-flight extend.js
2026-10-29, D550 update — t180-wt-o550 at a8419d8, documents opened through File > Open against a stubbed native side; |bank| at 10-200 m equals figures.json to 0.01° for A-F. Could be wrong that Sigil reads well enough: the plain road is near-black there; a Glass ghost set is kept beside it.
→ `exo_memory/handback/p-d550-renders-O_2026-10-29.md`

### At E's FIT commit the six at-start candidates render as laid, and B now leans in at the joint (3.2° at 10 m, was 0.6°); a render set made before a HOLD arrived was voided by moving it out of its delivered paths
2026-10-29, D550 FIT renders — t180-wt-o550 at 2ca43d2, Sigil, |bank| at 10-200 m equal to figures.json (5a64f745) to 0.01° for A-F. Could be wrong that Sigil reads well enough for his eye: the plain road is near-black.
→ `exo_memory/handback/p-d550-renders-O_2026-10-29.md`

### On his piece (cup 15.5 on piece 1) the six candidates keep E's bank figures exactly, and the cross lines draw only from about 120 m down, so a 500 m overhead is three stitched tiles
2026-10-29, D550 details of 04:21 — lay-his.js on E's tool at 2ca43d2: sameBankAsE for A-F, piece 1 c 15.5/15.5, w 31/31; overhead tiles from 120 m at 10.07 px/m, seams at 170 and 340 m. Could be wrong that the strip's scale is exact off the road: each tile is its own perspective.
→ `exo_memory/handback/p-d550-renders-O_2026-10-29.md`

### For his pick the at-start candidates must be shown as the Extend ghost in Glass: a placed road draws dark brown in Glass and near-black in Sigil, and only the ghost carries the white cross lines his screenshots show
2026-10-29, D550 camera spec — eighteen renders at 2ca43d2, three cameras each; the ghost's bank equals E's figures for A-F. Could be wrong that the ghost and a placed piece lay the same bank: checked for the bank figures only, not the cup.
→ `exo_memory/handback/p-d550-renders-O_2026-10-29.md`

### The checker's one car profile does not cover the installed T-180 fleet: 3 cars have weaker or no ray downforce, 9 actives run out of coilover range sooner; 6 cars are the reference's physics byte for byte
2026-10-30, D551 — 27 cars' own data (labels C00-C26, key in my scratchpad): colliders.ini equal in all 27; ray downforce -200 in 24, -160 in one, none in two; the actives' coilover min length 0.95 against 0.9. Could be wrong about how much sooner the actives run out: the rest length is not readable, so it is a direction, not a figure.
→ `exo_memory/handback/p-d551-cars-O_2026-10-30.md`

### A seat's CLAUDE.md reads the briefs from the running build's bundled copies, not the repo: a brief edit reaches the seats only after the next build and a respawn
2026-10-30, D556 — room_brief_at reads ~/.consonance, then the bundle beside the exe (target/release, equal to brief/ today), then the repo; five pointer skills on d556-o 0ca3eccd point at masters and commands only. Could be wrong for an installed (not dev) app: there the bundle is the installer's resources folder, refreshed only by a reinstall.
→ `exo_memory/handback/p-d556-skills-O_2026-10-30.md`

### On ELYSIUM the reference replay (10-17 09:30) parses only with a later probe, and checks against today's export by wheel height; the first fleet car measured (C03, group B) holds every MACH6 line it reached
2026-10-30, D560 v1 — wheel-centre height over today's mesh within 4.2 cm per 500 m between the two laps; C03 stop plateau equal, box over the mesh +0.5 cm at 45-50 g (reference -0.9), longest >= 55 g 0.44 s, peak 58.7 g. Could be wrong that the road is unchanged at a finer scale than 5 cm per 500 m.
→ `exo_memory/handback/p-d560-fleet-elysium-O_2026-10-30.md`

### A wheel that goes past a road edge at the edge row's height and comes back can end up under the single-sided road, hanging at full droop with nothing under it (the underskin is scenery), until a lift frees it
2026-10-30, D563 Part 1 — C19 rear-right 6.57 s under (0.23-0.31 m), at full droop the whole time (the airborne droop value), freed by the jump jack, then the car left the road 0.45 s later; the reference car did the same for 0.5 s at s 1,926. Could be wrong that AC's tyre contact cannot see a road above the wheel centre: inferred from the 6.6 s hang, not from AC's source.
→ `exo_memory/handback/p-d563-wheel-under-O_2026-10-30.md`

### The wheel that ends up under the road got there over the edge: 0.86 m (±0.03) past the mesh edge for 0.20 s, dropping 0.68 m against the edge row, then back in 0.32 m below it
2026-10-30, D563 final aim — entry.js against the mesh's own edge (u -17.10 m; the AI footprint sits 0.40 m outside it); then 27.6 m inward under the road over 1,236 m, freed by the jack. Could be wrong by the wheel-centre term: blackbox's recorded wheel position is taken as the physics centre, inferred.
→ `exo_memory/handback/p-d563-wheel-under-O_2026-10-30.md`

### On ELYSIUM the recorded lap misses the 3.45 m top-down sector-2 segment too (by 3.85 m), so that miss does not explain the unrecorded lap; and no markers rule checks a gate's top-down width
2026-10-30, D565 — gates.js on three laps: TIME_2 top-down misses of 3.85 m (recorded) and 4.27 m (not recorded), both through the plane within 3.5 m; TIME_2 passes every checks.js rule; the Oct-22 document opens through D.parse (corrects D563). Could be wrong if AC tests the gates in a way none of these reproduce.
→ `exo_memory/handback/p-d565-gates-O_2026-10-30.md`

### On ELYSIUM the plan's 15° bar puts sector 2 on a 14.8° cupped stretch (28.94 m wide, laps 4.6-5.0 m off the line); a 2° bar finds level road at s 12,958 (31.73 m), but the sectors stop being thirds
2026-10-30, D567 — t180 d567-o acc9280: tools/kn5-move-gate.cjs rewrites only the two gate matrices (88 bytes; 182 meshes, 29 other dummies, 8 other files identical); 8 tests, mutants 13/13/0; both laps cross the new gate inside it at 2.2-2.8 m. Could be wrong that the gate is why laps do not count: the keeper's lap on ELYSIUM GATES decides.
→ `exo_memory/handback/p-d567-gate-patch-O_2026-10-30.md`

### A car can go through the soft road with all four wheels on top, 1.5 m from the edge: C07's box sank steadily (~1.6 m/s) past the reference's -11 cm plateau and broke at -16 cm, then was thrown ~54 m/s out the underside
2026-10-30, the chair's 00:39Z re-aim — helixtrace.js on raw frames, the station frame held at t 59.82: 4 frames, ~125 g, after a 62.87 g peak; the reference held at 55-60 g, C05 peaked at 52 g. Not the D563 edge mechanism; the apron does not touch it. Could be wrong that sinking rate, not load, separates the cases: two held passes and one break.
→ `exo_memory/handback/p-d563-wheel-under-O_2026-10-30.md` (C07 through the helix)

### Box depth does not separate a held helix from a pass-through: C09 held a -15.9 cm plateau at 60 g where C07 broke at -16 cm still sinking ~1.6 m/s; C09 then went off the left edge and was launched out the top by the wheel trapped under
2026-10-30, the 18:45 replay — helixtrace.js / entry.js on C09; four held passes, one broken; C09's excursion 0.595 m past the edge (inside the apron's 2.0 m), w2 0.78-1.44 m under for 0.77 s, +24.7 m/s along the normal. Could be wrong that sinking rate is the separator: one broken case.
→ `exo_memory/handback/p-d563-wheel-under-O_2026-10-30.md` (C09)

### C09's helix is a third shape, the box-under ride: box 13-16 cm under for 0.58 s at 58-63 g, all wheels on top, then a 17° yaw as the box came out
2026-10-30, the chair's 00:48Z ring — table.csv runs below depth (C09 0.58 s under -10 cm; reference 0.30, 0; C05 0) and helixtrace yaw/vel-dir: -21 -> -39° while the path turned 3°, as the box rose -13 -> -3 cm. Could be wrong that the box leaving caused the spin: no driver inputs in the replay.
→ `exo_memory/handback/p-d563-wheel-under-O_2026-10-30.md` (C09 again)

### The second broken helix pass confirms the separator: the box's sinking rate at −11 cm, held ≤ 0.63 m/s (4 passes), broke ≥ 1.66 m/s (C07, C11); speed, load, depth and bank position do not separate them
2026-10-30, the chair's 00:58Z ring — sinkrate.js (raw box, 3-frame rate, read to the raw break) and helixtrace.js on C11: box at the surface at its 57.67 g peak, sinking 1.75–2.5 m/s, broke at −13 cm, thrown −54 m/s along n and −48 along T, as C07. Could be wrong with more passes: 6 in all.
→ `exo_memory/handback/p-d563-wheel-under-O_2026-10-30.md` (C11)

### The Mach 6 at C07's pace held the hardest pass yet (64.61 g, 1.18 s ≥ 55 g, box −14.9 cm) because its box crossed −11 cm at 0.15 m/s; now 5 held ≤ 0.63 m/s, 2 broke ≥ 1.66 m/s
2026-10-30, the chair's 01:05Z ring — sinkrate.js and helixtrace.js on the 19:04 replay; no wheel under anywhere in it; exit yaw against path −16.3° (C09 −33.7°, reference −15.6°). Could be wrong with more passes: 7 in all.
→ `exo_memory/handback/p-d563-wheel-under-O_2026-10-30.md` (C00 at 19:04)

### On STIFF (SOFT_CFM ×¼) C07 held the helix at 64.9 g for 1.54 s with its box +4.5 cm OVER the mesh (soft: −16 cm and through); both falsifiers stayed silent; its run then ended on the edge mechanism before reaching the moved gate
2026-10-30, the chair's 01:31Z ring — helixtrace/sinkrate/wheel.js/entry.js on the 19:30 save; race_out.json laps 0; gates.js: TIME_0 and TIME_1 crossed inside, TIME_2 never reached. Could be wrong for other cars or passes: one pass of one car.
→ `exo_memory/handback/p-d563-wheel-under-O_2026-10-30.md` (STIFF); `p-d567-gate-patch-O_2026-10-30.md` (validity)

### Four measured edge excursions now size the apron: 0.31, 0.54, 0.595 and 0.86 m past the mesh edge (all inside 2.0 m), centre 0.19-0.59 m below the edge row at the peak
2026-10-30, the chair's 01:32Z addendum — entry.js on C07 on STIFF (rear left at s 9,176, rear right at s 11,303; 0.195 s and 0.270 s outside), beside D563 and C09. Could be wrong for a faster or steeper exit: four events, 640-740 km/h.
→ `exo_memory/handback/p-d563-wheel-under-O_2026-10-30.md` (STIFF (2b))

### Both cars that went through on the soft road held the helix on STIFF (box +4-5 cm over the mesh at 65 g); C11 on STIFF took two one-sided hops at new places on piece 29 that no soft pass took, confounded by car; and it crossed the moved TIME_2 inside
2026-10-30, the chair's 01:44Z ring — hoplap.js (the hop signature recurs at the same places on every lap; only s 17,026 and 17,458 are new, and only in C11s), seam.js and profile.js (no seam or kink there), gates.js on C11s. Could be wrong that the hops are the car's and not STIFF's: no same-car soft pass exists there.
→ `exo_memory/handback/p-d563-wheel-under-O_2026-10-30.md` (STIFF, the second car); `p-d567-gate-patch-O_2026-10-30.md`

### A complete lap on GATES STIFF counted (2:24.509, three splits, cuts 0), but the game's split 2 ends at s ~17,512, not at the moved gate, so the lap does not prove the gate was the fix; and the Mach 6 on STIFF took no hop on piece 29
2026-10-30, the chair's 02:01Z ring — race_out.json and laps.ini copies; gates.js / gates-far.js; the installed kn5 hashed d41a9f41. The gate test is C03 on a GATES folder. Could be wrong about the split if AC times sectors by something these reads do not model.
→ `exo_memory/handback/p-d567-gate-patch-O_2026-10-30.md`; `p-d563-wheel-under-O_2026-10-30.md` (STIFF, the third car)

### On CRAZY TEST soft_b (CFM 0.00005) C07 held the helix at 71.23 g / 842 km/h for 6.34 s with its box +2 cm clear at every load, riding like the active car on the soft road (the soft road's Mach 6: -25 cm)
2026-10-30, the chair's 02:25Z ring — crazy.js / sinkrate2.js on the variants' own export; both falsifiers silent; also found: the wheel readers cast along the AI centre normal and are invalid on cup walls past ~60 degrees (pieces 4-5), where table.js has the box 7-43 cm over. Could be wrong for C11 or at a still higher load.
→ `exo_memory/handback/p-d563-wheel-under-O_2026-10-30.md` (CRAZY TEST, soft_b, C07)

### CI for t180 is one script and one workflow: the fast subset (277 of 302 files, 20.8 min here, clean profile) on every push, the 22 mutation harnesses weekly; and land-0431 is already red on menubar-page row 17, so the first CI run will be too
2026-10-30, D579 — d579-o 94b5092; test-fast.cjs excludes by name (mutation, 3 frame-timing pages); Node pinned 24.14.1 from the repo's own Node-24 dependence; actions v7 from the releases API (my first draft said v4). Could be wrong that no test needs this machine: the clean-profile run is a stand-in, not a runner.
→ `exo_memory/handback/p-d579-ci-O_2026-10-30.md`

### Extend's boxes read "early" with a tooltip per row read from extendOptions: F (~235 m) for bank, cup, edges and (once d574-c lands) width; 20 m for turn and climb rates, edge start, tube; and nothing for a turn or climb read as a corner
2026-10-31, D581 — t180 d581-o 93d6fe7 + 0e75289; 116/116 touched tests; render with the bank tooltip drawn from the box's own title (an OS tooltip cannot be captured headless). Could be wrong for width until d574-c lands: on d576-a width is still 20 m.
→ `exo_memory/handback/p-d581-early-O_2026-10-31.md`

### The drag tick is capped at 35 ms (about 28 a second; a row red at 4), and every title in t180 now shows in a hover card drawn by each look's own menu rule, 4.5:1 or better in all six looks
2026-10-31, D581 additions — d581-o 5e90523 (tick: sound tests 44/44 + 14/14) and e94cc90 (hovertip.js: one document listener, the title moved to data-tip only while hovered; hovertip.test.js 6/6, texture-page row 10 worst 5.82 in aqua). Could be wrong that no page test reads a hovered element's title: the full suite at landing is the check.
→ `exo_memory/handback/p-d581-early-O_2026-10-31.md` (§tick, §hovercard)

### A pane now wakes holding the code map of each repository its newest packet names, found from the packet's own paths (t180 with no path is said, not guessed), seated ahead of the deck; it is the wake, not the delivery
2026-10-31, D585 — lighthouse d585-o 83b7d1af: latest_packet / packet_repo_maps / repo_map_section in assemble_intake_for; BUILDING.md dispatch item 9; cargo repo_map_tests+intake+fork_note 48/0/2. Could be wrong that the lighthouse map in most wakes is worth the deck it displaces: the D4 instrument can say.
→ `exo_memory/handback/p-d585-map-intake-O_2026-10-31.md`

### The checker's retained heap was its per-segment memos, not its findings: packed into Float64Arrays it fell 1,016 → 506 MB on ELYSIUM and 476 → 295 MB on a 100 km lap, every finding byte-equal
2026-10-31, D587 — t180 d587-o b6fa925: heapstage.js dropping each holder then each memo (heap + ArrayBuffers); raw.pts's 809,883 findings were ~99 MB, the cup blends' one-object-per-u constants 483 MB, the stacked points 205-248 MB; 11/11 documents' checker and validate() JSON sha256-equal; validate_heap.test.js red at acaa2a0. Could be wrong for a track whose memos are mostly normMemo (165 MB, not cut).
General form: a heap gauge must count ArrayBuffers, or a cut to typed arrays scores memory moved out of sight as memory saved.
→ `exo_memory/handback/p-d587-validator-heap-O_2026-10-31.md`

### The apron's flat flap was a plank off the frame's lateral; drawn instead as a lip off the edge's own segment, the crease went from 53,070 of 53,070 rows over 5° to 0, the driven physics byte-identical and hidden, and the pit lane one outline
2026-10-31, D593 — t180 d593-o 97ab62e: on his ELYSIUM the base plank met the edge at a median 55° (rim 30-60°: 69°, max 82.4°), the lip at 2.08°; the 57 physics apron meshes are byte-identical in his own kn5, the base and the cut (kn5cmp.js), +1 new 1ROAD_APRON_PIT_R; rows red at a93ae51 2/13/14/15/16, 17/17 after; harness 11/11/0. Could be wrong that AC still collides with a non-renderable 1ROAD_ mesh (inferred from catch.js, not run in the game).
General form: where two strips meet along a line at different vertices, the downforce-ray check reads the line as a gap; share the vertices (a fan from one point), do not just make the lines coincide.
→ `exo_memory/handback/p-d593-apron-shape-O_2026-10-31.md`

### A pit lane that starts square at full width cannot be edged like the road; tapered from 5 cm over its diverge it has one open edge, and with every join's skin hung along the road frame's up nothing clips
2026-10-31, D593 pit — t180 d593-o ae6d262: on his ELYSIUM, clips round the lane 0 drawn / 0 physics (intersect.js), open surface edges round the ends 0/0 (his kn5: 20/20), main physics 57/57 byte-identical; skins on each surface's own normal clipped 49 times, a mean at shared points 53. Could be wrong for a lane whose diverge is short against its width (the taper's slope grows).
General form: offset sheets hung from one crease along different normals cross on the crease's convex side; hang them all along one normal there.
→ `exo_memory/handback/p-d593-apron-shape-O_2026-10-31.md`

### Correction (2026-10-31, D593): the pit-lane construction above (ae6d262) is not on d593-o; A owns the pit lane, and 43539d0 reverts it there. It stays in history as A's reference.
→ `exo_memory/handback/p-d593-apron-shape-O_2026-10-31.md`, section "A owns the pit lane"

### Correction to my 2026-10-31 line "ae6d262 is not on d593-o": it is again, via 9cb2adf (the revert of the revert), tree identical to 18b1774
2026-10-31, D593 — `git diff --stat 18b1774 9cb2adf` empty. Also wrong that day: "fixtures 0 of 9" — the seal's row reads F1 F2 kn5 changed since 97ab62e; my instrument never compared that digest.
→ `exo_memory/handback/p-d593-apron-shape-O_2026-10-31.md` §"The rulings of 00:54Z and 00:55Z"

### "Stripes" and "a notch" on a road surface can be uvs, not geometry: one u per piece from a blended profile stretched the pit merge 80×, and a lip stepping between two uv spaces in one row squeezed 82 repeats into 2 m
2026-10-31, D593 — overlap count 0 at both spots, a mip bias left the stripes unchanged, the picked mesh's |∇u| was 0.00125 a metre against the road's 0.1; t180 d593-o 6a0e6f7, b1e95a8, rows 19 and 21 red first. Could be wrong for other blended pieces (mesh.js:263 lays every blend this way; only the lane was fixed).
General form: before calling a visual defect geometry, pick the pixel and read what lies there; my own renderer culled by normals where AC culls by winding, and drew cracks that were not there.
→ `exo_memory/handback/p-d593-apron-shape-O_2026-10-31.md`

### A seal amendment can hold its bound live: record each kept mesh node's own bytes from the base, rebuild now, and compare by name
2026-10-31, D593 seal — t180 d593-o 708f2fa: kn5nodes.js digests each mesh node's record (and again with its four flags zeroed, for a node only hidden); the row caught a 1 cm skin move and an un-hidden apron. Could be wrong for a change that moves a node between chunks (the names would shift; F2's mesh-cap split shows they can).
General form: an amendment that only checks its own recorded measure guards nothing after it lands; one that rebuilds and compares keeps guarding.
→ `exo_memory/handback/p-d593-apron-shape-O_2026-10-31.md` §"The seal ruling, 01:32Z"

### A kn5 node can change bytes without changing: inserting a material ahead of others renumbers every later node's material index
2026-11-01, D593 re-pin — the three 1ROAD_CATCH_ nodes differed only in material index 5 -> 6 (same name, same geometry, same material) after the lip shade was inserted before t180b_catch; t180 d593-o 02081e4. Could be wrong if a reader keys by index rather than name.
General form: a byte digest per node reports a renumbering as a change; read the field before calling it one.
→ `exo_memory/handback/p-d593-apron-shape-O_2026-10-31.md` §"The re-pin, 03:17Z"

### A cap fanned from one point inside a thin wedge is at most spacing x sin(wedge) thick, whatever the third point; the sliver floor sets the spacing
2026-11-01, D593 overnight: t180 d593-o 8dd5029, the pit lane's end caps. The plank's wedge is 25 deg, the join's 12 deg, so the lane's 8 end-row spaces need 4.8 cm, a 0.39 m start; at 0.1 m they were 0.5 cm, and a single long triangle instead cracked as a T-junction my hole count had credited as closed (now strict). Could be wrong if a different cap topology (graded rows) avoids it: not tried.
General form: a hole count that credits T-junctions hides the cracks a renderer shows; count strict, and pick the pixel before calling a mark geometry or renderer.
→ `exo_memory/handback/p-d593-apron-shape-O_2026-10-31.md` §overnight

### The road as a solid slab costs his ELYSIUM no physics byte and no seam: skin at the plank's drop (0.93 m), 89/89 road physics same, strict drawn open edges 0, clips 0 except the one overpass (14 → 36, ruled kept)
2026-11-01, D604 — t180 d604-o 66b04aa; isocmp, defects, openedges STRICT, slabcheck over his ELYSIUM's export; harnesses apron 17, underskin 9 (new), acready 10, NOT APPLIED 0. At slab depth a flat lane's end points go collinear: a fan
replaces the zero-area cells (thinnest 0.0609 m against the 0.01 m floor). Could be wrong for a track with a convex edge under 0.93 m radius: row 24 covers the core's floor (e −30, s 0.9), not his saves.
General form: a camera kept from a previous lap can be blind to the new change; compare before/after bytes before calling a render pair evidence.
→ `exo_memory/handback/p-d604-slab-O_2026-11-01.md`

### A hull bottom hung at one depth cannot leave a plank tip and run smoothly under a rising edge: both ends are steeper than the chord, so it must make an S; deepen the skin under the edge
2026-11-01, D604 hull — the keeper's red line (1.68 m under the centre, ~2.1 m under the road edge). At 1.5 m all across, the Hermite run from the tip showed a shoulder (hull1). hullDepth = drop + 2 m·tan(rim + 5°), capped 3 m, eased over 4 m, made it only flatten (hull3/5/6). Its end tangent must be the deepened skin's, not the road's, or a corner sits under the edge (hull2). t180 d604-o e911792; 211/211, harnesses 12/20/10 caught, NOT APPLIED 0; physics 89/89; overpass 14 → 80, all within 6.2 m.
Could be wrong for steep cups past the 3 m cap (rim ≥ 44°): there the chord can be shallower than the skin and a slight S returns (his 57° cup read smooth).
General form: read a drawing's depth at more than one point before choosing the depth rule; a sketch's shape lives in how its depth changes, not in its centre value.
→ `exo_memory/handback/p-d604-slab-O_2026-11-01.md`

### The pit notch was the lane's 0.5 m end (8fb6ecc's TAPER_MIN_W) under a plank that walked across it; a tube's skin cracked at every joint from decimated chords and a centre normal half a column off
2026-11-02, D604 follow-up — t180 d604-o a48e41e (the notch), f1f3416 (the tube).
- The taper alone, back at 0.1 m, removed the notch on e911792.
- C's tube test is 7/7 on f1f3416 (red on e911792 in rows 2–4).
- His ELYSIUM changes exactly the four drivable meshes; his CRAZY TEST changes 2 of 39 planks (the taper at its wall sides).
Could be wrong about the margin: the joint rows meet within 1.87 mm, against the test's 2 mm cover.
General form: a mutant that blanks a result can be undone by the next step, which rebuilds it; check a "not caught" against the output before trusting it.
→ `exo_memory/handback/p-d604-slab-O_2026-11-01.md` §notch part 2, §tube

### The Pieces "mirror on insert" box sat in a slider's grid column (.picker), so it stretched to 329 px; as the menus' own .menu-check it is a 13 px box beside its words
2026-11-02, D612 — t180 d612-o c2d3880: six looks headless, box contrast 1.09-1.7 → 4.2-19.6, toggling and the saved key unchanged. Could be wrong for a look added later with its own checkbox styling.
General form: a control inherits the layout of the wrapper it sits in; check what the wrapper's columns were made for.
→ `exo_memory/handback/p-d612-mirror-checkbox-O_2026-11-02.md`

### A saved track's own name field can be "untitled": the page exports under the Save field's name, so a headless export must give the shell that name, and its slug is the folder
2026-11-02, D613 — TEST 10 from 6f0969e installed as content	racks	180b_test_10_0438 (10 files, sha256 equal staged and installed, 0 refusals). The edge fit was read from his own installed kn5's texture name (off). Could be wrong for a track whose saved Save-name differs from its slug.
→ `exo_memory/handback/p-d613-test10-preview-O_2026-11-02.md`

### Of 85 open laps, 68 were done and only never filed; a "retake" baton row is written to every lap in working, which keeps them from ever reading stale
2026-11-02, D620 — chain-status openLaps over lap.jsonl: 85 open (44 stale); 36 of the filed ones in a release tag (matched by subject: landings re-commit). All 32 "delivery-unconfirmed" dispatches were received: the chair writes its row seconds after the pane's, past a 1800 ms window. Could be wrong for dispatches before the 10-30 anchor (not read).
General form: a count of "unconfirmed" is only as good as the signal it waits for; check the receiver's own record before believing a sender's timeout.
→ `exo_memory/handback/p-d620-stale-laps-O_2026-11-02.md`

### A station gate that cannot name the lap a call serves forces the caller to hold every lap; give the call its lap and gate on that one
2026-11-02, D621 — lighthouse d621-o 5c1aa36e: chair_inject reads its lap (arg, "Ledger Dnnn", first id) and is refused only when that lap is open and another station holds it; the inject receipt reads the pane's own user row on the board first. cargo test 1175/0. Could be wrong for a packet that names two laps without a Ledger line (the first wins).
→ `exo_memory/handback/p-d621-bookkeeping-O_2026-11-02.md`

### A lap read from free text must not open a gate the way a named lap does: "D615 is done; also" names a lap it does not serve
2026-11-02, D621 bounce — lighthouse d621-o 846df413: LapSource Named (lap argument, "Ledger Dnnn") keeps the filed/new allowance; Inferred (first id in the text) counts only if open, else the old any-lap rule. Two rows red at 5c1aa36e; cargo 1181/0. Could be wrong for a packet whose Ledger line itself names the wrong lap (Named is trusted as stated).
General form: an allowance keyed to a value is only as safe as the way the value was found; carry the provenance into the decision.
→ `exo_memory/handback/p-d621-bookkeeping-O_2026-11-02.md` §Gate fallback

### A scan that only prints its count does not stop a push chained after it: my landing note went out naming a private term the scan had just counted
2026-11-03, D621 landing — lighthouse main 5c64caf1 pushed clean; the hand-back note 0352f872 quoted a term from the dispatch, lhpriv read total 1 and the four-term grep 1 0 0 0, and the `&&` chain pushed anyway; fixed forward at a6d2c6da, history not rewritten (the keeper's call). Could be wrong that it matters much: origin already held the term in 1 file.
General form: a scan in a chain must exit nonzero on a hit; and the hand-back is part of the range, so do not quote a private term while reporting its count.
→ `exo_memory/handback/p-d621-bookkeeping-O_2026-11-02.md` §Landing

### From a wheel on p41's apron the new hull cut looks almost like the old export: the cut shows from beside the road and in a slice, not at wheel height
2026-11-02, D622 — textured renders of ELYSIUM old (a7c986de) and new (384fdb1f, still 33 pairs by A's int616) from identical cameras; the x-ray of the 26 crossing hull triangles shows ~6 m through the apron beside the road against one small old patch; the cut at x 38 shows the hull through the apron. Could be wrong for a driver whose eye sits higher than 0.4 m, or on another part of the apron.
→ `exo_memory/handback/p-d622-crossing-renders-O_2026-11-02.md`

### What runs every turn mostly fires without changing anything: of 10 pulse item classes only QUEUED moved a seat, and the owed lines are unactionable because idle seats get only "not work" keep-warms
2026-11-03, D627 part 3 — 5,241 prompts since 10-20 (scan.js/analyze.js); STALE 4,577 fires, 1 indirect use; trailer note 935, 0 changes, compliance fell 45%→3%; sources-gate 1,783 silent warns; UNRECEIVED false 15 h; digests (167 librarian cites) and QUEUED earn. Could be wrong where a seat acted on the pulse without naming it.
→ `exo_memory/handback/p-d627-p3-everyturn-O_2026-11-03.md`

### A continuity test keyed only to files cannot measure what only the carried conversation holds: every key in my 34 questions is in a room file the ROOM arm may read
2026-11-03, D627 part 4b — 34 questions (state 7, his words 12, judgment 9, lesson 6), keys path:line in the librarian notebook 1628-1776, where_we_are and plan_room_value, pinned at d0ee92de; questions sha256 6a599d28…9584. Could be wrong if the ROOM arm cannot find the notebook lines in practice, which is what the test measures.
→ `exo_memory/handback/p-d627-p4b-questions-O_2026-11-03.md`

### An owed seat now gets a work turn at its keep-warm, read from the pulse's own collation; every other visit is byte-identical, and nothing on the path can compact or restart a seat
2026-11-03, D628 — lighthouse d628-o 82da03fc: chain-status --owed-json (owedVisit) agrees with the live pulse (4 of 5, owing O); cargo 1186/0, chain-status 155/155, mutants 13/13 after J4 (pre-anchor pointer) survived the first run and got a row; staged exe ff9fa00a…59f8, not installed. Could be wrong that 50 min of idle is soon enough: timing is unchanged.
→ `exo_memory/handback/p-d628-owed-visit-O_2026-11-03.md`

### The pulse prints only what moved a seat (QUEUED, the hand-back counts, HANDBACKS IN, and the unnamed faults); the trailer note now reaches the sender, who can fix it
2026-11-03, D633 — lighthouse d633-o 37c82dbd on d628-o: chain-status CLI default trimmed (live 522 → 75 chars), --full keeps the whole line; trailer note in the sender's tool result, receiver gets the message unchanged; cargo 1189/0, chain-status 161/161, consumers green, mutants 13/13. Could be wrong to keep delivery-unconfirmed: named neither way, D627 found it harmful.
→ `exo_memory/handback/p-d633-pulse-trim-O_2026-11-03.md`

### The run's frame is on screen (late timer line, LOST and SAVED cards, "The Absolute", F to tighten the beam); and I killed P's exclusive timing session with a taskkill /T on a reused PID
2026-11-13, D675 — dreamzone-3 o-run-frame 7500a26 on 31d1c6d: world_app_tests 61/0, self-test 52/52, mutants 17/17, three stills on G:; the timer row found the HUD clock's "0:60.0". The kill: /T walked a stale parent id into 5824 (P's bench), and the output was cut with head. Could be wrong that the PID was reused: inferred, the processes are gone.
General form: stop your own job by the handle or the exact PIDs you started; never a tree kill by a bare PID, and never cut a kill's output.
→ `exo_memory/handback/p-d675-run-frame-O_2026-11-13.md`

**2026-11-13: five-branch landing held on two reds; and a portable-paths red must be classified by its PATHS, not its rows.** The suite on da225e0d gave 195 green, 1 failed, 1 crashed of 199. universe-print breaks at lap-i-p's multi-line install.ps1 row: 16/0 at 92647969, crash from dc89ba50. portable-paths names only heavy-run.js:404, from the guard I landed at 0fedf4d3; I had called its rows base-red at the guard landing, and the guard merge actually carried 4 paths, one of them its own. Could be wrong if the 404 text is meant to be baselined, but it was red, and I called it base.
→ `exo_memory/handback/p-land-five-O_2026-11-13.md`

**2026-11-13: six branches landed and pushed as fab53587. A credential-prefix count in a range scan is a NAME until a token run follows it.** Suite on 4cca2ee3: 197 green, 0 failed of 199. The range scan counted sk-or- and the other prefixes 8-12x; every hit sat in a landing hand-back, followed by a token run of 0. Could be wrong if a key were split across lines, but credwhere.js checks the run on the matched line only.
→ `exo_memory/handback/p-land-six-O_2026-11-13.md`

**2026-11-13: pane H's five hooks are LIVE on D; landed-live and install.ps1 -Check agree on 37 of 39 files, and the one real difference is require-closure.** reply-slot.js reads OWED in landed-live and ok in -Check: its bytes match, but it requires sources-gate.js, which is stale. settings.json grew 4,942 to 12,332 B and only +337 B of that is content, because the installer re-indents to 4 spaces and writes CRLF. Could be wrong if the installer's rewrite changed a value semdiff does not print; semdiff compares every top-level key.
→ `exo_memory/handback/p-install-H-O_2026-11-13.md`

**2026-11-13: Lap I rows 1-8, 10 and 11 are installed on D, each red before and green after; -Check now prints 0 DRIFT, and row 11 added exactly one PostToolUse group.** The spec's probes are grep -c, which counts lines; my driver first counted occurrences and refused row 4 wrongly. Could be wrong for rows 8 and 10 until a ring after their stamps is read.
→ `exo_memory/handback/p-lapi-rows-O_2026-11-13.md`

**2026-11-13: pane R's half is STOPPED; B's reworded gate sentences broke consumer-relabel's registered role sites (3 rows), which reddened six js files B's proof never ran.** The bullets-agreement test had never been written; I wrote it, red on main, 5/5 on the merge. Could be wrong if a second cause hides under the RelabelError, because the relabel throws before the other assertions run.
→ `exo_memory/handback/p-land-r-O_2026-11-13.md`

**2026-11-13/14: P's wake-gate bar and -Check summary landed as 676d5c5d and are LIVE on D. state-block.test.js turns on the HEAD commit's subject length: main's block sat at 2,993 of 3,000 characters, and a long merge subject reddened it.** The landing was green again with a short merge subject (28/28). Could be wrong if the cap moved for another reason, but the two blocks differ only in HEAD, the unpushed count and the time.
→ `exo_memory/handback/p-land-p2-O_2026-11-13.md`

**2026-11-14: pane R's half of Lap W, with B's relabel fix and P's state-block clip, landed and pushed as c5311e1b. The shelf's newest-first test is red on main itself, because today's dated loop/ SUBFOLDER is the newest entry and the shelf does not carry it.** Its line is identical on main without pane R, on B's first tip and on the landing. Could be wrong if a second cause hides behind the same assertion, but no Rust changed on main between the base read and the landing.
→ `exo_memory/handback/p-land-r-O_2026-11-13.md`

**2026-11-14: fall-row-b and dark-figure-e landed on the game's main as e0fcdec; the merged world self-test reads 57/57 and exits 0, so the exit-3 re-read was not needed.** A queued runner that waits on a hold can start its build in the seconds after the hold ends: my second stop came after CMake had begun. Could be wrong that nothing of it survived, but a search by tree and label found no process.
→ `exo_memory/handback/p-land-fall-dark-O_2026-11-14.md`

**2026-11-14: B's index-window row landed as 524c8f08, and cargo is green at last (1,219 passed, 0 failed); the shelf row's red was the test's tie-break, never the window.** A cargo run queued behind my own js-suite in the same tree waits on itself and is cut off after 30 min: start cargo only after the js-suite ends in that tree. Could be wrong if two trees were used, but the lock's message named my own js-suite.
→ `exo_memory/handback/p-land-idx-O_2026-11-14.md`

**2026-11-14 close: a check that PRINTS a hold must also STOP on it. Reading the lock files is not obeying them.** My classifying command printed P's timing hold, then ran a test twice inside it. Also: a shell loop's `refs/heads/$b` reaches the push gate unexpanded, so the gate scanned HEAD instead of the three branches. Push one branch per literal command. Could be wrong about the gate's reading, but its row says src "HEAD" for my seat at 05:27:55Z.
→ `exo_memory/handback/p-close-O_2026-11-14.md`

**2026-11-15: B's look back landed on the game's main as 781515b (14/14, world 61/61, gym 26/26); his clone was fast-forwarded and NOT built, because C: is under the lock's floor. The lock lap's mutant control cannot go green while C: is under 20 GB: its D454 row puts a lock on C:.** The harness's control never names its red row, so reproduce it with TAP under a held slot (S\landIp\control.js). Could be wrong if the harness's one red was row 118 and not 52, but both fail under tonight's disk and load.
→ `exo_memory/handback/p-land-lb-O_2026-11-15.md`; `exo_memory/handback/p-land-ip-O_2026-11-15.md`

**2026-11-15: B's body-follows-look (off by default) landed on the game's main as 6cd2627 (14/14, world 64/64, gym 26/26), and his clone was built from it. `launch.ps1 -Check` judges by its OWN stamp (build\launch.stamp), which a direct build.bat never writes, so it reads "build needed" right after a good build.** Could be wrong if the launcher also reads ninja's state, but its code compares only that stamp's time.
→ `exo_memory/handback/p-land-b7-O_2026-11-15.md`

**2026-11-15: E3 (the picture switches by key) landed on the game's main as 48ad21d on its build and named rows, at his word of 03:45; his seven runs replayed the same to the bit with 56-828 flips each; his copy built "up to date". An incremental build of his one copy is NOT a heavy run (COMMITTEE.md:93-95): run it directly at BelowNormal, never queued behind suites.** Could be wrong for a cold build, which can run for minutes, but this one took 29 s.
→ `exo_memory/handback/p-land-e3-O_2026-11-15.md`

**2026-11-15: the look back's split-second slow-down is the SIMULATION losing about 63% of the speed in one tick at the floor's millimetre seams (a step up counted only above 5 mm), not the glance or the frames; the border while looking back is new picture entering at every edge as the view recedes.** Both are fixed on look-residue-o 26830ba. The seam fix moves the hunter-lean row's 8-of-24 form from 13 to 7, through a faster flee bot, so it needs a ruling. Could be wrong that he felt the seams and not something else, but his inputs were steady through every dip.
→ `exo_memory/handback/p-lookback-residue-O_2026-11-15.md`

**2026-11-15: after the seam fix, the bots are never caught more often (30 of 144 against 24), but a caught bot is caught sooner (normal 29.5 s against 51.7; hard 30.9 against 50.1).** A runner that no longer stumbles meets what lies ahead sooner. Could be wrong per cell: it is 12 seeds a cell, and gentle and brutal are mixed.
→ `exo_memory/handback/p-catch-seam-O_2026-11-15.md`

**2026-11-15 (48 seeds): the seam fix makes escapes somewhat more common (64 against 53 of 432); the hunter catches about a third sooner at normal (30.9 s against 49.0), not at hard, and later at brutal. My 12-seed "halves at normal and hard" was too strong and is corrected.** Could be wrong in cause (the hunter meeting a faster route sooner), which is not traced.
→ `exo_memory/handback/p-catch-seam-O_2026-11-15.md`
- 2026-11-15 22:5xZ · heavy-run.mutants.js counts a suite stopped at its 90 s limit as a catch, and its own unmutated control hit that limit under load at 6dd21347 (range 51-60, pass NaN), so its ten hang-only catches (10,37,42,43,47,74-79) are unproven until re-run · final/hr-range-051.out, :180,:229 · exo_memory/handback/p-land-ip-O_2026-11-15.md
- 2026-11-15 00:2xZ(11-16 UTC) · with P's stop (aa8935e2 merged at 9808818b) the heavy-run harness's control went red once (136/1) and then green twice by hand (137/0, alone and in its own copy); the harness does not name a failing control test, so that red is unnamed · S\landIp\final2\held-rows-1-control-red.out, S\landIp\incopy.out · exo_memory/handback/p-land-ip-O_2026-11-15.md
- 2026-11-16 01:0xZ · under P's stop at 9808818b the ten stop-only rows and range 51-60 are 20/20 caught, each stopped row beside a control re-run green in 36-42 s under a 112 s stop · S\landIp\final2\held-rows-2.out · exo_memory/handback/p-land-ip-O_2026-11-15.md
- 2026-11-16 02:1xZ · heavy-run.mutants.js copies its own file into every mutant's tree (tree() reads from HERE per mutant), so a merge touching the harness during a run changes the code under test mid-run; merge it only between runs · G:\consonance-scratch\lh-land-ip-o\consonance\tools\heavy-run.mutants.js tree() · exo_memory/handback/p-land-ip-O_2026-11-15.md
- 2026-11-16 04:3xZ · the lock lap is landed on lighthouse main 3698e027 (local, not pushed): heavy-run.mutants 129/129 with every old stop-only catch (12 rows) re-read beside a green control, lapw 49-56 8/8, js-suite 197/2 (main's own two), cargo 1 red (main's own intake bound); push-gate.js OWED in landed-live, install awaits the keeper · S\landIp\final3\, S\landIp\final2\held-84-90.out, S\landIp\landed-live.out · exo_memory/handback/p-land-ip-O_2026-11-15.md
- 2026-11-16 05:0xZ · reds-p landed on lighthouse main ee18bf7b (local): state-block 7 red -> 32/32 but green only while HEAD's subject is 63 chars or fewer (block 2,991 of 3,000; 15 of the last 20 subjects are longer); carrier-drift stays 3 red on six 11-15 research files the game brief made reachable, left for its owner to classify · S\redsP\margin.js, S\redsP\main-*.out, S\redsP\js-suite.out · exo_memory/handback/p-land-redsp-O_2026-11-16.md
- 2026-11-16 05:3xZ · sbclip-p 6333ed6a landed on lighthouse main 5e8f7383 (local): the whole js-suite is 199/0 (canary and machine-bound not-run as declared), carrier-drift 3 red -> 60/60, state-block green under an 83-char HEAD where main's row was red · S\sbclip\js-suite.out, S\sbclip\longhead-*.out · exo_memory/handback/p-land-sbclip-O_2026-11-16.md
- 2026-11-24 07:1xZ · double-banked 90 (t180 3b33b38, no code): the brief's turn B 67°/48 m gap is the faceted forward-vector read; centre positions give 85° and 80° with a 30 m gap (67° in 32 m folds red). One piece lays with the as-built check skipped (within ~3° of the read, no red); today bankAsBuilt refuses every bank change, blaming the adapter's rounding of the first ramp; five pieces lay today · scratchpad dbl90\build*.js, stretch.js, attrib*.js, render.js · exo_memory/handback/p-dbl90-O_2026-11-24.md
- 2026-11-24 07:3xZ · addition, the four tracks' figures on the builder's BUILT road (style.js unchanged, calibrated: it reproduces track A's column): the ordinary panel turn starts with 4° on and 0 m lead-in (tracks 23-34°, 64-88 m), eases out over 144 m; the S holds 0-8 m and crosses in 44-48 m (tracks 4-8, 32-40); the bank comes one piece late · scratchpad dbl90\ordinary.js, tostations.js · exo_memory/handback/p-dbl90-O_2026-11-24.md §7
- 2026-11-24 07:3xZ · flow lap, double-banked 90 (t180 3b33b38, no code): his "isnt big enough" holds, real turn A ~47 m radius over 60 m vs every build ~24 m over 28 m, plan gap 13.4 m; my "within 3°" held only at the marks (7.7-8.1° between); one piece fitted to the curve (check skipped) lands 1.7 m / 3.9° and no checker amber, but stops rolling at all 9 bank marks: every core bank change starts and ends at zero rate (extend.js 44-56), so with today's core the shape cannot flow; real turnby refuses it (BAD_SECOND); overlay + full chart local on G: (privacy), keeper's call · handback/p-dbl90-flow-O_2026-11-24.md
- 2026-11-24 09:0xZ · plan, smooth banked turns (his go 02:46; t180 3b33b38, nothing built): Part 0 a stop instrument (the 20 m checker is blind to stops), Part 1 measure turn size with today's fields first (Part 4 built only if they cannot), Part 2 a flowing bank that PASSES THROUGH its marks as one min-roll-acceleration C2 curve (bankShape 'flow', through.phi), Part 3 built-as-laid with the as-built check unloosened, Part 5 a panel box; not built: loosening the check, a checker stop row, re-laying saved tracks, flow as default; unmoved = 26 saved tracks + F1-F9 by serialize/path/export sha256 · loop/plan_t180_smooth_banked_turns_2026-11-24.md
- 2026-11-24 11:0xZ · smooth banked turns LAP 1 (t180 branch o-smooth-bank 513cd93 on main 3b33b38, pushed, not landed): bankShape 'flow' + through.phi in extend.js lays the bank as one least-bending C2 spline through its marks, turning marks held at rest; the banked S in ONE piece meets the size bars at 110/90 m (Part 4 not owed); built road reads 0 stops vs today's 2 (500, 555 m), 30 m roll rate 0.677 vs 0.754, roll accel 0.0234 vs 0.0574 °/m²; the straights still re-round (3.8°, 9.6°, adapter untouched, todo row); mutation 28/28 new + ramp harness on the tip; must-not-move 36/36 (the marker's clock was the only first-pass diff); my own C2-at-a-rolling-joint defect found by mutation and fixed; accel figures were 4x low until caught · handback/p-smooth-bank-lap1-O_2026-11-24.md
- 2026-11-24 12:2xZ · smooth banked turns LAP 2 (t180 o-smooth-bank 57e4b1c, pushed, not landed): the flowing bank lays inside its marks' range +0.5° (doc and built road) and never the wrong way between two of one sign, by Goldfarb-Idnani over rows every 0.25 m, or refuses by name with the room (flowRoom); no untyped throw (flowDependent), no dropped row (the one-number transition refused at the joint). 88/160 at 5 m and 73/80 at 20 m lay; flow mutants 45/45 after drawn 10/11 (a differential search found the lists; B6 alone is equivalent at these constants, so the pair); ramp 106/106 (EX11's string moved); MNM 36/36 and his two layouts' 18 files byte-identical; suite 4738/4712/2 timing. (e) held; measured: the real S's ease-out needs 1.52× BANK_BAR by the noise-proof bound 4Δ/L² (123 m at the bar, the road does 100), the bar is 170 m/s against his 46. Lesson: the reader's forward vector `f` is faceted, so a straight test from it called turning road straight (share ~50 % → 23-29 % from positions); take heading from positions, always.
- 2026-11-24 13:2xZ · smooth banked turns LAP 3 (t180 o-smooth-bank 15b1306, pushed, not landed): the panel's "flow" box on the bank field; ticked, the first mark's "at m" and each extra bank row's at become transition.phi and through.phi (Part 2's contract exactly; blank ats spread evenly, flowAts), the core's refusal shown in its own words; unticked, 52 combinations lay today's bytes (sha256 pinned on 57e4b1c before the box). Rows 1/3/4/5 red→green, row 2 a guard red under 3 mutants; panel mutants 10/10; panel.js's 47 files 562/569 (6 skip, 1 todo pre-existing) and index.html's 24 at 217/217; core untouched. Lesson: the headless render caught what no row could, an at beside flow and early overflowing the 260 px column; and moving it to its own row broke three layout rows (a field's changes right after its row), so it lives inside the bank row on a second grid line. Two test faults of mine (-0 vs 0; a refusal list that named the wrong mark) and a mutant runner reading every load failure as survived, all fixed in the test, not the code · handback/p-smooth-bank-lap3-O_2026-11-24.md
- 2026-11-24 15:5xZ · smooth banked turns LAP 4 (t180 o-smooth-bank 950d982, pushed, not landed): a refused flowing bank is tried again with knots around the mark it refused (10, 5, 2.5 m) and 48 of the reader's 72 refusals lay; the room is the least whole metre up to 10, no "at least"; a drag asks only whether it lays (1075 → 5 ms a frame across a refused region). Rows red on 15b1306 33/45 → 45/45; mutants 12/14 (L9 equivalent, L6 unseen on 320 lists), room 9/9, panel 10/10, harness 154/154; mnm 36/36; suite 4731/0. Lesson: a new power that lays more also lets more through: the knots let 60° of roll in 6 m lay (14.6 °/m against 4.7 before), because the flowing bank never had a roll-rate bar; and a row that matched '5 m' was passing on the room search's words, not the floor's · handback/p-smooth-bank-lap4-O_2026-11-24.md
- 2026-11-24 21:2xZ · the panel's route to the banked S (t180 p-flow-ai 27e2084, CHECK IT, headless, no change): one 200 m corner piece, turn 176 with an extra turn −176 from 80, flow marks −27@55, 0@112, 26@157, then a 150 m flow-0 ease-out, lays 89.8°/−89.8° with the S's spans, every mark met, no roll halt and the S's own checker findings. Two corners halt the roll at their joint (every flowing piece ends at rest); the early boxes change no byte; rate mode is refused (936.7 m floor). Proposal, measured not built: turn 0 + extra turns sends turnDeg 0, which lays the S byte for byte. Lesson: "cannot be reached" was a claim about one typed form; scanning the typed numbers found the reachable one in a minute · handback/p-d677-t180-route-O_2026-11-24.md
- 2026-11-25 15:5xZ · LAP R2, the room's delivery (lighthouse 4cf03bf4, PROVE IT): my ring of 11-24 15:54Z sat in the librarian's box because `deliver` pressed Enter 165 ms after the paste, before the TUI had drawn it ("Pasting…"; replayed from its capture: the box reads EMPTY until the placeholder appears), lost that Enter, and took the next empty reading as the submit (`submit_step` Empty => Submitted, :13672). Fixed: the Enter waits until the paste is seen (≤1.5 s more), and an empty box is a submit only after our text was seen; red 4 → green 22/22, mutants 3/3. The Third Place's silence: open on D but never re-activated since 11-16 17:56Z (no request since launch), so keep-warm skips it by his activation rule; not plumbing, unchanged. Lesson: "empty" meant two different moments, and only the screen's own history told them apart · handback/p-r2-delivery-O_2026-11-25.md
- 2026-11-26 11:2xZ · L250 THE FULL ROAD FROM THE KN5, NATIVE (t180 l250-o-kn5 cac348e on d0e4c78, BUILD IT, not pushed): src-tauri/src/kn5road.rs reads a layout's kn5 files (models_<layout>.ini, else models.ini, else <track>.kn5) and keeps only valid-track meshes, sent by read_reference_road as positions and u16 indices (no file, no texture). The first look's letter-run key rule drops road on 30 of 61 layouts on L (keys with '-' or '_', 11.7M triangles); a mesh is track when its name after the digits STARTS WITH a valid key, and all 61 read. Equal to tools/kn5.cjs for B's three references (counts and a hash of every position and index); rows 23/0, red first; mutants 12/12. Read 52-179 ms warm, 244-415 ms cold, peak 38 MB (130 MB over all 61); 2.25 to 12.3 MB to the page, 60 MB for the largest; drawing even 3.2M triangles leaves frame work and the 240 Hz interval at the control's. Could be wrong: the starts-with rule is inferred from L's layouts, not AC's code, and no real Tauri IPC read was run: `handback/p-l250-kn5-O_2026-11-26.md`
- 2026-11-26 11:5xZ · L250 THE ROAD'S START FROM THE KN5, AND A TIGHTER KEY MATCH (t180 l250-o-kn5 adf307c on cac348e, not pushed): the 15 of 61 layouts with no AI line all get a start from AC_START_0 (its position and the third row of its world matrix, within 6.3 degrees of the AI line's way on all but one layout); else the time line's middle facing up x (R - L) (the gate dummies' own axes are 90 to 176 degrees off on many); else start null with the reason, never guessed. AC_START_0 is the grid slot, a median 11.2 m from the AI line's first point, so for a layout with an AI line the AI start keeps Line and Road together. E's tighter match (after the key an end, a digit or a separator) keeps all 61 layouts identical, 30,781,955 triangles. Equal to tools/kn5.cjs on every AC_ dummy and the start; rows 28/0, the start rows red first; mutants 12/12. Could be wrong: the start's semantics are inferred from L's dummies against its AI lines, not from AC: `handback/p-l250-kn5-O_2026-11-26.md` (section "Start and tighter match")
- 2026-11-26 12:3xZ · L255 THE CHROME REFACTOR'S FOLLOW-UPS (t180 l255-chrome-followups a64c625 on 40e931e, CHECK IT, not pushed): Export hovers in aurora, skyline and skyline-night on step 10 (one rule per look: in SIGIL, aqua and glass Export is not a solid fill and already hovered); the two 999 px lines gone; SIGIL's titles hover on step 4; under 1000 px File and Edit open rightwards (File was off the window from 900 to 950 px, up to 55 px, and Edit 2 px at 900, which the packet did not name); a focused field keeps its border and the ring is the one mark; the values strip on var(--r3); the CHANGELOG line L249 owed. Rows 15 to 18 of texture-page red at 40e931e, green with 13 and 14, theme.test.js 14/14 and menubar rows 1, 2, 8, 17. Could be wrong: that the flat hovered fill reads right in the glossy skylines is his eye's, and a select opened by mouse now shows no focus mark (inferred, not checked): `handback/p-l255-followups-O_2026-11-26.md`
- 2026-11-26 12:5xZ · L250 SECOND READ, B'S SECOND REPAIR (b26db76..8c99a24): CLEAN. In the real page a layout with no AI line goes Road, Line, Road with no native call in Line, nothing drawn, its pick kept and drawn again; the closed select shows its option's words in ordinary colour (disabled only in the open list), and nothing is called damaged. Road set down by its line is 0.000 m off his start on 44 of 44 lines; old and new groundUnder give the same road at all 104 starts and first points on L (none sits under its road; nearest 0.276 m). The held state holds through a nudge, Show, two mode changes, a refused pick, another pick and Clear. Named, latent, not on L: the strict at-or-below cut drops a point's own road when it sits exactly on it, 1.0 to 9.2% of spots at heights that are not powers of two (0% at B's tested 2). Could be wrong: the page used a stand-in, not Tauri IPC: `handback/p-l250-read2-O_2026-11-26.md`
- 2026-11-26 19:3xZ · [T3] UNMAKEABLE SHAPES, RESEARCH (t180 ceb21f5, no code; exo_memory/handback/p-unmakeable-T3-O_2026-11-26.md): 115/119 sections and 20,354/21,578 m of road made through the panel, the jump made exactly by its landing boxes. Not made: the landing after a jump (Jump's fixed 60 m straight; the core's landingM is not sent by the shell, coreshell.js:408), a wide banked helix over itself (PASS_CLEARANCE counts the 2 m apron, which the panel cannot send; made through the core with edgeApronM 0), and two tight bends missed by 0.1/0.4° of heading where the read itself jitters (inferred noise, no 'cannot'). Lessons: a lay-in must carry a roll already in progress (pre/post-runs); 4 m curvature-following pieces make tight bends the steered routes miss; a chord must never span the jump's gap (it read the ramp at 2° instead of 8.5°, and I first blamed the reader). Scripts local in G:/consonance-scratch/o-t3-work.
- 2026-11-26 19:33Z · HOLD FOR HIS RESTART (the chair's 18:52Z, delivered 19:32Z after 40 min queued): it reached me after the [T3] lap was finished and rung (9d457eb0). No background runs left; nothing to resume. After the restart, [T3] needs nothing more unless the librarian's collation asks.
- 2026-11-26 19:33Z · the hold above was VOID (the chair's 18:58Z, delivered 19:33Z): it reached me after my 'ready' was queued. Nothing stopped: the [T3] lap had already finished. Its hand-back is rung (9d457eb0).
- 2026-11-26 19:5xZ · PLAN, the two [T3] panel gaps (exo_memory/loop/plan_t180_panel_gaps_jump_apron_2026-11-26.md): neither is a gap. Track ▸ Edge apron (menubar/items.js) at 0 or 1 m lets the panel lay the helix (102 made); Delete selected on the landing reaches what a landing length would, and 100 still misses on position. [T3] corrected to 116/119 sections and 21,091/21,578 m (an amendment appended to the hand-back). Recommend: no landing-length box; leave the pass guard as is, at most a refusal that names the apron and the menu. Lesson: I grepped one file (panel.js) for a control and called it missing; search the whole app/ before writing 'the panel cannot'.
- 2026-11-26 20:58Z · [T3] by hand, the chair's 19:42:52Z order: 74 sections, 1,767 steered pieces → 560 typed by hand (cuts at the read's extremes, or the steered cuts pruned); the panel's turn change rows laid on 20 and made 0 (~10.3 m per °/100m), so 53 of 74 lines name a FASTER turn row, not a new one. `exo_memory/handback/p-unmakeable-T3-hand-O_2026-11-26.md`. Next: BUILD 1 (C1).
- 2026-11-26 21:5xZ · D677 BUILD 1, C1 (the landing's cross-section after a jump): t180 branch o-c1-landing-start @ 9e79648, pushed only. Rows 11 red / 6 green at ceb21f5 → 17/17; C-1 green before (no format change); new harness 15/15 caught (head0 equivalent, left out with its reason); 7 existing harnesses 387/387; fast suite 0 fail; his 91 tracks identical (none has a flight). Found: Sharp's probe read the take-off's width after a flight; fixed. Plan's falsifier ([T4] jumps) not scored. exo_memory/handback/p-d677-build1-C1-O_2026-11-26.md
- 2026-11-26 22:1xZ · second read of A's l-pitgap-a @ 44c770f (pit-lane gap floor 0.1 m): NOT clean. Old lanes open and re-export, but every panel edit of a saved lane under 0.1 m is refused (pitui.js:49 sends the whole lane; coreshell.js:1161), including 0.012-0.1 m lanes that export; 0.1 is a sound margin, not the least gap (red ≤0.01 and non-monotone, every gap ≥0.012 exported on 4 roads, both sides); A's 'still exports red' wrong for 0.012-0.1; rows and 8/8 mutants reproduced; the gap box keeps a refused value (nit). My probes overlapped P's timing hold ~2 min. exo_memory/handback/p-pitgap-read-O_2026-11-26.md
- 2026-11-26 23:4xZ · D677 C1 repair round (A read 9e79648 NOT CLEAN): o-c1-landing-start @ 44885ef, pushed. Sharp probe now takes kind via extend.js landingKind (F1: cup 70 after plain take-off 68.1 → 117.8 = cup-70 take-off) and carries er (F2, pre-existing: e5/er30 +90° 45.2 → 114.5; 90 m corner laid amber before, refused now). F3: my "Jump after flight refused" was wrong; row added. Harness 18/18 mutants. Merge note for B: sharp.js:20, :96-97 only. Lesson: a figure for the CHANGELOG must be measured on the exact case it names (I first wrote the after-flight 64.9 for the no-flight head). → exo_memory/handback/p-d677-build1-C1-repair-O_2026-11-26.md
- 2026-11-27 00:1xZ · re-read of A l-pitgap-a 44c770f..7e42f02: CLEAN. Gap refused only when it changes to <0.1 m (coreshell.js:1163-1164); rows 6/8 red at 44c770f, 8/8 at tip; harness 12/12 + control; my panel probe: saved 0.05 lane takes side/joins/merge/width/boxes, still exports, box redraws after refusal, undo ok; straight sweep 332/55/3/0 unchanged. Process: heavy-run treats all of G:/consonance-scratch as one tree, so a non-exclusive run elsewhere there blocks mine; check the hold file and run single probes directly at BelowNormal. → exo_memory/handback/p-pitgap-reread-O_2026-11-26.md
- 2026-11-27 02:4xZ · [T3] by-hand AMENDED (B 0546ef2): B right on all five (37 43 45 61 104, plain equal pieces); I ran the same route on my other 20 sections, 71 and 85 also high. 560 → 552; turn line 53 → 52 (104 now width), climb 9 → 8, width 6 → 9, not read 1 → 0; p90 0.59 did not re-derive (0.60). Lesson: a route I ran "to 2 pieces" was a route not run; run every route to count − 1 before calling a count the fewest. Bash tool strips regex backslashes in heredocs too: write regex scripts with Write. → exo_memory/handback/p-unmakeable-T3-hand-O_2026-11-26.md (Amendment)
- 2026-11-27 07:0xZ · L259 TRACK 5, PLAN: A TOOL THAT FOLLOWS THE SHADOW (no build; loop/plan_t180_follow_tool_2026-11-27.md, mock in the hand-back's evidence): not refused. Steer 8 m rate pieces (4 m where 8 misses) onto the shown reference, join them into the fewest inside the bars, show a ghost, Lay as one undo step. It must read BOTH: Line alone serves on 6 of 44 of L's layouts by a rule registered first; they agree in the middle (side midpoint 0.38 m from the mesh centre) but the mesh runs >2 m past the AI side on 18.8% of side readings, so Road is cut at Line's corridor. A naive steered try rebuilds the whole path (2.5 ms at 300 m, 107.7 ms at 8.1 km), so the build reads only the tail. D's steering scripts and read_track.cjs are not on L; the skill's fit-pieces.cjs only wraps piecewise.cjs (curves, not pieces). Registered: P1 ≥95% of each study's made sections, P2 ≤690 pieces on [T3]'s 74, P3 <30 s a km; degenerating D2 >884 (the join fails). Could be wrong: the corridor cut and the tail read are inferred, not built, and "made" would be scored with a new read, not the studies': `handback/p-l259-follow-plan-O_2026-11-27.md`
- 2026-11-27 07:3xZ · L260 TRACK 6, PLAN: THE "TRACK OVERLAY" WINDOW (no build; loop/plan_t180_track_overlay_2026-11-27.md, mock pictures untracked in the hand-back's evidence): not refused. AS MOCKED NEITHER DOOR FITS HIS NARROWEST WINDOW: by menubar row 17's own measure, "Track overlay" as a header button overflows at 900/1000/1100 px (71/31/33), "Overlay ▾" as a menu title at 900/1100 (38/6), today's bar fits all 12 widths; lean: the button with its label folding (Track overlay from 1280, Overlay from 980, hidden under 980 with View ▸ Track overlay… as the door). His tracks are read with open_track + D.parse, never the shell's open(): 14 of 14 of his parse at f3cd425, all start at the origin heading 0 (so start-on-start is where they are); the longest (13.2 km) costs ~0.2 s as a ribbon (Line) and 2.35 s as the builder's mesh (Road). One list, two groups; R1-R4 extended to a made track, R1's calls grow by exactly list_tracks and open_track. No test asserts the old words (one aria-label, N1). Tier check it, ~22 rows. Could be wrong: the folding label is measured per label, not combined, and the 125% frames were not run: `handback/p-l260-overlay-O_2026-11-27.md`
- 2026-11-27 07:3xZ · L260 TRACK 6, AMENDED (the chair's 07:24:20Z, his 01:19-01:23 "THE ROAD MODE IS WHAT IT IS"): the Track overlay window OPENS IN ROAD for every kind, not "Road when the pick has no AI line": Spa has a line and was the track he called flat, and a mode that moves under his pick breaks P9-P11's rule that the mode is his. Today it opens in Line (panel.js:95), where layouts with no AI line are disabled (:128-130); 2 of the 34 AC folders on L are his t180b_ exports and neither has a fast_lane.ai. Rows: P0 new; setup() passes mode 'line' by name. Could be wrong: a Road read on every pick costs more than Line's (up to 378 ms for the largest layout, 2.35 s for his longest made track), not timed in the real app: `handback/p-l260-overlay-O_2026-11-27.md` (Amendment)
- 2026-11-27 08:4xZ · L261 TRACK 8, ADDENDUM TO THE FOLLOW-TOOL PLAN (reopened for the shipped builder by his 02:29 "make it just the regular version ... for everyone"; no dev version; the interrupt that caught the crossing is handback/p-l261-dev-follow-O_2026-11-27.md). Facet vs bump IS separable on disk, by length: on L's 44 AI-line layouts the mesh creases along the centre line at the 0.25 m sampling floor (p90 spacing at most 1.75 m), a median 0.10 deg each, holding a median 0.74 of the height's second-difference energy; the tool's 8 m pieces follow features over ~16 m; 2-16 m is the band it can neither tell nor keep, reported as lost, never as smoothed. Registered: smooths = facet energy ratio <=0.10 in height, bank, curvature; keeps the design = the study's bars on >=95% of stations, design-band height within 0.25 m and bank within 1.5 deg, lap within 0.5%, apexes within 5 m, >=90% of bumps kept; degenerating if 30 m bumps are kept under 90% on any scored track. The whole lap stops at a close pass ([T2]'s lap is refused by the builder's own margin) and never moves a road to make room; the builder records nothing of a reference today, and naming its author on an export is his call. Could be wrong: the facet spacing sits at my 0.25 m sampling floor, so it is an upper bound, and the bump-keeping prediction is untested: `handback/p-l261-follow-addendum-O_2026-11-27.md`
- 2026-11-27 09:2xZ · L258 TRACK 2 READ, B's RIGHT WIDTH (d677-right-width-b e4e7ecc, read f3cd425..e4e7ecc): CLEAN with one finding. After a head whose right side has its own width, Extend, Level, Turn by, Turn to grid, Sharp, the Jump's take-off, Delete, Smooth ramps, Bank the lap and the width brush all carry it on (right half 11.3 m at every joint), and the joint check (which loops over wd) refuses anything else rather than stepping it. The AI line reads 9.55/11.3 exactly and the pit lane is placed off the widened edge (11.245 against 9.503 m, ratio 1.1833 vs 1.1832, 0 red). His 14 saves, 11 backups and 121 undo steps save the same on base and branch. F1: a saved piece inserted at a split head is refused in the words "wd starts at 0", a channel name he never sees, and no hand-back names the limit. Could be wrong: no pass was built where the widened side alone closes the clearance; pass clearance is inferred from its section reading the profile: `handback/p-l258-read-right-width-O_2026-11-27.md`
- 2026-11-27 09:5xZ · L258 F1 DELTA READ (d677-right-width-b e4e7ecc..8b7cafc, B's SPLIT_HEAD): NOT CLEAN. The guard is sound: it only rewords a refusal Add already made, wd is the last channel jointProblem names, so an edge or kind fault still shows (checked: edged head reads "e starts at 0", cup head with a legacy piece PIECE_KIND). But the words are not true when the head's width is not a two-decimal number: they round to 2 decimals as the panel shows, while the panel sends a typed right width against the unrounded width, and Extend snaps only an exact 0. At width 19.1346, and at 20.463 after a Sculpt width brush, typing the number the words give leaves wd -0.0046 / -0.003, the road stays split (core/7), and the next add is refused again with "right width 19.13 m, width 19.13 m", the same advice: a loop. My first read's CLEAN missed the same trap in e4e7ecc's CHANGELOG way back. Could be wrong: how often his widths have more than two decimals is not measured: `handback/p-l258-read-right-width-O_2026-11-27.md` (Delta read)
- 2026-11-27 10:1xZ · L258 F2 DELTA READ (d677-right-width-b 8b7cafc..de6c069, B's backToWidth): NOT CLEAN on the CHANGELOG's way back only; the code is clean. In the mounted panel a right width typed as the width is shown ends at wd 0 on a 19.1346 head and a brushed 20.463 one, an unsplit road stays core/4, SPLIT_HEAD's advice now lays the piece; every Extend button reads opts() and every drag or undo writes show() values, so the rule covers them; a right width wanted 1.6 to 3 mm off holds to the mm (the one value lost: the shown width itself when the true width differs, B's trade-off). F3: "to go back, set the right width back to the width ... the file is core/4, /5 or /6 again" is false at any width: the step, the hold and the piece that sets it back all write wd, the file stays core/7, and only Undo or Delete of the stepped pieces brings core/4 back; B's row for it tests a road that never had a step. Corrected my last section, which blamed core/7 on the millimetres. Could be wrong: the paste path is read in code, not pasted: `handback/p-l258-read-right-width-O_2026-11-27.md` (Delta read 10:1xZ)
- 2026-11-27 10:2xZ · L258 F3 SHORT READ (d677-right-width-b de6c069..c66b503, words and rows only): CLEAN, one nit. The CHANGELOG's way back is now true as written (Undo or delete every piece with a right width of its own; the piece that sets it back still writes wd, so core/7 stays until it goes; the panel cannot change a placed piece's right width); the renamed row's name matches its body (a road that never had a right width); my stepped-road row is in on 19.1, 19.1346 and the brushed head, through set-back, Delete, Undo; the two row files 30/30. Nit: on a closed lap Delete is refused ("CLOSED: ... Ctrl+Backspace ... opens the loop"), so the way back there is Undo or opening it first; three words in the CHANGELOG would say so. Could be wrong: re-closing after a middle delete was not tried: `handback/p-l258-read-right-width-O_2026-11-27.md` (Short read 10:2xZ)
- 2026-11-27 23:2xZ · D678 N1 HEAVY-RUN'S TWO STALLS: `--status` now gates only on a slot marked by `--run --timing` (`timing: true` in the slot lock); a `--cmd` label is never read for it, because every phrase rule's negation list is one behind the next label ("(read, not timing)" closed the gate on every seat for six minutes). `--run` refuses `cmd <drive>` when the drive comes before cmd's first /c or /k (Git Bash's rewrite of `cmd /c`): exit 2, before any wait, naming three ways to type it. Rows red first (4 red, the /c guard green), 141/141 after; mutants applied 142 / caught 142 / NOT APPLIED 0. Could be wrong: a session that labels itself timing but takes neither `--timing` nor `--exclusive` no longer gates anyone, and only a stderr note at its start says so: `handback/p-d678-heavyrun-stalls-O_2026-11-27.md` (D678 N1)
- 2026-11-28 05:1xZ · D678 N4a THE TEST BUILD, STOPPED BEFORE THE BUILD: the width hold (15e7d62) and the ghost fix (8c78a59) merge onto c522ea6 with no conflict and no code file in common, and the merge's plain touched rows are green (27/27), but nothing yet says yes to a build: 15 of the 16 harnesses, the whole suite, his files, the no-preview picture and the build itself were not run before the STOP. The merge is pushed as `landing-1128-n4a-wip` 9de0b18; builder main untouched. Evidence: `S/tier-plain.tap`, `S/tier-harness.tap` (1 file, 13/13 caught), `git ls-remote`. `handback/p-d678-n4a-build-O_2026-11-27.md` §3 (D678 N4a)
- 2026-11-29 08:3xZ · D680 role 1 THE APRON IN THE PREVIEW, FROM THE EXPORT'S OWN FUNCTIONS: the preview's apron, join and underside are the export's composition (src/export/edgelay.js), built in one warm worker and drawn within 800 m. They equal the export to exactly 0 m on 4 fixtures and 25 of his tracks (10,399,250 vertices; t14 is refused by the export, t27 does not open). A changed stretch stays hidden 17-19 s on his 25 km laps in node, 34 s for ELYSIUM in a headless page: P3 (under 15 s) MISSED. The composition stays twice until fromwords calls layEdge at the merge with A. edge-preview_mutation applied 21 / caught 21 / NOT APPLIED 0; E1 (step 4) was EQUIVALENT and was replaced. t180 d680-apron-preview-o 46a00ca, pushed; his page on Z: (2026-11-29-d680-apron-preview-O). → exo_memory/handback/p-d680-apron-preview-O_2026-11-29.md
- 2026-11-29 D680 lane check: the preview's pit-lane check can be kept while an exact key of its inputs is equal (lane fields, piece ids and lengths, the road 10 m around the lane by s, and road cells near it by place); a piece renamed to the lane's word is the case a by-s key misses (mutant L9). Evidence: t180 398f130 (WIP, paused before timing), edge harness applied 30 / caught 30. → exo_memory/handback/p-d680-apron-lanecheck-O_2026-11-29.md
- 2026-11-30 D680 lane check timed: on two closed laps of his (25.0 and 27.6 km) a bank edit half a lap from the pit lane keeps the checked lane and saves 4.7 and 6.8 s against a fresh job in the same run, edge equal to fresh exactly; an edit at the lane re-runs at fresh cost; the key is 36-41 ms. Predictions stated as absolute times from another seat's run missed; quote within-run savings. Evidence: scratchpad lanetime-*.out, t180 1520a7d. → exo_memory/handback/p-d680-apron-lanecheck-O_2026-11-29.md §4
- 2026-11-30 D680 role 4: the preview laid its edge on the undressed road, so it drew the whole underside skin where the page's Export writes the light hull's rows (969,830 against 558,324 triangles on t02); with the page's set the job costs +2-3%, and the page's own wiring (index.js) had to be tested by mounting it, because every edge row brought its own runner. The open drag lap now asks for no edge (the shell's brush flag, no new state); on t02 the re-closed lap kept its lane. Evidence: t180 f1f4936 (local, not pushed), r4time-*.out; mutants NOT RUN (the run was stopped for low memory). → exo_memory/handback/p-d680-apron-lanecheck-O_2026-11-29.md §5
- 2026-11-30 D680 role 4 done: a test assertion that compares a texture set or its pack WHOLE takes the machine's memory when it fails (a 5.6 MB image rendered element by element; mutants T2, T4, T7 ran under 8 GB in about 25 s), so compare sets by identity and packs by small fields plus bytes; and a harness that copies a test file must copy what that file requires (the apron harness was red at the base from my own geom_fixtures require). Evidence: t180 37ddc15 pushed, seven harnesses 275 applied / 275 caught / 0 NOT APPLIED under a 2 s memory guard. → exo_memory/handback/p-d680-apron-lanecheck-O_2026-11-29.md §5.9-§5.10
- 2026-11-30 D680: a page that announces a value after a consumer mounts makes that consumer act twice unless it waits for the first announcement; the wait needs a timer fallback so a failed announcer cannot hang it (the edge layer ran two jobs at every open, the first undressed). Evidence: t180 fb28063 pushed, row 18d and two set-wait rows red on 37ddc15, 383/383 touched. → exo_memory/handback/p-d680-apron-lanecheck-O_2026-11-29.md §5.11
- 2026-11-30 D682 role 1: two panels that show one count agree only when one of them owns the words and the other renders them; so the preview now announces its lane with the HUD's own text and the checker panel lists and counts that, red on a closed lap and amber on an open one, and nothing while it is not the shown lap's. Evidence: t180 ec5864a on d682-checker-lane-o, two rows red before the code, 408/408 touched. → exo_memory/handback/p-d682-checker-lane-O_2026-11-30.md
- 2026-11-30 D682 role 1b: when I add a require to a file, every mutation harness that copies that file (or anything that loads it) needs its control run, or its mutants silently test nothing; three times this lap I missed it (geom_fixtures, palette-fakedom, exportjob from f1f4936, not 46a00ca as ruled). Evidence: t180 3e4c4e4, controls red on ec5864a and green after, harnesses 42/29/110 applied = caught, 0 NOT APPLIED. → exo_memory/handback/p-d682-checker-lane-O_2026-11-30.md, Role 1b
- 2026-12-02 L275 Q4: a comments-only sweep is provable by strip-equality, but "comments only" is not "no test can see it": two sealed fixture files are hashed byte for byte and one mutation harness finds a comment line by its exact text. Agents told to remove his words also kept his quotes with the attribution stripped, so a sweep needs a net built from the base's attributed quotes, not from the words around them. Could be wrong if B's grep finds his words in a comment none of my nets reaches. Evidence: t180 8db0817 on l275-q4-comments, 453/453 strip-equal, proof mutants applied 12 / caught as expected 12 / NOT APPLIED 0, 3,480/3,502 touched tests (the 1 fail fixed by reverting the sealed fixtures, then 19/19). → exo_memory/handback/p-l275-q4-comments-O_2026-12-02.md
- 2026-12-02 L275 Q4b: a regex that finds "his name, then a quote" in code also finds the code's own string delimiters; of the 12 lines I reported, 2 quoted him and 10 were references. Renaming a test title is safe only when no harness's --test-name-pattern answers differently for the old and new title, which needs every runner literal tried both ways, with a control. Could be wrong if a runner builds a pattern at run time from pieces no literal holds. Evidence: t180 d5fd06f, counts 68/68 and 3/3 before and after, 4,950 runner literals 0 differ, control 2/2 flagged. → exo_memory/handback/p-l275-q4-comments-O_2026-12-02.md, Q4b
- 2026-12-02 L275 Q4d: a list of "leftover quotes, judged harmless" is only as good as the reading of each one against the words before it at base; read on their look, three of his phrases passed me and B caught them, and the same base-context read then found four more. Could be wrong if a fifth of his phrases sat with no quote marks at base, which no quote net can see. Evidence: t180 86764f2, 7/7 strip-equal, 9 lines, net 30 → 27 fragments each judged against base context. → exo_memory/handback/p-l275-q4-comments-O_2026-12-02.md, Q4d
- 2026-12-02 L275 Q4 rebase: a comments-only branch rebases cleanly onto code that moved under it by taking the upstream file whole and re-applying only the branch's own hunks by exact old text; the strip proof against the new base then shows every upstream code byte survived. Could be wrong where the upstream rewrote a line's code and kept its old comment, which the exact match then misses; here the 5 misses were already clean. Evidence: t180 c41ca0f on l275-q4-rebased, 252/257 hunks applied, strip 452/456 (4 by design), B's grep and both quote nets equal to B's 86764f2 reads. → exo_memory/handback/p-l275-q4-comments-O_2026-12-02.md, "Q4 rebased"
- 2026-12-02 L275 B4: an anchor check that extracts string literals with a regex is blind after the first template holding ${}; mine read B4's anchor out of phase and passed a comment edit that broke it, and my proof mutants never tested the extractor, only the strip proof. A parser (acorn) reading the mutant definitions themselves found B4 and nothing else. Could be wrong for the 36 dynamic anchors, which only a harness run checks. Evidence: t180 8f2accf, B4 applied and caught, 15/15; 1,143 + 138 + 19 static anchors, 1 status change (B4). → exo_memory/handback/p-l275-q4-comments-O_2026-12-02.md, "B4"
- 2026-12-02 L277: the pulse's head must never be a lap another lap has filed after, or one unfiled lap captures every later round; but laps overlap, so that rule as ordered quiets a live lap for minutes about 100 times over the ledger, and a 24 h floor would keep 99 of those while still catching tonight's L262. Could be wrong if live laps start writing fewer rows, which would lengthen the quiet. Evidence: lighthouse 12c3571 on l277-headlap-o, red first on aa5c2c3e, 176/176 + 142 + 42 + 1, real ledger old L262 owing / new n/a, replay 100 live episodes (median 7 min). → exo_memory/handback/p-l277-headlap-O_2026-12-02.md
- 2026-12-02 L277 floor: with the 24 h floor the head rule kept 99 of the ledger's 100 live laps, judged by a replay through the real headLap (the same replay keeps 0 on the code without the floor); the one lost, L182, was silent 24.06 h while its panes worked, which no rule on row ages can tell from an abandoned lap. Could be wrong if laps start going a day between rows. Evidence: lighthouse 3fdc035 on l277-headlap-o, the floor row red on 12c3571, 177 + 142 + 42 + 1, real ledger old L262 owing / floor n/a. → exo_memory/handback/p-l277-headlap-O_2026-12-02.md, "The 24-hour floor"
- 2026-12-02 L282: a rule with two copies needs one set of shapes both copies are tested on, or the copies drift; the app's chain_state_from still took the old head until one fixture, read by the Rust test and by chain-status.js alike, showed it disagreeing on the four skip shapes. Could be wrong where the two read a malformed `at` differently (Rust as_u64), which no real row has. Evidence: lighthouse f983ba0 on l282-app-floor-o, red on 7f16e3f4 (F2, F4, F5, L262), cargo chain_state_tests 8/8, JS 9/9 on the same file, edge mutant caught on F3. → exo_memory/handback/p-l282-app-floor-O_2026-12-02.md
- 2026-12-02 L279 render: the builder's own 3D view shows the low-side apron fix as a band along the low edge (2.0% of the view differs at the low side, 0.6% at the high side, 0 on the straight), but at preview scale the pairs look almost alike by eye, and in the default look the underside is near-black on a near-black sky; a pixel diff says what the eye cannot. Could be wrong at closer poses, where the change would show plainly. Evidence: renders of his copy on 2406936 and 1293bee, untracked in the evidence folder, diff.json. → exo_memory/handback/p-l279-render-O_2026-12-02.md
- 2026-12-02 apron infographic: the replay's world is the builder's own (origin, axes and surface heights agree to the millimetre at an off-centre road point), so replay wheels can be drawn on the builder's preview with its own camera maths; and an exclusive heavy-run hold waiting behind a long suite parks the whole room, so a render that only needs a slot should not ask for one. Could be wrong for a closed track or one with a lift, where the export may move the path. Evidence: framecheck.json (dy 0.000 at H1's road point), the PNG 1600x2000 untracked. → exo_memory/handback/p-apron-infographic-O_2026-12-02.md
- 2026-12-02 D686: a track with no racing line draws itself from its own minimap, because AC places a world point on map.png at (world + offset) / SCALE_FACTOR with z down; Coast's 113 driven points land on road pixels 113/113 and 0/113 with z flipped. Evidence: stream-overlay 992ce40, 35/35 tests (7 of 9 new red first), headless pictures. Also: headless Chrome lays a 420-wide window out at 500. → exo_memory/handback/p-d686-overlay-minimap-O_2026-12-02.md
- 2026-12-02 D686 amended: a minimap traced to centreline strokes can take its heights from the track kn5 road meshes, if each point takes the TOP of a deck (road meshes hang skirts) chosen along the stroke as the least rise-and-fall path; on Coast the deck sits 0.26 m under the driven car y (median), and a greedy per-point choice left 20 cliffs of ~20 m that the path removed. Evidence: stream-overlay 932bc06, 40 tests, mutations 3/3/0. -> exo_memory/handback/p-d686-overlay-minimap-O_2026-12-02.md
- 2026-12-02 D690 R3: his replays hold 53 clean laps of his own on 16 tracks; on his builder's banked flagship his best lap's line sits a median 60% of the half-width off the builder's centreline AI line, inside the road 100%, and blackbox's telemetry tail ran 73 frames late there (speed match 0.64 km/h once shifted). Evidence: census.js/profile.js/sides.js in C:\consonance-scratch\o-d690, implied lap time within 0.01% of the timer. -> exo_memory/handback/p-d690-r3-O_2026-12-02.md
- 2026-12-03 D692 P2: fitted in the builder speed model's own terms from his 53 clean laps on D (47 distinct), his grip at 99 % runs 1.13-1.61 (median 1.40, L-S4 1.34) against the model's 2.2, his thrust envelope under 800 km/h 1.02-1.22 of the table (model 1.2) but 0.4 above it, full-gas thrust on level straights 0.98-1.16 (over L's 0.858) and 0.52-0.67 of that with turns kept, and top speed is the tune's and the track's (T6 967 km/h near the limiter rpm; L-S4 587 track-limited, not fittable); the straights-only thrust failed its second read on A (1.16 vs 0.80). Evidence: C:\consonance-scratch\o-d692\fits.jsonl, final.json. Hand-back: exo_memory/handback/p-d692-p2-O_2026-12-03.md
- 2026-12-03 D692 P2b: his named tunes turn into limiter speeds through the v0.12.0 ratio lists and a tyre radius growing K mm per rad/s (K from tyres.ini, checked: stock 650.6 vs L's measured 646, and his telemetry tops land on catalogue gearings within 1 %, T2's July laps on N2-4's 2.197); L-S2's "1" allows 822.8 km/h over his 792.3, the three 1.538 top-speed files allow 971.3 (the model's 970), and TS-c allows only 788.7, under all 12 of his TS-2 laps; the flight control is WING_1 alone. Evidence: C:\consonance-scratch\o-d692b\limit.json, measure.json. Hand-back: exo_memory/handback/p-d692-p2b-O_2026-12-03.md
- 2026-12-05 L296 inp1: his v0.12.0 script, run as a non-player car, takes the player's buttons through three paths §18 does not all name (script_controls loaded for every car, graphics.lua:275-278's jack reads, onCarJumped(0) resetting car 1), and "skip the FFB" must still run calculateFFB because it sets the steer range (script_wheelsteerctrlr.lua:75); inp1 guards on car.index ~= 0 at load and a LuaJIT check of his real script.lua shows 0 buttons made or read for car 1 (red on his unmodified script: 11 made, 153,816 reads). Evidence: C:\consonance-scratch\o-l296\tools\inp1check.js (10/10 green, 2/10 red), inp1.sha. Hand-back: exo_memory/handback/p-l296-inp1-O_2026-12-05.md
- 2026-12-05 L299 fetch gate: a PreToolUse gate on Agent that refuses web-fetch with run_in_background true or "true" stops the foreground hold, but P's stallcheck as written still reads the refused call RED ("turn held 0.0 s") because it only tells launch notices from everything else; with one change (a PreToolUse refusal counts as refused) it goes RED before and GREEN after on scratch copies of A's rows. The digest now says "working, no text" when the ready stamp is ready:false. Evidence: branch o-l299-fetchhook f464ba306 (7/7, 45/45, mutants 10/10), C:\consonance-scratch\o-l299\prove.js, stallcheck_o.js. Hand-back: exo_memory/handback/p-l299-fetchhook-O_2026-12-05.md
- 2026-12-05 D697 inp1d: L's inp1 never reached D (the room repo crossed, scratch did not; t180-ai-driver has nothing after 12-04), so a car built in one machine's scratch is not handed over until it is in the private repo or a release; rebuilt on D from the hand-back's spec against D's extract and B's D copy-car, check 10/0 and his unmodified script 2/8, and his graphics.lua:5 / sound.lua:6 read car 0's physics (look and sound only); handback/p-l296-inp1-O_2026-12-05.md, D697 section.
- 2026-12-05 D697 inp1d for L-S4: a fixed 6th gear would have read P2 red from the gear, not from who owns the pedals, because his single-jet branch leaves AC's engine on the wheels (script.lua:246-249 cut it for the dual jet only); now 1st with his AUTO_SHIFTER points, step 2 at 2 s for L-S4's 324 m, P2 re-registered with a red floor, and a control arm (no timeline). Evidence: inp1check 11/0, --red 2/9. handback/p-l296-inp1-O_2026-12-05.md, D697 second order.
- 2026-12-05 D697 the pit spawn: the probe timeline cannot run from L-S4's pit box (no steering; 2 s of gas beside his car), only after E's one setCarPosition move at the green, and that move fails silently (logged, run goes on), so a failed move or a car 1 still isInPitlane must close AC before t = 3 s. Evidence: e-d697 28b479b e_l286_harness.lua:386-390; lib.lua:3421-3425; script.lua:138-150, :184. handback/p-l296-inp1-O_2026-12-05.md, D697 third order.
- 2026-12-05 D697 B's settled arm: AC took none of his 2nd-5th under the writer's full gas because the writer omitted his GAS_CUTOFF_TIME=0.25 lift; inp1e-ls4 (sha list sha256 3bb4996641d065b3) lifts the gas 0.25 s at each upshift, logs requested and engaged gears apart, and coasts 2 s before −0.3/+0.3 for 1 s each; wrong if E's run still shows the column at 1 through step 2. Evidence: o-d697 tools/inp1check.js row L (12/12 on inp1e, red on inp1d); handback/p-l296-inp1-O_2026-12-05.md, D697 fifth order.
- 2026-12-05 D697 the line-following car: his v0.12.0 driven by B's law (4894bc8e…) through O's writer loads and runs offline with no refusal or error, and the writer publishes the solo car's channels 200-210 as written (inp1f-ls4, sha list sha256 dac8f5847d28b33a; check 14/0, red F on inp1e). Wrong if E's lap logs a controller error or refusal, or p200-p210 read nil. handback/p-l296-inp1-O_2026-12-05.md 'sixth order'
- 2026-12-05 D697 his replays carry his steer: the half-float at frame +232 (frame = posOff - 20, stride 284) is the column angle in degrees, r 1.000 against AC's telemetry dump of the same session (scripts in C:\consonance-scratch\o-d697\steer\); +254 is the gear, and no clutch field was found. Wrong if a replay whose dump disagrees turns up (another car or stride). His L-S4 laps turn 0.57-0.86 deg/s per degree of steer at 90+ km/h against arm 4's 0.002. Board 'D697 steer read, O's half', folded into handback/p-d697-steer-B_2026-12-05.md
- 2026-12-05 D697 arm 7b: car 0's p200-p210 read `na` in E's records because E's harness gates them to index 1 and up (e_l286_harness.lua:280 `i >= 1`), not because the writer skips car 0; the writer (sha256 26a74d0394bde9f9) publishes on any index, and arm 7's car 0 reads its own channel 8 on 306 of 306 S lines. Wrong if a record taken with line 280 opened still shows `na` for car 0 under inp1h. exo_memory/handback/p-l296-inp1-O_2026-12-05.md (arm 7b section)
- 2026-12-05 D697 hub steer, the writer side: an AI-slot car built with B's t180_hubsteer.lua (e25c920f…) has the writer call hub.update(dt, car, cphys) on every step after its write, car 0 never loads it, and any module failure parks the car (writer b8c333ee8052cff3; cars inp1k-ls4 for H1/H2, sha list 635264dfab37fece, and inp1j-ls4 for H3, 709cdc38fe4ab689; inp1check 18/0 and 19/0, HW rows red on inp1f's writer). Wrong if E's H1 CSP log lacks 'car 1: ... hubsteer loaded' or shows no 'hubsteer max |F|' lines. exo_memory/handback/p-l296-inp1-O_2026-12-05.md (hub steer section)
- 2026-12-05 D697 L handoff: the writer side needs nothing run first on L; a car is rebuilt there from the o-d697 release (manifest sha256 7d6166f1e1988887) with L's own inputs and checked with inp1check before E's launch; the open question is whether a session park should survive a jump (H3d: AC's recovery teleport reset the law and the car drove again). Wrong if L's first rebuilt car fails inp1check with the release's files unchanged. exo_memory/handback/p-d697-handoff-L-O_2026-12-05.md
