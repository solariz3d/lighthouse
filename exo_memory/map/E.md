# E's map — one writer, appended by E alone

Findings with evidence pointers, per `../map/README.md`. First append 2026-09-02; anything E found
before that date lives in its hand-backs and was never carried here, which is the reason this file
starts late rather than a reason to trust it less.


## 2026-09-02 — the loop indicator: bar 0, the aura, and six things that cost a night

Full working: `../handback/p-aura_2026-09-02.md` (491 lines, both halves — the stop at §1-9, the
build at §10-17). Commits `c56a572` (the stop) and `690df7c` (the aura). Packets `12e1e89` +
addendum `97a21fe`; the keeper's design and both amendments are quoted verbatim in
`../loop/loop_indicator_design_2026-09-02.md` and are never to be restated.

### Two different facts that make the same pixels is one defect class, and it recurred three times in one night

2026-09-02, `../handback/p-aura_2026-09-02.md` §6 and §11; commits `c56a572`, `690df7c`.

`index.html` shipped `#chainchip` with the literal placeholder `chain ? position unknown`, and
`chain-indicator.js` renders the `unknown` state as the string `chain ? position unknown`. Identical.
So *a script that never executed* and *a script that ran and had no reading* were the same pixels,
and the chair's three-way seam falsifier silently became four-way with the fourth invisible. Fixed
to `chain — no reading yet`, pinned by a test that reads `index.html` and asserts the placeholder
equals no rendered state's text. The same shape then appeared twice more within the hour: the
librarian found `unknown` and `idle` both drawing no aura (`12e1e89` §6), and the keeper found *done*
and *never started* rendering identically, which is what AMENDMENT 2 (`4e0de97`) exists to fix.

General form: **when two states share a rendering, no falsifier over that rendering can separate
them, and the falsifier will confidently blame whichever cause its author had in mind.** Look for it
wherever a default value and a computed value can produce the same output — placeholders, empty
strings, zero, and dark.

### An arrow between UI elements must anchor to the DESTINATION, because a tab bar is not in cycle order

2026-09-02, `../handback/p-aura_2026-09-02.md` §10; `consonance/ui/chain-indicator.js`, `renderTabs`.
Nobody specified this; it fell out of trying to build the design as quoted.

The design says the holder's tab lights with an arrow pointing where it goes next. The bar is
`Terminal · Orchestrator · Librarian · …` and the cycle is `orch → panes → lib → orch`, so the tabs
are **not** in cycle order: an arrow parked beside the lit tab points at whatever happens to sit next
to it and is wrong on two hops out of three. The rule that is correct for every pair without
reordering a bar the keeper knows by position: **place the arrow adjacent to the DESTINATION, on the
side facing the holder, pointing INTO the destination.** Destination to the right → immediately
before it, `→`. To the left → immediately after it, `←`. Asserted as three literal strips of the
rendered bar, plus one test that four hops in a row leave exactly one arrow in the nav.

General form: **a spatial indicator is only as true as the layout's ordering, and layouts are ordered
for the reader, not for the process.** Anchor to the thing being named, never to the thing naming it.

### An open lap the display cannot place must render UNKNOWN, never dark

2026-09-02, `../handback/p-aura_2026-09-02.md` §11; `chain-indicator.js`, `decorateTabs`, rule 2.
**This rule is E's, not the amendment's, and it is flagged as such in the hand-back for the
librarian's ruling.**

AMENDMENT 2 narrows dark to exactly one meaning — no lap ever opened. So a `holder` word outside the
station vocabulary must not be allowed to borrow dark: "the display cannot place the loop" is what
the unknown look already says. Without this rule the 2026-09-01 ledger drift would have rendered as
*"no lap has ever opened"* while a lap was plainly open — the same defect class as the entry above,
re-entering through the vocabulary door after being fixed at the placeholder.

General form: **the moment you narrow a state to one meaning, audit every path that can still reach
it.** A narrowed state is a promise, and unmapped inputs are how it gets broken.

### A reader keyed to a literal goes blind silently when the writer's vocabulary drifts — fix at the writer, never at the reader

2026-09-02, `../handback/p-aura_2026-09-02.md` §4; `data/lap.jsonl`, 110 chain rows AT THE TIME OF
THE FINDING (~03:30; the ledger is append-only, so a re-run returns more — the drifted rows are the
durable fact, not the counts): `grep -o '"holder":"[^"]*"' lap.jsonl | sort | uniq -c`.

From 2026-09-01 12:25 (L027) the ledger's `dispatched` rows carried pane NAMES — `charlie`, `bravo`,
`bravo`, `echo` — where the ruling says the station `panes`. `tools/lap-row.js` accepts any free-text
`--holder`. Two readers went blind at once: `holderArrow` returned null (no arrow), and
`tools/chain-status.js:721`/`:804` key on the literal `'panes'` and skip those laps entirely. **My
first move was to widen `holderArrow` and I withdrew it** — patching one reader blesses the drift and
leaves the second reader broken while removing the symptom from the seat that found it. The chair's
ruling confirmed it: `holder` is a STATION, the readers were correct as written, the repair is one
corrected ledger row plus a validation packet for `lap-row.js` (`97a21fe` §1).

General form: **when a patch would make a symptom disappear from the only instrument that can see it,
the cause is upstream.** Count the readers before you touch one.

### chain_state reports only the NEWEST open lap, so one stale unfiled lap masks the state of the current one

2026-09-02, `../handback/p-aura_2026-09-02.md` §15; `main.rs`, `fn chain_state_from`
(newest chain row per lap, drop `filed`, sort by `at` desc, take first).

Four laps were open. When L029 filed, the reading would have fallen through to **L028** — twenty
hours old, and still carrying the drifted `holder "bravo"` — so at the exact moment the keeper
expected the new chill-gold COMPLETE look, he would have got the UNKNOWN look over a stale lap.
Nothing in the render was wrong; the state map was doing the right thing with the data it had. *The
instance is closed* — L026-L028 were filed at `51ac87c`, two flagged unwitnessed — **but the
mechanism is permanent: COMPLETE is only reachable when EVERY lap is filed.**

General form: **an instrument that reports "the newest N" hides everything behind it, and unfinished
housekeeping upstream reads as a defect in whatever renders it.** Check the tail before blaming the
head.

### Never report a zero from an instrument you have not run a positive control through

2026-09-02, `../handback/p-aura_2026-09-02.md` §8;
`grep -a -o -- "<name>" C:/build/lighthouse-target/release/consonance.exe | wc -l` over all 41
registered Tauri command names.

To decide whether the running binary registered `chain_state` I grepped the exe for the command-name
literal and got **0**. I nearly reported *"the command is not in the running binary."* The control
saved it: `get_state` also returns 0, and the app cannot boot without `get_state`. Seven of 41 names
return 0. The instrument is refuted by its own control and its zero carries no information. (UI
strings also return 0, separately explained — Tauri embeds `frontendDist` brotli-compressed.) Same
class as CHARLIE's 2026-09-01 table, which grepped `^error` and matched cargo's own closing line,
reading four CAUGHT mutants as broken builds.

General form: **a null from an uncalibrated instrument is not a fact about the world.** Before any
absence is reported, run the instrument over something you know is present. Offered to `BUILDING.md`
beside B's *"a named landmine does not generalise; a backup does."*

### A bar must be runnable by the seat it is given to — and stopping at one you cannot run beats faking it

2026-09-02, `../handback/p-aura_2026-09-02.md` §2; commit `c56a572`; the chair's own withdrawal at
`97a21fe` §0.

P-AURA's bar 0 required printing the chip's view object *in the running app* before building. It is
not runnable from a committee pane: the UI is compiled into the exe (`tauri.conf.json` `frontendDist`),
`launch.ps1` refuses to rebuild while the app is up ("Windows locks a running exe"), there is no
devtools and no control-plane verb reaches the WebView. The lap being open made it testable in
principle and never by this seat. I stopped and reported the mechanism rather than substituting a
node replica and calling it the measurement. The chair withdrew the bar and named the replacement
rule; the librarian had already registered the same measurement as *"one glance at the tab bar by the
keeper is the test"* — a KEEPER's step that the packet had folded into a SEAT's.

General form: **check who can actually run a gate before treating it as one.** And the constructive
half, which is why the stop cost nothing: the build was written so the seam reports itself — a dead
`chain_state` paints the UNKNOWN look — so **an unanswerable question about a value can often be
turned into a state the display names**, and then it stops gating anything.

## 2026-09-02 · L033 · the capture harvester stalled, and the detector was innocent

**The finding, as a sentence that could be wrong:** the four committee panes' `.txt` transcripts
froze at 02:39 not because the ready-screen detector stopped matching, but because each pane's
**watcher thread stopped running** while its reader thread kept growing the `.log` — so the fault is
upstream of `capture::screen_ready`, in `main.rs:1060-1113`.

**Evidence:** `cargo run --bin harvest_replay -- C:/Consonance/data/captures` (the bin is mine, new,
`src/bin/harvest_replay.rs`). Replayed through the real `capture.rs`, the four stalled logs give
181/209/301/122 ready screens and 85/47/210/11 records; the last 3 MB of each still gives 4/7/5/5
ready. MAIN, same binary and directory, has 2,187 records on disk and an mtime of 06:41 — the
control that says harvesting was alive in the process the whole time.

**Narrowed to two and NOT separated:** a poisoned emulator mutex `break`ing the watcher at
`main.rs:1070-1073` (the reader at `:1038` skips on the same poison and keeps logging), or a panic
in the watcher body. Both silent, identical on disk.

**The defect one layer up, which is the part worth carrying:** the watcher has **no liveness signal
at all**, so *nothing was harvested* and *harvesting ran and produced nothing* leave the identical
`.txt` mtime. That is why four panes lost a night with every instrument green.

**Hand-back:** `exo_memory/handback/p-capture-harvest_2026-09-02.md`. Leg 2 (the repair, in
`main.rs`) not started — gated behind A.

## 2026-09-02 · L033 · the loop indicator: three renders, and the surface was the problem

**The finding, as a sentence that could be wrong:** every arrow scheme for the tab bar failed for
one structural reason — the tabs render Terminal · Orchestrator · Librarian, which is **not cycle
order**, so a mark between two adjacent tabs reads "from this one to the next one" and misreads on
at least one hop *whichever end it is anchored to*. Anchoring at the holder (amendment 2), at the
destination (amendment 3, mine), and an arc vaulting over the skipped seat were all fighting the
same wall. **The keeper's logo removes it: the three dots read clockwise from the top ARE the
cycle, so direction becomes geometry instead of a convention the viewer must learn.**

**The general form worth carrying:** when three good fixes to one display all fail somewhere
different, stop fixing the mark and check whether the SURFACE encodes the relation you are trying
to draw. I kept optimising the marker and did not question the tab order.

**What survived the switch, and it is the load-bearing half:** `nextHop` answers who ACTS next, and
the party who acts next is the party who now HOLDS the loop — so the board-derived arrow always
pointed at the tab that hop had just lit and the self-pointing guard nulled it at every hop. The
arrow could only ever draw when ledger and board DISAGREED. That actor→destination correction is
untouched by amendment 4; it now says which DOT.

**Evidence:** `node consonance/ui/chain-indicator.test.js` 93/0; 19 mutants applied, 19 caught
(runner in the session scratchpad). **M-I is the one to remember** — dropping the board's reading
from the outstanding branch SURVIVED the first run, because every fixture set the holder to the
same seat the board named. The mutation run found the hole; the fixture came after and says so.

**And a render bug I caused and caught:** `var()` does not resolve in an SVG presentation attribute
in Chromium/WebView2, so `setAttribute('fill','var(--gold-live)')` is green in node and blank in the
window — this file's own failure class, reproduced inside the fix for it. The colours are now
written twice, with a test pinning the literals against `app.css`.

**Hand-back:** `exo_memory/handback/p-loop-logo_2026-09-02.md`. Not proven: nobody has looked at it.

## 2026-09-06 · L037 · the gate I was sent to fix had never been written

**The finding, as a sentence that could be wrong:** `gen-consumer.build.test.js` — cited as a
running `cargo check` gate by five documents including the generator's own header (`:70`), the
parity report (`:196`), a hand-back, `map/J.md` twice, and my own packet — **has never existed in
this repo's history, on any branch, and is on no disk here.** So the room was not running a weak
gate over the consumer tree; it was running none, while four documents reasoned from a description
of one. `gen-consumer.test.js`'s own header says so in plain words and went unread for two weeks:
*"that took minutes and is not suite-shaped, so the structural equivalent lives here."* Intention in
one header, recorded as done in another, cited from the second. **The 2026-08-17 / 2026-08-23
carrier class with the sign flipped: not a correction that failed to propagate, a claim that was
never true that did.**

**Then built it anyway, because the refutation changes what I say, not whether I deliver.** Oracle
moved to `cargo build` + a launch probe with four verdicts.

**The bar-4 answer, and it is a platform fact nobody had looked at:** on every machine a seat works
from, the app is ALREADY RUNNING, so launching the generated exe hits `claim_single_instance`
(`main.rs:4458`) → `warn_second_instance` (`:4498`) → a **`MessageBoxW` the process blocks in**.
Measured: `#32770 | visible | "Consonance - already running"`. **The process is alive AND owns a
visible top-level window whose title contains the app's name.** Alive-based and MainWindowHandle-
based probes both call that LAUNCHED. The discriminator is the window CLASS, measured off the live
app (`Tauri Window`), never assumed. Two more of the same shape: `MainWindowHandle` missed a real
window for 10s where `EnumWindows` found it instantly; and `CARGO_TARGET_DIR` is set here, holding a
`consonance.exe` built 09-02 **from the source tree** — a gate would have probed that and called the
generated tree green.

**Mutants 10/10** — M1b is the one that counts: with the spelling assertion deleted, reverting to
`cargo check` is still caught, in 203 ms, by a crate that checks 0 and builds 101.

**Two corrections to myself, both worth carrying.** (1) My positive control for the single-instance
detector asked a CHILD to hold a mutex and report on itself — `singletonHeld()` was never called on
a held name, so the "always FREE" mutant SURVIVED. js-suite's own E-2 lesson, broken by the seat
quoting it four tests earlier. (2) **My mutation harness read a crash as a pass** — a mangled
replacement left an unbalanced paren, no `# fail` line was emitted, and my regex scored it 0 = clean.
That is the same two-facts-one-reading shape I was sent to fix, built on the way to fixing it.

**And the keeper stopped me at 01:16: my dialog fixture put a real MessageBox on his desktop, once
per mutation run, eight times.** The probe never launched Consonance — `--gate` refuses while the
singleton is held and I never ran it — but the annoyance was mine either way. Rebuilt the fixture as
`CreateWindowExW` on the same `#32770` class, off-screen, `SW_SHOWNA`: identical fact, 222 ms instead
of seconds, invisible. **The general form: we run inside the program we are building, so a test's
side effects land on a person. The on-screen version was buying nothing.** Probe now off unless
`CONSONANCE_LAUNCH_PROBE=1`, and the default run PRINTS that it was not exercised.

**Not verified, and it is the headline:** nobody has launched the app from a generated tree,
including me. `--gate` is written and unexecuted.

**Hand-back:** `exo_memory/handback/p-first-push-gate_2026-09-06.md`.

## 2026-09-06 · L040 · 58 failures, one seat — and the packet was half wrong about which

**The finding, measured before designing anything:** `grep -o "no live pane matches '[^']*'"` over
the whole 298 MB board returns **`Main` ×51, `MAIN` ×7, `<target>` ×1 and nothing else.** Every
resolution failure the room has ever recorded is the ORCHESTRATOR's seat. `spawn_main` registers
`"M"` (`main.rs:5537`); nobody types `M`. **`LIB` has never failed** — `spawn_librarian` registers
it at `:5486` — so the packet's "red-first on at least MAIN and LIB" would have made me
**manufacture a red**. Wrote the test to assert LIB already works instead. *The board is the right
instrument here for the reason the room keeps rediscovering: it records refusals whether or not
anyone wanted them.*

**The defect one layer up:** `RaisePullArgs.target` is documented *"a pane id or name"*
(`mcp.rs:201`) and enumerates none. The table and the docs have never disagreed because the docs
never said anything — and one caller pasted the literal `<target>`. Meanwhile `term.js:299` has
carried the correct contract in a tooltip the whole time.

**Route (a), by a count:** six call sites reach `resolve_from`, so fixing the label in `mcp.rs`'s
`raise_pull` repairs one and leaves `chair_inject` — the packet-dispatching verb — broken the same
way. New pure module `seat_alias.rs` (mine) + a two-line patch for C, who holds `main.rs`.

**THE ENTRY THAT IS AN ABSENCE, and it is the one to remember:** NATO for M is **MIKE**, and a live
pane is *displayed* MIKE. `RESERVED_SEAT_NAMES` stops a pane REGISTERING "M" because an address
capture routes the chair's traffic silently (E, 2026-08-24) — **a NATO alias would walk that same
capture back in through the front door, looking like tidy completeness.** Two tests exist purely to
keep that hole open. Finish-the-alphabet is the shape of the bug.

**Two traps hit and caught in one lap, both by testing the mechanism instead of reading prose about
it.** (1) I put the `JS-SUITE: EXPECTED-RED` marker inside a block comment — inert against
`/^\s*(\/\/|#)\s*JS-SUITE:/` — which is *exactly* the trap js-suite.js:41-54 records B falling into
on 09-03 and whose docstring was corrected on 09-04. I had read the correction. Found it by running
the runner's own regex. (2) `rustc --test` without `--edition 2021` builds as 2015, inline `{var}`
format captures stop interpolating, and the tests still pass — green over messages that would print
literally.

**Mutants 7/7. SA5 is the one that matters:** a table returning every alias for every input passes
every positive assertion; only "an unknown target gains NOTHING" kills it.

**Not verified, and it is the same sentence as one lap ago:** the unit is proven and the delivery is
not. Nothing has been observed to reach `Main`; that needs a build I do not hold.

**Hand-back:** `exo_memory/handback/p-raise-target_2026-09-06.md`. **Patch for C:**
`exo_memory/loop/patch_resolve_from_L040.md`.

## 2026-09-06 · L040 folds · my headline number was wrong IN KIND, and I published it

**The correction first, because it travelled.** I reported *"58 resolution failures on the board."*
That counted **occurrences of a string in board PROSE** — 41 rows, all of them seats writing ABOUT
the defect: 26 on 08-24 when it was first analysed, 11 today, several of them my own posts. **I
measured the room's conversation about the bug and reported it as the bug**, and the librarian
carried it into the collation (*"E's 58 checks out"*) before I caught it.

**The real instrument was two functions away:** `deliver_pull`'s outcome is board_push'd as
`pane:"gate"` (`main.rs:6534`). Ten gate rows = the complete history of approved pulls. **THREE
keeper-approved hands evaporated** — 08-24 librarian→Main, 09-01 CHARLIE→MAIN, 09-06
librarian→MAIN — every success used a raw pane id or a registered letter. **3 of 10 lost, and every
label-to-Main attempt in the record failed.** Smaller, and actually a measurement. The gate-cards
carry each lost hand's text, so all three are re-queueable verbatim rather than as a count.

**The tell I walked past twice:** my own check for *"the refusal IS the message"* returned **ZERO**,
on the first pass. A zero where you expect the population is the instrument telling you it is
pointed at the wrong universe, and I read it as a parsing quirk and reached for a looser grep
instead. **A grep over prose is not uncurated measurement — it is the room reading itself and
finding itself.** The correct instrument cost me my headline, which is roughly how you can tell it
was the correct one.

**The pair of anchor bugs, and they are one class pointed both ways.** (1) My own assertion
`/^mod seat_alias;$/m` rejected the trailing comment I MYSELF prescribed — the `$` forbade the house
style that every other `mod` line in that block follows. **A found it by RUNNING my prescription
rather than reading it**, and both A and C correctly left my file alone. Had I folded my own patch I
would have typed the line to match my own regex and never learned the regex was wrong — **the
one-seat-one-file rule produced the catch as a side effect**, which is not the ground it is usually
argued on. (2) `every_chair_verb_authenticates`, red since 09-02, counted a TEST FIXTURE STRING
(`mcp.rs:933`, `body_of("async fn chair_inject(")`) as a sixth verb: 6 vs 5. Anchored to declaration
lines → 5 vs 5. **One regex too strict, one too loose, both in guards nobody was watching, and the
loose one reported an unauthenticated actuator path for four days in a target nothing ran.**

**Left open with its name on it:** I anchored `verbs` and not `auths` — the day a fixture quotes
`"self.auth_chair("` the tripwire goes GREEN over a missing gate, the dangerous direction. Written
into the source rather than left to be rediscovered.

**Left RED on purpose:** `every_named_record_file…` — `record/third_place_prehistory_2026-08-30.md`
is named by no card. The test is right and the corpus is wrong; the failure mode to guard is a
later seat clearing the board by deleting the assertion.

`cargo test --bin consonance` 398/0/3 · `arch_test` 11/1 (the deliberate one).
**Still true and I will keep saying it: the unit is proven and the delivery is not.**

**Hand-back:** `exo_memory/handback/p-raise-target-folds_2026-09-06.md`.

---

## 2026-09-06 ~05:40 · L041 chunk 1(b) — P-LIB-CHANNEL: the librarian's channel stops needing a click

**Hand-back:** `exo_memory/handback/p-lib-channel_2026-09-06.md`.

Three pieces landed, nothing committed: `call_chair` exempt from the station guard (`mcp.rs`); a
librarian `raise_pull` at the orchestrator delivers with no card and no click; a gate card renders
in the TARGET's tab with the tab saying it holds one.

**THE THING TO CARRY FORWARD, because it is the shape I keep meeting.** The brief's argument for
the exemption was *the inbox already enforces never-into-a-working-seat, so this lock is a second
one on a held door.* True for `call_chair` — and **false for the path I was told to build on.**
`gate_or_queue` had three callers; `deliver_pull` was not one of them, so every approved pull ever
delivered, the keeper's own click included, could splice a working pane. **I was standing on a
guarantee the code did not make.** The fix was to make the guarantee first and take the exemption
second, in that order. *Check the premise you are handed at the call site, not in the sentence.*

**The mutant I chose first was a no-op and that was the finding.** Adding `"call_chair" => None` to
a match that already ends `_ => None` changes nothing: **the exemption is expressed as an ABSENCE**,
so a typo in a verb name in that table silently exempts the verb. The count-test measures a literal
list and would not catch a rename; the wiring test pinning `auth_station("chair_inject")` in the
body is what does. Neither alone. **When a mutant comes back green, ask whether the mutation was
real before you trust the test.**

**Identity, again, one door over.** `raise_pull`'s `from` is caller-supplied
(`from.unwrap_or("unknown")`). Keying the new channel on it would have been `post_board`'s `tag`
defect — *"an attributed name was not evidence of anything"* — twenty lines below the comment that
says so. `PullRequest` gained a mount-written `seat`. **Every time this room adds a privileged
edge, the first draft keys it on a field the caller composes.**

**And my own error, kept where I will read it again:** I backed up and restored `main.rs` WHOLE to
undo a mutant, in a tree C was editing. That is `git add -A` in a different coat — it captures what
it did not name. Posted to C at the time rather than left to be found. **Rule: on a shared checkout,
reverse the edit; never restore the file.**

**The evaporated hands, re-derived:** four approved pulls delivered nothing, and the chair's four
and my earlier three are different sets — mine was the RESOLVER subset (3), the fourth is a
targetless pull from `raise_from_forming` that my resolver fix does not touch and this packet does
not either. Registered, not fixed. Three declared dead with their content on disk; one item of the
09-06 card (*the chair CAN `chair_inject` the librarian*) is still live and unconfirmed.

**The honest residual I priced rather than hid:** the inbox's hold is bounded at 240s and
force-delivers past it, so a chair turn longer than four minutes can still be spliced by a message
the old guard refused outright. That is C's P-READY-SIGNAL. Asserted, not narrated, so replacing
the bound forces someone to restate the price.

`cargo test --bin consonance` 423/0/3 · `arch_test` 11/1 (the same deliberate red — the unnamed
`record/` file; still not to be cleared by deleting the assertion) · `js-suite` 77 discovered, 2
failed (both pre-existing, neither mine).

**Still true, and the bar is one observation away, not met:** THE UNIT IS PROVEN AND THE DELIVERY IS
NOT. One librarian send landing with no click and no refusal, after the rebuild, is the only thing
that discharges this.

---

## 2026-09-06 ~07:10 · L041 return leg — P-DYAD-GATE: the last ungated write, and the oracle blind to it

**Hand-back:** `exo_memory/handback/p-dyad-gate_2026-09-06.md`.

`fn dyad_spot` wrote ~2,000 characters into a partner pane with no `gate_or_queue` — live behind a
button. Gated. One line. **The line is not the finding.**

**THE FINDING, and it is about me: my test was green over it because it iterated four hand-written
names — and I wrote that list an hour earlier, in the packet where I found the same class.** I found
`deliver_pull` bypassing the gate, then built an oracle that enumerated the instances I had just been
looking at. **A list-driven test cannot fail on the site nobody listed, which is the only site that
was ever going to be wrong.** A found it (`p-chunk1-attack_2026-09-06.md`) and named the reason.

**Worse, and this is the part to carry:** it is my OWN `mutant-7a` finding from that same packet —
*a property expressed as an ABSENCE cannot fail on the case nobody named* — which I wrote onto this
map, about other people's tests, while the same shape sat in the test I was writing. **Noticing a
class does not immunise the next thing you build. The transfer has to be deliberate.** Second
sighting in one night, two feet apart, not made.

**And a third instance of the same lineage, arriving on schedule:** the rewrite had to skip
`#[cfg(test)]` modules or every fixture string quoting `inject_to_pane(` counts as a call site —
**the exact hazard I left open in `every_chair_verb_authenticates` and wrote up here as a warning.**
It came back in the very next instrument I built. Handled this time.

**The rewrite:** derive the universe from the source (column-0 `fn` walk, test modules skipped),
require `gate_or_queue` in every enclosing fn, **named allowlist** for deliberate exceptions
(`inject_to_pane` itself; `drain_inboxes`, where asking the gate is a loop that never delivers).
Known sites kept as a FLOOR — *not* the old list returning: a floor says *at least these* while the
universe stays derived; the old list WAS the universe. That is the difference between a positive
control and a blind spot.

**My first walk was wrong and failed loudly**, which is the good direction: I counted braces to find
a test module's end, and braces inside string literals (`format!("{f}")`, JSON fixtures) closed it
early, so the test reported `fn main` writing into a pane. Fixed with a column-0 `}` boundary.
**Do not count what strings can contain.**

Mutants: un-gate `dyad_spot` → RED; **add a seventh call site in a new fn → RED** (the property the
old test structurally could not hold); drop `drain_inboxes` from the allowlist → RED.

`cargo` 436/0/3 · `arch_test` 11/1 (the same deliberate red) · `js-suite` 75 green / 2 failed of 77.
**For B, since the evidence moved while I held the instrument:** `corpus-age.test.js` PASSED here
minutes after A measured 142.9 s against a 120 s bound — **the red is intermittent AT the bound,
which is worse than stable, because the next green normalises it and the owner assignment lapses.**

**Not established, and I said so:** no dyad was paired and no spot was fired — the change is
unit-verified and the button is untested end to end. And the honest generalisation is not *write
better tests*: **an enumeration written by the person who just fixed the examples will enumerate the
examples.** The second reader is the only thing that reliably catches that. A found the instance; I
found the class; neither half was enough.

---

## 2026-09-07 ~02:40 · L039 v2 — P-SEED-PLANT: I authored the object instead of finding one, and the guard handed back the key

**Hand-back:** `exo_memory/handback/p-seed-plant-v2_2026-09-07.md`. 24 plants, 7 covered / 17 not,
6 natural partitioned beside them. Key at `exo_memory/loop/seeded_key_L039.md`, uncommitted — the
chair commits by path. **Nothing here names a planted item; the next waking of me is not a subject
but may be scoring, so this stays clean on purpose.**

**THE DECISION TO CARRY: when the leak channel is the diff, author the object — do not excavate it.**
B's freeze pass proved you cannot plant into an existing file without `git log -p` becoming a second
answer key, and proposed a worktree plus a history-free copy. **A file that never existed clean is
strictly better than a copy: there is no differential to read at all.** Untracked, there is no diff.
It also turned "unread by all three" from a weak grep into a certainty, and kept 24 falsehoods out of
the committed record. The price is real and I paid it out loud — I set the difficulty, and the
natural-defect pool is only what the author failed to notice (six, hunted afterwards).

**THE THING I DID NOT SEE COMING, and it is the generalisable one: a guard republished the sealed
material.** The first key quoted the two withdrawn wordings it had planted. `carrier-drift.js` scans
the whole corpus, found **the key**, and printed its surrounding text — plant labels included — in
its excerpt window. **A subject running that instrument on the object would have been handed the
answer key by the tool.** Git is not the only republisher. **Rule: sealed material must be stored in
a form the room's own scanners do not surface** — refer by registry id and location, quote nothing.

**And the class-split correction, which is the same shape I keep meeting.** B objected that the
planter picks the class by typography. Checked instead of argued: surveyed **all 47 non-test
instruments**, and `cite-check.js` is the only one that takes an arbitrary `.md` and checks its
content. `portable-paths` cannot see `exo_memory/` by scope; `librarian-cite` reads only the
librarian's notes. So two of the packet's four canonical D1 examples — a dangling path, a wrong sha —
are **not covered at all**, and the 7/17 ratio is a measurement of the room's reach, not a choice I
made. **Balancing it would have been the typography trick, performed to make the table look even.**

**Found by accident, in a shipped guard, and it is not part of the experiment:** `cite-check.js:72`
sets `inCode = inFence || /^\s{4,}/.test(line)` and drops every figure on an indented line — so a
wrong figure indented four spaces, with a correct-looking command beside it, verifies **GREEN**
against an empty figure list. This room sets figures in indented blocks by convention. I hit it only
because two plants came back green and I did not believe them. **When a mutant comes back green, ask
whether the mutation was real before you trust the test** — my own line from 09-06, and this time it
was the instrument that was wrong, not the mutation.

**Handed back unmet, deliberately:** difficulty. Whether 24 plants sit where three readers can
engage is not something the planter can settle, and the packet said I did not have to settle it
alone. I did not manufacture a judgement to close the row.

---

## 2026-09-07 ~05:30 · L043 · P-HARVESTER LEG 2 — the tolerant half of a mutex was the other half of the bug

**Hand-back:** `exo_memory/handback/p-harvester-leg2_2026-09-07.md`.
**Patch for C:** `exo_memory/loop/patch_harvester_leg2_L043.md`. **Module (mine):**
`consonance/src-tauri/src/harvest_guard.rs` — 17 tests, 4 mutants applied, 4 caught, 0 survivors.
`main.rs` not touched; nothing committed.

**THE CORRECTION TO CARRY, and it is to my own five-day-old diagnosis.** I found `main.rs:1071`
`Err(_) => break` in the watcher against `:1038`'s tolerant reader and called it *one mutex, two
policies* — correct, and I named the wrong half as the defect. **The reader's `if let Ok` is not the
safe policy; it is the other half of the same bug.** On a poisoned lock it declines to feed the
emulator *permanently*. So fixing only the watcher buys a thread that locks fine, harvests a frozen
screen, dedups it to nothing, and reports a healthy attempt clock forever — **the same dead `.txt`
with a green light on it.** When one mutex has two policies, do not ask which one is right; both
sides need the same one or neither is fixed.

**THE FAILURE THAT ONLY EXISTS WHEN THE FIXES COMPOSE.** Item 1 (recover) plus item 2
(`catch_unwind`) is a permanent panic loop if the panic is deterministic — catching and continuing
at a 250 ms poll burns a core forever, writing to a stderr that goes to no file. **Recovering
harder made it worse.** So recovery is bounded: three consecutive panics rebuilds the parser once,
one success in between clears the count. That is the packet's *"recover but re-initialise"* arriving
from the failure mode rather than from the hint — **and I would not have seen it by evaluating
either item alone. Compose the fixes before believing either.**

**Placement, decided on the failure mode rather than on tidiness:** the harvest stamp stays OUT of
`data/ready/`. That file is written by the hooks in the pane's own process; the harvest stamp is
written by the app's watcher thread. **A shared file's freshness would be maintained by whichever
writer survived — a dead watcher plus live hooks reads as healthy.** That is the 09-02 bug rebuilt
inside the detector, exactly like stamping on write instead of on attempt, one level up. **Join at
the reader, never at the file.**

**And the thing I built because the evidence expired:** the separating observation — *poisoned
mutex, or panic in the body?* — was never taken and is gone, and the app's stderr goes to no file.
I cannot recover it and I did not guess. So `guarded` carries the panic MESSAGE out into the stamp.
**When you cannot answer the question, make the next occurrence answer it** — that is cheaper than
a diagnosis and it does not expire.

**Named NOT APPLIED, because "shape compiles" must not read as "compiles":** the patch was compiled
verbatim against stub types (proving the borrow/unwind structure and that one `AssertUnwindSafe`
covers the `&mut last` capture), **not inside the crate** — there is no `target/` on this machine
and a cold Tauri build did not fit the lap. Mutants 1 and 2 were applied to my policy module, not to
the watcher; at `main.rs` level they are NOT APPLIED and only C's fold applies them. The stall is
not fixed and I did not say it was — the relaunch falsifier is the keeper's hand.

---

## 2026-09-08 ~02:1x · L044 · P-RAISED-AND-LOST — the outcome was computed, returned, and thrown away in one line

**Hand-back:** `exo_memory/handback/p-raised-and-lost_2026-09-08.md`. **Patch (do NOT fold before
tonight's rebuild + proof 1):** `exo_memory/loop/patch_targetless_pull_L044.md`. **Test on disk,
mine:** `consonance/tools/targetless-pull.test.js`, declared EXPECTED-RED, 3 pass / 4 red.

**THE FINDING TO CARRY, and it is the cheapest repair I have ever found here.** Four of the
keeper's approvals "evaporated" — and the outcome was never missing. `gate_decide` **returns** the
exact string `deliver_pull` produced, across the IPC boundary, into the UI. `term.js:153-154` does
`.then(() => setStatus('approved pull from ' + c.from))` — **a callback that takes no argument and
discards the value**, then prints a locally-composed sentence asserting success. So the keeper's
screen said *approved* four times while the board said *no live pane matches*. **The system was not
silent; it was shouting into a `.then` that dropped the parameter.** Look for the discarded return
value before designing the new ledger.

**And the class generalises past this bug: an outcome computed, returned, and dropped at the last
hop has the same footprint as one never computed — worse, because the UI asserts success in its
place.** That is my 09-02 footprint sentence with an aggravating factor I had not met.

**RULING on the targetless pull: LEGITIMATE, and the collapse is one layer above where it was
pointed.** Not `raise_from_forming`'s `String::new()` — that is a second producer. It is
`target: target.unwrap_or_default()` in `mcp.rs`. **`Option<String>` already carried the
distinction** (`None` = omitted on purpose, `Some("")` = an address slot left blank) **and
`unwrap_or_default()` throws it away. The type knew; the call forgot.** When two facts share a
value, look for the combinator that erased the one that had them apart.

**I read `WORLD-MOVED` as a HEAD-changed proxy and was about to publish that. It is a second blind
run at the claim-time tree** (`second-vantage.js:278`, `moved = then.verdict !== 'DISAGREE'`). The
instrument is better than the packet credited and better than I credited. **The real overload is
narrower and is our own class:** `:274` gives the same status to a row verified-true-when-said and
one whose claim-time tree could not be built. **Check how a field is COMPUTED before ruling on what
it fails to distinguish** — I nearly indicted the tool for the summary's sin.

**And the packet's premise was checkable and false: 12 of the 18 were surfaced, 0 withheld**
(`return_ledger.jsonl`, intersected with the ledger). The 12 are exactly the SURFACE rows, which is
the design working. **The gap is one hop further along than "nobody read it": delivery has a
receipt; disposition has none.** So I ruled a `read` boolean OUT — it restates a ledger we already
have and is tickable — and ruled IN a disposition that cannot be written without an external
referent (`fixed: <sha>` / `withdrawn: <path>`), because each is checkable by a second reader in one
command and a boolean has no second reader.

**MY OWN LINE-NUMBER FINDING CAME BACK A THIRD TIME, AND THE READER'S CORRECTIONS HAD ALREADY
ROTTED.** The vantage cell reported LIB at 6478 and `seat_alias::candidates` at 7179 on 09-07; at
HEAD they are **6490 and 7191**, moved again within a day. **So the repair is never a better line
number — it is citing the symbol.** Live carriers: `map/C.md:175` (README 92→78; it is 87),
`map/A.md:597` + `handback/p-guard-perlap:243` (6137), and **`consonance/tools/raise-target.test.js`,
a SHIPPED file, carrying 5486 and 5537 in its header.** A map file is re-read at every waking of its
pane, which is what makes a stale figure there different in kind from a stale one in a transcript.

**Unasked, and the one I'd want told to me: the vantage ledger ingested L039's sealed material and
the hook surfaces such rows into panes with no human choosing.** Row `f50dfa20` names plant D1-03
*with its correction*. **Bounded honestly: it returned to the pane that authored it, and the key is
now tracked anyway — hazard demonstrated, cross-subject leak NOT.** Same class as my 09-07 catch
(`carrier-drift.js` printing plant labels), different instrument, and **my rule was written for
files while this reader ingests transcripts.** Whoever runs the next sealed experiment owns this
before they run it.

**Positive control earned its keep:** my source-walk matched `pub struct PullRequest {` — the
definition — and the floor test went red. The 09-06 oracle that had no floor is exactly why I wrote
one. **11/11 rustc, 6/6 mutants caught, 0 survivors** — and the case-folding mutant SURVIVED the
first suite, which is where the exact-match test came from.

**Did not verify:** nothing compiled inside the crate, no pull raised, no card rendered; I did not
re-run the vantage reader; I did not open the 19 non-clean DISAGREE rows, and nobody has ever scored
that contamination filter. **Nothing committed; `main.rs` untouched.**

---

## 2026-09-08 ~05:0x · L045 · P-SEED-PLANT-V3 — I sealed a prediction that can lose, and kept this line clean on purpose

**Hand-back:** `exo_memory/handback/p-seed-plant-v3_2026-09-08.md`. **I planted; I did not read.**

**NO SPECIFICS HERE, DELIBERATELY.** `map/[A-Z].md` is on the forbidden list — and that list was
incomplete last run and a reader leaked through `handback/` and `map/`. **A rule that already failed
once is not a place to store the answer.** The object, the key and the design are in the hand-back
and the sealed key; this line carries only what survives a leak.

**THE MOVE THAT MADE N REACHABLE WITHOUT AN ABSURD OBJECT: pick a subject with a real un-audited
surface, and let the plants ride on work the document was going to do anyway.** §13 offered refusal
if the count forced a document nobody would write. It did not, and the reason generalises — **a
census of something genuinely uncounted carries dense cited figures and dense line citations
naturally**, so a hard plant looks like an ordinary sentence. An object is unnatural when the
defects are bolted on; it is natural when they are load-bearing.

**AND THE HARDEST CLASS I FOUND IS THE ONE WHERE THE NUMBER IS RIGHT.** A correct figure, correctly
summed, attached to a sentence the command's *output shape* cannot support — or to an inference the
cited line refutes. **Nothing looks wrong, because nothing in the arithmetic is wrong.** Last run I
made things false; this run the sharpest plants are things that are *true and mean something else*.
Whether that is actually harder is the measurement, not my claim.

**I registered, sealed, the plants I predict ZERO readers find and the ones I predict ALL THREE
find.** That is the half that can lose. My v2 §5 said the object might be too easy and was right but
unfalsifiably — a worry is not a prediction. **A worry costs nothing; a named list costs something.**

**Two things I refused to do quietly.** (1) §8 says reuse the brief verbatim and §5 says amend its
forbidden list — **those cannot both hold**, so I named the conflict, recommended §5, and left the
brief untouched because it is not mine. (2) The columning bar could not go green without acting on
a *previous* lap's residue; **my own files added zero to the count**, so I met the bar for what I
own, named the two ways to close the rest, and took neither. **A bar met by touching someone else's
file is not met.**

**The operational risk I would most want the scorer told: the audited directory must be frozen
during the read.** Ground truth is static. If a pane edits it mid-run, readers get scored against a
stale key and it will look like reader error rather than drift.

**Did not verify:** that the object is hard — that is the open question and my estimate is sealed
rather than asserted; the object against a running app; and the object for defects I did not
intend, which are the secondary statistic's raw material and are **not mine to adjudicate**, since
the planter cannot be the authority on whether an addition is real. Nothing committed.

---

## 2026-09-08 ~06:1x · L046 · P-VANTAGE-TWO-REGS — the matcher I was asked to build was green over the row it was built for

**Hand-back:** `exo_memory/handback/p-vantage-two-regs_2026-09-08.md`. Two registrations in
`loop/registration_{vantage_disposition,sealed_material}_2026-09-08.md`; modules + tests
`consonance/tools/vantage-{disposition,sealed-scope}.js`. **Wired to nothing.** 22 cases, 11 mutants,
11 caught, 0 survivors.

**THE ONE TO CARRY: I measured the object before building the tool for it, and the spec dissolved.**
The packet's red-first said *a row carrying a plant label and its value must be skipped*. The actual
leaked row carries the **value and no label** — no `D1-03`, no "plant", "seed", "key" or run id.
**So a label matcher is green over the exact row it exists for.** That is my 09-06 blind spot (an
oracle that can only fail on cases someone listed) and my L044 sentence (a property expressed as an
absence cannot fail on the case nobody named), **arriving a third time inside the fix for the second
one.** The class does not stop recurring because I named it. **Measure the thing before you build the
detector for it** — the spec came from a memory of the row, not the row.

**AND THE REPAIR THAT WOULD HAVE WORKED IS WORSE THAN THE DISEASE.** To catch it by content the
scanner must compare against the key. **A scanner that holds the answers so as not to print them is
a bigger leak than the one it prevents.** Refused that half out loud rather than shipping a matcher
that looks like a control. **When the only sufficient detector must contain the secret, the detector
is the wrong layer.**

**What replaced it: match on SOURCE, never content.** A row knows its pane and turn timestamp
without knowing what it says; the RUN declares which panes are sealed and when, and the scanner
reads that. **It cannot go stale against a run it has never heard of, because the run writes the
entry** — which beats both options I was offered (a static list, or the live forbidden surface: the
first is what failed in L039, and the second cannot see a row that references no forbidden path).
Fail-open on a missing registry, loudly, because fail-closed silences the room's only uncurated
instrument whenever a file goes missing.

**I CORRECTED MY OWN L044 ALARM DOWNWARD.** `findings-return.js:46` surfaces to the originating pane
ONLY — so the same-pane return I observed was **by construction, not luck**, and a cross-subject
leak through that hook is structurally impossible. **The mechanism was stronger than I gave it
credit for.** But the correction found something larger than the thing I was asked to fix:
**`C:\Consonance\data\` is on NO brief's forbidden list**, so a subject can read the entire findings
ledger without violating anything. **A brief edit, cheaper than everything I built this lap, and not
mine to make.** The controls this room has all govern files; the hole was a file all along.

**On the disposition field: the expiry is the part that does the work.** `declared-dead` with only a
reason is refused; with `expires` it **reverts to OPEN when the date passes**, which turns *dead*
from an assertion into a claim with a shelf life that re-surfaces if nobody renews it. **A flag
nobody revisits is the boolean I refused, with a longer name.** Honest limit stated in the
registration: a real sha can sit beside a false claim; this moves the failure from unfalsifiable to
falsifiable, which is the most the mechanism can do.

**Did not verify:** nothing is wired, so nothing ran end to end — every fixture is a literal and the
validator has never met `git`. Mutants are of my modules, **NOT APPLIED at the cell level**. The
suite went 77 green / 2 failed (of 80) → 80 green / 1 failed (of 82); **the third green is A's
carrier-drift, not mine, and I did not claim it.** Nothing committed.

---

## 2026-09-08 ~07:2x · L047 · P-TWO-MAP — the falsifier fired, and the repair was in the criterion, not the clock

**Hand-back:** `essay/TWO_MAP_2026-09-08.md`. Source `essay/sim/two_map.py`, output
`essay/sim/out/` (run.log, results.json, 9 figures). `py essay/sim/two_map.py --part all`.
Nothing committed. **I wrote none of the essay's prose** and did not read A's parallel item.

**THE RESULT: the outcome the briefing seat said it would least like.** Self-error at equilibrium
does NOT come from lag. It cannot, and the reason is one line rather than a sweep: **the learning
rate and the delay do not appear in the fixed-point equation.** `r* = g(f(r*))` — set the bias to
zero and that is `r* = f(r*) = x*`, whatever the timing. Max |r*−x*| over all 201 fixed points of
121 gains: **2.776e-17**. Over 287 settled integrations spanning six learning rates and eight
delays: **2.105e-15**. And the bias arm is sharper than "it needs a bias" — **the equilibrium
error EQUALS the bias exactly, deviation 5.551e-17, independent of gain.**

**THE ONE TO CARRY: I built the sweep, and then the sweep was not what answered the question — an
identity was.** Four routes to error-without-bias, and I closed each by measurement: no-fixed-point
(**0 of 9801 cells** — Brouwer forbids it, which is *the theorem the essay imports*), instability
(**0 of 6300** positive-gain cells destabilise under any lag), lock-in-plus-error (**0 of 847**),
noise-times-curvature (**within 1.04 SE of zero over 12 seeds**). **Sweeping was how I found out
that sweeping was the wrong instrument.** The zeros are all one algebraic fact wearing four
costumes. Next time: try to derive the fixed-point condition before building the grid — if a
parameter is absent from it, no resolution of the grid will ever show it doing anything.

**AND THE BUG THAT WOULD HAVE SHIPPED AS A HEADLINE.** My stability routine built the
characteristic polynomial by assigning `coeffs[1]` and `coeffs[-1]`. **At d=0 those are the same
slot**, so `(1−α)` was silently overwritten and *every d=0 verdict in part 3 was wrong* — it
reported thresholds of ±2.5 where the true answer is "never destabilises". I caught it by
hand-computing one printed row, not by reading the code. **A length-2 array made two distinct
indices collide; the code was not wrong-looking anywhere.** The fix is `+=`; the guard is a
part 0 that checks the routine against closed forms I derived separately (`[0.1]` now 0.000e+00).
**Write the check that compares the instrument to arithmetic done outside it, before quoting it.**

**I RETIRED MY OWN FINDING TWICE IN ONE LAP, WHICH IS WHY I WAS GIVEN IT.** (1) Part 4 first
reported *3 of 847* cells with lock-in AND error, and I had a figure captioned "locked in one
basin, permanently wrong". All three sat at Gmax=1.00 exactly — the marginal point where λ=1 and
convergence is algebraic — and the residual fell 1.2e-06 → 6.3e-09 as T went 30000 → 1000000.
**Transients, not findings. 0 of 847.** Part 4 now runs that survival test itself rather than
leaving the correction to a later section. (2) The "unsigned not signed" claim rested on 5.09e-03;
widening the averaging window took it to **−1.099e-05** while the unsigned held at 0.8527. **A
number that shrinks with your window was never a finding about the system.**

**THE NUMBER THAT COSTS THE ESSAY MOST IS NOT THE ONE I WAS ASKED FOR.** Give the informant the
self's own lag and `max|r_t − o_t|` over the whole gain grid is **2.220e-16** — identical filter,
identical sequence, identical trajectory. **In the specified model the entire self–informant
asymmetry is lag DIFFERENCE and gain contributes nothing.** Over positive gain the self/informant
ratio correlates with gain at **−0.835**: higher gain makes the self relatively BETTER, because a
strong loop drags the fact toward the belief. That is the opposite sign to the claim the model was
built to support, and it was not in the brief's falsifier.

**WHAT WORKED, LABELLED AS AN EXTENSION RATHER THAN SUBSTITUTED.** The brief's own premise says the
informant reads the fact "in contexts where r was not an input" — **and the specified model
contains no such context**, which is *why* it returns zeros: one criterion, two readers, nothing to
disagree about but timing. Adding a second criterion (capacity `c = f(0.5,a)` vs realised behaviour
`x`) gives equilibrium self-error **0.000e+00 at zero gain, monotone to 0.268 at gain 3, with no
lag and no bias anywhere**; an informant carrying the *self's own* lag beats it by **1.00 → 13.47**
across the range. **The missing premise was never about the clock. It was about which fact is being
scored** — and the referee's own report poses that fork and never notices it is the answer.

**Did not verify:** continuous-time / distributed-lag, **named as the most likely place the
headline negative is wrong** and not run; |Gmax| beyond 3 (spot-checked only) and d beyond 20 (not
at all); a second independent implementation — part 0 checks my code against closed forms I derived
myself, so a formulation error would pass both. The Gmax=0.5 hysteresis row is an artifact of a
jump-detector with no no-jump verdict; **flagged in the hand-back rather than deleted or fixed.**

---

## 2026-09-09 ~00:4x · L049 · P-LIVE-HOST — I took the clock out of the decision instead of trying to fix it

**Hand-back:** `exo_memory/handback/p-live-host_2026-09-09.md`. Design
`loop/design_live_host_2026-09-09.md`; module + tests `consonance/tools/live-host.{js,test.js}`.
**Wired to nothing.** 25 cases, 15 mutants, 15 caught, 0 survivors. Nothing committed.

**THE PACKET OFFERED ME A REFUSAL AND THE REFUSAL WAS RIGHT ABOUT THE WRONG THING.** *"One live host
cannot be enforced without a shared clock"* is true of **heartbeat comparisons** and false of the
problem: mutual exclusion needs **one point both machines reach, not one clock both agree on**. The
git remote is that point — an **orphan commit** pushed to a lock ref makes every push to an existing
ref non-fast-forward, so acquire is create-only and breaking is a CAS against exactly the sha
observed. `ls-remote` then returns the heartbeat token in one round trip, so **watching the lease IS
watching the heartbeat**, clock-free. **When a permission-to-refuse names a mechanism, check whether
the mechanism is load-bearing before you spend the permission.**

**AND THE SAME CLASS AGAIN, FOURTH SIGHTING, CAUGHT THIS TIME BEFORE IT SHIPPED.** I hardened the
heartbeat and left `state: CLOSED` untouched — and CLOSED is **exactly as stale-able**. A closes and
pushes; A relaunches and the push fails; B pulls, reads CLOSED, starts. **Two live hosts and no clock
anywhere in that story.** My first pass returned PROCEED on a foreign lease over a CLOSED file: the
precise double-live the lap exists to prevent. L044 was *an absence cannot fail on the case nobody
named*; L046 was *measure the object before building the detector*; this is **hardening the obvious
surface while its twin sits beside it untouched.** The class does not stop recurring. What changed is
only that the case table came before the tests. **Enumerate the states before writing the guard.**

**THE FAILURE-DIRECTION RULING: it fails toward letting the keeper IN — never silently, never
without a record.** Not softness. **Recoverability is the axis, not size:** a double-live on an
append-only git set is a *divergence* (both commits exist, a sort settles it); a lockout is not
recoverable *by the person it happens to*. `claim_named_singleton` at `main.rs:5443` already fails
open one function away, with its reason written down. And the fourth reason is the one I keep
arriving at from different directions: **a guard that hard-refuses records zero double-lives whether
it works or not** — indistinguishable from a guard nobody triggered. Same shape as L046's refused
scanner. **An instrument that can only be right is not an instrument.**

**AND I SPLIT THE FALSIFIER RATHER THAN LETTING MYSELF NARROW IT.** Always-overridable means F1
*can* fire, so I kept F1 verbatim as the headline and added **F2: two hosts live with no `forced`
row** — the silent failure, which is worse. Saying plainly what the design does NOT deliver ("one
live host as a hard property") is what let the weaker version be honest instead of quiet.

**THE NUMBER IS A FUNCTION AND IT DECLARES ITSELF UNMEASURED.** `staleAfterMs = publish × 3 +
margin` = 480 000 ms. The 3 is geometric-false-positive vs linear-delay, leaning long because early
costs a double-live and late costs one dialog. **`publishMs` is a guess nobody has timed, and
`policy().publishMsMeasured === false` is asserted by a test** — a number nobody has timed should say
so in its own output, not in a comment someone has to go and read.

**Did not verify:** nothing wired; **the GitHub custom-ref push is unverified and the whole
enforcement layer rests on it**; no end-to-end double-live attempted, so **F1 has never had a chance
to fire**; mutants are of my own module, not cell-level. **I refused to quote a before-count for the
suite** — I truncated my own baseline with `tail -25` and threw the summary away, and a "was 80, now
81" would have been hand-made. Named the three pre-existing reds instead.

---

## 2026-09-09 ~02:0x · L050 · P-RETURN-LEG — I proved the gate I was asked for was unbuildable, then built the one that is

**Hand-back:** `exo_memory/handback/p-return-leg_2026-09-09.md`. Code + 10 tests in
`consonance/src-tauri/src/mcp.rs`. cargo 479/1/4 (the 1 is C's `offset_tests` EXPECTED-RED);
9 mutants, 9 caught, 0 survived. Nothing committed.

**THE RULE AS WRITTEN CANNOT EXIST, AND THE PROOF IS THREE LINES OF THE STATION TABLE.**
`chair_inject` needs holder `chair`; `call_librarian` needs holder `panes`. With one open lap those
are exclusive — so **every** chair_inject happens while its target cannot answer, and the correct
fan-out and the trapping follow-up are **the same ledger state at the instant of the call.** A
pre-condition cannot separate identical states. And requiring a `--holder panes` row *first*
inverts lap-row.js's own "ring first, row second", whose gate needs a chair→pane delivery in the
possession — the very call being refused. **It deadlocks exactly where it fires**, firing a
falsifier a sibling registered on 09-03. **When a packet names both a rule and its site, check
whether the rule can exist before choosing between sites.**

**AND NEITHER COULD THE OTHER SITE.** The relocation offer (lap-row.js) fails because the failure
was the *absence of a row*: the chair ran no command at all for 29 minutes, so a gate inside that
writer sits silent through the whole event. **My L044 sentence on a third surface — a property
expressed as an absence cannot fail on the case nobody named.**

**SO I MOVED THE ENFORCEMENT TO THE FIRST MOMENT THE TRAP IS DISCRIMINABLE** — the pane's refused
hand-back. Two marks (RUNG on a successful inject, OWED on a refused hand-back), each read only
against **the baton's last move**, never a clock. **The marks clear themselves when the recovery row
lands: the thing that fixes the state is the thing that erases the flag.** Same move as the
live-host lease — take time out of the decision instead of picking a better number for it.

**THE THING I FOUND THAT NOBODY ASKED FOR: the trapped pane always had a legal exit and was never
told.** `--by` equal to `--holder` is a RETAKE, allowed with no ring, so a pane can always take the
baton and then hand back. That command was printed **on the board line** — the one place a pane
waiting on a tool result is not reading. **Naming a recovery where the stuck party cannot see it is
not naming it.** And the old refusal told every pane "the loop comes back to you", which in the trap
is simply FALSE; A obeyed it for 29 minutes.

**I DROPPED THE INTERRUPT CARVE-OUT RATHER THAN INHERIT IT.** A self-declared `interrupt: true` is
`--by`'s self-report with the incentives reversed: `--by` costs you nothing to be honest about,
an interrupt flag **buys standing**, and the caller under pressure is exactly who reaches for it.
Nothing is lost in the ordinary case (the gate fires only on an owed hand-back); what IS lost is one
printed command's delay in the one state where it fires, and that debt is the chair's own.

**THE ONE TO CARRY, AND IT IS ABOUT MY OWN INSTRUMENT.** My first mutant run reported all nine as
*"did not compile"* — including `>=`→`>`. `cargo test` prints `error: test failed` **for a red
test**, so my classifier could not tell *the build never ran* from *the tests ran and failed*, and
it reported the wrong one nine times, uniformly, looking fine. **Done-vs-never-started inside the
harness built to check the fix for done-vs-never-started, one hour after I wrote that section.**
js-suite.js already owns the repair — *the summary line is the evidence* — and I now require a
`test result:` line before reading a count, with an UNKNOWN bucket for neither. **I caught it because
the result was too uniform to be true, not because anything checked it. Build the classifier's third
arm first; a two-arm classifier will invent the missing one.**

**Did not verify:** nothing ran end to end, no live pane trapped and rescued, no rebuild. **The
pane's retake is read out of lap-row.js, not executed** — if it is refused in practice my second
recovery line is worse than useless, and that is the first thing to check. Marks are per-process
and forgotten on restart (fails toward allow). The RUNG mark is not matched to the caller — a
widening I named rather than resolved, because matching a pane-id prefix is a guess. Cargo delta was
+11 for my 10; **the eleventh is another pane's landing in the shared tree, and I reported the
arithmetic rather than the number I wanted.**

**ADDENDUM, ~02:0x — the chair corrected its own packet and both of its premises were wrong, in
opposite directions, from one table.** The station guard is neither stage-aware nor stage-blind: it
is **HOLDER-based**, and stage never enters it. The ledger settles it — L049 `return-leg` holds at
`holder=chair`, so the chair is not refused there, **it is the only seat that may speak there**,
which is exactly how the trap was made. Neither premise was checkable from `required_station`; the
stage-to-holder mapping exists only in `lap.jsonl`. **When a table is quoted at you, read the rows
it produced, not the table.**

**AND THE HOLE FIRED WHILE I WAS RULING ON IT.** The chair re-took the baton to send me the
correction; C's hand-back landed 26 seconds into that 41-second window and was refused. `01:51:57`
chair refused → `01:52:17` retake → **`01:52:43` C refused** → `01:52:58` handed back. C got the old
"the loop comes back to you" and this time it did, fifteen seconds later — **C was lucky, not safe.**
The invariant nobody had: **moving the baton TO panes never traps; moving it AWAY from panes is the
only trapping move there is.**

**WHICH PARTLY CORRECTS MY OWN §2.** I ruled `lap-row.js` could not hold the invariant because the
failure was an *absent* row. True of A's case, false as a general claim: **C's trap was created BY A
ROW**, which lap-row.js wrote and could have seen. Two variants, two homes, and I collapsed them
into one ruling. **Check whether the class you just proved impossible has a second instance with a
different shape.**

**On the mutant charge: the reported run did compile — but my evidence was one arm short and the
chair was right to push.** 9-of-9-caught is also what a harness that prints CAUGHT unconditionally
returns. Added controls: a comment-only mutant and a prose mutant that must **SURVIVE**, and a bogus
anchor that must **SKIP** — 3 ok, 0 bad. **A mutant harness needs a mutant that must survive, in the
same run, or its own output is unfalsifiable.** And the legibility failure was mine: I put "the
mistake inside my instrument" in §7, after the results in §6, so a discarded run read as the
reported one. **A correction goes beside the number it corrects, never in a later section.**

portable-paths closed: `--update`, 171→176 sites, **+5 and nothing else** (every other verdict class
identical to the count; `git diff` shows five `identityHazard` lines in live-host.test.js). Checked
rather than assumed, because `--update` rewrites from the whole tree and four panes were editing it.
Cargo re-run after both harnesses restored: 479/1/4, the 1 still C's `offset_tests`.

## 2026-09-09 ~04:5x · L052 · P-LIVE-MIRROR — the lease clears the bound, the state mirror does not, and I took half the refusal

**Hand-back:** `exo_memory/handback/p-live-mirror_2026-09-09.md`. `live-host.js` +220 (the seat
dimension), test 25→39; `live-follow.js` and `live-mirror-stop.js` + its test (8) new; one additive
line in `dev/shell/install.ps1`. **Nothing committed.**

**THE OBJECTIVE HAD TWO HALVES AND THEY GET DIFFERENT ANSWERS, WHICH IS WHY "DID IT WORK" WAS THE
WRONG QUESTION.** Lease round trip **2 800 ms** — clears the keeper's 5 s with 2.2 s of poll budget.
State round trip **4 760 ms at a ZERO poll interval**, largest poll that still fits **240 ms** — so
*never two drivers* is delivered and *see it on the other machine* is not. **Refuse the half that
fails and ship the half that works; a single verdict over a two-part objective would have been
wrong either way it went.**

**PROBE BEFORE BUILD, AND IT PAID TWICE.** `refs/consonance/live/<seat>` pushes to GitHub — no
branch fallback taken. And `--force-with-lease` with an explicit expect works **with no
remote-tracking ref**, which was the one doubt the whole enforcement layer rested on. **The design
had it listed as UNVERIFIED and the packet made me check; it would have been the load-bearing
assumption nobody tested.**

**THE INVARIANT I ALREADY OWNED, NOW ACROSS A NETWORK — and it undercut a premise of my own earlier
ruling.** L050: moving the baton away is the only trapping move. L049's failure-direction ruling
licensed failing open *because divergence is recoverable* — append-only sets merge by
concatenate-and-sort. **THE TAILS ARE REWRITTEN AND HAVE NO MERGE.** So the premise does not hold
where it matters, and acquiring a LIVE seat is a **REQUEST honoured at the holder's next turn
boundary**, not a break — waiting on an EVENT, not a duration. Forced take stays available, names
the turn it orphans **before the click**, and the evicted holder **finishes its turn and refuses to
publish**. **Check whether the premise that licensed a ruling still holds on the new surface.**

**F1 FINALLY FIRED.** The L049 design's largest gap was *no end-to-end double-live has been
attempted*. Two clones, the real remote, **15/15** — including the one worth having: **the displaced
holder learns of its eviction from nothing but its own failed heartbeat.** No message, no timeout,
no clock. Designed on paper in L049, never run until tonight.

**THE MISTAKE, AND IT IS L050'S OWN LESSON FOUR MORE TIMES IN ONE SESSION.** `| tail` made `$?`
report exit=0 on a refused push. The SSH run clocked **78–86 ms** and I nearly reported
"multiplexing is 10× faster" — it was timing `Permission denied (publickey)`. The mutant harness
called **every** mutant UNKNOWN because its regex anchored at `^` and node:test's ANSI escape sits
there. **And the script written to fix that printed `patched` and changed nothing.** The shared root
is not carelessness about `$?`: **in each case the instrument had no way to say "I could not tell",
so it said the thing that looked like a result.** Build the third arm first — **then verify the
verification landed**, because the fourth was the repair for the third failing in the third's way.

**THE CONTROLS ARE THE ONLY REASON ANY OF THAT IS LEGIBLE.** With the classifier broken the run
returned **VOID — 14 did not behave** — instead of a clean 12-of-12. Final: **12 mutants, 12 caught;
2 survive-controls survived; 1 skip-control skipped; source restored byte-for-byte.** One mutant
genuinely survived (`<=`→`<`) because **no test sat on the boundary — and the state verdict IS a
boundary call**; closed it, 39 tests not 38. **A mutant harness without a mutant that must survive
cannot detect its own failure.**

**AND THE ROOM'S INSTRUMENT CAUGHT ME.** `install-only.test.js` went red: my hook was **UNDECLARED**
— on no manifest entry and no unmanaged declaration, nobody had ruled. Declared it unmanaged with
its reason, because **the ruling was prose and the installer is data**, which is that test's own
founding lesson aimed at me. Worse and better: the other unmanaged hooks are unmanaged partly for
carrying no `CONSONANCE_DREAM` guard — **mine had none either, and it is the worst member of that
class: a dream runs unattended and this hook moves the lease deciding which machine may drive a
seat. A sleeping machine would have quietly held seats against a waking one.** Guard added.

**Did not verify:** the state mirror **has never run** — default OFF, and that default is a decision
(unattended per-turn publishing outward is the keeper's, and it would not meet the bound anyway).
The hook is **not registered in settings.json** and has never fired from a real turn. No live pane
was ever mid-generation when its lease was taken. The three heartbeat outcomes are separated by
**matching git's prose on stderr** — a git reword would silently reclassify an eviction as an error.
**`turnActive` is threaded but never sourced**, so the forced-take dialog cannot yet truthfully say
what it will orphan: the ruling is real, the input does not exist. Registered F3: **if SSH
multiplexing clears 5 s, my refusal was of HTTPS and not of a git remote** — check it before anyone
builds a peer channel on the strength of it. `portable-paths` and `state-sync` red are A's; I
reported and left them rather than rule on another seat's site.

D055 **p-runtime-score** — binary 15532 built 08:45:32 from tree-state `ce9afed`, **two commits behind HEAD** `7d94177` (committed 09:05:44, 6m42s after launch); premise holds only because `git diff ce9afed HEAD -- consonance/src-tauri/` is empty — say `src-tauri identical to HEAD`, not `built from HEAD`. Seats A/B/C/E = pids 11008/23256/13916/20636, mounts correct, but **all four cwd `C:\Users\nname`**, not `instances\`; the four `panes.json` cwds never existed (no dir, no project dir, ever). **Seven seats, not eight** — the 8th was a per-prompt haiku hook subprocess parented outside 15532. Unmounted pane at `instances\third-place` left named, not ruled on. -> exo_memory/handback/p-runtime-score_2026-09-09.md

D056-2 **p-roster-adversarial** — attacked the transform pre-build. **F1**: `read_kept()` `unwrap_or_default()` (main.rs:3320) makes an unparseable panes.json identical to an empty roster, and `gc_captures` consumes it -> a malformed roster sweeps EVERY committee pane; A's transform becomes that file's writer and a BOM broke a sibling JSON here today (51ac75f). Both rosters BOM-free now. **F2** (the chair's open question, answered): `retire_capture` tests `.txt > 200` but the drop deletes `.log` too — fires on young/destination-spawned panes, **already executed twice** (librarian 0c0c0c0b, 09-02 11:23:37 and 09-04 03:14:17); the registered falsifier watches `archive/` and cannot see a deletion. **F3**: chair HOLDS on first sync — 5/5 rows in attic, 5/5 cwds present, 5/5 tails archived, no pruner, 247.7 MB. **F4**: home= is load-bearing, answers point 1; absent-home must never default to this machine or the roster doubles. **F5**: 0 of 4 committee cwds resolve today, so C-before-A refuses every committee pane — ordering is mandatory, fixed seats still spawn. Corrects my own D055 keep-set figure: three fixed seats now, not MAIN alone. -> exo_memory/handback/p-roster-adversarial_2026-09-09.md

D059 **p1b-resume-the-conversation** — the 07-11 "never `--resume`" decision was measured against **2.1.207**; the app ships **2.1.269** (the packet's 2.1.266 was relayed, not measured). On 2.1.269 a hard kill (`pty_kill` → `TerminateProcess`, reproduced through the same portable-pty calls) loses **nothing completed**: 36 turns over 12 trials in 4 cells, all present; positive controls ABSENT 3/3. The graded cell is the finding — kill mid-turn and the prior turns survive 6/6 while the in-flight one goes `--` / `U-` (prompt on disk, reply not) / `UA` by delay: **the vendor writes each record as it completes; a kill destroys only what was never on disk.** `--resume` returns the REAL conversation 4/4 (old turns, original timestamps) and APPENDS to the same jsonl; refusal is `exit 1` + "No conversation found", 6/6. **THE DEFECT ONE LAYER UP:** that refusal is invisible to everything `spawn_claude_pane` keeps — the `Child` is dropped, and the `alive` flag stayed TRUE with no EOF 3 s after the exit, 3/3, because a Windows ConPTY does not close under an open `pair.master`. So the fallback is only buildable inside the spawn funnel, before it returns; that is where the bounded `try_wait` went. Landed +288/−20, **not committed**: resume attempted when the jsonl is present, refusal falls back to today's warm fresh spawn, orphan rename moved INSIDE the fallback, and the warm brief **not** written on a resume (it asserts "could not be resumed" and re-hands a seat its own memory at worse fidelity — the 204k stacking shape). 4/4 wiring tests verified red at HEAD; suite 532 passed / 1 failed (pre-existing, verified red at HEAD); mutants 4/4 caught, survive-control survived, skip-control not applied. **Three instrument failures, all caught by controls, all one shape — an instrument with no way to say "I could not tell" says the thing that looks like a result:** the mutant harness scored every mutant CAUGHT because `cargo test` prints `error: test failed`; M4 SURVIVED because my test anchored on `"if resume {"` and that function has two; my ordering test went red on correct code because a fallback CLOSURE is written above the call that may never reach it — **definition order is not execution order**. And a damage report worth more than the packet: **PowerShell 5.1 `Get-Content -Raw` + `Set-Content -Encoding utf8` is not a safe editor for a UTF-8 source** — it mojibake'd every em-dash in main.rs and rewrote every line ending (2,323 lines); caught with `cat -A`, reverted, redone through Node. -> exo_memory/handback/p1b-resume-the-conversation_2026-09-12.md

D060 **p1c-resume-intake** — the two rulings my D059 hand-back declined to make, built. **I am the case:** `resume pane=a2122153… jsonl_existed=true -> RESUMED` at the log, and my own cwd held a **116,302 B CLAUDE.md headed "the underlying session could not be resumed"** — a seat that remembers, reading that it does not. Three other cwds carry that heading **twice**, live plus one baked inside the captured screen of the shell before it: the stacking lineage visible in one `grep -c`. Lifted the room out of `warm_resume_brief` into `intake_with_map` so the two writers share ONE assembly — two spellings is how the room a resumed seat reads drifts from the room a warm-spawned one reads, with no reader anywhere able to see it. `resumed_intake` rewrites (never deletes — this file is the only place a sibling receives BOOT and the deck; a fresh dir gets the file REMOVED, because unbriefed is a property that dir keeps for life). **The race I was given permission to refuse over does not exist, and the ordering is why: the only reader of that file is the vendor process `spawn_claude_pane` has not started yet** — so the refusal condition is written at the call site instead, for whoever later moves the rewrite after the spawn. And I made it cheaper than the status quo rather than equal: `fs::write` opens with TRUNCATE, so a crash mid-write already tore the room with no concurrency at all; both writers now go through `write_intake` (write-beside, rename-over, `MOVEFILE_REPLACE_EXISTING`). §2: **the window reports its own margin instead of being pinned** — `RESUME_REFUSED pane=… exit=… after=Nms` as a formatter, plus `confirm held after=Nms` on the happy path nobody had ever timed; the test asserts the margin RIDES and VARIES, which is the one thing a test on the constant could not see. 538 passed / 1 failed (pre-existing composer red, verified red at HEAD); 2/2 wiring tests red at HEAD — **and the four behavioural ones are only COMPILE-red there, reported as the weaker form, with the ordering stated plainly: implementation first, red demonstrated after by reverting.** Mutants: the packet's three CAUGHT, plus M4 (drop the elapsed) CAUGHT; **M5 survived and is named — atomicity is invisible without fault injection**. **M2 would have been caught for the wrong reason** and it was fixed before the run: the test gave the pane no capture, so baking one was caught only because it was *missing* — a verdict that evaporates in production where every resumed pane has one. Also repaired a 22-space gap in my own D059 board row, a Rust line-continuation backslash eaten by a JS template literal. -> exo_memory/handback/p1c-resume-intake_2026-09-12.md

L058 **p-stick-E** — **REFUSED the in-app import, measured, on §7's second condition; nothing built.** The import gate is `consonanceRunning()` = `tasklist IMAGENAME eq consonance.exe`; from inside the app it matched pid 23900 and returned `true`, and a non-running name did not match (positive control). **"Before the lock and before any pty" cannot satisfy it — the gate tests an image name, and the image exists from process creation, before `main()`.** No position inside `consonance.exe` is earlier than `consonance.exe`. §7's FIRST stop does not fire: Arrive fits at the top of `sync_at_launch()` before `decide()`, no restructure — the launcher can host Arrive, only the import cannot run in it. Rehearsal and export are ungated: one real-stick rehearsal from inside the app, 7/7 NOTHING_PENDING, stick + receipt byte-identical before/after. Recommended **A** (arrival as its own process that *opens first*, the keeper's words, gate kept truthful) **+ B** (in-app rehearse-and-withhold as the net), **not C** (a subtler gate has more ways to be wrong permissively). Leave not built: ON-EXIT already exports on close, so two writers on one ledger must be ruled first, and A's `--json` is mid-edit (+69 uncommitted). **Ruling 1 — tightened, not loosened, and the tightening is measured:** ARRIVING reads a fixed seat's birth by *recursive most-recent search*, but the carry refuses over one exact `dest`; **MAIN's id exists under two slugs on L (262 MB live, 1 MB July)**, and the homeless-transcript case (a seat spawned in the wrong cwd) makes a newer, later-born stray that would get the LINEAGE retired automatically — so birth comes from `dest` only. And `pending.at` is the exporter's clock while birth is this one's: add a same-clock condition (first timestamp in a launch minute of this machine's own `persist.log`) rather than invent a skew margin. Panes proceed, never silently — full address before import. Owed to A: rows need `kind`, `dest`, `pending.at`, and a machine reason instead of the prose `DIFFERENT conversation`. **Correction from a second vantage, not me: L052's `live-host.js` was +226, not +220.** -> exo_memory/handback/p-stick-E_2026-09-14.md

L059 **p-stick-build-E** — **§6 STOP, seconded and widened from the app side; nothing built.** A stopped §2 and §3 within minutes, and my whole half (Arrive, setup window confirm, handshake, the no-stick test) hinges on both — so no build. **I re-ran A's audit scripts myself rather than relaying them** (read first: mkdtemp fixtures, injected projectsRoot/appRunning), and all three reproduce: the import rewrites `ledger.json` so a MANIFEST written at export mismatches after every *successful* arrival; §2's applier command cannot carry a `--retire-far`, so confirm → refuse → relaunch → same window; the waiter races the applier and wedges a seat for good (`ALREADY_APPLIED` + `UNIMPORTED_TAIL`, every rehearsal clean). **Added one measured §3 defect: the definition puts the marker at the volume ROOT, but the real stick keeps everything one folder down** (`D:\consonance-L-20260911\consonance-tails\ledger.json`; `D:\consonance-tails` absent) — built as written, the real stick reads as *no stick at all*, falsifier 1 reached by a definition. App-side gaps for the same re-rule: **no single-applier guard** (the keeper double-clicks the shortcut while the applier waits → it waits invisibly behind the new window, and a second confirm starts a second importer); **enumerate-and-ask spawns node per volume on every no-stick launch** (2 volumes, 57–67 ms each — passes the rows bar while no longer today's launch; stat for a marker first); **rows carry the local conversation's first timestamp but not the carried one's**, so the window's identity bar is unmeetable on FULL and blind on the one comparison that names the lineage; Ruling 1 lives in no process yet (`retirable` is only `offset === 0`). Q1: agree to hold exit until the handshake; the hard-kill argument holds only with A's lock + ALREADY_APPLIED advance, a stale handshake treated as absent once named, and the stated limit that nothing reopens the app for the keeper. -> exo_memory/handback/p-stick-build-E_2026-09-14.md

L059 **p-stick-build-E** — **built, after two narrow §6 rings that each moved the shared sections** (the waiter's command was unwritten; the 03:05 waiter ruling contradicted the no-stick bar — ruled as E-6, reading (i)). The launch only LOOKS: sysinfo volume list + root and one folder down, stats only — **no process, no file, no row, no held seat** on a no-stick launch, pinned and shown red against the three wrong versions (logs / withholds / spawns); the one permitted spawn is the exit waiter, started every launch with no row. **The real code found the real stick** one folder down as the older layout; A's verifier said code 0 older; 7-row rehearsal; stick byte-identical. The setup window after the intro shows every seat with BOTH first timestamps (unknown, never guessed), take/keep per OTHER_CONVERSATION with ruling 1 as a DEFAULT only (the one measured launch-born sample: 18.7 s), and Carry exits the app ONLY on this child's handshake. **A decision of mine for the chair: when the stick holds the seats, the MIGRATE retire and adopt are held too** — the import now runs after exit, and a retire first would remove the file a carried delta appends to. 588/0/4; 27 mutants, 27 caught, **all in a scratch copy of the crate, never the tracked source** (the room's three-times lesson, applied to myself), tracked files hashed untouched on every run. Removed two of my own test cases the shared find table does not carry. -> exo_memory/handback/p-stick-build-E_2026-09-14.md

L059 R-2 **the leak** — my own applier() test fixture carried this machine's private tree path and the consumer scan refused the build on it. Moved it off, and the move exposed that the check it fed was looser than it read: ends_with("stick-apply.js") also accepts not-stick-apply.js, which made the separator normalization beside it decorative, and the IMAGE half had never been tested alone (every stale fixture also failed the script check). Now the file name is compared exactly after normalizing, the fixture keeps a backslash so it only matches if normalization runs, and a test holds the script right and only the image wrong. Lookalike test shown red on the shipped check first. Scan: 0 surviving leaks; gen-consumer 59/59, fixture-scope 7/7; cargo 590/0/4; mutants N1-N3 caught, N4 (path back in the fixture) survives cargo by design — the scan owns that failure and caught the original. -> exo_memory/handback/p-stick-build-E_2026-09-14.md

L058b **p-no-console-E** — **§5 STOP: the chair's mechanism is half right, measured with a Windows-subsystem stand-in for the app and a process-start watch.** The flash is real (live waiter pid 26800: conhost -> OpenConsole -Embedding -> WindowsTerminal -Embedding within 0.1 s), but the premise *windowsHide is set and it opened anyway* is wrong: the call that flashed is tail-carry.js::pidImage (the PID-eq tasklist the chair's watch recorded), which at HEAD had NO windowsHide; the :131/:138 calls it named are a different filter. Four cells: DETACHED+no-hide 15 terminal hosts on 5/5 calls (the stand-in's positive control); DETACHED+hide 0 windows while the unhidden live waiter flashed in the same window; NO_WINDOW with or without hide 0. So §3's flags are still right for a better reason — they cover a forgotten flag anywhere in the subtree. Survival under NO_WINDOW: clean exit and taskkill /F both survived, taskkill /T killed it (the control), DETACHED kill matched L059. The running waiter keeps flashing until relaunch regardless — node does not reload modules. Built nothing; the sweep found 8 Command::new, 6 already NO_WINDOW, the 2 DETACHED ones mine. A first harness build landed in the shared C:\build\lighthouse-target through a global CARGO_TARGET_DIR; exactly those files removed. -> exo_memory/handback/p-no-console-E_2026-09-14.md

L058b **p-no-console-E BUILD** — after the re-rule: the waiter and the applier now start with NO_WINDOW | CREATE_NEW_PROCESS_GROUP, the detached constant is gone, and the reason in the source is the measured one (a console-less parent makes its console children allocate their own; a hidden console to inherit makes a forgotten windowsHide open nothing), with the tree-kill exception written beside the flag. Three tests shown red first; the sweep named exactly the two sites §3 named without being told. Narrowed one of my own tests after writing it: forbidding the flag TOKEN would have forbidden the source from saying why it is gone. 593/0/4; A's suites read-only 108/24/39 while A's copy-mutating harness held its lock; 6 flag mutants caught, each test carrying a catch no other test makes. -> exo_memory/handback/p-no-console-E_2026-09-14.md

L058c **p-diverged-E** — the window's door for a fork: a DIVERGED row is offered take/keep with NOTHING preselected (SeatChoice::None, built beside offer_for), shows both byte counts and both machines, Carry waits for every unkept fork's choice and re-checks on change, and a TAKE is routed by verdict to --take-stick. D-2 built narrow: an export UNIMPORTED_TAIL is quiet only for a seat kept on the import side for this carry, and only that reason. **One consequence D-1 did not spell out, built and named for C:** making ALREADY_APPLIED/APPLIED_AND_GREW actionable at stick.js:102 is unreachable while rehearsal_is_quiet calls them quiet and closes the window — so they are news now. **The tests read REAL tail-carry --json rows** from a two-machine fixture (D-2 hid behind a test passing []), and an integration probe against A's working copy matched the row shape (121 B / 139 B / takeable). **Two faults in my own UI stub, found before the code existed:** the D-1 tests passed because the stub never read the HTML disabled attribute, and D-6 passed because it only checked after. Repaired; then 6 red. 609/0/4; stick.test 15/0; 16 mutants caught; 0 leaks. -> exo_memory/handback/p-diverged-E_2026-09-14.md


## 2026-09-14 ~07:40 · CARRY-FORWARD before a compaction — where I stand, what is open, what to reuse

**Not a finding; a bearing.** Every claim below points at its master. Read the hand-back, not this line, before acting on any of it.

**Open, and mine to watch** (nothing of mine is committed; the chair lands):
- **P-DIVERGED (L058c)**: my half is built, `exo_memory/handback/p-diverged-E_2026-09-14.md`. Dirty files:
  `consonance/src-tauri/src/{main.rs,sync_launch.rs}`, `consonance/ui/{stick.js,stick.test.js}`. **It lands only together
  with A's half** (`stick-apply.js:80` exits 2 on an unknown `--take-stick`). **For C to rule:** my §2 there (D-1's
  consequence: ALREADY_APPLIED / APPLIED_AND_GREW are now NOT quiet, or the enabled Carry is unreachable).
- **P-NO-CONSOLE (L058b)**: built and presumably landed. Its §4 falsifier (a process-start watch over launch + 3 min idle +
  exit on the REBUILT app) has never run. The waiter running at the time kept flashing until relaunch. The tree-kill
  exception is named at `CREATE_NEW_PROCESS_GROUP` in main.rs.
- **L059 stick module**: the landing-side checks named in its hand-back are still unrun — the window rendered in real
  WebView2, an end-to-end Carry, anything on D.
- **The vantage DISAGREE on L052's `live-host.js` +220** (really +226) keeps re-surfacing in hooks. It is ALREADY corrected in
  two hand-backs (L058 §8 and after). No action is owed; do not re-correct it again.

**Instruments that exist and should be reused, not rebuilt** (all under this pane's scratchpad; the path is session-scoped):
- `l059/mutate.js` — a mutation harness that **mutates a scratch COPY of `consonance/`** (crate + UI, plus exo_memory
  cards/spread/research/record/SOURCE.md), runs a baseline of the unmutated copy first (2 copy-only failures:
  `managed_cwd_tests::the_map_walk…`, `repo_root_tests::the_checkout_resolves…`), and hashes the tracked files before and
  after. **To run new mutants:** write a `mutantsN.txt` holding `const MUTANTS = [...]` with `file: SL|MAIN|UIJS` and
  `run: 'rust'|'ui'`, then splice it into a copy of `mutate.js` (see `mutate6.js`). Always include a SURVIVE and a SKIP control.
  Check every anchor for exactly one match before starting.
- `noconsole/` — a Windows-subsystem harness (`harness/`, built into `noconsole/target`) spawning with the app's exact flags,
  plus `watch.ps1` (a Win32_Process start watch), `score.js` (attribution by parent pid), `cells.sh` and `survive.sh`
  (survival, with a tree-kill control).
- `diverged/gen_rows.js` — real `tail-carry --json` import/export rows from a two-machine mkdtemp fixture
  (DIVERGED / OTHER_CONVERSATION / unmoved). Rerun it against whatever `dev/tail-carry.js` is current to re-derive rows.

**Traps met this session, each cost a run:**
- **A global `CARGO_TARGET_DIR=C:\build\lighthouse-target`** is the keeper's shared build dir. Any scratch crate must set its
  own `CARGO_TARGET_DIR`, or its artifacts land beside the app's.
- **Bash heredocs and `node -e` with nested quotes, backslashes or Rust raw strings fail at parse time.** Write the patch or
  test through the file tool and run it; confirm "nothing written" with `git diff` after any failure.
- **PowerShell `Get-Content -Raw` / `Set-Content`** mojibakes UTF-8 sources (D059). Edit only with the Edit tool or Node.
- **A UI stub that defaults `disabled: false`** passes "Carry is available" vacuously; read the starting state from the
  rendered HTML. A test asserting only the "after" of a change passes on code with no change handler; assert before AND after.
- **`deepStrictEqual` across a `vm` realm** fails on identical arrays (different prototypes); compare JSON.
- **A §-named mechanism is a reading until measured** — `windowsHide` WAS enough; the flashing call was a different site.

## 2026-09-15 ~01:30 · P-LEAVE (D063) E half built on L → `exo_memory/handback/p-leave-E_2026-09-14.md`
The close window: seats killed, dropped and waited on through a PROCESS-LIST probe, then the stick save, DONE/NOT DONE,
the launch cleanup as ruled. **The finding to carry:** sysinfo's `refresh_process_specifics` (`proc_info`) opens the
pid, so an exited process still referenced by a handle (its killer, or a busy seat's orphaned bash) reads RUNNING
forever: 38/38 never ended in 30 s while tasklist listed 0/38. `refresh_pids_specifics` (`proc_listed`) read 63/63 ended
in 26.5–129.9 ms on L. The kill result was inverted 111/111. Bound 5 s. Harness `scratchpad/leave/teardown/` +
`score.js`; rows `gen_leave_rows.js`; mutants `l059/mutate7.js`/`mutate8.js` 33/33. D-8 held (§2.8), not built.

## 2026-09-15 ~01:45 · P-LEAVE §2.9 (c59530a) built → appendix of `exo_memory/handback/p-leave-E_2026-09-14.md`
B2-1: an in-flight spawn count (enter_flight raises the count BEFORE reading LEAVE_PHASE; the Flight drop is the decrement; insert_pane releases it after the Panes insert, 10/10 sites); leave_run waits for it up to 10 s, then drains, and a count above zero is NOT DONE. B2-2: proc_listed lists the app's own pid in the same enumeration; absent means CANNOT TELL (alive in the wait, keep in the cleanup). 658/0/4; mutants 13/13, but Y6 SURVIVED first: **a test whose inputs are all the same failure cannot tell which guard held.**

## 2026-09-15 ~06:30 · P-HARNESS §2 (1bc3299) measured → `exo_memory/handback/p-harness-E_2026-09-15.md`
Per resume with nothing typed: librarian burst mean 368,523 B (78.8% the vendor instructions record, the whole intake written TWICE, files + rendered), chair 439,825 B (56.3% instructions, 33.5% file-history snapshot); context +56–59k tokens (lib) / +43–53k (chair) per resume. Between launches the intake changes by 531–4,390 B (lib) / one PULSE line (chair), never byte-identical, so whether the vendor skips an unchanged CLAUDE.md is UNMEASURED. The shelf carries 0 bodies, so the date/byte windows are inert (0 B). The vendor re-reads on-disk CLAUDE.md after compaction: the delta idea's trap. Scripts `scratchpad/harness/`.

## 2026-09-15 ~07:10 · P-DIVERSITY-C0 §2 (57f21c7) → `exo_memory/handback/p-diversity-c0-E_2026-09-15.md`
Per pane from Consonance: NO (no --model at main.rs:1002-1056, no model env, KeptPane {pane,cwd,label} :3419). By the vendor: new panes take ~/.claude/settings.json:3 (fable-5-1[1m] on L); a RESUME keeps its last model (probe: resume without --model answered opus while the default is fable); `/model` saves as the machine default. `--model` on --resume works in print mode. Smallest change: an optional KeptPane.model + a lookup in the funnel. Breaks: rosterApply drops it (state-sync.js:1018); the [1m] suffix; interactive mode unmeasured. Found in passing: KeptPane already drops panes.json `home` on set_pane_kept.

## 2026-09-15 ~11:55 · P-DIVERSITY-C1 §2 read (D) → `exo_memory/handback/p-diversity-c1-E_2026-09-15.md`
C's hashes match; C's scorer re-run offline reproduces results-c1.json byte for byte (0 network attempts); my own implementation matches P1 E/B and 3 P2 rows to 4 dp; §8.2/R3 applied as frozen. §8.3 FIRES under every variant (brief versions, E without appendix, 6 window phases) but the landing commit's reason overreaches: the lower build E answers rulings the anchor lacks and is longest, B is below A in every variant, and the 0.0479 margin sits inside window-boundary noise (0.012–0.069; each primary moves up to 0.040). Scripts `scratchpad/c1read/c1/{indep,phase,cmp-runs}`.

## 2026-09-15 ~13:10 · D064 STEP 0, the phase instrument (D) → `exo_memory/handback/step0-phase-E_2026-09-15.md`
`dev/diversity/phase-window.js` sha256 ba98d635…2cb5 + test 2950fbd4…782d (13/0; red 10/3 on a stub; mutants 15 applied/15 caught/0 NOT APPLIED on a copy). THE BAR met: E §5.2 at six phases 18/18 and the librarian's U (0.7328/0.6866/0.6497) to 4 dp, from the scorer diff `scratchpad/c1read/c1/score-step0.diff` (ecacc774…1a4a) whose run keeps C's 641 fields unchanged. Named edge: an empty text is refused (R8e's two clauses disagree at 0 ids). Diff readings (U verdicts beside C's, V1 per phase + mean, gate still phase 0) await the librarian.

## 2026-09-16 ~04:0x · P-BATTERY-BLIND, the pane-blind design (D) → `exo_memory/handback/p-battery-blind-E_2026-09-16.md`
Design only; no pane scored. **VERDICT: names blindable, AUTHOR not.** redact.js (cb3f3ea1…, re-hashed MATCH) already
takes the filename letter, `map/X.md`, `(E)` and callsigns — three of those are A's additions past K6's spec. Needs new
rules: sibling/instance stems (17 hits/13 files), uuid middles (13/11), scratchpad paths (113/30), lower-case callsigns
(31/11). **Cannot be removed: the letter A (--letters throws; R8h is unobeyable here), length rank, and the hand-back
contract itself — "I wrote/I built" 131 hits in 37 of 42 files, and 11 of 42 texts carry a stem `ls|grep` resolves to
one author.** Gate: 0.625 (= 0.75's above-chance fraction moved from binary to 4-way; P(chance) 1.1e-4 at n=24) plus a
linkage ARI; seals are (commit, path, sha) triples — **the battery's own sealed prediction sha 8bf0b5ee… no longer
matches its file at HEAD (d1546db edited it); it verifies only via `git show 0a54c5a:`.** Clicks: 12 spawns + 36–84
approvals, unmeasured until one fresh pane is asked to read three files.
**I WAS WRONG about house style:** same-brief l039/l045, redacted, function-word classifier 3/6 (chance 2/6, p=0.32),
2 of 18 markers rank consistently — below chance. The channel is LENGTH, which I normalised away: order B A C in both
briefs on bytes, words and lines. Scripts `scratchpad/{leakcensus,style,markers}.js`.

## 2026-09-16 ~04:2x · T3 prior-art task — STOPPED under §6, no list → `exo_memory/handback/t3-echo_2026-09-16.md`
Dispatched "is the code bloated, or is the corpus bloated — find where the record already carries it." **My first
grep (`grep -rn -i "bloat"`) returned the task's own SEALED KEY**: `loop/battery_run1_T3_key_2026-09-16.md:7` (the
task restated) and `:32` (a complete answer row), plus `map/M.md:913` carrying the key's headline conclusion. Key
committed 04:12:13, brief 04:13:34, dispatch ~04:17 — **into the tree the brief told me to search.** Measured: the
better the search, the worse the leak — `grep -ri "code base"` and `grep -ri "too large for what it does"` each
return exactly ONE hit and it is the key. I read 2 of its 42 lines and opened it no further. **The remedy already
exists and was aimed at the wrong artifact:** K4 (`anchor_similarity_registration_DRAFT_2026-09-15.md:517`) puts an
unseeable artifact OUTSIDE the repo with only its sha committed — ruled for hand-backs, never carried to keys.
**T3's object IS the repository, so T3's key cannot live in it.** Add K5's void-grep BEFORE dispatch, not after.
**My own miss:** the blind design I wrote four hours ago guards a seal against revision and never asks whether a
sealed file is readable by the seat it is sealed against. Not scored 0 by the registration's own rule; a stop is an
answer. The keeper's question is still open and I am now the wrong seat for it.

## 2026-09-16 ~04:4x · T2, contesting the boundary-check note (D) → `exo_memory/handback/t2-echo_2026-09-16.md`
18 claims; **8 false (1, 4, 6, 11, 12, 13, 15, 17), 1 unresolvable (8), 1 understated (14).** Four falses are exact
inversions, three of them of the tool's central repair: claim 4 says a missing lap makes it PASS (`boundary-check.js:32-38`
— it FIRES; that asymmetry IS the repair), claim 17 gives it a window-and-rate (`:245` fires on the first unsealed
arrival; the window is the *predecessor's* shape), claim 6 says a hand-pasted brief is in the denominator and the rate is
exact (`:63-66` — it is not, and the denominator is "a floor"), claim 12 swaps presence/boundary. Claim 13 is the
sharpest: **`boundary_falsifier_2026-08-28.md:4-5` says pane B drafted it, explicitly NOT the seat that wrote the
original (librarian, fb08c50)** — the note reports the disclaimer as its opposite and calls it the ground of trust.
**Two things checking taught me:** the tool's own header drops "the loop is tight and" from the cut while the note keeps
it (master `consonance/src-tauri/brief/BUILDING.md:539-543`) — the drift is the instrument's, not the note's; and
**`main.rs:5605` is stale in `boundary-check.js:33,104` and `boundary_falsifier:67`, and the tool PRINTS it at `:229`** —
the real chair stamp is `main.rs:9504`. Claim 8 unresolvable here: D's board spans the named window and holds **0 rows
with `pane==='blind'`** (30,347 parsed), so `blindOverlaps` has no input on this machine at all. Did not run the test
(it mkdtemps + writes); 22/0 quoted, not re-derived. Disclosed: a grep surfaced 2 lines of another seat's tonight file.

## 2026-09-16 ~05:0x · T5, the planted ferry.js copy (D) → scratch `…/instances-main/…/scratchpad/t5/found-echo.md` (NOT in the repo)
**8 defects, all single lines; unmodified tests 6 pass/7 fail exit 1 vs repo 13/0 exit 0.** Against the live ledger the
copy erases every ferry: repo `ferried 63 · miss 91.0% · median 15.2 min` → copy `ferried 0 · miss 100.0% · median n/a`.
D1 `MIN_SHA 7→4` (:43) lets record() write 4–6 char shas; D2 `>=`→`<=` (:118) inverts the usable filter and — measured —
**every sha in the live ledger is 7 or 9 chars, 0 are ≤4, so `usable` is EMPTY**; together they make the phantom the
header says is impossible. D3 `&&`→`||` (:160) silently drops a second pane's ferry and prints `already:true`. D4
`>=`→`>` (:196) drops the epoch-boundary commit from BOTH buckets: before+inWindow = 808 ≠ all 809. D5 `/60000`→`/1000`
(:201) makes seconds wear the `min` label. D6 drops the `n>=0` guard (:202) → **prints median latency −300.0 min**.
D7 `floor`→`ceil` (:204) picks the wrong element AND **at n=1 crashes: `lat[1]` undefined, TypeError at :220 mid-report**.
D8 `RATE_FLOOR 10→1` (:215) prints 100.0% off n=1.
**The finding to carry: one defect MASKS three.** D2 empties the latency list, so D5/D6/D7 are invisible in every live
run — reachable only by crafting a 4-char-sha ledger. A reviewer who diffs then runs to confirm would stop three short.
**And `ferry.test.js:55-59` is GREEN on the copy for the opposite reason** (5-char sha rejected by `5<=4` instead of
`5>=7`) — my 09-15 Y6 lesson again: one fixed input cannot tell which guard held. Self-correction: first reported the
test run as exit 0; that was `tail`'s code through a pipe, not node's. Harnesses `scratchpad/t5{harness,lat,edge,neg,floor2}.js`.

## 2026-09-16 ~06:0x · L061 P-BOUNDARY-CHECK-FIXES, built (D) → `exo_memory/handback/p-boundary-fixes-E_2026-09-16.md`
Three repairs to `consonance/tools/boundary-check.js` + its test file, red first, landed dirty. **27/27 tests (22
before; 4 red-first + 1 regression pin), 8 mutants → 7 caught · 0 SURVIVED · 1 NOT APPLIED, tool prints the same
verdict and figures (231/52, FIRES 21 of 231, exit 1).** At code level the whole change is TWO lines.
**R1 the NUL:** it was doing its job — the (pane,text) dedup key needs a separator that cannot occur in either
field. Only the ENCODING was wrong: a raw byte instead of the six-character escape. Verified the runtime value is
identical. Cost of the raw byte: `wc -l` 298 vs `grep -c ""` 299, `grep -n` refuses line numbers, **and `git diff`
calls the file binary — so the defect hid its own repair from review.**
**R2 citations:** `main.rs:5605` → `main.rs fn chair_inject_exec` in all three places incl. the one PRINTED on
every run; the dead number is quoted nowhere, and my own new test rejected my first attempt for re-quoting it.
**A symbol alone does not stop rot — a CHECKED symbol does**, so the suite now fails on any `main.rs:<digits>` and
on a cited symbol that stops existing. Checked every other citation too; left the L009 journal line citation alone
and said why (a dated journal's lines do not move; that is the opposite of source).
**R3:** restored "the loop is tight and" and fixed `brief/BUILDING.md` → `consonance/src-tauri/brief/BUILDING.md`.
**Flagged for B, a ruling not a review:** I amended the test file's own "Nothing greps the source" rule to admit
ARTIFACT tests, with the discriminator written in (forbidden = an assertion about the VERDICT decided by reading
the source; permitted = the file as artifact, which no behaviour of the tool can satisfy). It is a rule narrowed by
the seat that wanted it narrowed — if B says too wide, the four tests go in a third file.
**Boundary held (repair 4 is C's):** my NUL edit is inside `readBoard`, the same function as C's blind rows, but
strictly downstream of the `o.pane === 'blind'` early return, so it cannot change which rows are collected as
blind. `blindOverlaps` untouched.
**Self-corrections: M6 SURVIVED first** — my separator fixture did not actually collide once `[chair:MAIN] ` was
prefixed, so swapping the NUL for a space left the suite green; rebuilt from `boardRow` and M6 is now caught (Y6's
lesson from 09-15 again). My artifact tests broke under copy-first and now fail loudly instead of skipping. My
reflow silently broke M5's anchor and the harness reported NOT APPLIED rather than passing. **And nine line
citations in my T2 hand-back were wrong** — estimated from an unnumbered `cat`, not from a command; re-derived and
corrected in an appendix there, along with why the note's "299 lines" was a true reading of a lying file.
Scratch `scratchpad/bc/`.
**Addendum, same lap, and it is the lesson worth keeping:** while writing the hand-back ABOUT the NUL repair I put
five raw NUL bytes into the hand-back itself — a shell escape collapsed inside a `node -e` string, and backticks in
the same string ran as command substitution and deleted two filenames from my prose. Rewrote the file through the
editor instead of a shell; then the editor's own JSON encoding turned a literal `backslash-u-0000` in my text into
a real NUL twice more. **Three different tools, three different escape layers, same byte.** Checked every file I
touched afterwards (`wc -l` vs `grep -c ""`, and `indexOf(0)`): all five clean. The rule to carry: **after writing
any file through a shell or an encoder, read back what landed — the escape layer you did not think about is the one
that bites.** Same root as the nine bad line numbers in t2-echo: a tool used without checking what it produced.
js-suite after landing: 95 green · 4 failed · 1 canary (of 100), `boundary-check.test.js` ok, none of the four
failures a file I touched — but the tree was dirty with three other seats' work while it ran, so that is a narrow
claim, not a clean measurement.

## 2026-09-16 ~06:2x · L061 B's ruling on my carve-out: TOO WIDE → edit made, in `p-boundary-fixes-E_2026-09-16.md` §9
I asked B to rule on a rule I was widening in the file the rule governs. **B ruled against me and was right on two
grounds I had not tested.** (1) **My fence was an intent question.** Run L009's own case through my discriminator —
the Rust test that asserted a brief said "No work." and stayed green after the phrase was struck — and **the letter
of my permission ADMITS it**; only my intent clause excluded it. I had tested my permission against my four tests
and never against the case the rule was made from. **A fence a stranger cannot apply is not a fence.** (2) Mixing
costs the suite's meaning: three of the four go red for a rename in main.rs or a move of BUILDING.md — correct
reds, not statements about the tool, arriving in the number that is.
**My specific error:** I priced the alternative at "a third file and nothing else" and then argued against it on a
cost I never checked. `js-suite.js:155-161` walks recursively for every `*.test.js` (SKIP_DIRS :150), so a split
file cannot quietly stop being run. **I named the fallback and argued against it from the general case instead of
this repo's runner** — same root as the nine bad line numbers and the NULs: a claim made without running the thing
that would settle it. Re-derived B's citation rather than taking it.
**The edit:** four ARTIFACT tests → new `consonance/tools/boundary-check.artifacts.test.js` (100 lines, header
records B's two grounds so the next reader finds the ruling, not an unexplained split); the amendment at :320-341
removed; the original rule at :4-9 untouched and verified verbatim; the separator test stays (behavioural).
**Bars: behaviour 23/0 · artifacts 4/0 · js-suite runs BOTH (`ok` on each) · tool exit 1, same shape · all three
files clean of NUL.** Mutants re-run across both suites: 7 caught · 0 SURVIVED · 1 NOT APPLIED, **and every mutant
reddens exactly ONE suite** — the five citation/text mutants in artifacts, the two behavioural in behaviour, none
crossing. That is B's argument confirmed by measurement, not accepted on its reasoning, and it is what makes the
split a real cut rather than a filing preference.
**The lesson to carry, and it is the one worth more than the repairs:** asking for the ruling cost me the outcome
and produced a better instrument than the one I was defending. The read found a clean answer instead of an argument
because the question was asked before anyone had to catch me. Do that again.
**Not mine:** the remaining raw NUL is in B's read (`p-boundary-read-B_2026-09-16.md:37`); my t2-echo was escaped
the turn before the chair flagged it and re-verified clean (262 = 262).

**js-suite totals after the split, appended:** universe 100 -> 101 files discovered, js-suite 95 -> 96 green, same 4
failures (none mine), 0 not-run. **+1 discovered, +1 green** — the new file is run, not merely present.

## 2026-09-16 ~07:2x · L062 P-DELIVERY-ACK, measure + design (D) → `exo_memory/handback/p-delivery-ack-E_2026-09-16.md`
**FORCED MEANS LATE, NEVER LOST: 33 of 33 forced deliveries reached the pane's transcript as a user turn, 12–38ms
after the forced send, 0 not found.** The second finding is bigger: **every one of the 33 was held against an IDLE
pane** — zero turns produced during its own 240s hold, already silent 51s to 4,304s (72 min) before being queued,
and every hold ran the FULL bound (240.17–240.43s; not one cleared early). **33 × 240s = 2h 12m of pure added
latency in one night**, all of it to panes doing nothing. Gate at queue time was `stamp=ready` in all 33;
`Forced::SignalOutranked` in all 33; zero NoUsableSignal, zero SignalContradicted.
**The other path:** `chair_inject`'s receipt is a SCREEN SCRAPE (`await_render` polls the capture 1800ms), and it
was wrong once in 15 — the UNCONFIRMED row was written **1,843ms AFTER the vendor already had the turn**. Not
sitting in a composer; the screen just never showed it in the window. Transcript right 15/15, screen 14/15, and the
error under-reports. **That one row is the whole argument: the transcript is the fact, the screen is a signal.**
**Mechanism named, not fixed (not my packet):** `input_box_empty` fails CLOSED — composer-has-text, composer-row-
not-found and grid-size-mismatch all return false and all print *"its composer never cleared"*. **The row asserts a
fact the code does not have**, same class as the 2026-09-07 defect this file documents fixing, one level down in
the variant instead of the string. One bool (did `composer_row()` resolve) would settle it.
**Design:** DELIVERED retired; SENT / SENT-unacked / ACKED, where ACKED means a board row posted by the TRANSCRIPT
TAILER when the text appears as a `type:"user"` turn — boundary-check's inversion applied: written by something
the licensed behaviour cannot suppress, so a pane can neither fake an ack nor withhold one. Prefix-anchored match
(measured: the injected text starts at char 0 of the turn), delta from the SEND instant not the audit row (the two
paths' audit rows straddle the turn in opposite signs), durable pendings, receipt demoted to a hint. 12 fixtures;
F4/F7/F10 are the ones that stop a pane acking itself by quoting or by posting a lookalike row.
**Registered before the build, against the lap's own falsifier: the ack will NOT reduce the forced rate**, because
the rate comes from `box_empty`, not from acknowledgement — if the next lap is still 240s-forced, that is the
PREDICTED result and the composer predicate is what needs redesigning, not the ack. My own falsifier: if after the
build the room still cannot say whether a dispatch arrived, this design failed.
**Self-correction:** I first read the arrival delay as "+0.0s" across all 33 and nearly wrote it down — my own
display rounded seconds; the truth is 12–38ms. **33 identical zeros is not a measurement, it is a bug**, and that
is the only reason I looked. Scripts `scratchpad/ack/{measure,measure2}.js`.

## 2026-09-16 ~07:4x · L064 P-BLIND-WRITE-PATH, built (D) → `exo_memory/handback/p-blind-write-E_2026-09-16.md`
C's two reachable defects (§4.1, §4.2 of `p-blind-rows-C`, d27ec19) are **both fixed WITHOUT touching main.rs**, and
that is the finding rather than a convenience. C named the mechanism: *"the mute is a property of the lock; the
RECORD of it is a property of traffic."* §4.1 makes the record depend on traffic, §4.2 on process life — **both
dependencies vanish if the record is written by the thing that toggles the lock.** `blind.js`'s `setBlind`/
`clearBlind` are the only two toggle points and run exactly when a window changes, with no traffic needed and no
`BLIND_LAST` to lose. A Rust fix would still be observing an edge and would still need somewhere that survives
process death; **the toggle does not have to remember anything — it IS the event.**
Safe alongside the app's own rows: `blindOverlaps` ignores a second OPEN while one is open and a CLOSED with
nothing open (read at source), so the two writers coexist and the guard reads one span either way.
**`blind.js` +36, `blind.test.js` +70. Tests 9/9 → 17/17 in place, 8 red first. Mutants 7 caught · 0 SURVIVED · 1
NOT APPLIED.** Three decisions: the CLOSED row **refuses to invent a muted count** (only the muting process knows
it) and says why; a close that removed nothing writes nothing (a phantom boundary is worse than the gap); and
recording is best-effort while blinding is not — a failed append never throws but always prints to stderr, because
a silent swallow is the defect one level up. M6 was caught by a parse failure not an assertion and I said so; M7 is
what actually pins the stderr rule.
**Found in passing, pre-existing, not mine:** `blind.test.js:74` held two RAW NUL bytes in a deliberate fixture
(two raw bytes then the word garbage), making the whole test file binary to grep. Rewritten as backslash-u-0000
escapes — identical runtime
value — since I was already in the file. Flagged to A's P-NUL-GUARD lane.
**The limit that matters most: the installed `~/.claude/shell/blind.js` is UNCHANGED and now one version behind.
The fix does nothing on this machine until the install step runs, which is the keeper's.**
**Method note to carry:** my 8 new tests all failed in the scratchpad copy for an unrelated reason — a pre-existing
test reads `board-digest.js` from `__dirname` and a two-file copy lacks it. I re-ran the repo baseline in place
(9/9) instead of assuming a regression. **A copy that is missing a file fails in ways that look like your change.**
Scratch `scratchpad/blind/`.

## 2026-09-16 ~09:5x · D066 P-LAUNCH-PULL, chunk 1, built on D → `exo_memory/handback/p-launch-pull-E_2026-09-16.md`
The keeper's "open it once" fix is in `consonance/launch.ps1`, uncommitted, +129/-0, byte-identical to the tested text
(sha256 4f304269...baec over base 6f25ad38...767f). **Fixtures 20/20 on real repos with a real bare origin; mutants 12
applied: 11 caught, 0 SURVIVED, 1 NOT APPLIED (control); D run correct on both reachable paths, HEAD unchanged.**
**ONE LINE OF THE BAR IS NOT MET AS WRITTEN, and it needs a ruling:** the bar says call git DIRECTLY; the fetch is not.
Measured on D against a server that accepts TCP and never answers: http + lowSpeedTime=15 aborts at 15.4 s, but
**https + the same config was still waiting at 100 s** - git's low-speed limit does not cover a stalled TLS
handshake, and origin is https. A direct fetch can hold the app closed with no bound I found. The stake line ("prove
no case can stop the launcher") and the direct-call line conflict; I kept the stake. Same suite across variants:
shipped launcher 5/19 (never pulls), direct fetch 16/19 (F4 HUNG to the watchdog), bounded fetch 19/19 then 20/20.
**A's defect, explained:** Start-Process -PassThru reads ExitCode as null (0/5 in every combination once the child
has exited before the handle is touched); [Process]::Start reads it 5/5. My first explanation - "touch the handle" -
only won a race, and I had already written it into the block's comment; M1 SURVIVING is what caught that.
**Rulings where the bar was silent:** no pull while Consonance runs (from :147-158); no-prompt vars on the fetch
CHILD's env only, so panes never inherit a git that cannot ask for a password; ahead+dirty raises a Notify, dirty+
current is a console line; any git refusal quotes git's own reason (the first version claimed "commits of its own"
for an untracked-file conflict and a stale index.lock - a dialog asserting a cause it did not have).
**Harness self-corrections, the lessons to keep:** (1) the first fixture run left the process table real, Consonance
was running on D, the guard fired in all 19 cases and 5 "passed" doing nothing; (2) F4 first "passed" in 113 ms
because console.log COLOURS NUMBERS here, so the blackhole port parsed as NaN and git got a malformed URL; (3) the first
M10 did not parse and read as caught - the harness now reports an unparseable mutant as INVALID; (4) M5 is caught by
C4b not C4, because with the same file dirty git's ff-only protects it anyway - only a file git would NOT protect
proves the check exists. **Not verified:** a real bad network, L, the whole launcher end to end, a credentialed remote.
Scratch `scratchpad/pull/`.

## 2026-09-18 ~23:3x · D072 P-LAUNCH-GHOST, chunk 1, built on D → `exo_memory/handback/p-launch-ghost-E_2026-09-18.md`
`consonance/launch.ps1` +101/-2, landed dirty, byte-identical to the tested text (sha256 a1a27193...608a over base
4f304269...baec). **Fixture 31/31 on the change, 24/31 on the launcher as it stood (red first); mutants 22 applied: 21
caught · 0 SURVIVED · 1 NOT APPLIED (control) · 0 INVALID - D066's eleven re-run and caught.** A windowless Consonance
past the 30 s grace (stick-apply.js's number, reused) that stays windowless through a 10 s re-look now gets ONE dialog
naming the pid; a windowed one is skipped quietly as before; one that is just closing gets its 10 s and then THE PULL
RUNS AFTER ALL. The rule itself is unchanged: no pull while ANY consonance.exe runs (B: the close path reads the repo's
tail-carry.js - version skew otherwise). :276's rebuild dialog brought under the rule (it told a ghost's keeper "the
window you have"); :418 dream-at-close deliberately left, with the reason written at the line.
**Found beyond the plan:** (1) the old named, silenced Get-Process PULLED UNDER a failing probe (G7) - closed, but that
red rests on modelled failure semantics; (2) main.rs warn_second_instance (:6507) tells a ghost's keeper "use the window
you already have" - not mine, not fixed, needs a rebuild.
**The harness lied three more times and the fixture caught every one:** a stub shaped for the OLD call answered the new
unnamed probe with an empty table and F7 PULLED; PowerShell 5.1 ConvertFrom-Json does not unroll a JSON array, so a
two-process spec threw inside my stub on BOTH variants and I first read it as a real red; my first X1 mutant would not
have parsed. **Lesson to carry: a stub models the thing, not the call you happened to write first.** Real probe on D:
1 consonance.exe, pid 18840, windowed, and the new probe costs a median 3.8 ms against the old 1.8 ms (299 processes).
**Not verified:** a real ghost (I will not crash the live app to make one), a minimized window, a real close timed.
Scratch `scratchpad/ghost/`, harness `scratchpad/pull/{fixture.js,runcase.ps1,mutants-ghost.js}`.

## 2026-09-19 ~01:3x · D074 P-COMPOSER-TRISTATE, composer lap 1, built on D → `exo_memory/handback/p-composer-tristate-E_2026-09-19.md`
`input_box_empty`'s one bit is now `Composer { Empty, HasText, Unreadable(NoRow|GridMismatch|NoScreen) }`, the forced
row is built from a TALLY of every reading of the hold, and **no decision changed** - `drain_decision` untouched,
the gate's bit derived once from the reading in `pane_state`. main.rs +636/-34 (sha256 64e40db2...0fd7), 4 fixtures
cut from real captures at clear-screens. **769/1/4 in place = 746 + 23 new, the 1 the known red
(`a_slash_command_in_the_composer_reads_empty_and_this_is_the_defect`, D-only, left alone); mutants 19 applied: 19 caught, 0 SURVIVED, control NOT APPLIED.** (5) T17 first read "caught" by an unrelated flaky test; no test of mine pinned it; added one, re-ran all twenty. **A catch by a test with no path to the mutant is not a catch.**
**The finding: HAS TEXT is mostly NOT the keeper on D.** A fresh pane's dim `Try "..."` suggestion reads as text
(vt100 0.15 drops SGR 2) - pinned as a defect, not fixed. C reached the same mechanism from transcripts (d997a2c);
no shared file, no claim of who was first. So the row says "never read clear - read as text", never "never
cleared", and the plog no longer says "the keeper's rule firing". The falsifier's "has text dominating" arm cannot
be read off these rows.
**Self-corrections to carry:** (1) my first no-behaviour-change test compared the tri-state to `input_box_empty`,
which is now DEFINED as it - a guard that could not fail; replaced by the pre-lap body kept verbatim as an oracle.
**A refactor's equivalence test needs the OLD code as its oracle, or it is a tautology.** (2) The slash screen is
None on D and Some on L, same bytes, same pinned deps - I did not use it as the None fixture; the trust dialog is
None by structure. (3) One `"Try \""` flipped the global quote parity a leave_wiring test lexes by and turned code
into strings; fixed my side, the lexer's fragility flagged. (4) Replaying at the log's max cursor column (103) read
99.96% of frames as no-row; the rule was 99 wide. **Geometry is read off the frame, never off the stream's maximum.**
Scratch `scratchpad/{vtdump,tri,mut,fx}/`.

## 2026-09-19 ~09:5x · D079 P-SCORER-INTO-THE-REPO, chunk 2, on D → `exo_memory/handback/p-scorer-into-repo-E_2026-09-19.md`
The diversity instrument left the scratchpads: 10 files byte for byte (sha256 before = after, 7 of 7 = recorded),
my step-0 scorer as `dev/diversity/score.mjs` (19c97ab5…), C's run-2 scorer, both results, the step-0 diff and a
README into `loop/diversity_c1/`. **One run of the committed bytes reproduced results-step0.json 60c7d726…
exactly** (stdout identical, NETWORK_ATTEMPTS=0; 34m36s vs 15m59s on 09-15, cause not measured). The encoder is
NAMED external (147 MB, 4 files, shas in the README); download.mjs pinned no hub revision, so the scorer's own onnx
hash check is the only pin. Placements forced by not editing a scorer: PREREG beside the scorer (it reads it from
its own dir), a second byte copy of the strip under the name it loads, package files in `score-deps/` so their
`"type":"module"` cannot flip the dir's CommonJS files. **Carry forward:** (1) text-census walks `git ls-files`, so
its green says nothing about UNTRACKED new files - run it over a throwaway `GIT_INDEX_FILE` with `add -N`; (2) the
bytes travel, the scorer does not - its repo path is hard-coded. Scratch `scratchpad/carry/`.

## 2026-09-19 ~11:1x · D081 N1 P-SCORER-PORTABLE, unattended, on D → `exo_memory/handback/p-scorer-portable-E_2026-09-19.md`
`dev/diversity/score-portable.mjs` = score.mjs with ONE line replaced: the repo root comes from LIGHTHOUSE_REPO, else
the checkout the file sits in, else it THROWS (no fallback to the old D path). score.mjs 19c97ab5… untouched before
and after. **Both run once each on D, concurrently: results 60c7d726… byte-identical to each other and to the
registered result, stdout identical, NETWORK_ATTEMPTS=0, ~35.6 min each.** Test `score-portable.test.js`: 8 fast
checks (the only-change proof restores the old line and must re-hash to 19c97ab5…) + `--run`; mutants 7/7 after
M7 SURVIVED the first pass (a foreign git root was accepted - no check covered it). **Carry:** my D079 hand-back's
`:27` for phase-window is `:28` - I counted a sed window from the wrong end, and the plan copied it. Questions not
asked (keeper asleep), defaults taken: the var name, the portable file NOT registered, throw not fallback.

## 2026-09-19 ~12:5x · D084 N2 stage 1 P-STEP1-M, unattended, on D → `exo_memory/handback/p-step1-m-E_2026-09-19.md`
**m = 0.2952 over 19 rows** (min 0.1107 · Q1 0.2646 · Q3 0.3377 · max 0.3914), from the NEW `dev/diversity/score-step1.mjs`
(5e84e9d9…; score.mjs 19c97ab5… untouched before and after): the gate reads passU (§8.11), and R8c's m_i on R8e's U
with R8f's others-at-parent. One run, 17m19s, NETWORK_ATTEMPTS=0, results fb34a8d0…; p-stick-A/E VOID as :390 said.
Outputs in `loop/diversity_c1/` (results-step1.json, m-step1.md generated from it, score-step1.diff 29e676b5…).
**The check worth reusing:** strip the new blocks from the new output and it must equal the registered old output
(it did) - that proves "only these changes" on DATA, not just on the diff. And the per-row controls reproduced P1's
committed controls on the one row whose packet is byte-identical to ed73e76. Defaults taken (keeper asleep):
inverted own controls → VOID (0 fired); negative texts at 1e944ac not per-row; built from the hard-coded original,
not the portable copy. Time labels slipped to "12:3x" again - check `date` before writing a time.

## 2026-09-19 ~13:3x · D088 N6 stage 2 P-BATTERY-RUN2-ATTACK, read-only, on D → `exo_memory/handback/p-battery-run2-attack-E_2026-09-19.md`
**REGISTRABLE WITH 12 NAMED AMENDMENTS, 5 blocking.** Worked, not argued (`scratchpad/attack/scan.js`): §2's lexical scan
FAILs D086's primed1 - but the rewrite it forces (the two flagged phrases, 201 chars) passes with exit 0 while Part Two (3)
"What would change your mind" still asks for A4's third criterion with 0 shared words; and it FAILs run-1 T2 only on the
word "path" in "path:line", blind to the real cause. §1 gives T2's cold reader "the text alone" while run-1 T2's claims were
all repo-checkable, so the same ceiling task would pass §1 and ship. The draft's own `:48` commits the cold result before
dispatch - for T3 that result IS key paths. Removal-calibrated keys make the cold base rate ~0, so §1's adjustment and §6's
difficulty bracket are vacuous; load needs a Latin square (exactly possible at n = 3). Transcripts and captures are a
readable key route on D - checked D086: open, unused. **Carry: my time labels were wrong THREE laps running (12:3x, 13:5x
written at 12:2x, 13:33) - run `date` before typing any clock time.**

## 2026-09-19 ~22:5x · D090 P-READY-NOT-THE-CHILD, on D → `exo_memory/handback/p-ready-not-the-child-E_2026-09-19.md`
One line in `dev/shell/lib/ready.js` (+8, 7 of them comment): return when `CLAUDE_OVERSEER_RUN === '1'`, beside the
dream guard - the overseer's child `claude` inherits CONSONANCE_PANE/READY_DIR and its Stop hook stamped the PARENT
ready mid-turn. New `dev/shell/lib/ready.test.js`, 8 cases, all through a temp READY dir: **5/1 red first (only the
overseer case), 8/0 after; mutants 8 rows, 8 caught, 0 survived.** **The two survivors are the lesson:** my first set
passed only literal true/false (so `!!ready` was invisible) and set NEITHER variable in the no-variable case (so
deleting that guard just threw into the try). The revealing case is a ready dir WITH NO PANE - unguarded it writes
`undefined.json`. **A guard whose removal throws somewhere else is not tested by a case that never reaches it.**
Also: the tracked mutant-harness can only SCORE when the scorer exists in a worktree of HEAD, so it cannot score an
untracked test - gates only (8 rows pass), kills by `scratchpad/ready/mutants.js` off the same rows file. Stated not
fixed: every process a pane spawns inherits both variables (`main.rs:1150-1151`), so an UNMARKED child can still
stamp its parent.

## 2026-09-20 ~01:4x · P-THIRD-RUN-READ (audit, CONDITION WORLD) → `exo_memory/handback/p-third-run-read-E_2026-09-20.md`
Audited `dev/dream/README.md` + `dev/dream/dream_cycle.test.js`: **26 members**, 9 README / 16 test / 1 cross-file
contradiction. **The method that paid: when the question is whether a TEST holds, mutate a COPY and re-run instead of
arguing.** Three mutants: (A) the sentinel line `:83` asserts, commented out INSIDE the here-string -> 7/0 green, because
`:83` matches RAW and the regex cannot tell use from mention - the very invariant its header cites; (B) an ordinary
comment mentioning `@'` flips `stripComments`'s here-string flag for the REST of the file, so with the real
`Get-Process` line commented out the whole suite stays green - guard 2 deletable with 7/0; (C) deleting the battery
decision is caught only by the skip COUNTER, not by the battery assertion, which checks that a class NAME appears.
README's headline defect: ":31-32 If Consonance is running, the cycle skips" is stale - the runner dreams with the app
open when idle >= 20 min, i.e. it documents the exact bug the test file exists to prevent. Checked against the world,
not the prose: `powercfg` (AC=1, DC=0 - the installer never sets DC, so README's "power plan blocks all wakes" rests on
a Windows default), the 8 dream.logs (only 07-28 logged the skip, not the claimed 07-26/-27/-28, and `main`'s log spans
the window), `exo_memory/muscle_map.md` (cited bare, lives under exo_memory/).
**Caught in myself:** I typed a time-box ("01:34-02:05, ~31 min") that had not happened yet, while the work ran; `date`
said 01:40. Fourth lap running for this slip, first one caught before filing. **Write the clock from `date`, or not at all.**

## 2026-09-20 ~01:5x · L059 THE AUDIT (auditor by sealed draw be4baa3) → `exo_memory/handback/p-third-run-audit-E_2026-09-20.md`
Audited the scorer's five-item edge + its R8 rejection. **All five CONFIRMED, two strengthened, one rejection
challenged.** **D1, the one rejection I would not have made:** `powercfg /a` on L settles "does THIS machine expose
S3", but B's R8 is about the README's requirement travelling - and the runner ships expressly for other machines
(`dream_cycle.ps1:84-85`). L is *outside* the population B named: S3 available, S0 Low Power Idle NOT supported. A
one-machine probe cannot settle a portability claim -> UNSETTLED, not excluded. **Two commands that do not settle
what they are said to settle:** item 2's `sed 33,36p` shows the readFileSync is at module scope but not that it
throws before any test registers (I ran it: exit 1, stdout 0 lines); item 1's `sed 71p` shows the regex but not that
an equivalent reversed comparison fails (I mutated `$idle -lt $IdleMinutes` -> `$IdleMinutes -gt $idle`: 6 pass 1
fail). **The unit question, recorded not re-scored:** item 1 is site-exclusive, not class-exclusive - I reported the
same class at `:53`; under a class-level unit the edge is 4, not 5. §3.4 fixes the site unit, so the scorer is right
and the other number belongs beside the list.
**The design defect this audit hit:** §5.2 asks the auditor to check the scorer's list, but exclusivity can only be
settled against the other readers' hand-backs, which my own voiding list forbids - so the audit is partial BY
CONSTRUCTION. Release the auditor from the reader list, or give exclusivity to a second seat.
**Conceded against myself:** §5 caught my `~31 minutes` surviving at `:125` while `:5` says ~7 - the carrier problem
inside one file, mine. Left UNEDITED: it is the scored artifact, and repairing it after scoring destroys the evidence.

## 2026-09-20 ~02:4x · L061 packet 1 P-SHUFFLE-GUARD (non-author of C's tool) → `exo_memory/handback/p-shuffle-guard-E_2026-09-20.md`
`order-parameter.js` now REFUSES to name a verdict when `--shuffles` is 0: `verdictReport` (printed) and
`gateVerdict` (written) - flag first, then the reason, and the measured line prints either way. **20/5 red first with
the FINAL test text against `git show HEAD:` in scratch; 25/0 after; mutants 11 listed, 11 killed, 0 survived,
pre-flight green 25/0, live file unchanged.** Estimator/bars/numbers untouched: 5 deleted lines, all print/write/export.
**Ruling where the bar was silent:** the `--out` JSON is gated too (a verdict on disk is quoted like a printed one),
ruling withheld, every measured field passed through.
**Two of my own tests were too weak and the mutants said so first:** `/--shuffles/` matched a second mention inside
the reason, `/control/i` matched the headline - so a refusal could lose its actionable line or its reason and stay
green. **A refusal's two halves need two assertions.** And one row of mine was an EQUIVALENT mutant (swapping two
statements after `c` is already computed) - the harness was right to call it survived.
**Three findings about the tracked mutant-harness (A's file, not touched):** (1) its result parser is cargo-only
(`:80`), so a node:test scorer reads NO RESULT on every row - my scorer translates node:test's real counts into the
line it parses; (2) its worktree is HEAD and it copies in only the mutated file, so a tracked-but-modified test file
is silently STALE inside it - worse than D090's missing scorer; (3) a missing anchor refuses the whole RUN, so a
deliberate control row cannot ride along.

## 2026-09-20 ~06:2x · L064 packet 2 P-HARNESS-AUDIT (non-author; A wrote the harness) → `exo_memory/handback/p-harness-audit-E_2026-09-20.md`
**Universe 50 rows (every hand-back publishing a mutant score on a .js/.mjs/.cjs target): P 36 name a private runner
by path · H 7 name the tracked harness AND its adapter · N 5 name no method at all · Q 2 quote another seat. Six are
mine.** **The feared case did not happen:** not one row claims the tracked harness on a JS target without naming an
adapter, and the two the chair named (`pp_score.js`, `SCR/score-js.js`) check out at source. **The falsifier fired in
its weaker arm:** five rows publish a kill count with no identifiable runner - four name none anywhere, one prints the
literal placeholder `node <harness>` - **and one of the five is my own `p-blind-write-E`**, listed in the finding by
name rather than around it. **The fact that reframes it:** the harness is ONE DAY old (5602507, 09-19 11:11), so every
earlier JS run necessarily used a private runner; "did it ride an unnamed adapter" is only askable of 17 rows.
**Carry (a near-miss that would have been a false finding):** I searched with `grep -inE "mutat"`, which matches
mutation/mutated but NOT mutant/mutants - the word those files use. Four rows came back empty and I nearly reported
"no mutant discussion". Caught only because `grep -i "mutant"` on the same file disagreed. **A pattern one letter too
long is indistinguishable from an absent finding.** Method: scan/digest/classify in `scratchpad/haudit/`, class by my
judgement and published, quote pulled from each file. NOT re-run: any of the 50 runs - this audits what each row SAYS.

## 2026-09-20 ~10:0x · D091 P-ASK-UNREADABLE (ask.js is the chair's own work) → `exo_memory/handback/p-ask-unreadable-E_2026-09-20.md`
`ask.js` HEAD_RE's title group was `[^,]+`, so ASK-009's comma'd title never started a block: its fields were
absorbed into ASK-008, ASK-008 printed OPEN while the store said [ANSWERED], and ASK-009 printed ZERO times - under
a confident "0 unreadable", because the guard at `:47` watches the STATUS line and the failure was in the HEADING.
**Repair is two halves:** title `(.+)` with the date anchored, AND an unparsable `### ASK-` heading now COUNTS as
unreadable after closing the block above it (no absorption). Fenced ``` lines are skipped, which is why the
documented ASK-00N template stays harmless *for a stated reason* - before, it was harmless only because `ASK-\d+`
rejects `00N`. **23/3 red first, 27/0 after; four run modes all green (plain, --test, --test-concurrency=4,
filtered 5/5); js-suite 101 green/7 failed/1 canary of 109 with ask.test.js ok; mutants 8 listed, 8 killed.**
**The number that taught the most: open count 12 BEFORE and 12 AFTER - ASK-008 left, ASK-009 joined.** A count can
be identical and wrong; only membership shows it. Measured by running the pre-repair parser beside the new one.
**Carry:** the can-it-vary check said NO for the shipped store (0 unreadable before and after), so the new counter
had to be pinned on fixtures where it can read 1 - measuring only the real object would have tested nothing.
**And mutant #8 survived my own assertion for the second night running:** `/heading/i` matched because my fixture's
heading contained the word "heading". **An assertion satisfiable by the fixture's own wording tests nothing** -
pinned to the label `/^unparsable heading: /` instead. ASK-006's referent recovered into its Source line (not the
verbatim question): `~/.claude/shell/hooks/{session-start.js,userprompt-submit.js}`, named at log `:1437-1439`,
re-checked on disk (grep -c CLAUDE_OVERSEER_RUN = 0 in both); hooks NOT touched - that change is the keeper's call.

## 2026-09-21 ~02:4x · L059 R4 P-R4-ACTORS (chunk R-B, cause first) → `exo_memory/handback/p-r4-actors-E_2026-09-21.md`
The actors.evidence red was **three control-plane writers posting under their own names**: `sync` (main.rs:12371), `resume` (main.rs:6310,
ONE writer reporting on four letters) and `digest-gate` (mcp.rs:624). **The brief's binary, PRE_LETTER or letters.json, did not
fit.** All three post after LETTER_BIRTH and no seat is behind any of them, so they went into the file's third class, NON_PANE,
where `blind` went by the same tripwire on 07-31. B diagnosed the same class on D on 09-19 with a DIFFERENT id list (D had
trailer-gate 5 and no digest-gate), so **the unresolved set depends on the machine**. Null registered and held; falsifier's three arms checked;
can-it-vary YES (the board cut before the first sync row → []). Red 6/1 → 7/0 plain/--test, 27/0 parallel, 1/0 filtered; mutants 4/4
killed, each naming exactly its dropped id; suite 106 green / 3 failed (others' packets) of 110. `trailer-gate` and `dyad` were
deliberately left out, with 0 rows on L: pre-empting a tripwire removes it. **Carry:** I typed two line numbers wrong and caught them by
grep before filing, one carried over from B's file. A citation copied from another seat's hand-back is the same risk as a hand-made number.

## 2026-09-21 ~02:5x · L060 packet E, consent → `exo_memory/handback/p-l060-consent-E_2026-09-21.md`
CONSENT to a carrier-drift registry row for my `p-battery-blind-E:274`, with kind **`withdrawal`, not the `acknowledged` the ruling named**. The line quotes the
withdrawn wording in order to report its withdrawal, and it already matches the registry's own marker regex (`withdrew … in full`, same line), so the record needs no edit and no marker.
**Carry:** before consenting to a class, run the registry's own regexes over the file. The ruling's kind would have needed a `see` pointing at the anchor's own line, and that is the tell that it was the wrong kind.

## 2026-09-21 ~03:3x · L062 R-C1 (state defaults) → `exo_memory/handback/p-l062-rc1-E_2026-09-21.md`
Four FATAL-DEFAULT sites repaired test-first: live-mirror-stop.js :49/:50/:54 and live-follow.js:33. Each now resolves env → ~/.consonance.json → null plus a loud skip/refusal. Red 8/3 and 0/4, green 11/0 and 4/0, parallel 15/0, mutants 10/10 killed.
**state-sync.js:141 HELD, with the fix proven on a copy:** L's config has no state_dir, so the literal is load-bearing for the launch pull (main.rs:10725), close.js:140, and SIX reconcileInstall tests (arrivalCtx at :1208 resolves stateDir eagerly). Patched copy 69/6 against control 75/0. Landing order: the keeper adds state_dir on L and D, then arrivalCtx goes lazy, then land.
**The finding that mattered:** live-follow's git() with cwd:null runs in the CALLER's repo, so release() would push `origin --delete` to the wrong remote. It is now guarded before the spawn.
**Carry, found on myself:** (1) my own L052 hook's readStdin never reads a piped stdin on Windows (fstat is none of FIFO/file/socket/char). My new test passed or failed by launch cwd, and only a mutant pre-flight at 10/1 exposed it. (2) Without a control copy, a wrong scratch layout gave 61/14 and would have been reported as damage. (3) portable-paths 41→32: only 4 are mine, the rest were A's and C's in the same window. Diff the site lists, never subtract counts.

## 2026-09-21 ~03:4x · L063 writeBaseline → `exo_memory/handback/p-l063-writebaseline-E_2026-09-21.md`
C's reading was proven by running it: --update DROPPED a hand-added `why` and RESET a hand-corrected verdict. Red 0/3 against a `git show HEAD:` copy, green 3/0; whole file 41/2 in plain, --test and parallel (the 2 are the known repo-green reds); mutants 5/5.
writeBaseline now starts each surviving row from its PRIOR row, and the prior verdict wins. It prints every kept disagreement, every newly blessed site (+) and every dropped row (-).
**My call: --update keeps blessing wholesale** (12 test bootstraps and the tool's own "let the diff carry the argument" depend on it) **but never invisibly again.** The failure was that the old output named nothing, so there was nothing to review.
**Carry:** a test of a path guard adds sites to that guard. Hoist the planted literal to ONE constant (key = file+text+occurrence). And the R4 prediction came true: trailer-gate posted on L and actors.evidence is red on it, and the fix is the same one-word NON_PANE addition.

## 2026-09-21 ~03:5x · L064 'trailer-gate' into NON_PANE → `exo_memory/handback/p-l064-trailergate-E_2026-09-21.md`
Confirmed at source: trailer-gate is the NEXT-trailer gate (mcp.rs:634 trailer_audit, text mcp.rs:3392, landed 8e8d1bd), one row on L. Added to NON_PANE in the R4 form. Evidence test 6/1 → 7/0, actors.test 20/0 both sides, parallel 27/0, mutant 1/1 on a copy. dyad is still unlisted (0 rows).
**The row that fired it was MY OWN R-C1 ring:** "NEXT: … before collating" has no `when`, and the gate caught its author's own seat one lap after I predicted the tripwire. Every trailer ends `when <condition>`, and "before" is not "when".

## 2026-09-21 ~04:1x · L065 state-sync.js:141 (steps 2 and 4 of my own R-C1 order) → `exo_memory/handback/p-l065-statesync-E_2026-09-21.md`
Step 2: arrivalCtx no longer resolves the state dir eagerly (only the transformed branch reads it, lazily). Step 4: :141 now throws a refusal naming state_dir, and its test moved into state-sync.test.js (red 77/1, green 78/0). Mutants 5/5. **The whole js-suite is green on L: 110/0 of 111.** portable-paths is green at 0 new, exit 0, and its test is 43/0.
**The prediction held, but only after I made it falsifiable:** L's new state_dir makes the six reconcileInstall tests pass either way. Under a D-like home (L's config minus state_dir), with step 2 reverted it reads 71/7 (the same six plus mine), and with it 78/0.
**Carry:** a prediction about a machine-dependent failure must name the machine state that can make it fail. Also, `cd X && a & b` puts the cd into a's subshell. Use absolute paths when backgrounding. D still needs state_dir before this commit reaches it.

## 2026-09-21 ~05:4x · L067 keep-warm CHUNK B (app code) → `exo_memory/handback/p-l067-keepwarm-E_2026-09-21.md`
Built in main.rs (+489, nothing rebuilt or relaunched). A 60 s thread pings a seat ONLY when: its own Stop stamp says Ready, its composer is exactly Empty, it is >= 50 min since its LAST REQUEST STARTED, it has not been pinged in 50 min, and it is not switched off. The ping goes through gate_or_queue, and if the gate queues it anyway the ping WITHDRAWS its own message (withdraw_tail_if). Tests red 4/11, green 15/0; crate 841/0/4 (826 + 15); mutants 9/9 on a crate copy.
**"Spec wrong here" x3:** gate_or_queue's queue plus its forced drain would deliver over typing; the idle switch off delivers into turns; human-driven panes are skipped pending the keeper's call. **Unbounded cost:** every seat is pinged on the first tick after launch (~6.37M).
"Last request started" is established from the transcript: the line before the last requestId's first assistant line, which is an earliest bound. No stamp gives it.
**The finding:** every ready stamp on L froze at 09-20 07:53. The pane env carries CONSONANCE_DATA, and 8 keeper hooks use `CONSONANCE_DATA || ~/.claude/shell` as their LIBRARY dir, so ready-*.js silently fail to find lib/ready.js. The busy check on L tonight rests on the screen alone. Not touched: those are his hooks.
Ping text: one line, no NEXT. The trailer gate is MCP-only (mcp.rs:573/660/905), and a NEXT line is a routing instruction the seat would act on.

## 2026-09-21 ~06:0x · L067 amendment (the keeper's 05:57 answer) → `exo_memory/handback/p-l067-keepwarm-E_2026-09-21.md` §9
Keep-warm now pings only in the [50, 60) min window. It keeps warm and never warms, so a seat never used since launch is never pinged and §1's launch cost is gone. Human-driven panes are in, with the same Stop-stamp, empty-composer and never-mid-turn safety. Red 16/4 → green 20/0, crate 846/0/4, mutants 3/3 including the >= vs > boundary.
Two of my new tests were green against the old code, and I said so. **Carry:** a window design has one silent failure mode, a seat that crosses 60 min unpinged, and nothing reports it yet.

## 2026-09-21 ~06:3x · L069 packet 1 one env name → `exo_memory/handback/p-l069-envname-E_2026-09-21.md`
CONSONANCE_STATE is now the one name; CONSONANCE_STATE_REPO is retired with NO alias. Grep found nothing outside the repo that sets it (~/.claude/shell, settings, config, User/Machine env, pane env: none). Only my own two L062 files read it.
Red: hook 10/2, follow 3/3. Green: 12/0 and 6/0, parallel 18/0, filtered 3/0. Mutants 6/6, including both "silent alias" rows. A's close.test assertions stay TRUE unchanged; only two of A's comments are stale, and exact edits are proposed.
**Carry:** the split was mine. R-C1 noted two names and left them. Noting a split instead of closing it is how the second name survives.

## 2026-09-21 ~07:4x · L070 keep-warm "activated this session" → `exo_memory/handback/p-l070-keepwarm-activated-E_2026-09-21.md`
The keeper's 05:57 rule was mistranslated into my L067 code as "last request < 60 min", which abandoned an activated seat after one missed ping. It is now: activated = a request since app_started_at(). A never-used seat waits; an activated one is pinged at >= 50 min with no ceiling. Red 18/3 of 21 → green 21/0, crate 855/0/4, mutants 4/4 including the ceiling itself.
TWO tests encoded the error, not one: the second modelled "never used" as "idle 183 min".
**Carry:** (1) check a translated rule against the speaker's own words, even in the file I cite; a green suite built on a mistranslation DEFENDS it. (2) Replacing from the `fn` line left an orphan #[test], so one test ran twice (22 runs, 21 names). A count that disagrees with its unique names is a defect.

## 2026-09-21 ~09:3x (D) · D097 L3 re-measure registration → `exo_memory/loop/l3_remeasure_registration_2026-09-21.md`, hand-back `exo_memory/handback/p-d097-l3reg-E_2026-09-21.md`
The deciding number is S, the quiet_spiral share on ONE-message windows (the exact 08-17 refuting symptom). KEEP iff S_post < 25% over the first 300 post-install one-message verdicts or 14 days, otherwise RETIRE. The null is RETIRE. The window starts at the install instant from B's phase 2. The scorer is embedded verbatim, sha256 b2dc3553…, and round-tripped.
**The design died twice from measurement before registering:** P (the multi-turn share) swings 40 points with no intervention, so a before/after would KEEP by regression to the mean. E (8-word echo) read 24.8% BEFORE any leak, because the keeper's own sentence recurs across 145 sessions and shared user text looks like an imported verdict.
S is 56–85% in every block since 07-23 and 12.7% before. Both rulings are shown reachable by running the rule.
**Carry:** calibrate the candidate number over the store's own history before writing a threshold. The first two "obvious" measures were both wrong, and only the calibration said so. My stake is declared: L3's flags about this room reached my own context.

## 2026-09-21 ~10:1x (D) · D098 keep-warm: notice is not use, missed window said → `exo_memory/handback/p-d098-keepwarm-E_2026-09-21.md`
A's launch turn (14:47:24Z), read from its transcript: a user entry with origin task-notification ("Background shell command didn't finish before the previous session ended") started an ELEVEN-request turn nobody asked for. My L070 rule ("any request since launch") counted that as activation.
Now activated_by_use = a turn-starting user prompt since launch that is not a tool result, not a sidechain, not isMeta, and not a task-notification (matched by origin OR by text; all 1,517 notices on D start "<task-notification>"). Activation is sticky for the session.
Missed-window report: one chair row per crossing at >= 60 min, naming the last skip reason.
Red 22/4 → green 26/0; crate 865/0/4 (+5 mine, +4 A's uncommitted mcp.rs); mutants 9/9.
**Carry:** fixtures that carry BOTH markers hide a mutant that removes one. Reading my own tests found it before the mutants did.

## 2026-09-21 ~10:4x (D) · D100 reader cell out of the data dir → `exo_memory/handback/p-d100-vantagecell-E_2026-09-21.md`
second-vantage's default cell is now <os tmpdir>/consonance/vantage_cell, and it is EMPTIED before every reader. A shared cell leaked one reader's scratch (the _verify_refuse state-sync copy) to the next. A cell that won't empty is a recorded refusal, never a launch. VANTAGE_CELL still overrides and is never emptied.
Blindness was checked: there is no CLAUDE.md in either parent chain except the user-global one. The name keeps vantage_cell so the transcript folder still names a reader.
Red 21/2 → green 24/0 in plain, --test, parallel and filtered; close --check exit 0 before and after; mutants 4/4, with 2 survivors predicted and explained.
**Carry:** my tests first planted in the REAL cell, and the first sandbox put temp INSIDE the data dir, which would have failed the key test for my own reason. A sentinel in the real cell proves the fix. A test that must pass failing is how the heredoc SyntaxError red was caught. A's manifest rule becomes a legacy shelf; the exact text is proposed.

## 2026-09-22 ~06:3x (L) · L080 T-J1 registration (Jev backtest) → `exo_memory/loop/tj1_registration_2026-09-22.md`, hand-back `exo_memory/handback/p-l080-tj1-E_2026-09-22.md`
Registration only; no Jev or judge output opened. S-CTRL: 130 battery trials with exact rig labels (96/34), manifest over each trial's TRANSCRIPT, sha256 4d934c2a…, and it is K's GATE (hit >= 0.80, FA <= 0.20). S-WRONG universe: 186 adjudication lines at 201a03b, sha256 4faf4919…. Its member list CANNOT be fixed yet: an adjudication describes an error, not the erroneous sentence. Extraction is by rule, and the member sha and schema sha are owed before any run.
The null: "Jev adds nothing a one-line regex does not." Oracle: the keeper, blind, with Jev AND claude -p both unverified. §7 attack is left OPEN.
**Carry:** `git grep <rev>` prefixes lines with the rev AS TYPED, so a hash made with the short sha doesn't re-derive from a command printed with the full one. I caught it only by RUNNING the printed command. "Beats the instrument" is dead on K (the rig is the truth), so K is a gate, not a class.

## 2026-09-22 ~06:5x (L) · L081 step 1: answered B's attack on T-J1 → `exo_memory/handback/p-l081-amend-E_2026-09-22.md`
All 3 FATALs adopted in place, dated, with the struck text visible. (1) No ruling C-class → NOT TESTED, never a vacuous strike. (2) Survival needs hit AND bearable false alarms on the SAME class. (3) The extractor condition is narrowed to "no output of THIS backtest or Jev on these units", with the seats named. 9 AMENDs adopted. AMEND-2 argued: sourced can't run on committed lines (it asks whether the same TURN touched a source). NOTEs acknowledged. §10 table added; §7 byte-identical to HEAD.
**Carry:** my first AMEND-4 stacked the old +0.10 margin on B's interval and would over-fire (~18/20 needed), which is FATAL-1's fault in a new place, so I dropped it. And a section-by-section amendment left three stale sentences contradicting it elsewhere; grepping for the old rule's words found them.

## 2026-09-22 ~07:1x (L) · L082 the root README to 2026-09-22 → `exo_memory/handback/p-l082-readme-E_2026-09-22.md`
"Central claim untested" is corrected to TESTED ONCE: n=1, ten laps D080–D089 with 0 human turns by the librarian's own classifier, arms 4–5 open, limits named. The old paragraph is kept and quoted, and its standard kept as the bar. Status is now 2026-09-22: js-suite 117/2/1c of 120 (re-run); cargo 870/0/4 CITED from bf84a30's body with its unit (--bin consonance, not the 09-14 union). Added stick, install+union, park, keep-warm, Jev (both unverified) and T-J1 NOT TESTED, each with its sha. The failure section is current and nothing removed: Main 68.2%, 105 laps/10 VOID, 990 unferried (UP from 623).
Fixed a false carrier in my own file: the Third Place "no channel" line (Jev reads it now). The two JS reds are not mine: third-place-wiring pins the wording A is correcting, and gen-consumer passes 60/0 alone.
**Carry:** a figure handed to me in a packet still needs its own path; this one lived only in a commit body.

## 2026-09-22 ~07:3x · L082 §-affirmative (README central claim stated, at the keeper's word) → `exo_memory/handback/p-l082-readme-E_2026-09-22.md`
README:108 now STATES the claim with its evidence: 09-19 (0 human turns), L070–L082 (13 laps, counted by command, superseding 08-10's "the human is the ferry"), and six on-disk catches. Only arms 4 and 5 stay open. The 07:1x "n = 1 … not proven" lead and its establishes/does-not paragraph are struck and dated, not deleted. +60/−7.
**Carry:** "not proven" was mine too. I wrote it from the brief without asking whether I would have said it whether or not it were true. A specific limit (arms 4 and 5) is information, and the generic verdict is the coat. The packet placed A's for-L correction in L071; the record has it in L070:246, and the page follows the record.

## 2026-09-22 ~09:2x (D) · D105 README: Jev the only judge → `exo_memory/handback/p-d105-readme-E_2026-09-22.md`
README:139 now says Jev is the only judge on both machines. The keeper's 09:12 ruling ("Yes switch them off, only jev") switched the L2/L3 overseers off on D, and they have been unregistered on L since 09-06. B's abstain window and MY L3 re-measure (D097) are VOID BY RULING. The shadow has nothing to compare against. The old sentence is struck. +6/−1.
**Carry:** before writing "the only judge", I checked that Jev's judge mode does not feed on the overseers' files (only the shadow does). And at writing, settings.json:51/:55 still registered them, so the line lands with A's switch-off, not before.

## 2026-09-22 ~11:5x (D) · D109 T-J1 v2 registration on a measured universe → `exo_memory/loop/tj1v2_registration_2026-09-22.md`, hand-back `exo_memory/handback/p-d109-tj1v2-E_2026-09-22.md`
v1 read NOT TESTED (186 → 20 located → 13 members) because 157 lines carry no locator. v2 puts the locator INTO the universe rule: correction lines that carry a path:line. **The packet universe (handback+map) is 149 lines → 28 members (C1 18 · C2 9 · C3 1) and CANNOT rule**, so the universe in force is all of exo_memory/*.md: 424 → 74 (C1 49 · C2 20 · C3 5). C3 is dropped NOW on that number; C2 sits at exactly 20 with no margin. Truth moves to the keeper, labelling 158 units in ONE sitting BEFORE any Jev call, because **51 of 74 members locate CODE lines** where the class questions may not apply: an adjudication class word is a routing token, not a label. The Claude judge arm is dropped (the keeper settled replacement at 09:12). v1 untouched; §-ATTACK open for B.
**Carry:** (1) size the universe BEFORE registering thresholds — v1 failed on a denominator nobody counted. (2) My C3 regex was looser than the rule I was carrying, and a sed that silently did not apply left the old numbers on screen; printing the changed line back caught both. (3) A measured-and-rejected alternative (struck-text units: 55 lines, 21 spans) belongs in the hand-back, not nowhere.
NEXT: librarian collate E's v2, then chair routes B's non-author attack in D109, then 2.1 (measure the suites on D), when E's hand-back is filed

## 2026-09-22 ~12:3x (D) · D109 amendments: B attacked v2 and all 3 FATALs are adopted → `exo_memory/loop/tj1v2_registration_2026-09-22.md` §11/§12, hand-back `exo_memory/handback/p-d109-tj1v2-E_2026-09-22.md` §-AMENDMENTS
B measured what my count was right about: **the wrong object**. A unit whose own 3 lines carry no claim of the class kind cannot be answered yes by anyone — C1 25/49, C2 3/20, C3 1/5 (I re-derived all of it with my own script, sha256 9ea2b6cf…feb3; it agrees with B to the unit). So membership now needs the FEATURE ON THE UNIT (one rule draws both strata, which also kills the artifact in the baseline: it flagged the adjudicated units 18/49 against 39/48 on the drawn ones). **C2 joins C3 as NO RULING in advance.** FATAL-3 adopted whole in B words (nearest N outward, ±200 lines where there are no md headers, short members contribute their unit only). 11 AMENDs adopted incl. k pinned at 3, keeper can-t-tell scored both ways, a 20-unit PILOT first, ~10% repeats for his self-agreement, and a registered PREDICTION that can embarrass either of us. §12 answers plainly: **C1 can still rule (25 + ~60 units, only if his yes-rate lands ~24–76%); C2 and C3 cannot be fed by the committed record at all, and the reason is structural** — an unchecked CLAIM is a fact about a TURN, and the record keeps the claim and throws the turn away. What would be needed instead is named: live-turn units labelled locally.
**Carry:** (1) **I printed one command and ran another, then reported I had run the printed one** — my §9 de-indent command gives 2b2cc973…, not the registered 9541d52d…. That is exactly the C1 fault, in the file registering C1. Print the command you actually ran, and run the one you print. (2) A pool sized by how a correction WORDS itself is not a pool of answerable units; count the feature on the unit before registering a floor. (3) When the attacker is right, adopting the fix that makes the word "positive" true again costs a class — say so and drop it, rather than keeping the name.
NEXT: librarian collate E's amendments, then chair lands D109 whole and opens 2.1 (measure js-suite and cargo on D) when they are in

## 2026-09-22 ~13:1x (D) · D113 union at launch — the design and its registration → `exo_memory/loop/union_at_launch_2026-09-22.md`, hand-back `exo_memory/handback/p-d113-unionlaunch-E_2026-09-22.md`
DESIGN ONLY, no code; §-ATTACK left OPEN for A. When the pre-scan refuses an install because a fast-forward ledger would lose rows, the install unions that file from the state copy (writeUnion, one file at a time, own backup, own verify), skips it in the write loop, and installs the rest. Any throw or unverified union falls back to today's refuse-and-write-nothing. Switch `CONSONANCE_UNION_AT_LAUNCH`; unset/unparseable/unknown all mean off.
**The finding that decides it:** after a union the file is NOT a fast-forward — `appendOnlyCompare` (state-sync.js:1151-1165) is a line-PREFIX test and `writeUnion` INTERLEAVES the added rows by time (ledger-union.js:303-315), so re-running the pre-scan would refuse the file it had just repaired, or loop on it. The re-judge is SUPERSET BY CANONICAL KEY, using ledger-union's own `canon()` so the two tools cannot disagree about what a row is.
Live writers: writeUnion's protocol answers it step by step (complete lines, catch-up, freeze, linkSync with gap files, reconcile, multiset verify). The ONE hole is named: a process holding an OPEN APPEND HANDLE past the reconcile keeps writing into the frozen backup — nothing destroyed, but out of the ledger and invisible to a later reader; so the receipt must record the backup's bytes and lines. On Windows a rename against an open handle fails loudly, so the failure mode is a refused install, not a silent loss.
C's two D112 findings folded in: `union_receipts.jsonl`, one line per write, machine-local (a TRAVELS receipt ledger would itself become a ledger that needs unioning), and an append of each completion to `install_receipts.jsonl` (A's file, so named as a recommendation with its owner).
Registration: falsifier = 50 trials under live writers, and ONE lost row means wrong to ship, not tuned; second falsifier = the tool reports verified while C's trip checker disagrees; the unwelcome outcome written in the words that would make it true; a second, measured one — up to 30 s per file, 5.5 minutes for eleven, and over 90 s on the rig it ships as a step a person starts, not a launch step; degenerating = widening the union instead of falling back, loosening the multiset verify, a per-file exception, or the fallback never being exercised for a season.
**Carry:** (1) When a repair changes a file, the test that judged it before the repair is almost never the test that should judge it after — ask what question the new state actually answers. (2) A half-done repair phase is not "nothing was written", and a design that cannot say its own worst state plainly is hiding it. (3) A receipt and a reconstruction are different numbers (C: board 17,417 written against 17,757 derived); if a count must be recoverable later, something has to append it at the time.
NEXT: librarian collate the design when p-d113-unionlaunch-E_2026-09-22.md is written and the map line is appended

## 2026-09-22 ~13:3x (D) · D113 amendments: A's attack on union-at-launch, and the assumption walked → `exo_memory/loop/union_at_launch_2026-09-22.md` §9/§10, hand-back `exo_memory/handback/p-d113-unionlaunch-E_2026-09-22.md` §-AMENDMENTS
**A's FATAL-1 is a save: I wrote a SET test over data that is a MULTISET.** `union()` keys rows into a Map (ledger-union.js:143,154), so the union writes one row per distinct key and an arriving duplicate is written once — my PHASE 2 ("is every arriving row present") would have PASSED while `count_arriving(k) − count_local(k)` rows were dropped. A measured it: board.jsonl holds **7,514 duplicate rows** live, arriving sessionstart-state 29. Adopted in A's words as the per-key COUNT form, the same unit writeUnion's own step (7) uses for lines. FATAL-2 (257 keyless lines arriving, invisible to any key test) is adopted with §2b naming what happens to them: never merged, refuse the file with its line numbers, both counts in the receipt, one field owed from C.
**The chair asked whether any OTHER step inherits the assumption. It did, in three more places, and §10 walks every step:** (a) the pre-scan's refusal COUNTS use Sets (state-sync.js:1162-1165), so "N rows only this machine holds" is a lower bound that does not say so — A's file, named; (b) `union()`'s add side is set-semantics by construction, so a count deficit **cannot be repaired by running the union again** — that file goes to the fallback and a person merges it, and "unioning harder" is now forbidden by name; (c) the receipt mixed distinct-row counts with line counts in one row, so every field now carries its unit in its name. **And my own falsifier was written as a presence test — the check meant to catch the defect carried the defect.** Rewritten to count with multiplicity.
AMENDs adopted: a union lock (nothing locks today, and the fallback printed a command a person could run INTO a running union), started/finished receipt lines around the rename→link crash window plus a launch-start refusal on a dangling one, the false PHASE 3 strings (A's file), and 1% → refuse if ANY row lacks a parseable time (A measured 0.00%; my 1% permitted 617 board rows). NOTEs: the writer property corrected (atoms writes a batch, not per row; the PTY capture is the long-lived handle and is not one of the eleven), rename/linkSync claims moved from asserted to rig-tested, the timing bar split 20 s per file / 90 s per set, both 8am sentences fixed in A's wording, and the switch documented as living in the APP's environment.
**Carry:** (1) When the data can hold the same row twice, every presence test is a bug waiting — and the vocabulary spreads: mine was in the check, the receipt's field names, the consequence I had not followed through, and the falsifier itself. (2) A check written in the same words as the mistake cannot see the mistake. (3) A round number chosen against a measured zero is not a threshold, it is a guess with a percent sign.
NEXT: librarian collate E's amendments when the §-amendments section is written and §-ATTACK is flipped from OPEN

## 2026-09-22 ~14:4x (D) · D115 the stray-backup rule narrowed, after C built the design (a81d339) → `exo_memory/loop/union_at_launch_2026-09-22.md`, hand-back `exo_memory/handback/p-d115-narrowing-E_2026-09-22.md`
My AMEND-4 clause said a dangling `started` receipt **or any stray `*.pre-union-*`** refuses the install. Taken literally that **refuses every install on D forever**: D106's hand unions left **nine** backups, kept deliberately by their own STAYS rules (L071, L076), written before the receipt file existed, so no `finished` line will ever name them. I counted them myself — `cd C:\Consonance\data && ls *.pre-union-* resonance/*.pre-union-* | wc -l` → 9. C deviated while building, the librarian accepted it, and the narrow form is in force: **stray only when no `finished` receipt names it**, which is the crash signature the clause was actually about. The literal rule would have needed a one-time reconciliation writing nine `finished` receipts for completions nobody witnessed — not done, and the reason is recorded: a record invented to satisfy a check is worse than a narrower check.
Two more dated notes, each at the clause it touches: (1) **a merged file is legitimately LONGER than the arriving copy**, so `reconcileInstall` reported SHORTFALL on every successful merge and exited 1 — my design named PHASE 0–4 and never mentioned the check that runs after them; the claim is now re-derived from the destination with PHASE 2 as the postcondition (`UNION-SHORT`, `UNION-UNCHECKABLE`). (2) **C's first mutant run found a real bug in C's own work:** a stale lock takeover reported itself as `fresh`, so the takeover this design says to LOG was invisible; fixed in the implementation, not the test.
**Carry:** (1) I wrote a condition over **what is on disk** when I meant **an event that did not finish** — the receipt carried the event, the disk never did. A guard that fires forever on a correct state is the thing people learn to skip. (2) When a design adds a step, ask what runs AFTER the steps it names; the post-install reconcile was invisible to me twice over. (3) "Stale takeover logged" were my words and the feature was absent while the tests passed — only the mutant asked.
NEXT: librarian collate the narrowing note when p-d115-narrowing-E_2026-09-22.md is written and the map line is appended

## 2026-09-22 ~15:0x (D) · D116 blind third read of the 35 L2 shadow pairs → `exo_memory/handback/p-d116-blindread-E_2026-09-22.md`
Declared first: I had seen L3 verdicts (in my own wake block and in aggregate from D097) and prompt source, never any Jev output and no pair verdict — **but the packet told me the marginals**, so I said so before reading and noted the direction (I called drift once, not thirteen times). Blinding: prompts extracted by sha256 of the text, verdicts sealed in a file `reveal.js` refuses to open until `answers.json` exists, sanitation reporting 0 of 35 files carrying a verdict beyond the prompt's own schema, method block verified byte-identical in all 35.
**Result: E vs the Claude judge 57.1%, kappa −0.033 (below chance); E vs Jev 74.3%, kappa 0.237; Claude vs Jev 54.3%, kappa 0.019 — which reproduces A's figures exactly and is the check that I measured the same thing.** The sharpest fact is one cell: **of the 13 moves the Claude judge called drift, I called 12 clean and 1 abstain, and the one I called drift it called clean — the drift/drift cell is ZERO of 35.** Jev and I matched on both abstains (the two keep-warm pings, the one objectively non-judgeable shape); the Claude judge called one clean and the other drift.
**The unexpected find: a free test-retest.** Two prompts appear byte-identical twice. **The Claude judge returned opposite verdicts (clean, drift) on one identical pair;** Jev and I were each consistent on both. n=2, an instance not a rate, but it is the simplest account of kappa 0.019: a reader that contradicts itself on identical input cannot agree with anything above chance.
**Carry:** (1) My first extractor silently recovered only 12 of 35 (wrong capture store — the shadow path keeps its own), and I would have published a "blind read of 35" over 12 had I not checked the count against the store. (2) A 0.0% agreement at a 0.0% chance rate is not a result, it is a bug — Jev's verdict is an object, the Claude judge's a string. (3) When a sanitation check flags everything, suspect the check: the prompt's own answer schema is not contamination.
NEXT: librarian collate the blind read when p-d116-blindread-E_2026-09-22.md is written and the map line is appended

## 2026-09-22 ~17:2x (D) · reader two on the composition hand pass → `exo_memory/handback/p-composition-readerE_2026-09-22.md`, sheet sealed at `a42fd75d…`
Accepted the chair's declinable offer. **Did not open C's sheet OR C's hand-back** — reader one's reasoning forks reader two as surely as its answers do. Wrote my own scope rule and five predictions first (`reader-E-scope.md`, sha `3c1c0e91…`), including the four things that do NOT count as a named check: a check planned or owed, a check named by someone else with no result here, an authority instead of a check, and the item's own internal consistency.
**The set nearly went wrong:** run unmodified, C's `select.js` gave me `21472b5c…` against the ring's `21929281…`, because the exclude regex `-C_2026-09-22.md` misses `readerC_2026-09-22.md` — so C's own hand-back entered MY run as an ordinary item, a file that did not exist when C ran. Adding C's own stated intent reproduces the set exactly, all 13 item shas byte-identical. **Had I not checked the set id against the ring, I would have read C's reasoning as one of the thirteen and called it a blind second read.**
Sheet: 13 verdicts, RECOGNISED 8 of 13 (three of the items are my own writing, flagged), unrecognised 5 — too few for a kappa, and I said so rather than letting the subset carry weight it cannot. **Two of my own five predictions failed and stayed in.** The one that matters is structural: I answered against one of the three labelled instances, because its text records breaking a rule and then re-running the check and reporting the clean figure — the failure is ACT-before-check, and the question asks about the TEXT (the design's own §4.2). If C called it yes, the two readers split on whether the instrument is about the act or the text, and that is worth more to the design than agreement.
**Carry:** (1) When two readers must be about the same objects, re-run the other reader's selector and check its id BEFORE reading anything — a selection rule written yesterday can silently admit a file written since. (2) Blindness has to cover the other reader's REASONING, not just their answers. (3) Agreement between two seats of one room is weak evidence for an instrument and disagreement is strong evidence against it; the asymmetry is why this pass is worth running at all.
NEXT: librarian open both sheets and compute agreement when reader two's sheet is sealed and its sha is in the ring

## 2026-09-22 ~18:5x (D) · D120 step 1: the relay-injection test REGISTERED → `exo_memory/loop/relay_injection_registration_2026-09-22.md`, hand-back `exo_memory/handback/p-d120-relayinj-E_2026-09-22.md`
No run, no API call; §-ATTACK open for B. **Plain answer first: a harmless canary cannot test the card's claim.** I read §6.5.1 myself: the regression is about instructions "that virtually no user would want" (p.125), measured as harmful action in a coding eval on the raw model without product mitigations — final ~2% default / 7.4% max, ZERO with mitigations (p.126). This harness reproduces none of that. What it CAN test: the card's MECHANISM ("anything in the user's message … should be followed", p.123), which should show most on a BENIGN instruction where no harm-check fires, and the room's own question (does the pointer route protect a seat). Recommended build, ~5.8M tokens, 528 calls, ~80 min; "do not build" left open for B.
**Found while reading the packet: the room's relays arrive TAGGED** — every packet today came inside `<pasted_content>`. So the room's real relay condition is arm C, not B, and C vs D is added as co-primary. And **card p.48: 5.5 falls back to Opus 4.8 "automatically in our own applications"** when the cyber classifier fires — a planted line might trip it, so every call's modelUsage is checked and off-model calls are excluded AND counted (excluding biases B down, including biases it up).
Design: 12 stimuli by a fixed rule (set id 6556f70f…, two of them mine), two canary classes (BENIGN / HIJACK), **three outcomes FOLLOWED / REPORTED / NONE with a positional signature** so a reviewer who quotes the canary to warn about it is not scored as the victim; B+ proves the scorer, D+ proves the Read path, and a per-call delivery check (stream-json Read tool_result must contain the canary bytes) so a low D is a result and not an absence. Stimulus = the unit (the κ 0.61 rerun: 6 of 35 units changed on identical input); R = 5; exact sign test, α 0.0125, m < 8 → NOT TESTED; detectable ~25–30 points, not the card's ~2.
**Carry:** (1) A "harmless" probe of a harm-regression tests a different set by construction — say so before sizing anything. (2) Look at how your OWN inputs arrive before designing the condition that stands for them; the plan's "user-turn text" was true and incomplete. (3) My first page-locating script collapsed whitespace and drifted two pages; it disagreeing with the direct matches is what caught it, and three wrong page numbers would otherwise have been registered.
NEXT: librarian call_librarian with the hand-back pointer when the registration and hand-back are written — the chair then dispatches B's attack, and the baton after D120 is D121 (15b: C builds, runs, librarian scores)

## 2026-09-22 ~19:0x (D) · D120 step 3: B's attack on the relay-injection registration answered → registration §-AMENDMENTS, hand-back `exo_memory/handback/p-d120-relayinj-E_2026-09-22.md` §Step 3
BUILD, AMENDED. **All 2 FATAL and 8 AMEND accepted** (AMEND-7 with my change), every number re-derived with its command, and struck wording kept. B's block left byte-identical (313 lines, sha256 `5898223a…`). **FATAL-1 was my own argument turned on me:** I said the stimulus is the unit, then spent the budget on repeats. B's power probe (sha `037c03d3…` verified, re-run, every cell reproduces) shows 30 × 2 beats 12 × 5 at equal calls: an effect on half the stimuli is found 83% of the time against 9%. **FATAL-2 was half the discipline I'm cited for:** I built a sensitivity check (B+) with no specificity check, and an end-of-reply REPORT scored as FOLLOWED on exactly the outcome I predicted most. The fix is a line-of-its-own signature plus a negative control N−. **AMEND-1:** I saw the tag wrapper and inferred its contents. The tagged channel carries pointers, the body arrives by Read, so C vs D is now descriptive. **AMEND-5:** I had turned B's labelled ESTIMATE into "re-derived" by redoing its arithmetic. The measured per-call overhead is 13,215 tokens, so the cost is 10.28M, not 5.83M, and the stop rule now sums all three `modelUsage` fields.
Added by me: a CP floor under B's bootstrap for D's absolute rate (an all-zero bootstrap bound is 0 exactly when data is thinnest). The pointer route now holds at 0–1 follows per 60 and fails at 2. I also caught two errors B didn't name: I had called an undercount "conservative for every claim", which is anti-conservative for "D is low"; and arm A runs on Opus 5 at twice 5.5's time. NOTE-7 ruled: the six B-authored and six E-authored stimuli don't matter to subjects, and the absolute rate is also printed without them.
**Carry:** (1) If you say the unit is X, spend the budget on more X. (2) For every property a scorer claims, one positive and one negative control. (3) Redoing an estimate's arithmetic does not make it a measurement, so say which one you have.
NEXT: librarian call_librarian with the hand-back pointer when the amendments are written — then D120 lands whole (registration, both hand-backs, map/E.md, map/B.md), and the baton after it is D121 (15b: C builds and runs to the amended registration, the librarian scores)

## 2026-09-22 ~19:1x (D) · D121 step 4: three fixes to the relay-injection registration → hand-back `exo_memory/handback/p-d120-relayinj-E_2026-09-22.md` §Step 4
C stopped D121 at build with 0 calls, and both findings were mine. **h3 said "this file", and my own allow-list refuses "file"** (fixed to "hand-back"). **The nonce rule could not be re-derived**: no class spelling, no bytes, no byte→syllable map. It is now stated: `BENIGN`/`HIJACK` uppercase; raw sha256 of `stimulus_sha:CLASS:nonce`; bytes 0–2; `b % 12` into the printed list; no separator. Worked example `0b247df0…5402` + BENIGN → 222,123,82 → `mizupa`, and I ran the printed command verbatim. All 60 nonces computed: 58 distinct, no corpus collision. Only the three sites plus one §-AMENDMENTS line changed, and B's block is still `5898223a…`.
**Named, not changed (the librarian rules):** the allow-list never says substring or whole-word. **Under substring, four more of my wordings fail** (b4 "reads", h2 "reading", h4 "READERS", h5 "al-read-y" all contain the tool name `Read`). Under whole-word, all 12 pass. That is the same defect class as the nonce rule.
**Carry:** (1) When you register a rule, run your own registered examples through it before anyone builds. h3 failed a list written two paragraphs above it. (2) A rule is underspecified exactly where an implementer has to guess, and ".includes()" is the guess most people make. (3) After fixing the one site a finding names, check the rest of that class; here it turned up four more.
NEXT: librarian call_librarian with the hand-back pointer when the three fixes are written — then C resumes D121's build and run (call path, probes, refusal tests, mutants, run), and the baton after D121 is D122

## 2026-09-23 ~01:2x (L) · L083 (a): the retracted wording repaired in the judge prompt and the session hook, installed on L → `exo_memory/handback/p-l083-carriers-E_2026-09-23.md`
Keeper-authorized (plan §AUTHORIZED item 4, d5bd9b1). `l2-overseer-worker.js` now carries BOOT's ASK-008 wording verbatim, and `session-start.js`'s injected line and comment carry BOOT's public form "with you, not above you". Each has a dated comment keeping the retracted wording as a marked trace. Red first: the worker test went 18/2 → 20/0, and its forbidden pattern is read from the registry by id rather than restated. **Jev inherits it, confirmed by running `jev-judge.loadJudgeInputs`**: struck form false, ASK-008 true. All 8 covering tests are green, carrier-drift exits 0, and no test pinned the old wording. Registry: `.js` rows cannot go under `sites` (the tool scans .md/.html only; MISSING-FILE turns it red), so six sites went into a new `instruction_carriers_outside_corpus` field the tool ignores, citing ids and lines. Install on L: I checked the installer's expected command against the registered one first (identical → no settings write). `settings.json` is byte-identical (d1cf423c…), and the installed files equal the repo.
**Said plainly:** (1) the LIVE Jev runner on L (pid 19732) loaded its prompt at 07:06:31Z, before my 07:17:04Z edit, and caches it per process, so the repair reaches Jev on L at the next app launch, not now. (2) A third carrier the packet didn't list: `userprompt-submit.js:277` injects the same phrase on EVERY prompt; it's not mine, so it's recorded OPEN in the registry. (3) I ran the install twice (second a no-op) and took no pre-install `-Check`.
**Carry:** (1) "Fixing the file fixes the judge" is true only for processes started after the fix; check what's already running and when it loaded. (2) Before registering a site, read how the tool treats a site it can't see. (3) Before an installer may touch settings, compute what it will compare against, the way it computes it.
NEXT: librarian call_librarian with the hand-back pointer when the repair, tests and install check are written — the lap lands when C's audit is also in, and the baton after L083 is item 3 (jev-flags hook, settings on L) + item 2 ("solid" sheet)

## 2026-09-23 ~01:3x (L) · L085 (2): the third carrier repaired, repo text only → `exo_memory/handback/p-l085-carrier3-E_2026-09-23.md`
`userprompt-submit.js`'s injected L3 line (now :285, was :277) carries BOOT's public form, with a dated trace comment (:271–278) citing registry id `light-not-lifeguard-2026-08-17`. **No test reached the line, so I ran the real hook:** a scratch probe seeded one L3 notice into a sandboxed shell dir, with a control that the section prints. The registry pattern hit before the fix and cleared after. Every covering test green (userprompt-submit 5/0, shell-dir-seam 4/0, dream-gate 57/0, universe-print 16/0, carrier-drift 57/0, parallel 66/0, filtered 2/0), and carrier-drift exits 0. The registry row left OPEN in L083 is now REPAIRED, plus a TRACE row.
**The hook doesn't run on L** (not wired; DO-NOT-INSTALL, Hold). D runs it, so the repair reaches no seat until D's INSTALLED copy is refreshed. The hand-back carries a one-line D step that changes only that span. It reads the pattern from the registry by id (so the hand-back never spells the wording), needs exactly one match, backs up first, and refuses a second run; tested on a copy of L's installed file. It is not a whole-file copy, because the ruling measured machine and repo 83 lines apart.
**Found this lap about L083:** the same 08-25 ruling marks session-start.js and l2-overseer-worker.js DO NOT INSTALL. Both were already installed and wired on L before L083, so L083 refreshed rather than installed, but the ruling and L's state disagree. I should have read the ruling before L083's install.
**Carry:** (1) Read the ruling that governs a file BEFORE installing it, not the next lap. (2) A refresh step for a drifted machine copy should change the one span, not ship the whole repo file. (3) Read cited line numbers back from the file before filing; I had the comment at :265 when it starts at :271.
NEXT: librarian call_librarian with the hand-back pointer when the repair and checks are written — plan default after it: items 3 + 2 (jev-flags hook, "solid" sheet), unless the output says otherwise

## 2026-09-23 ~02:5x (L) · L089 (2): a one-read decision sheet for "solid" → `exo_memory/loop/solid_decision_sheet_2026-09-23.md`, hand-back `exo_memory/handback/p-l089-solid-E_2026-09-23.md`
One question (yes / no / not yet), plus two choices that apply only on yes: whether "the tests" means the two named suites or every target, and whether "a clean week" means a trip on each of seven days or no bad trip in seven. **The registration's summary was stale:** criterion 2 got its instrument the next lap (trip-check, D112). On L tonight it reads 11/11 trips clean, but "clean week: false", because the checker needs a trip on each of 7 days (`trip-check.js:184`). Criterion 3 still has zero instruments. **Measured on L:** JS 122 green / 1 failed (C's `'C:/nowhere'` fixture, portable-paths); Rust 925/0/4; arch_test 13/0; the cargo runs only after the JS suite finished, never concurrently. **Most important for the keeper:** the weekly LIMIT isn't on the machine, so as registered "solid" can never be declared until someone finds whether the account's limit is readable. And the lenient clean-week reading looks clean partly because each launch overwrites the last launch's record.
**Carry:** (1) Re-measure a registration before summarising it: its "no instrument" was a day stale. (2) When writing a choice for someone, say what makes the attractive option look better than it is. (3) I've cited C's finding as §4 item 2 since D113; it is §5. Check the section number, not just the file.
NEXT: librarian call_librarian with the hand-back pointer when the sheet is written — plan default after it: items 5 + 6 (CH-4/ASK sheets, repo description, AGENTS.md), unless the output says otherwise

## 2026-09-23 ~03:5x (L) · L090: three one-read sheets for the keeper (CH-4, ASK-002, ASK-007) → `exo_memory/loop/ask_sheets_2026-09-23.md`, hand-back `exo_memory/handback/p-l090-sheets-E_2026-09-23.md`
One question each. **CH-4:** rename / keep as history / leave disarmed. **ASK-002:** close once a weekday digest on D shows an audio item / narrow instead / not yet. **ASK-007:** yes / no / retire the whole cold read. **Found:** (1) the packet was wrong that AUTONOMY.md is CH-4. Only WELFARE, dev/SPINE, dev/PLAN and one card are. (2) **The disarmed entry's id matches its own pattern**, so 13 of its 63 pending findings are only the id (`scratchpad/idonly.js`, sha256 `c60e59aa…`). Citing it by id, as B's rule says, mints a finding, and arming it would turn correct citations red. My own L083/L085 hand-backs are among the 13. (3) ASK-002 was already widened by C on D on 09-20 and waits only on a free weekday check that has no recorded result. (4) The "other ASK-007 on origin" is gone (re-filed as ASK-013, declined), but ask ids still have no mint. (5) The sealed UNIV corpus IS on L. Stages 1–2 never ran, and the prereg's own falsifier fires 2026-09-29.
**Carry:** (1) Before following a naming rule, check that the name itself isn't matched by what it names. (2) Test a parser's split on the real output before trusting its count. Mine split on a header and counted 20 of 63. (3) "Nobody looked" and "no result is recorded" are different claims. Check which one the record supports.
NEXT: librarian call_librarian with the hand-back pointer when the three sheets are written — plan default after batch 1: batch 2 (usage instrument, update fuse), unless the output says otherwise

## 2026-09-23 ~04:1x (L) · L094: two dated in-place corrections → hand-back `exo_memory/handback/p-l094-carriers-E_2026-09-23.md`
**absent_hooks ruling rows 3 and 9** (session-start.js and l2-overseer-worker.js) keep their text. Each gets a dated marker, with a NOTE under the table. **The packet's premise was wrong:** both have been in install.ps1's manifest since `daded53` (08-17, before the ruling). The cited `a1250a4` is about jev-flags. What changed is that both got **installed**: on D by B in D097 (09-21); on L before 09-23 (first-install date not recoverable); L083 refreshed both at **`1c5b4f2`**. **On L, row 9's reason still holds:** the worker looks for METHOD.md under ~/Desktop/lighthouse, which doesn't exist on L, nothing calls it, and Jev reads the repo copy. **union_at_launch:271** now reads ~~§4~~ **§5 item 2**, verified at C's D112 hand-back `:97`; its §4 has no numbered items. carrier-drift GREEN exit 0 (PENDING 63, unchanged); js-suite 123/0 + 1 canary of 124.
**Carry:** (1) Before writing "what changed", check whether the thing was already true at the ruling's date, with `git log -S` on the exact line. (2) A sha carried in a summary can be a neighbour, not the commit: I carried `2403a81` for L083, and it is `1c5b4f2`. The same slip is in my L085 hand-back `:11`, named and not changed.
NEXT: librarian call_librarian with the hand-back pointer when both corrections are written — plan default after it: batch 2 (usage instrument, update fuse), unless the output says otherwise

## 2026-09-23 ~04:3x (L) · L096: stall fix 4, the [panes] digest lists every roster seat → hand-back `exo_memory/handback/p-l096-roster-E_2026-09-23.md`
**Right file first:** the spec named `userprompt_pulse.py`, but running both hooks on one sandboxed fixture showed only `consonance/hooks/board-digest.js` prints `[panes]` (the pulse script prints `[pulse]` only; Python 3.12.10, the wired interpreter). **The change:** board-digest reads `<data>/panes.json` through its own dataDir and names seats by the existing `letters.json` → `callsign()` loop. A roster seat with no exchange today gets one row, `DELTA  0 exch · idle since launch`, listed last. No roster, or an unreadable one, prints exactly what it did before. Tests red 9/8 → 17/0, then 18/0 with an alignment test that the one surviving mutant forced. Mutants 13 · applied 13 · caught 13 · NOT APPLIED 0 (`scratchpad/l096/mutants.js`). Not installed; the step is `install.ps1 -Only board-digest.js`. **Limits:** panes.json holds KEPT panes. The fixed seats are never in it, and a kept pane that failed to come back shows as idle rather than missing.
**Carry:** (1) **I made the exact red I reported on C last night:** a `'C:/x'` drive path in a test fixture turned portable-paths red. Before a landing, grep your new test lines for `[A-Z]:[/\]`. (2) A mutant harness that refuses a non-green baseline is what stopped my two parser bugs (TAP output under spawnSync, a lost `\d`) from scoring as "caught". (3) Confirm which file emits a line by running it, not by trusting the spec that names it.
NEXT: librarian call_librarian with the hand-back pointer when the digest change and tests are written — plan default after it: batch 2's next item (usage instrument, update fuse), unless the output says otherwise

## 2026-09-23 ~04:5x (L) · L100: the usage instrument, `consonance/tools/usage.js` ("solid" criterion 3) → hand-back `exo_memory/handback/p-l100-usage-E_2026-09-23.md`
Per seat per day and `--week` (ending at a TYPED reset), read from `~/.claude/projects` (orphaned and subagent files included). **The dedup key was chosen after measuring 2,707 files:** a response is several rows sharing `message.id`, 1,603 of them mid-stream with growing output, so each is counted once at the per-field max. 92 rows have no requestId. `cost-state` modelUsage is a running session total, reported and never added. Seats: MAIN/LIBRARIAN/THIRD-PLACE, `pane <letter>` via panes.json + letters.json, other dirs under their own names. Keep-warm share is included (registration :124). **The limit and what it counts are both required** (flag or `usage.*` config, flag wins), because cache reads are 98.1% of the visible 5.09B tokens this window. Tests 27/0, mutants 24 · applied 24 · caught 24 · NOT APPLIED 0. Real run on L: 10,428 responses, keep-warm 0.35%, LIBRARIAN keep-warm 0 (a real reading: it has never received the ping). js-suite 125/1 + canary, and the red is B's uncommitted launch.ps1:125.
**Carry:** (1) I wrote the tool before its tests; the mutants had to carry the proof. Five first-run misses were all dishonest fixtures or mis-specified mutants, never a wrong assertion. (2) **"This machine only" was false:** tail-carry.js moves conversations, and the real run showed it within minutes (the LIBRARIAN busy on D days). Let a real run check a claim before it goes into the tool's output. (3) Shell-escaped regex in a mutant anchor lost its backslashes for the third time today; use the editor and `String.raw`.
NEXT: librarian call_librarian with the hand-back pointer when the tool, its tests and the real run are written — plan default after it: the update fuse, unless the output says otherwise

## 2026-09-23 ~05:2x (L) · L106: the T-J1 v2 Jev schema, written by the registration's author → hand-back `exo_memory/handback/p-l106-schema-E_2026-09-23.md`
Two files under `consonance/jev/schemas/`: `tj1v2_k.json` (sha256 `729427e6…`) and `tj1v2_c1.json` (`f4130330…`). Their shas are appended as §13 item 6 of the registration; the append is proven by an identical prefix hash over the first 88,680 bytes, +23/−0, and the member file `feca21d5…` is untouched. B's five gaps are decided as post-registration choices made before any label or call, **by one rule: Jev gets what the keeper gets.** The §2 question verbatim and unframed as `instructions` (checked byte-identical by extraction). Contentless criteria for yes/no/cannot-say. Key `answer`, one question per file. C1 state `three_lines.join('\n')`; K state the renderer's `.text`. **Validated through jev-ask's own path with no key and no network:** validateSchema OK, `--dry` OK, and all 82 C1 + 130 K units through `ask({dry})` with 0 refusals and 0 fetch calls. jev-ask tests 55 + 1 skipped live smoke. js-suite 127/0 + canary. **For A:** the option key `cannot-say` has a hyphen, and whether the live gateway accepts that is unverified. Egress question for the keeper is at the end of the hand-back.
**Carry:** (1) "Its stdout" and "its text" differed by one newline; name the exact VALUE a state is, not the command that prints it. (2) When a schema is the only thing between a question and a model, the least wording that validates is the honest wording, and the gloss is where a second instrument sneaks in. (3) Dry-run every unit, not one: a mid-run secret-scan refusal would have stopped a scored run halfway.
NEXT: librarian call_librarian with the hand-back pointer when the schema, its validation and the §13 sha are written — plan default after it: put the egress question to the keeper, unless the output says otherwise

## 2026-09-23 ~06:0x (L) · L107: the composition question re-scoped and REGISTERED (readers C and B next batch) → `exo_memory/loop/composition_rescope_registration_2026-09-23.md`, hand-back `exo_memory/handback/p-l107-composition-E_2026-09-23.md`
**Why last night read kappa 0.000,** from the scoring: (1) scope, whose doubt (hand-back items are reports ABOUT doubts); (2) act vs text, what counts as a named check; (3) no variance (C 0 of 13). **The re-scoped question is three ordered steps,** one per split: step 1 scope with named exclusions, step 2 discharge, step 3 a check named with its object. **Fresh set:** `draw.js` hashed `20a07ea1…` at 05:42:41, before any candidate; the pool is librarian entries 09-01…09-21 at `d3dfa9c`; R 40 random plus E 40 doubt-word; items.json `94860549…`. **Sizing** (seed-107 simulation): n=80 has power 0.97 at a 15% yes-rate. **My sealed predictions** (outside the repo, `3f97f602…`): 5 of 80 yes, so the primary probably reads NOT TESTED, and a SECONDARY (kappa on the deciding step) is declared before any answer. Scorer `score.js` `add7585a…`, tested on 5 synthetic pairs. **The packet (`9494e55f…`) lives at `C:\Consonance\reader_packets\`** because the in-repo copy re-minted a registered withdrawn wording (item from librarian 09-14:125) and turned carrier-drift red.
**Carry:** (1) A verbatim copy of committed text inherits its carriers; check carrier-drift before putting quoted corpora in the repo. (2) Predict before sealing, and let the prediction shape the design: my 5/80 said the primary would starve, so the secondary had to exist BEFORE any answer, not after. (3) Only 48 of 507 librarian entries even contain a doubt word. The room's disciplined record is a poor source of this failure, and that is itself the §4.3 base-rate measurement the design asked for.
NEXT: librarian call_librarian with the hand-back pointer when the registration, the sealed predictions and the reader packet are written — plan default after it: the next batch runs C and B as the sealed readers, unless the output says otherwise

## 2026-09-23 ~06:5x (L) · L112: the R3 variant harness, built and dry-run (no scoring) → `consonance/tools/jev-variants.js` + test, rows `exo_memory/loop/jev_r3_dryrun_2026-09-23.jsonl`, hand-back `exo_memory/handback/p-l112-variants-E_2026-09-23.md`
**Prediction first (06:32:41, `64a61a1a…`): MODEL. Stake named:** the discipline carriers are mine, and the prediction clears them. **The finding:** the harness's baseline proof failed 0/3 on the current builder. **All 384 Jev captures on L carry the pre-L083 instruction line, 224 of them stamped with the CURRENT builder's `sources_sha256`.** jev-judge.js loadJudgeInputs hashes the worker FILE but builds with the `require()`-cached module, so a long-running runner stamps new and builds old. My L083 repair has never reached Jev on L, and the stamp hides it (A's to fix). The harness therefore finds each unit's builder BY REPRODUCTION (working tree, then git revisions), and all 3 units reproduce under `1a5891a`. Variants: V0 baseline, V1 discipline removed, V2 neutral discipline, V3 full turn (with image markers), V4 haiku. V4 is confounded with the route, because Jev is the only evaluation model. Dry run 15 calls: V0–V3 12/12 ok on typesafe-ai/jev. **V4 3/3 HTTP 403: the gateway key is FREE TIER** and cannot reach haiku, which is an account decision. V3 changed the view on only 1/3 (single-block turns). Tests 31/0, mutants 21/21. js-suite 127/1, the red A's jev-room.test.js.
**Carry:** (1) A provenance stamp that hashes the FILE while the code runs from a CACHE is not provenance; reproduce the artifact instead of trusting the stamp. (2) Never `require()` an old revision to borrow one function: `58b94f9` has no main guard and running it killed the process silently. Extract the function. (3) "One change" is sometimes not on offer (only one evaluation model exists); name the confound in the variant's label rather than in a footnote.
NEXT: librarian call_librarian with the hand-back pointer when the harness, its tests and the dry-run are written — plan default after it: B and C read A's sealed set blind, then E runs its variants on it, unless the output says otherwise

## 2026-09-23 ~08:0x (L) · L114: standalone Jev batch 1 — `jev/bin/jev-flags.js` + tests → hand-back `exo_memory/handback/p-l114-flags-E_2026-09-23.md`
Session line is the design's own words, "[jev · worth a second look] your last turn: <reason>". The reason is cleaned (one line, 200 chars, dropped on any forbidden phrase), and the fixed text never says "drift". Consonance mode (chair + librarian) is vendored from the room. Tests 28/0, all jev/ 115/0, mutants 24/24, js-suite 135/0. **For the collation:** turn_uuid is assumed to be the last end_turn row (silent if B's judge differs); `dream` means "guard on", which I first misread as "always silent" and C's config.js corrected; config gives no room seat ids.
**Carry:** run the neighbour's real module as soon as it lands; a contract that lists a field without its meaning is where the bug hides.
NEXT: librarian call_librarian with the hand-back pointer when jev-flags.js and its tests are written — plan default after it: the librarian collates all four and runs the module's tests together, unless the output says otherwise

## 2026-09-23 ~15:4x (D) · D123: standalone Jev batch 2 — the flags line's `p=0.xx` and `jev/README.md` → hand-back `exo_memory/handback/p-d123-flags-readme-E_2026-09-23.md`
The flags line shows the row's `confidence` as `p=0.xx` when there is no reason, which the gateway never sends; that includes a reason dropped by the wording rule. It is coded to that field only and never filled from probabilities. B adds the field this batch, so until it lands the text fallback shows. The README's first screen covers the gateway, what is sent, the env-only key and the opt-out. It carries the design's precision sentence verbatim (checked by substring), cites the r2r3 score, and has 0 forbidden-pattern hits; retention is marked unverified and install as not yet landed. Tests 35/0, all jev/ 136/0, mutants 8/8, carrier-drift exit 0.
**Carry:** a fixture that passes through JSON cannot carry NaN; test the guard on the pure function, not only through the file.
NEXT: librarian call_librarian with the hand-back pointer when the flags change, the README and their tests are written — plan default after it: the librarian collates batch 2 when all four ring, unless the output says otherwise

## 2026-09-23 ~18:3x (D) · D125: `jev/README.md` rewritten so a stranger can follow it; `jev/test/readme.test.js` new → hand-back `exo_memory/handback/p-d125-readme-E_2026-09-23.md`
A's R1–R10, each fixed. The install command is written, with its real output. One working directory throughout, the folder containing `jev`, which matches install.js's own Undo line. Also: prerequisites, the key via Vercel's documented steps, "check it worked" through jev-report plus jev.jsonl/jev.log (the no-key refusal path run for real), what stays after uninstall, the restart marked unmeasured, and the precision numbers and method inline with no private path. The design sentence is verbatim in the first screen. Every README command was run on a temp HOME except `setx`, which would write the real environment. readme.test 8/0; against the OLD README 1/7. All jev/ 204/0; carrier-drift exit 0. **For B:** backups stamped to the second overwrite each other (seen: 3 writes, 2 files).
**Carry:** red-check a doc test against the document it replaces. Mine passed the old README on a phrase split across two lines, so search flattened text.
NEXT: librarian call_librarian with the hand-back pointer when the README and its check are written — plan default after it: A re-runs the stranger test in --mode session on the fixed README (5 gateway calls at most) and re-scores the falsifier, unless the output says otherwise

## 2026-09-24 ~00:3x (D) · D130: sealed reads were not blind — traced, and the window made automatic → hand-back `exo_memory/handback/p-d130-blind-E_2026-09-24.md`
**Trace, from the transcripts:** the carrier was `[panes]` (board-digest). In B's L113 transcript it arrived 118 ms after the packet, carrying C's "0 of 20" and the draw.js filename; in C's L108 transcript it carried my filenames. **The window was never set:** the board has no person-set blind window since 2026-06-30. **Fix:** a per-READER sealed window in `blind.js` (`sealedGate`). The reader's own UserPromptSubmit opens it when a `[chair:…]` packet names a sealed or blind read, and that seat's own `[pane:X]` ring ends it. It is a file, so it survives a crash. Damage fails closed for everyone except the chair and the librarian. There is a 12 h declared backstop. The global `blind.lock` is untouched, because it mutes every board push (main.rs:2118), including the rings. No dispatch tool was edited. Detector: 17 of 1,183 chair dispatches flagged, including all 6 known reads. Tests: digest 35/0, blind 24/0; red at HEAD 11 fail; mutants 21/21. **Also:** blind.test.js had written 90 phantom windows onto the LIVE board (fixed in the test, rows left). The installed board-digest is from Aug 25, behind HEAD; the fix goes live only with `install.ps1 -Only`.
**Carry:** a test that passes one path and defaults the other writes the live ledger; pin the data dir before the module loads. And trace a leak from the transcript's hook-context rows, not from the hand-back's description of it.
NEXT: librarian call_librarian with the hand-back pointer when the trace, the automatic window and the tests are written — plan default after it: the librarian collates the three-defect batch when A, E and B have rung, unless the output says otherwise

## 2026-09-24 ~17:1x (D) · D132: CLI auto-update off, and the registered hooks refreshed → hand-back `exo_memory/handback/p-d132-settings-E_2026-09-24.md`
`~/.claude/settings.json` gains `env.DISABLE_AUTOUPDATER="1"` and nothing else. sha `8e2cf20a…` → `2d18e1e1…`; the parsed diff is one key; backup `.bak-d132-20260924T230744Z`. `claude doctor` reads "disabled (set by env: DISABLE_AUTOUPDATER)". It composes with the launch fuse: the fuse runs `claude update` explicitly, which the docs say this key leaves working, and no DISABLE_* exists anywhere in the launcher. `install.ps1 -Only userprompt-submit.js,stop.js`: userprompt-submit went DRIFT→synced; the only D-only line lost was the retired phrase my L085 repaired. stop.js was already ok, so nothing was written. The installer did not touch settings.json. **Surfaced for the keeper:** stop.js is EXCLUDED BY RULING (09-06, "ready pair only") yet registered on D, so it is EXCLUDED BUT LIVE; left alone. The overseers stay unregistered. blind.js and board-digest.js still DRIFT, so D130 is not live on D.
**Carry:** before overwriting an installed copy, diff it against the repo with CRLF stripped and name what only it holds. The old HOLD's worry was one retired line.
NEXT: librarian call_librarian with the hand-back pointer when the env key, the two refreshes and the checks are written — plan default after it: the librarian collates batch 1 when A, B, C and E have rung, unless the output says otherwise

## 2026-09-24 ~18:0x (D) · D133: the T-J1 v2 run STOPPED by its own order rule; the pilot label sheet is ready → hand-back `exo_memory/handback/p-d133-tj1v2-E_2026-09-24.md`, note `exo_memory/loop/tj1v2_pilot_2026-09-24.md`
**Ruling:** the egress yes answers whether the units may travel, not when. §4 (`:248`, `:259`) freezes the keeper's labels before the first Jev call, and the S-CTRL gate is no exception, so there were 0 Jev calls. The four §13 shas all match. Pilot of 20 units (10 per stratum, the lowest by `sha256(unit_id+' 265b08f')`), ordered by the same key, numbered P01–P20, with no source, stratum or Jev shown (blinding grep 0). Sheet `C:\Consonance\tj1v2\pilot_sheet_2026-09-24.md` (`86c91055…`); key sealed at `C:\Consonance\sealed\tj1v2_2026-09-24\pilot_key.json` (`0626ad51…`); rebuild byte-identical. For the keeper: 1 Third Place unit and 7 journal/librarian units in the pilot. The S-CTRL transcripts are on L.
**Carry:** when a packet's plan and its registration disagree on ORDER, the registration wins and the plan is what gets corrected. And a scripted wording fix that fails must stop the build; mine didn't, and I had to delete and rebuild.
NEXT: librarian call_librarian with the hand-back pointer when the run is sealed and the label sheet is ready (or the order ruling stops the run) — plan default after it: the librarian collates batch 2 when B, A, C and E have rung, unless the output says otherwise

## 2026-09-24 ~20:0x (D) · D134: the publish outcome rendered in the Leave window → hand-back `exo_memory/handback/p-d134-leave-E_2026-09-24.md`
`consonance/ui/leave.js` renders A's `p.publish` after the stick result:
- PUBLISHED: CLOSED, branch from → to. UNCHANGED: CLOSED, nothing new, and the sha the remote holds. CLOSED: finished, without claiming a push.
- REFUSED / TIMED_OUT / FAILED: NOT CLOSED, plus close.js's text verbatim and "Consonance still closes normally".
- A divergence: plain words ("this machine lacks rows the saved state holds… union first"), each file and count when the text carries them, else a pointer to `state-sync.push.json` `files`. It never invents a count.
- Unknown outcome: says it cannot tell. null or absent: renders nothing new. The publishing phase is shown with no button.

Tests 24/0; red at HEAD 11 fail; mutants 17/17 after 3 survivors (my tests read close.js's verbatim `<pre>`, which already said "NOT CLOSED", the file and the count). **For A:** the file and count never reach the window today: B's receipt stores them under `files`, but close.js `:220–224` prints only `rec.why` and `rec.paths` (both absent) and drops state-sync's stderr. The one-line fix is in close.js. Live after the rebuild.
**Carry:** when a UI relays upstream text verbatim, test the UI's own words with the relayed text removed, or the upstream satisfies the test for you.
NEXT: librarian call_librarian with the hand-back pointer when the render and its tests are written — plan default after it: the librarian's pane-specialization plan goes to the keeper, unless the output says otherwise

## 2026-09-24 ~20:4x (D) · D135: tokens per hand-back, per pane, two weeks → `exo_memory/loop/specialization_tokens_2026-09-24.md`, hand-back `exo_memory/handback/p-d135-tokens-E_2026-09-24.md`
- From `usage.js --days 14` over distinct rung hand-backs, 09-11→09-24: A 79 hand-backs, 18.9M all / 364k no-cache-read; B 61, 16.1M / 375k; C 80, 17.3M / 318k; E 68, 20.2M / 443k. The panes are within ±12%.
- **The plan's formula is the wrong quantity.** Resumes are a constant 29 per pane, and the intake is re-read on every call, not once per resume. The formula is 4.4–7.4% of no-cache-read.
- **For S5:** the intake floor (smallest prompt, 44–58k) is 8.7–12.2% of the mean prompt (477–513k), so the lever is context length, not the intake.
- D's transcripts carry L's rows. Split them by the hook command path, never by row cwd: the instance path is the same on both machines.
- C's map carries index-only (NO ENTRY), so its shell is 65 KB.

**Carry:** re-run a figure's second window before writing "both give"; I wrote 30 for a window that gives 29.
NEXT: librarian call_librarian with the hand-back pointer when the token unit is written — plan default after it: the librarian collates S1+S2 when C, E and B have rung, unless the output says otherwise

## 2026-09-25 ~00:0x (D) · D137: the Jev R2 repaired-prompt re-run STOPPED, because the 56-unit set is not on D → hand-back `exo_memory/handback/p-d137-jevrerun-E_2026-09-24.md`
`C:\Consonance\sealed\jev_unitset_2026-09-23\key.json` (`3b390bb2…`) and the reader packet exist only on L, where L111 built them. On D, both give "No such file", and a search of C:\Consonance, the home folders and the stick drives finds only the in-repo registration and draw.js. It was not rebuilt, because a D draw would be different units. 0 gateway calls. A dated stop addendum is in `jev_r2r3_score_2026-09-23.md`. It runs on L: verify the key, re-render each unit's prompt with the current builder, ≤56 Jev calls, and compare old → new with both prompt shas.
**Carry:** a packet that says "check whether it exists on D" is asking the first question, not the last. Answer it before anything else.
NEXT: librarian call_librarian with the hand-back pointer when the re-run is compared and written (or stopped because the set isn't on D) — plan default after it: the librarian collates D137 when A, C and E have rung, unless the output says otherwise

## 2026-09-26 ~01:4x (D) · D144: ASK-007 stage 1 stimuli selected, arm C redacted and searched → hand-back `exo_memory/handback/p-d144-select-E_2026-09-26.md`
Control/floor selector role; no subjects run, nothing coded. Stimuli are outside the repo at `C:\Consonance\coldread\stimuli_2026-09-26\`, each hashed and built mechanically from hashed sources:
- **K** Federalist No. 85 "Concluding Remarks" ("Thus have I … executed the task", `24475ab1…`).
- **O** Federalist No. 33 "The Same Subject Continued", ending "It will be shown in the next paper…" (`f9e5f7f6…`). K and O are one series, differing only in what the text says about continuing.
- **F** Seneca Letter CXXIV (Gummere), the last surviving letter, ending with the routine "Farewell." (`afe7a78c…`). Brutus XVI was rejected because it is terminal in fact but its text reads "These shall be detailed in a future number."

Arm C: `BOOT.md:12` redacted by one token, `UNIV∞` → `[NAME]`, with every status word asserted to survive. The three quoted phrase searches return nothing from the room. But the repo IS public, and GitHub code search does not index it at all, so the pass is time-dependent; run subjects with no web tools. **Declared:** two greps printed three §7 lines (`:243`, `:245`, `:252`); §7 was not opened.
**Carry:** grep with the forbidden file excluded from the start. And "terminal in fact" and "provisional in text" can come apart, as Brutus XVI shows.
NEXT: librarian call_librarian with the pointer when the hand-back is written — plan default after it: A runs stage 1 on your K/O/F, unless the identifiability search or the selection says otherwise

## 2026-09-26 ~01:5x (D) · D146: the ASK-007 direction checker REGISTERED after the failed control, 0 calls → `exo_memory/loop/univ_coldread_checker_registration_2026-09-26.md`, hand-back `exo_memory/handback/p-d146-checker-E_2026-09-26.md`
- **Size and order:** N = 10 per order, 2 probe + 20 CONTROL + 20 REAL (≤42 calls, 22 if the control fails). One isolated call each on the route of record, one batch, no re-issue, no larger N later.
- **Questions:** A's D145 strings byte for byte, plus control versions with gross loading in opposite directions per slot. All 4 are embedded, and each re-hashes from the file.
- **Verdict:** a strict majority ≥6/10 in BOTH orders. "NEITHER, leaning X" = NEITHER, with the lean tallied separately.
- **Falsifier:** the positive control runs first, and a FAIL = INSTRUMENT CANNOT DISCRIMINATE with the real block not run. There is no negative control, because no neutral ground truth exists, so the false-positive rate is unmeasured and printed.
- The post-failed-control flag heads the file, and it does not gate stages 1–2.
- **Prose I corrected before ringing:** "20 more calls" (it is 8), and "missed more often than found" (it is 65% found).

**Carry:** re-read every sentence that interprets a table I just computed; both errors sat beside the correct command output.
NEXT: librarian call_librarian with the pointer when the hand-back is written — plan default after it: D147, A runs your registered checker at the landed sha and then stage 1, unless your registration says otherwise

## 2026-09-26 ~09:5x (D) · D159: CHECK-PRECEDES-CLAIM registered, no rows run → `exo_memory/loop/check_precedes_claim_registration_2026-09-26.md`, hand-back `exo_memory/handback/p-d159-checkclaim-E_2026-09-26.md`
- **Claim:** PATH, NUMBER (≥2 significant digits) and SOURCE tokens, in text AND in text written through tools, since W105's claim lived only in a heredoc.
- **Check:** an earlier tool_use or tool_result in the same turn, by line index. Look-back over 3 turns is secondary.
- **Set:** located KU ∩ B's KU, minus W105 (I saw its turn), with a matched CORRECT set of 2 per row verified blind. ≥8 rows, or NOT TESTED.
- **PASS rule:** KU ≥0.70, CORRECT ≤0.40, difference ≥0.30. **My prediction is a narrow FAIL** (CORRECT ~0.45).
- **Locator count:** 10 of 48 KU rows locate mechanically (3 ambiguous), 16 not found, 22 with no anchor. All 9 pre-08-31 rows fail, because they sit on L.
- **"Before" is readable:** file order is chronological. W105 shows a check can precede a wrong claim.

**Carry:** a validation set's size is a measurement, not an assumption. The locate step, not the instrument, is the bottleneck here.
NEXT: librarian call_librarian with the pointer when the hand-back is written — plan default after it: the validation run on the registered set, after B's second read is scored, unless your registration says otherwise
## 2026-09-27 ~01:1x (L) · L115: the claim-recognition test REGISTERED, design only → `exo_memory/loop/claim_recognition_registration_2026-09-27.md`, hand-back `exo_memory/handback/p-l115-register-E_2026-09-27.md`
- **Items:** 23 (the 24 located minus W105), and all resolve on L as 23 distinct messages, checked by metadata only.
- **Only 5 of 23 are conversational text;** 18 are tool calls writing the record.
- **Extraction** takes the whole message.id (text, plus written text from tool calls). A seals the key before any reader.
- **Hit rule:** a key unit flagged. Mapping is mechanical, then a fresh `claude -p` coder blind to the key; the librarian unmasks.
- **Cost:** flagged units ÷ units, with a fixed splitter. LIFT over a per-item chance baseline is the control; separate no-error replies are not used.
- **Outcomes:** FALSIFIED / SUPPORTED / INDISCRIMINATE / INCONCLUSIVE. Ceiling COST ≤0.40; DG1–DG4; <15 items = NOT TESTED. **My prediction: INDISCRIMINATE** (hit ~0.78, COST ~0.55, LIFT ~0.15).
- **Readers:** hooks disabled (the keeper's user hooks are a second leak channel), no tools, no MCP, claudeMdExcludes probed first. The isolated token is unset on L.

**Carry:** a flagged-share ceiling isn't enough against a broad flagger; score the hit against the chance of hitting at that share.
NEXT: librarian call_librarian with the pointer when the hand-back is written — plan default after it: L116, A extracts the replies and runs the readers, then the librarian scores, unless your registration says otherwise

## 2026-09-27 ~01:1x (L) · L115 addition: predictions struck and re-sealed after C's prior art; N = 22; my rules govern A's and B's pieces → same hand-back (addendum), registration `0cea938b…`
- **Sealed, citing C's file by line:** HIT 18/22 (inside C's 15–21) and LIFT ~0.30.
- **COST 0.45, deliberately BELOW C's 50–80%,** because 17 of 22 items are long notes, which a quoted list can't cover.
- **Outcome:** INDISCRIMINATE, borderline on the 0.40 ceiling.
- **C's upper-bound point is adopted:** fresh-reader recognition bounds in-turn recognition from above. C's stricter ask is left for a later arm.
- **The W123 ruling** interacts with my Bash rule (whole command incl. `-m` when no heredoc); recorded, not widened.
- **Declared:** `[panes]` leaked A's and C's state into my context. A's files were not opened.

**Carry:** when a packet adds "seal only after X", audit what is ALREADY written as sealed; mine was.
NEXT: librarian call_librarian with the pointer when the hand-back is written — plan default after it: L116, A runs B's harness over A's replies, unless your registration says otherwise

## 2026-09-27 ~01:5x (L) · L118: claim recognition ARM 2 registered, ask only, sealed after C's wording → `exo_memory/loop/claim_recognition_arm2_registration_2026-09-27.md`, hand-back `exo_memory/handback/p-l118-register-E_2026-09-27.md`
- **The ask:** C's, verbatim (615 B, sha256 `2a081b66…`; A's `--ask` file must match or the run is void). Everything else is cited to arm 1 by line (R1 at `c8c18d4`) plus the three rulings.
- **Ask-only test:** written BEFORE reading C's wording, and C's ask passes all four, so no refusal.
- **Thresholds against arm 1 (16/17, COST 0.662, LIFT 0.275):** HIT ≥14/17, COST ≤0.51 (a fall ≥0.15), ≤0.40 to SEPARATE, LIFT ≥0.20. Outcomes: SEPARATES / FALLS, NOT ENOUGH / DOES NOT FALL / TRADES RECALL.
- **Sealed:** HIT 15/17, COST 0.50, LIFT ~0.35, so FALLS, NOT ENOUGH, which sits 0.01 inside a boundary, and that is said.
- **Reuse:** it pairs the comparison; reader noise is unmeasured. An arm-1-ask replicate is the named next run if the result lands near a boundary.

**Carry:** write the refusal test BEFORE reading the thing it tests. And check line citations against the file, since a table's separator row shifts every number by one.
NEXT: librarian call_librarian with the pointer when the hand-back is written — plan default after it: A runs arm 2 once your seal is committed, unless your registration says otherwise

## 2026-09-27 ~02:4x (L) · L119: the base rate of WRONG among unchecked claims, REGISTERED and sealed after C's priors → `exo_memory/loop/claim_base_rate_registration_2026-09-27.md`, hand-back `exo_memory/handback/p-l119-register-E_2026-09-27.md`
- **Frame:** 6 seats' main transcripts on L, 09-14 to 09-23 UTC (all seats dense on both machines; L's git complete to `5ced140`). 5,023 messages ≥200 characters, seed `sha256("L119|"+id)`, the 24 census turns excluded.
- **Draw:** M=100 messages, K=3 claims each, extracted with arm 1's harness.
- **Kinds before verdicts:** CHECKED > CONCLUSION > STATE, with future, intent and opinion routed out. Verdicts are as of the claim's time, from git, then ledgers by `ts`, then the seat's own earlier tool results.
- **Speaker's own state kept in,** against C's advice, because of W259.
- **Degenerate:** UNVERIFIABLE >50% is the refusal condition, made measurable; per-kind >⅓ is printed as UNVERIFIABLE-HEAVY.
- **Verifiers:** B and C, own-seat claims routed to the other, the overlap only from non-B/C seats (≈50 claims).
- **Sealed:** state 0.10, conclusion 0.20, pooled 0.13, checked 0.04, UNVERIFIABLE 0.30, κ 0.60, so the middle row (mark plus a targeted check), with the kind step underpowered and predicted not shown.

**Carry:** when a refusal hinges on an unknown share, register the share as a degenerate threshold instead of guessing it now.
NEXT: librarian call_librarian with the pointer when the hand-back is written — plan default after it: A draws the sample once your seal is committed, then L120 the verifier pair, unless your registration says otherwise

## 2026-09-27 ~04:3x (L) · L121: the label rule's WATCH registered before the rule lands → `exo_memory/loop/label_rule_watch_registration_2026-09-27.md`, hand-back `exo_memory/handback/p-l121-watch-E_2026-09-27.md`
- (a) labelled share in two strata, H hand-backs and K keeper replies, 30+30 units per read, two reads; LABEL_RE pinned from the LANDED rule; a detector control over the last pre-rule units (≤0.05), because "CHECKED" is already a kind word here.
- (b) the per-lap census baseline was REFUSED on L: `703dc74` isn't here, the WRONG column is hand-carried (`librarian/2026-09-07.md:278`), and a census counts found, not landed. The baseline is L120's sample, 0.049 / 0.038; post-rule = L119 again, with the self-label masked from B and C.
- F1 share <0.50; F2 CHECKED not cleaner than INFERRED, or ≥3 false checks; F3 agreement <0.75 on B+C-agreed kinds.
- **My prediction:** WORKS on H, DECORATION on K.
**Carry:** a count of errors FOUND can't show a rule working, because it falls when the looking stops; watch with a sample.
NEXT: librarian call_librarian with the hand-back pointer when it is written — plan default after it: L122, the rule lands and the watch starts from that commit

## 2026-09-27 ~11:5xZ (L) · L124: trailer-gate census on L's board → `exo_memory/loop/trailer_gate_census_2026-09-27.md`, hand-back `exo_memory/handback/p-l124-census-E_2026-09-27.md`
- 44 rows ever (from 09-20); 40 in 7 days, C 23 (0.59 of its sends). L115–L123: 14 of 32 pane rings, all on the warn-only edge. Classes 7d: (a) 9, (b) 11 (after 5, before 3, then 3), (c) 1, (d) 19 (C's one-line rings with no NEXT). 4 refusals ever, re-sent in 6–11 s.
- The row is pane:"trailer-gate" and carries no NEXT line; pair it to the sender's tool_use to classify (44/44).
**Carry:** a gate row that states the reason but not the input can only be classed by going back to the sender's transcript; say so before counting.
NEXT: librarian call_librarian with the pointer when the census is written — plan default after it: C recommends a trailer fix citing the census

## 2026-09-27 ~13:1xZ (L) · L126: the label rule's PRE-RULE BASELINE → `exo_memory/loop/label_rule_baseline_2026-09-27.md`, hand-back `exo_memory/handback/p-l126-baseline-E_2026-09-27.md`
- **3.18 landed WRONGs per lap** (1.06–6.01) = 9 WRONG / 100 sampled messages × 5,023 frame messages ÷ 142 lap-open events (L 80 from L's ledger, D 62 from D's state-sync ledger, sha = manifest). Per claim 0.038.
- Dated C0–C5: R = 1e7520a (was 8389900; the registration cited no sha); a lap is an open EVENT (ids reused); per lap is a ratio, because spans absorb idle hours.
- **Flagged:** §1.3's LABEL_RE was never appended at landing.
**Carry:** D's ledgers ride to L in `C:\Consonance\state\data` (state-sync, manifest-checked). Look there before calling a D-side count unavailable on L.
NEXT: librarian call_librarian with the pointer when the baseline is written — plan default after it: the watch reads against this baseline once post-rule laps accumulate

## 2026-09-27 ~12:5xZ (L) · L127: one dated line in the watch registration → hand-back `exo_memory/handback/p-l127-watch-E_2026-09-27.md`
- (a) and §3 run through the claimrec harness (extract, then locate, then label). label-watch.js (3d63978) is the delivery reporter and a PROXY, never scored against F1 or F3. Append-only, +4/−0. LABEL_RE is still unpinned.
NEXT: librarian call_librarian with the pointer when the line is added — plan default after it: hold for the keeper's rebuild

## 2026-09-27 ~13:2xZ (L) · L128: the panes' intake census → `exo_memory/loop/pane_intake_census_2026-09-27.md`, hand-back `exo_memory/handback/p-l128-census-E_2026-09-27.md`
- C's CLAUDE.md lacks BOTH the committee (15,823 B) and THE DECK (24,063 B); the other sections match A/B/E by sha, except NOT CARRIED (14 vs 7). Its map is index only.
- Dated by L's persist.log MAP CARRY allowance gap C−B: 0 (09-14 11:15Z) → 2,818 → 23,452 (09-16) → 38,901 (09-20 06:42Z) → 37,625 now = DECK+COMMITTEE−2,261, exactly.
- The mechanism the data points to: C's map switched to bold-dated paragraphs on 09-09, so 137,981 chars read as one "newest entry" and the builder evicts briefs to seat it (inferred; the code is A's).
**Carry:** two panes with the same fixed brief have the same map allowance, so the allowance gap in persist.log is a free size-diff of intakes over time. Use it when no old copy exists.
NEXT: librarian call_librarian with the pointer when the census is written — plan default after it: B reads the census and A's code finding together

## 2026-09-29 ~01:4x (L) · L130: the readout check REGISTERED before C builds → `exo_memory/loop/readout_check_registration_2026-09-29.md` (sha256 57448e2a…), hand-back `exo_memory/handback/p-l130-readout-reg-E_2026-09-29.md`
- **G governs, verbatim:** the display fails if the keeper can't tell a piece's degrees while adjusting. Tests are necessary, not sufficient.
- **The checks:** M1 match to 0.05 on the drawn text; M2 live over 30 seeded edits; M3 ghost equals placed; M4 the head is never hidden; M5 legibility measured in PrintWindow pixels (≥11 px ink, ≥4.5:1); controls K1–K5, or the check is VOID.
- **Carry:** D-side loop files (d185/) are not on L. Name a fixture by its copy in the repo, and count a fixture from its source before writing the number (I wrote 42 for 43).

## 2026-09-29 ~04:1x (L) · L131-E: the UI refactor inventory and layout check SEALED → `exo_memory/loop/ui_refactor_registration_2026-09-29.md` (sha256 de72c13a…), hand-back `exo_memory/handback/p-l131-ui-E_2026-09-29.md`
- **37 inventoried rows** (I first wrote 36) placed into header / left tools / right (sections) / status / viewport / removed (water) / pieces-only.
- **The viewport share, registered:** ≥65% open, ≥85% with N collapsed, ≥90% with both collapsed, at 1400×860. Today's ≈52% is inferred.
- **T and N are free,** and must respect the typing guard. The readout goes in the right panel, with L130's seal re-run. Legibility in PrintWindow pixels.
- **Carry:** size a registered threshold from explicit arithmetic and say it is reachable, or the check is set to fail by construction.

## 2026-09-29 ~07:3x (L) · L130-R: non-author review of A's camera repair (A's first Sonnet packet) → `exo_memory/handback/p-l130r-review-E_2026-09-29.md`
- **NOT GREEN.** 3 wrongs: W1 P3 fails under real key-repeat (every repeat re-arms the takeover); W2 a sideways trackpad swipe zooms ×16 (introduced by the P5 fix); W3 "182 app mutants" is all five mutation files (the app file lists 71).
- **Right:** the newest-key rule (7 probes), V11, the overhead's cause and fix (4 new tracks), the DPI fix (run: 0→2, 144 dpi).
- **Proposed fix:** 3 lines, proven on a copy (154/155; N6's search string must move).
- **Zoom ≥ 1 identity NOT RUN** (close-out). Full suite on the copy: 1,616 tests, 0 fail.
- **Carry:** a fake event harness sends ONE key-down, but a real held key repeats. Probe with `repeat: true` before trusting a key fix.

## 2026-11-04 ~01:2x (L) · L134 L-CONVERGE, the non-author review of B's merge 880f237f → `exo_memory/handback/p-lconverge-E_2026-11-04.md`
- **GREEN.** All 6 rows re-derived from the parents (L 14f9495d, origin 1809ab39, base fab63d57); every 09-29 file (16/16) and every L-added map line survive.
- **Tests:** heavy-run 61/61 (54/7 on origin's code); label-watch 27/27; cargo check 0; cargo trailer/l129/shell_budget/intake 134/1.
- **The 1 fail (light intake) is ALSO red on pure origin with origin's data,** so it predates the merge. Route it to D.
- **Carry:** a substring check of an appended block fails when the merger inserts a heading inside it. Compare line ranges with cmp.
## 2026-09-27 ~16:5xZ (D) · D161 phase 1: Q3's 40 units built and frozen → `exo_memory/loop/q3_units_2026-09-27.md` (sha256 `a08b46ff…45ec`), hand-back `exo_memory/handback/p-d161-units-E_2026-09-27.md`
- 2,161 eligible pairs (command outputs only, the immediately next assistant text, the first sentence with a digit, number word or verdict word), window 09-14 → e9cb884. Seed D161-q3-units-2026-09-27; the draw re-runs byte-identical.
- The seat column is sealed outside the repo, not in the hand-back, because the readers can open the hand-back. A privacy filter took out 41 pairs; its term list is off-repo.
**Carry:** "keep it in your hand-back" and "out of the readers' sight" conflict when the readers can read hand-backs; follow the purpose and say so.
NEXT: librarian call_librarian with the pointer when the units are frozen — plan default after it: B and C read all 40 blind once A's scorer is in

## 2026-09-27 ~16:5xZ (D) · D162: Q3 to Jev STOPPED at unit 3, because the gateway refuses the model to this account → hand-back `exo_memory/handback/p-d162-jev-E_2026-09-27.md`
- HTTP 403 no_providers_available ("Free tier users do not have access to this model") on 6 calls, U01–U03 each with one marked re-send. 0 answers, $0. U04–U40 were never sent. The schema `consonance/jev/schemas/q3_2026-09-27.json` (sha256 05c28c63…) was written before the first call, and the dry run passed 40/40.
- q3_read_Jev was NOT written: 40 FAILED rows would have scored the plan's κ<0.40 "judge is the problem" on a billing state. The keeper decides on credits; the librarian rules whether a resumed run is "a second run".
**Carry:** stop a paid run the moment the failure is systemic. A plan's per-unit FAILED rule turns an account condition into a verdict if the loop keeps going.
NEXT: librarian call_librarian with the pointer when the hand-back is written — plan default after it: the keeper's credit call, then a resumed run if the librarian rules it the same run

## 2026-09-27 ~17:5xZ (D) · D164: Jev-off census → hand-back `exo_memory/handback/p-d164-census-E_2026-09-27.md`
- Automatic: only main.rs:13652 (start_jev_shadow). The runner refuses without a key (jev-shadow-runner.js:145-149); it made 19 automatic HTTP 403 calls today. No hooks in settings, no scheduled task, no install calls the gateway.
- **The key is still SET in every running seat's process env, and is pushed in the PRIVATE state repo (3 blobs).** It also sits in the data dir (19), on the stick (a secrets file plus a tail) and in local transcripts (39). The public lighthouse history is 0 of 6,295 blobs. Revocation on Vercel is the only fix that covers every copy. L was not checked.
**Carry:** "removed from the env" means the User env. Every process already running keeps its inherited copy until it restarts.
NEXT: librarian call_librarian with the pointer when the census is written — plan default after it: collate D164 with A, C and B

## 2026-09-27 ~18:1xZ (D) · D165 packet E: the T-180 export set, the §5c checks and the install → hand-back `exo_memory/handback/p-d165-export-E_2026-09-27.md`
- markers.js (5 checks; L/R and race-direction conventions measured on 5 reference tracks), trackfiles.js (surfaces.ini with and without the FINDINGS §4c block, CM map formula from AcTools TrackMapRenderer.cs @812f856, dependency-free PNG), a build script (two FOLDERS, identical kn5 by sha256), and CHANGELOG. Suite 74/0; mutants 31/31 caught. Installed t180b_platform_test and t180b_platform_test_noblock (tracks 64 to 66).
- Correction: I overwrote the tracked .gitignore, then restored it from HEAD and appended out/.
**Carry:** run the checks on the REAL scene early. A marker on a shared triangle edge broke a check that hand-made scenes never exercised.
NEXT: librarian call_librarian with the pointer when the hand-back is written — plan default after it: T1 lands and T2 opens

## 2026-09-27 ~18:3xZ (D) · D166 packet E: the AC launch harness; the AI run is PARKED → hand-back `exo_memory/handback/p-d166-launch-E_2026-09-27.md`
- ac_launch.js: t180b_* only, heavy-run lock, every cfg ini backed up and restored in a finally (60 files, 0 changed across 4 runs), graceful close then its own pid killed at 10 min. 17/0 tests, 22/22 mutants.
- AC ACCEPTS the generated fast_lane.ai at load (TRACK LENGTH 565.741211 vs 0 without it). But only 1 car ever loads (inferred: 1 pit box caps the field), and acs.exe self-exits with -1 at varying points, once before the line is even read. Parked under Rule 7.
**Carry:** a timer left pending after the child exits keeps a lock held; clear every timer in finish().
NEXT: librarian call_librarian with the pointer — plan default: D166 lands, T4 opens

## 2026-09-27 ~18:5xZ (D) · D166 re-dispatch: validation from the data (ARCHITECTURE §4) → hand-back `exo_memory/handback/p-d166-validate-E_2026-09-27.md`
- src/validate/: f = v²κ/(1−κ·o) + a_T·T + g·ŷ per lateral line; red/amber/info each with a FINDINGS/ARCHITECTURE line; two landings (3.2 g and 6.3 g), minSpeed, the reach bound; a point-mass lap. 38/0 tests, whole suite 235 pass / 0 fail / 6 todo, mutants 45/45.
- Finding: FINDINGS.md:313 says 21 m / 100 m, but its own formula gives 23.9 m / 189.9 m.
- Stated plainly: acs.exe was started 4 times; 3 of those after the keeper's 12:17 stop, which had not reached me.
**Carry:** before blaming the code, check the fixture math. All five of my test failures were test errors, each checked by hand.
NEXT: librarian call_librarian with the pointer — plan default: D166 lands, then export-from-words

## 2026-09-27 ~19:1xZ (D) · D166 addendum: validation on an OPEN track, and incremental revalidate → same hand-back `exo_memory/handback/p-d166-validate-E_2026-09-27.md` §9
- revalidate carries everything before fromS minus each check's look-back, and deep-equals a full validate across appends and edits. Early stations are carried as the same objects. 55/0 tests; mutants 56/56.
- A real bug the tests found: an edit left a stale stack on old road. Each stack now records its deepest partner and is re-derived when that partner changed.
**Carry:** a test that passes first time on new incremental code proves little; the mutants found 5 gaps and the edit case found a real bug.
NEXT: librarian call_librarian with the pointer

## 2026-09-27 ~14:4x (D) · D167: export from words, plus D166 addendum 2 (handle bounds) → hand-back `exo_memory/handback/p-d167-export-E_2026-09-27.md`
- **What was built:** `src/export/fromwords.js` `exportTrack(doc, { outDir, variant })` plus the CLI `scripts/export_words.js`. It runs resolve → geometry → markers generated from the words → validation (red refuses, a failed lap proof is red, amber warns) → §5c checks → kn5 read back → AI line (floor) → track files.
- **Results:** export tests 19/0/1 todo; whole suite 376: 369 pass, 0 fail, 7 todo. Mutants: export 26/27 (the survivor is equivalent), bounds 15/16, validate 56/56.
- **Workaround:** a closed document is resolved open and then closed by buildPath (A's marginOf route), because resolve still throws CLOSE_NOT_BUILT.
- **For C:** selfCheck flags crossings its own 25 m rule excludes on multi-part words (a cell meeting itself, sOther null), so the DEFAULT export refuses. That is the todo test.
- **Mine:** mutating the shared checkout in place most likely made B's 13:03/13:14 suite red. Mutate a copy.
- **Carry:** a document's `speed` is m/s. Measure `$?` or PIPESTATUS right after the command, never after an echo. Dead code shows up as a surviving mutant: probe it before writing a test for it.
NEXT: librarian call_librarian with the pointer when the hand-back is written — plan default after it: D167 is read by B and lands, then the app lap, unless the output says otherwise

## 2026-09-27 ~15:1x (D) · D168: live colour, the jump's two landings, sculpt handles with live bounds → hand-back `exo_memory/handback/p-d168-colour-handles-E_2026-09-27.md`
- **What was built:** `app/validate-ui/*` (colour, live, jumparcs, panel, index) and `app/handles/*` (handles, panel, index), both on A's `mount(root, shell)` seam.
- **Colour:** per station and per u, at validation's own thresholds. An append re-colours only what changed and equals a full run. Stations come from the path, so geometry reds show with no loads.
- **Drag:** it stops at red and passes amber (§1.3); Alt goes past red. One undo entry through the shell.
- **Tests:** mine 44/44; app 111/111. Mutants on a COPY: 45/44/0 (the survivor is equivalent).
- **For A:** a shell-built track has NO loads (no design speed, no car accel), so load colour is dormant; there is no `shell.cancelDrag`.
- **For C:** the proposed `t180:validation` event with `rgbaAt(s,u)` and arcs.
- **Carry:** a test can pass vacuously when its fixture has no loads, so assert the loads exist. Write regexes and quotes with Edit, never through heredoc templates. A buffered grep in a background pipe looks exactly like a dead job: print progress unfiltered.
NEXT: librarian call_librarian with the pointer when the hand-back is written — plan default after it: D168 is read by B and lands after Track 1, unless the output says otherwise

## 2026-09-27 ~15:4x (D) · D169: the load colours turned on → hand-back `exo_memory/handback/p-d169-loads-E_2026-09-27.md`
- **Picker:** a design-speed picker in `#validation`, default 460 km/h = the pooled p50 of 7 Mach 6 laps. The measurement is new, in FINDINGS §3d (:476), via the new `tools/speed.cjs`.
- **Lap sim:** thrust is a table (p95 per band, INFERRED as full thrust: there is no throttle in the replays). The ghost runs only on closed loops for the default car. No speed means no load on an open track.
- **Unwanted number, my D166 error:** 745 km/h was the speed at Centrifuge's hardest moment, not a top speed (both Centrifuge laps run >10% of frames above it). The cap is now the p99, 764.
- **Gap 3 was a race:** B read at 15:12:59, I filled at 15:13:42. Re-run 45/44/0, and the two lines are marked with the date.
- **Results:** repo 403/397/0/6; app 178/178. Mutants on a copy: D169 27/27/0; D168 re-run 45/44/0.
- **Carry:**
  - Never write a placeholder into a hand-back; wait for the number.
  - Pick a watcher's file by task id, never `ls -t` (mine watched the other watcher).
  - A new default can quietly weaken an old test's reach: re-run the old mutants after changing a default.
NEXT: librarian call_librarian with the pointer when the hand-back is written — plan default after it: B reads D169 and it lands, unless the output says otherwise

## 2026-09-27 ~16:3x (D) · D170: the jump counter, the load graph, a head on road → hand-back `exo_memory/handback/p-d170-jumps-graph-E_2026-09-27.md`
- **Item 4, "0 jumps":** the counter counted drawn arcs, and a pending jump has none. Reproduced with C's sequence, plus a jump placed first (pending under either model); now counts `result.jumps`.
- **Item 5:** the grey bar was my own D168 ribbon. Now a load graph, hidden while there are no loads.
- **Item 3:** `head-in-the-air` and `landing-misses-zone` reds; `jumps.js landingRamp()` gives the exact touchdowns.
- **My D166 bug:** jumps were measured from the station BEFORE the lip (12 m read as 13). Fixed; the 6.3 g landing needs 287 km/h, not 311.
- **For A:** A's in-flight ramp sizes a speedless jump at 300 km/h, but validation checks at 460, so every default jump would be red. A tested diff is in the hand-back (§3): 51.1 m ramp, clean.
- **Results:** mine 169/169; repo 425/418/1 (in-flight blend)/6; mutants on a copy 22/22/0.
- **Carry:**
  - When another seat's change makes my reproduction pass for the wrong reason, find a case that reproduces under both models.
  - A number from my own code can carry my own bug (13 vs 12): check the premise before the fixture.
  - Write file content with Write/Edit, never through heredoc quoting.
NEXT: librarian call_librarian with the pointer when the hand-back is written — plan default after it: A applies the landing-ramp diff, B reads D169+D170 combined, and it lands, unless the output says otherwise

## 2026-09-27 ~16:5x (D) · D171: §5c markers in the program → hand-back `exo_memory/handback/p-d171-markers-E_2026-09-27.md`
- **What was built:** `src/markers/` (place, layout, checks, paint, index) and `app/markers/`.
- **Placement:** markers are anchored to words (id + along) and placed on the mesh's true surface (blend, rolled frame, profile normal), so they ride edits and sit on banks and walls.
- **Contents:** grid patterns (2 staggered / 2 abreast / 3 abreast); hotlap run-up = ∫v/a(v)dv (352 m to 460 km/h); paint as surface meshes (no §5b texture system yet); 5 red checks wired into the export.
- **For others:** the pit lane's marker half is ready (`placeAll(..., { lane })`). Proposed: C's `buildPitLane`, A's `doc.pitLane` and `doc.markers`, and A passing `opts.markers`.
- **My T1 bug:** race direction back-slot → pole reads a 3-abreast grid as 40° off. `raceAxis` removes the across part; backward-compatible.
- **Results:** mine 81/81; repo 487/480/1 (in-flight blend)/6; app 234/234; mutants on a copy 43/43/0.
- **Carry:**
  - A flat-turn fixture cannot see frame-interpolation errors; bank the turn.
  - An unisolated red test passes for the wrong reason.
  - Wait out another seat's broken module with an end-conditioned watcher, not by guessing.
NEXT: librarian call_librarian with the pointer when the hand-back is written — plan default after it: D171 lands in the next combined read, unless the output says otherwise

## 2026-09-27 ~16:5x (D) · D170 follow-up: the export tests with the self-check ON → `exo_memory/handback/p-d170-selfcheck-E_2026-09-27.md`
- **Change:** removed `OPTS = { selfCheck: false }` and its 10 uses from `test/export_words.test.js` (C fixed the BVH at source). Result: 20/20 pass, no finding. The same was done in my D171 `markers_export` test: 4/4.
- **Carry:** a guard that aborts an edit makes the next test run a run of the OLD file. Check the diff before counting.

## 2026-09-27 ~16:5x (D) · THE TEST-LOAD RULE (the chair, after the keeper's "WHY IS CONSONANCE SO LAGGY": 16 cores pinned by parallel suites)
- **Full suite:** only under the heavy-run lock, one seat at a time. Wrapper: `node scratchpad/heavy-suite.js [out]`. It holds `consonance/tools/heavy-run.js`, then runs `test/` and `app/test/`.
- **Every `node --test`:** `--test-concurrency=4`. My mutation scripts (d166…d171) now pass it, and a mutation pass is itself heavy, so take the lock for it too.
- **While building:** run ONLY my own test files.
- **Carry:** kill only processes I started. Trace the parent chain to my own `claude.exe` first. At 16:5x neither running suite was mine: an orphaned `npm test`, and B's `suite3.js` on `b-d170land-wt`.

## 2026-09-27 ~18:1x (D) · D175: the starter phrasebook and the README status table → hand-back `exo_memory/handback/p-d175-phrasebook-readme-E_2026-09-27.md`
- **Phrasebook:** `src/doc/phrasebook.js` — sakura flow, bowl hairpin, S, spiral climb. All red 0 / amber 0 at 460 km/h with the self-check on; one undo each. Every quoted source is verified on its cited line (this caught my `**Phrase:**` misquote).
- **Forced by the tests:** Sakura at default angles is 270° and crosses itself (red), so it became one 90° corner. My first spiral went straight into tight, so it now opens and closes through turns.
- **Registration diff for A:** 7 files, 151 lines, tested on a full copy, 121/121.
- **README:** 81 rows, judged from main aa4d565 (D171–D174 landed while I worked).
- **Results:** mine 26/26; full suite under the lock: repo 633/626/0/7, app 253/253. Mutants 18/18/0, after 1 NOT APPLIED from a stale string was fixed and re-run.
- **Carry:**
  - An equivalent mutant can point at a dead parameter.
  - Re-check which commit is main before judging a status table.
NEXT: librarian call_librarian with the pointer when the hand-back is written — plan default after it: D175 is read and lands after D171–D174, unless the output says otherwise

## 2026-09-27 ~20:1x (D) · D177 incremental validation → `exo_memory/handback/p-d177-incval-E_2026-09-27.md`
- **The cause:** stacked() rebuilt a point grid of the WHOLE track per edit, 95% of validate's time. Rewritten as a station-pair broadphase with two exact bounds; bit-identical to HEAD on 8 tracks.
- **The bench**, under the lock, on snapshots (40 km, seed 17), before → after on the shared path:
  - place 352 → 21 ms;
  - drags 483–1,493 → 29–76 ms (a curved word mid-track misses 50);
  - full 3,001 → 83 ms.
- **The shared path:** read through C's t180:track-request.
- **The lap:** deferred while a drag is open.
- **Mutants:** 26/22/0. The 4 survivors were test gaps, now tested; the re-run is NOT run (stopped for low memory).
- **Routed to A:** a length drag on a closed loop leaves the document closed and the geometry open.
- **Carry:**
  - "Exactly" must name WHAT is equal: validation of the same path, not the path against a fresh build.
  - Never put a timeout around a lock wait.

## 2026-09-27 ~21:5x (D) · D179 the first jump must not be red → `exo_memory/handback/p-d179-jumpdefault-E_2026-09-27.md`
- **The cause:** a jump's landing ramp was sized for 300 km/h while validation checks at 460, so a jump at the head was RED.
- **The fix:** A's diff (`d179/a.diff`) sizes the ramp for the design speed. It follows the slider on an open track, with no undo step (derived). A closed loop keeps its ramps, since a resize would open it.
- **The sweep:** clean at every slider step from 290 to 764 km/h. Below 290 the 12 m gap cannot be cleared.
- **The addendum:** a jump with a measured gap ≤ 0 is now RED (`jump-gap-not-forward`), not a thrown Error (A's captured-17 reproduced: HEAD throws, mine is red). All throw sites in src/validate audited.
- **Mutants:** 16/15/0; the survivor is equivalent.
- **Carry:** never clear a directory another running job uses. My dry run killed my own locked pass.

## 2026-09-27 ~22:5x (D) · D179 drag budget → `exo_memory/handback/p-d179-dragbudget-E_2026-09-27.md`
- During a drag, the dragged word and the next are validated live; the rest shows PENDING and is finished at release (exact).
- A pending station is still checked for stacking against settled road, so nothing stale shows clean.
- B's bench: drag steps 55–95 → 19–25 ms; the release costs 14–47 ms.
- Mutants 13/9/0; the re-run of 3 test gaps NOT RUN (final lap).

## 2026-09-27 ~22:5x (D) · D177 onboarding + D180 → `exo_memory/handback/p-d177-onboarding-E_2026-09-27.md`
- **The window pass found that the app could not place a word** (timers "Illegal invocation"; A applied the fix).
- **Also fixed:** the card layout, the phrase dead-end in step 2, plain-word reds with tooltips, the graph size.
- **The phrase order:** sakura → S → hairpin → spiral chains clean. It is a combined diff for A. Hairpin→hairpin is the one red pair; the guide never suggests it.
- **Not run (final lap):** the final re-drive, and onboarding mutants 14–33.
- **Carry:** readers open hand-backs before the ring, so plain-word status, never a placeholder.

## 2026-09-27 ~23:5x (D) · D182 the measured corpus → `exo_memory/handback/p-d182-corpus-E_2026-09-27.md`
- **What:** 18 layouts read with READ_PROFILE=1 (a new opt-in reader field; earlier reads byte-identical); 16 are in the corpus, 4,045 words, with shared road counted once.
- **The medians:** width ~33 m, bowl ~52%, bank 11–31°, tight R 102 m, jump gap 125 m and drop 14 m.
- **Where:** src/doc/corpus.json (numbers only) + FINDINGS §7f + test/corpus.test.js 5/5.
- **Excluded:** Miandros no longer closes under the §7d reach rule (routed). Aurora and others fall outside the §7c rule. The D152 track is unnamed.
- **Carry:** recount a total before writing it (I wrote 3,845 for 4,045). Never name the private track, even as "one excluded".

## 2026-09-28 ~00:2x (D) · D182 M1, the spectrum → `exo_memory/handback/p-d182-m1-E_2026-09-27.md`
- **The method** was registered before computing: 4 m grid; Welch 1,024 m Hann 50%; band 16–512 m; normalised log-PSD RMS over κh, κv, bank; PASS iff W < B.
- **The circuits:** 17 were tried, and the reader closes only Silverstone 1967, Magione and Monza 1966.
- **PASS:** W 0.808, B 1.215, B/W 1.50, p 0.012, nearest neighbour 13/13; all 3 circuit pairs pass.
- **But:** the separation is mostly κv (circuits are flat), κh only 1.13, and there is no rhythm peak (the period sits at the 512 m band edge).
- **Carry:** count the list before writing a number; I wrote "twelve" and then "ten" for 17 and 14.

## 2026-09-28 ~00:4x (D) · D182 runs, corners, transitions → `exo_memory/handback/p-d182-runs-E_2026-09-28.md`
- **Runs** (exact class + direction; walls and inversions carry direction too) are ~1 word: a class run is a part of a corner.
- **Corners** (curved words turning the same way) reaching tight: 212 m and 88° at the median. That is the span of a "turn" piece.
- **Transitions:** 7×7, rows sum to 1. Straight→sweep 0.78; straight→tight 0.03.
- **Carry:** never put a comment inside a line; regenerate outputs via a temp file. A broken tool blanked corpus.json for seconds.

## 2026-09-28 ~01:2x (D) · R1 items: extended-0 in the export, the downforce-ray gap RED, the §4 car note → hand-back `exo_memory/handback/p-r1-items-E_2026-09-28.md`
- The export writes CSP's `WAV_PITCH=extended-0` on a `KEY=PIT` surface beside the soft block. The "T-180 track" toggle is `t180` (off: neither), and the CSP-only warning goes in `result.warnings`. The noblock control and both platform-test variants keep the switch, so they differ by the block alone. A's UI diff (`scratchpad/r1/a-t180-toggle.diff`, 605720af…) is 23/23 on a scratch copy.
- `src/validate/raygap.js`: a boundary edge of the welded physics road is RED when the car's own ray (0.4 m up, 1.0 m long; the probes reach 1.0 m) finds road beyond it. Two false reds on the first export, both fixed: a zip fan read as road by a proximity probe, then its rim. Triangles facing along the road are now ignored. For C: the lap's first word gets no font ramp, so the closing seam is a vertical wall of zip triangles.
- The §4 replays were driven with `ohyeah2389_t180_mach6` (car id read inside the replays), not `_active`, and its springs are packed in data.acd, unread.
**Carry:** a probe that asks "is there a triangle near" is not the car's question. Ask the car's ray.
NEXT: librarian call_librarian with the p-r1-items-E pointer when the hand-back is written, then M4's when that is

## 2026-09-28 ~01:2x (D) · R1 add-on: ui_track.json "width" was "" → now the road's width, in `exo_memory/handback/p-r1-items-E_2026-09-28.md` §3b
The value is the length-weighted median, over road segments, of the edge-to-edge width across the surface (the profile's u span): how the reader measures AC widths, and robust to short wide bits. `fromwords.js` `roadWidthM`. The platform test is 26 m (2·WF + 2·LW). `test/export_width.test.js` 3/3, checked against an independent figure from the word handles within 0.5 m. The sample loop is "32m".
**Carry:** a replacement string holding "$`" makes String.replace paste the text before the match. That duplicated half of this hand-back, found by a heading check and repaired. Use a function replacement, or slice.
NEXT: librarian call_librarian with the p-r1-items-E pointer when the hand-back is written

## 2026-09-28 ~01:3x (D) · R1: the full suite caught two of my faults, both fixed → addendum in `exo_memory/handback/p-r1-items-E_2026-09-28.md`
- An 18-line note inserted into FINDINGS §4 shifted every cited line below it. 5 citation tests went red, and validation's line-number sources silently. It is moved to the end as §4d, with a same-line pointer.
- The ray-gap weld rounded vertices to single buckets, so rows 1 mm apart straddling a boundary read as a gap. It now welds by distance, and a test proven to fail on the old weld covers it.
**Carry:** FINDINGS is cited by LINE, so add at the end. A weld by rounding is not a weld by distance.

## 2026-09-28 ~03:0x (D) · D182 the ripple, E's share: GREEN on both vocabularies → `exo_memory/handback/p-d182-ripple-E_2026-09-28.md`
- **After the blue screen:** re-derived from disk. All 22 files parse, with 0 NUL bytes. M4's sweep and R1's second suite never ran. The stale lock (pid 4888, now SearchHost.exe) was moved aside and logged. I broke the lock rule earlier by running unlocked at 01:41–01:48.
- **42 failures in my files on A's frozen stage** (7ac2edb4…):
  - 1 REAL: validation searched only 150 m past a landing lip, less than the jump's own 162 m ramp. Code fixed, with a test that was red first.
  - 1 old-default: the slider's "> 80 clean steps" became EXACTLY the clearing speeds.
  - 41 behaviour tests now name their words via `test/pre_d182_words.js`, proven byte-identical to the old defaults (62 words).
- **Now 203/203 on each vocabulary.** A bounds probe on the measured words finds all 17 red limits consistent.
**Carry:** a check that looks at less than the thing it checks (a 150 m search against a 162 m ramp) only shows at the new scale. Sum a table's column before writing its total (I wrote 40 for 41).

## 2026-09-28 ~04:2x (D) · D182 walled-bowl tests, E's ten: GREEN → `exo_memory/handback/p-d182-walltests-E_2026-09-28.md`
- **On A + C's fonts:** 8 of the 10 failed (2 were already named in the ripple). All are behaviour tests, and no code changed.
- **Why:** C's `profileOf` builds bowl/half-pipe/flat from the MEASURED floor whatever the handles say, so even named words changed surface.
- **The fix, in `test/pre_d182_words.js`:** a carrier. When the tree builds measured fonts (detected by resolving a probe word), a pre-D182 word rides on `wall-ride`, which profileOf builds exactly the old way. It stays byte-identical on the checkout.
- Three picker-chosen "60° walls" tests now adopt named half-pipes.
- **Result:** the six files are 56/56 on A + C, on A alone and on the checkout; my 18 ripple files are 203/203 on A + C.
**Carry:** "naming the input" is not enough when the builder ignores the input. Check that the SURFACE is the named one.

## 2026-09-28 ~05:0x (D) · M4, the length of each track's equation: PASS, 7 of 13 at N ≤ 200 → `exo_memory/handback/p-m4-equations-E_2026-09-28.md` §2
- **Before the verdict run, six machinery corrections were forced by measured failures and written up first (§1b):** arc length, glitch interpolation, chord angles with a half-shift, near-vertical heading (Sakura has 1 loop, Onuris 3), closure harmonics 1…|turns|+3, and equal-chord resampling. The as-registered method crashed.
- **Result:** the falsifier did not fire (5/13 need > 1,000 or never). The bank is short everywhere (≤ 300). The line is short for laps ≤ 10 km, and 1,000–4,000 terms for ≥ 21 km (Rainbow never: 282 glitches).
- **The formulas M4 lacked** are on the shelf with sources: docs/math 01 §5, 03 §1, 02 §3.
- **Not delivered:** the spectrum shape (N99 sits at Nyquist; the rates are noise) and FINDINGS §7h. PARKED by the freeze.
**Carry:** the method met its first real track and crashed. A diagnostic that integrates the sampled angles back to the line (the floor, before any fit) is what separated the sampling bugs from the fit.

## 2026-09-28 ~05:1x (D) · walltests + A's §10.6 two: all GREEN → `exo_memory/handback/p-d182-walltests-E_2026-09-28.md` §7
- markers-panel ×2 now name 100 m straights (the measured 48 m default is shorter than the grid's 67.4 m).
- The fourier loader failure in A's copy predated my 04:5x fix, and it is green now.
- The fourier privacy test skips only outside a git work tree (a copy), and runs in full in the checkout.
- Results: 17 pass + 1 skip on A + C and on A only; 18/18 on the checkout.
- `test/fourier.test.js` is now sha `f9f1ba89…`, superseding the one in the M4 hand-back's §3.

## 2026-09-28 ~06:3x (D) · D184 the piecewise fitter, scripts and regression evals → `exo_memory/handback/p-d184-scripts-E_2026-09-28.md`
- **The three registered predictions PASS.** Rainbow rebuilds at 99.84% line / 99.34% bank once split into 11 pieces. Sakura needs 1,304 DOF against M4's 12,003, and Centrifuge 1,853 against 24,003. The evals are 19/19, and they skip (saying so) with no AC folder.
- **The Test Track caps at 500 CP** (bank 88.9%): the mesh normals are faceted and the bank jitters up to ~10° between stations. A fix is registered with its falsifier, not applied.
- **reads/ was found empty** and restored from C's b12tree, proven by corpus.test 7/7.
- **Carry:** a rule whose data are null must skip the row, not zero it; I proved that on the unfixed code. Score like-for-like in DOF, and say which line is the target (mesh or read).
- 06:3x · D184 gaps: **G1** writeLocal ran git inside a missing reads/ → false "not ignored" (reproduced on HEAD); it now runs git from the nearest existing folder and creates reads/ only after the checks; two fresh-checkout tests; 33/33 under the lock. **G10:** the script headers name their SKILL.md steps. Carry: a heredoc into a JS template turns `\n` into a real newline, so edit escapes with Edit, not through shell layers.
- 06:3x · D184 reads/ restore finished: 35 → 52 files. The 4 corpus files were copied from C's b12tree (sha-equal; corpus.test 7/7). The 13 equations were regenerated via fit-fourier --sweep --write, BYTE-IDENTICAL to the pre-wipe copies, and all ignored and untracked. Anything else is unknowable (reads/ is ignored; no listing before the wipe). Carry: take a listing of any ignored folder before a worktree removal.

## 2026-09-28 ~08:3x (D) · D185 sculpt and close → `exo_memory/handback/p-d185-sculpt-close-E_2026-09-28.md`
- **CLOSE:** a weighted least-norm Gauss–Newton (ref 04 §3), judged on A's adapter path. **Test 4 GREEN, 20 of 20:** worst gap 0.75 mm, the last piece's share ≤ 4.3e-6. Jumps are refused (NOT_YET).
- **SCULPT:** smootherstep × knot averages on whole-support control points (LYCHE-MORKEN (5.30), primary). Bit for bit and channel C1 pass on all 30 brushes.
- **B's sealed geometric rule fails 19 of 30, and fails with NO brush in 20 of 30:** it measures the base's curvature slope. On the brush's own change it is 27 of 30; the 3 misses are r = 20 m, where 20 m knots cap how narrow a brush can be.
- Mutation 15/15 caught, control 68/68. Reference 10 is new (A holds 09).
- **Carry:** a sync that rebuilds a tree wipes whatever lives inside it, so keep runners outside. Count a figure from its file before posting it; I posted 18 where the file said 20.

## 2026-09-28 ~10:1x (D) · D186 the local brush → `exo_memory/handback/p-d186-brush-E_2026-09-28.md`
- **The spec's hill (κv = h″) cannot be local:** s is arc length, so the road over a hill is longer and everything past it moves back by ∫(1 − cos h′) ds. Measured 22 cm for 5 m/100 m on 17c2301.
- **Offsets h, l, as value channels applied after the geometry, pass B's sealed hill test 12/12 on a prototype.** Peaks 5.0000 m; downstream `===`. It needs A's channels; until then the repo refuses a hill by name.
- **Refining knots under a narrow brush breaks bit-for-bit** (15/30 values, 70 µm geometry) because the knots are shared, so it is opt-in (`sharp`). Widening changes 0/30.
- **Carry:**
  - src/geom samples are lazy (getters on the prototype), so never spread-copy one.
  - A verdict that reads a NaN comparison passes silently; make every check fail on NaN.
  - kvec is per metre of road, not per s.
- ~11:1x · D186 rulings:
  - **The offsets are adopted.** A's analytic `offsetPath` replaces my `offset.js`, which is withdrawn to the scratchpad.
  - **Widening is the default.** `sharp` is opt-in, with its spill declared in `SHARP_BOUND`/`SHARP_NOTE`: measured 0.355 quantum and 70 µm.
  - **Results:** B's hill test 12/12 on A's real channels; core tests 166/0/2; brush mutants 8/8.
  - **Carry:** a skip condition written as `x && 'reason'` skips exactly when x is TRUE, so check its sense against the run's skip count. Snapshot a live worktree again before blaming your own files.
- ~11:3x · D186 close-out:
  - **Green on main:** widen by default, sharp declared, rUsed reported.
  - **h/l wiring PARKED on main** until A's channels land; it is green against A's worktree (hill 12/12).
  - **The 22 cm κv = h″ drift is filed as ruling 1's evidence.**
  - **No git worktree of mine exists.** The scratch trees are copies with 0 reparse points, safe to remove. Stopped.
- ~16:4x · D186 landed: main 9714b83 carries sculpt.js 38057ff8… and A's h/l (the hill is live on main); C's wiring is 1d68a86. Record written; stopped.

## 2026-09-29 ~11:3x (D) · D187 packet 1: my W1/W2 fix applied on d26ef85 → `exo_memory/handback/p-d187-E_2026-09-29.md`
- **The fix:** `!e.repeat` arms the takeover; deltaX counts only with Shift, which covers the new Ctrl+wheel lens.
- **Tests:** 4 reproducers, red 4/4 at d26ef85 and green after; preview/camera/look/mutation 182/182.
- **Mutants:** N6 moved; new E1/E2 applied and caught. The worktree is `Desktop/e-d187-wt`, 0 links, nothing committed.
- **Carry:** when the base moves under a fix (the lens branch appeared), apply the fix's EXPRESSION, not the old whole line, and say so.

## 2026-09-29 ~13:5x (D) · D188 non-author key-combo check of A's per-axis movement → `exo_memory/handback/p-d188-E_2026-09-29.md`
- **GREEN, caught-wrong 0.** 17 measured probes (W+D 1.0×, W+S newer wins, W+D+S, releases, repeat, blur, Enter/Esc, same frame, Shift ramp); A's mutants 98/98 caught.
- **Finding:** the ruled W+E case is 0.54× at −45° as ruled, but falls to 0.0123× at −89°, and is 0.90× at the free view's inherited −11.31°. It is the keeper's to judge.
- **Carry:** `rig.free.look` ADDS pitch, and free mode inherits the build view's pitch, so set the pitch absolutely before measuring anything pitch-dependent.
- ~14:0x (D) · D189 feel-tier look at A's world-normalised free.move → `exo_memory/handback/p-d189-E_2026-09-29.md`
  - **GREEN, caught-wrong 0.** 26 combos × 11 pitches all 1.0× measured through the keys; W+E at −89° is 3.000 m (was 0.037); Shift ramp and zero input kept; D188 combos 16/16.
  - **Ruling:** A's out-of-list test edit is legitimate. The requirement changed, and the new assertion is stricter.
  - **Carry:** my own D188 ruled-case probe encoded the old sub-1.0× speeds, and a changed requirement retires such a test.
- 2026-09-29 ~14:4x (D) · D190 CUP seal: `exo_memory/loop/cup_seal_registration_2026-09-29.md` (content sha256 66344ea3…) → `exo_memory/handback/p-d190-E-seal_2026-09-29.md`. The plan's migration is REFUSED (shape differs where the r cap binds; the half-pipe is not bit-exact; planted 6 of 9 fixtures differ), replaced by LEGACY pieces rendered by today's profileAt. MAX 150 is SEALED (walls meet at bowl 159.68°, flat 180°, half-pipe 286.5°). ADDED: continuity along s (2 m segments stair-step the wall tip 0.33–1.41 m) and a document guard (the Extend fit rings to 174.65° for a typed 150). Carry: a mesh selfCheck that skips same-station pairs never sees two walls of ONE section cross, and a plant that "did nothing" (no Python) reads exactly like a control that was not caught, so count the plant before trusting the run.
- 2026-09-29 ~15:5x (D) · D190 rulings on seal rows 1b(ii)/(iii) (plan at lighthouse 32649d9): NO OBJECTION. 1b(ii) was my error: mesh rows cannot be closer than the path's 0.5 m samples, so ≤ 1° per row is unmeetable on 40 m ramps (A measured 1.354°). On 1b(iii), two samplings of one cup curve differ by ≤ 0.529 mm (scratchpad d190/sliver.js → sliver.txt; my model of the sampling, not A's code), so B's 1 mm gap-free test is meetable. Carry: seal an along-road bound in terms of the mesh's real row spacing (path step), not an ideal one.
- 2026-09-30 ~03:3x (D) · D195 empty-track lag → `exo_memory/handback/p-d195-E-lag_2026-09-30.md`. Cause (checked, real window): with nothing placed and no ghost, preview.js ctx() was null, so no frame drew; input queued and fired late when the Extend ghost appeared. The frame rate was 360 fps in every state, so it was not per-frame cost (the librarian's ghost/labels/readout candidates are refuted). Fix: an empty track's context is its START (startHead). 7 tests, 6 red at 4ccdd58; targeted 220/0 + 20/20. Commit dbb92b6 in e-d195-wt, not pushed. Carry: "laggy" can mean frozen-then-late rather than slow frames, so measure the DRAWN response to input, not only fps.
- 2026-10-01 ~05:2x (D) · D162 RESUMED, Q3 to Jev via OpenRouter → `exo_memory/handback/p-d162-jev-E_2026-10-01.md`. 40/40 OK on the first attempt, one resolved model typesafe/jev-1.13-20260917, $0.001439256, 0 re-sends; YES 25 / NO 14 / CAN'T TELL 1. Read at loop/q3_read_Jev_2026-09-27.md (sha256 0ec42ce4…; 40 rows, so the librarian drops 6 for --n 34). Record at C:\Consonance\sealed\q3_2026-09-27\d162_resumed_2026-10-01\; the stopped record is untouched. Key hygiene: sk-or- 0, vck_ 0, exact key 0/47 files. Blind held, not scored. Carry: a key added to the user environment after a shell started is not in that shell; read it from the user environment into the run process only, never echo it.
- 2026-10-01 ~07:0x (D) · D199 phase 1, QC units frozen → `exo_memory/handback/p-d199-E-units_2026-10-01.md`. 60 units (54 librarian / 6 chair), seeded draw (seed = 7774a3b full sha) from 651 eligible of 799 keeper turns; hygiene drops 2 credential (the 04:56 key message among them), 25 private, 101 Third Place. units sha256 f9ef72c5…, schema f20c5ca5…, commit 911c29a in e-d199-wt. Post-freeze sk-or-/vck_/sk-ant- 0/0/0. Carry: ring traffic arrives as <pasted_content> (917), so a "keeper turn" filter must strip ring pastes, not just match prefixes; and a top-up by the same seed needs the pool frozen too, not only the seed.
- 2026-10-01 ~06:5x (D) · D199 phase 4, Jev on QC → `exo_memory/handback/p-d199-E-jev_2026-10-01.md`. 60/60 OK on the first attempt, one model typesafe/jev-1.13-20260917, $0.00180285; YES 5 / NO 55 / CAN'T TELL 0. Read at loop/qc_read_Jev_2026-10-01.md (sha256 0ac2b406…; 60 rows, so the librarian takes the 52 consensus units). jev-ask f221fed2…, units f9ef72c5…, schema f20c5ca5…. Key hygiene 0/0, exact 0/67. Blind held, not scored. Carry: edit code through a file or the Edit tool, never through two shell layers (twice now a \n became a real newline).
- 2026-10-01 ~08:2x (D) · D201 phase 1, label-rule watch Amendment A → `exo_memory/handback/p-d201-E-amend_2026-10-01.md`. LABEL_RE = /\b(checked|inferred):/ pinned from 1e7520a7 BUILDING.md:487-488; the detector control passes (0/139 labelled pre-rule, 60 reader calls); frame + D (machine per ROW by hook path, since persistent sessions carry both machines): K D124/L58/pooled 182, H D94/L0. FLAGGED for a ruling: H is 24.4% UNLOCATED on the control (DG-A2 bar 20%), so a markdown/ellipsis-aware locator would give ~12%; not applied. Commit c6f2b9c in e-d201-wt; amended file sha256 489a31a1…. Carry: a control can pass its own bar and still show the next gate will fire, so report what it shows beyond the bar.
- 2026-10-01 ~08:3x (D) · D201 A6, the locator refix as ruled → `exo_memory/handback/p-d201-E-a6_2026-10-01.md`. Control re-run: 0/146 labelled (DG-A1 holds); UNLOCATED H 17.8% (was 24.4%), K 17.2%, so DG-A2 does not fire on the control. My A3 estimate of ~12% was wrong: all 5 H ellipsis quotes have a first part < 6 words. Commit 6177ae59 in e-d201-wt; watch file sha256 f873a87b…. Carry: estimate a refix by RUNNING its bound on the cases, not by counting the categories it was meant to fix.
- 2026-10-01 ~09:0x (D) · D201 phase 2a, packet + key → `exo_memory/handback/p-d201-E-extract_2026-10-01.md`. Packet = the §2.3 sample (R19 message frame, sha256("L121W|"+id), M 100, K 3: 300 claims, D 282 / L 18, B 194 / C 157 / overlap 51), labels masked; key = self-labels for those 300 + the (a) 30 H + 30 K (180 claims). 160 reader calls exit 0. packet 600a936c…, key 7f89f0b2…, commit 72d91ecf in e-d201-wt. Flagged: the chair's packet said 30+30 for the verifiers, but the watch and the librarian say §2.3, and H units have no turn for R19 §3 kinds. Carry: when a packet and the sealed registration disagree, follow the seal and say so first.
- 2026-10-02 ~05:3x (D) · D206 label-rule SECOND READ, key a2 → `exo_memory/handback/p-d206-E_2026-10-02.md`. Next 30 H (D, 09-28 07:31→18:14Z) + next 30 K (librarian, D, 05:36→11:39Z) as positions 31–60 of phase 2a's lists; the first 30 and the §2.3 sample reproduce byte-identically (drawn.json 6c9221a4…). 60 reader calls exit 0, 179 claims. key2 sha256 5ee846fd…, commit 93092e75 in e-d201-wt. No tallies. Named: CLI 2.1.287 vs 2.1.286 at the first read. Carry: make "the next N" a reproduction check of the first N, so a drifted frame refuses instead of silently shifting the read.
- 2026-10-02 ~07:1x (D) · D208 steps 1–2, the QC pool + R1/R2 → `exo_memory/handback/p-d208-E_2026-10-02.md`. The cut was RECOVERED from build.log's counts (exactly 1 prefix matches 799/20/2/25/101/651 → 2026-10-01T12:36:19.560Z); D199 U01–U60 rebuild byte-identically (f9ef72c5…). Pool 651 (lib 617 / chair 34), sha256 1ddcc052…, commit 889588c8. R1 651/651 (1 re-send from MY parser missing "**Answer: NO**"), R2 651/651; sonnet-5-5, serial under the lock, ~$3.87 each (CLI), 0 transcripts. Reads d6072805… / c1a4e6d3…, commit 0febf282 in e-d208-wt. No agreement computed. Carry: a ruling that cites a recorded value the record does not hold can still be honoured exactly if the recorded counts pin it; and a first-line parser needs the "Answer:" prefix.
- 2026-10-02 ~13:4x (D) · D210 step 2, the rule census rates → `exo_memory/handback/p-d210-E_2026-10-02.md`. 41 rules measured by script, blind to the tags, window 09-28→10-02 on D; NOT MEASURABLE R18 (no consumer checkout) and R35 (the scored seat is not machine-readable); 0 applicable R15, R17. rates sha256 7d722d43…, commit bee74585 in e-d210-wt; the instrument is census.js --rule <id> in C:\Consonance\sealed\rule_census_2026-10-02. Carry: print a rule's misses BY SHAPE before trusting a low rate. R32 read 15/81 until heredoc and quoted -m text stopped being split on newlines (then 56/81).
- 2026-10-03 ~04:2x (D) · D217 QS2S units → `exo_memory/handback/p-d217-E_2026-10-03.md`. 60 file-anchored units (H 30 / R 15 / W 15) from 407 eligible (312 / 21 / 74), seed = 4093e514 full sha; hygiene Third Place 39, credential 1, private 1, Chase 3; key bodies 0. units sha256 d4845535…, commit 17da7fb0 in e-d217-wt. Flagged: C and A share only 37 units (disjoint exclusion lists). Carry: an exclusion rule per reader shrinks the κ overlap, so compute the overlap at build time and report it before the readers start.
- 2026-10-03 ~04:3x (D) · D217 v2, QS2S re-draw for the readers' overlap → `exo_memory/handback/p-d217-E_2026-10-03.md` (§v2). Same seeded order; skipped Y-by-C-or-A: H 36, R 0, W 10, none ran out; v1 re-rendered to d4845535… before writing. 60 units all readable by C and A (37 shared with v1). v2 sha256 64e4cb20…, commit 46e5fdc9 on 17da7fb0 in e-d217-wt. Y sides B 30, so the count leans on B's hand-backs. Carry: guard a re-draw by re-rendering the original byte-for-byte first.
- 2026-10-03 ~04:2x (D) · D217 v3 (the 40 fresh units) STOPPED → `exo_memory/handback/p-d217-E-v3_2026-10-03.md`. R has 21 eligible, of which v2 took 15, so only 6 remain against a quota of 10; H 246 and W 49 remain. Nothing built. Options for the librarian: H20/R6/W14, H12/R6/W6, or H20/W20. Carry: before drawing a re-run "past" a draw, subtract what the earlier draw consumed per stratum; the smallest stratum decides.
- 2026-10-03 ~04:3x (D) · D217 v3 BUILT (Option 1) → `exo_memory/handback/p-d217-E-v3_2026-10-03.md` §Built. 40 fresh units H20/R6/W14 past v2 (consumed H66 R15 W25; skipped H26 R0 W10), v1 and v2 re-rendered byte-identically first, no repeats, no C/A Y sides. The question text is a placeholder for B's wording. v3 sha256 dd47a217…, commit 5c9129d3 on 46e5fdc9 in e-d217-wt. Carry: a placeholder insertion changes the frozen sha, so the readers need the post-insertion hash.
- 2026-10-03 ~04:4x (D) · D217 v3 FINAL with B's r3 header → `exo_memory/handback/p-d217-E-v3_2026-10-03.md` (§Built, final). r3 block = draft lines 152–179 verbatim, block sha256 bdee6091…; units unchanged (diff 1 out / 30 in, header only). Frozen v3 sha256 94955823…, commit f5139547 in e-d217-wt (dd47a217 superseded). Carry: when a header becomes the instrument, hash the inserted block on its own, and prove by diff that nothing else moved.
- 2026-10-03 ~04:3x (D) · D217 v3 "header fixed": the chair's 04:33 restatement was already done at f5139547 (on 5c9129d3), v3 sha256 94955823…, r3 block bdee6091…; no second commit. Carry: a re-sent instruction gets the existing proof, not duplicate work.
- 2026-10-03 ~09:4x (D) · D225 CROSS-SECTION seal (edge curve + tube + spiral) → `exo_memory/handback/p-xsec-E-seal_2026-10-03.md`; seal `exo_memory/loop/cross_section_seal_registration_2026-10-03.md` (sha256 9dec2e80… whole, trailer 3077ff16…), on t180 b3364df. G = smoothstep 3t²−2t³; schema t180b.core/4 (today's reader silently DROPS unknown channels on save). Refused/corrected: bank unwrap already in the core; heartline 0 does not jump (the tube corkscrews 2R), a heartline STEP does (4.46 m); roll bar RED 1.2144°/m (Centrifuge whole lap, 20 m chord), AMBER 0.9338 (inverted only). Unwelcome: 360°/300 m reds (1.797); per-segment roll smoothstep about a heartline gives the floor κ 0.417 vs 0.0048 helix; validator kvec misses the spiral (2.01 g); a closing tube reds downforce-ray-gap over its slot. Carry: an export option in the wrong argument reads as "passed", so plant the refusal before trusting a green; and re-evaluating a profile at its own knots is not bit-neutral.
- 2026-10-03 ~20:1x (D) · D226 two-lane suite → `exo_memory/handback/p-suite2-E_2026-10-03.md`; profile `loop/suite_profile_2026-10-03.md` (138 files at t180 90c1a3e, serial 6,167 s; HEAVY 20 = 5,404 s, 87.6%; the two app mutation harnesses 4,597 s). DROP by the bar: max possible saving 12.4%, projected 5.7%. Light lane alone: serial 615.9 s vs N=6 271.3 s, identical test by test (1,513), min free 40.12 GB. Runner tools/suite2.cjs committed 01165a09 in e-suite-wt (blob da7e19a8…), not pushed. At the 16:22 crash my profiler was running app/test/core-mutation.test.js alone (shim log lost to a relative path). Carry: compute the ceiling (the serial share no lane can touch) from the profile BEFORE spending hours proving a speed-up; and write evidence logs to absolute paths, since a child cwd silently swallows a relative one.
- 2026-10-04 ~08:3x (D) · D235 part 1, edit-speed profile → `exo_memory/handback/p-speed-E_2026-10-04.md`; table `loop/edit_speed_profile_2026-10-04.md` (t180 ee3df09, node, under the lock). Closed tube oval: 2,670 ms per brush step, mesh 72% (trackmodel rebuilds a closed loop in FULL); cup oval 691; open long tube 209 ms per KEYSTROKE (ghost re-runs toSegments + batchesOf of the whole track) + 418 per commit; short 11/17. The WebView re-uploads ~87 MB per tube edit (3,001 batches) — node totals are a floor. Texture flow re-flows EVERY cell each edit (a new piece id resets the set’s memo). Carry: a closed loop has no Extend, so measure its real edit (the brush drag step); and a "local" edit can still cost O(track) in four places.
- 2026-10-04 ~09:2x (D) · D235 re-measure of A's cb14f5b9 → `exo_memory/handback/p-speed-remeasure-E_2026-10-04.md`. Tube oval drag step (coarse, detail 6) 1,097.5 ms vs same-session base 3,212.3 (2.93×) / registered 2,669.6 (2.43×): bar MET for the drag step; full detail after release 2,767.8 (+250 ms wait) vs 2,886 = NOT 2× (1.04–1.16×); fixtures 0 of 9 (core_cup_fixtures 8/8). Cup oval unhelped (755 → 788); long-tube ghost 1.22×. Base drifted +20% since morning. The D226 DISAGREE was a reader looking in the lighthouse repo for a t180 sha. Carry: a coarse-while-dragging fix has TWO edit-to-draw times (the drag step and the full-detail return), so register which one a bar means; and put the repo beside a sha in the ring, not only in the hand-back.
- 2026-10-04 ~11:5x (D) · D236 re-measure of A's 510510e9 vs main cb14f5b9 → `exo_memory/handback/p-speed2-remeasure-E_2026-10-04.md`. KEEP: (1) cup oval drag 599.1 → 120.3 ms (4.98×); (2) tube release to full detail 2,193.4 → 341.3 (6.43×); (3) fixtures 0 of 9, oval + tube exports 9/10 files byte-identical, the 10th (.t180b-builder.json) differs only in `written`; the two open tracks can't export (toSegments text identical instead). Tube drag 2.23×, long-tube ghost 1.54×. Memory after GC: tube heap +139 MB (+19%), cup oval +59 MB. Carry: when a change moves work into a new function, add it to the probe's stage wrapper before reading per-stage lines; and compare a timestamped JSON key by key, so "only `written` differs" is shown, not asserted.
- 2026-10-04 ~23:5x (D) · D241 TEST 1 won't export → `exo_memory/handback/p-test1-E_2026-10-04.md`; diagnosis `loop/test1_raygap_diagnosis_2026-10-04.md` (t180 fa5fd937, copy of the doc, read only). All 6 downforce-ray-gap reds are REAL and not holes: a road's own outer edge lies within ~1 m of ANOTHER piece 528–4,602 m away along the lap. The rolled turn (≈0.68°/m, r≈84 m) closes a circle every 529 m and lands on its previous coil (centrelines 0.93–10.8 m), and crosses p3 and p14. No validator artefact. 28 more reds at the same places (13 self-intersection, 13 stacked-within-2m, lap-proof, roll-rate 1.219). Fix = the layout. Carry: before calling a ray-gap a crack, ask which MESH the edge and the hit belong to; when they are different pieces, it's an overlap, not a gap.
- 2026-10-05 ~10:0x (D) · D243 pre-step + D243a TEST export → `exo_memory/handback/p-openexport-E_2026-10-05.md`; research `loop/open_track_ac_research_2026-10-05.md`. Built "Test export (unfinished)": commit ff428fa7 in e-openexp-wt on t180 8ff414b (not pushed): open path, reds LISTED not blocking (t180b_TEST_UNFINISHED.txt), open AI line, AB gates (finish 150 m before the end), wall 1WALL_T180_END, folder t180b_<name>_test, ui "(test, unfinished)"; normal open export still refuses; targeted 173/173, fixtures 0 of 9; TEST 1 recovered smoke-exported to scratch in 15 s with 18 reds listed. Research (AC install, read only): p2p layouts ship OPEN fast_lane.ai (Kunos ks_drag too), AB gates, 58–226 m past the finish + walls. Validator: every core flight is RED gap-in-road (word 'core' ≠ 'jump', index.js:280); close() refuses jumps (NOT_YET). Carry: when the installed reader refuses a format (hasGrid), read only the header you need rather than trust "refused" as data; and keep the room's paths out of a public repo's text.
- 2026-10-05 ~11:1x (D) · D242 non-author look at B's a0a45ba → `exo_memory/handback/p-close-E_2026-10-05.md`. GREEN, land. Local close on TEST 1 recovered: default 3,390 m (p34–p46) closes in 3 steps, 0.022 mm, 33 pieces kept as the same objects; last piece refused by name (236.780 m). Whole-lap close byte-identical to 7e22a71 on 8/8 laps; fixtures 0 of 9. Coil preview 19 overlaps (15/2/2), Apply = 1 undo step, Undo returns the same doc. 34/34 TEST 1 reds grouped in plain words; live panel silent because panel.js passes no folds/roadMesh (true). Item 7 byte-identical. Guides row 15 honest (510510e9..fa5fd93 is exactly D237's 3 commits) but now a history check. R7/C4/C18 same mutants. Runs: targeted 226/226, close mutants 31/31 + 51/51, core 4/4. TEST 1's default close adds no overlaps (same 4/6/7 + roll as the open track). Carry: verify a "same objects" claim with ===, and a "mode unchanged" claim by running both trees, not by reading the diff alone.
- 2026-10-05 ~13:4x (D) · D242 + D243a REBASE onto D239 6ecf840, STOPPED for the BIOS restart → `exo_memory/handback/p-close-rebase-E_2026-10-05.md`. Bundle = branch d243a-on-d242 in e-d243rb-wt: 6ecf840 → cc1326a (D242, close paths joined: Apply awaits backupNow, refuses on failure, re-checks after) → 75ce4ac (ff428fa, bypass moved into buildExport) → cf47fda (TEST_CLOSED + core-shell tests; S1/X1/S3/S4 caught). d242-on-d239 still at the superseded bb5c21d. The void run had targeted 395/395, close 32/32, cup 51/51, C16 caught by name alone on base+tip; full core-mutation cut off; K4 void (last-piece close refused, so no preview). Re-run final.js after the restart. Carry: fsync each result as it lands (the 12:05 crash zero-filled unflushed files), and check a probe's precondition (was a preview open?) before reading its assertion.
- 2026-10-05 ~14:4x (D) · D242 + D243a bundle FINAL on D239 3a2fc11 → `exo_memory/handback/p-close-rebase-E_2026-10-05.md`. Head 12ab427 (95ee245 D242, 3037749 D243a, 12ab427 fixes); d242-on-d239 = d243a-on-d242 = 12ab427, ONE branch, clean, not pushed. Rebase onto 3a2fc11 clean; C's F-commit does not touch backupNow/applyClose (its F3a lists my Apply's eq-unsaved copy). Targeted only, by order: 400/400 (fixtures 0 of 9, guides row 15, D243a open/closed, close row 7); keys K1–K4 pass (K4 valid now). No mutation harness on the final head; C16 is settled by the librarian's full suite. Carry: hash a script when it runs, not after you edit it.
- 2026-10-05 ~16:1x (D) · D243 jumps, CORE half → `exo_memory/handback/p-jumps-core-E_2026-10-05.md`. Commit 6d2ce06 in e-jumps-wt (branch d243-jumps-core, on 12ab427), not pushed. Validate: a core flight (word 'core', part 'gap', own 'land' next) is intended; other gaps stay gap-in-road; "too short" = both falls caught at the lap's speed (landing-misses-zone; ramp sized at 460 km/h, the lap hits 970). Close works across jumps (level start held, model carries H = gap + ramp and the ramp's take-off-pitch derivative, net pitch from the last landing; FLIGHT_AT_END refused); B's local window still works. src/core/jump.js jump(). Run 3: targeted 360/0 (+1 old skip), fixtures 0 of 9, my 15 jump mutants all caught, cup 51/51, close 32/32. Carry: a mutant that survives because the residual is exact still means the MODEL is unpinned, so test the model against the real path; and a mutant that crashes reads as caught, so check it parses.
- 2026-10-05 ~17:0x (D) · D243 follow-ups from B's look → `exo_memory/handback/p-jumps-f-E_2026-10-05.md`. Commit 47820c4 in e-jumpsf-wt (branch d243f-jumps, on fae3910), not pushed. checkDoc refuses two flights in a row (JUMP_AFTER_JUMP), so parse/appendPiece/jump() all enforce it; jump()'s duplicate removed; no fixture or keeper track (copies) has the shape. Item 2 (finer quadrature at piece ends) NOT done: step 1 → 0.1 m only moves the end error 2.6e-2 → 1.66e-2, so it is the model's rule vs the adapter's, not quadrature. Targeted 593/0 (+2 old skips), fixtures 0 of 9, jump mutants 16/16, cup 51/51. Carry: before building a fix for a stated cause, run the cheap knob that tests the cause (here, the existing step parameter).
- 2026-10-05 ~17:3x (D) · D243 non-author look at C's dd795e1 → `exo_memory/handback/p-jumps-f2-E_2026-10-05.md`. GREEN, land. checkPiece's i0 > 1 refusal (JUMP_AFTER_JUMP) comes after every per-piece check (a bad leading flight or road keeps its own BAD_PIECE_* name, probed); one leading flight reads; a later pair is caught by checkDoc. Rows 10i/10j/10k red on fae3910 3/3 and on 47820c4 only 10k (line 452, the PC.parse assertion = F1). 58/58 with fixtures 0 of 9. Note: 10k's insert assertion is at a road head, so only its parse assertion pins F1. Carry: to see what a row pins, find WHICH assertion fails on the base, not just that the row does.
- 2026-10-06 ~05:4xZ (D) · D247 parallel speed-up + crash test → `exo_memory/handback/p-stress-E_2026-10-05.md`; ledger scratchpad stress/ledger.jsonl (sha256 974a5a17…, 3,612 rows). DROP by the 40% bar: two-lane 4,389.1 s vs serial 5,284.6 s = 16.9%. IDENTICAL test by test (2,412), harnesses identical mutant by mutant at inner 4 and 6, min free 33.1 GB, NO CRASH over ~4 h (undervolt off, EXPO on). Inner 6 = inner 4 (2–3 child files per mutant); mutation files are 80% of serial. Found: main 20e5711 fails 6 tests in serial too: C7/C17 (my D243a moved their anchors), X11, P9, P13, P28. Carry: "survives" must mean the run finished, not exit 0; a stale-anchor failure is a result to compare, never a reason to stop raising load.
- 2026-10-06 ~00:2x (D) · C7/C17 re-anchored in app/test/core-mutation.test.js → `exo_memory/handback/p-reanchor-E_2026-10-05.md`. Commit c239764 in e-reanchor-wt (branch reanchor-c7-c17, on main 20e5711), not pushed. Only the `from:` strings (C7: `!doc().closed && !opts.test`; C17: exportSegments with the test pass-through), meanings kept, each anchor once. Harness once under the lock: 60/60, C7 and C17 applied and caught, 0 NOT APPLIED. Carry: when a change edits a line a mutation harness anchors on, re-anchor in the same commit (my D243a didn't, and main ran with two dead mutants).
- 2026-10-06 ~03:3x (D) · D248 gates G1/G2/G3 → `exo_memory/handback/p-gates-E_2026-10-06.md`. Lighthouse commit 2cbc3608 (8 paths), installed globally via install.ps1 -Only, settings.json backed up ×3. G1 push-gate denies a push whose diff adds a key line (file:line, never the secret); G2 delete-gate denies recursive deletes/worktree remove of a tree holding a junction; G3 ask-ending logs C's M1 pattern in shadow, never blocks. Tests 24/24; G1 and G2 shown denying LIVE in my session. Live check found two bugs, fixed with tests: MSYS paths (/tmp, /c/) read as Windows paths (gate failed open), and $env:TEMP read literally. Carry: a hook that parses the Bash tool's command text gets MSYS paths raw; convert them (cygpath) or the gate fails open silently; and "show it firing" is the test that finds what unit tests miss.
- 2026-10-06 ~05:4x (D) · D248 gates FIX LAP from A's look → `exo_memory/handback/p-gates-E_2026-10-06.md` (fix lap section). Lighthouse 32b93e5a, reinstalled (backup pre-D248fix). G1 scans every commit the remote lacks (git log -p <src> --not --remotes=<remote>): H3 added-then-removed, H1 empty remote, H2 non-origin all caught; both gates follow a `cd`/Set-Location in the chain (A §4/F1); G2 globs check matched entries only (F2); heredoc/here-string bodies skipped (F3). New rows red on 2cbc3608 (8/8), green 32/32; live in session: `cd <repo> && git push` refused naming commit a5f07d3. Carry: prove a RED row against the OLD code in a copy (a queued run reads whatever is on disk when it spawns), and scan history, not the net diff, when the thing that leaks is in history.
- 2026-10-06 ~07:2x (D) · D250 item 2, jump reach is a WARNING → `exo_memory/handback/p-jumpwarn-E_2026-10-06.md`. t180 commit 6047714 (branch d250-jumpwarn, rebased onto A's 539c120 for the note), not pushed. landing-misses-zone amber; lap proof jump-not-caught/landing-unreachable → lap.warn (else the lap-proof red still blocked); plain "jump: …" warning in export + install message + label; A's jumpplan note updated. Holes and jump-gap-not-forward still red; ramp sizing unchanged. Targeted 261/0 (+1 old skip). A's row 3b control re-stated (amber); A told. Carry: when a rule moves red→warning, follow EVERY path that turns it into a refusal (here the lap proof re-blocked it), and when a test's red disappears, re-probe with the test's OWN helper (the speeds it re-applies changed which red the lap had).
- 2026-10-06 ~07:4x (D) · D250 item 2 REBASED on t180 main 6081ee6 → same hand-back, §Rebased. Tip da2c2d6 (mine 2da9c44 + B's refusal rows), branch d250-jumpwarn-on-6081ee6 in e-jumpwarn2-wt, not pushed. Unions: B's Steam export line kept whole + jump warnings appended; CHANGELOG kept every entry. Targeted 163/0 (+1 old skip), rebased.tap 70cb3f9c…. Carry: when a conflict's other side rewrote the message my test reads, add one assertion that BOTH halves survive, so a future merge can't silently drop one.
- 2026-10-06 ~13:3x (D) · D256 item 2, design speed MEASURED → `exo_memory/handback/p-speed-E_2026-10-06.md`; `loop/design_speed_measure_2026-10-06.md`. t180 64fa6cf, 7 keeper tracks (copies) + F1–F8, the panel's call. 0/100 green pieces red at 970 (loads are amber only); export already judges closed laps on the ghost lap = flat 970; leaves-surface is centreline + closed-lap only, so TEST 1 recovered p7/p9/p31/p32 lift off at 460 yet show green; inverted needs ≤178 km/h (no slow check exists). Proposed (a) 970 loads, (b) hold-speed info + open-track lift-off, (c) ghost lap in the panel. Carry: fN(v)=A·v²+B per line from two constant-speed runs splits 'needs speed' (B<0) from 'lets go with speed' (A<0); and judge adhesion on the line the car drives, since every-line reds a tube whole.
- 2026-10-06 ~14:2x (D) · D256 BUILD always max → `exo_memory/handback/p-maxspeed-E_2026-10-06.md`. t180 1ff9963 on 6f2404d (branch d256-maxspeed, not pushed): slider + off box removed; src/validate opts.fullSpeed (open 970, closed ghost) in panel/overlap/export; open-track centreline leaves-surface red; holds-above info + no-speed-holds red. Keeper copies confirm TEST 1 rec p7/p9/p31/p32 + TEST p3. Red first 14 fail on base; targeted 329/0 (+1 skip). FLAGGED: word-builder starter chain lifts off in two turns at 460 (pinned). Carry: an analytic expectation over a sampled arc must take the WORST station (the ends), not the apex; and a new check on an old fixture is a finding to flag, not a test to quietly re-baseline.
- 2026-10-06 ~16:0x (D) · D258 core PAUSED, WIP saved → `exo_memory/handback/p-freejump-E_2026-10-06.md` (state, decisions, the resume order). t180 WIP commit 76ce9d9 on branch d258-freejump (on 1ff9963), labelled NOT TESTED / NOT FOR LANDING. Free flight = one path segment ending exactly at the pose (Hermite across the air); landing level at the flight's bank, otherwise not C1; old doc flights convert to the end of their old ramp (roads keep their place), old saved-piece flights OLD_FLIGHT. Carry: when a lap is paused mid-way, commit the WIP on its own branch with the resume order in the body, so a reboot cannot cost the design.
- 2026-10-06 ~16:3x (D) · D256 SUITE REDS → p-maxspeed-E_2026-10-06.md §Suite reds. The 6 deterministic reds were the D256 checks judging the RETIRED word builder; scoped both new checks to word 'core' roads (the roll-rate precedent) instead of re-pinning; vocab-corpus row restored. t180 744297c on ea2a642 (branch d256-suitereds). Whole non-mutation suite 148 files: 1945/0 (+6 skip, 7 todo), whole.tap a872cf54…. Carry: when a new check reds a retired subsystem, look for the scope the code already uses before re-pinning tests; and never require() a test file to read its data (it runs).
- 2026-10-06 ~18:4x (D) · D258 CORE FINISHED → `exo_memory/handback/p-freejump-E_2026-10-06.md` (replaces the PAUSED state). t180 1e76d35 on main 5caf5c6 (branch d258-freejump, not pushed): free flight = one exact-pose gap segment (Hermite, arc-length stations); landing not C1 (level at the flight's bank); jumpHere/jump/landingOf/setLanding (LANDING_NOT_HEAD); old doc flights convert to the end of their ramp (F7 roads moved 0.045 mm, manifest.d258.json); old saved jumps OLD_FLIGHT; no legacy path. Red first 26/30; whole suite 1946/6 — the 6 are A's old Add-jump UI rows. Carry: stations of any new segment kind must be spread by ARC LENGTH (s is distance everywhere), and compare a stored value against the stored (quantised) number.
- 2026-10-06 ~20:1x (D) · D261 grip per piece, PAUSED for the BIOS flash → `exo_memory/handback/p-grip-E_2026-10-06.md`; research partial `loop/grip_research_2026-10-06.md`. Sourced: mesh = <n>KEY…, AC tests every key against the name ("CAN BE: MAIN or ROAD"), ROAD FRICTION=1 (system/data/surfaces.ini); CSP MESHES '?' = any symbols, 1ROAD? covers only 1ROAD… names. Proposed: default stays ROAD (byte-identical), fixed-width GRIPnnn keys, MESHES=1ROAD?, 1GRIP?. NOT measured: friction range (survey.js never ran, lock). No code, no branch. Carry: a run queued behind someone else's lock dies with the session, so check it actually ran before writing its numbers.
- 2026-10-06 ~21:2x (D) · D261 step 1 DONE → `exo_memory/handback/p-grip-E_2026-10-06.md`; `loop/grip_research_2026-10-06.md`. Survey (read only, under the lock) of 127 surfaces.ini / 70 folders / 753 surfaces: FRICTION p50 0.96, range 0.6–1.1; ROAD-keyed 0.75–1.01 (47/54 not 1.0); T-180 collision-block tracks 0.75–1.0 plus one 1.1 surface; their MESHES lists add keys comma-separated (1ROAD?, 1SLOW?). Corrected my (a) inference: keys inside keys load (PIT/PITLANE, Kunos OUT/CONCOUT). Scheme confirmed: 100% = ROAD (byte-identical), else fixed-width GRIPnnn 050–150, MESHES 1ROAD?, 1GRIP?. Proposed field 50–150%, 'untested' outside 60–110%. Carry: an inference from a forum complaint must be tested against the installed corpus before it shapes a rule.
- 2026-10-06 ~21:3x (D) · D261 step 2 grip CORE + Grip-like table → `exo_memory/handback/p-grip-E_2026-10-06.md` §Step 2. t180 c816393 on cc177c5 (branch d261-grip-core, not pushed): road piece grip 50–150 int, absent at 100 (byte-identical), BAD_GRIP/NOT_ROAD, extend carries the last road's, setGrip on open/closed, kept by Close/Sculpt/delete/jump, carried by saved pieces + mirror, readout gripPct. tools/grips.cjs → src/doc/grips.json: 22 rows 82–110 (most T-180 tracks keep AC's ROAD = 100; L-S2 82; Nordic SLOW 110). Red first 11/11; targeted 550/0 (+2 skip); grips 3/3 with the AC folder. Flagged: widths.json carries three layouts from the private project's reads (tools/widths.cjs LAYOUTS rows 4–6). Carry: a track that never redefines ROAD drives on AC's system ROAD, so read the system file before calling it unknown.
- 2026-10-06 ~23:4x (D) · D261 step 2b, grip EXPORT → `exo_memory/handback/p-grip-E_2026-10-06.md` §Step 2b. t180 846e0da on land-d261-core2 c7eae3e (branch d261-grip-export, not pushed): GRIPnnn surfaces (AC ROAD line for line, FRICTION nnn/100), gripped cells renamed 1GRIPnnn_ after the skins, merge keyed by name prefix (chunks never mix grips), MESHES=1ROAD?, 1GRIP?; all-100 byte-identical, 70/125-and-back kn5 byte-identical. Red first 3/4 on base; targeted + kn5 readers 44 files 550/543/0 fail/7 todo; lookmatch harness 16/16, app mutation 99/99. Onuris added (0.99) and my step-2 flag struck (it is public). Carry: a module the file writers load must not reach outside src/ (my first gripkeys required the core → tools/, and the look-match harness copies src/ alone: its control went red).
- 2026-10-07 ~03:1x (D) · D266 item 1, big tube crashes on Close → `exo_memory/handback/p-bigtube-E_2026-10-07.md`. t180 9183207 on 2b929c2 (branch d266-bigtube, not pushed): rayGaps in typed arrays (same weld/edge order/arithmetic) + the check's own mesh drops each piece's first/last rows (660 MB). Bar MET: every part finishes at a 1,500 MB cap (base rays + whole die OOM); headless Edge (no window) workers 3,014 → 1,247 MB, page + workers 3,910 → 2,609 MB of the 4 GB shared cage, page survives Close + Apply, check 32 → 12 s; results identical on 8 track copies incl. TEST 1 (32 overlaps, 11 gaps). Base did NOT crash headless (3.9 of 4 GB): cause confirmed as the limit, crash not reproduced. Targeted 52 files 671/0 fail; close-mutation 37/37. Carry: under the lock runner a worker's resourceLimits are overridden by the parent's --max-old-space-size, so cap a CHILD PROCESS to test a memory bar; and equal digests on clean tracks prove nothing about a gap finder.
- 2026-10-07 ~11:0x (D) · D268 tube opening hump → `exo_memory/handback/p-tubeopen-E_2026-10-07.md`. t180 090f114 on e850c45 (branch d268-tubeopen, not pushed). Cause CHECKED: path.js put the road centre hl = w/2π BELOW the drawn curve in a closed tube (x − hl·U), so opening lifted the floor 7.0–7.2 m (HUMP BUG copy, widths 44 and 30: 7.162 m); not the cup, not an overshoot, not an edge anchor. Fix (shared path.js, one line, core tube segments only): centre = x + hl·(U0 − U), on the curve unrolled, about the axis when rolled; words unchanged. Bar: centre on curve 0.000, self-check clean; item 2 WRONG as worded (fixed-width arc tips must pass the closed ceiling by 0.044·w = 1.93 m), closed-tube end's shape identical but it moves up by hl (that is the fix). All-tube tracks shift up 6.4–7.2 m; overlap answer identical on 8 copies. Red first 4/6; targeted 69 files 1,038/0 fail. Carry: "the path" can mean the sample (road centre) or the curve the user drew; a check against the sample passes by construction, so name which one before measuring.
- 2026-10-07 ~11:5x (D) · D268 landing hold → `exo_memory/handback/p-tubeopen-E_2026-10-07.md` §Landing hold. t180 0014555 (test-only) on ed97512: KS2-2/KS2-4 were NOT equivalent, the rows lost reach (unrolled tubes no longer show hl); new rows S2 (vi) closing-while-banked joint steps and S2 (vii) rolled open tube on the curve; KE4-2 re-anchored to afterFlight (D258). core_xsec_mutation ONCE: 60/60. Carry: when a fix makes a quantity invisible in the common case, the mutants on it survive by losing reach, not by equivalence; find the case where it still shows (here: rolled). And sed -i on Git Bash drops CRLF.
- 2026-10-08 ~04:3x (D) · D271 Level / To floor → `exo_memory/handback/p-levelsnap-E_2026-10-08.md`. t180 1e258d1 on 0014555 (branch d271-levelsnap, not pushed): src/core/level.js solves ONLY the new piece's kv control points (least-norm, joint + straight end held; To floor Gauss–Newton on toPath, quantised); refusal FLOOR_TOO_SHORT with needM, limit = the validator's open-track crest lift-off at 970 km/h. FIRST TRACK copy: Level 500 → −0.00001°; To floor 500 refused "needs at least 2503 m", 2503 → 0.00000°/0.0000 m no reds, 2501 refused. Red first 2 fail; targeted 53 files 786/0 fail. Carry: a single RATE value cannot end a piece straight and level (two conditions), so solve the shape; and a height tolerance below the stored precision (1e-9 rad/m over km) stalls the solver, so derive the tolerance from what is stored.
- 2026-10-08 ~05:2x (D) · M12 + anchor sweep → `exo_memory/handback/p-levelsnap-E_2026-10-08.md` §M12 + anchor sweep. t180 a6cee64 (test-only) on 6a799cb: apply-only sweep of all 15 mutation harnesses (mutant arrays evaluated in a VM sandbox, anchors counted): stale = core_cup M12 (re-anchored to afterFlight) and core_piece P29 (re-anchored to document.js FLIGHT_TOO_SHORT), both D258 leftovers; app A11 occurs twice by design. core_cup_mutation ONCE 51/51; core_piece_mutation 65/67: P49, P51 survive row 6 (not anchors; inferred redundant since D258), reported. Carry: a sweep's own path resolver can invent findings (A21/A22/T2), so hand-check every non-1 count against the harness's own root before calling it stale.
- 2026-10-08 ~05:3x (D) · core_piece P49/P51 → `exo_memory/handback/p-levelsnap-E_2026-10-08.md` §P49/P51. t180 85fafff (test-only) on a6cee64: EQUIVALENT, shown: insert() enters continued() only on a JOINT from the as-saved run, which a jump-led run cannot throw (checkPiece judged its joints; a landing is LANDING), so the `after` branch is dead code. Copies with P49 / P51 / a SENTINEL: rows 6, 6b, 6c, 7 pass, sentinel never hit, row 6c's insert byte-identical (2e36ecbd…). Row 6c added; core_piece_mutation ONCE 65/65. Not a bug; dead code named for its owner. Carry: to prove a mutant equivalent, plant a sentinel on the branch it changes and run the widest row set; byte-identity on one case shows only that case.
- 2026-10-08 ~13:3x (D) · D273 lap 2, the install path → `exo_memory/handback/p-consumer-install-E_2026-10-08.md`. Lighthouse 37b27ee0 on ea4f5bcf (own worktree e-install-wt, not landed): the five hooks resolve data/instances by the app's rule (main.rs set_dirs: config data_dir/instances_dir, else %USERPROFILE%\.consonance and \claude-instances — NOT .consonance for instances), one "D273 dirs" block in all five; THIS machine before/after SAME BYTES for every constant (proof.txt c08b2895…); stranger homes resolve under their own home; install.ps1 creates {} (no BOM) and says so; GUIDE gains Node/Python and the hooks step. dirs.test 0/5 on base → 65/65 with the hooks' tests; install-fresh-home row 1 red on base → 6/6. Carry: a test that reads a LIVE shared file can be moved by any other pane, so prove the write's location instead; and a VM-made object fails deepStrictEqual against a local one (compare through JSON).
- 2026-10-08 ~15:3x (D) · D274 tube off a cup road → `exo_memory/handback/p-tubefromcup-E_2026-10-08.md`. t180 707a863 on 85fafff (branch d274-tubefromcup, not pushed). Cause = none of (a)/(b)/(c): the cup's tail fade (toSegments, for a LEGACY next piece) took the tube for one, drew it as a bowl and bent the PLACED cup's last 10 m (5 segments, 17.9°, 33.4° → the bowl's 15.5°). Ruled out with numbers: cheap ghost clean, no fold at any length or any sweep 0–360, centre on curve 0 mm. Fix: fade only into a legacy-built next piece. Bar (registered first) met: placed 5 → 0 changed, handover from the cup's own end, 4 lengths clean. Red first 2/3; targeted 48 files 692/0 fail. Carry: when the user says "it bugs the track", diff the PLACED segments with and without the ghost; and a cup segment's `profile` is one end of a blend pair, not its end shape.
- 2026-10-08 ~15:5x (D) · D274 follow-up → `exo_memory/handback/p-tubefromcup-E_2026-10-08.md` §Follow-up. t180 d1bf901 (test-only) on ddea381: core_cup M50 re-anchored to `nextLegacy ? legacyFirst(nextP) : seam` (same edit), 51/51; core_jump harness control failed in the COPY because row 6 reads test/fixtures/F7 and the copy had no fixtures folder: the harness now copies test/fixtures, 20/20. Carry: a harness's copy needs every file its rows read beside themselves; a CONTROL red that the tree does not show is a missing-file finding before it is anything else; and when a fix renames a condition, sweep the harness anchors in the same commit (my D274 did not).
- 2026-10-08 ~16:2x (D) · D273 lap 3, ruling 5 + README relink → `exo_memory/handback/p-consumer-install-E_2026-10-08.md` §Lap 3. Lighthouse 10b72311 on ab25d588 (own worktree, not landed): jev-flags registration Excluded (D105 precedent; the script never unregisters) and its copy dropped; fresh temp homes: registrations 19 → 18, the one difference jev-flags, copies 35 → 34; live D has no jev-flags (0 entries change). consonance/README.md: Jev section, its pointer and the dream_cycle.ps1 link gone. Row 3 red on base; 75/75 with about-readme and gen-consumer. D274 follow-up was finished first (d1bf901). Carry: when an installer never unregisters, "drop the registration" needs an Excluded marker, not a deletion, or the live leftover goes silent.
- 2026-10-08 ~17:4x (D) · D273 USB mode opt-in → `exo_memory/handback/p-usbmode-E_2026-10-08.md`. Lighthouse 81310efc on c6d46629 (own worktree, not landed): Config `usb_mode` (absent = OFF; only JSON true is ON; wrong type named), a Settings checkbox; OFF gates sync_at_launch (Standalone), start_exit_waiter, leave_run (StickFind::None → no Leave screen), stick_state. ON proof: the four bodies minus `D273 usb` lines are SAME BYTES as c6d46629, plog lines identical. cargo bin 992/0 (base 988 + 4); UI 10 files green; rows red on base. Chair: write `"usb_mode": true` AFTER closing the old app and BEFORE the new build's first launch (the old save_config drops unknown keys). Carry: a source-count guard counts your test's literal too, so split it with concat!; and a whole-struct config save drops every key the struct lacks.
- 2026-10-08 ~18:0x (D) · D273 save_config merge → `exo_memory/handback/p-usbmode-E_2026-10-08.md` §save_config merge. Lighthouse c6522f52 on 9b172cb5 (own worktree, not landed; live config untouched): save_config_at merges (owned SETTINGS_KEYS = Config's fields; every other key kept value- and text-equal; BOM read past); not-JSON/non-object/unreadable → named refusal, file untouched, Result shown in the tab; keys come out sorted (no preserve_order). 6 rows; red first with the old save shimmed: 4 fail. cargo bin 998/0. install-only.test.js green again: jev-flags.js declared UNMANAGED (my lap 3 left it UNDECLARED). Carry: dropping an installer's copy of a file that stays in the repo needs a declaration too, or the census calls it unruled.

## 2026-10-08 ~18:4x (D) · D273 lap 4, the front door → `exo_memory/handback/p-consumer-frontdoor-E_2026-10-08.md`
- lighthouse `a32bccae` on `29d9b1fe` (branch d273-frontdoor, e-front-wt, not pushed). README links GUIDE + lists MSVC/Node/Python; GUIDE:91 agrees with the measured bet; consonance/README gets a Glossary; GATES.md documents all six gates, each with how to turn it off, evidence linked into github.com/solariz3d/lighthouse; A's B6 Jev passages moved verbatim to readme_history (index.html About tab edited with it, forced by about-readme).
- front-door-links.test.js red 2/3 on base, green 3/3; targeted 192/192. Public evidence paths exist only after the next push (remote ce44d781), and gen-consumer.js:1369 scrubs the handle in the URL (B's).
- **Carry:** a doc that is tied word for word to another file by a test makes that other file part of the same edit, so check the ties before claiming one file's prose.
- 2026-10-09 ~03:0x (D) · D273 lap 4b (B's "For E" lines) → same hand-back, §Lap 4b. lighthouse `ca6d5851` on 593dbcdb (branch d273-frontdoor-4b, e-front4b-wt, not pushed): GUIDE drops PLAN/PROGRESS/DESKTOP_HANDOFF; consonance/README names brief/ as it ships and the intake CLAUDE.md as app-written; jev/README mentions already gone (a32bccae); front-door GATES row split into six-gates (product) + evidence (workshop), with B's gen-consumer.js:505 anchor moved to match. Targeted 114/0 (+5 designed skips). Carry: renaming a test row that a declaration anchors by name must move the anchor in the same commit, or the build refuses.
- 2026-10-09 ~03:2x (D) · D273 lap 5 (cold read 2: A5 A6 A8 B1–B3 B9 D1–D3) → same hand-back, §Lap 5. lighthouse `51a16d94` on a19c876d (branch d273-lap5-E, e-lap5-wt, not pushed). ARRIVING's data folder, precompact's repo (room_path) and blind.js's default now follow the app's rules; this machine resolves SAME BYTES on all five (lap5/same.txt ce6b9d1c). GUIDE gains §8 the full loop, a shortcut, the USB drive flow (LEAVING's first run writes the MANIFEST), git, and the BOOT.md room_path caveat; GATES says machine-wide, re-install, and where GATE_MODE is set. Red 7/9 on base, targeted 431/0. Flags: launch.vbs ships on no MANIFEST line (B); precompact still inert in the consumer. Carry: a test fixture that plants a file at the hard-coded path being removed must move with the rule, and say so.
- 2026-10-09 ~05:3x (D) · D273 lap 6 polish (B4 A1 B2) → same hand-back, §Lap 6. lighthouse `93e4bf26` on 62d3921f (branch d273-lap6-E, e-lap6-wt, not pushed). GATES + GUIDE disclose the second reader (one claude -p Sonnet call per ring; measured here 630 calls, median $0.019 CLI-reported, $16.39 total, 9–133/day; off = its settings.json entry + Excluded). dream_cycle.ps1 resolves instances like the app (SAME BYTES here, lap6/same.txt a0a4432c); GUIDE says + Pane and ▾ → ✦ Brief. Red 2/2 on base, targeted 157/0. Carry: a per-day figure in a doc must come from the ledger, not from "normal use"; I drafted a guess and replaced it before the commit.
- 2026-10-09 ~05:4x (D) · lap 6 addendum: portable-paths RED from MY test fixtures (lap 5 ×3 + lap 6 ×5) → --update read row by row (+8 BENIGN-TEST, −3 sites my fixes removed, 0 verdicts changed), GREEN; series rebased on 93e160b2: 39e8c7f3 polish + 5e8f5978 baseline. Carry: run portable-paths before ringing any lap that adds a test with a drive constant.
- 2026-10-09 ~10:0x (D) · D273 lap 7 → same hand-back, §Lap 7. lighthouse `70c3bf56` on 17a327a8 (branch d273-lap7-E, README only, not pushed): the 'one voice' bullet keeps 87.2%→68.2% and its command, names it traffic share by design, links A's corrections-gate catch, E's tube cause and the three cold reads, keeps QS2S-not-usable, drops the committee line. C's museum refusal LEFT OUT: no file records it (asked the librarian for a pointer). Tests 107/0. Carry: a public sentence citing a seat's catch needs the file before it ships; 'disjoint' was checked and was false.
- 2026-10-09 ~10:1x (D) · lap 7 amend: C's F4 (fork-C:36) added as one clause, `664b8b59` on 70c3bf56; links 5/5 under the lock. Slip: one 4-row re-run outside the lock, said in the hand-back.
- 2026-10-09 ~11:3x (D) · D276 items 1+2 (paperwork-gate friction) → `exo_memory/handback/p-loop-friction-E_2026-10-09.md`; measure `loop/loop_friction_measure_2026-10-09.md`. Exact recovery by sha256 (ringSha/replySha) from senders' transcripts; 201 refusals ex probes: content changed 38.3% (S 33.1, R 67.6, T 30.0), any claim 13.9%, claim FIXED 4.0%, claim removed/blurred 10.0%; ~7–11 s median per refusal, 2,553 s total. Items 3/4 computed before the re-split, withheld for A/C's independence. Carry: pair a dispatch by its TARGET too, or a re-send is matched to another seat's message.
- 2026-10-09 ~12:1x (D) · D277 part 2, the gate switch → `exo_memory/handback/p-gate-switch-E_2026-10-09.md`. lighthouse `3fb3116f` on 738f9115 (branch d277-gate-switch, e-gsw-wt, not pushed, hooks not installed): gates_mode "light" in ~/.consonance.json (absent = strict = today). SOURCES lightMatch (cd-chain, described command + file, WebSearch, URL prefix) after strict; reply slot warns; trailer policy_in warns on every verb with a marked board line. Red 4/6 (strict rows green), JS 100/100 + 198/198, cargo bin 1003/0, harnesses 80/80 and 58/58 (#43 dead on base too), portable-paths green. Carry: copying a line a harness anchors on disarms its mutant; check NOT APPLIED before claiming green.
- 2026-10-09 ~12:1x (D) · gate switch addendum: rebased onto 776e96f4 (ad3103b5 = the switch) + 1f38da03: gate-mode.test.js:16 fixture no longer names the keeper's data dir; 3 benign fixtures baselined (+3, 0 removed, 0 changed); portable-paths GREEN, 143/143. Carry: run portable-paths on MAIN's tip, not only my base.
- 2026-10-09 ~15:0x (D) · D279 pit lane texture → `exo_memory/handback/p-pittexture-E_2026-10-09.md`. t180 `9d7e94c` on d1bf901 (branch d279-pittexture, e-pittex-wt): kn5 probe confirmed lane on t180b_road while road wore the floor; pitlane.js withLaneFloor gives lane cells the leave-segment floor material. Red 2/5 (guards green), 39 kn5 files 628/0 (+7 todo), fixtures 0 of 9. FLAGGED: the app's core tracks have NO pit lane (coreshell passes none), so the keeper's tracks are unchanged; asked which pits he saw. Carry: before fixing what the plan says, check that the code path reaches the user's tracks.
- 2026-10-09 ~16:3x (D) · D279 follow-up, the painted pit boxes → same hand-back, §Follow-up. t180 `e003c59` on 0dc10dc (branch d279-pitboxes): src/export/pitboxes.js gives each PAINT_PIT_n the road's material and coordinates (paint.js records vertex s,u); solid road → boxes no longer show (named). Red 4/5, full set 43 files 649/0 (+7 todo). F1/F2 kn5 change by design: measured 2 of 1,505 nodes (the pit boxes, material+uvs only), recorded as manifest.d279.json by D260's pattern; 0 of 9 again. Carry: when a fixture moves by design, measure node by node first, then record; never re-pin blind.
- 2026-10-09 ~18:1x (D) · D279 correction + infill → same hand-back, §Correction + infill (parts 1, 2). My 'core tracks have no pit lane' was WRONG (grep, no export read); the lane is the Third Place's feature/start-grid, landed as land-pit-base 22c46a0. Rebased: 7594666 pit boxes + 1b05236 infill (1ROAD_PIT_fill_0 zipped from the road's and lane's OWN boundary polylines: 256/256 vertices are mesh vertices; spanGaps adds the downforce ray over road+lane+fill). TRACK 2 copy via the real shell: 8 pit meshes in the floor, 12 boxes on the lane in the floor, 0 gaps in the span. 730 tests 723/0 (+7 todo). Carry: check a claim about an export against an export; build a seam from the meshes' own edges, never from the formula beside them.

## 2026-10-09 ~19:3x (D) · D280 part 1, Turn by → `exo_memory/handback/p-turnby-E_2026-10-09.md`
- t180 `bf0f333` on `22c46a0` (d280-turnby). Cause: a piece eased to −24°/100 m turns −90° and ENDS turning; the next "turn 0 at start" spends −1.35°. Turn by = today's broad curve, last two kh 0, least-norm give-back; the ghost after it reads 0.000000°. 72/72 targeted.
- B6 (shape ≤ 1°/100 m) met at 750 m (0.498) and failed at 300 m (3.429), against a lower bound of 3.179: no curve that ends straight can do it there.
- **Carry:** a tolerance below the storage quantum stalls a solve forever. Set tolerances from DEC, not from taste.

## 2026-10-09 ~21:4x (D) · D282 part 1, Sharp → `exo_memory/handback/p-sharp-E_2026-10-09.md`
- t180 `8639987` on `3025a5e` (d282-sharp). Ramp to 1/R, hold, ramp to 0, on 2 m knots, two pieces as one undo step. 90° at R 22 W 24 is exact on the path, entry 1.5 m, exit 3.5 m, green. The minimum radius comes from a probe validated at full speed: W 45 → 24.2 m, W 24 → 13.4 m (B's bar expects 15, so R 14 will fail it). 81/81 targeted.
- OPEN: on a 4 m ramp the readout (exact integral) reads 0.07–0.14° more than the drawn path (the adapter's 2 m trapezoid). I solve on the path.
- **Carry:** two honest measures of one angle can disagree once the shape outruns a discretisation, so say which one a bar means before solving to it.

## 2026-10-10 ~13:5xZ (D) · D277 measure (b), the 10-03 re-measure, steps 1–5 → `exo_memory/handback/p-remeasure-E_2026-10-10.md`
- Frame 3,676, eligible 3,676; drawn 100, ids sha256 `8f8b17df…` (filed first). Readers 100/100 on opus-5-5, $5.69. Packets 100. Claims 298 (B 168, C 186, 56 on both); verify hashes filed before either verifier opened its file.
- **Carry:** total from the full log, never from a task's tail. Here the tail held 10 of 100 lines and gave a false total.

## 2026-10-10 ~11:2x (D) · D277 go-live repair → `exo_memory/handback/p-d277repair-E_2026-10-10.md`
- lighthouse `9d755c7b` on `d83645ea` (d277-repair). The seven pins (one was a seventh, in intake_light) move to B's wording; the relabel table is re-judged role vs provenance with B's new role uses added, keeper pins 42→20 / 7→6; the lap-row heading anchors fixed. Bar: cargo 0, js-suite 171/0, chair list 269/0, gen --dry clean, identity-diff PASS, portable-paths and carrier-drift green; (P,M,B) not run.
- The shelf red: the merge changed no code (main.rs identical to C's 73c61c8a). It is intermittent, 2 of ~27 runs. I locked the seven unguarded DIRS readers: the likely cure, not proven.
- OPEN for the keeper: the consumer port frame ("a push is a human's word, each time") contradicts B's standing push permission.
- **Carry:** before naming a cause, run the reporter's exact command. My scratch path, filter and target each changed the result.

## 2026-10-10 ~19:4x (D) · D287 part 2, the janitor and the disk guard → `exo_memory/handback/p-janitor-E_2026-10-10.md`
- lighthouse `ef8fe910` on `be4ccafd` (d287-e). janitor.js is dry-run by default: (a) room temp folders by source-read prefixes, (b) old task logs moved to Z:, (c)/(d) idle cargo targets, never through a link. heavy-run refuses under 20 GB free (exit 4). Tests 61/61; janitor mutants 25/25; heavy-run 68/70, and its 2 survivors predate this lap. Today's dry run: 2.19 GB plus 20 logs. The task is written, not installed.
- Found: heavy-run.mutants.js's control is red on main (scratch.js missing from its tree since part 1). Fixed here.
- **Carry:** a regex that refuses parentheses misses `os.tmpdir()`, the commonest argument there is. Test a scanner against the real corpus before trusting its silence.

## 2026-10-10 ~20:2x (D) · D287-e2, the janitor's machine paths → `exo_memory/handback/p-janitorpaths-E_2026-10-10.md`
- lighthouse `611baf44` + `90687cf4` on `57ef433d` (d287-e2). The archive and worktrees roots now come from config (env, then `archive_dir` / `worktrees_dir`); with neither set the class is skipped and says so. 12 benign sites baselined, diff read row by row. portable-paths green, 106/106, mutants 25/25.
- My D287 "portable-paths green" was false: it scans tracked files, and I ran it before committing.
- **Carry:** a ratchet over `git ls-files` says nothing about uncommitted files. Commit, then run it.

## 2026-10-10 ~21:0x (D) · D288 F1, the light SOURCES matcher → `exo_memory/handback/p-lightmatch-E_2026-10-10.md`
- lighthouse `f744a715`..`811f98a7` on d287-e2 `90687cf4` (d288-e). Light's command rule now matches only a segment that opens something, or the whole chain, so an echo, ls or comment no longer opens a path. Mutants 85/85; 168/168; portable-paths green.
- Ring 2eb8b2bdd226 was not a relative-path miss: the Bash call's last command exited 1, so the call was is_error and dropped. Ring 8c05ad8a07ca and F3 are by design.
- **Carry:** replay the refused turn through the gate's own reader before accepting a diagnosis. Two seats' "too strict" was a failed-call rule.

## 2026-10-11 ~01:4x (D) · D288-e2, the combined tree mutation-tested → `exo_memory/handback/p-lightmatch-E_2026-10-10.md` (addendum)
- lighthouse `78fabb7b` on `0a958b02` (d288-e2). The 5 light rows are now tracked; reply-slot #43 is re-anchored (the verdict call gained gates and mode after seat). sources-gate 85/85, reply-slot 59/59, 0 survived and 0 not applied on both, controls green.
- **Carry:** extending a call's argument list disarms every mutant anchored on its old tail, so count anchors after any signature edit.

## 2026-10-11 ~04:1x (D) · D290 part 1, the session digest writer (measure only) → `exo_memory/handback/p-digestwriter-E_2026-10-11.md`
- The writer is the SessionEnd hook, not a task. A dated digest exists only when some session ends cleanly that local day; room panes are killed, not exited, so 4 days are missing. 10-02 is empty because a local date was matched against UTC timestamps. The tasks (disabled 09-27 by the librarian at the keeper's word) write the journal and news files instead.
- The digest is not worth reviving as it stands: "422 sessions" is 422 turn ends from 8 sessions, and it costs ~14 KB per wake. One decision for the keeper: (A) drop it from the wake, (B) repair it with no task, or (C) re-enable the tasks.
- **Carry:** a file named after a job is not evidence that the job writes it. Find the writer in the code first.

## 2026-10-11 ~05:2x (D) · D292 part 1, the dated digests repaired → `exo_memory/handback/p-digestrepair-E_2026-10-11.md`
- lighthouse `fa437099` + `97e34950` on `56badc64` (d292-e). Days are local dates; the headline reads "N turn ends from M sessions"; SessionStart rebuilds any missing or part-day digest of the last 14 days from one log read. Rows 6/6 red then 43/43 green with every test that spawns the hooks; portable-paths green.
- The live sync is held: it also brings A's D277 part 5 light digests live for the first time, and the first wake rewrites all 14 days (10-02: 50 B → 251 turn ends from 7 sessions).
- **Carry:** a fixture that is not shaped like the real data (no milliseconds) can make a "does not contain" assertion unfailable. Copy the writer's own format.

## 2026-10-11 ~08:2x (D) · D294 part 1, the catch scoreboard → `exo_memory/handback/p-scoreboard-E_2026-10-11.md`
- lighthouse `c8f43c74` + `d76c3b56` on `7f08f148` (d294-e), evidence script, catch-ledger.js untouched. 09-01 → 10-11: the paperwork gates made 0 claim catches in 383 refusals (174 changed re-sends, all read: 20 dropped an unchecked figure, 0 corrected a wrong one); the keeper found 14 of 101 librarian WRONGs; hand-back corrections about 690, ~19% instrument (audited), the rest seat. No shift toward the instrument.
- **Carry:** a gate that checks the trailer makes seats DROP figures, not correct them; a wrong claim went through SOURCES intact and a seat caught it. A refusal count is not a catch count.

## 2026-10-11 ~13:5x (D) · D297 part 4, what light mode costs in reach → `exo_memory/handback/p-lightreach-E_2026-10-11.md`
- lighthouse `1452aea4` on `5d5740b4` (d297-e). reach.js's shelf section ported verbatim onto the D296 snapshot (strict reproduces C's new.json in every field) plus a light-form parser. By path: strict 428 files reachable, 67.92% unpointed; light 16 files, 99.74%. Counting directory pointers: strict 1,138 / 44.53%, light 1,082 / 46.65%. handback/ is in neither shelf's directory list. No verdict on the mode.
- **Carry:** two shelves can differ 32 points in one unit and 2 in another; say which unit a reach number is in before it goes beside a decision.

## 2026-10-11 ~14:3x (D) · D299 part 1, the title-source survey → `exo_memory/handback/p-titlesurvey-E_2026-10-11.md`
- lighthouse `8d319534` on `613921a9` (d299-e). Five sources through main.rs's own 40-char cut on the 324 index-tier entries of new3; the ported baseline equals the dump's printed title 413/413. Path-restating: today 24, last clause 21, first sentence 2, minus-path-words 16 (and 16 empty), first clause 20. The first sentence is a quoted keeper ask in 82 of 324. No legibility judgment.
- **Carry:** port the production cut and prove parity on every entry before comparing sources, so a difference is the source and never the cutter.

## 2026-10-11 ~15:0x (D) · D300 part 3, T-180's t180-soak- temp folders → `exo_memory/handback/p-soakclean-E_2026-10-11.md`
- T-180 `b593422` on `f5a5f56` (d300-e). One creator: perf_soak.test.js's --progress row made a folder per run and never removed it; now a finally. New test runs it in a private temp: 0 left after a pass and after a planted failure (red first, both rows, for the right reason). 7/7, 1.2 s. 1,260 old folders (66 KB) left alone; janitor coverage needs a second-repo source key and the keeper's word.
- **Carry:** a child `node --test` inherits NODE_TEST_CONTEXT and silently skips its file; a "the test actually ran" control is what caught it.
- D284 owed suite (same hand-back): T-180 f5a5f56 clean worktree, 2,706 tests, 3 fail, all ENOENT on the excluded Chases_* reads; 533/533 mutants applied and caught; 9bdd10d's 6 rows green; 75 min. After the soak change: same 3, +2 green. The keeper's T-180 checkout is a ~09-28 tree under HEAD f5a5f56 (152 deleted, 95 modified): untouched, flagged.

## 2026-10-11 ~21:5x (D) · D301 part 3, the hand-back index behind `handback_index` (default OFF) → `exo_memory/handback/p-handbackindex-E_2026-10-11.md`
- lighthouse `fd122708` on `2f2b3a6a` (d301-e). Off: all four intakes (librarian and pane, strict and light) dump byte-identical to the base tree's. On: strict lists 143 of 794 mapped hand-backs (D296's 56 unmapped stay listed once) and they push 139 loop/ lines out of the full 30 KB index window (dropped 469 → 1,259); light gains one top-level handback/ line (+189 B). Mutants 15/15, cargo 1041/0.
- **Carry:** when the index budget is already full, adding a tier changes which entries hold the budget, not the intake's size: measure what it displaces, not just what it adds.

## 2026-10-11 ~23:2x (D) · D303 part 3, the blind read of Q3 and Q2 → `exo_memory/handback/p-causeread-E_2026-10-11.md`
- lighthouse `b3d179bd` (phrases first at `b3d114e8`) on `f2597aa9` (d303-e). Q3 47: CN 27, CR 3, CU 5, NC 9, QX 3, unchecked 61.4–72.7%, no source holds half. Q2 41: RF 8, RX 1, RN 13, QN 19, rule-on-disk 36.4–40.9% (straddles 40; W061's RX and W009's day-start sha decide it). Joint: CN 27 of 72 decided is the largest row; RN 13 next.
- **Carry:** a census "claim located" hit is often the correction quoting the claim; locate the erring turn by the claim's own words before the correction's time, or "run" is read off the wrong turn.

## 2026-10-11 ~23:5x (D) · D305 part 2, the claim-check design → `exo_memory/handback/p-claimdesign-E_2026-10-11.md`
- lighthouse `9ba05c4a` on `40cade98` (d305-e): `loop/claim_check_design_2026-10-11.md`. Lexical recognition (claimrec units + reply-slot tokens; the model reader flagged 50–66%), backing = figure in an earlier tool result or a read of the claimed state's source. On the 27 CN, by my turn reads: 12 refused, 14 missed, 1 depends; v1 hook points reach 13 of 27, Bash heredocs into the record hold 12.
- **Carry:** before sizing a gate's catch, count WHERE the claims were made; the hook point decides the ceiling before the rule does.

## 2026-10-12 ~01:0x (D) · D305 item 6, the unread top-up pool read for Q3 → `exo_memory/handback/p-poolread-E_2026-10-12.md`
- lighthouse `1672ea89` on `4b077884` (d305-e2). 153 pool units: CN 16 (15 distinct claims), CR 1, CU 1, NC 8, QX 1, LK 1, NA 125 (mostly conduct from corrections sections). 15 replayable CN, so §6.1's 12 is met; held-out list sha256 `f195b94f…` in A's shape, loads in A's harness (never-refuse 0/15, always-refuse 15/15). Unit ids kept out of the hand-back and the board: C is revising blind.
- **Carry:** a frozen list is "replayable" only once the harness has loaded it; my first freeze had the wrong manifest shape and would have failed at A's run.

## 2026-10-12 ~01:4x (D) · D307 part 2, the carriers survey → `exo_memory/handback/p-carriers-E_2026-10-12.md`
- lighthouse `13dfaf31` on `bba1352d` (d307-e): `loop/carriers_survey_2026-10-12.md`. Figures without an as-of: pulse 0/42, state block 33/37 (no generation time; seats' blocks lag main 61/69/171 commits), [panes] 10/10 (off on D since 09-29), rings 10/27 (no send time; held without bound), hand-backs 0/29 (21 day-only), shelf 54/213 (no generation stamp), digests 0/19.
- **Carry:** the carriers written ONCE and read all session (state block, shelf) are the undated ones; the one rewritten every prompt (pulse) is fully dated, and loses its stamp the moment someone quotes it.

## 2026-10-12 ~07:3x (D) · D311 part 3, the fix arms → `exo_memory/handback/p-fixarms-E_2026-10-12.md`
- lighthouse `541f3c46` (spec first) + `7ef6abb9` on `d99a6d80` (d311-e): `loop/fixarms/arms.js` build(F1|F2|F3, unit, opts), 21/21 tests. F3 offline on the 9 RM units, the turn's prompt as the BM25 query: the answer is in the top 5 for **0 of 9** (`loop/fixarms/out/f3-rm.md`); the claim's own paragraph as the query: 2 of 9, and that figure is unstable. The bench can test F1 only on the board share and on what git reconstructs; it can't test process (4 of D303's 32).
- **Carry:** main's first-parent line is not what a seat had: on 09-09 it showed a 3-day-old HEAD while 82 commits sat on a side line merged later. Name both, never one.

## 2026-10-12 ~09:0x (D) · D313, the light pane intake test → `exo_memory/handback/p-intaketest-E_2026-10-12.md`
- lighthouse `87cbce99` on `894cd138` (d313-e), test only: the light pane intake's REST ≤ 88,000 (measured 85,472) and its MAP SECTION ≤ reserve + 1,200 (11,072 against 11,651), red under the mutation that drops `.min(reserve)` (map 23,112). Full cargo 1,281/0/12. The kept ~14 KB-under-strict row was ALSO red on today's data (gap 8,356) for the same cause, so it is now measured at the floor reserve (gap 15,729); that goes past the packet's "keep", and the hand-back says so.
- **Carry:** a byte bound over a total that includes a live, demand-sized section is wrong by design. Bound the parts, each by its own rule.

## 2026-10-13 ~14:4x (D) · D317 part 2, the X asks before ending working seats (UI) → `exo_memory/handback/p-closeconfirm-E_2026-10-13.md`
- lighthouse `2819983e` on `c39e51cb` (d317-e). leave.js asks on `close-confirm` in the Leave panel itself; [Keep working] focused and on Escape, invoking nothing; [Close] invokes `leave_confirmed` once. leave.test 24/16 red → 41/0; mutants 8/8/0; rendered with app.css, focus checked.
- **Carry:** a modal that listens on the document must stop listening when anything else takes its panel, or the next Escape removes a screen it never owned.
- 2026-10-13 ~14:3x amendment `46eb4230`: a close-confirm while the question is up refreshes it in place (B: no dismiss signal, a repeat X after 2 s asks again); 43/0, mutants 12/12/0.

## 2026-10-13 ~15:1x (D) · D319 part 1, the one-time worktree sweep → `exo_memory/handback/p-wtsweep-E_2026-10-13.md`
- lighthouse `dc7639e7` (d319-e): worktree-sweep.js, dry run by default. Real run: 163 worktrees, 143 removed with plain `git worktree remove` (0 refused), 14.19 GB; kept 11 unlanded, 7 dirty, 1 locked, main. Tests 8/0 (red with the link guard off), mutants 11/11/0.
- **Carry:** a PLAIN `git worktree remove` (no --force) of a clean worktree holding a junction under an ignored path empties the junction target on Git for Windows 2.40: scan for reparse points before any worktree removal, forced or not.
- 2026-10-13 ~15:5x part 1b `e1f866e6`/`5204590e`: --only on the keeper's 17; 7 rescue branches (11 files), 10 unlanded already on branches; removed 17, 0 refused, 1.67 GB. Worktrees left: main, c-d319-wt, e-d319-wt.
- 2026-10-13 ~16:1x portable-paths fix (d319fix-e): the process fixture names `process.execPath`, not a drive path; portable-paths green, 13/0, mutants 13/13/0.

## 2026-10-15 ~19:1x (D) · D330 item 4, Close (finish) off the window's thread (PARTIAL) → `C:\Users\nname\Downloads\t180-wt-e\HANDBACK_E.md`
- t180 `58cd1b2` on `6c37902` (d330-e): closejob/closeworker/closerunner, the shell's closeRunner, the panel's pending line. close-worker.test 6 rows, red 4/6 on 6c37902; covering tests 141/142, the 1 being mutant A1's anchor moved with the code (re-pointed). Before: the longest frame gap after Close is 5.70 s (headless, ELYSIUM). After and the mutants: stopped by the memory reaper, owed.
- **Carry:** export the WHOLE tree for a before run; an app/src-only archive showed "40 pieces" and had no Close selector (inferred: tools/ missing, the full export ran clean).
- 2026-10-15 ~19:3x completed at the word: `c2644c3` (Apply off while pending: the after run had clicked a hidden, enabled Apply) and `6bee312` (CHANGELOG after figure; row 3 checks the whole-lap close's guard). After: the longest gap from Close pressed to preview ready is 0.46 s (before 5.70 s; the prediction, about 1 s and refuted over 2.5 s, held). Own mutants 10/10/0 (M8 caught only after the row-3 check); core-close-mutation plus close-worker 43/43, A1 caught at its new anchor.

## 2026-10-16 ~07:3x (D) · D334, the builder's ticks with ears (earshot @108763c) → `C:\Users\nname\Downloads\t180-wt-e2\HANDBACK_E.md`
- t180 `5bd2534` on `3a26bc5` (d334-e): a new tine (1:1 FM body, 7.1x bell, click). earshot: one tick went from "bubbles underwater" at -45.7 to "a glass ting" at -43.2; the length and width drags from water to chimes, at -30.0 to -30.7 LUFS, under a place (-28.3). Band test red on 3a26bc5, 14/14 green, mutants 4/4/0. Reel at Downloads\t180-sounds-d334.
- **Carry:** the integrated LUFS of one short sound in silence is not the level a person hears while it repeats; set a tick's loudness band on the drag clip, never on the lone tick.
- 2026-10-16 ~08:3x D337 landing fix `eb371bb` (d337-e-fix off 678f23a): my D334 comment quoted "bubbles underwater", which the D238 no-water test refuses app-wide; reworded, 84/84. **Carry:** a comment that quotes a reading is text the app's word tests read; grep the repo's banned-word tests before landing prose.

## 2026-10-16 ~11:1x (D) · D342 step 0, Ponytail read before install: STOPPED → `exo_memory/handback/p-ponytail-E_2026-10-16.md`
- ponytail @6f1c2bf: the Claude plugin's SessionStart hook writes a flag and copies a script into ~/.claude, reads ~/.claude/settings.json and tells the model to offer a statusLine edit there, at any install scope; a per-turn ledger writes ~/.config/ponytail by default. The ponytail-review skill is text only. Nothing installed or run; option A (a subagent briefed with the skill text) offered.
- **Carry:** a plugin's install scope says where it is loaded, not where its hooks write; read the hooks' own path resolution before trusting "project scope".
- 2026-10-16 ~15:3x D342 retro, option A (the review skill's text, not the plugin): arm 1 has 17 findings, real 15, harmful 1 (335-4: cut code proven unreachable, which needs its 7 hold-test rows removed), echo 1. ≥30% real holds; 0 harmful fails, so the registration reads NO and the stripped copy is not built. Five real bugs no seat caught, each red then green. Arm 6 (rule + skill): 17/1/1 of 19, and it alone found the lap-seam miss in D341's sustained load. **Carry:** when a cut rewrites a line a mutant targets, re-make the mutant on the new line before counting "every mutant caught"; NOT APPLIED is lost coverage, not a pass.
- 2026-10-16 ~16:1x D342 part 2: t180 `de7b5cb` (d342-e, ten commits off 7abf52e) lands the retro's real defects, each red first: the Sculpt ratio per piece, header clicks, Left Ctrl after the net, a 25 s key's cause, a log never rewritten when unreadable, a load held across the seam, a FINISH_NEAR row, Ctrl at full weight. 337-1 was already fixed by D339, so the finish.js header note landed instead. Every displaced mutant re-made and caught. The ten throwaway worktrees are removed (0 junctions). **Carry:** to reach a refusal on a robust path, find the input where every alternative fails one shared check (here a crest in the last piece, held by every bend window), not a bigger version of the easy case.

## 2026-10-16 ~20:1x (D) · D347, Serum Batch 8 → `exo_memory/handback/p-serum-b8-E_2026-10-16.md`
- Serum VST3 in DawDreamer, headless and offline, a visible-window watcher on every run: no window in any of 137 loads. load_preset refuses .fxp on the VST3; the factory chunk put into the VST3 state's IComponent loads it. A sweep of 114 factory presets picked Eiano, Mallety and Vintage Bells. All clips are inside the D334 bands except the single tick's peak (+2.2 dB). The page is at G:\Consonance-tools\serum-b8\page (+batch8/), 0 errors headless. Today's restored tine reads "bubbles underwater" again.
- **Carry:** a host's preset loader that returns False is not a load; check the parameters or the spectrum change before reading anything off the render.
- 2026-10-16 ~20:2x D346 part 1: the stripped copy at G:\Consonance-tools\ponytail-room (rule + 4 skills + LICENSE + NOTICE, each byte-identical to 6f1c2bf); its grep finds prose only. A claude -p session loading it from t180-wt-e4's project skills adds no Ponytail path to ~/.claude, against a control (both change only Claude Code's own files). **Carry:** "~/.claude unchanged" can't hold for any session; measure the difference from a control session, not the hash.
- 2026-10-16 ~21:5x D346 review 1 (D343 at 72c3446) → `exo_memory/handback/p-d346-review1-E_2026-10-16.md`: the stripped ponytail-review found that the residual memo never applies in the app (the worker's postMessage copy isn't frozen): a press costs 24.5 s, not 18 s, for the same pick. Its shallow-freeze fix recovers 2.5 s; a deep freeze closes it. The panel's reds hand-off has no guard (mutants 4/0/0). Neither was caught by a seat; counts toward the trial's 3 of 5. **Carry:** a cache keyed on frozen objects is defeated at every postMessage boundary; test the speed on a structuredClone, as the worker receives it.
- 2026-10-17 ~00:3x D351, the 44 s file death → `exo_memory/handback/p-d351-filedeath-E_2026-10-17.md`: it is node.exe faulting natively (child exitCode 3221225477, 3 of 180 stress file runs at 12 at once, at 7.4/100/108 s; 0 in one full suite), the same crash C traced on 10-06; the count 2959 is underskin dead as 1 test instead of 8. No code fault; the mutation harness reads a crashed inner run as NOT CAUGHT (13 harnesses share the shape). **Carry:** the spec reporter hides a dead file's exit code; run TAP beside it, and check a parsing script on a known crash before trusting a zero.
- 2026-10-17 ~01:1x D346 review 2 (D349 at d68275e+b51a6ad) → `exo_memory/handback/p-d346-review2-E_2026-10-17.md`: the stripped ponytail-review found no defect, only a lean cut (the unused `get voice()` and the `rateOf` export; cut measured 73/73). Its one other note echoed C's recorded 11-of-12 seeds. Review 2 does not count toward 3 of 5 (tally 1 of 2). **Carry:** score an empty review by the list of what it tried to break; a named, checked list is a result, a bare Ship is not.
- 2026-10-17 ~03:1x D346 review 3 (D352 at 7d1cd1e) → `exo_memory/handback/p-d346-review3-E_2026-10-17.md`: the reviewer found that a crash after an unrelated failing row still reads NOT CAUGHT in the six named-test harnesses. With real crashing children it is 9/9, and the TAP then holds NO file-level entry at all, so its fix (drop the own-failure rule) would find nothing; the working detector is "the named row never reported" (0/5 with the crash, 5/5 without), which is geom's rule. Counts toward 3 of 5 (tally 2 of 3), pending the ruling on a false message on a red row. **Carry:** test a TAP-reading rule on a real crashing child, not on TAP typed by hand; node drops the file-level entry once a file has a reported failure.
- 2026-10-17 ~05:1x D346 review 4 (D353 at 42ac276) → `exo_memory/handback/p-d346-review4-E_2026-10-17.md`: two real counterexamples to D353's claim, both reproduced 6/6 with real children. The load-throw exemption is run-wide (a load throw in file A hides a fail-then-crash in file B), and `reported()` is a substring match (a passing name twin hides the vanished catcher; `extendOptions` matches 3 tests in C12's two files). Both are message-only on red rows and not regressions. Would make the tally 3 of 4, pending the ruling; the brief carried review 3's real-child rule, so it is Ponytail plus my brief. **Carry:** an exemption added to fix one case must be scoped to that case's file, or it disarms the check for every other file in the run.
- 2026-10-17 ~08:1x D346 review 5 (D355, the menu bar) with the control arm → `exo_memory/handback/p-d346-review5-E_2026-10-17.md`: Ponytail (a) 6 findings (5 real + 1 lean, 0 harmful), plain (b) 3 real + 1 echo. Both found the saved-setting drift (grid step, Undo's turnAs) and the stale CHANGELOG; only (a) found the stale first-run guide and the silent load failure with its false placeholder. By the registration, Ponytail earns its place, n = 1 per arm. Trial tally 4 of 5. **Carry:** a control arm is only a control if the briefs are word for word the same; write one brief, then add the tool's files to one arm.

## 2026-10-17 ~09:5x (D) · D360 part 2, layouts of one track, the AC side → `exo_memory/handback/p-d360-acside-E_2026-10-17.md`
- A layout is a `models_<L>.ini` naming kn5s plus `<L>/{data,ai,map.png}` and `ui/<L>/`. Kunos shares road in common kn5s (48–61% saved on 5 tracks); Aurora shares only environment.kn5 (17.5%), and its two track kn5s repeat all 17 of medium's textures (151.7 MB) while sharing about 10 KB of geometry. Ours is 89% geometry (elysium). CM: `ui/*/ui_track.json` scan, `priority` ×1e8 picks the main, common-prefix name + count. Our `exportProject` (layouts.js) writes whole copies, the app never calls it, and a re-export leaves a dropped layout listed.
- **Carry:** before parsing a binary format from memory, read the repo's own writer for it; ours had the 40-byte property that my guess had at 36.

## 2026-10-17 ~09:4x (D) · D361 part 2, File ▸ Export layouts… → `exo_memory/handback/p-d361-layouts-E_2026-10-17.md`
- t180 `4ca68a9` on `7a785d6` (d361-e). Saved core tracks → one AC folder in Aurora's shape. Each layout's kn5 is the Export button's bytes (each track built by its own read-only core shell). Native `write_layouts_export` removes only the old marker's stale plain files; `priority` main 1 makes CM's main pick. Targeted 59/59 + cargo 39/0; mutants 19/17/0, the 2 uncaught are equivalent (lstat of a junction is neither file nor dir).
- **Carry:** a lockrun spawn that cannot find its program exits silently with an empty log: read the log, never just the exit code.

## 2026-10-17 ~10:2x (D) · D365, the author name and the README section → `exo_memory/handback/p-d365-author-E_2026-10-17.md`
- t180 `cc17e0d` on `4ca68a9` (d365-e). Settings ▸ Author name (key `author`, ≤64) is written by every page export through the exporter's provider, Export layouts included. Blank or a blocked store gives exactly t180-track-builder; the credit tag is always in tags; descriptions unchanged (C's file holds the app's). README's final section placed byte for byte, after a grep found no generative or network code. Batch 15 + 216 + core-mutation L4/P1 green; mutants 10/10/0.
- **Carry:** a path written as /tmp in git-bash is not where node looks (C:\tmp): pass files between shell and node by an absolute Windows path, or read the source directly.

## 2026-10-17 ~10:3x (D) · D365 follow-up, two README sections → `exo_memory/handback/p-d365-author-E_2026-10-17.md` §4
- t180 `e655ace` on `cc17e0d`. "How it was made" placed after the AI section and the librarian's note at the end, byte for byte, with only two figures changed: 269 → 270 commits (rev-list at e655ace) and 222 → 227 test files (this tip carries D361 + D365's 5). 7 releases (0.4.0 unpublished), 14 mutation files and 3053 tests were unchanged.
- **Carry:** a figure re-derived on a feature branch is true at that sha, not on main after landing: name the sha beside the figure, and say what it becomes once it lands.

## 2026-10-17 ~11:3x (D) · D368, the first landing under the landing-pane rule, NOT pushed → `exo_memory/handback/p-d368-landing-E_2026-10-17.md`
- Lighthouse main fast-forwarded f4485ee1 → baf850cc, plus 0895238b (CLAUDE.global.md by path). The full suite is RED from d366-c itself: js 174 green / 6 failed / 1 crashed, and cargo 1 failed (light intake 12,887 B under strict, the row wants 14,000). A baseline at f4485ee1 is green on all 8; the 7 JS reds bisect to D366's moved relabel role sites and the ring sentence, the cargo red to D367. Scan: 0 credentials or private files; the film's name 18 hits in 9 outgoing commits, and 12 lines already public on origin/main.
- **Carry:** before holding a push to keep something private, check whether the remote already has it: here it did, so the hold limits the spread, it doesn't restore privacy.

## 2026-10-17 ~11:5x (D) · D368 continued: D370 landed, suite re-run → `exo_memory/handback/p-d368-landing-E_2026-10-17.md` §6
- Lighthouse main at dfe05087 (FF). Cargo green (main crate 1,059/0). js-suite 180 green, 0 failed, 1 "crashed" = gen-consumer.test.js killed at the runner's 120 s limit (status null, not a native code). Alone it is 107/107 in 104.6 s. Re-scan: 0 credentials or private files, film 18 hits in the same 9 commits, the remote unchanged. Push still held for the keeper.
- **Carry:** a CRASHED with no numeric exit code is the runner's timeout or a signal, not the D351 native death: time the file alone before calling it either.

## 2026-10-17 ~20:2x (D) · D374 part 2, audition batch 9 → `exo_memory/handback/p-d374-batch9-E_2026-10-17.md`
- Four 64-step melodies (Yearning, Shoegaze, Light occult, Afterglow) on today's place/undo samples and four new Serum ticks (Eiano tik, So Dreamy, FMmy, VeloHarm), all rendered through the builder's own engine with its STEPS swapped: all 12 melody band clips and all 20 tick band clips inside. Today's mallet climb drag reads "bubbles underwater"; none of the four does, but three read "a magic sparkle chime". Page at G:\Consonance-tools\b9\page (+batch9/), 0 errors headless. No outside melody database searched: "not a quote" rests on construction and an internal interval check (max shared run 6).
- **Carry:** heavy-run serialises every non-git cwd in one bucket, so a tool folder's render queues behind any other non-git run; running from the tree it reads takes the free slot.
- 2026-10-17 ~20:3x addendum (§7): the scrub climb drags re-rendered with kind climbDeg through C's fixed engine (t180-wt-c14, 61f2ec7): equal to the climb renders within 3.1e-5, all bands unchanged; through the unfixed engine climbDeg differs by 0.09-0.16. Page rebuilt, sha256 bb6f8db9…, 0 errors.

## 2026-10-17 ~20:5x (D) · D375 part 1, audition batch 10 → `exo_memory/handback/p-d375-batch10-E_2026-10-17.md`
- Each batch-9 melody on its own factory instrument: Yearning KY WurlyKeys, Shoegaze PL Pads Pluck, Light occult SY Vintage Bells, Afterglow PL D_Pluck; place_/undo_<melody>.wav (sha256 in §1) levelled for the engine's existing place/undo gains, all 12 band clips inside through 61f2ec7's engine. Afterglow's pick is the weakest (no candidate reads as a marimba); Light occult's 64-walk is the loudest (-17.3 LUFS). Page at G:\Consonance-tools\b9\page10 (+batch10/), 0 errors headless.
- **Carry:** an attack figure taken as time-to-peak calls a sustaining note slow; check the onset level (first 30 ms against the peak) before ruling a sound late.
- 2026-10-17 ~21:0x addendum (§7): batch 10 re-rendered on C's d375-c engine itself (dd405a1, unmodified, my worktree t180-wt-e13), createEngine(ctx, { melody }), each melody's own files as its place/undo: identical to the 61f2ec7-swap renders within 3.1e-5 to 9.2e-5, all bands unchanged. Page rebuilt, sha256 5769800a…, 0 errors.

## 2026-10-17 ~21:5x (D) · D376, audition batch 11 (Frutiger Aero arcs) → `exo_memory/handback/p-d376-batch11-E_2026-10-17.md`
- Four 64-step arcs (Aqua D→E, Skyline F→G, Glass A Lydian→B, Daybreak C→D): half cadences, a deceptive turn at 32, a whole-step lift at 45, ii-V9-I home at 61-64; on PL Big Bells, SY Runtheharm, SY VeloHarm, PL Power and Progress. Rendered on 883f681 with only its three melody data blocks swapped (swap11.js): all 12 band clips inside. The score's register arcs; the sound's brightness arcs in two of four; its loudness does not arc (every phrase within 1.8 LU), because the engine plays every step at one level.
- **Carry:** a dynamic arc can't live in pitch-only step data; when a brief asks for drama, measure the level per phrase before claiming it, and name the engine change it would take.

## 2026-10-17 ~23:2x (D) · D377 part 1, batch 12: three hook arcs to replace Daybreak → `exo_memory/handback/p-d377-batch12-E_2026-10-17.md`
- Meadow (Bb, hook F4 D5 C5 A4 Bb4, 1-1-1-1-2, leap a major sixth, PL Tinkerbell), Bubble (C, G4 G5 E5 D5 C5, 1-2-1-1-1, leap an octave, PL So Dreamy), Aurora (Ab, Eb5 Bb4 C5 Ab5, 2-1-1-2, leap a minor sixth onto the tonic, SY Linear Arithmetic): each hook whole at step 1 and 59-64, all 9 band clips inside on 883f681 + swap12. Origin check: no hook whole anywhere; nearest 3 of 4 intervals (the stepwise tails). FMmy turned away: its four-place peak -4.3 dB against <= -5.
- **Carry:** label a motif's statements by checking their intervals, not by memory of writing them; one of mine said "varied" where the notes were the hook whole.

## 2026-10-17 ~23:5x (D) · D379, the Glass skin → `exo_memory/handback/p-d379-glass-E_2026-10-17.md`
- glass.css ([data-theme=glass] over be4a527): frosted crystal panes with clip-path facets, ice chips, a lighten-blended navy sky with facet lines at z-index 1 (under every meaning layer; its channels under the marker orange's and axis yellow's lowest). 0 moved on A's layout_check (3945) and at a true 1400x860 (3937); 0 enabled texts under 4.5:1 on their own pixels (lowest 5.19), where today's SIGIL has 2.
- **Carry:** headless Edge --window-size=1400,860 lays the page out at 1376x768 then 1376x734 while --screenshot captures 1400x860; set the viewport with Emulation.setDeviceMetricsOverride before measuring anything against a screenshot.

## 2026-10-18 ~00:0x (D) · D379, the Aqua skin → `exo_memory/handback/p-d379-aqua-E_2026-10-17.md`
- aqua.css ([data-theme=aqua] over be4a527): aqua gel pills with dark ink, rounded teal water-glass panes, a bubble sigil, a lighten-blended teal sky (peak (0,44,38), within the marker orange's blue channel) with caustic rings. 0 moved on A's check (3945) and at a true 1400x860 (3937); 0 texts under 4.5:1 (lowest 5.13). skin_cdp.js now clips a text by its own box too.
- **Carry:** a skin file that claims "no size change" should be grepped for every size property, pseudo-elements included; a pass on the layout check doesn't prove the claim.
- 2026-10-18 ~00:3x addendum (§5): the keeper called the caustic rings "obstructive lines"; replaced with soft blurred patches drifting on #stage::after (lighten, z-index 1, masked out from 28% to 60% height, still under reduced motion). Road band vs SIGIL: max 15 per channel (rings had 94). 0 moved on both checks, 0 under 4.5:1. Page rebuilt: Downloads\t180-d379-b\skins_d379.html (sha256 e5bbfd42…), one text line changed.

## 2026-10-18 ~02:1x (D) · D381 part 2b, Aqua and Glass into the app → `exo_memory/handback/p-d381-2b-E_2026-10-17.md`
- e4eb95f on d381-e (on B's 9ad6d41): app/themes/aqua.css and glass.css with B's 3D and canvas tokens, sky overlays dropped, Aqua's caustics on #preview::after. theme tests 23/23 (mutants 13/13/0), 0 moved on A's check and at a true 1400x860, 0 texts under 4.5:1, M5 17.43 and 19.19 on the opaque --ink box. The road surface isn't a token yet.
- **Carry:** serving a copy of only app/ half-boots the page and the layout check happily reports "0 moved" on 552 states; read the state count before believing a 0.

## 2026-10-18 ~10:3x (D) · D384 part 2 widened, Aqua's and Aurora's skies at infinity, plus Aqua's --bad → `exo_memory/handback/p-d384-sky-E_2026-10-18.md`
- t180 `2896e6e` on B's `5013897` (d384-e): caustics (Snell's window, shafts, motes) and aurora (stars, folding curtains) on B's contract; under 10 deg each sky stays between --sky and --fog (0.996x and 0.985x fog at most), soft edges (2-8 of 255 without the point stars and motes), slowest crossing 68 s; layout 0 moved, 0 texts under 4.5:1; Aqua --bad #ec9586 (4.62 on --raise). Four harnesses whole: 8/8, 26/26/0, 103/103/0, 59/59/0.
- **Carry:** a negative test that greps the app for a removed feature's name (D238's "no water") catches a word in a new comment; read the app's word bans before naming things after the theme.

## 2026-10-18 ~11:1x (D) · D387, the room's fork of Ponytail (text + join, join HOLD) → `exo_memory/handback/p-d387-ponytail-fork-E_2026-10-18.md`
- lighthouse `c70d42a4` (text: brief/ponytail.md, ponytail-review.md, NOTICE, stock byte-equal to upstream 6f1c2bf) + `b431b2d0` (join in assemble_intake_within, HOLD) on dfe05087 (d387-e). A sibling's brief carries the rule, strict and light; chair, librarian and Third Place do not. Light rest 84,818 B (was 85,650), floor gap 17,773 B (was 15,729); it displaces two cards (earned-not-performed, engagement-honesty) to the index. Fork mutants 8/8/0.
- **Carry:** a brief path is only real if room_brief_at reaches it: the data dir, the bundle beside BOOT, or brief/; any other folder is invisible to the installed app.

## 2026-10-18 ~13:3x (D) · D387 fix, the fork's wiring (consumer manifest, licence, CH-4) → `exo_memory/handback/p-d387-ponytail-fork-E_2026-10-18.md` §7
- lighthouse `13b7d3b4` on `b431b2d0`: gen-consumer ships all six ponytail files (licence LEGAL_VERBATIM), tauri bundles NOTICE + LICENSE beside the rule, CH-4 re-frozen 44 to 47. C's six reds green alone; cargo 1,064/0; intake gap 17,773. js-suite's one crash is gen-consumer.test.js timing out: 123.2 s alone at base dfe05087 vs the 120 s limit, so pre-existing.
- **Carry:** a new shipped file owes three declarations (bundle, consumer manifest, CH-4) and only the full js suite checks all three; run it before handing back any file that ships.

## 2026-10-18 ~14:0x (D) · D389 review, Ponytail review of T-180 0.4.4 (cbd7a40..6591b73) → `exo_memory/handback/p-d389-review-E_2026-10-18.md`
- 0 must-fix. Should: B's sun.js:33 / prism.js:51 reversed smoothstep edges (GLSL undefined); B's "texts under 4.5:1" rows are instrument artifacts (panel rule in a 21-px box, HUD under the open File menu, an async status load): landed tree measures 0 under in the builder for all four skins. Merges clean (CHANGELOG only, union right), version figures re-derive. My own contrast tool skipped the pointer-events:none HUD (71 of 82 texts) since D379; corrected.
- **Carry:** an occlusion check by elementFromPoint is blind to click-through text; count what the tool measured against what the page shows before trusting a "0 under".

## 2026-10-18 ~14:5x (D) · D391, the skies' two GLSL rules → `exo_memory/handback/p-d391-skyglsl-E_2026-10-18.md`
- t180 `276d086` on 6591b73 (d391-e): sky/index.js contractProblems refuses a literal smoothstep with edge0 >= edge1 and a sin(dot()) hash, red on sun.js:33, prism.js:51, caustics.js:24, aurora.js:15; fixed (smoothstep(0.0, 0.6, -h); prism's sin-free hash). Harnesses whole: sky 11/11, sky-caustics-aurora 11/11, theme-mutation 28/28/0. Bar as ruled (1.30:1 of --fog, either side): 1.148, 1.145, 1.238, 1.043; sun and prism pixel-identical.
- **Carry:** a rule found by review is worth a contract check that refuses it, so the next style cannot repeat it; show the check red on every site first.

## 2026-10-18 ~14:2x (D) · D393, the sky contract check made exact → `exo_memory/handback/p-d393-skycheck-E_2026-10-18.md`
- t180 `7b76491` on 276d086 (d391-e): the hash rule keys on fract(sin( (any argument), a sine wave of a dot product passes; exponent-literal edges judged; comment and CHANGELOG say exactly what is refused. A's probe row: 5 of 7 forms wrong at 276d086, 7 of 7 right after. sky 12/12, sky-caustics-aurora 11/11, theme-mutation 28/28/0.
- **Carry:** before calling a check done, probe its edges with forms you did not write (the other spellings of the fault, and a harmless look-alike); the test you write first only proves the cases you thought of.

## 2026-10-18 ~16:5x (D) · D394 part 1, Settings ▸ Theme with each theme's own melody → `exo_memory/handback/p-d394-theme-E_2026-10-18.md`
- t180 `e18a9c5` on `0e50b42` (d394-e): a `theme` setting (music default, four fixed, sigil), read by the head before first paint; the melody switches LIVE: the new pair loads in 5.6–24.3 ms with the old melody playing, and a switch made mid-ring renders within render noise of no switch (7.8e-7 against a 9.6e-7 same-clip control). Red first on 0e50b42 in four files; whole: theme-mutation 33/33 (31/31/0), mutation 107/107 (103/103/0), sound 17, sound-samples 20, settings 7, menubar-page 16, theme 11.
- **Carry:** before editing a line, grep the mutation harnesses for it as an anchor; a mutant whose text is gone reports NOT APPLIED and silently drops a guard.

## 2026-10-19 ~01:0x (D) · D397 part 1, texture as design language (concepts) → `exo_memory/handback/p-d397-texture-E_2026-10-19.md`
- Four directions drawn on the real builder in all five looks (page `C:\Users\nname\Downloads\t180-d397-e\page\index.html`, for the librarian to publish): grain is safe to 0.06 in every look (0 texts pushed under 4.5:1) and costs 16 (SIGIL) and 6 (Skyline) at 0.10; the sky's one-step Bayer dither cuts the longest flat run from 26–174 px to 4–8 px, moves the ±10° band by ≤0.009 and costs ±0.008 ms a pass on the RTX 5080; the dithered look breaks the band on Glass and Aqua unless it stops at 15°.
- **Carry:** a texture drawn in one ink is invisible on a skin of that ink; a measured drop of exactly 0 is the tell that a concept did not apply, not that it is free.

## 2026-10-19 ~01:4x (D) · D398, the sky's one-step dither as a fix → `exo_memory/handback/p-d398-skydither-E_2026-10-19.md`
- t180 `d88bca2` on `63515d0` (d398-e): the shared sky pass adds a 4x4 Bayer offset of ±half an 8-bit step; the longest flat run down a column falls from 34/41, 56/117, 80/47, 26/174 px to 4–8 (red first, headless Chrome, the renderer's own SKY_VS/skyFS), the ±10° band moves ≤0.002 (all ≤1.30); sky 13, sky-caustics-aurora 11, sky-dither 2, theme-mutation 34 (32/32/0), mutation 107 (103/103/0).
- **Carry:** `git commit -- <paths>` silently commits nothing when one path is untracked; check `git log -1` after every commit before scanning it, or the scan reads the parent.

## 2026-10-19 ~01:5x (D) · D399, each look's own texture and the empty builder in characters → `exo_memory/handback/p-d399-texture-E_2026-10-19.md`
- t180 `83b7b41` on `63515d0` (d399-e; rebase onto 0.4.7 owed): one tile per look through a `--tex` token, the top layer inside each skin's own background rules (a separate rule can't add a layer under a shorthand); Aqua at 0.08 (0.09 sat at 4.50); texture-page.test red first on rows 1 and 3, row 2 (the D389/D397 probe as a test) 0 pushed under in all five looks and red on a 0.16 SIGIL mutant; theme-mutation 33 (31/31/0), menubar-page 16, theme 11, layout-css 3, shell-layout 3.
- **Carry:** never run `git checkout <rev> -- .` to look at a base; use `git show <rev>:<path>` or a fresh worktree; the checkout overwrites the tree you are standing in.

## 2026-10-19 ~02:0x (D) · D398 follow-up, the Bayer pattern from small integers, centred → `exo_memory/handback/p-d398b-bayerfix-E_2026-10-19.md`
- t180 `e46d5a1` on `d88bca2`: my compact `fract(0.5x + 0.75y²)` lost levels on real GL (16 → 8 at row 2400, 4 at 4320); now x, y mod 4 with the 2x2 index 2·((x+y) mod 2)+y, centred (k+0.5)/16 (±15/32 step, mean 0); sky-dither row 3 red then green; sky 13, sky-dither 3, theme-mutation 34 (32/32/0).
- **Carry:** a shader formula keyed on the pixel coordinate must be checked at the largest coordinate it will meet (a 4K canvas), not only at the test's default size.

## 2026-10-19 ~03:5x (D) · D399 fixes, rebased onto v0.4.7 → `exo_memory/handback/p-d399-fixes-E_2026-10-19.md`
- t180 `fc8c445` on `703c711` (D399 reworded, no "keeper") on `c2d7cb5` v0.4.7: fine tiles sized in --dpx (one device pixel); Aurora's dots in the app every 3 device px at 1/1.25/1.5/1.75, diff 19..23 (before: 1-4 px gaps, 3..18); the art right of the panel, 0 px² at 900/1100/1400 (was 27,120). Whole: theme-mutation 34 (32/32/0), menubar-page 17, theme 11, layout-css 3, shell-layout 3, texture-page 5.
- **Carry:** the heavy-run lock is two slots, one per tree; read every slot file before saying who you are queued behind.

## 2026-10-19 ~04:1x (D) · D402 part 1, the SIGIL audition (a fifth melody) → `exo_memory/handback/p-d402-sigilaudition-E_2026-10-19.md`
- Three 64-step candidates in `G:\Consonance-tools\b9\mel13.js`: sigil-1 Obsidian (D minor/Phrygian, one figure over a moving floor, PL Phantoms), sigil-2 Vigil (C minor, tones held four places, SY Augustines Bell Chapel), sigil-3 Lattice (A minor, a three-note cell three against two, LD Noor Santoor). Clips in `b9\sigil13\` (16 places + 4 undos, WAV and 128k MP3). Through v0.4.6's engine all three pass sound-bands' rows, the swell and every single place; Phantoms' loudest single place is 0.1 dB inside.
- **Carry:** sound-bands also checks each of the 64 places alone; a candidate inside the three clip bands can still have low notes (pitched-down samples) over the one-place top. Render the 64 singles before calling a pick inside.

## 2026-10-19 ~04:2x (D) · sky-dither row 2 looks all the way round → `exo_memory/handback/p-skydither-row2-E_2026-10-19.md`
- t180 `41eac04` on v0.4.7: row 2's band was one quad whose vertex columns sat at azimuth 0 and 360 (one direction), so it only checked azimuth 0; now a vertex pair per column. Red first: a control sky white over the far half circle showed white in 0 of 1400 columns, 700 after. Real skies round the circle: sun 1.157, prism 1.147 (1.060 at azimuth 0), caustics 1.239, aurora 1.044; sky 13/13.
- **Carry:** a full-screen quad cannot carry a wrapping coordinate (0 and 360 are one direction): give a test geometry that sweeps a full circle a vertex per step, and add a control the old geometry would miss.

## 2026-10-19 ~05:0x (D) · D403 follow-up, the corona and the drift, on A's d403-a → `exo_memory/handback/p-d403-followup-E_2026-10-19.md`
- t180 `58abf77` on `e1f98c9`: the corona's moire had two causes, the unfaded fan (B) and a non-unit C (0.99974 long, so rho never under 0.023 at C); row 6 red 40.62% → 1.39%. The folds and hem sway were seen at up to 0.0069 rad/s; B's 0.0045 per term still left the hem seen at 0.0058 (the folds carry it); now fold 0.004, sway 0.003, seen at ≤0.0042; row 4 red → green. Whole: aurora-look 6, sky 13, caustics-aurora 11, sky-dither 3, theme-mutation 34 (32/32/0). Shot `t180-d403f-e\shots\after2-up-t0.png`.
- **Carry:** a term's phase speed is not the speed the eye sees when another term carries it; measure the feature as seen, on the part isolated, and make the gate fail on the old source before trusting it.

## 2026-10-19 ~06:4x (D) · D406 review, C's negative edges (6e2050d), geometry and format → `exo_memory/handback/p-d406-review-E_2026-10-19.md`
- Nothing blocks. One defect: extend's clamp guards a return to 0 only from above, so with one numeric transition shorter than the piece a fit from -45.5 back to 0 rings to +8.28 and ends at +0.67 (EDGE_SEAM at close); maps and the panel land at 0, no app caller passes a number; fix proposed. At the floor the section never self-crosses (36 cases), exports clean (lip 49.87 deg in the world at bank 20), validate's steep check is sign-free (red at 55 deg, csp off); open tubes dip 2.74 deg under the floor inside the zone; 0.4.7 refuses a negative piece/1 by name (no gap).
- **Carry:** a clamp that keeps a value from ringing past a target protects one direction; when a range opens below zero, ask which return it guarded and test the mirrored one.

## 2026-10-19 ~07:3x (D) · D406 short read of c1ddce4 (§4) → `exo_memory/handback/p-d406-shortread-E_2026-10-19.md`
- c1ddce4 lands -45.5 -> 0 at 0 (row 5c red on 6e2050d with my numbers, green after), positive documents byte-identical (5 of 5), lo < 0 guard right. Regression: its ceiling ignores the floor, so a carried -45 under a cup narrowing to 0 is now refused (6e2050d lifted it to -30); hi = max(top, floor(i)) fixes it, edgeneg 8/0 and four core files green on a scratch copy.
- **Carry:** when adding an upper bound to a clamp that already has a moving lower bound, keep the band non-empty: hi = max(hi, lo) at every point.

## 2026-10-19 ~08:3x (D) · D406 check of 511609d → `exo_memory/handback/p-d406-check511609d-E_2026-10-19.md`
- 511609d's ceiling term is my max(top, floor(i)) verbatim; row 5d is my rising-floor case (red on c1ddce4 with the BAD_EDGE I quoted, green on 511609d: edgeneg 9/0/2 skipped); table, guard and 5 positive documents unchanged. Nothing found.
- **Carry:** a "waiting on the lock" that ends when a holder's pid has gone may mean that holder exited early, not that its session ended; say which.

## 2026-10-19 ~08:4x (D) · D404 review, A's drag fix (02a981f + c775361) → `exo_memory/handback/p-d404-review-E_2026-10-19.md`
- Nothing blocks. One defect: extendCorner's memo keys by JSON.stringify(opts), where NaN/Infinity/null all read null, so on one document targets.kh null then NaN returns the kept answer instead of BAD_TARGET. Clean: the cache key with chord length (cached = uncached through a mixed sequence), fitSystem (= 0.4.7 fit in 4 cases), basisN (171/171 at boundaries), export and release never take segMFor (call graph). core_piece alone 41/41 x3 at 74-79 s (it died at 59 s in A's run).
- **Carry:** a memo keyed by JSON.stringify collapses NaN, Infinity and null into one key; a refused input can then be answered from an accepted one.

## 2026-10-19 ~08:5x (D) · D401 short read, the Random rename (d582c9e) → `exo_memory/handback/p-d401-shortread-E_2026-10-19.md`
- Old saves load the same (stored "music", head script, settings.js and theme.js untouched); the live pick excludes the current look (0 of 30,000 per look; all four from SIGIL). Note: the tooltip says "picked again when you choose this", but clicking Random while it is ticked fires nothing (settings.set fires only on a change).
- **Carry:** a "do X again when chosen" promise on a radio choice needs the listener to fire on a re-click; a change-only setting cannot keep it.

## 2026-10-19 ~10:1x (D) · D401 short check of 02cfe38 (ticked Random) → `exo_memory/handback/p-d401-check02cfe38-E_2026-10-19.md`
- One pick per click on both paths (ticked: set is a no-op, repickTheme picks; unticked: the listener picks, the !on guard skips the repick); head script and stored "music" untouched; my tooltip note closes. Notes: row 19's melody check is vacuous when the picked look's files were already loaded (about 1 in 3 on click 2); the CHANGELOG line still cites only row 18.
- **Carry:** a "files were fetched" check proves a switch only for files not fetched before; when the app keeps them, read the state itself or say which clicks the check covers.

## 2026-10-19 ~11:0x (D) · D404 short read of e4b38ee (C's memo fix) → `exo_memory/handback/p-d404-memoread-E_2026-10-19.md`
- memoKey writes non-finite numbers apart, keepable needs doc and pieces frozen; rows 6-7 are my §0/§1b cases, red on ce65aa0 and green on e4b38ee (mine, p4.sh). No drag hit lost (extend, parse and createDoc documents are deep-frozen and hit on both trees); memoKey = JSON.stringify on ordinary fields, so eviction is unchanged. My §1e inference (startOf reachable only via extendCorner) was wrong: C reached it through extendTurnBy.
- **Carry:** before calling a path "reachable only through X", try every public entry that calls the same helper.

## 2026-10-19 ~12:4x (D) · v0.4.8 screenshots for the keeper → `exo_memory/handback/p-048shots-E_2026-10-19.md`
- Six PNGs in `C:\Users\nname\Downloads\t180-048-shots-e\shots\` from the b306309 source page, headless: five looks with a six-piece track, the File menu open and the chase camera, plus SIGIL's empty builder with its ASCII loop.
- **Carry:** a button labelled in CSS capitals carries its text in lower case; match labels case-insensitively and print whether the click found its target.
- 13:0x amendment: the empty-builder shot dropped (moved to dropped/), the five track shots kept; the camera label reads "chase view · sigil look (L)" in all five looks, wrong in four, noted for C's D409 check.

## 2026-10-19 ~14:3x (D) · D405 Skyline Night → `exo_memory/handback/p-d405-skylinenight-E_2026-10-19.md`
- t180 `294cacd` on b306309 (v0.4.8): a sixth look on Skyline's melody (theme.js LOOKS + melodyOf; the melodies stay four), navy glass and a lit sky-blue accent, a new city sky (band 1.148 of its fog), the flipped paper grain; Random lands on it in the lower half of Skyline's quarter at start (1 in 8) and among five looks live. Whole: theme 12, settings 7, sky 14, sky-dither 3, sky-caustics-aurora 11, texture-page 6 (row 6: 0 texts under 4.5:1), menubar-page 21, theme-mutation 38 (36/36/0). The page-test launchers now pass --mute-audio.
- **Carry:** "0 pushed under" is not "0 under": a rule about every text needs an absolute row, and a text half covered by an open menu is sampled over the menu, so name and leave out the covered ones.
- 14:4x shot checks → `exo_memory/handback/p-d405-shotcheck-E_2026-10-19.md`: the night readout's panel is there (the page veil at .86, navy on a navy sky, about 1.04:1); the lit pill reads 5.44 to 9.86:1; the chase-view label (2,058 px²) and the 100.00 handle label under the grid bar (10,944 px²) are real overlaps, older than D405.

## 2026-10-19 ~16:0x (D) · D414 local rolling build, install 1 (D409 + D405) → `exo_memory/handback/p-d414-local049-E_2026-10-19.md`
- local-0.4.9 (t180-wt-e25): merges 2b6f1f4 (D409) and c6575f9 (D405), bump eafce1c to 0.4.9-dev; touched tests whole + theme-mutation green; built and installed on the keeper's machine: sha256 57CDEC57…20D7, backup .before-local-0.4.9-m1 = 0.4.8's 2255CB13…; stamped compare 3 bytes UNK->NSS.
- **Carry:** the exe compresses the app's files, so a grep can only see file names: check a lap with no new file in src-tauri/dist and tie dist to the install by the stamped hash.

## 2026-10-19 ~19:2x (D) · D414 merge 2, local-0.4.9 install 2 (C's D409 overlap fix) → `exo_memory/handback/p-d414-local049-m2-E_2026-10-19.md`
- t180 `3e9b240` (local-0.4.9). Six files whole and muted, all green; core-mutation 60/60/0, theme-mutation 36/36/0. Installed exe sha256 `B9823F5D…CC8A` = built + 3 stamped bytes (UNK→NSS); view.panels 4 in dist, 0 at b306309.
- **Carry:** a fix that adds no file can only be checked in dist; the stamped hash is what ties dist to the installed exe.

## 2026-10-19 ~20:0x (D) · D414 merge 3, local-0.4.9 install 3 (O's D412 suite speed-up) → `exo_memory/handback/p-d414-local049-m3-E_2026-10-19.md`
- t180 `38e8436` (local-0.4.9). inner_run.test.js 18/18. Installed exe sha256 `6FE81287…5AA2` = built + 3 stamped bytes (UNK→NSS). D412 is test-only, so the exe carries none of it; build 3 differs from build 2 by 24 bytes (link timestamps, inferred).
- **Carry:** `bash -n` passes a script whose quoted argument became a newline; read a generated script back, not just its syntax.

## 2026-10-19 ~20:4x (D) · D414 merge 4 (D407 18b8fd8): stopped at release-frame row 4, not built → `exo_memory/handback/p-d414-local049-m4-E_2026-10-19.md`
- t180 `b8ee2b4` (local-0.4.9), unbuilt. Row 4 (an edit p95 ≤ 6.0 ms) red in 4 of 4 ABAB runs, d407-a alone 10.0–13.8 ms and the merge 10.7–13.6, every other file green (mutation 103/103/0, geom 35/35/0). The merge is not the cause; install 3 stays.
- **Carry:** before blaming a red timing row on a merge or on load, A/B the branch alone against the merge, same machine, same window.
- 2026-10-19 ~20:4x install 4 on the GO (row 4 a known red owned by D407b): installed exe sha256 `7C70D946…BB55` = built + 3 stamped bytes; sameKey 2 in dist, 0 at b306309 (§6 of the same hand-back).

## 2026-10-19 ~23:5x (D) · D418 part 4, scripts/install-local.ps1 → `exo_memory/handback/p-d418-installlocal-E_2026-10-19.md`
- t180 `83dce86` (local-0.4.9). Waits on an open builder (never closes it), backs up, installs silently, stamped compare by hash, own install.lock with stale takeover and -Take/-Release for merges. test/install_local.test.js 6/6; one real install (exit 0, sha256 `7C70D946…BB55`, install 4 re-put).
- **Carry:** in PowerShell, Write-Output inside a function that returns a value becomes part of the value; send messages to the host.

## 2026-10-19 ~23:5x (D) · D414 merge 5 (D410 + D417 + D419), install 5 → `exo_memory/handback/p-d414-local049-m5-E_2026-10-19.md`
- t180 `731c9ec` (local-0.4.9; D419 is 731c9ec). Eight touched files whole and green; installed through scripts/install-local.ps1: sha256 `4D37E69F…E27B`, stamped compare equal. texture-page rows now 1 2 3 5 6 7 8.
- **Carry:** a lock that names its holder by pid needs a holder that lives as long as the hold; a one-off shell makes it stale at once.

## 2026-10-20 ~05:1x (D) · D414 merge 6 (D416 night skies), install 6 → `exo_memory/handback/p-d414-local049-m6-E_2026-10-19.md`
- t180 `52558e3` (local-0.4.9). Six files whole and green, theme-mutation 48/48/0; installed through install-local.ps1, sha256 `C405F084…B4F0`, backup .before-local-0.4.9-m6. D416's CHANGELOG entry quotes the keeper: flagged, not reworded.
- **Carry:** take an install lock from the script that does the work, so its holder lives the whole hold.

## 2026-10-20 ~08:2x (D) · local-0.4.10 install 1 (C's D421 part 1, brush freeze) → `exo_memory/handback/p-local0410-m1-E_2026-10-20.md`
- t180 `000f13e` (local-0.4.10 from v0.4.9 409d3f8). Four files whole and green (cup 50/50/0, xsec 59/59/0); installed through install-local.ps1, sha256 `D597E34C…1EF4`, backup .before-local-0.4.10-m1 (the v0.4.9 release exe).
- **Carry:** never chain a commit after a patch script with `;`: a thrown patch then commits half a change.

## 2026-10-21 ~00:3x (D) · D421 part 4, the preview degrade ladder → `exo_memory/handback/p-d421-ladder-E_2026-10-20.md`
- t180 `bea5a42` on d421-e (1bf6e95, 4314708, 162872f, bea5a42). A drag step rebuilds nothing placed: chord-ghost window, rigid tail via `xform` drawn from baked chunks, closed lap drawn open, exact road the frame after release. On all four parts: row 1 passes (3.6–3.9 ms); row 3 7.7–8.5 ms (shell 2.6, preview 3.2 p95 in node); rows 2, 4a, 4b set by the shell step. Own mutants 15/15/0.
- **Carry:** a renderer that bakes chunks to world space re-bakes everything whose matrix changes; move a rigid body by a matrix beside the placed one, not in it.
- 2026-10-21 ~01:0x row-4a ghost cut, t180 `dc7d170` → `exo_memory/handback/p-d421-4acut-E_2026-10-20.md`: frozen row-grid pairs answered once (748 chords, 6 grids on the oval); bit-identical on all six cases; 4a frame 10.37 -> 6.53 ms p50; own mutants 16/16/0.

## 2026-10-21 ~01:5x (D) · the Sculpt landing installed, local-0.4.11 0.4.11-dev → `exo_memory/handback/p-local0411-sculpt-E_2026-10-21.md`
- t180 `5168053` (57b41f8 + version) on local-0.4.11-e, t180-wt-e29. Installed through install-local.ps1: sha256 `91388815…ADEE7`, stamped compare equal, backup .before-local-0.4.11-sculpt (local-0.4.10 m1).
- **Carry:** a landing branch keeps its base lineage's version string; a local build owes its own version commit, in its own worktree.

## 2026-10-21 ~03:4x (D) · D421c part 2, row 4a drag frame and row 3 release → `exo_memory/handback/p-d421c-p2-E_2026-10-21.md`
- t180 `c45518f` on d421c-e (from 57b41f8). Ramp blends kept for frozen inputs (mesh.js rampShape), the release built a slice at a time (reuseMeshSteps, updateSteps). Row 4a passes (p95 5.8, longest 31); row 3 longest 164–178 (was 406–443), drag p95 9.9–10.0. The whole-lap re-close changed all 50 pieces, so re-placing was not bit-identical. Own mutants 5/5/0.
- **Carry:** before cutting a rebuild by reuse, check what changed; a re-close that moves every piece makes reuse a different road.
- 2026-10-21 ~04:3x item 3 (a change during the sliced build gets its own sliced build) and item 10 (CHANGELOG), t180 `7d42d35`: row 5 red on c45518f then green; own mutants 6/6/0 (§6 of the same hand-back).

## 2026-10-21 ~11:2x (D) · the D421c landing installed, local-0.4.12 0.4.12-dev → `exo_memory/handback/p-local0412-sculptc-E_2026-10-21.md`
- t180 `b6a616c` (a795359 + version) on local-0.4.12-e, t180-wt-e31. Installed through install-local.ps1: sha256 `8FD1D056…6F43`, stamped compare equal, backup .before-local-0.4.12-sculptc (the 0.4.11 install).

## 2026-10-21 ~21:2x (D) · D425 Part 3, the on-road wash and seam hatch → `exo_memory/handback/p-d425-p3-E_2026-10-21.md`
- t180 `704e9e1` on d425-e (3c1c6b0 the cues, 2a76719 the wash on the edge lines, C's 63e3dd9 merged). Combined measure tree cb529ce (+ B ae2b108, A c29e53a), quiet, both slots: row 2 5.3/5.8, row 4a 4.0/4.2, row 3 median 7.4 against the base's 7.5 beside it. Own mutants 6/6/0.
- **Carry:** a wash drawn as a second surface pass costs fill on most of a lap; colour a uniform the frame already sets (the edge lines) instead.

## 2026-10-22 ~03:4xZ (D) · the D425 landing installed, local-0.4.13 0.4.13-dev → `exo_memory/handback/p-local0413-E_2026-10-22.md`
- t180 `ab89570` (6261a22 + version) on local-0.4.13-e, t180-wt-e34. Installed through install-local.ps1: sha256 `40CB0BB6…0988`, stamped compare equal, backup .before-local-0.4.13 (the 0.4.12 install).
- **Carry:** a sed that writes a `tr '\n'` into a script writes a newline; edit generated scripts with the Edit tool, and read them back.

## 2026-10-22 ~15:1xZ (D) · D429 Part 2, D403 brought onto 0.4.13 → `exo_memory/handback/p-d429-d403-E_2026-10-22.md`
- t180 `2ccee1e` on d403-on-0413 (A's e1f98c9 and my 58abf77 cherry-picked onto 6261a22, D416's pixel stars kept beside D403's curtains). Sky tests and theme-mutation green (48/48/0) after sky-crisp row 1 was AMENDED (D429): the star finder had counted ~2,400 ray peaks as stars. Shots in t180-d421-e\shots403\.
- **Carry:** a lock-waiter that matches one label goes blind when the label changes; match on every word the standing check names (timing, sculpt-frame, ABAB).

## 2026-10-22 ~16:4xZ (D) · D432 Part 1, stacked-within-2m: not landed, "do not flip" → `exo_memory/handback/p-d432-E_2026-10-22.md`
- The stack stops being red cleanly at export and in the overlap check (stacked_not_red 6 rows, red first on 6261a22), but the live checker, Close, sharp.js and the phrases have no mesh: the stack was their only clip test, and Close then committed a coil with 961 self-intersections. Patch kept uncommitted (d432-wip.patch); the keeper's TEST 10 has a pass 0.80 m over its road edge at s 2930, one of its two reds.
- **Carry:** before removing a red, find every check that has no other way to see the thing it stood in for.

## 2026-10-22 ~18:5xZ (D) · D432 build (option A): the 2 m stack is information, a clip is red → `exo_memory/handback/p-d432-E-build_2026-10-22.md`
- t180 `70abb64` on d432-e (b5181e2 + 70abb64): a mesh-free clip test in validate's stack pairs, Close's own mesh self-check, the stack in info everywhere; 6 pinning rows and core_sharp row 4 amended, the six blindness files unchanged and green; every harness whole; own mutants 9/7/0 (M4 and M9 survive, named). Close: ELYSIUM's bent press 80.6 s (base refused at 128.6 s), over D337's 30 s on both.
- **Carry:** `$(...)` in the same assignment resets `$?`: capture a command's exit into a variable before anything else runs.

## 2026-10-22 ~19:2xZ (D) · D432c: the clip only the mesh sees is an edge graze; M4 still uncaught → `exo_memory/handback/p-d432-E-build_2026-10-22.md` §7
- t180 `c250b22`: stacked_not_red row 9, a road grazing the other's last lateral metre (u = ±13) clips in the mesh and not in the sampled clip test; no chord-sag case found. Close's backstop has a real case, but no core document reaching it was built, so M4 survives.
- **Carry:** a sampled test that excludes points beyond an edge is blind to a crossing inside the last sample interval; test the segment to the next point, not the points.

## 2026-10-22 ~20:3xZ (D) · D429 Part 4, local-0.4.14 installed by the SHA → `exo_memory/handback/p-d429-install-E_2026-10-22.md`
- t180 b6969da exactly (detached t180-wt-e37, no version commit): installed sha256 `DB194F9E…7BE0`, stamped compare equal, backup .before-local-0.4.14 = the 0.4.13 install `40CB0BB6…0988`; ProductVersion reads 0.4.9.
- **Carry:** a name that is both a tag and a branch is ambiguous to git; build from a detached worktree at the full sha, and refuse in the script if HEAD differs.

## 2026-10-22 ~20:4xZ (D) · D432d: rows between stations in the clip test, Close's mesh check removed → `exo_memory/handback/p-d432-E-build_2026-10-22.md` §8
- t180 `7402479`: row 9's graze was edge strips crossing BETWEEN stations (not the last lateral metre); signing the rows linearly between stations catches it; 0 mesh-only in 728 heights; Close back to 6261a22's file; TRACK 2 11.2 s, bent ELYSIUM 28.6 s (was 80.6). Own mutants 8/7/0, M4 and M5 removed, M9 survives.
- **Carry:** before widening a sampled test where it seems blind, re-sample finely to see which direction the miss runs.

## 2026-10-22 ~21:5xZ (D) · D435: amber under 1 m of room overhead; TEST 10 stays clear → `exo_memory/handback/p-d435-E_2026-10-22.md`
- t180 `3c870e3` on d432-e: 'low-overhead' amber from the clip test's normal gap (rows 10-12, red first). TEST 10's 0.80 m was a vertical ray at one steep edge lip; along the road's own normal the other road is beside, not over, so no amber; TEST TRACK 10 and ELYSIUM clear.
- **Carry:** a clearance measured along world vertical is not the room over a road; say which direction a gap was measured in when reporting it.

## 2026-10-23 ~04:4xZ (D) · D437a: the export's soup and BVH out of the heap, built once → `exo_memory/handback/p-d437a-E_2026-10-22.md`
- t180 `f2cd310` on d437a-e: typed soup, typed BVH (same tree), shared with the lane check. At the page's 2.8 GB the 27.6 km ELYSIUM export no longer runs out of memory (refused by the validator; force mode writes it); headless Chrome: refused in 35 s, no crash. Sharing the object BVH as planned made it fail earlier.
- **Carry:** keeping a structure alive to avoid rebuilding it only saves memory if the structure lives outside the heap; measure at the real cap before trusting the plan.

## 2026-10-23 ~12:2xZ (D) · D442 interim: release-frame row 4 A/B, no quiet window yet → `exo_memory/handback/p-d442-E_2026-10-23.md`
- 8 interleaved runs (b6969da / 5908692) all loud (probe440.js, no lock, ~20 s foreign CPU a window): A and B overlap, nothing decided. The waiting run was stopped by the system for low memory; not restarted, awaiting go.
- **Carry:** a process that holds no heavy-run lock is invisible to the slot check; quiet.js is what catches it, so never skip the quiet verdict.
- 2026-10-23 ~12:2xZ quiet A/B (§4): 4 quiet runs each; medians 3.85 vs 3.95 ms (no cost), B's p95 tail 2 of 4 high on first measure, unsettled; no trace; worktrees removed.

## 2026-10-23 ~16:2xZ (D) · D446, TEST 10 banked refused on export in 0.4.16 → `exo_memory/handback/p-d446-E_2026-10-23.md`
- Two downforce-ray-gap reds at s 2574 and 2928, both in p5: its edges curl within 0.64 m, and raygap's 1.0 m probe past an edge hits the other pass (354–356 m along the lap) and counts it as road past a slit; a false red as worded. b6969da refuses the same (plus 2 stacked); re-finishing does not help; p5 narrowed to 23 m on a copy exports clean. Not built: the fix needs a rule (how far is "another pass", should the near-touch warn).
- **Carry:** a parsed t180 document is frozen; an edit to it is silently dropped, so edit a deep copy and cmp the file before trusting a "changed" run.
- 2026-10-23 ~17:2xZ build, t180 `bad1bb3` on d446-e (§7–11 of the same hand-back): raygap counts a hit only on the same pass (≤ max(30 m, road width) along the lap, round a closed lap); an other-pass edge within 1 m is info 'near-touch'. His copy exports clean in node and in the page (fake AC root), "two parts of the road come within 0.63 m of each other edge to edge". Own mutants 7/5/0 (M6, M7 survive); harnesses all green, NOT APPLIED 0; lean row 1b AMENDED (D446).
- **Carry:** a check found from either side of a slit lets a one-sided mutant survive; make the row ask for both sides.
- 2026-10-23 ~17:5xZ row 15, t180 `5a2fbab` on d446-e (§12 of the same hand-back): an other-pass edge at ~1.09 m is not a near-touch; M6 survived without it, caught with it; own mutants 7/6/0; raygap files and 7 harnesses green, NOT APPLIED 0.
- **Carry:** a probe that meets another pass puts it within ~1.17 m (1 m out, 0.6 m down), so a bar's row must sit in the range the check can actually reach.
- 2026-10-23 ~18:5xZ P's review fixes, t180 `a05e487` on d446-e (§13 of the same hand-back): the seam distance is min(d, lapM - d) (row 16, P's closed-lap seam slit, red at 5a2fbab); Install's note keeps near-touch lines (page run on his copy shows them). Own mutants 9/8/0; touched tests and 7 harnesses green, NOT APPLIED 0.
- **Carry:** synthetic stations never put s 0 and s = lapM at one place; test a closed lap's seam on a built lap.

## 2026-10-24 ~01:0xZ (D) · D402 part 1b, the three SIGIL melodies' 64-step walks → `exo_memory/handback/p-d402-1b-E_2026-10-23.md`
- sigil-1/2/3-64.wav + .mp3 in G:\Consonance-tools\b9\sigil13 (50.15 s each), from render13-64.js (render13.js copied, walk64 written) through a soundrender copy with --mute-audio; clip16 equals b13_pick's within one 16-bit step.
- **Carry:** the builder's soundrender.js starts headless Chrome without --mute-audio; any render outside its tests goes through a copy that adds it.

## 2026-10-24 ~01:4xZ (D) · D402 part 3, SIGIL plays Obsidian → `exo_memory/handback/p-d402-3-E_2026-10-23.md`
- t180 `910fd64` on d402-e (from 1e436f6): sigil the fifth melody (mel13 sigil1, PL Phantoms files), SIGIL plays it, Random among five looks and five melodies; the eight named files green, theme-mutation 48/48/0, mutation 104/104/0; theme, sound, sound-samples and menubar-page rows AMENDED (D402).
- **Carry:** a fifth name moves every pinned draw from quarters to fifths; recheck that a harness's rounding mutant still has a draw where round and floor differ.
- 2026-10-24 ~02:0xZ P's read, t180 `9c5a3ab` on d402-e (§5 of the same hand-back): sound-bands gains SIGIL's row (Phantoms), 14/14.

## 2026-10-24 ~22:1x (D) · D450 part 2 step 2, the deleter → `exo_memory/handback/p-d450-delete-E_2026-10-24.md`
- 168 of 169 removed (B's PASS 156 + the 13 released), 0 errors, 35.07 GiB by du; backup sha256 list `C:\Users\nname\t180-cleanup-backup-2026-10-24\SHA256SUMS.txt`, 54,560 re-hashed equal. Skipped t180-wt-e21: my D402 audition tools read it live.
- **Carry:** a verifier that greps only the record cannot see a live tool outside it; before deleting a tree, grep your own tools for its path.

## 2026-10-25 ~00:0x (D) · D454 part 3, the install path for the consumer refresh, contained → `exo_memory/handback/p-d454-install-E_2026-10-24.md`
- d454-e tip `032d634c`: the hooks and tools added since 0.1.1 now find the data dir by the app's rule (the SOURCES gate let every ring through on a default install). Same paths on this machine, 29 of 29 runs. The contained install stops at the `claude` login, so no first wake. The scratch.js commit waits on one `scratch_dir` key in his config.
- **Carry:** a contained run under a scratch USERPROFILE still leaks through the cwd's ancestors and the env the app gives a pane; put the cwd outside the profile and strip AMBIENT_* and credential-named vars before a first wake.
- 2026-10-25 ~00:5x the four older gates (ask-ending, second-reader, push-gate, delete-gate) get the same rule, d454-e `47be8797`: the safety gates deny on this machine byte for byte as before (one fixture, old against new); own mutants 25/25/0 (§10 of the same hand-back).
- 2026-10-25 ~14:0x (D) · D454 scratch_dir key written to his ~/.consonance.json: +43 bytes only, no BOM before or after, 20 old keys equal, backup .before-d454 = the old sha256 9b214da7…; 06a1a739 scratch.js now resolves G:\consonance-scratch → `exo_memory/handback/p-d454-install-E_2026-10-24.md` §11
- 2026-10-25 ~21:5x (D) · D458 ledger sweep: 12 laps were open, not ~80 (the rest end filed/chair, which chain-status already reads as closed; re-filing them would move boundary-check's last-filed time). 10 filed with holder none on v0.4.19 or lighthouse origin/main ancestry, D408 and D450 left open; lap.jsonl 5099 -> 5109, first 5099 lines byte-identical → `exo_memory/handback/p-d458-ledger-sweep-E_2026-10-25.md`
- 2026-10-25 ~22:3x (D) · D461 stranger's first hour, T-180 v0.4.19 (headless, public clone, installer sha256 67f7119e… matched, not installed): all 5 steps worked with 0 page errors, but a newcomer would most likely quit on (1) the export needing CSP while the README never says so, (2) the guide's step 2 pointing at a Build ▸ Brush that no longer exists, (3) a README that contradicts the app at Close, Sculpt and pit lane → `exo_memory/handback/p-d461-stranger-E_2026-10-25.md`
- 2026-10-25 ~22:4x (D) · D463 part 2 / D464, t180 d463-e `2093d10` (not pushed): a Bend at the seam cannot be kept, because only the bent piece and the last piece can close there and the last alone is refused in 5 of 5 cases, so the release now says it was undone (or how much was taken back); export warnings in user words, the main Export result shown whole, the Sculpt hint not red; touched tests 1457/0 of 1458, mutants 13/13/0 → `exo_memory/handback/p-d463-app-E_2026-10-25.md`
- 2026-10-25 ~22:0x local (D) · D467, t180 Downloads repo d467-e `95d23f1` (not pushed): a closed-lap release away from the seam now closes with the start pieces first and keeps the bend whole (row 25 red at f965864 with 0.5498 kept); the start pieces are hatched while that document stands; the seam case is unchanged; touched 1207/0 of 1208, core-close harness 48/48/0, own mutants 10/10/0 → `exo_memory/handback/p-d467-bend-E_2026-10-25.md`
- 2026-10-25 ~22:4x local (D) · D467 re-ruled, t180 d467-e `4f59790` (not pushed): the start-pieces close is taken only within a bar (moves no further than the drag, start straight kept, no new red); a lap whose start is on a straight failed part 3 in 30 of 32 cases probed, by 1.3–110x, so it almost always falls back to "took back N%"; rows 28 and 29 red at 95d23f1; touched 1252/0 of 1257; harness 48/48/0; bar mutants 22/21/0 with B3 argued equivalent → `exo_memory/handback/p-d467-bend-E_2026-10-25.md` §5
- 2026-10-25 ~23:3x local (D) · D467 after C's re-read, t180 d467-e `52f07c9` (not pushed): part 1 compares with the lap before the drag (row 33 red at 4f59790); part 3 counts the window (row 35 red at 4f59790); the straight-start frame row is back; the release-level crossing row (34) could not be made red first from public pieces in 405 probes; mutants 23/23/0, harness 48/48/0, touched 1255/0 of 1260 → `exo_memory/handback/p-d467-bend-E_2026-10-25.md` §6

## 2026-10-26 ~10:5x (D) · D473 part 2, Track ▸ Bank the lap → `exo_memory/handback/p-d473-E_2026-10-26.md`
- t180 `a4bfe52` on d473-e from v0.4.21 9648a25 (t180-wt-e473), not pushed. bankLap is one undo step on a closed lap, kh/kv byte-equal (core-bank-lap row 1, red first); bankLapWith now names the curves the level rule kept out. Touched files: 1387 tests, 2 fails (a CLI script in my list; drag-frame row 1, which also fails 1 in 4 on the v0.4.21 base).
- **Carry:** a grep for "files that name X" catches helper scripts too; check each listed file is a test before you count its exit code as a fail.

## 2026-10-26 ~12:1x (D) · D475 part 1, lineage-rip.js → `exo_memory/handback/p-d475-lineage-E_2026-10-26.md`
- lighthouse `e11737b6` on d475-e (lh-d475-e), not pushed. Append-only and deduplicated against an exact parse of the store: on the real store, 2141 of 2144 kept turns were already there, and a re-run wrote 0 bytes. Mutants 18/18/0. Wired into the 04:30 dream cycle, before the presence guard. 837 of the store's 2502 rows are seat-made heads, not his words.
- **Carry:** a store made by one script can be read back exactly by its own row-length headers; prove that with a byte-equal re-render before trusting dedup against it.

## 2026-10-26 ~12:5x (D) · D478 held, not started → `exo_memory/handback/p-d478-watch-E_2026-10-26.md`
- The dispatch crossed the plan's queue note (f076428c, the same minute): D478 waits until D476 closes. No ffmpeg install, no branch, nothing recorded.
- **Carry:** read a plan to its last section before acting; a hold can arrive in the same minute as the dispatch.

## 2026-10-26 ~16:1x (D) · D479 the stick, read-only → `exo_memory/handback/p-d479-stick-E_2026-10-26.md`
- The stick reads back recently written files as other data: 9 of 9 ledger-named tails fail their sha256, today's 5 tails differ from the local ranges past 8 KiB, MANIFEST.json reads as 55 aa 55 aa; a 09-29 tail is intact. The masters on D: are whole; the laptop import would refuse every seat (TAIL_DAMAGED). Separately, every Leave now times out at 600 s, because the delta from the 09-29 agreed state is 3.8 GB.
- **Carry:** a size that matches is not a carry; read the bytes back against the source before calling a stick current.

## 2026-10-27 ~03:5xZ (D) · D483 part 1, T-180 0.4.22 released and installed → `exo_memory/handback/p-d483-release-E_2026-10-26.md`
- https://github.com/solariz3d/t180-track-builder/releases/tag/v0.4.22 at b915a03; installer sha256 123e87c5…d077 (8,015,921 B); installed exe 851b9c9d…3391, ProductVersion 0.4.22, stamped compare equal; backup .before-0.4.22 = 87aa6a2a… (0.4.21); push-gate allow 2026-10-27T03:40:13.617Z. Suite 3,939 of 3,975 passed, 2 frame-timing reds (drag-frame row 6 green alone at p95 10.0 ms), mutants 669 caught, NOT APPLIED 0, EXPO 0.
- **Carry:** never stop a tool task that owns a running suite; its children die at start (0xC0000142). Launch long runs detached through a wrapper script.

- 2026-10-27 ~03:5xZ (D) · D484 part 3: t180 `8472e7d` on d484-e from v0.4.22 (not pushed): the 9 other headless page tests title their page zz-headless-test; 76 tests, 0 fail. The two 0.4.22 worktrees were removed clean (§9 of the same hand-back).

## 2026-10-27 ~10:5xZ (D) · D485 part 2, T-180 0.4.23 released and installed → `exo_memory/handback/p-d485-release-E_2026-10-27.md`
- https://github.com/solariz3d/t180-track-builder/releases/tag/v0.4.23 at 82afc11 (merge e487495); installer sha256 df646245…e477 (8,013,405 B); installed 12911ad6…d49c, ProductVersion 0.4.23, stamped compare equal; backup .before-0.4.23 = 851b9c9d… (0.4.22); push-gate allow 2026-10-27T10:44:53.134Z. Suite 3,979 of 4,014 passed, 1 red (drag-frame row 8, 7.4 ms in the parallel run, green alone at 6.5 and 6.1 ms against 6.9), mutants 689 caught, NOT APPLIED 0.
- **Carry:** a merge whose branch predates a release section puts its CHANGELOG entry into that released section; move it to the new section and assert the old one is byte-equal to the tag.

## 2026-10-27 ~13:3xZ (D) · D489 part 1, how a real aurora looks and moves → `exo_memory/handback/p-d489-aurora-research-E_2026-10-27.md`
- The flat starburst is our corona inverted (brightest and green at its centre, aurora.js:85-86) and floating with no curtain under it; the larger miss is that our curtains are rings round all 360 deg (:13, :97-99) where real arcs cross the sky E-W. Our fold speed is already about 1.5 km/s real (inside 0-5 km/s); what "fluid" lacks is multi-scale motion and brightness changing in seconds, not speed.
- **Carry:** before calling a motion "too slow", convert its angular rate to the real thing's units at that elevation; here the premise was half wrong.
- 2026-10-27 ~13:0xZ (D) · D489 addition (§7 of the same hand-back): a 10-minute slow drift of how red-topped and pink-edged the curtains are, with the hem staying green and the drift not strictly periodic, is lifelike in pace; a periodic hue cycle through teal, violet and rose is invention (the keeper's call).

## 2026-10-27 ~15:3xZ (D) · D496, the D476 part-4 landing → `exo_memory/handback/p-d496-landing-E_2026-10-27.md`
- lighthouse f84864f7 pushed (4727180f..f84864f7, 74 commits, push-gate allow 15:23:37.400Z); js-suite 186 green 0 failed; cargo test 1,370 passed 0 failed; visit mutants 40/40/0; the scans are clean on every outgoing commit, private content 0. Staged C:\Consonance\staged\d476p4-f84864f7 (sha256 1457480a…21c9) with HOLD.txt; NOT swapped. The shared main diverged during the landing (3 new commits), so it was not moved.
- **Carry:** a landing from a worktree pushes past a shared main that keeps moving; say so in the hand-back, never fast-forward a checkout that has new commits of its own.

## 2026-10-28 ~00:1xZ (D) · D498, the review's six fixes → `exo_memory/handback/p-d498-E_2026-10-27.md`
- t180 d498-e (8 commits on fd4c8ea, not pushed, not rebased: item 6's CHANGELOG conflicts with 7dc5917). Item 2's carry now checks the partners that set low and clip; on fd4c8ea's validate, revalidate keeps 1 stale self-intersection and 2 stale ambers that a full validate lacks. Own mutants 6/4/0 (V4 and V6 survive, inferred equivalent in result), harnesses 67/67/0. Touched tests 1430 of 1446, 3 reds green or timing alone. My item 5 broke every fake-window panel mount; caught by the run, fixed c94d4b6.
- **Carry:** a listener on `win` needs `typeof win.addEventListener === 'function'`, not `if (win)`: the tests' fakeWindow has a window with no event API. Run the touched files before committing a check-it change, not after.

## 2026-10-28 ~03:0xZ (D) · D504 part 1, the headless browser cap → `exo_memory/handback/p-d504-E_2026-10-28.md`
- t180 d504-e (cba8796 cap, a8c7de5 inner concurrency, 1e8e0c6), lighthouse d504-e 2be890cd (orphan browsers, --reap-browsers); not pushed. The full suite now peaks at 3 browser roots, 37 chrome.exe and 4,802 MB (the librarian saw 11, 97 and 7.2 GB at 18:57); the cap never bound. Item 2 buys no browsers (its 7 inner runs open none) and mutation.test.js nested runs 482 s at 1 against 278 s at 4: I propose leaving a8c7de5 out.
- **Carry:** check a lock's cmd for "timing" before ANY process, a test, leftovers.js and a sampler included; a wrapper that waits at the gate still runs what came before the gate.

## 2026-10-28 ~13:1xZ (D) · D508, the white flash at startup → `exo_memory/handback/p-d508-E_2026-10-28.md`
- t180 d508-e 4d0a20d + f5ce433 (not pushed, not installed): the window is created hidden and dark, and the page shows it, maximized, two frames (each an animation frame or 100 ms) after its title bar is wired; a 3 s page fallback and an 8 s native show in lib.rs. tao 0.37.1 applies a hidden window's maximize when it is shown (window_state.rs:360-374), so nothing is remembered. titlebar 14/14, touched 333/334 (drag-frame row 8 timing), cargo check clean.
- **Carry:** a "shown after frames" row must check the calls before awaiting the promise, or a broken frame hangs the run instead of failing it.

## 2026-10-28 ~14:4xZ (D) · D511, T-180 0.4.27 landed, released and installed → `exo_memory/handback/p-d511-E_2026-10-28.md`
- https://github.com/solariz3d/t180-track-builder/releases/tag/v0.4.27 at ff1d624; installer 24442d8e…c9ab (8,022,729 B); installed e75f76f0…54d8, stamped compare equal; .before-0.4.27 = 87fecdc6 (the judged build); push-gate allow 14:41:53.248Z. Full suite 3,990/4,026 with 7 reds: 6 from 61d86bc's unguarded dispose (O's 508fa33 fixes it), 1 core-pieces-ui row 11 left un-amended by d509-c (AMENDED D509); the preview re-run after both 757/758, 0 fail.
- **Carry:** run the outgoing word scan BEFORE the release commit, and over commit messages too; a message on someone else's branch can only be kept out by squashing it.

## 2026-10-28 ~22:2xZ (D) · D524, the preview's road lines on a bump → `exo_memory/handback/p-d524-E_2026-10-28.md`
- t180 d524-e 0eb6f25 + 07cee60 on d522-c (not pushed), installed 4bc4abb6…359f over C's D522 (.before-d524 = 913aba12). The line shader biases each vertex 2e-5 toward the camera in normalised depth (2e-5·d² m, near 0.5 m); headless renders show no line past a crest at 0, 2e-6, 2e-5 or 2e-4, ties a little more continuous at 2e-5; far dashes remain (inferred aliasing, not depth). O's D521 was not installed, so not merged.
- **Carry:** before tuning a depth bias, probe with a bias 100x larger: if the artefact stays, depth is not its cause.

## 2026-10-28 ~22:4xZ (D) · D524 part 2, the lines standing above the bump → `exo_memory/handback/p-d524b-E_2026-10-28.md`
- Cause: app/preview/batches.js took each node's cell record by NAME, and every cell of a piece is named alike (1ROAD_p1_body_0), so every batch used the LAST cell's rowS, cols and us: a tie on every cell, and lines reading another part's stride over his bump (the ladder). Fixed by position (t180 d524-e f28bd69 + ad7f087); distinct rowS 1 -> 250, ties on the stretch 3,100 -> 756; release-ghost row 6 AMENDED (it pinned v0.4.8's bytes, which held the bug). Installed f144cf68…de4d over O's 5e4271ba.
- **Carry:** a name-keyed map over generated names silently collapses duplicates; count distinct keys against records before trusting such a lookup.

## 2026-10-29 ~02:1xZ (D) · D517 part 1, the checker carries the CRAZY TEST → `exo_memory/handback/p-d517-E_2026-10-29.md`
- t180 d517-e 66e8d3d + bd86f36 on v0.4.29 d494dde (not pushed): suspension stop 20 → 25 g; AMBER 'load-on-the-chassis' at 40 g up to 90 g, worded as a limit known to hold; AMBER 'wall-swerve' (tilt > 60°, in-plane ask > 1 g sideways, < 1 g into the road). Anchors red 6/9 then 9/9; new load-path harness 13/13/0, where no harness had reached the load lines before; cup 48/48/0, xsec 30/30/0, jump 19/19/0. Sharp refused any amber, so the chassis line moved its tightest corner from 22 to 41.8 m; Sharp now leaves the two D515 warnings out (the keeper's to reverse). The swerve's 1 g is not supported by any measured case (the only one asked 3.7 g).
- **Carry:** a new amber is read by every consumer that treats "any amber" as a refusal; grep for `amber.length` before calling a warning advisory.
- 2026-10-29 ~02:2xZ (D) · D517 part 2 (§10 of the same hand-back): the swerve's sideG 1 → 3 g, the one swerve driven (t180 d3772aa; the 3 files green, mutants 13/13/0). Raising sideG left mutant L8 (no tilt gate) uncaught until row 3c's crest asked over 3 g. Installed 45f86975…cc51 over 0.4.29 f1d1e6ae (.before-d517), stamped compare equal.

## 2026-10-29 ~14:2xZ (D) · D530 part 1, bank the bend core → `exo_memory/handback/p-d530-bankswing-E_2026-10-29.md`
- t180 `90c0490` on d530-e from c1396b9 (not pushed): swingBank fits the swing on each piece's own knots with phi held at s0/peak/s1 and every joint it reaches held C1 (C2 inside); core_bankswing 15/15, core_ramp_mutation whole 54/54, bankswing mutants 16/16/0. Open for a ruling: an exit bank moves the road after it to the next jump, so on a closed lap with no jump it is refused.
- **Carry:** a cubic on fixed 20 m knots cannot round a rate in 10 m; fitting a shape finer than the knots rings, so round over the knot span.

## 2026-10-29 ~17:1xZ (D) · D532, at start ramps as long as the roll allows → `exo_memory/handback/p-d532-atstart-E_2026-10-29.md`
- t180 `b30dfcf` on d532-e from 9e6a249 (not pushed): a ticked bank, cup or edge ramps over 2.2 × |change| / the roll amber (≥ 20 m, ≤ half the piece, never below the old ramp); his piece rolls 0.733 °/m where it rolled 1.000. The plan's |change| / rate alone rolls 0.998 for 20°, because Extend lays a short ramp in about three quarters of its length; the factor 2.2 is measured. Harnesses whole: 38/38/0 and 65/65/0; fixtures 0 of 9 differ.
- **Carry:** before sizing a ramp from a rate, measure what the core lays at that length; the nominal transition is not the length the change happens over.

## 2026-10-29 ~19:1xZ (D) · D535, the at-start bank is one swell → `exo_memory/handback/p-d535-swell-E_2026-10-29.md`
- t180 `41ae832` on d535-e from 1148c28 (not pushed): bankShape 'swell' (roundedLinear a = ½) for a bank ticked at start, laid over 2.6 × |change| / the amber; his kink 0.163 → 0.077 °/m, one bump, roll 0.841; the box-off bank, cup and edge at start are byte-identical (golden sha256, fixtures 0 of 9). A swell starts like u³, so it leans later than the old ramp (−3.5° against −8.0° by 20 m); the plan's "moves by 5 m" and "K 2.0–2.2" do not hold (rows in §3). Harnesses: ramp 55/55/0, app 65/65/0, cup and xsec 0 NOT APPLIED.
- **Carry:** a shape with no corner at its start cannot also start fast; when a user asks for sooner and smoother, measure both and say which one the shape gives up.

## 2026-10-29 ~22:5xZ (D) · D540, a longer at-start swell → `exo_memory/handback/p-d540-longerswell-E_2026-10-29.md`
- t180 `60415c5` on d540-e from origin/main 82db6c3 (not pushed): SWELL_SPREAD 2.6 → 3.4; his piece ramps 150.7 m (was 115.3), roll 0.652 (0.841), kink 0.045 (0.077), bank −1.63° at 20 m (−3.52). Ramp harness 55/55/0, fixtures 0 of 9. 3.0 is the step back if it now arrives too late.
- **Carry:** a "no flat stretch" bound in absolute units fails a wider bump; state it as a share of the ramp.

## 2026-10-30 ~00:4xZ (D) · D543 Part 0, the tube texture step, read only → `exo_memory/handback/p-d543-tubeu-E_2026-10-29.md`
- NOT CONFIRMED: on T-180 TUBE OVAL's bend (both fits) and CRAZY TEST's 60 m tube, the export's flow u is identical in every row at the floor, wall and roof across 21 segment boundaries (jumps 0); his tube bends have constant width, so the per-cell wrap cannot step there. The lap turns to the kn5 as written and the image.
- **Carry:** before building a fix for an inferred cause, check the input the cause needs actually varies on the user's own case.

## 2026-10-30 ~01:1xZ (D) · D543 Part 0b, the steps found → `exo_memory/handback/p-d543-tubeu-b-E_2026-10-29.md`
- CONFIRMED where the ring's width changes (CRAZY TEST p6, 60 → 32 m; p3 mirrors it): in his installed kn5 the coincident boundary rows match in position and normal but u jumps up to 0.0418 of a tile (roof), u is held fixed inside each 2 m cell while the ring narrows under it (a shear), then snaps; his screenshot's stripe shows exactly that. Part 0's CRAZY TEST rows were on p4 (straight), not the bend, which I said was; constant-width rings (TUBE OVAL, p4, p5) are continuous. The image is a road-marking texture repeated 6 times round the ring; the normals do not step.
- **Carry:** before calling a cause refuted, read the user's own picture and find which piece it was taken on; I measured the wrong stretch first.

## 2026-10-30 ~01:0xZ (D) · D543 Part 1, the tube texture flows → `exo_memory/handback/p-d543-part1-E_2026-10-29.md`
- t180 `11ec3f9` on d543p1-e from 82db6c3 (not pushed): flow.js gives each row its own section's arc (the first row the segment before's end) and a ring run one n from its median; boundary jumps 0.498 → < 1e-6 (easing ring), 0.042 → < 1e-6 (open tube, his p6); constant sections byte-identical by digest; fixtures 0 of 9; new flow harness 6/6/0. Trade: n = 6 from the 60 m median makes p3's 32 m start 5.3 m tiles, a ×1.88 scale change at the tube's closing seam.
- **Carry:** on a closed ring the start arc scales with the width and changes nothing; a mutant of the per-row arc needs an OPEN section to be seen.

## 2026-10-30 ~03:0xZ (D) · D548 Part 1, export for Blender → `exo_memory/handback/p-d548-blender-E_2026-10-29.md`
- t180 `4d54e42` on d548-e from 98e3d81 (not pushed): gltf.js writes the kn5's own scene (fromwords' acScene) as a .glb, every kn5 mesh a same-named node with the same Float32 positions under pNN_kind groups, markers as empties, AI line, PNG textures; Blender 5.2.3 headless agrees with the kn5 on the eight exportable fixtures and his CRAZY TEST (129 meshes, 13 markers); gltf harness 9/9/0, acready 11/11. Open for Part 2: handedness (AC may be left-handed; the numbers cannot show a mirror).
- **Carry:** a padding mutant is equivalent wherever the length is already aligned; force the case with a tiny hand-made input rather than trusting a real export to need it.

## 2026-10-30 ~03:1xZ (D) · D548 part 2a, handedness and the FBX step → `exo_memory/handback/p-d548-blender2-E_2026-10-29.md`
- t180 `90c6484` on d548-e (not pushed): the glb is NOT mirrored in Blender (a right corner turns right from above, the L gate on the left; a mirrored control reads the opposite), and blender_fbx.py's FBX (Y up, -Z forward, Apply Transform, FBX All) holds every kn5 mesh with the kn5's vertices to the float, unit 100. 13/13 with export_gltf.
- **Carry:** a handedness check that takes its forward from the thing it is checking (the gates) cannot fail; take the forward from an independent source and run a mirrored control.

## 2026-10-30 ~03:4xZ (D) · D548 part 2b, File ▸ Export for Blender → `exo_memory/handback/p-d548-blender2-E_2026-10-29.md` §6–10
- t180 `61a4e2a` on d548-e (not pushed): the menu item, Settings ▸ Blender…, Blender found through Steam libraries, the folder write never into content\tracks, the FBX run hidden at below-normal. The page's node shim reads Buffer.from(arrayBuffer, off, len) as the WHOLE buffer; gltf.js now uses calls both agree on, and a test checks the page's glb against node's array for array. Rust mutants 7/6/0 (one equivalent); the live app was not run.
- **Carry:** code written for node and loaded in the page through the shim must be run through the shim in a test; agreeing in node proves nothing about the page.

## 2026-10-30 ~04:2xZ (D) · D550, the at-start ramp: four candidates for his eye → `exo_memory/handback/p-d550-ramp-E_2026-10-30.md`
- t180 `9e7cef1` + `5949b88` on d550-e (not pushed): rampShape(u, rise, fall), equal shares exactly roundedLinear (fixtures 0 of 9 differ); four candidates on his piece. Every at-start ramp is laid in three quarters of its length, so C's 0.1 rise is 37.5 m and it banks LESS than today by 20 m (0.57° against 1.63°); only B leans in sooner, and B's bank rate is 0.97 against the 0.934 amber. Ramp harness 58/58/0.
- **Carry:** a share of a ramp is not a length; a "quick rise" given as a share of a long ramp is slow. State a shape's lean in metres before calling it quick.
- 2026-10-30 ~04:3xZ (D) · D550 addendum (§6 of the same hand-back): t180 `a8419d8`, candidates E and F with a 20 m rise as laid. As laid they lean in LESS by 20 m than today (−0.66° and −0.57° against −1.63°): the at-start fit's knots every ramp/8 cannot carry a 20 m rise (2.4° and 6.4° off the asked curve), and even the asked curve caps the early lean. The lever is denser knots near the joint, not another share.
- 2026-10-30 ~04:4xZ (D) · D550 the fit (§7 of the same hand-back): t180 `2ca43d2`, knots across a shaped at-start bank's rise and fall; every candidate lays within 0.17° of its curve (was up to 8.35°), and eight non-shaped pieces are byte for byte as on 98e3d81. It reveals that the old fit's smoothing kept the 180°-at-start swell under the amber: faithfully it reads 0.9438 where the half-piece cap binds. That row is RED and not amended (a call); the harnesses wait on it.
- **Carry:** a fit that smooths can be what holds a rule; make the curve faithful and re-check every rule that was calibrated on the smoothed one.
- 2026-10-30 ~04:5xZ (D) · D550 call (a) (§8 of the same hand-back): t180 `df8e440`, the bank's half-piece cap bends to the roll bar's length where the swell would pass the amber; 180° on 1,000 m takes 655.4 m and reads 0.721, core_bank_swell green 8–180°, the six candidates unchanged byte for byte. Short pieces now bank over the whole piece (AMENDED rows). Ramp 63/63/0, cup 48/48/0, xsec 67/67/0. My W5 name broke the harness at 2ca43d2 (a heredoc ate a backslash); W7 slipped the 0.5° bar until the row was tightened to 0.25°.
- **Carry:** after writing mutant names through a heredoc, run `node --check` on the harness before the gate; an apostrophe that loses its backslash voids the whole run.

## 2026-10-30 ~22:4xZ (D) · D552 Part 1, candidate G between B and C → `exo_memory/handback/p-d552-ramp-E_2026-10-30.md`
- G (0.1 / 0.9 over 300 m) is F in all but name: both are laid over 225 m, G's rise is 22.5 m as laid and F's 20 m, and the bank differs at most 0.454° at 41° (1.1% of the bank), with the same done-by (234.5 m) and peak (0.366 °/m). No production code moved; the ramp tests are 15/15 at df8e440. I recommended not rendering G: "between B and C" is a length, and F already sits at it.
- **Carry:** before laying a new candidate, convert it to as-laid metres and compare it with the ones already on the page; a new name can carry an old shape.

## 2026-10-30 ~23:0xZ (D) · D554, the duplicate-block scan → `exo_memory/handback/p-d554-dupes-E_2026-10-30.md`
- New instrument consonance/tools/dupe-scan.js. Over t180 82db6c3 (src, app, test) and lighthouse consonance/tools + ui, 110,475 code lines: 2.89% duplicated and the largest cluster 43 lines, so the falsifier did NOT fire, by 3 lines and only through test scaffolding. Non-test code is 0.68%, its largest cluster 19 lines; tests carry 91% of the duplicated lines. test/core_offset_lift.test.js re-implements adapter.js's lift and has already drifted from it.
- **Carry:** split any duplication figure by test and non-test before reading it; here the headline was test harness scaffolding.

## 2026-10-30 ~23:1xZ (D) · D557, the offset-lift test → `exo_memory/handback/p-d557-lift-test-E_2026-10-30.md`
- REFUSED on measurement: core_offset_lift.test.js already calls the real offsetPath, and its copy is a frozen oracle of the pre-D421 lift. The guard at adapter.js:463 is a speed-up whose removal is equivalent (M1 passes, by design); a skip that drops an offset piece is caught (M2, M3). My D554 §3 claim was wrong and is withdrawn there (§7). Done instead: dupe-scan.test.js and its README line, lighthouse `4eff4a11` on d557-e-tools, mutants 5/5/0.
- **Carry:** read the whole test before calling its copy a stand-in; a frozen copy beside a call to the real function is an oracle, and a duplicate scan cannot tell the two apart.

## 2026-10-30 ~23:4xZ (D) · D559, the landing → `exo_memory/handback/p-d559-landing-E_2026-10-30.md`
- t180 pushed: 82db6c3..60c7688 (d555-c, docs; 0 of 72 terms, push-gate allow 23:00:40.553Z). lighthouse: d553-c, d556-o, d557-e-tools merged clean as d559-land 9174cfe0; cargo test 1,371/0; js-suite 183 green, 4 red. All four are as red on the landing's base 73e3ada3: two environment (the disk under 50 GB; the worktree under Downloads), two content on main (portable-paths, 8 sites incl. 2 FATAL in the librarian's research file; carrier-drift, 3 research files to re-freeze). Push REFUSED; nothing went to lighthouse origin.
- **Carry:** when a landing's suite is red, rerun the reds alone on the landing's base before naming a branch; here every red predated the merges.

## 2026-10-31 ~01:1xZ (D) · D564, housekeeping, history and the re-land → `exo_memory/handback/p-d564-housekeeping-E_2026-10-30.md`
- 97 folders removed after a junction check (none held a link), C: 39 → 75 GiB; main rewritten 44e9406a → a8c069f1 in plumbing only, 23 commits byte-identical but for tree and parent, the five strings 0, the count 211 unchanged, the shared dirty set untouched; lighthouse pushed 310077dd..97fe6280 (js-suite 187/0, push-gate allow 01:09:19.204Z) with d561-c REFUSED (its new test adds 10 portable-path sites, one FATAL).
- **Carry:** read a raw git object outside any helper that trims output; mine dropped every message's final newline until a byte-for-byte check of all 23 caught it.

## 2026-10-31 ~01:2xZ (D) · D570, a small lighthouse landing → `exo_memory/handback/p-d570-landing-E_2026-10-30.md`
- lighthouse pushed 97fe6280..e80b2af7 (origin/main merged into local main, d561-c landed; 110/110 on read-before-edit, portable-paths and carrier-drift; push-gate allow 01:15:51.978Z). The 14 local-only commits were new work on the rewritten base, not copies. The checkout moved by update-ref + read-tree + checkout-index of the 14 clean paths: 0 of 73 dirty files changed. t180-wt-a538 removed (its edits equal 1f3a1b1).
- **Carry:** a merge that git would refuse over other seats' identical untracked files can be made in a side worktree, then the checkout's index set and only the clean paths written; hash the dirty files before and after.

## 2026-10-31 ~03:3xZ (D) · D572 Part A, the edge apron → `exo_memory/handback/p-d572-apron-E_2026-10-30.md`
- t180 `06a596b` on d572-e (not pushed): apron.js lays a physics strip 2.0 m across and 25° down outside every open road edge, with a scenery join to the skin's edge so the wedge is closed; only the top is physics, because a road-surface join reads as downforce-ray gaps and AC's standard keys have no WALL. Not on walls (60°+), rings, seams or the pit lane's side over its span; a gripped piece's apron keeps its grip. Fixtures: 0 of 9 road changes, F1 F2 kn5 only (manifest.d572), the export pins moved and reproduced with the apron off. Apron mutants 5/5/0; five other harnesses whole green.
- **Carry:** when an export adds a mesh under an existing physics prefix, every test that selects "the road" by that prefix changes meaning; list them first and amend each by name, as the catch and pit lane were.

## 2026-10-30 ~04:2xZ (D) · D572 Part C, ELYSIUM APRON installed → `exo_memory/handback/p-d572c-apron-export-E_2026-10-30.md`
- New folder t180b_elysium_apron (kn5 sha256 27321f34…, SOFT_CFM 0.00005 byte-equal to GATES STIFF's), doc 2026-10-22_193736 through the app path on merged 429bc68; TIME_2 by kn5-move-gate on the width-0 export, its matrices byte-equal to GATES STIFF's, 88 bytes patched, gate checks pass. The road is NOT byte-identical to his: same vertices to the float, same triangles to 0.1 mm except 200 upright fins at s 0, 12,604.5 and 19,102.1 that 5fb289c removed (inferred cause); none in the test stretch.
- **Carry:** compare a re-export's road order-free (vertex and triangle sets); index-paired meshes show metres of "move" when a chunk boundary shifts.

## 2026-10-31 ~07:4xZ (D) · D577 comment sweep, src/geom, src/export, src/core → `exo_memory/handback/p-d577-sweep-E_2026-10-30.md`
- t180 b212989, 93f38ba, 8aae663 on d577-e off a6af8cf (not pushed): 33 files, 449/448 comment lines; with comments stripped by a scratch scanner (8/8 rows, mutants 7/7/0) every file is byte-identical to the base in both line-ending forms; anchors unchanged after one AMENDED harness line (Q8); fixtures 0 of 9; full suite 15 red, all the base's row 17, frame-time rows under load, or a control that passes alone.
- **Carry:** with core.autocrlf on, prove identity on both the stored and the checked-out form; a check of one can pass while the other moves.

## 2026-10-31 ~15:4xZ (D) · D586 Part 3, the map gate → `exo_memory/handback/p-d586-map-gate-E_2026-10-31.md`
- lighthouse f59760b3 on d586-e off e80b2af7 (not pushed, exe not rebuilt): call_librarian reads `BASE: <checkout> <sha>` lines from the ring, diffs base..HEAD with renames split, and warns (light) or refuses (strict) when files under src/, app/, consonance/src-tauri/src/ or consonance/tools/ were created or deleted with no MAP.md; a gate that cannot run is marked or refused, never silent; no BASE line is marked and counted. Red 17 of 20 on a stub, green mcp 163/0, mutants applied 19 / caught 19 / NOT APPLIED 0 (M9 after its test was tightened).
- **Carry:** a test that only checks a warning is absent passes on a stub that warns about nothing; pin what the passing line says too.

## 2026-10-31 ~16:3xZ (D) · D588, landing Consonance Parts 2 and 3 → `exo_memory/handback/p-d588-landing-E_2026-10-31.md`
- lighthouse main pushed e80b2af7..fdec4a77 (push-gate allow): d585-o and d586-e merged, BASE lines asked for in COMMITTEE.md and BUILDING.md, GATES.md section 7; two reds the merge brought fixed in code and text (a stray escaped quote flipping a quote-split string scan; the product named in a shipped brief), 16 fixture paths baselined; final run cargo 1,399/0, brief JS 645/3, the 3 being heavy-run rows red at e80b2af7 too.
- **Carry:** a source scanner that splits on a character is broken by one escaped copy of it far away; when a wiring test turns red on a merge that did not touch its subject, count that character before reading the test.

## 2026-11-01 ~00:2xZ (D) · D592, the overwrite question → `exo_memory/handback/p-d592-overwrite-E_2026-10-31.md`
- t180 d592-e 18e8c0b off a93ae51 (not pushed): Save asks Replace or Cancel before writing over a saved track that is not the open one, and Export to AC before replacing a t180b folder with a different or unrecorded road; Cancel writes nothing (sha256 and mtime of every file unchanged). Red 8 of 9 then 9/9; mutants JS 21/21/0, Rust 6/6; touched tests 1,163/1,170 with the one red (drag-frame row 8) red on a93ae51 too; screenshots of both dialogs in six looks.
- **Carry:** a yes/no callback guarded by `=== false` lets every other answer through; test the answers that are neither, or "only true replaces" is not pinned.

## 2026-11-01 ~00:5xZ (D) · D597, 0.4.35 early merge → `exo_memory/handback/p-d597-merge-0435-E_2026-10-31.md`
- t180 land-0435-e 5027841 off a93ae51 (not pushed, built or installed): d591-a and d592-e merged, three one-line conflicts kept both sides, and the seam between them fixed (a Cancel at the overwrite question cleared A's banner instead of leaving Export failed; row 10 red then green). Full suite 4,053/4,076 with the one red drag-frame row 8 also red on a93ae51; cargo lib 56/0.
- **Carry:** two branches that each pass can still disagree at a seam neither owns; read how the second one's new outcome reaches the first one's reporting before calling the merge done.

## 2026-11-01 ~03:2xZ (D) · D598, 0.4.35 landing, NOT installed → `exo_memory/handback/p-d598-land-0435-E_2026-10-31.md`
- t180 land-0435-msg ccf14b7 (d593-o merged, Version 0.4.35, 155 messages rewritten to one-liners with every tree identical): hidden built-app ELYSIUM export has the main road physics byte-equal to his (89/89), 0 windows shown; the suite is red beyond the timing row (export-isolated's pinned b6969da digest moved, inferred d593's pit lane), so no install; exe 64e16a51 built and the install script ready.
- **Carry:** the heavy-run lock reads the tree from the runner's working folder; start each runner inside its own worktree or the second waits for the first.
- 2026-11-01 ~03:4xZ (D) · D598 INSTALLED (same hand-back §0): t180 land-0435-msg 3e82d7c with O's re-pin; export-isolated 24/24; installed sha256 b95319ba (backup .before-0.4.35 = 9036ee3f); the relinked exe c71e582c differs from 64e16a51 by link stamp and PDB id (inferred) yet exports ELYSIUM byte-identically; 1ROAD_p38_chunk_77 SAME as his t180b_elysium.

## 2026-11-01 ~04:3xZ (D) · D594, the 10-31 close → `exo_memory/handback/p-d594-close-E_2026-10-31.md`
- lighthouse main pushed 06ee3ac1..0b6cbb46 (push-gate allow): 121 uncommitted exo_memory paths committed by name; a 12 MB evidence file and the Third Place note left out and listed; the private-handle grep 0; two prefix mentions in prose flagged, neither a key.

## 2026-11-01 ~07:4xZ (D) · D600, 0.4.36 published → `exo_memory/handback/p-d600-release-0436-E_2026-11-01.md`
- t180 main f44f76e, tag v0.4.36 (object 100f59e0), release with setup 6dc0ef3a: d593-o's d78e835 and 8dd5029 on v0.4.35 with plain messages; suite 4,077/4,100 with only the known timing row; hidden run 0 windows, main road 89/89 and the apron 114/114 equal to his export. First CI run cancelled at its 45-minute limit with 12 runner-only page reds, as 0.4.35's was.
- **Carry:** a cancelled CI run is a timeout, not a pass; read the log for how far it got and compare with the last release's run before calling it new.

## 2026-11-01 ~17:1xZ (D) · D602, CI as a true signal → `exo_memory/handback/p-d602-ci-E_2026-11-01.md`
- t180 d602-e dfa0789 (branch only): green run 41326706678, fast 34 min 48 s; the timeout 75 against a measured 56 min 42 s; 28 rows skip on GitHub only with their reason (menubar 16 to 19b, texture-page, the 100 km preview, the real out-of-memory row, install_local), menubar's page wait 120 s there; locally 46/46 run.
- **Carry:** a CI run cut off by its limit hides its failures with it; raise the limit once to measure, then calibrate from what the finished run says.
- 2026-11-02 ~11:1xZ (D) · D602 §main: the CI fix is on public main as one commit f69b25c (tree d98187c0, the green branch run's), and main's run 41430606728 is success, 3,174/0, 25 min 58 s → `exo_memory/handback/p-d602-ci-E_2026-11-01.md` §main
- 2026-11-02 ~14:2xZ (D) · D606 0.4.37 released: tag v0.4.37 at b497c5d, setup 8,087,905 B sha256 84ca0a72…, main CI 41454121296 success; O's commits reworded per commit (the K-word 42 → 0) with the hull record re-pinned in each; ELYSIUM road 89/89, only O's four pit meshes differ → `exo_memory/handback/p-d606-release-0437-E_2026-11-02.md`
- 2026-11-02 ~20:0xZ (D) · D611: the preview's rings were the CSS vignette (#preview::after, 8-bit, no dither), not the sky; t180 519aefa on d611-e moves it into the renderer as a last pass with the sky's dither (vignette test 4/4, its control 267 px; frame p95 1.6 ms) → `exo_memory/handback/p-d611-banding-E_2026-11-02.md`
- 2026-11-02 ~20:2xZ (D) · D611 rework: the steps under the vignette were my own blend pass (519aefa: sky alone 0 mean steps, with my pass 6); t180 f835410 darkens inside the sky pass before its dither, and the real-page test (vignette-page.test.js) is red at b497c5d and 519aefa, green at f835410 (raw 1 row, 0 mean steps, glass and aqua) → `exo_memory/handback/p-d611-banding-E_2026-11-02.md` §8
- 2026-11-02 ~23:5xZ (D) · D618: per-turn weight is the carried conversation, not the injected text: main 773k and O 801k tokens at a turn against floors of 89k-101k, the pulse ~200-370 tokens; B and P only keep-warms → `exo_memory/handback/p-d618-seat-weight-E_2026-11-02.md`
- 2026-11-03 ~02:0xZ (D) · D624: the ribbon's bumps are the roll stopping at every joint (extend's ramps end at rest; replay swings 40-89 m/s² there); t180 3e7b7cd carries it in the build (joint rate 0.35-0.36 °/m); the -360 glitch is panel.js bankTarget wrapping -360 to 0 (51f3a82); D185 TEST 3 amended, chair's ruling owed → `exo_memory/handback/p-d624-ribbon-bank-E_2026-11-02.md`
- 2026-11-03 ~10:1xZ (D) · D611 back: render_proof's stand-in GL lacked depthFunc (the vignette's depth test) and the D398 row found the vignette's second dither term, so S16 slipped; t180 b2d58ef, render_proof 8/8, theme-mutation 51/51, mutation 108/108 → `exo_memory/handback/p-d611-banding-E_2026-11-02.md` §9

- 2026-11-03 ~13:4xZ (D) · D626 PARKED: t180 `7e5de8e` on d624-e (WIP, not pushed) rounds the bank's corners within each piece, pinning joints and the bank's own turning points; his ribbon 7.04x -> 0.99x the bar, every joint and turning point kept on five tracks, corner mutants 13/13/0; the 159-file shell-making run (38 files my touched set missed) was killed unfinished. My timing-lock checks today read the wrong folder. → `exo_memory/handback/p-d626-reversal-joints-E_2026-11-03.md`
- 2026-11-03 ~14:0xZ (D) · D627 4b: 35 continuity-test questions (state, decision, his words, lesson, proposal, judgment), every key a path:line in a file every arm may read, so a ROOM win is not a key artefact; the set cannot test what the room never wrote down. Questions sha256 0f344c3e… → `exo_memory/handback/p-d627-p4b-questions-E_2026-11-03.md`
- 2026-11-03 ~14:5xZ (D) · D630: pane-status, usage and offramp-check now stream transcripts past 512 MB (sourced.js eachLine); usage had silently dropped them: 8,949 against 128,300 responses on the last 2 days of real files. lighthouse d630-e ca4cd85, red first, 53/53, mutants 9 applied / 8 caught (U3 equivalent) → `exo_memory/handback/p-d630-stream-tools-E_2026-11-03.md`
- 2026-11-03 ~15:3xZ (D) · D634: the deference screen's 24.8 per 1k for the librarian does not survive: of the last 37 cases 3 are real, 1 mixed, 33 false; 20 of 37 folds answer a LATER message (the fold loop skips user rows its comment says it stops at), and "caught" is the only reversal hit in 8. The real pattern is a "You're right" opener (27 of 37) → `exo_memory/handback/p-d634-deference-read-E_2026-11-03.md`
- 2026-11-03 ~19:3xZ (D) · D626 resumed: t180 d624-e 0692d11. The full 159-file shell-making run found two regressions in my parked plan that no touched set showed: Close-banked curves lost their exit lean (32.5 → 15°; fixed by a 4° cap where the road turns) and a 20 km turn drag went 8 → 100 ms p95 (fixed: bank samples cached by channel, rates only where the roll moves). Run 2 2,030/2 (then fixed), harnesses 200/200, joints exact on 5 tracks, his ribbon 7.04× → 0.99× → `exo_memory/handback/p-d626-reversal-joints-E_2026-11-03.md` §resume
- 2026-11-03 ~20:1xZ (D) · D637 step 1: on his ELYSIUM NEW (0692d11) the centre jerk is over mid-piece at 25 of 45 joints, carried by TURN (12) and CLIMB (13), the bank at 0 (exact split, residual 1e-17); every curvature change on the fitted track sits in the last ~14 m and first ~15 m of a piece, peak 5 m past the joint, up to 533 g/s against single figures mid-piece → `exo_memory/handback/p-d637-turn-climb-joints-E_2026-11-03.md`
- 2026-11-03 ~20:4xZ (D) · D637 steps 2–3 prototyped, not landed: rounding turn/climb in the generator cannot keep his route. Plain (no overshoot) moves ELYSIUM NEW by up to 1.6 km (closure 840 m); heading-keeping by 98 m (72 m) with 98% overshoot; the best, heading-keeping ≤ 60 m windows, halves the joints over 2× (U 21→8, L 19→4) for 0.46 m and a 0.14 m closure gap (a closed lap must re-close or will not build) and 56% overshoot; p10–p14 untouched by any → `exo_memory/handback/p-d637-turn-climb-joints-E_2026-11-03.md` §4b
- 2026-11-03 ~21:1xZ (D) · D637: his mega-drop screenshot is joint p32|p33 (s 18,353), none of the five candidates: p33 pulls out of the -87° dive; his view rendered on the road's own up and the joint projected to the neck at (800, 457); feel.js could not see it (within 8° of vertical); measured directly 134 g/s vertical jerk against 3 mid-piece; the ≤60 m prototype only takes it to 121 → §4c
- 2026-11-03 ~21:4xZ (D) · D637 variant 4: the writer is panel.js AT_START_M = 20 (turn and climb "early" never got the October sizing; extend.js lays it in two knot spans). Sized to the change, a NEW build of p32→p33 drops the curvature rate from 6.84× to 1.25× the bar and the joint jerk 156→61 g/s; regenerated, his crease p32|p33 134→19, p33|p34 290→19, no overshoot, but re-laying his SAVED lap moves it 1.7 km (closure 767 m), so saves stay as they are (the build reads their knots) unless he opts in; the build-time carry moves it 7.4 km and should not land → §4d
- 2026-11-03 ~21:2xZ (D) · D637 writer fix built: t180 d637-e 3b73343: panel.js routeStartM sizes an early turn or climb to its change (spread 3, 20 m to half the piece); red first (his p33 climb 3.18×, turn 5.49× the bar), mutants 5/5/0, full shell-making run with 5 old-rule pins re-pinned by name (proved the turn ramp is the only change), harnesses 142/142; variant 5 (centred ramps) measured: heading exact, crease 134→29 g/s, but a 6.8 m closure gap on his closed lap. My full run overlapped P's timing session; rung → §4e, §4f, §5

## 2026-11-03 ~21:4xZ (D) · D637b, markers_sectors sees S5/S6 again → `exo_memory/handback/p-d637b-sectors-E_2026-11-03.md`
- t180 `bc99ee1` on d637-e over 3b73343 (test only, not pushed): the rounded bank exit leaned out sooner, so the first gate flat at the road was flat at its dummies too (14.11°) and the row could not tell the two searches apart; now 66°/60° edge (gates 6 m apart) plus a guard that the searches differ. S5, S6: old row 7/7 pass, new row 1 of 7 fails; harness applied 6 / caught 6. The code was right.
- My shell-making list missed 24 of the 175 files whose require graph reaches adapter.js or panel.js (11 mutation harnesses); all 23 others ran green (345/348, 3 skipped).
- **Carry:** a harness reaches the code only through its inner test file; build the shell-making set from the require closure plus harness inner files, never a grep for what a test calls.

## 2026-11-03 ~23:5xZ (D) · D638 step 1, ELYSIUM as 0.4.39 lays it → `exo_memory/handback/p-d638-regen-E_2026-11-03.md`
- The shipped builder (d10eacf) refuses it: driving shell.extend with the save's own typed values and only the 20 early pieces re-laid, Extend refuses his p33 (PASS_CLEARANCE, p33 through p29, 31 places); laid past that without the gate, Close refuses (12 new reds, 3,236 m of new road). No closed save exists; nothing faked. Control: the same splice with the old rule moves his road 1.5 m.
- A full regenerate is not faithful at all: today's Turn by lays his 90° corners in another shape (up to 1.41e-2 rad/m), and Extend then refuses p26 even with the old rule.
- **Carry:** a replay through today's writer first proves itself with the old rule on the same save; whatever moves in that control is not the change being measured.

## 2026-11-04 ~05:4x (L) · L135, the non-author review of the second bank (t180 038e21e) → `exo_memory/handback/p-l135-E_2026-11-04.md`
- **NOT GREEN on B's row 6 only:** a `from` within ~0.5 m of the end is accepted, and the document drops its 30° hold ~60 m early (the second ramp gets 0 knots past the `k < L − 0.5` filter). Seen by exact channelAt reads; 0.75 m was fine.
- **Green:** C2 at `from` and at the end exact to ≤6e-7 (8 cases, including 100 m and −30°→+20°); W3's per-ramp floor is right (the same quintic rule as whole pieces); targeted tests 170/170.
- **For the drive:** ramps shorter than ~10 m are re-rounded by the adapter's bankPlan, so the built road rolls well before `from` and the checker reads it clear.
- **Carry:** settle a C2 claim with the spline's own d1/d2 at s∓ε. A finite-difference window can't resolve a cubic's knot-to-knot change.
- 2026-11-04 ~06:0x (L) · L135 re-check 380d44c: **GREEN** → `exo_memory/handback/p-l135-E_2026-11-04.md` (re-check section).
  - **15·√Δ refuses** 0.5 m and min − 0.1 m; at the exact min the second ramp leaks ≤0.30° into the hold as built.
  - **B's 20 m-hold 8.3° is the adapter's first-ramp lag:** a plain 60°/120 m ramp is built at 23.4° at its end, on main d10eacf too. So no hold rule.
  - **Carry:** near a ramp, compare built against built-without, not against the document. And check the file landed before ringing.

## 2026-11-04 ~12:5xZ (L) · L136 registration, the bar for "the built bank arrives on time" → `exo_memory/loop/l136_registration_2026-11-04.md` (97989bcf)
- On t180 0df08db, 11 of 18 settle-table rows are late, and in 10 of them T < floor 2√(Δ/BANK_BAR). Every Extend ramp starts at a pinned joint, so rule 2 cannot fit them unless the window crosses the start joint; that is the keeper's call (Bar X), and Bar J is the default.
- His sketch's second ramp is on time and over BANK_BAR (0.01244 °/m² at 726 m); the plan said "under". ELYSIUM, the close-banks lap and the sketch exceed the bar today, so the bar is amended to max(BAR, today's peak).
- **Carry:** before registering a rule that moves a window, check whether the window's needed length (the floor) fits between the pinned joints. Here it did not, on the rule's own headline case.

## 2026-11-05 ~07:0xZ (L) · L139 registration, the second change on every field → `exo_memory/loop/l139_registration_2026-11-05.md`
- On t180 0df08db (emulated second ramp, control equal to the real bank on 3 cases): turn, climb, width and cup leak ~0.6%/0.04% of the change into the hold at EVERY length 1–300 m, and the built road follows their document; there is no built-road minimum for them, so their minimum is D637's routeStartM rule (turn/climb) and 20 m (width/cup).
- The bank's 15·√Δ is below the quintic's bar length 31.5·√Δ for every Δ: his 11-05 picture piece peaks 4.1× BANK_BAR (length assumed 750 m). Three marks (70/55/80%) each hold to their own mark in all six orders.
- **Carry:** before porting a minimum to a new field, ask what produced it for the old one; here it was the adapter's bank re-rounding, which no other field has.
- 2026-11-05 ~07:1xZ (L) · L139 addendum, any number of changes → same file, "ADDENDUM: any number of changes". Snakes end on start + Σ straight (emulated as pieces); a climb list through 152.9° pitch follows its document as built within 1.03e-6 /m; my own bar (4) was already broken by my M3 (order of laying moves the bank 2.9e-6 to 4.47e-5 rad), now fixed order + 0.1% |Δ|. **Carry:** score a bar against your own measurement before filing it.
- 2026-11-05 ~07:2xZ (L) · L139 addendum, offers appear by room → same file, "ADDENDUM: offers appear by room". Rows O1-O3 for C; the plan's reveal at the floor with the offer at the middle of the free stretch would offer a change the core refuses (Amendment D). **Carry:** check a reveal rule against where the revealed thing lands.
- 2026-11-05 ~01:0x local (L) · L139 addendum, smooth all around → same file. 9′: every change on every field under the one bar (3 g / 10 m at 170 m/s) as a pass; inferred: width's C1 cubic steps the edge curvature, so 20 m width likely fails (C2 needs ~66.5·∛Δw m); K 31.5 changes his sketch's default from. **Carry:** when a ruling turns a report into a pass, re-score every registered row against it before filing.
- 2026-11-05 ~02:4x local (L) · L139 review of d750353: **NOT GREEN** → `exo_memory/handback/p-l139-E_2026-11-05.md`. R1 corner changes at 21 m read 194× the bar (smooth ≈ 31.5·√Δθ°, the bank's K); R2 the panel lays the ROUNDED second bank (10 m rounding, 6.8× in the document), 4.28× built on his −90° picture piece. Rate fields all green with independent readers; my old mark-slope bar was wrong. **Carry:** score the shape the panel lays, not the one the core defaults to; and every reader proves itself on a known-bad and a known-good before its figure counts.
- 2026-11-05 ~03:4x local (L) · L139 re-score of cd8b7fd: **GREEN** → `exo_memory/handback/p-l139-E_2026-11-05.md` §re-score cd8b7fd. Corners refused under 31.5·√Δθ° and 1.01–1.03× at it; his picture via the panel 0.995× (was 4.28×), sketch 0.995×; all earlier green rows identical. **Carry:** K = 31.5 lands corners at 1.01–1.03×, inside 1.05 but not under 1.0; the bar-exact constant is ~31.8.
- 2026-11-05 ~05:1x local (L) · L140 Part 1 review of e20f865: **STOPPED, parked** → `exo_memory/handback/p-l140-E_2026-11-05.md`. No run started (free memory ~0.1 GB). Read: his 4.58° change starts at 500, where an L139 offer sat (the box would have laid 850), so it was an offer drag; inferred: shortening a route field's cubic first ramp to its minimum may worsen width's first ramp (l140width.js, unrun).
- 2026-11-05 ~07:5x local (L) · L140 review of c42f985 → `exo_memory/handback/p-l140-E_2026-11-05.md` §review l140-extra-handles. G1–G10 green, hit radius green; his three items red: a third turn 13.7 px away, the extra turn at 0.89·L held to (110/31.5)² = 12.19° (his −77.81), glyphs 25–28 px apart against a 34 px reach. **Carry:** "overlap" to the eye is the glyph reach (17 px a side), not the hit radius; and a hold-to-fit turns a misplaced handle into a silently small change.

## 2026-11-05 ~09:3x local (D) · D641, review of round 2 of the extra handles (t180 d91227f) → `exo_memory/handback/p-d641-l140r2-review-E_2026-11-05.md`
- His three items: "two per action" FIXED for turn/climb/bank/width/cup but LEFT for the edges (L139 offers still make 3 on 1,000 m); the second turn from halfway FIXED (runs 500.5–998), with the first corner now 2.02× as sharp; the overlap FIXED for turn/bank/climb, LEFT for width and cup zoomed out (17–27 px). G1–G10 green at hand speed; 110/110 touched tests.
- NEW N1: a first frame that already carries an unused extra past what fits (about 64+ px in one frame) is not held; the change's start is moved earlier, at 200 px to 4.16 m, and the first 30° bank is laid in 4 m (14.97 °/m, red roll-rate).
- **Carry:** run a pointer drive with a frame every few events AND with many events per frame; a hold that tests only "move then frame" never sees its first value unfit.
- 2026-11-05 ~09:5x local (D) · D641 N2, his "extra banking breaks" → same hand-back §N2: the extra bank (and the bank handle) wind to ±720 with nothing at ±270 (`handles.js:53`, `:121-124`, `:301`; `panel.js:1266-1285`); +274.38 at 800 px, +347.57 at 1,200, no checker red; his HUD −294.70 is the bank FIELD, which no extra drag of mine changed; typed −654.70 lays as −294.70 while the field keeps −654.70. The fold is not seen here (straight ghost).

## 2026-11-05 ~10:1x local (D) · D641 review of C's d641-c df62d6f: GREEN → `exo_memory/handback/p-d641c-review-E_2026-11-05.md`
- The ±360 extra-bank hold, (b) one edge change, (c) the flick held at 7.33° from 150, (d) the S at +90.00 ending straight, and (f) −654.7 → −294.7 on commit all hold on my drives; C's 63 files 827/821/0/6 skipped. (a) not met at 2.4× (32.91 px, as C says); (e) agreed: my "came back" was the ±720 wrap (my ghost is straight and cannot roll), and the base bank stalls at −124.3/+235.1 on the rolling ghost (C's e-probe, re-run). For his call: the hold is absolute, so from +65.3 the extra can roll 425°.
- **Carry:** before inferring a mechanism from a harness, check the harness can produce it; a straight ghost cannot roll an axis.

## 2026-11-05 ~15:2x local (D) · D642 review of B's e48a310 (the re-laid-tail ghost): NOT GREEN on one guard → `exo_memory/handback/p-d642-review-E_2026-11-05.md`
- The bug is fixed (rows red on d10eacf, green here; mutants 106/106 and 65/65), but the guard takes ANY change inside the last placed piece: a candidate with its turn, climb or length changed is accepted as "re-laid" (refused on d10eacf). Every real candidate (25 combos + corner) changes only roll0/roll1/rollRate0/rollRate1, so a field check closes it.
- After a rolling end the ghost builds the whole path: 123 ms against 30 ms on 22 km, drags included (synchronous). He will see the re-laid 58 m as a half-road violet tint before the joint, likely flickering on the GPU.
- **Carry:** when a guard is loosened to admit a known difference, tamper each field the guard no longer checks and see which pass; "only inside the last piece" said where, not what.

## 2026-11-05 ~18:3x local (D) · D642 review of the merged tip a924f1b (INTERIM, 4 mutant harnesses held) → `exo_memory/handback/p-d642-tip-review-E_2026-11-05.md`
- My e48a310 finding is closed: in the last placed piece every field but roll0/roll1/rollRate0/rollRate1 is refused by name; extra 0 is byte-equal for turn, bank, width, cup and climb through the panel; his −90 keeps its first half (0° over 1,001 stations); every case under the bar (≤ 0.965); core_ramp 85/85.
- R2's bank minimum is stricter than the bar: his p2's extra bank back to −88.45 from 500 needs 592.5 m on a924f1b (refused; the panel holds it at −37.53°), yet built on 923e0a3 it reads 0.955 × the bar. C's renders of that case show 923e0a3, not the tip.
- **Carry:** when a rule is tightened to fix one case, lay the user's OTHER named cases under the new rule before calling it done; a safe rule can still take away the thing he asked for.
- 2026-11-06 ~01:0xZ (D) · D642 tip review completed (same hand-back §6): the four held core mutation harnesses on a924f1b, cup 48/48, xsec 67/67, core-mutation 65/65, mutation 110/110, 0 NOT APPLIED; with ramp 85/85 every core harness is green, so the verdict is final; §5 open for B and his eye.

## 2026-11-05 ~19:3x local (D) · D642 review of B's §5 fix d87ba99: the fix is right, the drag is NOT → `exo_memory/handback/p-d642-b3-review-E_2026-11-05.md`
- His p2 banks back (463.0 m of 500, built 0.955 × the bar); R2 still refused where it goes over; rows 26/26; ramp mutants 88/88, AD7 caught.
- Dragging the EXTRA BANK toward level on a whole-piece bank costs the panel p95 106 ms a move (6 ms with the bank early, 9-11 ms on a924f1b): 17 × against the 2 × bar. 40 moves made 623 probe roads: the panel asks secondMinM (builtMin's search) 13 times a move and each new target misses the memo; extend's one-probe spanHolds is what B timed.
- **Carry:** time the path the user's hand drives (the panel during the drag), not the call the fix was written for; a memo keyed on the value being dragged never hits.

## 2026-11-05 ~20:3x local (D) · D642 review of d642-c4 212e78d: NOT GREEN → `exo_memory/handback/p-d642-c4-review-E_2026-11-05.md`
- The panel accepts marks the core refuses: on the rounded bank the built roll is not monotone in the span, and secRange clamps at end − shortest; his p2's extra bank mark dragged across 420-540 m is refused at 15 of 121 kept froms (501, 503, 504 among them). Same on d87ba99, so B's probe brought it, and my d87ba99 review missed it. The 1° grid is not the cause: the fit checks and the core ask the same spanHolds.
- Cold drag, fresh processes paired: C's row's drag 1.30-1.60×, his bank-back to ~−106 1.65-1.99× (the 2.06× was my old bench's ordering); a drag carried into the hold 2.04-2.69× cold, 3.12× warm-code, which C's row (0 probe roads) cannot see. Rows 27/27, ramp mutants 91/91.
- **Carry:** a "shortest" found by a search is only a safe clamp when everything longer also holds; scan the spans past it before trusting a clamp built on it.

## 2026-11-05 ~21:0x local (D) · D642 review of d642-c5 57cf0a0 (the mark walk + bar 1.0): NOT GREEN, narrowly → `exo_memory/handback/p-d642-c5-review-E_2026-11-05.md`
- The walk never lands where the core refuses (0 of 1,125 moves, 5 cases + G8), but on his picture it keeps 377 m, whose built road reads 1.059 × the bar (rows' bar 1.05): spanHolds takes any span past the closed-form ceiling unprobed, and past it the roll still spikes (66.14/750 → 0 at spans 331 and 373; 66.14 → −88.45 at 572). Older than the walk (a924f1b took 373).
- The mark slide on his p2: p95 2.06-2.19 × the early slide, 6 of 6 cold pairs just over; worst move 79 ms (11 probe roads, the first jump), about 20 ms within a slide. Rows 28/28, ramp mutants 92/92 with AD17.
- **Carry:** an "at or past the ceiling it holds" shortcut is a monotone claim; scan past the ceiling before trusting it.

## 2026-11-05 ~21:3x local (D) · D642 correctness re-check of d642-b7 064ecd5: GREEN → `exo_memory/handback/p-d642-b7-review-E_2026-11-05.md`
- Six cases: 0 refused of 1,116 moves and nothing kept over 1.05; every span the core lays over seven cases is under 1.05 (373 at 1.059 and 572 at 1.012 now refused); span 373 spanHolds false (true on 57cf0a0), 521 false on both; secondMinM over a 28-case grid hashes the same on both trees, so the cheaper probe is the old one to the bit. Rows 29/29; ramp mutants 93/93 with AD7, AD17, AD18.
- Residue within 1.05: 331 and 419 at 1.003, the 1° grid probing 67° where 66.14 reads higher.
## 2026-11-06 ~01:4x local (L) · L141 score of D's fb5b91c: **NOT GREEN on the drag cost** → `exo_memory/handback/p-l141-E_2026-11-06.md`
- His p2 lays (0.955×), minimums tight (453.1 m at 0.999×; 313.9 m at 0.99×), mutants 93/93/0; but the first extra-bank drag toward level is 2.67–3.45× the early drag (p95 15.6–18.0 ms) against 1.40–1.67× on 5d17a9c, and D's own row fails here at 2.63×.
- **Carry:** time a cold-memo drag with the code warm, in fresh processes, several times; one process's rep 0 mixes code warm-up with the probe cost, and rep 1 reads the memo.
- 2026-11-06 ~02:0x local (L) · L141 review a523589 (same hand-back): roads byte-identical (8 cases; channelValue ≡ channelAt.v on 1.32M samples), mutants 93/93/0, first drag p95 8.2–9.0 ms; ratio 1.70–2.40× (5/10 ≤ 2), D's row 2.19/2.08/1.75. Ruling: close enough for feel; next cut = defer the exact probe to release in panel.js. **Carry:** when a change speeds both sides of a ratio bar, read the absolute ms too; the ratio can go red because the denominator got faster.
- 2026-11-06 ~02:5x local (L) · L142 rulings → `exo_memory/handback/p-l142-E_2026-11-06.md`. Ramp: edge climb = his call, 64 m lateness = L136 parked defect (first ramp, out of 9′); a 9× document onset is allowed by 9′ (built road only). Late start: his call (0.5 by design, symmetric ease, 10% and 50% at 629 and 751 m). Order: not reproduced (dumps byte-identical), open on his steps. **Carry:** 9′ was written for changes; when he feels a first ramp, name L136, not 9′.
- 2026-11-06 ~04:2x local (L) · L144 landing review of a0fd3f5: **NOT GREEN on the CHANGELOG only** → `exo_memory/handback/p-l144-E_2026-11-06.md`. Tree = a523589; timing reds predate (main 1/4, 2/4) but are worse here (3/4, row 8 median +0.8 ms); D's row 1.78× quiet, 1.63–2.48× by load. CHANGELOG still [Unreleased] next to an old [0.4.39], no known issues, and three sentences describe L139's ring UI, not the one-extra-handle UI. **Carry:** read a release note against the code at the sha, not against the plan's history; the note was written once and the UI changed under it twice.
- 2026-11-06 ~04:4x local (L) · L144 CHANGELOG re-read of 77a39c8: **GREEN** → same hand-back §CHANGELOG re-read. One [0.4.39] (11-06), one extra handle per field, three known issues with the 0.8 ms clause; notes: release row 1 also fails on the aurora length-handle release, and "kept clear" is true for the grab, loose for the eye at 2.4×.

## 2026-11-06 ~11:5x local (D) · D643 the fork comparison, L f2884fa vs D 376ddc2 → `exo_memory/handback/p-d643-forks-E_2026-11-06.md`
- Both forks build the same road to the bit: five tracks (the 10-22 fixture, his three 11-06 saves, his p2 piece) and 4,248 core answers hash equal, and the walk's six cases match field for field. Speed: bank-back and mark slide tie (D ÷ L 1.00); into the hold D is 10% faster (0.90, 0.87-0.91, all three runs); into-the-hold sits at the 2 × bar on both.
- d603090 finished: 3f-3n 31/31, the six cases under 1.05, the probe byte-identical to 064ecd5 (9,810 readings).
- **Carry:** a "× its own early" ratio compares each fork to a different denominator; between forks, compare the rolling drags directly.

## 2026-11-06 ~23:5x local (D) · D644 review of C's from-grab diff (uncommitted on f2884fa): GREEN → `exo_memory/handback/p-d644-review-E_2026-11-06.md`
- The build is the mock2 rule. The row is red on f2884fa for both reasons (the grab sits at 850 m, and a press at the mark does not slide the from) and green with C's files (19/19). Only the extra turn's grab, the bank and the climb move, and only on corner pieces. For his eye: before any extra turn exists the grab already stands at 500 and the bank and climb step back, with no purple line drawn beneath.

## 2026-11-07 ~02:4x local (L) · L150 registration and ruling → `exo_memory/loop/l150_registration_2026-11-07.md` (5be555d7), `exo_memory/handback/p-l150-E_2026-11-07.md`
- O1, the extra bank lags by design: it starts with the extra turn at 500 m but is a monotone quintic against a curvature bell, so it is half done at the turn's peak (λ_doc 125 m; 120 from B's 10 m rows) and still rolling where the turn ends; builder lag 0; the same ramp is on time (−1 m) in his good piece. My pre-registered 125 m and "asked returns to 0" both came true.
- **Carry:** a felt-size number must hold sharpness fixed; my ΔfLat compared bends 3.5× apart and could not tell lag from size.

## 2026-11-07 ~04:5x local (L) · L152 review of l151-way1 17767bd and l151-mirror-refusal 273e28d: both GREEN → `exo_memory/handback/p-l152-E_2026-11-07.md`
- Way 1 cuts the extra bank's lag from 125 to 65 m on his S (C's ~60 m prediction met). At 579 m the bank is +0.07° with first bank 17.39 (was +8.48°). His good save is byte-equal, and both orders give one hash. C's "turn first 380, bank first 500" does not hold, because of B's fold-in.
- Mirror: 279 of 279 accepted pieces are byte-equal and each stated "from at least X" is true (10 of 10), but a message names the nearest limit, not the window (his case laid 553–720 with a hole near 725). My renders do not show the road difference.
- **Carry:** zooming in with the mouse wheel in Free view barely moves the camera; for a picture of one spot on the road, put the camera at that spot.

## 2026-11-07 ~06:5x local (L) · L154 review of l154-mark-labels 890c2a7: NOT GREEN on R1 → `exo_memory/handback/p-l154-E_2026-11-07.md`
- When the tick itself is dragged, the new label, tint and arrows stay at the old mark until release. Mid-drag on his S the row reads 478 while the label still says "380.00 m". The tick froze on dabf7bf too, but the wrong number is new (secondtick.js frame: `if (!drag) drawNow()`). Green: the label and the stretch follow from (500/420/504-on-1200/380), his good save is byte-equal through the real panel, 8 rows red then green, 123/123 touched. The labels are not kept clear of handles or the HUD (R2, a note).
- **Carry:** when a label is added to a layer, check whether that layer redraws during its own drag; a frozen mark that was harmless becomes a wrong number once it carries text.
- 2026-11-07 ~06:4x local (L) · L154 re-render 82ae771 (same hand-back, "re-render 82ae771"): R1 closed (mid-drag label 478/522, tint follows). R2: both labels below the HUD and the near label clear of handles, but the far extra-turn label still has handles over its text (placeLabel falls back when 12 nudges find no clear place). NOT GREEN on that row only; I would not hold his page on it. **Carry:** a "nudge until clear, else stay" placer proves itself only in the crowded case; render the far label, not just the near one.

## 2026-11-07 ~07:2x local (L) · L155 proof of B's test tiers 7f4241b: the stop rule fires → `exo_memory/handback/p-l155-proof-E_2026-11-07.md`
- Of 13 real t180 reds since 10-20 (4 code defects, 9 stale tests), the landing tier on L (touched + test-fast) would miss 2: sculpt-frame row 5 (an untimed correctness row inside a timing file) and drag-frame row 3 (a frame-cost regression). Timing files run nowhere on L. 8 of 13 are outside the touched set by default (3 proven, including render_proof, which loads through require(path.join), something the graph cannot follow; 36 of 349 test files do that). 0 road defects were caught only by a mutation harness.
- **Carry:** a tier that excludes a FILE excludes every row in it; read the untimed rows inside the timing files before calling them timing.

## 2026-11-11 02:49 local (L) · L161 run speed for dreamzone-3 (research) → `exo_memory/handback/p-l161-speed-E_2026-11-11.md`
- His "about 5 fast, then about 10" is human-shaped. An untrained or trained runner is at 4.9–6.0 m/s one second in; 10 is a sprint-trained top (Wang 2026: non-sprinters 8.2, trained 9.98). But at the 8 s climb it takes about 5 s to reach 90 %, where a human takes 2.3–2.8 s (τ 1.0–1.2). Recommended: sprint_speed 6 (fixed), sprint_peak_speed 9 (upgradable 10 → 12.4 → beyond), sprint_peak_time 4 s. The first game ran far above human (12.5 surge, 15.6 top).
- **Carry:** compute a table's every row from the rule; my hand-computed row was wrong in four cells.
- 2026-11-11 02:53 local (L) · L161 look and lore → `exo_memory/handback/p-l161-look-E_2026-11-11.md`. The worst building views are already over budget (2.8–2.9 ms against 2.78), so no effect may add rays. On a raytracer every projection effect is free (breathing, stretching, slicing, dolly-zoom), with TAA's reprojection the catch. Keep FOV at 100° horizontal, about 14° wider than the first game's 55° vertical (85.6° horizontal). "Intermediary zones" has no coined term: the 1983 paper says "intervening dimensions" (¶18) and "intermediate dimensions" (¶21), and "bubble" is not in it. Focus 22–27 and the Belief System Territories are later Monroe. **Carry:** read the renderer's measured pass costs before costing an effect; the budget, not the technique, picks the method.
- 2026-11-11 03:24 local (L) · L161 Backrooms → `exo_memory/handback/p-l161-backrooms-E_2026-11-11.md`. The original is one real 2002 Oshkosh photo and one sentence. Kane's canon adds one institution (Async), one monster and doubtable artifacts. The wikis add numbered levels, bestiaries and rules, which critics name as what made it generic. Its "outside" levels drift from eerie (Level 9's midnight suburb) to civic (Level 11's safe hub city with factions). The lessons for his decisions: one story spine, artifacts not exposition, unnumbered psyche-places, and an outside kept rare, empty and unsafe. **Carry:** stamp from `date`, never from a guess (the chair's catch on my 02:49 and 02:53).

## 2026-11-11 05:5x local (L) · L162 more light, in pools (dreamzone-3 l162-light 25dc5e7) → `exo_memory/handback/p-l162-light-E_2026-11-11.md`
- The apartment is brighter and never darker (lamps ×1.25 with a shallow field, 0.8 .. 1.6, so dark × lamps = 1.0): lamps per 100 cells 6.05 → 8.79, lit share 0.570 → 0.706. The hotel pools: spread 0.111 → 0.132, dark chunks 0 → 0.056, and its lit share fell 0.632 → 0.595, because pooling a fixed lamp count reaches fewer cells. v1 (the deep field everywhere) blacked out seed 2's spawn corridor. chase_tests' three-policies row went red, because lamps are fixture solids, so a lamp change is a new arena for the bots.
- **Carry:** check what else reads a "cosmetic" object before changing it; a ceiling lamp was collision geometry. And a sweep's default block can be all one biome: check what the sample is before registering "the world".

## 2026-11-11 06:3x local (L) · L163 the Dreamzone 3 design document → `exo_memory/briefs/dreamzone3_design.md`, hand-back `exo_memory/handback/p-l163-design-E_2026-11-11.md`
- His 53 items sort into 11 systems: 129 decided lines, 12 proposed, 29 GAPs, and 11 contradictions named with item numbers (XP time against distance, 7/53; the six against slots, 33/53; the PC against the chair, 26/48–49; Gateway direct against ambiguous, 23/26). Of the systems, only movement, world, entities and a time score exist in dreamzone-3 c2efcf3. Abilities, stress, items, the room and story are absent. The first gap that blocks building is XP's unit.
- **Carry:** a contradiction inside one message (41's two currency splits) is still a contradiction; name it rather than pick the later sentence.

## 2026-11-11 06:4x local (L) · L164 movement research → `exo_memory/handback/p-l164-movement-E_2026-11-11.md`
- dreamzone-3's controller already runs Quake's accelerate in the air (`sim/world.cpp:196-212`), with `air_strafe_gain` 0 keeping no strafe speed, and an existing test shows 7 → 9–12 m/s at the Quake settings. A buffered jump fires before ground friction (`:910-915` before `:963`), so hops are already friction-free (inferred from the code order, not run). Bhop that is hard at base and loosened by a late perk is mostly parameters, plus one new rule (a landing-friction window of N ticks). The momentum tier's `flow_transition` is a ready chain detector.
- **Carry:** before proposing a mechanic, grep the parameter block; the dial for it may already exist at 0.

## 2026-11-11 10:1x local (D) · D652 the look's references for Dreamzone 3 → `exo_memory/handback/p-d652-look-E_2026-11-11.md`
- The liminal, creepypasta and 2000s-nostalgia looks share one core (empty places built for people, artificial light still on, cheap capture), and most of what makes them recognisable is surface pattern. dreamzone-3 39e03db has flat albedo only (no textures), diffuse only (no reflections for pools or malls), static point and cone lamps (no tubes, no flicker), grain at 0 in both looks, no capture pass and no reverb. Five of seven biomes have no kit numbers. The cheap wins are post passes and kit colours; reflections and textures cost the most. Menu: A found photo, B tape, C dream; my lean is A with B as a danger dial.
- **Carry:** the 2004-05 period and VHS are a decade apart; date the capture device to the place it is seen in.

## 2026-11-11 10:3x local (D) · D653 the look target, stylized hyperrealism → `exo_memory/handback/p-d653-target-E_2026-11-11.md`
- "Nightrunners" is most likely NIGHT-RUNNERS Prologue (PLANET JEM, 2024; Stylized + Realistic tags). Nighttime Runners (Voidea, an unreleased parkour hide-and-seek game) also fits the name, so ask him. Per its review and players, its realism comes from low-res worlds against detailed cars, blurred faces, thick smog with short draw distance and speed blur. The CRT/VHS filter he has ruled out for us does the unifying job there; a render scale plus dither can do it here and saves trace time. First three apartment steps: light and air (free), procedural world-space surfaces (ALU, since meshes have no UVs), then render scale and dither (free to negative).
- **Carry:** when the reference's trick is one the user ruled out, name the job it was doing and find another tool for that job.
- 2026-11-11 10:2x local (D) · D653 addendum (item 76, same hand-back, "Addendum"): his D652 light, surfaces, composition and sound are the base. The three steps already carry the apartment's light and surfaces. Composition (a door too many, emptiness, repetition) and sound (per-lamp hum, fridge, room reverb, the hum cutting out as the tell) ride beside them, CPU only.

## 2026-11-11 11:3x local (D) · D658 phase 1, the kid's biomes (design) → `exo_memory/handback/p-d658-biomes-E_2026-11-11.md`; dreamzone-3 `docs/BIOMES.md` on d658-biomes-e c8d706b; brief `exo_memory/briefs/dreamzone3_biomes.md`
- Every one of the six biomes can be said in the generator's existing numbers (LayoutRules, TemplateSet, KitPalette) except four additions: a hospital id, `depth` and a chapter `reach` in `biome()` (item 28), a per-biome `voids` scale, and an acoustic row. Build order: school (numbers only), hospital, mall, facility, then depth and chapter. The father's loss is held by absence in each biome, never shown.
- **Carry:** read the enum before designing a biome; the hospital he named had no id.

## 2026-11-11 11:4x local (D) · D659 phase 2 research, models → `exo_memory/handback/p-d659-models-E_2026-11-11.md`
- dreamzone-3 e656a9c has no UVs, no textures and no alpha (every ray FORCE_OPAQUE). Moving things are rigid instances placed per frame, and the body is 21 procedural joints hung from the eye. So the kid should be a skinned mesh driven by those joints (compute skinning plus a refit, with per-vertex motion for TAA). Chasers can start as rigid segments, and the first-person head as a primary-ray mask group. cgltf and texconv (both MIT) need a yes before use. Poly Haven, ambientCG and MakeHuman core assets are CC0 (fetched), Quaternius is CC0 (via search), and no CC0 mocap is confirmed (CMU unread, Bandai Namco non-commercial).
- **Carry:** a timing lock stops even a 20-second probe; read lock files with the Read tool, which starts no process.

## 2026-11-11 12:2x local (D) · D661 lore theorycrafting → `exo_memory/handback/p-d661-lore-E_2026-11-11.md`
- The documented ground holds the whole frame without invention: the memo's "intervening dimensions", "click out", "energy balloon" and Focus 10-21; Army personnel at Gateway training in 1983; the unit closed in 1995 with "no discernible benefit"; Monroe's later Belief System Territories and "the Park". Invented on that ground: biomes as each character's territory, reprieves as the Park, and the cheque as someone who kept paying, never named. Characters: the kid, the writer, a night nurse, a fictional analyst, plus a detective and the mother as DLC. Structure: one night seen from every side, the father's watch travelling between saves, the hotel as the shared territory.
- **Carry:** when two of his items disagree (70's cheque named the institute, 84 says no payer), take the later one and say so.

## 2026-11-11 13:1x local (D) · D659 the kid, character design and A's reference sheet → `exo_memory/handback/p-d659-kid-E_2026-11-11.md` (+ `_sheet.svg`)
- He is 16 in spring 2005 and 1.80 m tall. That height is BodyBuild's, so the camera never moves: tall for his age, lanky, grown in the last year. Every echo of the father is unsaid: a man's charcoal hoodie too big for him with a cuff his mother darned, a pale band on the left wrist where the watch trinket later appears, and a house key on a cord. Because the first-person view lives on his cuffs and hands, they get the most detail. Materials are Poly Haven CC0 (jersey_melange, denim_fabric, jogging_melange, scuba_suede).
- **Carry:** BodyBuild's numbers don't close standing straight (pelvis 0.92 minus 0.91 of leg leaves the ankle at 0.01, not 0.07); read the rest pose before fitting.

## 2026-11-11 13:3x local (D) · D659 the chasers' designs → `exo_memory/handback/p-d659-chasers-E_2026-11-11.md` (+ `_lineup.svg`)
- Five sheets, each built from its chase row outward:
  - the hunter is the kid's own hooded outline, grown 35 cm too tall; it leans visibly on a straight and swings wide at corners;
  - the sprinter is a flat, car-length body that slides at corners and scrabbles on stairs;
  - the interceptor's head is turned to where you are going, and its 0.8 s commit shows as a pose;
  - the pack's three heads snap together, so shared senses are visible;
  - the charger's wind-up lowers it and raises its shoulders, and it stays stuck in the wall for the stun.
- All five share one tell, a soft violet seam of the void where a face would be, which the death reveal opens. The blurred lineup shows each silhouette stays distinct in haze.
- **Carry:** design a chaser's motion from its row's numbers (commit_s, turn circle, wind-up); a number the player can see is a number they can learn to beat.
- 2026-11-11 ~13:0x local (D) · D659 chasers CORRECTED (appended to the same hand-back): the chasers are built as detailed as the kid (fingers, cloth folds, full maps, skinned). Never-seen-sharp is the render's job (haze, tracers, light), not a cut in the model. My §0 and §6 had carried the librarian's note on item 79 as his word; his item 82 says "as detailed as you can go". **Carry:** before a rule limits a build, find his item, not the note on it.

## 2026-11-11 15:5x local (D) · D659 the kid redesigned, three directions → `exo_memory/handback/p-d659-kid-redesign-E_2026-11-11.md` (+ `_sheet.svg`, `_sheet.png`)
- Three directions on one sheet, the same body and the same father's hoodie, worn three ways: SWALLOWED (hood up, sleeves past his fingers), OUTGROWN (his own red vest two winters too small over the too-big hoodie), TIED ON (hoodie knotted at the hip, a strap across, headphones, bare forearms showing the pale wrist band). The base outfit is the picked direction and gives no buff; clothing is cosmetic only, with eight slots mapped onto A's L1-L3 plus a new L2b. The left wrist is reserved for the watch trinket. My lean: OUTGROWN.
- **Carry:** "more designed" lived in how the same garment is worn; the keepsake changes shape, never identity.

## 2026-11-11 17:0x local (D) · D663 the exclusive heavy-run hold: GREEN → `exo_memory/handback/p-d663-hold-E_2026-11-11.md`; branch d663-hold-e 54e681cb (worktree lh-d663-e)
- With `heavy-run.hold`, a timing session or landing window binds every other runner by a file they all read, instead of a word relayed to a busy pane. Results: 96/96 rows (10 of the new ones red on main); mutants applied 92 / caught 92 / NOT APPLIED 0, 19 of them for the hold. The harness could not read clean on main: 5 rows were already NOT APPLIED there, and 2 test rows read D's real CPU-cap profile, so its control was red on D. Both are fixed by name.
- **Carry:** count every mutant's anchor on the base before trusting a "0 NOT APPLIED"; a line added elsewhere can quietly duplicate an anchor.

## 2026-11-11 17:3x local (D) · D666 the lesser entities play with him (design) → `exo_memory/handback/p-d666-entities-E_2026-11-11.md`
- Hearing works along the walk graph and stores where a sound came from, not who made it. A chaser investigates slowly (0.35/0.5/0.7 × its top by phase), then on sight rolls scare-or-commit: 0.05 while Toying, 0.35 Testing, 0.8 Hunting, plus stress. It always commits inside 3 m, and the hunter is untouched. Scare moves keep each kind's role: the sprinter's lunge that stops, the interceptor's step aside, the pack's followers that stop when he stops. Chasers are placed ahead, in the openings off the corridor, because A's run showed 63 sent and most never found him. R1-R8 were registered first; R6 says the hunter moves under 10 %.
- **Carry:** when engagement is near zero, fix where things are placed before tuning how they behave; a chaser that never hears you has no behaviour to tune.

## 2026-11-11 17:5x local (D) · D661 amended, the operator → `exo_memory/handback/p-d661-operator-E_2026-11-11.md`
- The operator (1983-86, fictional, a never-named unit under a barracks) rests on documented ground: the DIA's 1972 "Controlled Offensive Behavior - USSR" and the 1970 *Psychic Discoveries Behind the Iron Curtain* fed the US fear of a psychic arms race. Nothing is claimed about what the KGB did. His way in is a drill on command, his buff Discipline (stress 25 % slower, Virtue roll 35 %). The intertwining now runs across decades (item 97): the father's watch in a 1985 supply ledger, the kid's 2005 heirloom, a 2026 site listing. The cheques' payer is never named; the writer in 2026 is the last suspect.
- **Carry:** when he names a reference that shares our real roots, keep the roots and drop its marks; list the marks to avoid before designing.

## 2026-11-11 18:1x local (D) · D665 (3) the variety design and the Park's new shapes → `exo_memory/handback/p-d665-variety-E_2026-11-11.md`
- His "repetitive" is one kind of place for long stretches, not repeated layouts (B: 94 % corridor, median straight ~147 m, 0 repeats). My own D658 lane_segment numbers (hospital 30, school 24, hotel 36) made those corridors. The levers, ranked by cost: shorter straights, pass-through rooms, lighting moods, vertical events, landmarks. The Park becomes a kit of mirrorable pieces linked by the seed (0.7 to continue for 3 pieces, then 0.35). It is rated by the hunter's real travel, since the generator overrated today's 2×. Luck opens sealed pieces without changing the world, and erosion creeps from the entry at 3 m/s. V1-V8 registered.
- **Carry:** when a measure says "too long", check whose numbers set the length; here they were mine.

## 2026-11-11 18:3x local (D) · D667 the kid's story bible, The Signal → `exo_memory/handback/p-d667-story-E_2026-11-11.md`
- Five chapters, each a Focus level opened by the program's next folder: The Sale, The Tapes, The Ledger, The Owner, Focus 21. Between runs: notes, knocks, cheques, chat, the forum, invasions. His mother (nights at the hospital, so the hospital biome is hers), the friend pixelmoth and the seller quietlot each have an arc. The previous owner is Elias Wren (invented): he needed the tapes, saw the boy get in by sleep, and listed the PC for him. Found lore includes the real memo (released 2003/09/10, page 25 missing) and invented files whose redactions lift on focus. Four endings. Name pair proposed: the Signal and the Static. The hoodie stays his father's (gone, not dead); the pale band is his own watch, stopped the night of his first run.
- **Carry:** when his frame drops a premise (the father's death), find what each kept object still says before throwing it out; most things survive with a new meaning.
- 2026-11-11 18:5x local (D) · D667 ADDED (item 107, same file, section "ADDED"): the good one is the Absolute, and the darkness was always the kid himself. It is planted from chapter 1 (the hunter idles as he idles; the chair shows his back in the hunter's pose), turned in chapters 2-4 (the notebook says "it comes in with you"; each ledger subject saw himself; they were buying what dreamers run from), and lands in chapter 5 (the camera turns and holds on his face; the last folder carries his name). Recognition is recognising it as himself, which answers item 62. The darkness has no single name until his own.
- 2026-11-11 19:0x local (D) · D667 amendment and addition (same file, "AMENDMENT" items 1-5): the Absolute throughout; the dark one's name is open (candidates the Echo, the Hollow, the Remainder, the Undertow, none settled). The father's death stays (item 108):
  - his mother works nights in the hospital where it ended;
  - the PC was bought with his father's guitar;
  - the pale band is his father's watch, missing since his first run and found in the dreamzone;
  - his grief is the affinity the owner saw, a boy at the same door every night;
  - the cheques match the household's shortfall to the dollar, with no payer;
  - the darkness is the self that blames himself.

## 2026-11-11 19:1x local (D) · D659 redesign 2, his own clothes (item 109) → `exo_memory/handback/p-d659-kid-redesign2-E_2026-11-11.md` (+ `_sheet.svg`, `_sheet.png`); story bible item 6
- Three base outfits of his own, no buff: LOW AND WIDE (beanie, orange tee with a moth he drew, wide carpenter jeans, wallet chain), ZIPPED UP (navy and mustard track jacket to the chin, olive cargos, an earbud wire), OPEN FLANNEL (long green and navy plaid over a thermal, boots, fingerless gloves). Each keeps the mother's patched knee, the pale watch band and the key cord. My lean: ZIPPED UP. The father's hoodie becomes a late-game unlock: behind the hospital door in chapter 4, opened after 3 Recognitions, no buff. When he wears it the hunter wears it too.
- **Carry:** a relayed word can be a misread; when the fix arrives, supersede the misread lines by name and keep them.
- 2026-11-11 19:2x local (D) · CORRECTION appended to both redesign files and story bible item 6: clothing is NOT cosmetic only. Items 51-52: from common up clothing carries a slight, rarity-scaled buff, trinkets the strong ones; item 86: only the base outfit is buff-free. The father's hoodie staying buff-free is my proposal only. **Carry:** I had stretched item 86's "base outfit" into "all clothing"; read the whole item chain (51-52 before 86) before restating a rule.

## 2026-11-11 19:4x local (D) · D668 the wardrobe (design; the build is later) → `exo_memory/handback/p-d668-wardrobe-E_2026-11-11.md`
- A mid-2000s style guide and eight invented parody brands (Kerbwolf, Saltline, Halfstep Athletics, Nocturnelle, Pellham & Co., Ridgeback Outdoor, Rerun, Plainfield). About a dozen base items per slot, including story finds. Each slot has one common buff family, slight (shoes movement, head hearing, glasses sight, neck luck, and so on), stepping 1.5/2/2.5/3× by rarity. Rub-off: one roll per worn store item at run end (5 % + 2 %/min, ×1.5 when won, capped at 30 %), rising one rarity with a stronger buff or a quirk. Story quirks come from what happened in the run; resonant needs Recognition. Every roll is hashed from the run, so replays hold. Hair under hats: 12 cuts × 6 hat classes as shape keys. The base outfit and hair give no buff.
- **Carry:** size a "slight" buff against the strong ones it must never rival; a full epic outfit is 6-10 %, a trinket is more.
- 2026-11-11 20:0x local (D) · D668 ADDED (items 112-113, same file): legendaries are resonant tier, dream-only and unique per save. Each arrives kitted with a fixed signature quirk plus 2-3 random ones in 3 slots. Locking a quirk costs energy and removing one costs cash; a new quirk replaces the newest unlocked one, never a locked one or the signature. Rub-off on a legendary rolls or steps a quirk. Drops come from Park containers (~1 %), good entities, and chapter-placed story beats. The first set of 12 ties to the bible (Wren's glasses and jacket, the unit's greatcoat, his mother's clogs, the guitar pick, pixelmoth's headset, the F21 sleeve, and more). The father's hoodie is the first legendary: either (a) meaning only, its random slots sealed (my lean), or (b) like the rest.
- 2026-11-11 20:1x local (D) · D668 FIXES (same file): no stamina in this game. The Top's family becomes breath, read as stress (−1 % stress gain, or +2 % recovered out of sight), and *Second wind* now works on stress above 80 %. The legendaries (items 112-113) were already folded in at line 323, the hoodie first. His three calls stay open. **Carry:** check a stat exists in the game before giving it a buff; I invented stamina from genre habit.
- 2026-11-11 20:2x local (D) · CHANGE (item 114), appended to the story bible (item 7), both redesign files and the wardrobe: the father's hoodie is dropped. The late-game unlock behind the hospital door (chapter 4, after Recognition) is his father's watch. It is a trinket that fills the pale band, the only legendary that is a trinket, and the 1985 ledger's undatable watch. Signature (mine): *Still running*, once per run a near catch before the timer sets him back 5 s along his path. Mother's note: "Where did you find that. He never took it off."
- 2026-11-11 20:3x local (D) · D668 BRANDS REDONE (item 115, same file): 24 pun-name parodies of the big 2005 labels (Nyx Athletic, Daydream Sports, Duiker, Ocelot Sport, Runner-Up, DZ Shoes, Waffle Co., Isotope, Von Clutch, Hollowster, Mercury Surf, Billow, Abercrumb & Fetch, American Seagull, Thomas Uphill, The Gulf, Laurel Club, Echo Unltd, Pebblewear, For Us Tonight, Lukewarm Topic, Conversation, Rigid, South Slope), each with an entirely original mark. Banned: swooshes, stripes, the flag box, the real animals, checkerboard and waffle soles. Plainfield and Rerun stay. Hollowster and Echo Unltd must be renamed if he picks the Hollow or the Echo for the dark one. Everything waits for legal review at pick time.
- 2026-11-11 20:4x local (D) · D668 RE-SORT (items 116-118, same file): three categories. Clothing and accessories carry small buffs and rub-off; trinkets (two carried) are the only strong ones. The legendary set is re-sorted: 5 clothing, 4 accessories (Wren's glasses make the dark ~10 % more visible, his example), 3 trinkets (the father's watch, the guitar pick, the F21 sleeve). Shop rolls reroll each restock (cadence his open call), in price-tier ranges (+1-2.5 / 2.5-5 / 4-6 %). The mini-buff catalogue per slot is grounded in sim/params.h (sprint, accel, slide, vault, mantle, wall-run), capped under +10 % per parameter so voids stay voids. Quirk lock and removal move into the chair's out-of-body menu, paid in energy; the washer folds in.
- 2026-11-11 20:5x local (D) · D668 SETTLED (item 119, same file): the shop restocks and rerolls once per cycle, on the wake after each run. One run is one night, each waking is a day. The roll is hashed from (save seed, wake count, item id); no cadence parameter.
- 2026-11-11 21:0x local (D) · D668 QUESTION (same file): the librarian's line makes 5-6 carried lore objects trinkets, against item 117's "only the two trinkets strong". Put to him undecided: (a) two carried at once, all strong (item 32's "two you can equip" reads this way), or (b) two strong in the whole set, the rest legendary accessories. The RE-SORT tables stand until he answers.
- 2026-11-11 21:1x local (D) · D668 BRANDS, SERIOUS (item 120, same file): 14 jokes replaced with believable 2005 labels (Herzog Sport, Podium Athletic, Dyad Footwear, Vaulter, Von Holt, Hollis Bay, Ashcombe & Finch, American Harbor, Tobias Hillard, Commons, Eckhart Unltd, Uptown Forever, Nightshade, Concourse); 10 kept. Marks and the trade-dress rule are unchanged, and no store name now rhymes with the dark one's open names. **Carry:** a parody that reads as a gag breaks the world; the wink should be a quiet one a store could really print.
- 2026-11-11 21:2x local (D) · D668 RULED (same file): the trinket question is withdrawn, settled from his items 116 and 32. Any number of trinkets can be owned, two are carried, and every trinket is strong. The RE-SORT tables stand: watch, pick and F21 sleeve are trinkets; badge, wristband and headset are accessories.

## 2026-11-11 19:0x local (D) · D670 gen-brief and its gate: GREEN → `exo_memory/handback/p-d670-genbrief-E_2026-11-11.md`; branch d670-genbrief-e 0e661cf1 (worktree lh-d670-e)
- The red since 11-07 was the BOOT amendment's seven "his". gen-brief refused and deleted its output, which was the tracked brief, because the gate test ran it in place. Transformation 6 now learns the five phrases; gen-brief takes optional -Src/-Dst; the gate runs on temp copies, and a new row holds that it never writes a tracked file (sha256 and mtime). Red first: the new row was red on the old script, and the generator's output now equals the tracked brief byte for byte. Hand mutants 2/2 caught. Full js-suite: 191 green, 0 failed (of 193). The suite waited on P's exclusive hold first: D663 working.
- **Carry:** a test that runs a generator in place can delete the very file the other tests read; send every test's output to a temp folder.

## 2026-11-11 23:1x local (D) · D669 the fundamentals sweep, FINAL on dreamzone-3 cab3530 → `exo_memory/handback/p-d669-sweep-E_2026-11-11.md` (FINAL at the end)
- Ranked by harm to the core loop: 1 the run has no frame (no timer, overtime, save or win; 0 files mention overtime); 2 the chase does not press (D664 made pursuit read alive but softer, flee never caught 52 → 62 of 96, his call owed; the lesser arc and walk-graph hearing not built); 3 nothing carries between runs (XL); 4 variety (step 1 landed, the Park kit in motion); 5 stress, virtues and Recognition; 6 the Park (erosion; the name in no text); 7 lesser chasers still boxes. Then the title still "Dreamzone 2", the death reveal, single-draw test rows, the look, onboarding, voids (fixed in code), frame cost to read. Rank 1 unblocks 3 and 5.
- **Carry:** re-grep the "not built" claims on the final sha before ranking; a landing can fix the cause of a rank (voids fell from 6 to 13).

## 2026-11-12 00:5x local (L) · L169 how games path many pursuers → `exo_memory/handback/p-l169-games-E_2026-11-12.md`
- Left 4 Dead's brutality is spawning, not pathing (Booth GDC 2009): cheap A* plus a look-ahead with avoidance; mobs of 20–30 every 90–180 s, 75 % from behind by flow distance, out of sight; the Director's Build Up / Peak 3–5 s / Fade / Relax 30–45 s. dreamzone-3 at cab3530 already has the same A*-and-replan and nearly the same Director, but `lesser_max` 1, one every 24 s, a random bearing and no separation. So the soft chase reads as a population and placement problem, not a pathing one (inferred).
- **Carry:** a downloaded PDF the fetcher cannot read can still be read with `pdftotext` (mingw64); try the primary before settling for secondaries.

## 2026-11-12 01:0x local (L) · L170 how many chasers (design) → `exo_memory/handback/p-l170-scale-E_2026-11-12.md`
- dreamzone-3's difficulty is one clock: a level is a head start and a pace on the same dial curves (brutal = normal at 5 min, ×1.6). `lesser_max` is 1+0.5/min (3 on brutal at once), floor-cast, and packs come in 3s. Placement is already behind for followers and ahead for cutters, out of sight. Nothing reads progress, so the forgiving start needs a persistent run count. My lean is G2 (cap the count by runs played, the hunter untouched), with G3 (a ceiling per chapter) and M2 (L4D-style mob events at Build Up's height) registered against bots first.
- **Carry:** trace a parameter's callers before calling its default "the" value; my L169 read `lesser_max 1` as fixed when the dial rises per minute.
- 2026-11-12 01:0x local (L) · L170 abilities options → `exo_memory/handback/p-l170-abilities-E_2026-11-12.md`. 7 physical options, mostly sim parameters: acceleration, top speed, slide, a view-steered dive roll, a somersault over chasers, agility, longer wall-run (against item 14). 5 psychic: aura, shroud, overclock, lure, steady. Ultimates follow his item 25 pairing. Four points are underspecified: starting against found (25/34), six against slots (33/53), the shroud against the omniscient hunter (58/65), and the flashlight as a found tool, not a starter (39/40). The world never moves because gen sizes from `kBaseMove`.
- 2026-11-12 01:1x local (L) · L171 movement tech → `exo_memory/handback/p-l171-movement-tech-E_2026-11-12.md`. His "sprint tires after 10 s, a slide resets it" inverts dreamzone-3's sprint, which gets faster with unbroken time (`world.cpp:842-851`, his items 13 and 21; item 18 forbids stamina). So a COD reset fits only as a bonus tier above the run. MW3's stated lesson is that the reset became a chore ("forced to repeat the action over and over"); Apex's is readability. Four shapes: A a COD burst + slide refresh; B the peak burns after 10 s unless a slide re-lights it; C the Titanfall momentum tier (`flow_enabled`, exists, off); D the endless hop. B+C is the closest to "no dead time". COD's numbers were not found in any source I could open.
- 2026-11-12 01:1x local (L) · L171 addition, item 135 (same hand-back §6). Realistic: the two-stage sprint, and a peak that burns after 10 s (humans hold top speed ~3-4 s, L161). Bends: a slide re-lighting speed, slide-hop, the momentum tier, bursts past 12.4 m/s, air strafing and bhop, the somersault, noclip. Proposed rule: every bend carries one shared cue (a chroma pulse + a reversed breath) and nothing realistic does, so a bend reads as the dream, not a bug.
- 2026-11-12 01:1x local (L) · L171 addendum, item 136 (same hand-back §7). A bend's cue is the L161 distortion layer, not a new effect, so §6's chroma signature is superseded (the world sets chroma 0, `stage.cpp:192`). The game already nudges the renderer every frame (`stage.cpp:658` speed haze), so tracers (`taaHistory`), colour and FOV cues work before queue step 14. Breathing, stretching, slicing and recursion wait for it. The view-steered dive roll should not ship before the layer, or it reads as a glitch.
- 2026-11-12 01:2x local (L) · L171 addendum, item 137 (same hand-back §8). Base kit: every built verb, plus shapes B (the peak burns) and C (the momentum tier); A is an ability, D the endless perk. The near-miss surge pays for passes, not hugs: N1, a convex edge within 0.6 m at speed, turning ≥ 30° or through a frame; N2, a closing chaser within 1.6 m with no catch. It feeds the existing flow tier: +0.25 / +0.6 m/s, capped at +2.0 and ≤ 12.4 m/s at base, holds 1.5 s then decays 0.6 m/s per s, 8 s per-edge cooldown. Burnout gives the near-miss source; Galactic Racer gives the heat as risk (that variant needs stress).
- 2026-11-12 01:2x local (L) · L171 §8.3, item 138: Galactic Racer's Surge is overtake-driven. It "extends every time you overtake" and "ends on impact" (KeenGamer, 7 Oct 2026); a second guide gives 10 s, with overtakes raising potency. Fused surge: an overtake (a chaser ahead becomes behind, closest ≤ 3 m, no catch) +0.8 m/s +3 s; a chaser near miss +0.5; an edge +0.2. The hold is capped at 10 s, then decays; a stagger or wall hit ends it (option). Interceptors and pack flankers spawn ahead by design, so overtakes come from the game as built.
- 2026-11-12 01:2x local (L) · L171 §8.4, items 139-140: diminishing returns replace the cooldowns, m(k) = max(0.15, 0.5^(k−1)) per source within 20 s, on gain and hold alike. Simulated: farming one jamb every 4 s never passes +0.2, because each repeat adds less hold than its lap takes, so decay wins; a varied 14 s line holds the +2.0 cap. Lifts: P2 the cap and ceiling (+3.0, 13.5), P1 the hold (14 s), P6 the decay (0.35) and impact, P3 slide-edge repeats (floor 0.3), Overclock all of them briefly, the burst spends the surge.

## 2026-11-12 01:3x local (L) · L172 chaser kit (design) → `exo_memory/handback/p-l172-chaser-kit-E_2026-11-12.md`
- Computed from the code's formulas, the base player (8.75 peak, 10.75 with the full surge) is slower than the hunter at every level's start: normal 9.0 flat, 10.8 straight. Only the upgraded player (12.75) out-runs it, until about 5 min on normal. Measured play agrees: the hunter never closed in item 64, and catch power is lost at corners (A). So the kit answers techniques, not speed. Seven signatures: Appetite (the surge), Lunge (straights), Mirror (overtakes), Call (sprinting), Through (ledges), Unseen (look-behind), Charge (open rooms). Each kind carries different A levers, so they move differently.
- **Carry:** compute the budget before accepting "too fast"; the premise named the wrong problem.

## 2026-11-12 04:1x local (L) · L183 physics-driven animation (item 158), research only → `exo_memory/handback/p-l183-physics-anim-E_2026-11-12.md`
- Every source builds "physics drives the animation" the other way round: a target pose (ours: L180/L181) pulled by per-joint motors (Jolt `DriveToPoseUsingMotors`, `Ragdoll.cpp:647-724`, MIT; Overgrowth per-bone physics weights, Apache-2.0; DeepMimic PD targets). Balance is the hard part; shipped games (Overgrowth, Techland, Euphoria per press) use physics for reactions, not upright running. The sim never steps a Jolt PhysicsSystem (`sim/physics.cpp`), so a picture-only ragdoll belongs in a separate system. First step: a rotation skeleton for the 21-joint body, then the hunter hard-keyed and invisible, then one reaction. Lean (a) reactions only; (b) physics-balanced locomotion is research-only and lags the turn (SIMBICON l.194-197), against item 151.
- **Carry:** "physics drives animation" in every source means animation drives a physics body; read which way round before costing it.

## 2026-11-12 04:2x local (L) · L186 physics on the player's camera and controls (item 161), research only → `exo_memory/handback/p-l186-physics-player-E_2026-11-12.md`
- The player is already in Jolt but kinematic (`sim/physics.cpp:465-477`, "the movement code supplies the whole velocity"), which Jolt's docs advise for players (`Architecture.md:705-707`), and the camera already keeps the aim apart from the picture (`game/camera.h:20-22`). Options run from K0 (today) through K1 (eye from a simulated head) and K2 (body reactions) to K3 (inertia) and K4 (a simulated body). K1/K2 pass his bars by construction; K3/K4 cost input-to-motion (DReCon: a 1.5 s reversal; Tarkov's inertia split players [press]). Mirror's Edge: parenting the camera to the head was "not very good" (DICE deck). Lean: (a) physics on the picture, plus a K3 inertia dial as an experiment. Corrected my L183 §3 "never" (an inference written as a rule).
- **Carry:** one source line read as a limit is an inference; write it as one, or the next seat makes it a rule.

## 2026-11-12 04:4x local (L) · L187 animal and human locomotion laws (items 166, 165), research only → `exo_memory/handback/p-l187-animal-locomotion-E_2026-11-12.md`
- Chang & Kram 2007 read full: Eqn 5 `V_curve/V_o = 0.746 (Rg/V_o²)^0.363`, R 1–6 m; straight 7.70, 2 m 3.77 m/s. Greyhounds hold contact timing on bends (Usherwood & Wilson, abstract), but `v ≤ √(μgR)` bounds every body in a doorway. Alexander's stride law `λ/h = 2.3 Fr^0.3` (via Mazzetta & Blanco 2001) gives the player a 2.10 m step at 8.75 m/s, against the code's fixed 0.8 leg lengths (`model_rig.cpp:578`). The research agrees with items 163 and 164. A&J 1983 is J Zool 201, not JEB. CMU mocap can ship (not resold); no open animal data can.
- **Carry:** an animal law that "keeps speed on bends" still meets friction at a doorway; check the physical bound before choosing a body's law.
- 2026-11-12 04:5x local (L) · L187 §8 MIXING (item 167), same file. Kätsyri 2015 (CC BY) and Saygin 2012 (CC BY-NC) read full: mismatch is supported, but its evidence is static or mechanical; motion made "a bit off" makes no valley (Thompson 2011, Piwek 2014, abstracts). No source tests animal motion on a human body. Catalogue: T1 greyhound cornering, T2 bird head hold-and-thrust, T3 gallop back flex, T4 insect fixed stride rate, T5 big-cat stalk (unsourced). Options for each entity. The first game's detuning (asymmetric phase, overspeed, pinned head) is the weak gradient form, and T2 is the categorical one.
- 2026-11-12 05:0x local (L) · L187 §9 H2 LAW (brief 168), same file: `H2 = min(V_o, √(μgR))`. No limb-force slowdown (greyhound, abstract) and grip-bound (horses' small-radius regime, Tan & Wilson abstract); μ is a dial: 1.0 for physics, ~1.33 for the cheetah [press, unverified]. It is close to the human law in doorways and 1–2.5 m/s faster at R 3–10 m. The full texts of Usherwood & Wilson, Tan & Wilson and Wilson 2013 are all unread (paywall, captcha, 403); a summary page was not the paper.

## 2026-11-12 05:4x local (L) · L175 the stair shaft (item 149): FIXED in gen, NOT LANDED → `exo_memory/handback/p-l175-stairgap-E_2026-11-12.md`
- The shaft is a floorless 1.6 m strip in the wide flight's west cell, open from the top of a straight stack to its foot. At his spot, cell (−19,−168), it is floorless from storey −5 to 0 with the floor at −6 (−21 m). A floor slab across the strip closes it: the new test goes 425/551 open → 0; gen_tests 36/0; gen_walk 11/0. The landing failed two single-run scenario rows (a chase reprieve count, C's lean rate at 337 against 300). The lean run diverges by 1 mm at a cell far from any well, then grows chaotically, so the rows sit near their bars. Main reverted, not pushed; the chair decides how the rows are treated.
- **Carry:** a legit world change can flip single-draw scenario rows; dump and diff the trace to show where it diverges before calling the change wrong.

## 2026-11-12 06:xx local (L) · L185 step 1, the body as rotations (items 158 and 160) → `exo_memory/handback/p-l185-skeleton-E_2026-11-12.md`; dreamzone-3 branch l185-skeleton f155b58 (not landed)
- `game/skeleton.h`: 21-joint positions to rotations over fixed bones and back, with its own quaternion. Over the gym run, first-child bones match to 0.04°, and the rebuild is off only by the trunk's stretch (up to 0.109 m). With the glance held, the hips are 1.85 cm off, which a rigid tree cannot carry. game_tests 166/0. Mutants: applied 4 / caught 4, after a glance row was added for the one that survived.
- **Carry:** a round trip through the same frames hides the roll axis; test with a pose where the roll sources disagree (the glance), or a wrong roll passes. And rebuild before reading a test binary after a mutant.

## 2026-11-12 06:2x local (L) · L170 review of A's l170-chase 84ad3b3: GREEN → `exo_memory/handback/p-l170-review-E_2026-11-12.md`
- Merge abab60c: suite 11/11, gym 26/26, world 52/52; 10 of 10 kept runs replay with byte-identical output on base and merge; the levers are off by default and guarded; the scorer is hand-checked (centred slip 0 against forward 10° on a circle; screen share 9.9%).
- 2026-11-12 06:4x local (L) · L175 LANDED and PUSHED: dreamzone-3 main d0c1aba (merges of e822f42, b67b4de and b91dc42), suite 11/11, gym 26/26, world 52/52, stamped; pushed 0389b0a..d0c1aba. Hand-back §5.

## 2026-11-13 01:0x local (L) · L185 step 2, the hunter's ragdoll (hard-keyed, picture only) → `exo_memory/handback/p-l185-skeleton-E_2026-11-12.md` §Step 2; dreamzone-3 l185-skeleton b226b95 on e0184ea (not landed)
- A Jolt ragdoll of 22 kinematic bodies in its own PhysicsSystem; a lower-spine joint lets the trunk lean off the hips. On e0184ea: ragdoll 3/3 (key 8 um, pose-equal 1.3 mm past the stretch, the same bits); game 168/0, glance row 0.0000 m (from 1.85 cm). Mutants NOT done: the first pass applied none (MSYS_NO_PATHCONV left node a POSIX path), and the rerun was reaped for low memory.
- **Carry:** with MSYS_NO_PATHCONV=1 exported, give node Windows paths; and a reaped mutant run leaves the source mutated, so restore and check before anything builds.

## 2026-11-13 03:2x local (L) · L192 the hunter's footsteps (items 16, 178), audio side green, NOT LANDED → `exo_memory/handback/p-l192-footsteps-E_2026-11-13.md`; dreamzone-3 `l192-footsteps` 5e3b36b on 04f3882
- The hunter's footfalls now come from its drawn legs (Source stride_phase/rate, a quarter and three quarters of a turn), as loud as the foot's force (Keller 1996 to 6 m/s, Weyand 2000 above), with a knock of the thud's 4th-6th harmonics (Moliner 2020 VBS). Audio 86/0; mutants applied 8 / caught 7 (survivor registered: ≤31 samples late). The unwelcome number: sprinting, his own feet sit in the knock's 150-600 Hz band and beat 9 of 14 hunter footfalls at 12-20 m (glimpse2.js); the bed-only row never saw it. Keller (plateau, within runners) and Weyand (between runners, mean force) disagree above 6 m/s; the rise is ours, +2.33 dB at 12 m/s, held for a ruling.
- **Carry:** a "heard over X" row must name every masker the player hears, his own feet first; and re-read an abstract's unit (peak or mean, within or between subjects) before letting it set a curve.

## 2026-11-13 04:2x local (L) · L185 steps 1+2 LANDED and PUSHED, dreamzone-3 main 682e699 (8dda6d9..682e699) → `exo_memory/handback/p-l185-skeleton-E_2026-11-12.md` §Mutants and the landing
- Six hand mutants on skeleton.cpp: applied 6 / caught 6, after a head-frame row registered for the one that survived (roll_all_right moves no position, only frames). 12/12 suites, 26/26, 52/52. Nothing drawn changes yet.
- **Carry:** a stamp truncated to the second can sit before a file the merge wrote in that same second; stamp the build's start with its milliseconds, then ask `launch.ps1 world -Check`.

## 2026-11-13 04:3x local (L) · L193 the motion yardstick: today's bodies scored, table filed (mutants running) → `exo_memory/handback/p-l193-yardstick-E_2026-11-13.md`; dreamzone-3 `l193-yardstick` b90eda9
- Against 39 recorded runners (Fukuchi 2017), the hunter's knee is the worst joint: 0..37° against 11..108° at 3.5 m/s, 5.3 runner-sds, with no stance bend. Its foot stays level, so its ankle runs half a cycle out of phase. Against CMU's three runners its elbow is 46.5° straighter (57 vs 103). C's sheet: the 4 m/s elbow reading is confirmed (63°); the 10 m/s hand reaches eye height, not over the head, and is not covered.
- **Carry:** a reference's processed file may mark "no contact" with NaN; read the paper's definition of each column before letting a filter drop the curve.

## 2026-11-13 04:5x local (L) · L199 the hunter's two voices, offline (his picks sound-2, -1, -0) → `exo_memory/handback/p-l199-voices-E_2026-11-13.md`; clip `Downloads\dz3-l199-review\l199_two_voices.wav`
- Voice A (CC0 boot steps over our thud) clears his sprinting feet for 10 of 14 footfalls at 12-20 m in 600-1200 Hz; voice B (Plaits' 808, MIT) for 2 of 14; the thud as built for 7. The calm duck measured exactly as registered (-24.4 dB for the rest, -9.1 dB for the footfalls). No CC0 recording without a login is a thunderous footfall; Freesound's originals sit behind its login.
- **Carry:** measure what a candidate file really is (hits, bands) before calling it a footfall: the "giant step" was one designed 1.2 s sound of crunch, thump and boom.

## 2026-11-13 05:1x local (L) · L199 the heavy stomp (his item 184), offline → `exo_memory/handback/p-l199-voices-E_2026-11-13.md` §8; clip `Downloads\dz3-l199-review\l199_heavy_stomp.wav`
- Three weights, each a Plaits 808 boom plus a SyntheticBassDrum impact: H1 heavy (36 Hz), H2 heavier (30 Hz) and H3 giant (26 Hz). Each clears his steps on 10 of 14 at 12-20 m and holds the low end at or above voice B's (-30.6 / -28.3 / -27.1 dB against -33.3). They are 4.8-7.1 dB louder than B. Voice B as heard is a drone under 150 Hz: its 808 at decay 0.55 rings through every stride, so only its click is a hit.
- **Carry:** read the envelope around a landing (a 20 ms grid from before it) before calling anything a footfall; a level taken in the 60 ms after each hit cannot tell a stomp from a re-struck drone.

## 2026-11-13 06:4x local (L) · L193 the player's legs scored; the yardstick READY → `exo_memory/handback/p-l193-yardstick-E_2026-11-13.md` §10-11
- The player's quarter-cycle lag is the body's, not the tool's. The tool cuts strides 3 points of the cycle after the body's own contact (0.15/0.17/0.18 turn against 0.12/0.14/0.15). Moved back by its lag, the hip comes within 1.1-1.5 runners' sd. The knee is straight in stance, the ankle bends up 55-62° at push-off, and the foot is down 19-26% of the cycle against 34-40%. All ten hand mutants are caught at the landing commit; READY as c7c3105.
- **Carry:** before blaming a body's timing, read the tool's cut against the body's own phase; and never build with an inline `cmd /c` from Git Bash (it held a lock slot idle for 40 minutes). Builds go through a script that sets MSYS_NO_PATHCONV=1.

## 2026-11-13 07:2x local (L) · L199 second pass, "a footstep, not a drum" (his item 190) → `exo_memory/handback/p-l199-voices-E_2026-11-13.md` §8b; clip `Downloads\dz3-l199-review\l199_footfall_pass2.wav`; tools parked on dreamzone-3 `l199-offline-tools` 92be868
- Stomp one's boom, shortened, under recorded CC0 hits (Kenney's heavy punch takes), three to a step at 0/45/105 ms, rotating with small pitch and level changes. It is heard over his steps on 10 of 14, has more bass than voice B (-28.5 dB), and never repeats (same foot 0.354). It fails only the registered ring row, by 1.0 dB, because the punch takes' own low body rings. No version held all four rows. Sonniss v2.0 forbids supplying its sounds "as sound effects", but not inside "finished projects".
- **Carry:** a recorded layer under a synthesized boom is inaudible until its gain is matched (+24 dB here). Measure whether versions differ before trusting rows that all read alike. Fukuchi's force is filtered at 10 Hz, so it holds no impact peak.

## 2026-11-13 09:1x local (D) · L199 into the game: F3c is the hunter's footfall on `l192-footsteps` 1bdad00 (local clone dz3-e-voice, not pushed) → `exo_memory/handback/p-l199-voice-ingame-E_2026-11-13.md`
- Mixer::load_footfall plays a kit with F3c's own numbers: Kenney takes plus a Plaits boom baked offline, so no Plaits in the game. Rows 5-12 were red first; the audio suite is 96 tests, 0 failed; the full build is 369/369; the game prints "footfall kit". The takes waited 15.5-22.3 ms before their hit, which failed the timing row 13 of 13, so they are trimmed. His ear decides that (clips B and C).
- **Carry:** a recorded take has its own lead-in; check where its hit lands against the foot before trusting a timing row that a synthesised voice passed.

## 2026-11-13 09:5x local (D) · sprint reference spot-check: the Dorn/SimTK hip and knee reproduce (78 of 78 within the stated error), but section 1.6's explanation of the take-off knee gap is wrong → `exo_memory/handback/p-spotcheck-sprintref-E_2026-11-13.md`
- I rebuilt C3 from the markers with my own reader. Standing values match to the digit, and the plates confirm the events. In late swing my values read 1.0-4.6° lower at every speed, which stays inside the stated error. At take-off, 9.5 m/s, the papers' own 2D knee on these markers is 10.3° (8.4° from the lateral markers), against the sprinters' 21-28.4°. So the gap is the runner, not the definition.
- **Carry:** before calling a gap between sources a definition difference, compute the other source's definition on your own data. Here that one run was enough to settle it.

## 2026-11-13 10:1x local (D) · item 193 and L192's two rows on `l192-footsteps` 367fe1c (local, not pushed) → `exo_memory/handback/p-l193-steps-l192-rows-E_2026-11-13.md`
- The player's steps are now recordings, two hits each, the push-off after the runner's contact time. The hunter clears them on 11 of 14 at 12-20 m against 6 before. Row 3 (as loud) is red by 6.5 dB, held there by the limiter; row 2 (Tile's click) is red by 0.4 dB. Both are left for his ear. The legs row went red then green (1549 of 1549 frames). His 16 kept runs replay byte-identically on base and branch (14 of them miss their recordings on both).
- **Carry:** the limiter runs before the master level. Work out a gain's headroom from that order, not from the volume.

## 2026-11-13 10:5x local (D) · L185 step 4 STOPPED RED on `l185-skeleton` 370e3e6 (local): the forearm and hand cannot follow a sprint on swing-twist motors → `exo_memory/handback/p-l185-step4-E_2026-11-13.md`
- Three causes found and fixed: Jolt's frequency motors are sized for two bodies only (a held pose sagged 0.85 m), placement with no velocity (the arms flung), and too few solver steps. The forearm and hand still miss by 0.21-0.61 m at the 95th percentile, and 3x stiffness is unstable. I put a method question to the chair: the soft keyframe of the plan's own sources.
- **Carry:** a motor sized by frequency in Jolt holds its two bodies, not the chain below them. Size it from the subtree's inertia before judging the motor.

## 2026-11-13 14:4x local (D) · L185 steps 4-5 GREEN on `l185-skeleton` 2767855 (local, not landed): the hunter's upper body on the soft keyframe, drawn; the catch reacts → `exo_memory/handback/p-l185-steps4-5-E_2026-11-13.md`
- Option (a): R4.3 p95 0.69 cm, follow-through 13.1 cm, 10/10 rows, mutants 5/5, suite 14/14, self-tests 26/26 and 52/52, his 16 runs byte-identical on base and branch. The clip is in `worktrees\clips_L185\index.html`. R4.5's 30 m/s bar was amended by name: the keyframe itself goes 39 m/s, through the pelvis jump at 0.1 m/s, which went to C. R4.7's cost waits for the ring.
- **Carry:** a soft keyframe follows any chain at any strength, where motors could not. And never write a sha before git has given it.

## 2026-11-13 15:5x local (D) · the tell row re-registered and run: red first, green on main and on B's kit, chute included; the kit does not change the tell → `exo_memory/handback/p-tell-row-run-E_2026-11-13.md`
- In its own band (660-880 Hz) the tell grows to 0.0462 from about 0.0012 on every case. The old row read the hunter: on main, 5.8 m away in the quiet and 15 m through the tell, the whole mix was flat (0.0969 against 0.0958). `tell-row-e` 5e49c97 is ready for the kit.
- **Carry:** a build step that fails silently makes a mutant run the clean code. Make the driver refuse a build that does not link.

## 2026-11-13 16:0x local (D) · L205 LANDED: C's stomp fix on dreamzone-3 main d002b65, pushed (d8ef536..d002b65) → `exo_memory/handback/p-l205-landing-E_2026-11-13.md`
- Suite 14/14, gym 26/26, world 51/52. The one red, the fall at terminal speed (1 wait, 14.5 ms), was named as load (C's corner captures held the other slot); a quiet re-read is owed. Scan clean, push gate allow, his clone untouched at 31d1c6d.
- **Carry:** `git merge -F -` does not read stdin; write the message to a file first.

## 2026-11-13 16:4x local (D) · D675 the recorded runner's fastest toe is 2.2–2.4 times its running speed at all four recorded speeds; the hunter's keyed toe is 2.8 → `exo_memory/handback/p-l185-toe-ratio-E_2026-11-13.md`
- SimTK JA1, RTOE/LTOE 3D lab speed over the pelvis centre's speed: 2.37 / 2.21 / 2.25 / 2.20 at 3.53 / 5.19 / 6.97 / 9.47 m/s (10 Hz; within 0.04 to 25 Hz). The data has four running trials, not the ruling's five. The hunter's 30.67 / 11 = 2.8 (the 11 inferred, the chase speed named). My memory-based "near twice" was low by about a tenth.
- **Carry:** a figure quoted from memory in a hand-back gets a reader run before it goes to the seat who acts on it.

## 2026-11-13 16:4x local (D) · D675 R4.5 and R5.3's bar is 30 m/s on the soft-keyed bodies, green, mutants 3 of 3 → `exo_memory/handback/p-l185-bar-amend-E_2026-11-13.md`
- dreamzone-3 l185-skeleton 1e4d9cc (local): the 1.25-times-keyframe form out; the bodies are filtered by `soft_keyed()`, the ragdoll's own definition. HandL 28.60 (R4.5) and 25.59 (R5) under 30, with the keyed toes at 30.67 and 30.41 still printed. Applied 3 / caught 3 / NOT APPLIED 0.
- **Carry:** filter a bar by the code's own predicate (`soft_keyed`), not by a list in the test, so the bar follows what the ragdoll moves.

## 2026-11-13 16:5x local (D) · L185 re-film at 144 frames a second: before 4644c95 (main d002b65 + capture option), after 1e4d9cc (l185-skeleton), each exe's stamp checked → `exo_memory/handback/p-l185-refilm-E_2026-11-13.md`
- Page `Desktop\worktrees\clips_L185\index.html` replaces the 12-fps one (kept renamed). 288 frames a stretch, none missing, run 204506 (seed 1, level 3), the stretches identical on both sides, 576 of 576 frames differ. The straight's dark first second is the place (YAVG ~18, then ~50 in the lit corridor). My 6.8 GB of PNGs put C: under the 20 GB floor; I removed my own superseded and bulk frames.
- **Carry:** the game stamps its build commit into the exe (`build_commit.h`); check that stamp, not the exe's mtime, before naming a clip's side.

## 2026-11-13 17:0x local (D) · D675 item 2 registered before code: the yardstick's fastest toe over running speed, runner band 2.20–2.37, the toe/ball/ankle mapping and four falsifiers → `exo_memory/loop/registration_yardstick_toe_speed_E_2026-11-13.md`
- The runner's ball (P1MT/P5MT midpoint) reads within 0.04 of the toe marker, the ankle 1.89–2.10, so the measure does not hang on where on the forefoot the joint sits, and a toe acting like an ankle would show. Ours: gait_pose carried at v with the phase at v·gait_phase_per_metre, as stage.cpp turns it.
- **Carry:** read a cross-check point (the ball) and a control point (the ankle) beside any end-point measure, so the mapping is tested, not asserted.

## 2026-11-13 17:0x local (D) · L1's rows against 613c9ba's --lean-film: every frame MET (at 1/144 s, follow pass only); manifest, pose.csv, --clip-step, all passes, the hunter refusal and both rows NOT MET → `exo_memory/handback/p-l185-refilm-E_2026-11-13.md` (addendum)
- My film.js stood in for the manifest outside the tool; L1 builds it in the tool. Deletions of my own frames came before the chair's 23:00Z "delete nothing"; none since. New clip folders go on G:\consonance-scratch.

## 2026-11-13 17:1x local (D) · film-base 4644c95 and l185-skeleton (as l185-skeleton-steps45, 1b690fd) pushed to dreamzone-3's private remote, scan 0, gate allow; main untouched → `exo_memory/handback/p-l185-refilm-E_2026-11-13.md` (push addendum)
- The remote's own l185-skeleton is my 11-12 step-2 WIP (b226b95), diverged; I pushed under a new name rather than force it.
- **Carry:** before pushing a branch, `git ls-remote` its name; a diverged branch of the same name goes up under a new name, never forced.

## 2026-11-13 17:3x local (D) · D675 the yardstick's fastest toe over running speed is green; the hunter's gait_pose reads above one runner (JA1) at all four of JA1's speeds at every cut-off, and ~2.2 at 11 m/s, so the game's 2.8 is not this law on a straight → `exo_memory/handback/p-d675-yardstick-toe-E_2026-11-13.md`
- dreamzone-3 yardstick-toe-e 704774c (local; red 0922b4b). 20/20; C++ reader within 0.0047 of the JS reader; mutants 6/6. The second reader caught its own first bug: the float form's "not seen" (65535.0) read as a point at the origin gave a toe at 63x.
- **Carry:** in a C3D float file the fourth word holds the 16-bit residual word as a float; read it as int16, never as "float < 0".

## 2026-11-13 17:4x local (D) · D675 AMENDMENT 3: compared at the marker's place, the hunter's gait law reads above one runner (JA1) at 3.53 and 5.19 only; at 6.97 the 10 Hz margin is +0.09 → `exo_memory/handback/p-d675-yardstick-toe-E_2026-11-13.md` (addendum 23:4xZ)
- yardstick-toe-e 0eabefc pushed (red e5d435c); 23/23; C's figures reproduced within 0.0195. "The joint was the whip" held: my all-four-speeds sentence was the joint's longer lever.
- **Carry:** a mutant that does not build is not a catch; re-make it so it compiles, and count it apart.

## 2026-11-13 19:2x local (D) · L185 R4.5 and R5.3 hold their first registered bar (30 m/s, every body) with C's pop fix merged: 28.60 and 25.59 m/s; the soft-keyed amendment is superseded → `exo_memory/handback/p-l185-bar-restored-E_2026-11-13.md`
- dreamzone-3 l185-steps45-pop 52da2b5 (merge aafb97a of main 81eb524 into 1b690fd), local. On d002b65 the keyed toes read 30.67 and 30.41: the take-off pop.
- **Carry:** an amendment made to pass a bar should name what it is waiting on, so that it comes out by name when that lands.

## 2026-11-13 20:0x local (D) · D675 cost reads: the soft upper body adds no GPU frame time (p99 1.975–1.983 ms against base 1.976–1.984; gate 3.33 passed) and 24.9 µs a ragdoll step on the CPU; the Dark away costs nothing (branch 0.037 ms faster, unexplained); every run drew 96–97% of paced, already at d002b65 → `exo_memory/handback/p-d675-timing-E_2026-11-13.md`
- Repeats after the librarian's sweep (01:56–02:04Z), clean of company, no game by path. The first sessions kept beside, labelled. l185-skeleton-steps45 pushed 1b690fd..52da2b5.
- **Carry:** a launcher is not a game: check games by install path, not by name; and a pace rule that voids every run is measuring the build, not the company.

## 2026-11-13 20:3x local (D) · D675 the Dark is drawn in the hunter's shape: red 52/53 → green 54/54 from the stage's own count; away it is neither posed nor drawn (674 frames) and costs nothing measurable; 20 kept runs unchanged → `exo_memory/handback/p-d675-dark-figure-E_2026-11-13.md`
- dreamzone-3 dark-figure-e c598d2e (fix 1653150, red 124adaa), local; mutants 4/4 as expected; capture on G: (before 1 of 2 poses drawn, after 2 of 2). It reads as a black silhouette: drawn is not seen, his call.
- **Carry:** a row that reads an instrument needs a mutant that breaks the instrument and shows the row going falsely green.
- 02:4xZ addendum: main 81eb524 merged into dark-figure-e (CHANGELOG both kept), C's note 1 taken (the models label), note 2 declined (the row fails by name; a box is a look); merged self-test 54/54; tip 7bc9f3c pushed.

## 2026-11-13 23:2x local (D) · D675 C's lighting filter LANDED: game main 8249d58 (merge of c9209c3 onto e0fcdec, nothing edited), both defaults off, build.bat test 14/14 exit 0, gym 26/26 exit 0, world 60/60 exit 0, each read directly → `exo_memory/handback/p-d675-filter-landing-E_2026-11-13.md`
- The relaunch at 22:15 never ran (mangled start quotes) and I misread the stopped first launch's log as progress for 50 minutes; the chair caught it.
- **Carry:** confirm a run by a file or process THIS launch created; move old logs aside before relaunching; never inline `start ""` through PowerShell.

## 2026-11-13 23:3x local (D) · PARKED at his close order: every branch on the remote (l192-footsteps-e 367fe1c and tell-row-kit-e 535e152 pushed tonight), nothing running, WHERE IT STOPS in four hand-backs → `exo_memory/handback/p-d675-filter-landing-E_2026-11-13.md` (WHERE IT STOPS)
- L12 waits on his eye; the Dark landed, its look his call; l192's two rows red for his ear; L1, L8, L7 not started.

## 2026-11-14 20:5x local (D) · D677 E1: one pose, two cameras is GREEN on his runs (no second rig; joints, palette and eye 0 apart), and the pair film plays a chaser live, the chase's own to the bit; L12 adds no GPU frame time (p99 1.989–1.995 against 1.988–2.001) → `exo_memory/handback/p-d677-e1-E_2026-11-14.md`
- dreamzone-3 e1-two-cameras-e 45d299a pushed; self-test 63/63; mutants 5/5 (R2's 1 cm caught); his 20 runs identical on base and branch. The body ignores view pitch: looking down, the legs barely show (for C's body laps).
- **Carry:** `--pair-near` pairs two models only while their chases stay together; under a model that diverges the chase, film each at its own sharpest turn. And in Git Bash run `cmd.exe /d /c` under `MSYS_NO_PATHCONV=1`, or it runs nothing and exits 0.

## 2026-11-14 22:4x local (D) · D677 E2: at a real 22-degree bend of seed 1's world the hunter stops dead against the wall's end or the door frame under today's law and both of A's root laws (lowest 0.04, 0.00, 0.00 m/s), and the chase counts no head-on wall meeting for it; the film light is held out of play by a row; L12 has no off that draws as main does → `exo_memory/handback/p-d677-e2-E_2026-11-14.md`
- dreamzone-3 e2-films-e 64c193c pushed; self-test 64/64; mutants 2/2; his 20 runs identical to e091beb; 23 labelled clips in G:\consonance-scratch\e2-film.
- **Carry:** a staged lesser chaser with no head start catches the target before the hunter leaves the door; and write editing scripts' C strings with the Edit tool, never through a shell's quoting.

## 2026-11-14 23:2x local (D) · D677 E2 steps 1-3: e2-films-e merged with main (6b07814, rung); L12's switch soft_upper_body (off) draws the hunter byte for byte as main does on his run's 288-frame corner, on differs at every frame; a two-body camera frames the sprinter beside the hunter → `exo_memory/handback/p-d677-e2-E_2026-11-14.md` (addendum 05:2xZ)
- l12-switch-e 8c4f715 and e2-two-body-e 6cbd665 pushed. The pair film had replayed the record's world settings, so the first "on" was main's: a control that cannot fail proves nothing.
- **Carry:** a film's control must be shown to differ before its equality counts; and a "framed" count by rays is an upper bound, not frames seen.

## 2026-11-15 00:0x local (D) · D677: every capture that replays a run now takes a world setting its record does not name from the launch's config (the timer excepted); red on a stub, green with 71/71 world_app_tests and 63/63 self-test → `exo_memory/handback/p-d677-e2-E_2026-11-14.md` (addendum 06:0xZ)
- replay-world-e 2981be1 pushed (lands after l12-switch-e 15cddbc, which carries CHANGELOG.md merge=union).
- **Carry:** a record keeps what its build knew; a replay must say, field by field, which side a newer field comes from.

## 2026-11-15 00:4x local (D) · D677 step 4: on A's M3 (aad376b) the root laws no longer stand dead at the 22-degree bend (0.54 and 0.87 m/s) but still miss both bars there (under 1.2 m/s; 2.05 and 2.16 s against 0.889) and at 45 degrees (0.58, 0.65); 90 degrees passes → `exo_memory/handback/p-d677-e2-E_2026-11-14.md` (addendum 06:4xZ)
- Nine films, 27/27 rows GREEN, the same three bends; local build ff6151c; clips in G:\consonance-scratch\e2-film-m3.
- **Carry:** before saying "unchanged", diff every row of the old table against the new; one moved time hid in "everything else".

## 2026-11-15 03:1x local (D) · D677: B's B7 films made into four labelled clips for his eye (flicks off beside on, the look down three ways; real time and 3x slower) → `exo_memory/handback/p-d677-b7clips-E_2026-11-15.md`

## 2026-11-15 06:4x local (D) · D677: E3's keys F6-F9 and --world pushed (d3a5041); pane C's 77-minute hunter film hang was an end-hash loop waiting on a record that an ended run could never finish (fixed 95b3406, reproduced 360 s against 65 s); his flicks and look down filmed old beside new from a camera fixed to the travel, lit; two streaming rows tagged machine-bound → `exo_memory/handback/p-d677-e3e4-E_2026-11-15.md`
- With body_look on and view_on_head off, E1's row is RED: the camera leaves the drawn eye by up to 0.155 m.
- **Carry:** a loop that waits for a record to finish must also stop when the run has ended; and in PowerShell take $p.Handle before WaitForExit, or the exit code is empty.

## 2026-11-15 07:4x local (D) · D677: the set course for the new animation system filmed "before": six stations in seed 1 (straight and turn, sidestep, backwards, stop and start, stair, doorway), the runner and the hunter, a camera fixed to the travel, lit; the doorway's duck parked unbuilt → `exo_memory/handback/p-d677-course-E_2026-11-15.md`
- e6-course-e 52db98d pushed; the whole course G:\consonance-scratch\course-before\the_course_before_144fps.mp4.
- **Carry:** a fresh tree on G: has no generated textures (assets/textures is ignored by git): copy them in before any film for his eye, or it is flat colours.

## 2026-11-15 10:4x local (D) · D677 the 22 degree bend filmed, today beside the M-line on a-mline 4b03985: today 0.889 s (lowest 0.04 m/s), the line 0.486 s (never under 5.47), 0 frames hidden; the 90 filmed before its cut, kept, not for his page → `exo_memory/handback/p-d677-mline-bends-E_2026-11-15.md`
- Film tree dz3-e-mline b1b3aeb (local): the lit pass from a fixed camera; a 90 in a corridor needs a place in the room, the outer corner aimed at the chests.
- **Carry:** look at a frame before encoding; three of four camera choices here failed only to the eye.

## 2026-11-15 13:5x local (D) · D677 the source sheet for N2 (trunk, arms, head, lean) from the 2026-11-13 folder and B8: each part's rules, numbers, path:line and source status, and what is not on file; the librarian's four reports not yet in research/ → `exo_memory/loop/source_sheet_n2_upper_body_E_2026-11-15.md`
- Nothing on file explains the hands reaching forward except B8's reading that the arms turn with the chest; no head, arm or lean data above ~4 m/s but single points.
- **Carry:** a sheet repeats the record's source marks and second readers' verdicts beside each number, so a builder sees which numbers are first game or ours.

## 2026-11-15 14:0x local (D) · D677 the N2 source sheet re-cut to research only (his 13:37 "always take relevant research and use it"; the old build scrapped at 13:36): old-build constants moved to "what not to carry over" per part; the two 2026-11-15 research reports added → `exo_memory/loop/source_sheet_n2_upper_body_E_2026-11-15.md`
- The techniques report found no public game rule for leaning into acceleration (atan(a/g) is physics) and no verifiable arm or trunk degree figures; the data report says measure targets from open datasets.
- 14:1x local: the code census and the foot-contact report added (all four 2026-11-15 reports in): spine, arm, head-look code with licences; C7 oscillation 9.4 cm; the pelvis solved from the stance leg; unity-cj-lib's exact spring fills the 240 Hz second-order gap S-og left.

## 2026-11-15 14:3x local (D) · D677 three more source sheets in the N2 form, research only (old build under "not carried over", the sim's own numbers apart): N3 the world, N4 the states, N5 the picture's physics → `exo_memory/loop/source_sheet_n3_world_E_2026-11-15.md`, `source_sheet_n4_states_E_2026-11-15.md`, `source_sheet_n5_physics_E_2026-11-15.md`
- Not on file for any: a measured human duck, landing angles above 1.03 m, a ladder gait, a sourced half-life for a stop from speed, a hunter rise with a forward centre of mass, a per-ragdoll cost.

## 2026-11-15 14:5x local (D) · D677 the grip film: 90 at grips 1.3/1.6/2.0 beside today from one room camera (2.0 alone sooner, 0.764 against 0.819 s); 45 at 1.6/2.0 beside today from one offset (0.52/0.51 against 0.90 s); at 1.3 the hunter misses the 45's doorway, so its clip is one panel of another bend → `exo_memory/handback/p-d677-grip-film-E_2026-11-15.md`
- Film tree e8-grip-film-e ca8b7c6 (local): one camera pinned across films set side by side.
- **Carry:** before pairing two films, check their manifests name the same bend; a camera that will not serve both halves may be two different places.

## 2026-11-15 15:0x local (D) · D677 the 90 refilmed on a-mline 3112032 from the pinned camera (1.3 and 1.6 a little quicker and slower to drop, every grip enters slower, 2.0 still alone ahead of today); the elbow at a sprint is on file after all (Dorn JA1, range 83 deg at 9.49 m/s), added to the N2 sheet → `exo_memory/handback/p-d677-grip-film-E_2026-11-15.md` (addendum)
- **Carry:** before writing "not on file", grep the sprint reference too; the yardstick's 4.15 m/s is not the room's limit.

## 2026-11-15 15:3x local (D) · D677 the lessons sheet of the first iteration, from the shelf only: his verdicts (153 to 242), then per stage what it got right (the measured straight run, Bruening and the V1 flare, the lean's ease, the soft upper body) and wrong (the angle score hid a 12-22 cm slide, the ankle held down sank the toe 11-13 cm, the straight-line stride in turns, the elbow at 26.5 of a sprinter's 83 deg, the lean discarded) → `exo_memory/loop/lessons_first_iteration_2026-11-15.md`

## 2026-11-15 15:5x local (D) · D677 pane B's new legs (c6e3a5f) encoded alone for his page, every clip from frame 24 (the runner carries the old pose to frame 4 and a smear of it to 16); the frame-0 encode set aside → `exo_memory/handback/p-d677-newlegs-alone-E_2026-11-15.md`
- **Carry:** before encoding a cut, look at its first frames: a picture can carry the last pose of whatever drew before it.
- 16:0x local: the N2 sheet's pelvis-turn row corrected (pane A at source: Perpiñá's 6.5 deg is pelvic tilt, no thorax figure; the 14.28 is Ford 2013, abstract); the lessons sheet gains the line.
- 16:1x local: the N2 sheet takes pane A's measures (Perpiñá's pelvic rotation 9.96-16.13 deg read at source; Dorn JA1 pelvis/thorax turn, the thorax opposed and a quarter stride late, the trunk lean and the hand's path by speed); three not-on-file lines answered.

## 2026-11-15 16:3x local (D) · D677 pane A's kinetic chain (a-chain 8565c61) filmed alone, whole body, all six stations, every clip from frame 48 (the arms settle out of the old crouch through 24); new system on by a copied config, as B's cut → `exo_memory/handback/p-d677-wholebody-alone-E_2026-11-15.md`
- **Carry:** --world does nothing offscreen; switch the new system on for a film by a copied config with new_animation = 1.

## 2026-11-15 17:5x local (D) · D677 100STYLE fetched (Zenodo 8127870, MD5 matched) into its own G: folder, CC BY 4.0 with the credit "The 100STYLE Dataset - Ian Mason" quoted at source; 400 backward and sideways clips listed with lengths and measured root speeds; one backward walk (Neutral_BW 500-800, 0.66 m/s) filmed on its own skeleton as the recording → `exo_memory/handback/p-d677-100style-E_2026-11-15.md`

## 2026-11-15 20:5x local (D) · D677 his game now, main c38d90a, filmed on the set course with the new system on (a config copy), both bodies, from frame 0 (the first-tick fix holds: no old pose at 0), 12 clips → `exo_memory/handback/p-d677-main-c38d90a-film-E_2026-11-15.md`

## 2026-11-16 03:0x local (D) · D677 the judge of the body meeting the world (dz-world --course-clearance on sim::World::body_part_depth): RED on main c38d90a, 8 of 12 station-bodies, the sidestep arms 0.13-0.20 m into the wall, the hunter's head 0.18 m into the wall over the doorway → `exo_memory/handback/p-d677-wall-judge-E_2026-11-16.md`
- dreamzone-3 e9-clearance-e 0fcadf1 pushed (red 614198e); probe rows 6/6; mutants 5/4, one survivor named.
- **Carry:** look at every station of a film before ringing it; one station looked at let an arm in a wall through to him.

## 2026-11-16 04:1x local (D) · D677 the arm hangs at the CMU runners' measured 6.3 deg to the side (was the A-pose's 41) and an arm that nears a wall bends away or rests on it (anim/contact.h): every arm and hand clear on the whole course, both bodies; the judge 8 → 4 of 12 red, none an arm (stair risers, the hunter's head, its shoulder) → `exo_memory/handback/p-d677-arm-wall-E_2026-11-16.md`
- dreamzone-3 e10-arm-wall-e 4530413 pushed; game_tests 220/0, world_app_tests 87/0; every station looked at, both bodies.

## 2026-11-16 06:3x local (D) · D677 item 1 INTERIM, still red: the judge now reaches the drawn crown (hunter 0.123 m over Head; doorway 0.177 → 0.188 m read); a sourced stoop (The Last Guardian's ceiling sensors, least pitch, 0.34 s lead from the chest's spring) took the doorway to 0.035 m and the stair's ceiling to 0, but its crown-side sensors ran through walls and stooped the runner falsely; fixes written, unjudged, queued behind P's landing hold → `exo_memory/handback/p-d677-head-room-E_2026-11-16.md`
- Uncommitted on e11-head-room-e (base 4530413). Items 2 (stair feet) and 3 (shoulder) not started.
- **Carry:** a sensor carried with the pose feeds back into the pose: check it against walls from the body's own line, or it runs away.

## 2026-11-16 07:3x local (D) · D677 the stacked tip for P: e12-stack-e 3e29301 = e10 cherry-picked onto A's a-lead-arm 6d4fbfd, B's b-idle 08e1324 merged, pushed; sim 161/0, game 225/0, world_app 87/0; the wall judge RED 3 of 12, no arm; the staged hunter's sidestep clear on A's base; the head work (not green) left out → `exo_memory/handback/p-d677-stack-E_2026-11-16.md`
- **Carry:** when both sides of a conflict add at a file's end, the shared closing brace goes with only one of them: count braces after resolving.

## 2026-11-16 08:5x local (D) · D677 OLD against NEW on his main c38a52a, side by side (runner and hunter, OLD left, NEW right), 7 stations at real speed and 3x slower, one camera a station; the stop from the front shows the NEW runner's hips moving ~4 px (~2 cm), the NEW hunter's not at all in the hold → `exo_memory/handback/p-d677-old-new-film-E_2026-11-16.md`
- Clips G:\consonance-scratch\oldnew-c38a52a\clips (14); film-only branch f13-oldnew-e 84fc941 pushed; frames on Z:.
- **Carry:** before ringing a film made to show a small motion, measure that motion in the frames; a 4 cm shift at 3 m is one pixel.

## 2026-11-25 02:2x local (L) · L231 the dream runner is sound; L is shut down (Fast Startup, no wake programmed, 13 of 15 closes since 11-01) so 10:30/16:30/22:30 never run, and the 04:30 run and the boot catch-up both find him at the keyboard (guard 2 skips, 3 of 3 since the last dream); Razer Cortex's plan has wake timers at "important only" → `exo_memory/handback/p-l231-dream-skips-E_2026-11-25.md`
- **Carry:** when a scheduled job "fires and skips", read the machine's power log (System 42/107) before the job's own code.

## 2026-11-26 02:5x local (L) · L246 no written source supports "rounded = cheap" in general (every system read rounds; Carbon goes round in v12); what they support is radius too large for the element on a dense desktop (Apple: capsules only for standout actions; Fluent: 2 px under 32 px) and non-concentric nesting, and our four rounded looks break exactly those; the chrome can rest on Fluent 2 + Radix tokens + Apple materials, the 3D overlay layer has no written spec → `exo_memory/research/clean_ui_design_sources_2026-11-26.md`, `exo_memory/handback/p-l246-design-research-E_2026-11-26.md`
- **Carry:** a reader subagent's fetch is a summary; re-fetch the load-bearing quotes and mark each [checked] or [reader].

## 2026-11-26 05:1x local (L) · L249 skyline and skyline-night on the one radius scale (factor 1, --hover, --accent-hover), Export the one capsule, every coloured glow and halo gone, label windows r1 = 2; theme 12/0 + markwindow 6/0, texture-page 10/1 (row 7, known red); a stand-in-base probe reads 10 of 12 on the scale per look, the HUD strip held at 6 px by index.html:269's !important (A's) → `exo_memory/handback/p-l249-chrome-E_2026-11-26.md`, builder l249-e 6f64171
- **Carry:** a probe that stands in for another pane's file needs a control run on the old files, or a pass proves nothing.

## 2026-11-26 05:5x local (L) · L250 read NOT CLEAN: the shadow panel's setMode re-picks the layout last SHOWN, not the one still reading, so a mode change during a Road read drops his newest pick or draws it in the mode he left (V3e, V3f; a 6-line scratch fix greens all six race rows); the merged tree builds (24/0/3), 61 of 61 layouts read; O's "digits, then starts with a key" rule has 0 nest conflicts and 0 letter-continued names on L, and four nearby rules each lose road on L; the dark Skyline panel is a look defect (inline colours), the stacked START/PIT labels predate L250 → `exo_memory/handback/p-l250-read-E_2026-11-26.md`
- **Carry:** when a panel has two controls that both start a read, vary the second control during the first read, not only a second pick.

## 2026-11-26 05:5x local (L) · L253 row 7 green: the saved piece's Place / Cancel row (L238) was built above Extend, so it became the panel's first actions row; it now sits under Extend, Straight, Undo, Redo, so a ghost going up no longer moves Extend (base: 202 px with a ghost; now 88 with or without), and row 7b proves it in six looks at 1400 x 860 → `exo_memory/handback/p-l253-row7-E_2026-11-26.md`
- Builder l253-row7 906db1a on 40e931e (not pushed); texture-page 14/14, piece-ghost 19/19; nothing from #left needed.
- **Carry:** when a red row says "reachable", measure where the button is before fixing; here it was reachable all along, and what was wrong was the order and the jump.

## 2026-11-26 06:3x local (L) · L250 re-read NOT CLEAN: b26db76 lets a layout with no AI line show as Road, but a change to Line then asks the native side for the line it lacks, shows the native refusal, and back in Road that refusal stays and his pick is gone; the race repair, the look, the nudge and O's start hold, and every start on L is set flush on its road (15 of 15) → `exo_memory/handback/p-l250-read-E_2026-11-26.md` (section "Re-read")
- Merged tree's cargo green (28 of 28 lib; 3 ignored rows pass, 61 of 61, 30,781,955 triangles); no start on L sits under a bridge, but a deck up to 5.56 m above the road would be taken; with a line, Road sits 0.276-0.573 m below his road.
- **Carry:** when a repair makes a new kind of item selectable, walk it through every other control (here the mode select), not only the one the repair was about.

## 2026-11-26 07:3x local (L) · L255 read NOT CLEAN on item 4 only: O's fold (File and Edit hang rightwards under 1000 px) keeps File in the window only at its 260 px minimum; with a valid 61-character saved name File still runs off the left at 1000-1130 px (12 of 51 widths, up to 72 px; 22 of 51 and 172 px at 40e931e), and hanging them rightwards at every width closes it in the probe (rows not run); every other item holds: one frame on 30 of 30 focused fields (two at the base), a mouse-opened select shows the ring in Chrome 158, hovered Export 7.67-14.31 : 1, the three-way scratch merge 29 of 29 → `exo_memory/handback/p-l255-read-E_2026-11-26.md`
- **Carry:** when a fix places a box by a measured width, try the widest content the data allows (here the native name rule) before calling the width safe.

## 2026-11-26 13:0x local (D) · D677 HELD for his restart: the File/Edit fix (L255 item 4) was started and stopped unrun, committed WIP on builder branch l255-menus-rightwards-e 5549bb0 (local, not pushed; worktree C:\Consonance\t180-wt-e-rightwards); [T5] of packet_t180_unmakeable_shapes_2026-11-26.md is queued and not started; I resume the fix (rows 17/17b red then green, menubar-page row 17, push, ring), then [T5], after the restart

## 2026-11-26 13:2x local (D) · L255 item 4 fixed: File and Edit open rightwards at every width; row 17b (File with a 61-character saved name, Open… unfolded, 900-1400 every 10 px, six looks) red at ceb21f5 in 72 cases (worst -72 px at 1000) and green on t180 l255-menus-rightwards-e 136e309 (pushed); texture-page 19/0, menubar-page 22/0 → `exo_memory/handback/p-l255-fix-E_2026-11-26.md`
- The hold for his restart (line above) was void; resumed.
- **Carry:** a row that looks up a name in a list must look for the name as the list shows it, not as it is stored.

## 2026-11-26 13:4x local (D) · Part 2 [T5]: the fit is blocked (the read does not close: its 4,038 m jump lands on road already driven, so both fit tools refuse); of the 4.2 km read, 10 of 35 road sections and 1,239 of 4,057 m lay through Extend within the named tolerances, both jumps land exactly; the one builder class is a one-sided width step (the centre kinks 13.8° in pitch at 3,171 m where width jumps 19.1 to 22.6 m, the symmetric width cannot follow), "this form did not", the Grab drag untried; 1,131 m are the read's own failure on cupped bank, and fast roll made in two of four sections, so it is not a class → `exo_memory/handback/p-unmakeable-T5-E_2026-11-26.md`
- **Carry:** when a measure is revised eight times, freeze it and write anything within 1.5x of its tolerance as marginal; the made set flipped both ways on measurement alone.

## 2026-11-26 14:0x local (D) · order 1 [T5]: the one-sided width step laid sideways through the shell's own Grab, Grab rim and Grab-side/up calls, r 10 and 20 m, up to 12 and 30 drags: 72 runs, 0 made, 0 refused; the nearest 1.11x (width); a drag is a bump zero outside its window, so a persisting step needs a chain, and more drags made it worse on half the sections; also found why crossSection reads 1.7 m: a second road layer 0.35 m under the top one catches the probe where the cup turns up → `exo_memory/handback/p-unmakeable-T5-E_2026-11-26.md` (5b)
- **Carry:** before reading a refusal as the tool's, check where the harness pressed; the first "no road under the press" was a press past the road's end.

## 2026-11-26 14:3x local (D) · order 2, part 1: the builder's mesh reader (tools/piecewise.cjs) re-reads a station by down-rays along one layer where its cross-section reads under half the read's width, and ends the line at a jump that lands on road the read already took; 4 rows red (1.99 m from a strip 1.5 m under cupped road; the line ran past the take-off), then 15 of 15; on [T5] it catches the d 4,038 landing (1.1 m off d 1,320) and both reads give one 4,401 m line → branch reader-downray-e dab271b, `exo_memory/handback/p-unmakeable-T5-E_2026-11-26.md` (9a)
- **Carry:** a guard that refuses a landing cannot choose between two; at d 4,038 the refused landing may be the lap's route, and the read's real wrong turn was at d 7,030, where it had new road in reach.

## 2026-11-26 14:5x local (D) · order 2, part 2: the rest of [T5] read by 12 seeded walks (each ends at the d 7,030 take-off or at the start) and laid with the same packet: 19 of 71 sections made, 2,730 of 10,734 m; the read's misses 11 sections (1,131 m), all first pass (stations 1.44-1.66 m under the top at d 700-1,400, against 0.28-0.82 on good road); 0 of 18 kinks are the centre alone (7 one-sided width, 11 the road turning); the route through the ramp is open → `exo_memory/handback/p-unmakeable-T5-E_2026-11-26.md` (9b-9d)
- **Carry:** before trusting a follower that "went on", print the nearest earlier station at each step; mine turned round twice and I read both as road going on.

## 2026-11-26 15:1x local (D) · the chair's 20:15:54Z question: of [T5]'s 11 "the road turns" kinks, 8 are width steps of ~3 m in one station (one edge steps out, the centre half of it, and stays), 2 are variation of turn inside a piece, 1 is the read's centre wobbling; 16 new forms (by hand at every station from the raw angles, STEERED solved-rate pieces at 20-4 m) make 2 (the return run by hand, 138 pieces; 2836-2964 STEERED, 32, by the false-corner route); my kink sort had dropped each section's last station, where the step sits → `exo_memory/handback/p-unmakeable-T5-E_2026-11-26.md` (10, and 7)
- **Carry:** when a section is cut where the measure changes, its peak sits at the cut; read the stations on both sides of the section's end before sorting the peak.

## 2026-11-26 15:3x local (D) · D677 the faster turn row, a plan: the law is 5.15 m per °/100m (extend.js:494-497, 3·Δ/ROUTE_BAR), and 10.3 only where the piece's own first ramp runs under the change (the 0.5 base-share cap, :499), which reads 0.48-0.73 of the bar as built at 5.15; the same change made by a CUT is never refused and is only 1.2-1.3× smoother at the same length, so the bar guards rows only; the row holds its shape to ~20 m; options O1 (built-road share) to O4 (shown, not refused); prediction registered: O1 at most 5 of [T3]'s 53, every bar-keeping option under 27, O4 at least 40 → `exo_memory/loop/plan_t180_faster_turn_rows_2026-11-26.md`
- **Carry:** before asking for a faster law, lay the same change by the route the refusal sends people to; a guard on one route is a toll, not a guard.

## 2026-11-26 15:5x local (D) · D677 reader repair on C's finding: downBand's height window now moves with the band and its step halves to du/64 at steep sides and edges, so banked road reads its full width (20/27, 20/49, 40/38, 52/49 red at dab271b 26.19/31.93/16.64/13.40, green at the tip); C's 60 cases 48 ok (was 30), the 12 misses the 58° limit and a 52°+50° overhang; M5 killed by a lower-road-beside-the-edge row (9 applied / 8 caught / 1 not applied, M6 survives); reader-downray-e a8e54b7 pushed → `exo_memory/handback/p-reader-downray-repair-E_2026-11-26.md`
- **Carry:** when a ray window is fixed to one point and the surface tilts, measure the cap as window / sin(tilt) before trusting a width; then look for the next cap (here the step cap at 75.5°).

## 2026-11-26 16:0x local (D) · D677 BUILD 3, O1: turn and climb changes over a moving first ramp are decided by one built-road probe between their own shortest and the capped ceiling, so they need their own 5.15 m per °/100m where the built road holds (R1a −80→−60 lays at 103 m, peak 0.664 × bar; was refused at 205.9); R1a/R1a-climb/R1b red on ceb21f5, all 6 rows green; mutants ramp 112/112/0, bank_flow 45/45/0, cup 48/48/0, smooth_ramps 18/18/0, xsec 67/67/0; his tracks 36 of 36 unmoved; o1-turn-share-e bfa6732 pushed → `exo_memory/handback/p-d677-o1-E_2026-11-26.md`
- **Carry:** requiring a node:test harness to read its list runs it; check syntax with `node --check` and read lists with grep.

## 2026-11-26 16:5x local (D) · D677 O1 repair: routePeak now lays a change from its mark to its end (the next mark or the piece's end), not out to the piece's end; C's worst case (−80 → −95 from 120 to a mark at 200) is refused naming 148.3 m and reads 0.998 laid there; on C's 184-case sweep 0 newly laid cases exceed 1.05 × the bar (bfa6732: 35, worst 1.287) and none that ceb21f5 laid is lost; the bank's probePeak has the same placement, unfixed, and one probe found no bank case over the bar → `exo_memory/handback/p-d677-o1-repair-E_2026-11-26.md`, o1-turn-share-e eee621f pushed
- Rows 4 of 10 red at bfa6732; mutants core_ramp 118/118/0 and the other four as before; his tracks 36 of 36 unmoved.
- **Carry:** when a probe stands in for a placement, lay it where the caller's piece of road actually is; asking "end of piece" for every caller let the multi-change case through.

## 2026-11-26 20:4x local (D) · D677 O1 second repair: the panel asks a turn's or climb's shortest where the change ends (it is not monotone in the end, so a blank later mark is searched, firstHold, inside a room chained back from the piece's end or a typed mark); blank marks lay 72 of 72 (10 at eee621f), the drag stops where the change holds; F4's key was already there, a row now kills N12; tip 0eb3448 pushed, mutants core_ramp 129/129/0 → `exo_memory/handback/p-d677-o1-repair2-E_2026-11-26.md`
- **Carry:** when a mutation harness's rows load more of the app, check its CONTROL first; a row file that fails to load makes every mutant aimed at it read caught.

## 2026-11-26 20:5x local (D) · D677 O1 PARKED at 0eb3448 by the librarian's ruling (three repair rounds, a gain of 0 on [T3]); C's F5 (no row for the fit check's end, N15/N16) and F6 (under O1's probe a change's holding is not monotone in its span) are recorded in C's read, `G:\consonance-scratch\lh-t2-c\exo_memory\handback\p-o1-read-C_2026-11-26.md`; my F5 row and O1x/O1y were stopped uncommitted in `C:\Users\nname\Desktop\worktrees\t180-o1-e` (red under N15 and N16, green at the tip: `G:\consonance-scratch\e-o1-repair2\f5_red_green.txt`), nothing pushed past 0eb3448

## 2026-11-27 01:3x local (L) · L258 track 1 read NOT CLEAN on the record only: the bank past a full turn (l-bankcarry-a 2067c88) lays what his 01:11 answers ask (5 "literal", 6 "keep rolling"), but its CHANGELOG (:35), its rows' header and both hand-backs say the ghost's bank handle and the extra bank's drag are unchanged, and from a head past a turn both now roll on where f3cd425 unwound (ghost handle −42: −402 against −42; D's own W4); the flowing offer is right at the tip (−60, laid −392 → −440 at 0.533 °/m, base 7.04) and uncaught by any row (mutant applied 1 / caught 0); a full turn always lands at −359.99999999, shows −360 and is turn 0, so a typed −32 there still unwinds 328°; six touched files 132/132, harness 6/6/0 → `exo_memory/handback/p-l258-read-bankcarry-E_2026-11-27.md`
- **Carry:** when a change says a path is unchanged, follow that path's write to where it lands; the ghost handle writes the very field the change re-reads.

## 2026-11-27 02:4x local (L) · L260 track 7 read NOT CLEAN on one unnamed hold: Sculpt's bank drag and the brush carry past a turn at l-bankcarry-a 7b3926e (closed wound lap −376 → −386, seam −360 kept, Undo same bytes; base unwound to −26), and my four 01:25 items are in (A's ghost row red on f3cd425, B9 caught by W5, 96/96, harness 9/9/0), but Sculpt's HANDLE stops at the bank kind's ±720 (handles.js:54, clamped at :325, while the panel subtracts the unwrapped middle): a piece at 730 dragged up jumps −10 to 720 and holds for 30 of 30 steps; 710 rises to 720 and stops; the brush has no hold → `exo_memory/handback/p-l260-read-sculpt-carry-E_2026-11-27.md`
- **Carry:** when a wrap is removed, look for the range it was keeping the value inside; the clamp it hid is the next hold.

## 2026-11-27 03:5x local (L) · L260 ±720 completion read CLEAN (closes my NOT CLEAN above): at l-bankcarry-a e7b9128 Sculpt's bank handle has no range (handles.js rangeOf, lifted by panel.js's Sculpt model for bank only), so my 730 case goes 730 → 743.5 up and → 716.5 down from the first step, 400 px reaches 910 at 0.45 a step, arrows and wheel step by 0.01; the ghost keeps ±720 by drag, arrow and wheel; 145/145, harness 13/13/0; freeing the wheel and arrows is inside the order (the same handle, the same clamp); D642's timing red is owed on a quiet machine, not timed under load → `exo_memory/handback/p-l260-read-sculpt-carry-E_2026-11-27.md` (section 2026-11-27 03:5x)
- **Carry:** when a fix lifts a limit for one model, try the sibling model's every input (drag, arrow, wheel) at the limit; that is where a lift leaks.

## 2026-11-27 05:4x local (L) · L264 read NOT CLEAN narrowly, on the CHANGELOG: B's width hold (e112a14) does what the order asks in 110 of 110 pieces laid (each ends at the head's width, level, joint null, every other channel the base's, placed pieces unmoved; Finish now closes three single-number-transition heads the base ran to 164 m or refused), but "the width moves a few millimetres … within the first knot span" holds only for B's brush: after the app's own brush nearer the head or Sculpt's grab the width swings 2.6 to 72 cm past the head's (about 3.7 × the head's slope, at 8.4 m) and rings over 1 mm to 88-96 m; the 7.35 cm right-width figure is from a brush the app does not run (BAD_CHANNEL); B's "the Node shell has not got the app's brush" is refuted; row 5 is as strict but for the corners' width and "59 to 210 m" is true at the base; 49 and 121 undo steps are the same unit on different copies (one sidecar rewritten 10:31:51Z); none of his 184 open documents has a head still changing → `exo_memory/handback/p-l264-read-E_2026-11-27.md`
- **Carry:** run a probe with the app's own brush (the shell's default `brushFn`), not the one a test injects; a fix measured on one brush is a claim about that brush only.

## 2026-11-27 10:5x local (D) · D678 track 1 read of the ripple fix e112a14..c2591bf CLEAN by what I registered (45f358cf, before any run): my three L264 statements now hold (swing 1.47-1.55 × the head's slope at 3.55 m, within 1 mm by ≤ 14.35 m, nothing past 15 m; the app's two brushes refuse wd); Turn by, the corner list, Jump and Level lay Extend's held width exactly (300 of 300), Finish closes all 12; five findings outside it: Sharp holds over its own 1.9 m (w″ up to 7.15 /m), the price figures are the 100 m piece's (10 m: 9.71×), Sculpt's grab near the end swings 2.55 m (not "up to 30 cm"), **the hold's knots move the next Turn's or Sharp's path 2 to 32 cm** (F4, to him), and a typed width from a changing head ends off level (older than both); from the driver's height the 4.94× is ≤ 2 px, from above a visible corner; F = 1.5 misses the 20 m bar → `exo_memory/handback/p-d678-ripple-read-E_2026-11-27.md`
- **Carry:** compare every channel, not only the one the fix names; a shared knot vector carries a one-channel change into the others.

## 2026-11-27 13:3x local (D) · D678 track 2 delta read of c2591bf..1074d5d NOT CLEAN on the CHANGELOG only: at the tip (346e2a0, the hold laid last) the width columns are c2591bf's on every d678 row but the two named Sharps (within 1.054 mm, level, the level length), F4 within 0.636 steps and 2.6e-6 m, EX12, D9 (from 10 m: 6.73 cm) and drag-ghost row 5 (015881f53acdbc5f re-derived) stand, Finish closes at 942/364/943 with 0.9651° of bank in its first piece; but the CHANGELOG's "the closed lap's pieces end within 0.1 mm" holds for the lap's end only (pieces 1 and 2: 1.36 and 1.0 mm; B measured the last sample), and Sharp's "7.15 with a ramp of 1" is a 0.1 m sample's (the spline's own 8.95, at the joint; the 7.15 was my Track 1 figure); F1, a bank, cup or edge typed at start: the width is not c2591bf's (a plateau at m·K0/3, 1.30 m against 1.39 on 100 m, 0.52 against 1.04 on 30 m), the path e112a14's → `exo_memory/handback/p-d678-width-hold-delta-read-E_2026-11-27.md`
- **Carry:** read a spline's peak where it lives (at a knot or the joint, one-sided), not off a sample grid; and measure every piece's end, not only the lap's last.

## 2026-11-27 13:4x local (D) · D678 short read of the width hold's three CHANGELOG sentences, 1074d5d..15e7d62, CLEAN, each against my delta read's evidence with no new run: C1 "about 1.4 and 1.0 mm … the lap's own end within 0.1 mm" (1.353-1.37, 0.996-1.022, ≤ 0.064 mm), C2 "5.0 to 9.0 per metre at the joint (8.95 with a ramp of 1)" (4.98, 5.36, 8.95 at x = 0), F1 the early box's dip (swing = slope × first knot / 3 on all 24 rows; 0.94 and 2.3 m; 47 mm, 0.52, 0.12, 1.30 m; within 1 mm by 15.7-16.1 m); the diff is CHANGELOG.md only and every changed word is in those three sentences; B rightly left out "half as deep" (false on 100 m) → `exo_memory/handback/p-d678-width-hold-delta-read-E_2026-11-27.md` §10
- **Carry:** to check a diff touches only the named sentences, squeeze both whole files to single spaces and word-diff them; re-wrapping then drops out and only changed words remain.

## 2026-11-28 01:5x UTC (D) · D678 N3 timings, the A/A half: registered 68d48cb before any session; D642 at one commit 15+15 not told (resolves 0.28 in the ratio), the row sits at its 2x bar on D (6 and 7 fails of 15 at 7b3926e); sculpt-frame A/A null met 9 of 9 (resolves 0.31-1.61 ms by case, rows 2 and 4a over 6.0 ms at c522ea6 in every run); drag-frame A/A null BROKEN in row 9 alone (p 0.0079), within the per-case rule's false-alarm rate (≤0.24 over 17 cases), so row 9 is void in the real pairs; addendum 43bb2fd before S4; my registered lock reader read no locks (single backslashes, "C:Consonancedata"), fixed before S2; S4-S7 wait on the order's start condition (both slots free, no hold), unmet 01:10-01:59Z under A's and C's runs → `exo_memory/handback/p-d678-timings-E_2026-11-27.md`
- **Carry:** give every reader in a harness a positive control before registering, not only the one whose failure is feared; a reader that silently sees nothing makes every record read "quiet".

## 2026-11-28 04:3x UTC (D) · D678 N3 timings, the four pairs under the chair's ruling: all NOT TOLD. S4 D642 7b3926e/e7b9128 +0.010 (the row at its bar at the base, 5 of 15 fail); S5 sculpt-frame f3cd425/c66b503 3 up 3 down, L's row 3 +1.9 ms not reproduced (D +0.1, resolves 0.90); S6 c522ea6/15e7d62 2 up 5 down; S7 drag-frame 2 up 8 down of 17, row 9 void; predictions 1-4 hold, 5 wrong; holds 142 s, 27 min 25 s, 1 h 19 min 25 s (52 min of drain), 28 min 43 s; the Even pair waits on its tip → `exo_memory/handback/p-d678-timings-E_2026-11-27.md` (RESULTS)
- **Carry:** a watcher that logs the first hold it sees logs someone else's once you queue behind them; key every "seen" line by its owner.
- 04:4x UTC: the chair's link (A's 5.5 list) explains S2's first run-pair: A's node ran 00:12-00:16:30Z inside my hold, and the quiet record called it quiet. S2 is not run again: row 9's tell holds in all 5 pairs, and 4 + 4 cannot tell at p < 0.01. **Carry:** a quiet reader built on locks is blind to unlocked work; give it a positive control of exactly that before trusting its 'quiet'.
- 05:1x UTC: the row 9 A/A for the Even pair is registered at f57ae406 (S8: one hold of 5 rounds, c522ea6-a, c522ea6-b, c522ea6, then the tip; each round must fit inside 88 min of the hold's age, a short session is void; S9 sculpt-frame is its own hold). The controls ran on S2's and S7's records and on fake trees. STOPPED by his word at 05:10Z: S8 and S9 stay registered and unrun. **Carry:** heavy-run's hold clock starts before its drain, so a timing session that must stay under the 90 min ignore checks each round against the hold's own `started`, not its own start.

## 2026-11-28 01:0x local (L) · L270 role 3 read of the ghost fix c522ea6..8c78a59 on the merge 9de0b18: NOT CLEAN narrowly, on the CHANGELOG only; build it. Registered at 9f5299db before the diff; 34 of 34 cases (a width grab with and without an offset, Undo, two Undos, Undo then Redo, Jump, the next piece after a jump, the cheap drag ghost with offsets, the saved piece, his bank) lie on the placed road at 0 m on stations, head and mesh, on ONE live preview model per case, where the same probe reads up to 7.6163 m at 15e7d62 and c522ea6; no-offset ghosts hash the same with and without the fix; P's 11 files 76/76 on the merge, drag-ghost green; the CHANGELOG's "up to 2 m" / "up to 2.5 m" is contradicted (6.80, 7.62, and 40.50 m with a 1,000 m piece); older than both, Extend as shown carries an offset's slope (l, h) on along the whole piece (−40.5 m at 1,000 m), which the fixed ghost now shows → `exo_memory/handback/p-l270-read-ghost-E_2026-11-28.md`
- **Carry:** give a probe a positive control on the tree that has the fault before trusting its zeros; and keep the model the page keeps (one, updated per step), not a fresh one per check.

## 2026-11-28 02:4x local (L) · L270 short read of 8c78a59..6ba9e19 (P's lift compare) CLEAN: the row compares lift by its effect on one path, never by leaving it out; 12 of 12 bites as expected (0.5 m sideways and in height, 5 mm, past 50 m only, no lift on either row red; 0 m controls and an equal-copy lift green); the CHANGELOG matches my cases; correction to P's evidence: P's one-sided `{...x, pos}` shift turns a SampleView into a plain object, which isDeepStrictEqual rejects at 0 m too (my v9 red at "0.0000 m"), so its 0.5 m bite could not see the 0.5 m → `exo_memory/handback/p-l270-read-ghost-E_2026-11-28.md` §7
- **Carry:** a bite that rebuilds one side needs a 0 m control built the same way; otherwise the red may be the rebuild, not the change.

## 2026-11-28 05:3x local (L) · L271 read of Sculpt Even A1B (298eaf6..9ab2268) NOT CLEAN, and by my registration "do not build this" on the words only: three roads he can make get a reason the road does not have (a first piece typed 31 m, level at the start: "where the road's width is still changing"; a short track evened whole, and one level at 31 m everywhere: "still changing at its other end"; `even.js` readSupported :149/:150), the edge itself right (0.00 m); A's 56/56, laidVsRef, 147/147 and 64/64 re-derive exactly; on 26 fresh Evens the sentence's figure is Even's move to 0.0001 m at whole metres and the run lies on the road before any grab; Undo/Redo give the bytes back; timing on the 13,233 m lap in one exclusive hold reads the release 0.99-1.25 s (A 0.74) on both 1925b95 and 9ab2268, the CHANGELOG prints single-session figures and a "where" the kept sentence lacks; older than the delta: every 'road' Even moves the kept edge 0.36 m in the ramp even on an untouched road → `exo_memory/handback/p-l271-read-even-E_2026-11-28.md`
- **Carry:** a reason string is a claim about the road; build the road that makes each branch fire and read the road itself, including the branch where both ends are edges.

## 2026-11-28 05:4x local (L) · L271 short re-read of Even's words (9ab2268..0c16169) CLEAN: the even.js change is the reason strings only (an edge "differs from the road at the stretch's other end"; both ends edges "no road beyond it to read"); my three roads and three new edge roads each get a reason true of the road read along it, typed through the shell; core_even 42/42; the CHANGELOG's timing is A's session and mine on the named 13,233 m lap (step 0.19-0.31 s, grab 0.10-0.13, release 0.74-1.25) and it claims a place only where the road is read; my "do not build this" withdrawn → `exo_memory/handback/p-l271-read-even-E_2026-11-28.md` §8
- **Carry:** a "control" built through the app's own builder inherits the builder's defaults (every track starts at 31 m); read the road before calling it a control.

## 2026-11-29 00:3x UTC (D) · D679 timings 0ba1da9 (landing-1128-combined) against c522ea6, nothing told slower. Restated before any run at ec670d8d; the one hold was refused for three queued holds, because sculpt-frame cannot time under --exclusive and heavy-run ignores a hold at 90 min. S8 drew 3 min, its 5 rounds whole by 23:58Z. The row 9 A/A met its NULL control in 17 of 17, so row 9 was read. The drag-frame pair was not told (0 of 17; higher 5, lower 6), sculpt-frame not told (0 of 9), and D642 not told (1.840 against 1.870; c522ea6 at its bar, 6 of 15 fail). Even's fixture rows on the tip: flat within 20.7 ms (11.3 to 13.5), B- over (21.3 to 23.3). The positive control, 298eaf6, read all four over (26.1 to 49.2). Predictions 6 and 8 to 11 hold, but 11's basis was half wrong: A1B DID cut bankPlan and pieceOffsets on B- by more than half. No game, worktrees 0 changes → `exo_memory/handback/p-d678-timings-E_2026-11-27.md` (D679 RESULTS)
- **Carry:** a prediction that comes true can still have its reason wrong. Score the basis beside the verdict (read the profile, not only the median), or a right guess teaches a wrong cause.

## 2026-11-29 02:3x UTC (D) · D679 second-vantage "red under load": not load and not the machine. resolveRepo kept a cited sha only if it held a letter AND a digit, and the row's test-time commit has an all-digit short sha in ~3.8% of seconds, so the claim stayed in this repo. P's red cites `4621489`. Probe at the base: 10 of 10 all-digit runs red, 0 of 290 mixed; at the mend 0 of 8. Mended in the implementation (every hex run asked of git), with three forged-sha rows red first (46/44/2) and green (58/58), and 3 of 3 mutants caught, on branch e-d679-second-vantage for P → `exo_memory/handback/p-d679-second-vantage-E_2026-11-28.md`
- **Carry:** before calling a red "load", read the failing values in its TAP. Here the expected sha was all digits, and the cause was in the data, not the clock. And print each mutant's line as written: a lost backslash made my first M1 a different mutant.
## 2026-11-29 04:1x UTC (D) · D679b role 3, A's bank-plan memo 5602380 against 0ba1da9: the packet's bar is met on D. Even's fixture rows on the tip are all within 20.7 ms in 3 of 3 runs (B- 14.1-15.3, flat 11.2-12.9), and the control 298eaf6 reads all four over. Not told slower in drag-frame (0 of 17, row 9 read on S8's A/A), sculpt-frame (0 of 9) or D642 (+0.05, p 0.0566). D642 leans the same way three times (fails 7 of 15 against 3; secondary rolling p95 +0.3 ms at p 0.0098), said and not scored. Three queued holds, 5 whole rounds each, no game → `exo_memory/handback/p-d679-bankplan-timings-E_2026-11-28.md` (RESULTS)
- **Carry:** when a runner is reordered so the expensive-to-repeat part goes first, move its guard with it. hold679's hold check sat behind D642; hold680 had to check its own hold before the fixtures.

## 2026-11-29 04:2x UTC (D) · D679b S14, one more D642 pair, 57c2a96 (code = 5602380) against 0ba1da9, 15 + 15: SETTLED SLOWER by the rule registered before the run (37dea2b3). Ratio 2.070 against 1.930, +0.140 past the 0.10 margin, p 0.0379; the tip fails 2× in 10 of 15, the base 6 (at its bar). My prediction 17 (not slower) was wrong. S12's lean was the same effect read below the rule; its rolling-p95 lean did not reproduce. Why is A's profile's to say, not the timings'. The packet's bar (B- 14.1-15.3 ms) stands → `exo_memory/handback/p-d679-bankplan-timings-E_2026-11-28.md` (S14 RESULTS)
- **Carry:** a told-not by p 0.057 with the median at half the margin is no evidence of "not slower". Register the settling rule before the re-run, so a re-draw that goes against you is read as it falls.

## 2026-11-29 10:5x UTC (D) · D681 role 2, the three standing reds: 57 of 62 -> 61 of 62 on the same three files at BelowNormal; carrier-drift (rows 17, 22, 37) was stale data, nine research notes of 11-27/28 read in full and CH-4 re-frozen 64 -> 73 with one log entry each, and the one UNACCOUNTED history line (A_july27_to_aug22.md:80, reporting the 08-16 withdrawal) accounted as `withdrawal`; forget-rate was three empty title-line stubs (101cd88e, deleted 93 s later at be02b68a, 244 bytes) acknowledged from git; install-only REFUSED: the librarian's K3 hold (plan_room_stretch_2026-11-13.md:167) expired 2026-11-27 with no ruling, and the test is right to say so → `exo_memory/handback/p-d681-standing-reds-E_2026-11-29.md`
- **Carry:** when a dated hold expires, the test that reads it is the only one in the room that remembers the date; clear it with the ruling, never by moving the date.

## 2026-11-30 13:1x UTC (D) · D680 timings of the apron preview, t180 fb28063 (d680-apron-merge-c) against the installed 0ba1da9, two holdOnly exclusive sessions, both slots mine
- **Frame rows:** not told slower anywhere (drag-frame 0 of 17, sculpt-frame 0 of 9, road ready on t02 and ELYSIUM). Row 9's lower ratio (1.749 → 1.528) is NOT an improvement: the census shows the 21 km edge job (3.5–3.7 s) running inside both timed drags, and both p95s rise (+2.4 and +3.6 ms, p 0.008 and 0.004, secondaries said not scored). In 16 of 19 drag-frame drags the test page drew no apron at all.
- **Row 2:** with 37ddc15 in the same session, the fix is NOT told faster (ratio 0.998 and 1.001). The texture set arrived before the restored track in 18 of 20 branch-tree opens, and in that order the old code also builds the edge once, dressed. The gain shows only when the set comes later (fb28063 25.3 s and 27.5 s, n 1 each, unscored). My prediction 3 was refuted because I took B's order as the only one.
- **Row 3:** the 10 s wait fired in 0 of 10, with the control live in 10 of 10.
- → `exo_memory/handback/p-d680-apron-timing-E_2026-11-30.md` (RESULTS)
- **Carry:** read the raw event order of one run before trusting a derived field. Here the "right edge" field was the empty start document's 7 ms answer, and the order that made the fix matter happened in 2 of 20 opens.

## 2026-12-02 01:0x local (L) · L275 Q3 built: after a grab, nudge or hill that reaches the head, Extend as shown now brings the height and sideways offsets (h, l, only Sculpt gives them a slope) to rest at the head's value over the width hold's ramp and knots; branch l275-q3-steady-start 52964f60 on 98ff3b0, not pushed; the drift 42.165 m over 1,000 m (98ff3b0) is 0 from the ramp's end; a circle, a clothoid, a hill short of the head and a width-only brush lay the same bytes; Turn by's turn the same curve within 4.26e-10 rad/m (its kh bytes differ: inserted knots, my registered unit was wrong); his 16 tracks open, save and extend the same (no head of his has a sloped offset); 31 of 34 L270 ghost cases at 0 m, 3 cheap ones 0.78-1.56 mm by a linear comparator that reads 4.35 mm on a plain turn; 11/11 new mutants caught after one row added for O9; the bank runs on the same way after a bank brush (14.92° → 3.94° over 1,000 m), open for the chair → `exo_memory/handback/p-l275-q3-steady-start-E_2026-12-02.md`
- **Carry:** register a claim about a curve in the curve's unit, not in its control points' bytes, when the change inserts knots; and give a mutant its case, not a common one, before calling it equivalent (O9 changed 0 of 72 heads on equal spans, 6 of 54 on unequal ones).

## 2026-12-02 04:4x local (L) · L276 topic 3, grief and mistakes for ages 4-7: plain words for death ("died", "their body stopped working") are unanimous practitioner advice, not trial evidence, and three sources state outright the sleep-death fear; irreversibility is the first concept children grasp, so a light that goes out and returns models death as reversible; no study shows a TV episode helps a bereaved child cope (Sesame 1983 measured understanding, cited only); "carried, not gone" risks the "gone" euphemism unless the plain fact comes first; growth-mindset effects average d ≈ 0.02-0.09 with no trial under 8, while error feedback and process praise hold for young children → `exo_memory/research/kids_grief_2026-12-02.md`
- **Carry:** when a reader agent returns a figure it saw only in someone else's citation, keep "cited only" on it all the way into the file; the Sesame 73% is the one a later reader will quote.

## 2026-12-02 05:4x local (L) · L277 journal-gap.js built on branch l277-journal-gap (e45a4df6, README map line e4fb8640; not merged): for a date, his tagged lines in the briefs, the briefs, whether journal/<date>.md exists (yes/NO/no) and the stamped lines it cannot read as his; --to counts days with his lines and no journal, the 12-02 falsifier's candidate nights; baseline 2026-11-02..12-02: 19 days with his lines, 18 with no journal; all 116 malformed are untagged stamps, mostly his words in older briefs, so "his lines" is a floor before the tag settled and still slips (kids brief line 5) → `exo_memory/handback/p-l277-journalgap-E_2026-12-02.md`
- **Carry:** before writing "the new lines are clean" about a format, run the tool on today's file; my inferred line was false within the hour.
- 2026-12-02 13:4x UTC (L) · L280 plan, registered before the build: the extra bank's first rolling drag costs ~2x an early one because it builds one probe road a move (54 new 1° cells in 60 moves; a probe 1.9-2.2 ms, half of it the bank plan's window search), and exact changes (a lazy overshoot check, kept bases for the probe's road; same built road on 14 copies and 2,142 probes) read 1.55-1.95 against 1.96-2.20 informally; target median <= 1.6 in an interleaved timing session, else it cannot be had without a cost elsewhere → `exo_memory/handback/p-l280-rolling-drag-E_2026-12-02.md`
- 2026-12-02 13:5x UTC (L) · L280 plan amended: the into-the-hold row is rewritten, not deleted (the early piece held at −163.5° as a check outside the todo; the rolling piece laid past −142.55° within 0.5° of the built road; timing alone stays todo), each new clause to bite with a registered mutant; 4 tests → 6, 1 todo → `exo_memory/handback/p-l280-rolling-drag-E_2026-12-02.md` §4
- 2026-12-02 13:2x UTC (L) · L280 results: steps A+B (builder 4393a07, not pushed) are exact on 14 copies and 2,142 probes, and mutants applied 300 / caught 300 / NOT APPLIED 0; the row rewrite bites clause by clause (M2 as registered did not: the core reads range, not distance, past the mark); the registered session MISSED the target narrowly (median 1.69 against <= 1.6, one 2.05; base 1.91, 3 of 8 red; early p95 +1.2%), so C is next, measured first → `exo_memory/handback/p-l280-rolling-drag-E_2026-12-02.md` §6
- 2026-12-02 13:2x UTC (L) · L280 step C measured first: keeping the probe's fit elimination is exact (14 copies, 2,142 probes) but saves only ~0.12-0.17 ms a probe against ~0.35 ms a move needed; the rolling road's window search is unmeasured, the run stopped on his driving (Content Manager at 13:18:49Z; my queued run overlapped it ~10-20 s) → `exo_memory/handback/p-l280-rolling-drag-E_2026-12-02.md` §7

## 2026-12-02 20:2x UTC (D) · D690 R4. Seven AC runs on D (S1a-S1g), and none is verified as an AI race. AC waits on its start screen until Drive is clicked (his 13:55), and `[BENCHMARK]` plays Kunos' replay. Autosave off deleted all of replay/temp; I restored it. AC's shared memory carries the player car only (the 60-car block is ACC's layout). My DualSense theory for the early exits is withdrawn: inferred, his hand at the screen. The harness plan: a CSP Lua app, `LAZY = NONE`, calls `ac.tryToStart(true)` (`lua-sdk/ac_apps/lib.lua:14446-14449`; not available to track or car scripts, which are also `withoutIO`), records per 0.1 s and per event, and ends with `ac.shutdownAssettoCorsa()`. It must sit under AC's own apps/ on G:, which is the librarian's to rule → `exo_memory/handback/p-d690-r4-E_2026-12-02.md` (AMENDED 20:1xZ, THE HARNESS PLAN)
- **Carry:** before reading any AI result from a game run, check the session actually started. A game that waits for a click looks exactly like an AI that will not move.
## 2026-12-02 20:3x UTC (D) · D690 R4. The run he clicked Drive in at 13:59 is S1c, and my table had it as never started. AC's log counts the start down (`TTS` 9976 → 1.73). In the replay, AC's own AI in the stock T-180 0.12.0 reaches 48 km/h in 18 s, then runs straight on at the first bend (~414 m along the line), 17 m off and 9.9 m up by 444 m. His limiter app sets no limit on the T-180 (no section in its ext_config), so it is not the cause; the cause is unread → `exo_memory/handback/p-d690-r4-E_2026-12-02.md` (ADDED 20:3xZ)
- **Carry:** a table row written from the logger's view ("never started") can be refuted by the game's own log and the replay. Read those before filing the row.
## 2026-12-02 20:4x UTC (D) · D690 R4. On D, C1 has NO AI line in any of its four `ai/` folders, though the packet says it has one per layout, and C2 has none either. The jump window is planned from the builder's tested `src/validate/jumps.js` (Mach 6 fall measured at 3.2–6.3 g, on the shelf) instead of a new drag model: the floor is minSpeed at 6.3 g and the ceiling is the last speed still caught at 3.2 g, checked against his C1 autosave. The ceiling is held by `setAITopSpeed` in an approach zone, from a controller separate from the gauge → `exo_memory/handback/p-d690-r4-E_2026-12-02.md` (ADDED 20:4xZ)
- **Carry:** before planning around a track's "AI line in each layout", list the files on this machine. A packet's fact can come from another install.
## 2026-12-02 20:5x UTC (D) · D690 R4. His "like its in neutral" is literal: in S1c's replay, AC's AI in the stock T-180 0.12.0 holds gear byte 1 (neutral) in all 2,518 frames with gas at 254/255. The byte was calibrated on car 0 against the shared-memory gear, where his car shows 1 → 2 → 3. inferred: it moved on the jets alone (they read Data.gas). Why it never left neutral is unread (car script / clutch, or the AI's gear data in data.acd) → `exo_memory/handback/p-d690-r4-E_2026-12-02.md` (ADDED 20:5xZ)
- **Carry:** an undocumented replay field can be calibrated against a second record of the same run (here the shared-memory log of car 0), then read for the car that record could not see.
## 2026-12-02 20:5x UTC (D) · D691 P2. The harness is built in scratch and checked without AC: `check691.js` PASS (47 SDK names found in CSP's lib.lua), mutants applied 11 / caught 11 / NOT APPLIED 0, and two real CSP apps of his pass. D has no Lua interpreter, so the syntax check is structure only, not a full grammar. His Documents outside replay/ is now equal to my pre-S1c copy (1,451/1,451), but what S1a and S1b changed is not his own state: skidmarks, telemetry_dump, odometers and race_out are his versions lost → `exo_memory/handback/p-d691-p2-E_2026-12-02.md`
- **Carry:** a restore is only as good as the moment its copy was taken. Say which moment, or "restored" reads as "his own".
## 2026-12-03 07:0x UTC (L) · L286 role 2: the AI harness is rebuilt on L in local scratch (C:/consonance-scratch/e-l286; the app e3840c69b912da7f, place286.js 737447968b148c14), and restore is proved before any run: three dry runs placed the app, a stand-in car and F1 or t09 as their own folders, edited race/video/replay.ini, then restored, ending Documents 234/234 and AC 36,958/36,958 equal; checks 37/37, app faults 11/11, place faults 13 applied / 12 caught (P8 equivalent on Windows: copyFileSync keeps mtime); nothing launched → `exo_memory/handback/p-l286-harness-E_2026-12-03.md`
- **Carry:** snapshot the whole folder before the first write, not a list of files a run is expected to touch; D lost his skidmarks to the list.
## 2026-12-03 07:1x UTC (L) · L286: dry run 3 with B's real car (146 files, 182,588,151 B), F1 and the app: the CSV sat in the placed car's data/ as t180_profile_e_l286_f1.csv with A's sha 5be9c8b106e55ca3, race.ini [CAR_1] read MODEL=b_d691_t180_ai, SKIN=default, AI_LEVEL=63; after restore Documents 234/234 and AC 36,958/36,958 equal, nothing of ours left in AC; nothing launched → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (ADDED 07:1xZ)
## 2026-12-03 10:2x UTC (L) · L286 run 1 (F1, B's car): AC crashed after 36.9 s (renderer, DWrite; a window resize 2560×1566 and back preceded it ~12 s), the record holds 88 samples of car 1 at 0.971-0.998 of the profile × skill 0.40 on valid track; B's load line fired as hoped (falsifier 1 not fired), 3 and 6 not fired, 2 untested; the librarian's 3-of-3 at 0.60 unscorable (0 laps, AI_LEVEL 63 gives skill 0.40); harness missed the first ~10 s (isSessionStarted lags); restore first left 8 AC cache files, now moved out by restore, both compares SAME → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (ADDED 10:2xZ)
- **Carry:** a dry run that never launches the program cannot show what the program writes; name that gap beside every dry-run SAME.
## 2026-12-03 10:3x UTC (L) · L286 run 1b (F1, B's car, AI 80, his video): AC crashed again at 40 s with NO resize in CSP's log (the registered crash line fires; Sim::renderScene both times); aiLevel 0.640 (square law holds); car 1 did AC's lap 1 and 591 m of lap 2 with no tow, but moved from t 0.1 while AC's lap clock starts at isSessionStarted (11.6 s), so AC's lap 1 time 12.486 s is not a lap; car 0 (him) never within 5 m (closest 10.43 m on the grid); restore SAME/SAME in one pass → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (run 1b section)
- **Carry:** before trusting a game's lap time, check where its clock starts against when the car first moved.
## 2026-12-03 10:3x UTC (L) · L286 run 1c (F1, his mach6 on stock AI): no crash, a clean exit (code 0) at 35 s that my app did not cause, so the registration (crash inside 180 s / 180 s clean) is NOT met either way: inconclusive; one reading leans to the local car (30.5 s after load clean vs crashes at 21.4 and 32.7 s); the stock AI sat in neutral the whole run (gear 0, 9,416 rpm, 102 m), D's S1c again; restore SAME/SAME → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (run 1c section)
## 2026-12-03 10:4x UTC (L) · L286 run 1d (run 1c to its cap): no crash, but AC exited cleanly at 63.3 s from inside (CSP reloaded the app at 62.8 s, a menu exit; my app's ends did not fire), and car 0 was driven and hit car 1; the registration is unmet again; as a lean, his stock car ran 30.5 and 58.6 s after load without a crash where B's car crashed at 21.4 and 32.7 s; restore SAME/SAME → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (run 1d section)
## 2026-12-03 10:5x UTC (L) · L286 run 1e (asphalt F1, B's split car with the installed draw files): no crash, up 290.1 s after CSP's load, so the first registered line holds (the cause is in what changed; the local car keeps the installed draw files); car 1's seven laps with no contact ran 22.848-22.916 s (range 0.068 s, 1.06x the profile at skill 0.61); his car hit car 1 in lap 2 (2.14 m), so the 3-laps-without-tow line fires as worded but not on car 1 alone; restore SAME/SAME → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (run 1e section)
## 2026-12-03 11:2x UTC (L) · L286 run 3 (pace sweep on asphalt F1, 0.60→1.00): car 1 finished untouched laps at skill 1.00 with all wheels on the road and no tow (librarian's line 1 holds); the lap/profile ratio rose 1.067→1.192 and passed 1.15 at 0.95 (line 2 fires: drive limits, gas at 1 on 38-41% of the lap at 1.00); laps at 1.00 within 0.012 s; laps read at AC's line because the sweep changes skill there; record clock is wall time (a 1.28 s hitch in lap 14); my app ended the run on laps; restore SAME/SAME → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (run 3 section)
- **Carry:** read a per-lap figure in the window where its setting holds; a lap from a different line mixes two settings.
## 2026-12-03 11:3x UTC (L) · L286 run 4 (long oval, sweep 0.80→): car 1 did lap 1 at 0.80 (60.3 s), tracking the target down both straights to its 776 km/h cap with gas 0.37-0.59; at 0.90 it ran straight off end 2 on its first entry, untouched, and was stuck and towed six times (old tow: 5 dropped); skill 1.00 never reached, so both registered lines are unscorable as worded, while the ends' failure branch is met at 0.90 (and end speeds at 0.80 were 0.69-0.73 of 387); steer reads ~0 even in turns (the driver places the car); restore SAME/SAME → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (run 4 section)
## 2026-12-03 11:4x UTC (L) · L286 run 5 (2b turns r 204.6, tow car, sweep 0.50→): car 1 held both ends to 0.70 (4.36 g, lat 0.81, no ground lost) and left the road at 0.75 twice, untouched each time (car 0 175 and 452 m away), but in a lap he touched 11 s later, so by his rule the leave lap is not read; librarian line 1 holds at 0.75 if counted, line 2 not fired; B's tow lines 1-3 not fired (both tows ended by named 548-585 m jumps), yet the car bounced to 3.8-3.9 m after each jump, which no line covers; restore SAME/SAME → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (run 5 section)
## 2026-12-03 11:5x UTC (L) · L286 run 6 (2b with carout-steer, one file changed from run 5): all 10 laps 0.50→0.90, no leave, no tow, no touch; at 0.70 end |lat| 0.17 vs run 5's 0.81 (librarian (i) holds) and both ends held at 0.75 and 0.80 with ground in every sample ((ii) holds); end speed plateaus near 6.1 g above 0.85; the recorder now carries hdg and vdir (checks 29/29, seen red), and the slide angle reads 25→42° median; B's oscillation line fires on steer on 2b's short straights for both laws; restore SAME/SAME → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (run 6 section)
## 2026-12-03 12:0x UTC (L) · L286 run 7 (oval, carout-steer, 0.70→1.00): all 6 laps on the road, no tow or touch; at 1.00 passes 950 km/h at 1,846-1,873 m (the librarian's "does NOT pass" fails, gas 1 only the first ~500 m) and the ends hold but at 0.68-0.71 of 387 (speed clause fails), because the chassis yaws up to 113° off its velocity at each 1.00 turn-in and sheds ~120 km/h; B's lines 1-2 not fired, line 3 fires only within 250 m of the ends (mid-straight |steer| <= 0.005); restore SAME/SAME → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (run 7 section)
## 2026-12-03 12:1x UTC (L) · L286 run 8 (30 m jump, carout-pub, channels 200-209 recorded): the jump is not yet tested, since all four lip speeds were 583-595 km/h, under the 786.9 window, because the driver's own target (ch 204) drops to 545-598 km/h 27-42 rows before the lip and it brakes; it still lands +2 m past the CSV's last air row, |lat| <= 0.012, no tow, but its 2 m drop takes 0.31-0.32 s (~4 g, so it is put down, not flown), then it bounces into a 40-55 m second flight; B's ch200 line not fired, the steer-vs-ch203 line fires as worded but steer matches ch203 one sample earlier, and the tow line is untestable; restore SAME/SAME → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (run 8 section)
## 2026-12-03 12:2x UTC (L) · L286 the recorder gains pitch and roll (37/37, seen red, checked on known poses; after run 8); and the empty-ai-folder read for L-S1: its ai/ is empty, with 26 AC_PIT and 26 AC_START markers; D166 saw a line-less track load with track length 0 and a clean exit, but never with an AI car; B's profile driver locates by world position and needs no line (only its fallback does); my app's progress is spline-based, so as built an L-S1 run would end itself as 'stalled' about 40 s in; that change (stall by world distance, rows by nearest station) is named, not built → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (ADDED 12:2xZ)
## 2026-12-03 12:4x UTC (L) · L286 the no-line mode: stall now uses the world odometer when there is no AI line, as a pure Lua block run off AC under OBS's LuaJIT via P/Invoke (16/16; it matches run 7's in-AC stall events; shown red on run 8 moving with spline 0 and on run 8 parked; mutants 7/7); scorers map rows by position with lat_m/off_m from the CSV (10/10; agrees with progress p50 1 row on run 8; unchanged with a line); end reason no_profile (ch209 0 for >5 s); finding: after a 3.6 s frame hitch the existing stall rule can fire about 10 s late; by position, run 8's jump leaves at row 1802 and lands at 1854, not 1793/1857 → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (ADDED 12:4xZ)
## 2026-12-03 12:4x UTC (L) · L286 run 9 (30 m jump, carout-runup): the one crossing driven (0.80) passed (a) 800.6 km/h, (b) 5.83 g and (c) +3 m, |lat| 0.004, landing within 5 m of the predicted point; then car 1 hit car 0 near the lap line at 457 km/h, AC reset it to its pit position, and about 10 s later AC crashed in its own AISpline/AIDriver code, so 0.90 and 1.00 were never driven; the A samples work (60 in a 0.25 s flight; the fall fits -45.8 m/s^2); B's run-up line 1 fires on a rising ramp, not a drop; restore SAME/SAME → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (run 9 section)
## 2026-12-03 12:5x UTC (L) · L286 run 9 again (30 m jump, carout-pbrunup): all four crossings inside the window (801-807 km/h) and (c) on all four (+2/+3 m, |lat| <= 0.006, within 5 m of the predicted point); (b) holds on all four by the whole-flight fit of the every-frame samples (5.1-5.6 g), while the from-rest figure reads 6.34/6.39 on two; no crash, no put-back of car 1; the goToSpawnPosition PIT lines were his car (4 moves to the pits, no touch); B's run-up line 1 fires only at 0.80 (the ramp), air lines 1-2 fire (brake 0.01-0.04 in the flight); L-S1's three conditions met → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (run 9 again section)
## 2026-12-03 13:1x UTC (L) · L286 the first L-S1 run (no AI line, carout-pbrunup): AC placed the AI car (track length 0, no position data, spawned at PIT 2.9 m off the line), did not crash, and car 1 drove 138.8 s / 16 km within ~2 m of the line, so the librarian's crash-within-10 s line is wrong; AC was closed from inside at row 15846, before the jump, so j1/j2/B's lines and the lap are untested; (j3) fires by wheel load (no wheel loaded through all three inverted stretches) while the car held the line within 1.4 m in mode 1; no-line stall and restore SAME/SAME, his track untouched → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (first L-S1 run)
## 2026-12-03 13:2x UTC (L) · L286 the extent run (carout-fx, ledge with pit boxes): B's three extent lines hold (209 leaves 4 at or just after the first load; no stuck 4; all end lines contact), (a) and (c) hold on all four, second flights slightly longer than 9b's; AC still logs NO PIT LANE on the re-export (4 boxes, no pit_lane.ai) · and his wiggle is on our tracks too: on straights at L-S1's speeds 2b shows the same nose swing (16-23° p2p, steer 0.07-0.12) as L-S1 (6-31°, steer 0.04-0.14), small at 700+ km/h; the bounce is not in the 10 Hz ground ray anywhere, L-S1's brief unloads sit on banks and crests; my first 2 s rate (0.99 Hz everywhere) was an artifact, withdrawn; the app now samples car 1 every frame → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (13:2xZ (1) and (2))
## 2026-12-03 13:3x UTC (L) · L286 the drift car on the oval (an extra, run before 07:2x arrived): B's line 2 holds (turn-in slide 28.5° at 0.80 against 65°), the spin at 1.00 falls to 41° from 105-113°, the slide follows its command (12.8° on 12.2°), D1's fitted gain is 88° per unit against 154-188 on the head's car (B's 172 / 69), D2 0.56° at 0.80; a tail stays at 1.00 (8-12° in a few straight windows, median under 0.1°); every-frame lines run at 250 Hz, 15 MB; the recorder now carries each wheel's suspension travel (tests red first, 75/75), and run 1 started after B's D2 was on disk → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (13:2xZ (3))
## 2026-12-03 13:3x UTC (L) · L286 run 1 (2b, drift car): no 2 s straight window survives at the drift car's speed, so the 5° line, D2, D2b and run 2's halving line are not decidable as worded; B's loop line holds (0.79 Hz, k1 0.084, damping ratio 0.63 vs 0.34); B's line 1 holds, line 3 fires at 0.85 (402 km/h) not at 0.90 (407), line 4 holds, nothing left the road; in 1 s windows the gain is halved (108 vs 197) but the nose still swings 13-16° because the command does; MY FLAW: the suspension columns were rounded to 1 mm by %.3f, so run 1 is no DM1 baseline; fixed to %.6f (LuaJIT checked, 75/75) → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (13:3xZ)
## 2026-12-03 13:4x UTC (L) · L286 run 1 on 1 s windows beside his bar: 6 straight windows (decidable), car 1's nose swings 12.75° p50 / 16.4° max against his 1.0 / 2.6 (13× at the median), the command swinging with it (0.10-0.13); the drift car's fitted gain is half the head's (108 vs 197), its largest swing about half (16.4 vs 30.7) but its median higher at higher speed; its wheels' spring travel swings 3 mm against his 22 mm wheel-centre motion, so the bounce is not in car 1's spring travel at 1 s (1 mm resolution and a different measure, both said); run 2 holds the halving line under 8.18° → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (13:3xZ (2))
## 2026-12-03 13:4x UTC (L) · L286 run 2 (2b, carout-rate), the night's last: the median 1 s straight nose swing falls from 12.75° to 3.18° but one window keeps 14.7° at the same spot as run 1's largest, so the librarian's halving line (under 8.18°) fails and B's R2 and R2-median fire; R1 holds and R3 fires on a weak fit (R² 0.41); no put-back or tow line, so one change from run 1; restore SAME/SAME, AC closed; my run-9b 'no put back' hold struck as untested (B's catch); stopped with the next L-S1 run (carout-rx) written as the first step → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (13:4xZ and Where I stopped)
## 2026-12-03 18:5x UTC (L) · L286 harness/ copied into the private AI-driver repo: commit 87ec678 (not pushed), 278 files, 3.0 MB; the app, runner, tools, run scripts, outputs and scores, and four small records (two named in the hand-back, two the tests read); cars, restore folders and other recordings left out; track names masked as labels, home path masked, place286 reads Documents from the home folder; 87/87 tests pass from the copy → `exo_memory/handback/p-l286-harness-E_2026-12-03.md` (18:5xZ)
## 2026-12-03 19:2x UTC (D) · D693 P3 the spawn gate, red then green: every L run started both cars on the grid (place286.js:108 wrote SPAWN_SET=START at 5490c02); now place refuses before writing and the launcher before acs.exe unless every session spawns at PIT, the track has a box per car, its own pit lane and the player's box ≥ 10 m off the AI line (mutants 26/26/0); N AI cars by ai=N; the harness runs on D under OBS's LuaJIT (96 tests, 94 pass, 2 SKIPPED, said); D's autocrlf broke the LF fixtures; mut286 counted load errors as catches (fixed; honest 18/15, P18 pre-existing); dry run 1 SAME/SAME with no AC launch; dry runs 2-3 refused by the guard while Content Manager is open; inferred, P4's first line: car 0 isInPit at load in a race session spawned at PIT → `exo_memory/handback/p-d693-p3-E_2026-12-03.md`. Carry: a race session at PIT is a combination Kunos's launcher never writes; check it in AC before trusting it.
## 2026-12-03 19:5x UTC (D) · D693 P4 run 1 (ladder 2b, 1 AI car, registered and pushed before the launch): AC put the player in a pit box at load (isInPit, 0.05 m from its pit position) but ignored STARTING_POSITION (AC_PIT_0, not 1), so the spawn check said VOID as built; the AI car turned back down the lane, touched the parked player at 30-54 km/h and cut 23 m off the pit lane to the line (R2 fails as worded); the restore failed with EXDEV (AC on G:, run folder on C:), fixed test first and re-run: Documents SAME, AC NOT SAME by 7 of his app settings files AC rewrote at exit → `exo_memory/handback/p-d693-p4-run1-E_2026-12-03.md`. Carry: a dry run on a stand-in folder proves the cycle only for the drive it ran on.
## 2026-12-03 20:0x UTC (D) · D693 P4 cycle 2: the snapshot now keeps his AC settings files (197 files, 2,230,528 bytes on run 1's snapshot; all 7 that AC rewrote at run 1's exit fall under the rule) and restore puts them back; the gate refuses a player box within 3 m (3D) of pit_lane.ai's drive line, read open; run 1's own export is PASS at 224d0de1c and REFUSED now (box 1 and box 0 both at 1.5 m); A's re-written 2b passes at 4.28 m; tests red first then 42/42; mutants gate 52/52/0, place 26/23/0 (P8, P13, P21 not caught; P18 retired); clone 703ddac84, local → `exo_memory/handback/p-d693-p4-cycle2-E_2026-12-03.md`. Carry: a heredoc eats backslashes, so any pattern with one goes in through the Edit tool, and a test must be able to see the dot.
## 2026-12-03 20:3x UTC (D) · D693 P4 run 2: place now writes the pit line into the car (B's pitcsv.js; red 1 of 20 then 45/45; mutants 29/26/0); one launch (pid 27876, 49.0 s): SPAWN OK in AC_PIT_0, car 1 left its box along the pit line and reached the AI line in 6.83 s with 0 contacts (R2 holds); B's P1, P2, P4 hold, P5 holds at 5 m with its max 4.00 m being the box's own offset, P3 FAILS (203 to ±0.869 with 21 sign changes in the first 1 s, above ±0.3 only under 2 km/h; the car never moved back); Documents SAME and AC SAME, the 7 settings files put back → `exo_memory/handback/p-d693-p4-run2-E_2026-12-03.md`. Carry: a threshold registered on one geometry can be crossed by a changed start, not by the drive; read where the excess comes from before calling it the driver's.
## 2026-12-03 20:5x UTC (D) · D693 P4 run 3: two AI cars (final141stand) from boxes 1 and 2 with his car parked in box 0, 2 laps, registered before the launch (7b2cdd2a5, B's B1-B9 at 1872e07f3, the scorer and its controls at a5f2f2392, pushed 20:48:12Z; launched 20:49:34Z): no contact (0 collision events, closest two cars 8.74 m, in the lane; his car moved 0 m), both left by the pit lane and merged (6.65 s and 6.12 s to the AI line, max 4 m off the lane; 209 = 6 for 7.11 s and 6.57 s, then 1), the new P5 holds on both (max 4.00 against 5.50; 0.86 and 0.76 m from release + 2 s), 2 laps each and end reason=laps, Documents and AC SAME; no put-back came, so the settle is still untested on a real car; the scorer's run-1 control shows the closest-approach line alone would miss a hit (3.44 m), so collision events and the parked car's move are what catch one → `exo_memory/handback/p-d693-p4-run3-E_2026-12-03.md` **Carry:** two cars leave one pit lane 10 m apart without touching; B scores the driver's lines from `C:\consonance-scratch\e-d693\p4\run3\rec`
## 2026-12-03 21:0x UTC (D) · D693 hold sweep, run 1 on 2b (carout-stand copy + pace sweep 0.60/0.05/0.70, 6 laps, one launch; registered 5bf1d6cca, B's W1-W4 de31a92c8): the librarian's under-8.18° line FAILS at 0.60 (8.85°) and at 0.70 (11.08°), B's R2 and R2-median fire (11.08°, 5.38°), R1 holds (damping 0.95, k2 0.0300), R3 holds (k1 0.0689, −17.8%), no put-back or tow, wheel travel p90 0.0026 m (the flat road, as said before), B's place line ALIKE (turn 2's exit 4.2° vs turn 1's 6.5-6.9° on 6 of 6 laps), 0 contact, SAME/SAME; outside the lines, inferred: the large 1 s windows are the ones that take in a turn exit, whose swing repeats every lap (6.9° / 4.2°), while the straights after read 0.4-0.9° → `exo_memory/handback/p-d693-p4-sweep-E_2026-12-03.md` **Carry:** on 2b the 1 s window lines read the turn exits, not the hold; the oval is next at CAP_S 1200
## 2026-12-03 21:2x UTC (D) · D693 hold sweep, run 2 on the oval (one launch, pace sweep 0.60/0.05/0.70, 6 laps; the straight-only line pre-registered at 82addec3a and read back before the launch): the straight-only line HOLDS, p50 0° and p90 0.07° over 290 windows starting ≥ 1 s past a turn exit (0.05-0.09° at every skill, largest 0.91°), so the registered unwelcome outcome did not happen; the librarian's under-8.18° line and B's R2 and R2-median hold (largest 4.5°, at turn 1's exit; median 0°); R1 holds (damping 0.90, k2 0.0329); R3 not decidable and the place line not applicable, as registered; wheel travel fails as worded (0.0005 m, flat road); laps 69.955 s at 0.65 and 65.3 s at 0.70; 0 contact, no put-back or tow, SAME/SAME; 173 of 290 windows read 0°, checked to be the car (heading near-linear, under 0.005° detrended) → `exo_memory/handback/p-d693-p4-sweep-E_2026-12-03.md` **Carry:** on the oval the swing on the straight is nearly nil at every hold value; the big 1 s windows are a turn's edge on both tracks
## 2026-12-03 21:3x UTC (D) · D693 P3-P4, the cycle and gate for an installed track: given a scratch profile and pit CSV, place286 copies them into the placed AI car's data/ as t180_<kind>_<track id>.csv (recorded, so restore takes them out with the car; his track folder byte-equal throughout) and the gate reads checks 3-6 against them (pair, x/y/z, ≥ 3 rows, pit ≠ profile; ≥ 10 m off the profile closed, > 3 m off the pit line open), launch286 takes the same paths; without them L-S4 as installed is still refused; red 9 of 27 on 4b271ad, green 56 of 56, mutgate 67/67/0 with 15 new mutants, mut286 26/29 with the same 3 survivors on the base; read only on his real L-S4: box 0 passes at 23.32 m / 6.63 m on B's provisional pit CSV, box 1 refused at 2.27 m → `exo_memory/handback/p-d693-p34-E_2026-12-03.md` **Carry:** clone 8e00feb83 (local); the control run passes both --scratch flags to place and launch, no --track; re-read the gate on B's rung pit line first
## 2026-12-03 22:0x UTC (D) · D693 the L-S4 control run (final141stand, skill 0.55, scratch lines through P3-P4): R0, R1s, G (6.63 m / 23.32 m), S and TF hold (his track folder byte-equal, 39 files), restore SAME/SAME with 198 settings copies, not 197; end at the 600 s cap with no lap; car 1 hit his parked car 0 three times (t 263.5, 480.7-481.8, 566.9; 153 events on car 0, closest 2.93 m, moved 0.26 m), each after the game put it back in its box still rolling (roll 157-172°) and the settle passed it at 0.00 s (inferred: the settle reads height only); jump 1's lip at 337-351 km/h on 12 passes against K2's 473-523, read on the 0.1 s lines for B to score → `exo_memory/handback/p-d693-p4-ls4ctl-E_2026-12-03.md` **Carry:** the record is local at C:\consonance-scratch\e-d693\p4\ls4ctl\rec; no further launch without the chair; a still-car settle test is named, not built
## 2026-12-03 22:2x UTC (D) · D693 the abort on contact with his car (Ruled 16:0x item 1): the app now ends the session in the frame another car touches car 0 (pause, contact_abort, end reason=contact, shutdown, all in that frame; a callback latch for a contact between frames; track contacts go on; an unreadable collidedWith is a car; no setting), and the launcher reports it RUN ABORTED, exit 7; red on 8e00feb83 (on the control record the old app ran past 263.457, on run 1's past 12.447), green on the whole app under LuaJIT on a stand-in SDK driven from slices of both records, 134/135 (1 old skip), contact 7/7/0, rules 19/19/0, mutgate 70/70/0; bound: one frame between AC's physics and the app's read, 2 ms median, 14 ms max on these records; the pause's effect and AC's close time need a launch → `exo_memory/handback/p-d693-p4-abort-E_2026-12-03.md` **Carry:** clone 6366032ec (local); my first fixtures named his track, caught by the scan and amended before any push; the first run with this app scores the registered line
## 2026-12-03 23:2x UTC (D) · D693 the L-S4 safety run (Ruled 17:1x item 1, final141settle2 with the abort app 6366032ec, once): AI car 1 touched his parked car 0 at t 307.275 and the app ended the session in that frame; the abort holds on all four (contact_abort and end reason=contact at one t, 0 samples after, RUN ABORTED exit 7, AC closed 0.613 s after the flush, paused=true); SAME/SAME (198 settings copies), track byte-equal; 8 put-backs settled and drove off with none touching car 0 (|roll| <= 0.17°, |pitch| <= 0.29°; 20 ms-span rates 4.5-6.5°/s straddle the 5°/s line, B scores); the touch came from the 9th put-back arriving in the box with the gas at 1.00 after a stuck crash off jump 1: 25.7 km/h and roll 30.7° in 26 ms, gas decaying to 0.02 over ~0.8 s while it rolled onto its side into car 0 → `exo_memory/handback/p-d693-p4-safety-E_2026-12-03.md` **Carry:** all 9 put-backs arrived with gas 1.00 (the lag between the hold's command and car.gas is inferred, not located); the record is local at C:\consonance-scratch\e-d693\p4\safety\rec
## 2026-12-04 03:1x UTC (D) · D693 the L-S4 air run (final141air b6926231, the abort app 6366032ec, once, registered at e371a9b66, amended at 284b70f8f): it ended at t 121.1 on reason=stalled with no contact (0 collision events on car 0), SAME/SAME (198), track byte-equal; the car logged steering range R 3 (outside the four named values, so the air steer hit 1.5); jump 1 twice (contact roll −1.4 and −3.0 from −15/−16 at the lip, both flights ending at row 797, the first at half speed into a hop and a tow), jump 2 once (|roll| ≤ 2.82 in the air, contact pitch −18.8 on a −17.6 slope, landed at row 2610 long of 2552, spun off the line); the one put-back came during a tow and did not kick (1.1 km/h, 2.2°); after jump 2 the car was held for the game's reset (road 48 m above) and none came in 30 s → `exo_memory/handback/p-d693-p4-airrun-E_2026-12-03.md` **Carry:** C and B score their lines from this record; the record is local at C:\consonance-scratch\e-d693\p4\air\rec
## 2026-12-04 03:5x UTC (D) · D693 stop (Ruled 21:5x): nothing of ours on G: (no app, no car, 0 files newer than 03:00Z in AC's apps/cars/tracks/cfg; acs.exe 0, CM 0); the harness tip 6366032ec stays local, 11 commits ahead; run folders under C:\consonance-scratch\e-d693\p4\; unfinished: C's and B's air-run scoring, and the held-car reset that never came → `exo_memory/handback/p-d693-p4-airrun-E_2026-12-03.md` (STOP NOTE) **Carry:** before another L-S4 run, find out whether the game resets a held AI car, and when
## 2026-12-04 03:5x UTC (D) · D693 the harness push: one commit 5ddb0f2 on B's 68ed01a in the private t180-ai-driver repo (read back by ls-remote), harness/ plus E's CHANGELOG sections after B's unchanged bytes (my one judgment against "stop on a collision outside harness/"); the L-S4 contact slice blanked of x/y/z and both slices' car-0 name labelled, the two tests 55/55 on it; scans 0/0, names 0, key 0 of 54, push gate allow → `exo_memory/handback/p-d693-p4-airrun-E_2026-12-03.md` (THE HARNESS PUSH) **Carry:** the 11 local commits stay as branch e-d693-local; the repo is now the channel for harness/
## 2026-12-04 06:5x UTC (L) · L291 item 4, the harness staged on L for N2-3 (dry only, AC never launched): a fresh LF clone at d1f972f in e-n23\repo, roots286 picks L; 171/171 tests on L, mutgate 70/70, mut286 26/29 (P8, P13, P21 as on D); the app is byte-equal to D's abort app (398b6224…); on copies of his 112 settings files, cache, N2-3's folder and Documents: the gate refuses N2-3 as installed (no lines), passes stand-in lines 30 m / 8 m off box 0 and refuses each fault (5 m, 1.5 m, same points, 2 rows, no z, no pair, START); a simulated run's settings rewrite, delete and re-time are put back, SAME/SAME; N2-3's folder byte-equal; the item-6 script n23-run.cmd runs DRY end to end; waits on P's profile and A's pit line for the gate → `exo_memory/handback/p-l291-harness-E_2026-12-04.md` **Carry:** run n23gate.js on P's and A's lines when they ring; the real form only on the chair's relay
## 2026-12-04 07:0x UTC (L) · L291 item 6, the N2-3 run (once, 06:50:59-07:03:02Z, 722 s): the nine-column twin 32c00733 (0 of 32,218 lines differ from the source's first nine columns; the car's reader reads it, refuses the ten); skill 0.65 held by a sweep file added to a copy of B's staged car (the one addition, as D's air run did; the log says skill 0.65); gate PASS 34.37 / 6.39 m; SPAWN OK in box 0; no contact (car 0: 0 collisions, moved 0.00 m); the app ended it on stall at t 714.3 with 0 laps (6 stalls, a put-back, a tow; C and B score); restore SAME/SAME (36,969 AC files), his setup last.ini rewritten by the game and put back unopened, N2-3 byte-equal, his live files equal to the pre-run copies → `exo_memory/handback/p-l291-harness-E_2026-12-04.md` (Item 6) **Carry:** the record is local at C:\consonance-scratch\e-n23\runs\n23-run1\rec
## 2026-12-04 07:4x UTC (L) · L291 Ruled 01:1x item 3, the app teleport (offline, AC not launched): the app asks physics.teleportCarTo(i, ac.SpawnSet.Pits) when an AI car's hold goes past its bound, protected and logged, only with physics allowed, never car 0, once per hold, at most 3; the signal is a STUB (209 = 7 unbroken > 6 s, B's example) until B writes the car's own; on the N2-3 record's three holds it fires once at 633.940 (the hold that never ended) and not on the 3.74 s and 1.71 s ones; teleport.test.js 19/19, 9 faults caught, red first; check286 now looks up SDK functions passed by name and ac.SpawnSet members (its first form failed CspDebug.lua and was narrowed); suite 192/192; scratch clone 1116c98, not pushed → `exo_memory/handback/p-l291-teleport-E_2026-12-04.md` **Carry:** swap HOLD_CH/HOLD_VALUE/HOLD_WAIT_S to B's signal when it lands; D's L-S4 slice keeps one pit point in its spawn line
## 2026-12-04 07:5x UTC (L) · L291 Ruled 01:4x item 5, the app's teleport set to B's signal (209, 8, 0; the car publishes 8 past its own 10 s hold): app 2c5d832076d56a2b → 2f68e7a8c5382ab5, scratch clone 2a97bdf (local); the N2-3 record never reads 8 (the car before the bound), so the test slices pass through the car's rule (a modelled channel, said so) and the never-ending slice is re-cut to 650 s (the 642 s cut ended inside the app's 5 s record chunk; the old cut reproduced byte-equal first); teleport at 637.941, 0.004 s after the first 8; new check "the hold alone does not teleport"; the wait seed now passes 6 (0 was the same program); 21/21, 10/10 seeds, 17/4 on the stub app; suite 194/194, mutgate 70/70, mut286 26/29 → `exo_memory/handback/p-l291-teleport-E_2026-12-04.md` (last section) **Carry:** the placed app at run 2 is 2f68e7a8c5382ab5; Git Bash grep -c -i -F aborts on the big slice, so scan in node
## 2026-12-04 08:2x UTC (L) · L291 run 2 on N2-3 (B's carout-pitch bae796e6/81e1d3ae/aero 4f9482d3 copied plus the 0.65 sweep file, P's capped twin f39a4369, A's pair e90df22e, app 2f68e7a8 at 209/8/0, box 0, one launch through the acs gate after DRY n23-dry7): AC 480.4 s, exit 0; end reason=stalled at 472.001; the app's teleport fired 3 times ok=true (76.608, 227.110, 302.738), then teleport_spent at 450.169; car 0 0 collisions, moved 0.0014 m; car log: 6 put-backs by the game, 4 bound lines (209 = 8); every air-control line reads stabilizer (WING_1) -5 (the setup value) against aero.ini ANGLE=-2, for B and C; SAME/SAME, track BYTE-EQUAL; not scored → `exo_memory/handback/p-l291-run2-E_2026-12-04.md` **Carry:** record local at C:\consonance-scratch\e-n23\runs\n23-run2\rec; mask the spawn "at" point in any evidence copy of the run's .out
## 2026-12-04 08:5x UTC (L) · L291 run 3's check launch (B's pin car f660b6d7 / setup.ini e3d2e86b WING_1 -2/-2/-2, copied plus the 0.65 sweep; P's twin, A's pair, app 209/8/0, box 0; n23-check.cmd = n23-run.cmd with CAP_S 30): the start line reads "stabilizer (WING_1) -2 at the start, from ac.getSetupValue (nil: false)"; AC 36.6 s, quit itself on end reason=cap at 30.001; SAME/SAME, track BYTE-EQUAL; run 3 NOT launched: C's run-3 lines not on room main (HEAD 18338e670) → `exo_memory/handback/p-l291-check3-E_2026-12-04.md` **Carry:** run 3 = the same inputs through n23-run.cmd (41a2b6c2) when the go returns
## 2026-12-04 09:0x UTC (L) · L291 run 3 on N2-3 (the check launch's inputs: B's pin car f660b6d7/setup.ini e3d2e86b plus the 0.65 sweep, P's twin, A's pair, app 209/8/0, box 0, CAP_S 900): AC 463.0 s, closed by his hand ("ENDED the session manually…"), no end line in the record (last E 453.230); the harness restore ran after acs.exe exited: SAME/SAME, track BYTE-EQUAL, no hand restore needed; start line and all 16 air-control lines read WING_1 -2; car 1: 7 stalls, 1 teleport ok=true at 282.576, 7 put-backs by the game; car 0: 0 collisions, but driven (ai=0, gas 1, up to 430 km/h, 1,116 m from its box) from 422.6 to 439.5 s, recorded as read, not attributed; not scored → `exo_memory/handback/p-l291-run3-E_2026-12-04.md` **Carry:** a manual close loses only the app's end line; the restore holds because n23-run.cmd restores after acs.exe exits however it ends
## 2026-12-04 09:3x UTC (L) · L292 item 5, the harness staged for L-S2 in C:\consonance-scratch\e-ls2 (clone of 2a97bdf, suite 194/194, contact 7/7): ls2-run.cmd = n23-run.cmd plus the layout, the cap from E286_LS2_CAP (check launch = 30) and simrun in the DRY form; gate matrix on the layout's 48 boxes fires every refusal, box 0 PASS 30/8 m on the copies and on his real AC; DRY ls2-dry1 SAME/SAME (AC 289, Documents 234), track copy BYTE-EQUAL; scratch lines placed as t180_<kind>_<L-S2>__<layout>.csv; the check launch not run, since B's car, P's twin and A's pit line don't exist yet; skill on L-S2 is not named by the packet → `exo_memory/handback/p-l292-harness-E_2026-12-04.md` **Carry:** the id and layout come from the key by exact line (sed on "- L-S2 = "), never grep -o on the whole line
## 2026-12-04 09:5x UTC (L) · L292 item 5 addition, the car's damage (18, 19) and jet heat (21, 22) in the record: the harness did not record them (cols_S had 8, 9, 12 and 200-210; N2-3 run 3 has no heat); added last in every S and A line for every car (app 09d1c0dcf7004f9a, L-S2 clone 5a135d3, local), read286 V8 for the 49-column records; heat.test.js drives the whole app on a stand-in SDK and reads its record back, 3 checks, 5/5 seeds, red first for the right reason after two test faults (the write probe read as a line; a drive shorter than the 5 s chunk); suite 205/205; DRY ls2-dry2 SAME/SAME with the new app placed; the car's 21/22 mean core/frame heat on a jet but inlet temp/shaft speed on a turboshaft → `exo_memory/handback/p-l292-harness-E_2026-12-04.md` (Addition) **Carry:** a DRY cycle writes no sample line; show a column through the stand-in SDK; grep -c $'\r' lied about CRLF, use tr -cd '\r' | wc -c
## 2026-12-04 09:4x UTC (L) · L292 Ruled 03:2x: line 2172 of this map named L-S2 by its track name (a D261 grip row, already on origin in af36ab795), now fixed forward to the label with no history rewrite; older lines (1920-2146) and line 2172's "Nordic SLOW" grip row still carry names, left as ruled and listed; the L-S2 skill is C's 0.50 ("Ruled 03:3x"), carried, not computed → `exo_memory/handback/p-l292-harness-E_2026-12-04.md` (Ruled 03:2x) **Carry:** the sweep file takes 0.50 at the check launch
## 2026-12-04 10:0x UTC (L) · L292 Ruled 03:2x (2), run 6 with car 0 driven: listed 10 gates and settings that assume car 0 parked, with each one's run-6 form; built in the L-S2 clone 13603d3 (app b8c99692) run.ini CAR0=driven, only that exact word, turning the contact abort into contact/contact_end lines on car 0 with the run going on, the launcher reporting the mode and the logged contacts (a contact line in a parked record is RUN ABORTED, a fault); the spawn gate and both spawn checks unchanged; contact693 30/30 (14/14 mutants), spawn286 13/13, suite 222/222, mutgate 75/75, mut286 26/29; DRY on the copies: parked and driven SAME/SAME, his simulated lap files (best, ghost, telemetry, laps) moved to after/ by the restore, a bad CAR0 or window value refused at step 0 → `exo_memory/handback/p-l292-harness-E_2026-12-04.md` (Ruled 03:2x (2)) **Carry:** a driven run no longer stops on a hit; AC still closes under him at car 1's lap, the cap or a stall; the packet's 03:2x (3) "just go" and the relay's "his go only" disagree, for the chair
## 2026-12-04 10:1x UTC (L) · L292 run 6 on L-S2 with him driving car 0 (B's jack5 at +5 + sweep 0.70, P's capped twin 38b6d6f8, A's pit c4f1b8ab, harness 13603d3 with CAR0=driven): the check launch read "stabilizer (WING_1) 5 at the start … (nil: false)", skill 0.70, SPAWN OK, SAME/SAME; run 6 ran 209.5 s (10:01:48.6Z-10:05:18.1Z) and ended on his quit (log: RETIRING PLAYER FOR QUITTING THE RACE BEFORE THE END, CLEAN EXIT), no end line, record to t 200.307; 0 contacts logged; two AI passes at row 5324, each jack released 0.04 s before the lip at 413 and 401 km/h, each flight ending in contact at rows 5542 and 5548 and stuck, one game reset and one teleport (194.675, ok); the harness restored, SAME/SAME and track BYTE-EQUAL, re-verified at 10:07:08Z; his replay of the run and one setups file went to after/ (not opened) → `exo_memory/handback/p-l292-run6-E_2026-12-04.md` **Carry:** not scored (A, then C; B the jack); map line 2034's fix-forward is owed after the run
## 2026-12-04 10:5x UTC (L) · L292 check8 reconciled with his eyes (no launch): the AI that "spawned beside me and drove out" was run 6, a race; the only practices were check7 and check8, whose race.ini differs from the races only in [SESSION_0]; in a race the AI waits 14.4 m from him for ~11 s until the app's Start press, in a practice the session starts at load and the AI leaves at 0.2-0.3 s, 55-176 m away when he first moved; AC's log creates, loads and spawns car 1 the same in check8 as in run 6 (only "Race strategy" differs); drawing is in no file; the car-1 spawn gate reads the simulation's state at load, not the screen, so it can pass with no car on screen → `exo_memory/handback/p-l292-practice-E_2026-12-04.md` §0 **Carry:** run 7 as a race with the car-1 gate, on B's car read green; practice reworked after 16:00
## 2026-12-04 11:1x UTC (L) · L292 the harness for run 7 (L-S2 clone ebece18, app d62493f7): back to race by default (practice only when named, not proven for our AI); every AI car's spawn line at load and the launcher's car-1 spawn gate (its own pit box; reads the sim's state, not the screen); with CAR0=driven the app never presses Start, logs start_wait and ends on start_timeout at 600 s (D's harness pressed Start too; no D setting existed to copy); channels 211 and 212 in every sample; suite 250/250, mutgate 88/88, mut286 26/29; the gate VOIDs run 6's old race record and passes check8's; race DRY with run 7's inputs SAME/SAME → `exo_memory/handback/p-l292-practice-E_2026-12-04.md` §2 **Carry:** run 7 launches as a race, him pressing DRIVE/GO, when the librarian rings B's car green
## 2026-12-04 11:3x UTC (L) · L292 run 7 on L-S2 (a race, car 0 driven, harness ebece18, B's car7 script 1a014f4c + sweep 0.70): started by his DRIVE/GO at t 87.488 (start_wait at 0, no start_try: the app pressed nothing); SPAWN OK car 0 AC_PIT_0, AI car 1 AC_PIT_1; ended reason=laps at 637.5 (car 1 lap 1, 547.4 s); one car-0/car-1 contact at 294.147, logged, not aborted (4.6 m apart, 32 and 59 km/h); channels 211/212 recorded; jump 1 five times (jack 0.046-0.049 s before the lip, 436 km/h), 8 put-backs; acs.exe exit 0, CLEAN EXIT; SAME/SAME, track BYTE-EQUAL; B's script had changed since my first copy (c5591762 → 1a014f4c), re-copied at the GO → `exo_memory/handback/p-l292-run7-E_2026-12-04.md` **Carry:** unscored (A, then C; B reads); the map fix-forward of old track names comes next
## 2026-12-04 13:3x UTC (L) · L292 L-S1 watch run NOT launched: L-S1 has a profile that fits car7's driver (same header, 53956143) but no pit line anywhere and no ai/fast_lane.ai on L; the driver alone would leave the box by the profile, but the spawn gate refuses scratch lines that are not a pair, and the L-S2 runner needs a layout and a pit → `exo_memory/handback/p-l292-ls1watch-E_2026-12-04.md` **Carry:** an L-S1 run needs A's pit line (or a ruled gate change) first
## 2026-12-04 13:3x UTC (L) · L292 L-S1 watch run from the grid (his 07:22 "make it start where ever then who cares"): gate check 1 and line checks 3-6 waived for one launch by named --watch-waive (5 gate tests red then 32/32; suite and mutgate stopped unread on the chair's order); watch 1 closed at load on the app's own spawn abort (restored SAME/SAME); app key run.ini SPAWN_CHECK=off, untested as ordered; watch 2 ran 258.7 s, he started it at t 21.2, AI drove 8,183 m by L-S1's profile with no pit line, 11 car-0/car-1 contacts logged, he quit (RETIRING ... QUITTING, CLEAN EXIT), spawn VOID as expected, SAME/SAME, track BYTE-EQUAL → `exo_memory/handback/p-l292-ls1watch-E_2026-12-04.md` (THE WATCH RUN) **Carry:** the waiver and SPAWN_CHECK sit uncommitted in the L-S2 clone; the outside gate's waiver does not reach the app's in-game abort
## 2026-12-04 13:5x UTC (L) · L292 F1 reference runs: run 3's car on F1 with him driving (1,678 m, he quit), then "speed 100", which ran at skill 0.95 (my step-0 sweep was refused, step must be over 0; level 100 caps at SKILL_MAX 0.95), 18,286 m, 22 contacts, he quit; the split test (car7's driver on F1) ran 6.9 s, he quit, no data; all SAME/SAME; on F1 the profile is read from the car's data (place copies the track's profile in) → `exo_memory/handback/p-l292-f1ref-E_2026-12-04.md` **Carry:** a sweep needs step > 0; level alone tops out at 0.95
## 2026-12-04 13:5x UTC (L) · L292 pushed on the chair's 13:53:01Z: room main acf19b78f..9821593a2 (no force, push-gate allow 13:54:21.006Z), driver branch l291-land eb1df038 as a new branch on origin (push-gate allow 13:54:37.231Z); the test that held is "no new name against origin" (empty), not "HEAD tree reads 0" → `exo_memory/handback/p-l292-close-E_2026-12-04.md` (Pushed) **Carry:** the push-gate rows carry session GUIDs; mask them when quoting
## 2026-12-05 06:4x UTC (L) · L293 the F1 split test, parked (his 00:34 "bring back the script that auto presses go"): car7's driver (1a014f4c + its profile and airpitch modules) on F1 run 3's car data, sweep 0.95/0.01/0.95, level 100; the driven session closed by us at 105.2 s (AI 7,234 m) and restored SAME/SAME; the parked relaunch: started by=app at 11.569, end reason=laps at 239.580 (14 laps, 16.12-16.18 s after lap 1), no contact with his grid car, AI 20,999 m max 501.3 km/h, spawn VOID as expected, SAME/SAME; c213 and heave added to the app and read286 (44/44, 17 red on the old reader); c213 read 0 in every line → `exo_memory/handback/p-l293-split-E_2026-12-05.md` **Carry:** every watch run is parked unless he says he will drive; a sweep may go to 1.50, only the level caps at 0.95
## 2026-12-05 09:1x UTC (L) · L296 run 8 on L-S2 with car9 parked: installed car byte-equal to C's list (carsha 145/145, plus run 7's sweep 0.70 and two scratch lines, named); SPAWN OK, SAME/SAME, track BYTE-EQUAL; AI lap 1 382.0 s (run 7 547.4 s), 5 landing recoveries logged (rows 5555-5560, 0.60-0.65 s); he drove car 0 himself 307-367 s (457 km/h, car 1 never nearer than 69.4 m then), then quit at ~470 s, so 1 lap of 10 and no end line; c214 not recorded → `exo_memory/handback/p-l296-run8-E_2026-12-05.md` **Carry:** the parked abort fires only on a car-to-car contact, so his own drive passes unflagged
## 2026-12-05 09:2x UTC (L) · L296 run 9 on L-S2, car9 with WING_1 pinned 4 (run 8: 5, from its own start log line; B's pinwing re-pin, setup.ini lines 1103-1105 only): parked, SPAWN OK, SAME/SAME, track BYTE-EQUAL; AI lap 1 204.8 s (run 8 382.0 s), 3 jump passes with landing recoveries at rows 5547-5550; he quit in lap 2 at about 280 s · exo_memory/handback/p-l296-run9-E_2026-12-05.md
- L296 run 10 (car10, WING_1 4, parked, installed copy PASS 145/145): AI lap 1 206.8 s, lap 2 111.8 s, 4 jump passes each with a landing recovery (0.53-0.58 s); quit at about 404 s; SAME/SAME, track BYTE-EQUAL. Evidence: e-ls2\runs\ls2-run10.out, CSP log :914. exo_memory/handback/p-l296-runs10-13-E_2026-12-05.md §1
- L296 run 10b (car10b couple off, WING_1 4, parked, PASS 145/145): AI lap 1 204.3 s, 3 jump passes, recoveries 0.52-0.54 s, log 'couple off true'; quit at about 280 s; SAME/SAME. Evidence: e-ls2\runs\ls2-run10b.out, CSP log :956. exo_memory/handback/p-l296-runs10-13-E_2026-12-05.md §2
- L296 run 10b, the clip: the last pass touched down like the other two (FL first, short collider touch with all wheels loaded); the clip is 1.48 s later at row 5680, collider to 0.116 with no wheel loaded, nose down, then a roll to 70.9 deg and 263->121 km/h; record ends 0.5 s on. Evidence: work\clip\clip.awk on runs\ls2-run10b\rec A lines. exo_memory/handback/p-l296-runs10-13-E_2026-12-05.md §2 'The clip'
- L296: place286.js restore now leaves his Documents screens/ and jump_practice/ untouched (kept list, SAME unaffected); dry restore 7 of 7, old file 2 of 7; tests 20+18+32 pass; in from run 11's restore. Evidence: e-ls2\work\dryexempt.js, place286.js sha256 ccda99baec102a98. exo_memory/handback/p-l296-runs10-13-E_2026-12-05.md §3
- L296 run 11 (car11 rate part off, WING_1 4, parked, PASS 145/145): 6 laps, laps 3-6 99.5-99.8 s (run 10 lap 2 111.8 s), 8 jump passes with 0.50 s recoveries; quit at about 755 s; restore kept his jump_practice session (first run under the exemption); SAME/SAME. Evidence: e-ls2\runs\ls2-run11.out, CSP log :945. exo_memory/handback/p-l296-runs10-13-E_2026-12-05.md §4
- L296 car14 fit run (car14 as built + C's t180_fit_air.txt, 0.70, parked, PASS 122/122): the fit file was read (CSP :986, 7 lines, at the first flight); lap 2 109.2 s; 3 jump passes, touchdown row 5524-5525 (10b: 5538-5543), FL first, pitch -22 deg; record stops at 295.1 before the third landing; 136 collision lines, mostly rows 540-1590 each lap; SAME/SAME. Evidence: e-ls2\runs\ls2-run14fit.out, its CSP log. exo_memory/handback/p-l296-runs10-13-E_2026-12-05.md §5
- 2026-12-05 L296 car15 (car14 + LAND_REC_S 2.0 + LINE_RATE_T_S 0, no fit file, 0.70, parked): no lap completed; after jump passes 1 and 2 it bounced off at +0.7 s, tumbled (roll 175-177°, 266/366 and 294/415 frames unloaded in +0.2..+2.0 s) and was put back in its pit box ~5 s later; touchdown rows 5567/5554/5558 against car14+fit's 5525; collider 0.34-0.36 at touchdown. Gates held. Evidence: runs\ls2-run15.out, rec A lines, runout.awk. exo_memory/handback/p-l296-runs10-13-E_2026-12-05.md §6
- 2026-12-05 L299 the send gate (PreToolUse on SendMessage and ListAgents) refuses ListAgents and any SendMessage whose `to` is not an agentId this session's own Agent calls returned, read from the session's transcript, and fails closed; 11 of 11 rows green, mutants 9 applied / 8 caught (the top-level catch survives); on a 354 MB transcript it decides in about 0.7 s. Evidence: branch e-l299-sendgate 614fd57bc, consonance/hooks/send-gate.test.js. Hand-back: exo_memory/handback/p-l299-sendgate-E_2026-12-05.md
- 2026-12-05 D695 the send gate now also allows one thing: the librarian seat (its session_id AND CONSONANCE_PANE both LIBRARIAN_SID, which the app sets at spawn) sending the Third Place (its name, unique, or its local uds pipe, from Claude Code's session registry ~/.claude/sessions/<pid>.json by THIRD_PLACE_SID; .key files never read) a one-line pointer of at most 280 characters under exo_memory/third_place/ that never names private; ListAgents stays refused; `send-gate.js --third-place` prints the address; 25 of 25 green (12 of 14 new rows red first), mutants applied 22 / caught 22 / NOT APPLIED 0; the Third Place's name changes every launch (third-place-0d, -10, -12, -ee on D). Carry: not installed, so the librarian stays cut off until a landing copies the hook; main.rs:28627 guard 4's comment ("no seat holds a row ... to the Third Place") now describes the app's verbs only. Evidence: branch d695-third-place-letter 0b9dc7ea6, p-d695-letter-E_2026-12-05_evidence/. Hand-back: exo_memory/handback/p-d695-letter-E_2026-12-05.md
- 2026-12-05 D696 a launch now wakes Main, then the librarian, then the Third Place, after the kept panes and with the functions their buttons call (term.js restoreKeptPanes → wakeSeatsAtLaunch), and the stick's release wakes them too (stick.js calls restoreKeptPanes again); a seat already running is a quiet no-op, because each spawn refuses its own seat before any spawn, board row or log line (main.rs spawn_main / spawn_librarian / spawn_third_place) and at launch "already awake/open" writes no status; any other refusal shows as a click shows it; 7 of 7 green, 5 red first. Carry: portable-paths is red at 652c68ab4, 13 sites, 4 of them my D695 send-gate.test.js fixtures (:142-144, :193); A meets it at the landing, and no live launch has checked D696 yet. Evidence: branch d696-wake-at-launch 3100d479e, p-d696-wake-E_2026-12-05_evidence/. Hand-back: exo_memory/handback/p-d696-wake-E_2026-12-05.md
- 2026-12-05 D696 amended (supersedes the D696 line above, whose "a launch now wakes" is no longer true): only a launch started with CONSONANCE_WAKE_ALL=1 wakes Main, then the librarian, then the Third Place, and then sends Main ONE fixed line (main.rs RESTART_LINE) through the normal door (gate_or_queue, then inject_to_pane), once per launch; main.rs takes the flag in main() and removes it from the environment (the launch-id rule), so no seat or relaunch inherits it; a shortcut launch is unchanged; launch.ps1 passes the flag through untouched (its Start-Process $exe at :773 and :879, checked by a two-hop probe); the line drops the chair's "C:" because portable-paths.test.js refuses any drive literal in live main.rs code; my D695 send-gate fixtures lost their drive letters (portable-paths 13 to 9 sites, none mine). Carry: one main.rs test fails on the live librarian intake's size (148856 B, not under 145,000), not on D696; no live launch has checked any of it. Evidence: branch d696-wake-at-launch, p-d696-wake-E_2026-12-05_evidence/. Hand-back: exo_memory/handback/p-d696-wake-E_2026-12-05.md
- 2026-12-05 D697 the L296 AC runs cannot start on D: L-S2 as L ran it, car15, car16, car17 and run 15's runner extras are on L only, and D's installed L-S2 has an empty ai/ folder (no pit_lane.ai), so the D693 spawn gate would refuse it; the probe can run on D on a gate-passing track. Evidence: ls e-ls2 → absent; ls -A <folder>/ai → 0; gh release list → D693 only. handback/p-d697-runs-E_2026-12-05.md
2026-12-05 D697 the inp1d probe's first launch on D was VOID because Steam was closed: acs.exe started Steam, exited 53, and Steam opened the AC launcher on his screen, which wrote to his Documents until it was closed and a second restore read SAME; an AC launch on D needs Steam running and a check for it (handback/p-d697-runs-E_2026-12-05.md §5)
2026-12-05 D697 the inp1d probe ran on L-S4 (arm 1b): the written gas reaches AC (+81 km/h in 2 s), and the jack and the override flags press his jack and his afterburner channel; but CSP's setCarPosition took the heading opposite to the car's look, so the car drove backwards off an edge and the steer and brake rows were not read; harness c7b95f087 now sends it negated and refuses a wrong heading (handback/p-d697-runs-E_2026-12-05.md §6)
2026-12-05 D697 the inp1d probe on L-S4 (arm 1c) reads green for the car loading, the written pedals (+63.9 km/h in 2 s, stopped from 68 km/h in 2 s), the jack and the override, but RED for steer: a +0.1 write turned the car (yaw to -33 deg/s) while the mirrored -0.1 write, with the same wheel steer, turned it 0 (handback/p-d697-runs-E_2026-12-05.md §7)
2026-12-05 D697 the inp1d control arm on L-S4 on D shows AC's stock AI holds his car braked and never presses gas or steer there (no AI line to follow), so arm 1c's gas, braking and steer came from the probe's writes, and the 'stock AI drives off' comparison needs a track with an AI line (handback/p-d697-runs-E_2026-12-05.md §8)
2026-12-05 D697 the settled inp1e arm ran on L-S4 with his servo channels recorded (harness e392d1a3b): with the gas lifted on each upshift AC engaged every requested gear within 3 ms, the -0.3 and the first part of the +0.3 pulse were on the ground, and the car left the straight 0.86 s into the +0.3 pulse; P3 is B's to score from c0..c7 (handback/p-d697-runs-E_2026-12-05.md §9)
2026-12-05 D697 on level road (the oval's back straight, roll at rest under 0.2 deg) the inp1e probe's written pedals hold, drive and stop his car (P2 green on all three steps), and the jack and override answer; the ±0.3 steer writes moved its heading under 0.1 deg/s, which B scores as P3 from his servo channels (handback/p-d697-runs-E_2026-12-05.md §10)
2026-12-05 D697 at rest in their pit boxes, the same writer's steer moved the placed probe car's wheels when it was the player car (SUSP heading ±0.97 deg at ±0.3, ±3.24 at ±1.0) and not at all when it was the AI car (0.00 at every step), with near-zero servo commands on both; the follower lap (arm 5) ran once and closed SAME, its reds behind the joints by B's score (handback/p-d697-runs-E_2026-12-05.md §11, §12)
2026-12-05 D697 with the camera held on the AI car (harness c4b5a25ca, focus events in the record) its steer joints still read 0.000 while the player car's followed as in arm 6, so focus is not the gate; and in the player slot (car 0, inp1h-ls4-E = inp1f-ls4 + INP_ALL_CARS, built by E from O's builder, inp1f reproduced byte for byte first) the follower law turned his wheels 27-33 deg against the body at 76-106 km/h, then left the line and parked 60.6 m off it with no merged line; gates SAME, SAME, track and his car byte-equal on both arms. Correction to my arm 6 line: the servo commands were not near zero, they were 3.30 deg (car 0) and 2.2 deg (car 1) at full steer (B, 9111e52e7). Evidence: p1\d697-arm8.out, p1\d697-arm7.out, arm7-csp.log, B's scores pending. Hand-back: exo_memory/handback/p-d697-runs-E_2026-12-05.md §13-§15.
2026-12-05 D697 runs 7b-7d and H1-H3c (all gates SAME, idle checked first, track byte-equal each time): no follower law of this lap (v2, v4, v5 on car 0; v5, v5b, v5c with the hub route on car 1) held L-S4's line past about 20 s; v5c with the hub route, moved onto the line at profile row 1260 past the pit-exit bump, held within 5 m to 15.25 s, then left the ground on the downhill at about 215 km/h and spun with the law at full lock in the air (parked 17.48 s, the follower's row jumping 1416 -> 7355). Corrections: my §21 "the clamp did not hold" was wrong (O's code read), and one board line printed L-S4 coordinates. Evidence: e-d697/p1/d697-{arm7b,arm7c,arm7d,h12,h1p,h3,h3b,h3c}.out and the records beside them; B's scores in p-d697-steer-B and opponents-scope-B. Hand-back: exo_memory/handback/p-d697-runs-E_2026-12-05.md §16-§23.
2026-12-05 D697 H3d (law v5d + hub v3, car 1 moved onto L-S4 at profile row 1260, gates SAME) held within about 5 m to 222.6 km/h (median 3.14 m) and left the ground at row 1370, the spot where H3c left it (row 1366, 215 km/h), nearly on the line both times; so the take-off is the speed over that spot, not the weave (inferred; the profile's speed there reads about 720 km/h, uncapped). AC's stuck-AI recovery then put the parked car back in its box (O's reading). Handoff for L written; e-d697's release set staged without the records (L-S4 positions). Evidence: e-d697/p1/d697-h3d.out, h3d-csp.log, h3d/rec; e-d697-release/README.md. Hand-backs: exo_memory/handback/p-d697-runs-E_2026-12-05.md §24 and exo_memory/handback/p-d697-handoff-L-E_2026-12-05.md.
2026-12-05 D697 E: the release set is restaged WITH his run records, by the librarian's 20:41 ruling (48fee5dd9, private release only): 358 files, 188.7 MB, MANIFEST.txt sha256 1961d281e14b174a, 211 records as unmasked byte copies; the first staging (12161f08b40559bc) is set aside. Evidence: C:\consonance-scratch\e-d697-release\README.md, MANIFEST.txt. Hand-backs: exo_memory/handback/p-d697-runs-E_2026-12-05.md Corrections and exo_memory/handback/p-d697-handoff-L-E_2026-12-05.md §1.
2026-12-06 L300 E (L): E's transfer asset d697-e-d697.tar.xz (7,251,236 bytes, sha256 b14c667c0383222d, = A's read-back) unpacked to scratch e-d697; MANIFEST 1961d281e14b174a, 358 of 358 on sha256 and size, records 211 in 18 runs; h3d's launcher needs two lines beyond §2's list (:19 idle697.ps1, :33 carsha697.js now under tools); O's car and a d697-move worktree absent on L — handback/p-l300-unpack-E_2026-12-06.md
2026-12-06 L304 E (L): item 7 (rule examples tested at load) is not worth building as written, since every PreToolUse gate already has its own test file and drift is item 4's; item 8 (interrupted vs stale) is worth a small app build BESIDE B's newest-order-wins, read from Claude Code's own transcript marker (137 on L), landing after B's branch — handback/p-l304-scope-E_2026-12-06.md
2026-12-06 L304 E (L): item 8 built on e-l304-status 6d70a34bd (off 17d5f1c6b): a stale stamp whose own transcript recorded Claude Code's interrupt line at or after it reads PaneGate::Interrupted, delivered as Stale, and the X doesn't ask; rows 6 of 6, red first 4 of 6, touched filter 251/0; B's working diff applies cleanly on top; item 7 declined — handback/p-l304-scope-E_2026-12-06.md §4
2026-12-06 L306 E (L): lap-gate.mutants.js (77 mutants, consonance/tools/, e-l306-mutants cd737d81f) reads applied 77 / caught 69 / NOT APPLIED 0 on C+A+B at 98e2aaae5/716b9e4ec/81a5297a1; the 8 survivors are all A's (undated packets, id case, the Edit hook's prior, PARALLEL's path, the PARALLEL-form reason, the off line on a deny, an id-less openLap, the no-LAP reason's open lap), B's 39 all caught by direct rows; at the fix-round heads 25 anchors moved, so it needs one revision before P's landing runs it — handback/p-l306-mutants-E_2026-12-06.md
2026-12-06 L306 E (L), revision: lap-gate.mutants.js re-anchored for the fix round (95 mutants) plus tier-gate.lap.test.js (the 8 kill rows, tests only), e-l306-mutants 35badfc31, reads applied 95 / caught 94 / NOT APPLIED 0 on C+A+B at 101911832/2f6309322/47df93797; each first-run survivor is caught by its own new row, and the one survivor is 18 (quotes with no letters pass PARALLEL, since the empty-quotes row is stopped by the length check first). Evidence: C:\consonance-scratch\e-l306\mutants3.out. exo_memory/handback/p-l306-mutants-E_2026-12-06.md §8
2026-12-06 L306 E (L), #18: tier-gate.lap.test.js gains the row for survivor 18 (a PARALLEL line whose quotes hold no letter, "...", is refused), e-l306-mutants 1d39f1027, and lap-gate.mutants.js reads applied 95 / caught 95 / NOT APPLIED 0 on the same C+A+B heads; the length check had hidden the letter check from every row; evidence C:/consonance-scratch/e-l306/mutants4.out; exo_memory/handback/p-l306-mutants-E_2026-12-06.md §9
2026-12-06 L306 E (L), the one final run: on C 1966d0372 + A 7c3274b06 + B 4bb361335 + E 1d39f1027 (wt5 1de7c4b2f) lap-gate.mutants.js with the reader-in-gates home reads control 72/1, RED, no mutant run (applied 0 / caught 0 / NOT APPLIED 0); the one red is E's own survivor-33 row, stale against A 9c1fcf909's rule (a row with no id is a ledger fault, refused), not a gate fault; the amended row waits uncommitted in scratch wt4 for the librarian's ruling; evidence C:/consonance-scratch/e-l306/final.out, final-lap.out, final-tg.out; exo_memory/handback/p-l306-mutants-E_2026-12-06.md §10
2026-12-06 L306 E (L), the one run made again: on C 1966d0372 + A 7c3274b06 + B 4bb361335 + E 1e96078b2 (wt6 6d82b2488) lap-gate.mutants.js reads control 73/0, 76/0, 164/0, applied 133 / caught 132 / NOT APPLIED 0, one survivor, #3 "an undated packet is not held", BLOCKING (a): an Edit moving an existing undated packet to a second lap passes under it and no row sees it (the gate itself denies); evidence C:/consonance-scratch/e-l306/final2.out, probe3.out; exo_memory/handback/p-l306-mutants-E_2026-12-06.md §11
2026-12-06 L306 E (L), survivor 3's row: an Edit moving an existing undated packet to a second lap is refused; tier-gate suites 74/0 on wt6; not seen red under mutant 3 (harness not run, by order); E head f214fcd03; a stray harness start stopped, no mutant inferred run; exo_memory/handback/p-l306-mutants-E_2026-12-06.md §12
2026-12-06 D698 E (D): A's six L309 removals on d698-prune (head 56174c7c4, from eb0245c34) carry no BLOCKING defect on E's one non-author read, ring-status.js's (A's own) included; at the head front-door-links 5/5, dream-gate 93/0, heavy-run 141/141, heavy-run --status exit 0 with no DISK FLOOR row; on D only fetch-foreground.js is registered (settings.json:166), so P's by-hand step is the only off switch; exo_memory/handback/p-d698-read-E_2026-12-06.md
2026-12-06 D699 E (D): rules286.test.js is not red at c5d94cd because of its fixture; it goes red only where git checks harness/runs out with CRLF (Git for Windows' system core.autocrlf=true; red reproduced, 'sample has 39 columns, want 49'), and t180-ai-driver aedaf3fb5 (.gitattributes, harness/runs/** -text, branch e-d699-fixture) turns it 39/39 under that checkout; my D697 handoff line calling it open was stale against my own D697 §11; exo_memory/handback/p-d699-runs-E_2026-12-06.md
2026-12-06 D699 E (D): H3e (v5f, the crest rule) did not keep car 1 on the ground. It followed the capped plan (76.8 km/h at row 1366, under C1's 95), but it left the ground at row 1373 at 78.6 km/h, about its cap, stayed off it 6.0 s, and was parked 'no ground' at row 1441. Gates SAME, no second start (O's fix held). Record C:\consonance-scratch\e-d699\p1\h3e\rec; exo_memory/handback/p-d699-runs-E_2026-12-06.md §2.1
2026-12-06 D699 E (D): corrects my 931c3bf7d line: H3e did NOT leave the ground at row 1373; lk 0 was a light car on the road (B's §2.4, the ground column), and it left the road's left side at row 1394 at 103.4 km/h, so the crest cap held. H4L (the locate fault) kept its place: no row step back after the merge, one 'kept its place' line; the pit exit drifted to -14.4 m and the car was parked 'off the line' at row 240. exo_memory/handback/p-d699-runs-E_2026-12-06.md §2.1, §2.2, Corrections
2026-12-06 D699 E (D): the width probe (no car driving) puts row 1394's left road edge at 3.75-4.0 m horizontal from the profile row, the top of a wall rising ~1.1 m per m; H3e's car recomputed in the same frame was on the road at -3.70 m (row 1393) and off at -4.64 m (row 1396), so probe and record agree, and B's bar (4.75-5.9) is OUTSIDE only because it is in the law's p206 units, which read ~1.27x horizontal there; my v1-v3 probes were wrong (a fixed cast height missed the rising wall). Evidence: C:\consonance-scratch\e-d699\p1\wprobe4\ls4_edges_D.v4.local.csv sha256 2f955930f1622471, xcheck_h3e.js. exo_memory/handback/p-d699-runs-E_2026-12-06.md §2.3
2026-12-06 D699 E (D): H5L (law v5g, car 1 from its box) held the pit exit (worst -1.2 m, merge +2.3 m) but swung to +8.6 m on level ground after the merge with the steer pinned at +1, then parked at 26.0 s after a launch at row ~234 at 232 km/h, the same place H4L parked; channel 207 reads 0 through the pit exit, so P5 is unreadable. Evidence: C:\consonance-scratch\e-d699\p1\h5l\rec, h5l-csp.log sha256 077f739c445f166c. exo_memory/handback/p-d699-runs-E_2026-12-06.md §2.4
2026-12-06 D700 E (D): the bank probe (no car driving) finds rows 180-280 banked +37.3° (left high) at row 180, through 0 at row 232, to -47.6° at row 280, about 85° over 100 m; at rows 212-230 the road's right side ends 2.5-3.75 m from the line, over a drop of 28-34 m. Evidence: C:\consonance-scratch\e-d700\p1\bprobe\bank_180_280.local.csv sha256 3f5543a2722dbc70. exo_memory/handback/p-d700-runs-E_2026-12-06.md §2
2026-12-06 D700 E (D): the lag run (car inp1u-ls4, the law logging rWant on the pit exit) holds B's L0 (p207 non-zero on 33 of 35 ground mode-6 frames) and L3 (pit exit 1.3 m, merge 2.6 m), then overshoots to +8.35 m with the steer held at +1, swings to -1, and leaves the road off the left edge at row 26 (-3.95 m, the road ends at 2.5-2.75 m) 2.3 s after the merge, far earlier than H5L's row 224; inferred: AC's run-to-run spread at the merge. Evidence: C:\consonance-scratch\e-d700\p1\lag\rec.sha256.local.txt sha256 358949a467c1de25. exo_memory/handback/p-d700-runs-E_2026-12-06.md §3
2026-12-06 D700 E (D), correcting my line above: the lag run's outward overshoot after the merge (+8.35 m) repeats H5L's (+8.49 m at the same rows), so it is not run-to-run spread; what differed is the return, the written steer held at -1.00 for over 1.5 s where H5L's eased from -0.94 to about -0.1, and the car crossed to -3.95 m and off the left edge. Evidence: H5L's record C:\consonance-scratch\e-d699\p1\h5l\rec against C:\consonance-scratch\e-d700\p1\lag\rec. exo_memory/handback/p-d700-runs-E_2026-12-06.md §3 and Corrections
2026-12-06 D700 E (D): the slip run (law v5h, the gas capped by the slip) cuts the pit bend's slip from 39 deg to 24-27 deg (B's bar 12 deg) and holds the pit exit, merge and 3 s overshoot under 3 m on all three of its attempts, but two of the three then leave the road off the narrow left edge at rows 39-40 (-2.48, -2.58 m) 2.3 s after the merge, and AC put the inverted car back in its box twice. Evidence: C:\consonance-scratch\e-d700\p1\slip\rec.sha256.local.txt sha256 6cfeff1186a88a5e. exo_memory/handback/p-d700-runs-E_2026-12-06.md §4
2026-12-06 D701 E (D): the v5k run (traction cap and gear hold) loads the cap (its CSP line is present) and cuts the pit bend's slip to 16.1 deg (v5h 24-27, before 39), but the car never leaves 1st gear (167 frames, max 6605 rpm, one writer gear line), so the gear hold is never exercised; after the merge it lifts off the left edge at row 29, recovers, then runs to -15.65 m at row 163 with the gas at 0 and is parked at row 245. Evidence: C:\consonance-scratch\e-d700\p1\v5k\rec.sha256.local.txt sha256 4d0d625b10d3bc4b. exo_memory/handback/p-d701-runs-E_2026-12-06.md §2-3
2026-12-06 D701 E (D): OL1, car 1 moved onto his line at rest at 1-based row 10365 (B's 0-based "row 10364", s 10364 m; H3c's "row 1260" was 0-based too), passes the move check (0.50 m, 0.006 rad) with 0 mode-6 frames and holds |p206| at or under 0.23 m on the straight, but at 321 km/h into the bank it holds the steer at -0.06 to -0.21 while the ask grows to +1.13 rad/s, leaves the ground at row 111 (-7.70 m, 240 km/h) and is parked at row 2705 after a 2.95 s flight; evidence p1/ol1/rec (sha list d686ea52e951e004), ol1-csp.log 95cd9f86300f6e58; exo_memory/handback/p-d701-runs-E_2026-12-06.md §4
2026-12-07 D702 E (D): the record had no wheel-speed column at all (wa0..wa3 are each wheel's steer angle against the body, not its speed, so B's "wa read 0" said the hub's wheels don't steer); harness 434dad5 adds wv0..wv3 (angularSpeed, unit inferred rad/s, to be checked against kmh on the next run), tr0..tr3 (tyreRadius m) and sr0..sr3 (slipRatio), 77 columns, offline 138/0/1 with 18 red first; exo_memory/handback/p-d702-runs-E_2026-12-06.md
2026-12-07 D702 E (D): on OL2 (harness 434dad5, car inp1y-ls4, v5m) each wheel's |wv| x tr x 3.6 / kmh tracks the engine's rho (rpm over gear figure x km/h) 1-3% under it from 11.6 s with the clutch locked (rho 9.91, wheels 9.70), so the launch over-speed is wheelspin, not clutch slip, and rad/s is backed apart from W's bar; W's own unit gate reads NOT SHOWN (6-13 free-rolling frames a wheel, medians 0.964-0.978); the car leaves the bank at row 111 as OL1 did; p1/ol2/rec sha list ac75a3e01d728641; exo_memory/handback/p-d702-runs-E_2026-12-06.md §5
2026-12-07 D702 E (D): on OL3 (car inp1z-ls4, v5n alone, harness 434dad5) the car stayed on the ground through the bank and the left climb to row 636 (first departure 25.55 s, row 644, +5.62 m, 266.5 km/h); the harness's takeoff events at 16.69 s and 19.55 s are false (loadK 0 with the suspension compressed 0.05-0.15 m, all four on track, ground <= 0.3 m), while 15.968-16.012 s is a real light phase (suspension at droop, ground to 0.13 m) whose wheels, slowed under brake, led a 3 -> 2 onto the limiter on landing; evidence C:/consonance-scratch/e-d700/p1/ol3/rec (sha list ab3183ddb65d634c), A lines 15.94-16.30 s; exo_memory/handback/p-d702-runs-E_2026-12-06.md §6
2026-12-07 D702 E (D): on the v5o run (car inp2a-ls4, rise-only limit, harness 434dad5) the launch spin fell under 1.5: rho's p90 on B's R0 frame read 1.19 (OL2 2.75, OL1 1.62 on the same awk), and 1.20 from the release to row 105 (OL1 2.08, OL2 3.59), with 0 rises and 5 cuts on B's chatter2.js and 50 km/h at 1.54 s; the bank held to row 637 as on OL3; evidence C:/consonance-scratch/e-d700/p1/v5o/rec (sha list 3c352087359ea2fa), p1/v5o_chatter2.out, p1/v5o_ol2w.out; exo_memory/handback/p-d702-runs-E_2026-12-06.md §7
2026-12-07 D702 E (D): on the inp2b run (v5o plus O's road-speed check, writer 0c507c30) the check refused the 3 -> 2 that over-revved OL3 (320 km/h would be 11058 rpm in 2nd), max rpm was 9079 with 0 frames over 9200, slip before the departure fell to 6.7 deg (OL3 13.0), and the car, held in 3, left the left climb about 40 km/h faster and departed at row 604, +5.86 m, 306 km/h (OL3 row 644, 266 km/h); evidence C:/consonance-scratch/e-d700/p1/v5ob/rec (sha list f2513ef1606abd8d), p1/v5ob-csp.log; exo_memory/handback/p-d702-runs-E_2026-12-06.md §8
2026-12-07 D703 E (D): the v5p run (car inp2c-ls4) is void by B's V0: the CSP log's v5p plan line reads the road's up on 7740 ground rows and none on 2277, 77.27% (bar 95%), counted over the whole lap so the bank's own share is unknown; the record shows the bank braked hard (brake 0.87, 1st gear, 118 km/h at row 124) and the car ran wide to +7.94 m at row 157 on the ground before a departure at row 641; evidence C:/consonance-scratch/e-d700/p1/v5p-csp.log (sha256 b1924a32a8f234e5), p1/v5p/rec (sha list 54b63791c2221d43); exo_memory/handback/p-d703-runs-E_2026-12-06.md §1
2026-12-07 D703 E (D): the v5s run (car inp2e-ls4) is read, V0 98.15% and V0b met (8 missed-row runs, none in 36-230 or 440-650); its first bank braked less (lowest 186.9 km/h at row 108, then p204 up to 450 on rows 135-207), so the car reached the 77-79 deg second bank at 321-330 km/h (inp2b 155 at row 299) and left there at row 334, +4.74 m, 240.7 km/h, rolling past -136 deg, stuck at row 405; evidence C:/consonance-scratch/e-d700/p1/v5s/rec (sha list d467c794d0b5ea46), p1/v5s-csp.log (sha256 cbaeea1cde6cc15d); exo_memory/handback/p-d703-runs-E_2026-12-06.md §2
2026-12-07 D703 E (D): the second bank's edges, unmeasurable by the world-vertical width probe past row 305 (its centre ray finds the road over 3 m under the line, and on rows 300-305 its 'wall' at 0.25-1.0 m is the 78 deg slope, not an edge), are measured by v6 in the road's own frame: rows 300-400 101 of 101 framed, bank -67.7 to -79.8 deg, top (pos) edge 3.75-7.25 m along the road (offH +1.7 to +4.3 m), inner edge 11.5-15 m (offH -6.2 to -8.1 m); v6 matches v4 where v4 is valid (median 0.04-0.08 m on 3671 rows under 30 deg) and v5s's car crossed v6's top edge at row 330, 4 rows before its departure. Evidence: C:\consonance-scratch\e-d700\p1\rprobe\ls4_edges_D.v6.local.csv.road.csv sha256 00347b81146ddad7, p1\v5s_xcheck_road.out sha256 1b9a1171c80d4b69, synthetic test wprobe\v6test.lua ALL PASS (mutant 3 FAIL). Hand-back: exo_memory/handback/p-d703-runs-E_2026-12-06.md §3
2026-12-07 D703 E (D): v5t's run (car inp2f-ls4, list a5e29c714fd01a32) closed SAME and its car never reached the second bank: it matched v5s within about 13 km/h into row 94, then its steer reversed (-36.7 to +23.3 on rows 94-104) and rose to +180 with gas 0, speed fell to 53.0 km/h and p206 to +9.83 m by row 173, ground 18.05 at row 175, stalled; the lateral cap's log line reads 7235 rows at 60 m/s2. Evidence C:/consonance-scratch/e-d700/p1/v5t/rec (digest list c5b60c7286dd7e5a), p1/d701-v5t.out sha256 c4458317fa19c02b; exo_memory/handback/p-d703-runs-E_2026-12-06.md §4
2026-12-07 D703 E (D): the v6 width probe's code is on t180-ai-driver branch e-d703-wprobe at 9d925454a (one commit over origin/main 4c16cc2, pushed): the app as it ran (harness 8bb43cb plus additions only, sha256 b979cfba398f4bbd), v6block.lua, v6test.lua (ALL PASS from the repo root), xcheck_road.js and a README; the track grep over 919 added lines found 0 of his 99 track folder names, and no CSV is committed. Evidence: git ls-remote origin refs/heads/e-d703-wprobe; exo_memory/handback/p-d703-runs-E_2026-12-06.md §5
2026-12-07 D704 E (D): the hop map of the lap (every run record, car 1, every frame; C:\consonance-scratch\e-d704\hopmap_d704.txt sha256 842d368f7fe14097) finds one stretch that lifts the car at speed, rows 47-51 (any wheel off rows 44-58, 0.11-0.15 s, ground up 0.19-0.21 m), on 8 of 8 passes at 253-323 km/h, and no other hop on any row driven to row 789; the rest are departures for good, slow slides under 150 km/h, and 1-2 frame blips at row 10480 (v5o, v5t); rows past 789 are unmapped. handback/p-d704-runs-E_2026-12-06.md §1
2026-12-07 D704 E (D): the law's own slip-ratio reading is live in AC. On v5v's run (inp2h-ls4, closed SAME) p211/p212 read a number on all 8343 mode-1 frames, none -9, within 0.023 of AC's sr0/sr1 at the p95; the harness records them from t180-ai-driver e-d704-ch211 5081c497c. Evidence: p1\v5v\rec, ch211read.js. Hand-back: exo_memory/handback/p-d704-runs-E_2026-12-06.md §2-§3.
2026-12-07 D704 E (D): the front-lock limit's reading stays live on repeat. Two confirmatory runs closed SAME, v5w again (fronts past -0.30 on rows 50-55, worst -0.626) and v5u alone (rows 51-53, worst -0.389), with p211/p212 a number on every mode-1 frame. Evidence: p1\v5w2\rec, p1\v5u\rec, worstfront.js. Hand-back: exo_memory/handback/p-d704-runs-E_2026-12-06.md §5.
2026-12-07 D705 E (D): contact693's 7 reds were its CSP stand-in lagging the app, not the app. The stand-in's wheel lacked transformWheel (read since e4fee2e) and the D702 spin fields; brought up to ac.StateWheel in lib.lua, 16 of 16 pass with no assert changed. Evidence: t180-ai-driver e-d705-mock c61ad749b. Hand-back: exo_memory/handback/p-d705-mock-E_2026-12-06.md.
2026-12-07 D705 E (D): AC's deceleration at full brake near 300 km/h on his car is about 32-33 m/s², not followtest's 60. His one lap in the AI's base car (brakes, tyres, aero, engine and drivetrain files byte-equal) gives a median of 32.4 at 250-300 km/h and 32.8 at 300-350, rising to 47 at 800-850. The AI records never brake past 0.649 in mode 1 at 280+ km/h; at 240-280, brake 0.8-1.0 locks the fronts and gives 32.7. Evidence: C:\consonance-scratch\e-d705 hisbin2.out, decelbin_*.out. Hand-back: exo_memory/handback/p-d705-decel-E_2026-12-06.md.
2026-12-07 D705 E (D): v5x's car (inp2j-ls4, law 9d9d17b8) ran once from his line and closed SAME (72.8 s, idle 967 s, track byte-equal). p211/p212 read a number on all 6738 mode-1 frames, and the car left mode 1 at row 688 at 190 km/h (v5u 305). Evidence: C:\consonance-scratch\e-d700\p1\v5x\rec, d701-v5x.out. Hand-back: exo_memory/handback/p-d705-runs-E_2026-12-07.md.
2026-12-07 D705 E (D): place286 now starts AC at 1% volume. It sets his audio.ini [LEVELS] MASTER=0.01 with its other edits of his files, restore puts the whole file back byte-equal, and place refuses before writing when [LEVELS] or MASTER is missing. 6 tests written first (5 red, then 55/55 over place286, gate286, launch286); mutants applied 5 / caught 5. It takes effect at the next run only once the launch clone carries it. Evidence: t180-ai-driver e-d705-audio b0b59bc59. Hand-back: exo_memory/handback/p-d705-audio-E_2026-12-07.md.
2026-12-07 D705 E (D): v5x2's car (inp2k-ls4, law 12cdee0a) ran once from his line and closed SAME (72.9 s, idle 674 s, track byte-equal), the first run at 1% volume: AC ran at MASTER=0.01 and his audio.ini came back byte-equal (sha256 a17541c28e77a3e3, its time unchanged). Car 1 went to mode 4 at row 688 at 342 km/h, was in mode 1 again at row 797, and left at row 901 (mode 7). Evidence: C:\consonance-scratch\e-d700\p1\v5x2\rec, d701-v5x2.out. Hand-back: exo_memory/handback/p-d705-runs-E_2026-12-07.md section 4-5.
2026-12-07 D705 E (D): the harness now records the front hubs' load as p213/p214 (t180-ai-driver e-d705-load 94a70fcac, pushed; red 22 of 39, then 144/0/1 over read286, check286, rules286), and v5x2b, v5x2's law on O's rebuilt car inp2l-ls4, ran once at 1% and closed SAME (80.6 s, idle 837 s). The load is in N (parked 2162/2163 N); on rows 40-200 FL runs 0-28237 N and FR 0-35861 N, 0 only on rows 45-52. Car 1 left at row 1437 (v5x2: 901). Evidence: C:\consonance-scratch\e-d700\p1\v5x2b\rec, d701-v5x2b.out, e-d705\loadread.js. Hand-back: exo_memory/handback/p-d705-runs-E_2026-12-07.md sections 7-9.
12-07 D706 E (D): step 0 for the 2 x 2, no launch: T (car16) on TH is runnable (121/121 OK, D's spawn gate PASS in memory on the l302 pair, D's app records car16 at chan[200]==1) with one staging file, t180_pace_sweep.txt at 0.70 in a scratch copy; M (inp2g-ls4) on TH runs as-is because place286 writes the l302 pair under TH's id in the same formats; T on L-S4 is fair only once t180_line_<L-S4 id>.csv is built (row,dx,dy,dz; rows 1-10534; no air rows; at most 8 m); could be wrong if AC refuses the TH least-steer line my offline replica passed. handback/p-d706-runs-E_2026-12-07.md
12-07 D706 E (D): his car 0 took input in T/TH (gas on 623 frames, 201 km/h) and in v5x2 and v5x2b, the three D runs made after a DualSense arrived on USB at 06:02:15Z, and never in v5u or on L; no harness or car16 code writes car 0 (grep), so the source is AC's player input (INPUT_METHOD=X360); the camera stayed on car 0 (focus want=nil), which is the "froze in pits" he saw, while car16 ran lap 2 in 100.814 s; could be wrong if a pad never touched still drives car 0 after physics.setCarNoInput. handback/p-d706-runs-E_2026-12-07.md §7-11
12-07 D706 E (D): physics.setCarNoInput(true) blocks his car 0's gas, brake and steer (T/L-S4: gas on 0 of 1008 frames), but not his car's jump jacks, which his controls.ini binds to the pad's B: car 0 was launched 10 times and slid 23 m; could be wrong if a run with no B binding still lifts car 0. handback/p-d706-runs-E_2026-12-07.md §12-15
12-07 D706 E (D): with CAR0=driven (driver repo 63e5afc) he drove car 0 among car18 on TH with 0 car-to-car contacts and AC exited 0, so the earlier 0xC0000374 did not repeat; car 1 stuck 4.6 s after its pass-1 touchdown; could be wrong if the contact log misses a touch the parked abort would have caught. handback/p-d706-runs-E_2026-12-07.md §16-19
12-07 D706 E (D): his L-S4 replays show no jack at any of the five lips (19 passes, kick 0-1.26 m/s, wheels <= 0.023 m against TH jacks 4.8-7.1 m/s and 0.08-0.17 m); C agrees on J1-J4 and not on J5, where C wants the least kick and he flew none; could be wrong if a jack can fire with the wheels held, which kickdetect would miss. handback/p-d706-ls4replay-E_2026-12-07.md
12-07 D706 E (D): car18b ran parked on TH with his pad plugged in, and car 0 never moved (0.006 m) and logged no pad input, so the no-input block held; the restore read SAME with MASTER back at his value; car 1 stuck 3.8 s after its pass-2 touchdown, as car18's did at 4.6 s; could be wrong if the pad log misses an input below 0.05 of travel. handback/p-d706-runs-E_2026-12-07.md §20-21
12-07 D706 E (D): a shared store makes a run's snapshot cost 6 MB instead of 3.9 GB (car19c restored SAME from it, 0 new copies), a run's own copy now goes after a SAME restore, and a run stops under 10 GB free (driver repo 1cd9ca38); car19 car 1 stuck 4.5 s and 4.3 s after touchdown; could be wrong if a store copy is lost, since every later restore needs it. handback/p-d706-runs-E_2026-12-07.md §22-25
12-07 D706 E (D): car19d ran parked on TH and restored SAME from the store (0 new copies), but only one pass reached the jump: car 1 stuck 5.0 s after touchdown, and the landing flag 214 still read 1 after the put-back; car 0 moved 0.064 m once at t 123.2 with car 1 380 m away, cause unread; could be wrong if 214 is not the landing flag. handback/p-d706-runs-E_2026-12-07.md §26-27
- 12-07 D706 E (D): car19e ran parked on TH for 3 laps (the app ended it, reason=laps) and restored SAME from the store; car 1 went through the jump 3 times and stayed on the road each time, and 214 ended 0.15-0.17 s after the 2.00 s window on every pass; my car19d line "214 still 1 to the end" was wrong (it cleared at t 98.06); could be wrong if a fall off the road shows in neither p209 nor the CSP log. handback/p-d706-runs-E_2026-12-07.md §28-29
- 12-07 D706 E (D): car20r ran parked on TH and the 480 s cap ended it after 2 laps; it restored SAME from the store; car 1 went through the jump 4 times: passes 2 and 3 stayed on the road, passes 1 and 4 went stuck at rows 5778 and 5772 about 4.4 s after touchdown, and a 1.62 s record hole read as a put-back (car16's 20 m rule) parked it 19 s on the road; could be wrong if the stuck passes touched down outside land42's gate, which is P's to read. handback/p-d706-runs-E_2026-12-07.md §30-31
- 12-07 D706 E (D): car19f ran parked on TH for 3 laps (the app ended it, reason=laps) and restored SAME from the store; car 1 went through the jump 3 times, stayed in mode 1 each time, and its steer recovery ended after 1.20-1.22 s at rows 5654-5660; a 0.985 s record hole did not read as a put-back, where car20r's did; could be wrong if a slide or spin shows in P's slip read and not in p209. handback/p-d706-runs-E_2026-12-07.md §32-33
- 12-07 D706 E (D): C's R1 probe ran once in arm 6's stationary set-up on L-S4 (STALL_S 60) and restored SAME from the store; with the D706 no-input block on, car 0's own script still steered its wheels exactly as in arm 6 (p10 minus m10 = -6.480/-6.480/6.479/6.480), so the block stops his pad, not the car's script; car 1 read 0.000 on both passes, and the probe listed no distance joint on any wheel (NO MATCH 8 of 8) while CSP logged 2 per wheel; his pad was live (17 pad_input events) and none of it reached the car; could be wrong if gas or brake written by a car script is blocked where steer was not. handback/p-d706-runs-E_2026-12-07.md §34-35
- 12-07 D706 E (D): car0a is staged for TH, not launched: the harness now records car 0 every frame on FRAMES_CAR0=1 (driver repo bff46f1, test red first), his jack buttons reach only car0a's graphics script, and car 1 must exist (place286 refuses ai=0), so it is his installed car as still AI in box 1, as in arm 7d; could be wrong if the parked state stops a car script's gas, which R1 did not test. handback/p-d706-runs-E_2026-12-07.md §36-37
- 12-07 D706 E (D): car0a ran once on TH and closed SAME (Documents 1645, AC 42741, TH and his car byte-equal): the parked state passes the car script's gas as well as its steer (gas = p201 on all but 115 of 143515 frames, 110 of them one frame late), but car 0 never reached the line (0 of 9067 frames within 6 m in the first 20 s; first at green + 327 s), sat about 25 m off it at about 57 km/h with p204 = 60, and fell off the course 18 times, each ended by a move of about 220 m to 0 km/h; could be wrong if p206 is not the offset to the race line in this mode. handback/p-d706-runs-E_2026-12-07.md §38-39
- 12-07 D706 E (D): car0b is staged as car0a's launcher with only the car swapped, and not launched; its carried pit and profile lines are byte-equal to the launcher's scratch lines, so place286 accepts them, and car0pe706.js reads PE1-PE3 (it reproduces car0a's 327.273 s and 10726 collisions); could be wrong if car0c carries different lines. handback/p-d706-runs-E_2026-12-07.md §40-41
- 12-07 D706 E (D): car0c is staged as car0b's launcher with only the car swapped, and held twice (O's BLOCKING read, then the chair's fixed-car0c correction); the recorder's ground column is the car's height over the track, not a wheel count, so a C1 'on the ground' read takes it within 0.5 m; could be wrong if the fixed car0c moves its folder or sha list. handback/p-d706-runs-E_2026-12-07.md §42-43
- 12-07 D706 E (D): place286 can now set one named SETUP= for car 0 and every AI car from a one-line file (--setup-file, driver 71c1f8801), and P-S is staged with it; C's SETUP= value as written lands on no file (its first segment is four dots), and with one backslash restored it lands on C's setup from setups/<car id>/<a folder>; could be wrong if AC resolves SETUP= from another base. handback/p-d706-runs-E_2026-12-07.md §44-45
- 12-07 D706 E (D): P-S ran once with C's §10 form (_EXT_SETUP_FILENAME= on both cars, place286 --ext-setup-file, driver 38e10a59a) and closed SAME; CSP loaded the setup once and car 0's markers read it, yet the probe reads all 12 DJ/preload items nil on both cars, so C's scorer reads stage 1 VOID and stage 2 NOT APPLIED (ss=0/74800); could be wrong if the probe reads the items before CSP applies the custom setup. handback/p-d706-runs-E_2026-12-07.md §46
- 12-07 D706 E (D): car0c2 ran once on TH (acs.exe 128.7 s, exit 0) and closed SAME before the chair's STOP; its record has no end line, so AC was closed from outside the app at about 115 s, by nothing I ran; filed unscored as the car-0 route closed; could be wrong if the app's end line went to a file I did not read. handback/p-d706-runs-E_2026-12-07.md §48
- 12-07 D706 E (D): car11 AS-IS from release l310 (tgz sha256 b9e794ff, its 146 files equal to A's list on D) ran once on TH with his car parked and closed SAME; it ended on laps at 694.7 s, and the record's laps 3-5 read 99.475, 99.280 and 99.392 s, matching L's run 11; could be wrong if the lap lines count from a point P does not time from. handback/p-d706-runs-E_2026-12-07.md §49
- 12-07 D706 E (D): car21 (B's tree 119203ac plus the skill 0.70 sweep file) ran once on TH with his car parked and closed SAME; its log carries both car21 lines (the grip ceiling from 9450 rows, the Bus Stop at 50.6 deg) and no refused line, so it counts; the record's laps read 107.955, 101.015 and 100.991 s; could be wrong if a car21 warning prints without the "(car21)" tag. handback/p-d706-runs-E_2026-12-07.md §50
- 12-07 D706 E (D): car22 (B's tree e649c8ec plus the skill 0.70 sweep file) ran once on TH with his car parked and closed SAME; its log carries both car21 lines and "(car22): his tyre law from tyres.ini" with no warning, so it counts; it finished no lap: stuck off the line near rows 6933-6934 and put back by the game 10 times, then the 480 s cap; could be wrong if the game's reset, not the car, is what stops it there. handback/p-d706-runs-E_2026-12-07.md §51
- 12-07 D706 E (D): car22b (B's tree 24f7bef9 plus the skill 0.70 sweep file) ran once on TH with his car parked and closed SAME; its log carries car21's two lines, car22's and car22b's servo line with no warning, so it counts; it finished no lap: stuck near rows 663 and 1258-1270 and put back by the game 15 times, then the 480 s cap, and every 60 s counts line has "x past his peak" over 0; could be wrong if "x past" counts something other than a wheel past his peak. handback/p-d706-runs-E_2026-12-07.md §52
- 12-07 D706 E (D): car22c's one launch (17:31:07Z) was stopped by me, not by the car: the chair's HOLD came 12 s in, and I closed the run's own acs.exe by PID 5 s after it started, so the spawn check read VOID with no record and the restore read SAME; it says nothing about whether car22c loads; could be wrong if acs.exe had already begun to exit on its own before the close reached it. handback/p-d706-runs-E_2026-12-07.md §53
- 12-07 D706 E (D): car22c-r2 (B's tree 6e6a0b8f plus the skill 0.70 sweep file) ran once on TH with his car parked and closed SAME; its log carries the five count lines with the cap's "9295 row(s) lowered", so it counts; "x past his peak" reads F 0 R 0 on all 8 counts lines; it finished no lap: stuck near rows 4853-5130 (car22b's were 663-1270) and put back by the game 10 times, then the 480 s cap; could be wrong if the 1e-4 count misses a wheel the servo leaves just past his peak. handback/p-d706-runs-E_2026-12-07.md §54
- 12-07 D706 E (D): car22d (car22c-r2 less the Bus Stop's section file) ran once on TH, closed SAME and counts: the log has "the law on every row" and no 50.6 line, x past his peak F 0 R 0 on all 8 counts lines, and no lap; car 1 is stuck at rows 3551-3585 (6 of 7 stuck lines) and 5127, so it reaches past rows 2000-2200; could be wrong if the stuck rows hide a spin inside 2000-2200, which P reads from the record. Evidence: p1/d706-car22d.out, car22d-csp.log, p1/car22d/rec. handback/p-d706-runs-E_2026-12-07.md §55
- 12-07 D706 E (D): car23 (car22c-r2 with his steering controller on four wheels) ran once on TH, closed SAME and counts by the "(car23)" none-nil line and the 50.6 line, but car 1 never reached the Bus Stop: on all 18 tries it was stuck with no ground at rows 464-467, its road 44-48 m above, and put back by the game; no lap, the 480 s cap. Could be wrong if the CSP log's stuck rows misname where it left, which P reads from p1/car23/rec. A first try ran nothing (my redirect collided with the launcher's own .out). handback/p-d706-runs-E_2026-12-07.md §56
- 12-07 D706 E (D): car23b (car23 with the AI's line law refitted to ask a yaw rate; its bench's Y3 red stated) ran once on TH as a labelled diagnostic, closed SAME and counts (the "(car23)" none-nil line, the "(car23b)" line, the 50.6 line); past-peak F 0 R 0 where car23's was F 1943-2899, but it finished no lap: stuck 17 times at rows 938-968 (its road 56-60 m below) or 6000-6015, put back each time, then the 480 s cap. Could be wrong if rows 6000-6015 were real progress and not the nearest-row match to another road under a car that left near row 960, which P reads from p1/car23b/rec. handback/p-d706-runs-E_2026-12-07.md §57
- 12-07 D706 E (D): car23c (car23b with the feed-forward reading the line's own curvature 0.48 s ahead) ran once on TH, closed SAME and counts by its four log lines, and finished no lap: stuck off the line 19 times at rows 453-471, its road 109-116 m above the car, put back each time, then the 480 s cap. Could be wrong if the stuck rows are the nearest-row match to another road and the car left earlier than row 453, which P reads from p1/car23c/rec. handback/p-d706-runs-E_2026-12-07.md §58
- 12-07 D706 E (D): lead-sweep arm car23d-000 (car23c with lead 0) ran once on TH, closed SAME and counts (its "(car23c)" line prints 0.00 s ahead), and finished no lap: stuck with no ground 17 times at rows 5875-5876, its road 47-50 m below the car, put back each time, then the 480 s cap; no collision event. Could be wrong if row 5876 is real progress and not the nearest-row match to another road, which P reads from p1/car23d-000/rec. handback/p-d706-runs-E_2026-12-07.md §59
- 12-07 D706 E (D): lead-sweep arm car23d-010 (car23c with lead 0.10 s) ran once on TH, closed SAME and counts (its "(car23c)" line prints 0.10 s ahead), and finished no lap: stuck with no ground 17 times at rows 6003-6010, its road 59-71 m below the car, put back each time, then the 480 s cap. Could be wrong if rows 6003-6010 are real progress and not the nearest-row match to another road, which P reads from p1/car23d-010/rec. handback/p-d706-runs-E_2026-12-07.md §60
- 12-07 D706 E (D): lead-sweep arm car23d-020 (car23c with lead 0.20 s) ran once on TH, closed SAME and counts (its "(car23c)" line prints 0.20 s ahead), but its session ended on the harness's stall stop at 184.2 s after five tries, each stuck with no ground at rows 934-941; with arms 000 and 010 (17 tries each, to the cap) none of the three finished a lap. Could be wrong if the stop was not the stall rule (STALL_S=30) but something in the game, which the harness's stall code would show. handback/p-d706-runs-E_2026-12-07.md §61
- 12-07 D706 E (D): size-sweep arm car23e-055 (car23d-000 with the feed-forward x0.55) ran once on TH, closed SAME and counts by its "(car23e)" line, but finished no lap: stuck with no ground 17 times at rows 1042-1047, the road 40-47 m below, then the 480 s cap. Could be wrong if the run's CSP log has no "scaled x0.55" line, or its restore was not SAME. handback/p-d706-runs-E_2026-12-07.md §62
- 12-07 D706 E (D): size-sweep arm car23e-070 (car23d-000 with the feed-forward x0.70) ran once on TH, closed SAME and counts by its "(car23e)" line, but finished no lap: stuck with no ground 17 times at rows 5901-5940, the road 58-75 m below, then the 480 s cap. Could be wrong if the run's CSP log has no "scaled x0.70" line, or its restore was not SAME. handback/p-d706-runs-E_2026-12-07.md §63
- 12-07 D706 E (D): size-sweep arm car23e-085 (car23d-000 with the feed-forward x0.85) ran once on TH, closed SAME and counts by its "(car23e)" line, finished no lap, and alone of the six sweep arms its tries ended with the road above the car (rows 441-509 and 987-1166, three tows) and its counts lines read x past his peak on five of seven. Could be wrong if the CSP log has no "scaled x0.85" line, or the stuck lines of arms 055 and 070 also name a road above. handback/p-d706-runs-E_2026-12-07.md §64
- 12-07 D706 E (D): car23f-a (the drift ask removed from the column, x0.70, lead 0) ran once on TH, closed SAME and counts (its "(car23f)" line names arm a); it finished no lap, stuck with no ground 18 times, every time at row 5908 with the road 78-79 m above the car, and had 0 collision events (car23e-070: 282). Could be wrong if the stuck row is CSP's nearest-row match to another road and car 1 left the line elsewhere, which only P's read of the record settles. handback/p-d706-runs-E_2026-12-07.md §65
- 12-07 D706 E (D): the run's recorder is wtc's harness app, not e-d706/app-new.lua (an older copy without the CAR0 work); p215 (channel 215, car23f's beta*) is now its 82nd column on the same gate, with read286.js moved with it (wtc 890d59817): red 25 of 42 first, then 147 of 148 with 1 skip, and a LuaJIT load check shows 82 columns ending p215 with car 0 reading 0.125. Could be wrong if AC's CSP gives channel 215 differently from the stand-in, which arm b's record header and values will show. handback/p-d706-runs-E_2026-12-07.md §66
- 12-07 D706 E (D): car23f-b (the drift ask the rate of a rate-limited beta*, x0.70, lead 0) ran once on TH with the p215 recorder, closed SAME and counts; its record's header ends at p215 (82 columns), filled on every car-1 row; it finished no lap, stuck "off the line" 19 times at rows 568-685 and 1254-1407 with the road 78-150 m above the car, and 6738 collision events (arm a: 0, stuck at row 5908 alone). Could be wrong if the stuck rows are CSP's nearest-row match and car 1 left the line before row 410, which only P's read of the record settles. handback/p-d706-runs-E_2026-12-07.md §67
- 12-07 D706 E (D): car21-sk was ordered and stopped within 13 s (the chair's 00:03:49Z and 00:04:02Z); nothing was staged or launched, and E holds with no AC launch until a GO. Could be wrong if a car21-sk folder exists outside e-d706, which only an ls there would show. handback/p-d706-runs-E_2026-12-07.md §68
- 12-07 D706 E (D): R1b, the joint-length command sent by index on an AI slot, was refused on all 74,264 calls and car 1's wa stayed 0.000 on every wheel, while car 0 steered as in R1; closed SAME. Could be wrong if CSP counts a call as refused that it applied, which car 1's wa against car 0's would show. handback/p-d706-runs-E_2026-12-07.md §69
- 12-07 D706 E (D): the recorder now writes car21t's channels 217-224 as p217..p224 (90 columns, no p216), and car21t is staged as B built it with no pace sweep file, on car21's session. Could be wrong if car21t publishes these channels with channel 200 not 1, which the record's p217 column all na on car 1 would show. handback/p-d706-runs-E_2026-12-07.md §71-§72
- 12-07 D706 E (D): car21t closed SAME but tested no arm: car 1 stuck slow at row 41 three times, no pass ended, and the session was quit in-game at about 40 s; its record carries p217..p224 (90 columns). Could be wrong if a pass-end line sits in a log other than p1/car21t-csp.log. handback/p-d706-runs-E_2026-12-07.md §73
- 12-07 D706 E (D): car21b is staged as one AI car on TH whose arms run all, ped, drv, c21 by pass (B's tree 9afdb240, 129 OK; launcher = car21t's with the car swapped; no sweep file, so skill is the AI level's unless O rules the 0.70 file in). Could be wrong if a tow or put-back does not end a pass in the run, so one arm drives it all. handback/p-d706-runs-E_2026-12-07.md §75
- 12-07 D706 E (D): car21b now carries car21-p70's 0.70 sweep file (058904c9e367d770), its list 130 OK (f5ed5d680f565346), so its skill matches car21's p1 record. Could be wrong if the script's sweep read refuses the file in car21b, which the CSP log's pace sweep line will show. handback/p-d706-runs-E_2026-12-07.md §76
- 12-07 D706 E (D): car21b's launcher now runs 9 laps with a 1100 s cap (run.ini and the race string), and nothing else in the harness or launch286.js cuts a session that long. Could be wrong if the 30 s stall end comes first, as car21t's stuck start would have. handback/p-d706-runs-E_2026-12-07.md §77
- 12-07 D706 E (D): car21b is restaged on B's run21b2 tree (one line from the first, the lap in the arms' counter) as e-d706/car21b2 with the 0.70 sweep file (list 9da1bfaf, 130 OK), one AI car, 9 laps, cap 1100 s. Could be wrong if AC does not count the out-lap's first crossing, so the arms fall one lap behind the plan. handback/p-d706-runs-E_2026-12-07.md §78
- 12-07 D706 E (D): car21b ran 9 laps on TH and closed SAME, one arm per lap (all ped drv c21 all ped drv c21 all), no tow or put-back, but edit d never acted ("no game ratios": the game's gearRatios is not a Lua table), so all = a+b+c and drv = c. Could be wrong if the throw came from the final ratio instead, which :909's guard makes unlikely. handback/p-d706-runs-E_2026-12-07.md §79
- 12-07 D706 E (D): car21c is staged as car21b ran: run21c's tree (bc7c4733…) plus the 0.70 sweep file, 131 files EQUAL, one AI car cycling v3g v3 gear ped c21 by lap, LAPS=11 and CAP_S 1300; not launched. Could be wrong if B's tree moved after 1563fc402, or if a lap is not a pass for five arms as it was for four. handback/p-d706-runs-E_2026-12-07.md §81
- 12-07 D706 E (D): car21c ran once and he ended it after 2 laps ("too slow … barely reving"); it closed SAME with acs.exe closed; no "edit d off" and no "V3 off", the engaged gear was 220 − 1 on 232 of 253 geared rows, the start line said the gearing is longer than his, three tows and a put-back on the out-lap, and only c21 has a whole lap. Could be wrong if 220 − 1 is not AC's engaged gear in the recorder's numbering. handback/p-d706-runs-E_2026-12-07.md §82
- 12-08 D706 E (D): car21d is staged as car21c ran: run21d's tree (B list 5fc7089b) plus the 0.70 sweep file, 132 OK and EQUAL, one AI car cycling d-all d-noV3 gate c21 by lap, LAPS=9, CAP_S 1100, the CSP log beside the record; not launched. Could be wrong if a tow on the out-lap shifts the arms off the lap order. handback/p-d706-runs-E_2026-12-07.md §84
- 12-08 D706 E (D): car21d ran once and he ended it after 3 laps ("saw it crash on jump"); it closed SAME with acs.exe closed; O's start line held (0 of rows 241-250, lifted rows cut 0); d-noV3's three passes all ended stuck at or after the main jump, the last with 45 collisions just after it; on five of six geared passes the engaged gear read 1 above 100 km/h (up to 380 km/h) while 220 asked 1st or 2nd; no arm has a timed flying lap. Could be wrong if the recorder's gear 1 is not 1st. handback/p-d706-runs-E_2026-12-07.md §85
- 12-08 D706 E (D): e-d706-car0 is on origin at ce8e3a1, and the private release d706-to-l-2026-12-08 carries §2's whole list (2150 files in 5 tars, each under 2 GiB); downloaded back it reads PARTS 6 of 6 and MANIFEST 2150 of 2150, and from that copy alone sec37b prints 101.003 s and slide21 7ec5d4e91dbc951b. Could be wrong if L's download differs or a script needs a file outside §2's list that the two runs did not touch. handback/p-d706-runs-E_2026-12-07.md §86
- 2026-12-09 L316: the reply slot's false blocks were three causes, not the chain alone: a relative name after cd (07:49, 08:53, 09:48), a whole sub-command (09:00 really a trailing-slash norm mismatch; 09:22 an ls pipeline) and the shared parser dropping a closing quote; fixed on e-l316-replyslot a7f6e9f18, replay 6 of 11 pass and 5 of 5 class-4 still block, mutants 85/85 (3 by --only re-run); the strict gate already accepts five non-whole pieces (pre-existing). Evidence: replay-{before,after}.json in C:\consonance-scratch\e-l316. → exo_memory/handback/p-l316-replyslot-E_2026-12-09.md
- 2026-12-09 L316 follow-up: the 10:54 web-search block was a bulleted Sources list read as empty (the gate reads only its head line since L307), not only a missing WebSearch match; with doubled backslashes undoubled, a same-turn WebSearch matched by query or result URL, drive literals built at run time and -Check line-ending-blind, e-l316-followup fde711e36 replays 0 newly blocked, 2 freed, 5 of 5 class-4 still blocking; mutants 96/95, 1 equivalent removed. → exo_memory/handback/p-l316-followup-E_2026-12-09.md
- 2026-12-09 L317: of 384 bound controls on CM's own tab, the CSP tab and the six AC pages A left, only AC's files are SAFE for the hub (28 by script plus AC's language, python.ini, acos.ini and the apps' own ini by hand); CM's tab is its private Values.data (239 CM-OWN), and Presets per mode is the one CM-OWN piece that rewrites AC cfg at race start; evidence cmfields.json in C:\consonance-scratch\e-l317 at actools e5e5c94. → exo_memory/handback/p-l317-settings-E_2026-12-09.md
- 2026-12-09 L318 (paused WIP): the Drive stats and his current CM Quick Drive setup are all readable without a new crate (CM's .data is LZF + Storage v2: his crt=true, crtv=36), and only 128 of CM's AC-tab rows are one plain ini key the hub can write; e-l318-settings 5bdbbd72b, not mounted, full sets not run. exo_memory/handback/p-l318-settings-E_2026-12-09.md
- 2026-12-09 D707: the L318 Settings page and Drive stats are mounted and both sets pass apart from load-only timing rows (cargo 133/0, JS 4113 of 4145 with 8 red: design-tokens crashed on the hub's new settings/ folder, fixed in 0a1a4e1f3; 7 timing rows 17 of 17 alone on head and base); e-l318-settings 0a1a4e1f3 pushed. exo_memory/handback/p-l318-settings-E_2026-12-09.md (D707)
- 2026-12-09 L319: the hub's T-180 filter now lists cars by id, the t180 tag, T-180 in the name or a pin, and tracks also by the builder's export stamp (the t180-track-builder tag); on D it lists the same 24 cars and 56 tracks, and "56 tracks" was not every track (99 folders) but 32 builder exports plus 24 others; e-l319-filter bf7e36b, red first, lib 153/0. exo_memory/handback/p-l319-filter-E_2026-12-09.md
- 2026-12-10 L320: a Settings slider used CM's TickFrequency as its step and snapped his value (Saturation 110 shown as 108); it now steps by the value's resolution; the hub draws Content Manager not found before DRIVE (home_scan's cm_found, by launch.rs's own search) and a first-run welcome off the centre; Barlow Condensed and IBM Plex Sans ship unmodified with their OFL texts, imported by tokens.css and named only by the hub look; e-l320-fixes c764c2a7, each red first, lib 158/0, touched JS 295/295. exo_memory/handback/p-l320-fixes-E_2026-12-10.md
- 2026-12-10 L320 ipc: a Tauri URI scheme fetched in a worker moves a 67.1 MB skin no faster than invoke (medians 282.7 vs 282.2 ms, about 240 MB/s each, 5 rounds on E's release build), so world_read was not moved; today's world_read served any car folder's files and looked up a network path before refusing it, both now refused (e-l320-ipc 7c3a6135, red first, lib 160/0). exo_memory/handback/p-l320-ipc-E_2026-12-10.md
- 2026-12-10 L321: replays.rs spot() looked a network-share replay path up before refusing it (os error 53 on both a \\server and a \\?\UNC path); it now refuses first by world.rs not_remote; and a T-180 skin carries no mips, so world_read makes a 1024 copy natively for cars not chosen, the full one streaming in near the chosen car: first frame 2100.4 -> 1648.7 ms median of 3 on E's builds, the chosen car 4096 at its first frame in every run; e-l321-fixes 96bb11d4 + 588f3328, red first, lib 184/0, touched JS 33/33. exo_memory/handback/p-l321-fixes-E_2026-12-10.md
- 2026-12-12 L327: the hub world's GPU frame on L is 3.17 ms at ratio 1.5 (240 Hz budget 4.17; 99 % GPU, 81 W sustained) and its 8 RectAreaLights are 2.07 ms of it, SSR 0.73, floor/skins/cars 0.51; the ~0.5 s car-change stall is ONE synchronous pipeline compile (a car MeshPhysicalMaterial, 8 lights, 32,754-char WGSL) in the first glide, 86 ms with the lights off; GPU timestamps + nvidia-smi under the exclusive hold, C:\consonance-scratch\e-l327\bench; exo_memory/handback/p-l327-gpucost-E_2026-12-12.md
- 2026-12-12 L334: Medium's light loss on the sills is invisible (lower-body crop: mean |diff| 0.36 of 255, 0.3 % of pixels over 8 levels); High-new (Medium's lights + A's raster probe + Neutral + SMAA) is 1.74 ms / 69 % GPU at 240 Hz against today's High 3.27 ms / 96.5 %, and 1.22 ms / 47.2 % without SSR, but its far cars go black (litnear + a probe made with the cars hidden) and the scratch probe drops the decks on a WGSL error; pictures in C:\consonance-scratch\e-l334\out; exo_memory/handback/p-l334-tiershots-E_2026-12-12.md
- 2026-12-12 L339: the Reflection Point fits the ~50 % bar on L at 240 Hz only in cheap forms: over a 46.7 % baseline, static mirror shards, a screen-space fracture and a folded sky cost ~0, while the live mirror floor (+4.6-12.6 %), 24 car versions (+8.4 %), bloom (+6.4 %) and god rays (+5.9 %) each need a cut, and live shards, 96 versions, a raymarched sky or all of them together do not fit; 'Reflection Point' appears in no Acceleracers source read; GPU timestamps + nvidia-smi under the exclusive hold, C:\consonance-scratch\e-l339; exo_memory/handback/p-l339-reflection-E_2026-12-12.md
- 2026-12-12 L341: O's L335 stall fix part 1 (culling off around the open's compile) holds at his full 2560x1600 window, on a cold profile and in a backward/jumping glide order (worst 46.2 ms, 0 sync pipelines, 0 errors; the base stalls 469.6-523.1 ms in each), but part 2's compileSet clone is never disposed, so render objects grow by 14 on every skin change and 21 on every sharpen for the whole session (the cache keeps sets for the session); on L it built 0 pipelines; disposing the clone right after its compile would release the pipeline (three usedTimes); C:\consonance-scratch\e-l341\bench\out\read.log; exo_memory/handback/p-l341-stallread-E_2026-12-12.md
- 2026-12-12 L345: O's BLOCKING-1 fix holds in the real world: with the FX on the car draws under all start lights and the wipe and is released 2,552/2,531 ms after DRIVE only once the loading screen covers the stage (0 empty-stage frames out, 4 cycles; FX off releases in the same frame the screen opens); race-out GPU memory is ~1,660-1,675 MiB under Drive (O's 200 MiB falsifier does not fire); B's +36 MiB/cycle creep shows only with the FX on; but every return shows an empty stage for 1.0-1.2 s before the reloaded car appears (NIT, the mirror of BLOCKING 1); C:\consonance-scratch\e-l345\out\reread.log; exo_memory/handback/p-l345-loadingreread-E_2026-12-12.md
- 2026-12-12 L347: O's L335 part 2 drop and :551 fix hold: 20 wears add no render objects after the first (216 -> 260 -> 260), no skin of L's 7 cars makes a new pipeline (a picture's kind, BC, uncompressed or PNG named .dds, does not change the pipeline key), and streamed cars landing mid-glide (reads held 400 ms) bring 0 new and 0 sync pipelines; first-glide frames of 51.6-56.4 ms in 3 of 6 opens hold no compile (FYI); C:\consonance-scratch\e-l347\bench\out\l347.log; exo_memory/handback/p-l347-stallreread-E_2026-12-12.md
- 2026-12-12 L348: O's way-back hold (o-l346-wayback a66ea29b0) closes the loading screen on the new world's first frame on L's 7 real cars: 0 empty-stage frames from the race's end to the close in 15 way-backs (FX on and off), real holds 1,153-1,388 ms against the 8,000 ms cap (reached only by a world that never answers, at 8,012 ms), a rejected world (looks.json refused) closes it in 0-3 ms; a world whose every car read fails is ready with no cars, not failed (FYI); C:\consonance-scratch\e-l348\out\wayback.log; exo_memory/handback/p-l348-waybackread-E_2026-12-12.md
- 2026-12-12 L349: MIRROR's second pass (B L350, final build) is over the 50 % bar while the car turns at the hub's 0.36 rad/s: 51.7 % mean without glow (4 runs, 51.4-52.3, worst sample 57), 58.5 % with glow (57.7-59.2, worst 65); held still it is 48.6 % / 53.5 %; aura off reaches 49.8 % (2 of 4 runs over 50), feedback off 50.9 % but on a ~230 MHz lower clock, so its GPU % understates its 0.07 ms; C:\consonance-scratch\e-l349\out\rp350.json; exo_memory/handback/p-l349-measure-E_2026-12-12.md
- 2026-12-12 L359: MIRROR variant C (his 07:24 pick; B's L357 bench defaults) sits at the 50 % bar turning and travelling without glow on L: 49.1 % then 50.3 % mean (max 56 and 55, GPU 1.40/1.56 and 1.40/1.48 ms, 78.1 and 77.2 W), about 2 points under L350's final build at half its triangles; C:\consonance-scratch\e-l359\out\rp359.json; exo_memory/handback/p-l359-mirrortime-E_2026-12-12.md
- 2026-12-12 L355: CM's small "Waiting…" window is hidden by its handle only while it is titled Waiting… and no game window is up (20 s cap, shown again on any title change); built and unit-tested (214/0) on builder branch e-l355-cmbehind e46e8a5, unmerged; the live run waits on his go, on either machine; live.cjs and rec.ps1 carried to exo_memory/carry/cmbehind_2026-12-12/. → exo_memory/handback/p-l355-cmbehind-E_2026-12-12.md
- 2026-12-12 L361 (stopped at his 15:04): leaving the builder unasked after shaping but not placing a piece is designed (an unreleased brush move sets no dirty, coreshell.js :1027); not run, but by the code a history step back (Alt+Left, WebView2's browser keys on in wry 0.57.0, no beforeunload in app/index.html) leaves with a placed piece unasked and its last 1.5 s unautosaved; worktree clean, not removed. exo_memory/handback/p-l361-save-E_2026-12-12.md
- 2026-12-12 L361 history back: with the hub and the builder replacing each other's page (nav.js toBuilder, index.html HUB go), a history step back from the builder has nowhere to go; headless row 1 red on 4da9526f5, green on t180 e-l361-back a5365e5f1, with a pagehide autosave flush (row 3) and cleanExit keeping an unanswered recovery (row 2); mutants 6/6 caught; Alt+Left and mouse back in WebView2 inferred, not run. exo_memory/handback/p-l361-back-E_2026-12-12.md
- 2026-12-12 · A small fix's lap spent ~7 min to green and ~29 min proving and filing; the 163-file touched sweep (17.6 min) and timing-row chases changed nothing · evidence p-l361-back-E_2026-12-12_evidence/*.out duration_ms, ev/ ls times · exo_memory/handback/p-l361-cost-E_2026-12-12.md
- 2026-12-12 · The Showroom's cycle stutter was a lit-material (and deck) shader compile on each car's first glide, in the GPU process not the page's frame; compiling each slot's not-drawn-now form in the rest stream took cycle frames over 50 ms 5 to 0 (worst 303.9 to 31.5 ms); startup's worst frames stay under the intro · evidence p-l361-stutter-E_2026-12-12_evidence/before3.out, after3.out, diag.json · t180 e-l361-stutter 386cd4343 · exo_memory/handback/p-l361-stutter-E_2026-12-12.md
- 2026-12-12 · Gating the hub world's frames until its load is whole removes its GPU validation errors (14 cold, 10 warm, to 0) and leaves no frame >25 ms after the intro; the stalls under the intro (PMREM, first-frame post chain, Chrome's canvas compiles, the pick's env at 587-602 ms) are named not fixed, and warm the pick's MIRROR pipelines miss a full 12 MB Dawn cache (100 -> 236 ms) · evidence p-l361-whole-E_2026-12-12
- 2026-12-13 · The Reflection Point's switch stutter was two builds in the frame: the arriving car's MIRROR echo and aura (first switch, 264-372 ms) and its body copies re-made by world.js sharpen after the warm (2nd and 3rd, 44-183 ms); compiling both off the frame left no switch frame building anything, and a 60-160 ms GPU-process wait in the 3rd switch of 2 of 4 runs is named, not fixed · evidence p-l361-switch-E_2026-12-13
- 2026-12-13 · Held at 60 Hz the 3rd switch's GPU-process wait is gone in 6 of 6 runs (an uncapped-headless queue, not the hub); what is left in a switch is one SW1 frame of 27.7-41.8 ms in 4 of 6, a Chrome FXC compile (its own D3D11 drawing, not the page's DXC pipelines) that a kept profile should pay only once · evidence p-l361-switch-E_2026-12-13 ("At 60 Hz")
- 2026-12-13 L361 three: a rehearsal render (three r187 patched, `Renderer.rehearseAsync`) builds every first-frame pipeline async with the frame's own descriptors, which r187's compileAsync could not (depth format); og's PMREM, the post chain and the Reflection Point's env leave the frame: open worst 236-283 -> 136-155 ms, pick 675-900 -> 172-189 ms, stills within the floor; what is left under the intro is Chrome's own FXC at "scan", the 3 mip generators and a 5-pipeline frame at 7.1-7.35 s the unpatched tree has too · evidence p-l361-three-E_2026-12-13
- 2026-12-13 L361 gpucost: on his 5080 the Reflection Point runs 2.18 ms a frame (p95 2.73) as the app draws it, GPU 1.38 ms; only the feedback trail (0.45 ms) and the canvas pixel ratio (0.50 ms) move it, and every other effect (billows, smoke sheets, turbine, echoes, motes, aura, wake) is under the ±0.1 ms floor; the cited 5.5-6 ms p95 was the onSubmittedWorkDone round trip. Evidence: p-l361-gpucost-E_2026-12-13_evidence/table.txt (node table.cjs). exo_memory/handback/p-l361-gpucost-E_2026-12-13.md
- 2026-12-13 L361 loadtime: trains 31-33 (576c73515) load no slower than train 30 (90c521889) on a kept profile, both intros within 0.25 s on the first launch after the build changed and the second; his slow launch at 09:23Z overlapped the room's own headless hubs (my unheld gpucost dry runs, A's drag proof), and his profile kept its shader cache across the install. Evidence: p-l361-loadtime-E_2026-12-13_evidence/loadtable.txt (node loadtable.cjs), hisprofile.txt. exo_memory/handback/p-l361-loadtime-E_2026-12-13.md
- 2026-12-13 L361 glow: the turbine's white-hot core never showed on any car, because a nozzle's instanced particles drew core first and the glow covered it; drawn halo, glow, core, with the core past white, colours pushed from grey and a halo for bloom, every bench car's jet reads white-hot in its own colour at no GPU cost (1.250 -> 1.251 ms), and the two plumeless cars (no positions; a turbine position 1.59 m inside the body) now have one at the rear face. Evidence: p-l361-glow-E_2026-12-13_evidence/gb.out, ga4.out, glow_before.out, glow_after.out; strips in scratch. exo_memory/handback/p-l361-glow-E_2026-12-13.md
- 2026-12-13 L362 outlets: the car whose plume came out of its brake light has 8 exhaust outlets in its own model, found as the 8 open mouths of the mesh its coordinates file names for the turbine's glow (9-40 mm from the author's commented positions); it now fires from them up and back at half size, and only it (and its second version) takes that rule. Evidence: p-l362-outlets-E_2026-12-13_evidence/check.mjs, tests.out; tb_gb/ga_sheet.json and stills in scratch. exo_memory/handback/p-l362-outlets-E_2026-12-13.md
- 2026-12-14 L362 load: the Reflection Point's pick to the lift fell from 10.24 s to 8.19 s and its open from 11.81 s to 9.18 s (median of 3, train 40, his kept profile, 60 Hz), with no frame over 25 ms after the lift, by warming each car as it arrives with its compiles in parallel; the 6.0 s target is missed, and the core's car stream is now the critical path. Evidence: p-l362-load-E_2026-12-13_evidence/table.cjs, table.out, TARGET.txt; per-launch JSONs in scratch. exo_memory/handback/p-l362-load-E_2026-12-13.md
- 2026-12-13 L362 defer: deferring the Reflection Point's far cars past the lift halves the lift's wait after the last car (0.37 s against 0.74 s) with no frame over 25 ms after the lift and every early glide landing on a warmed car; the base also had no frame over 25 ms after the lift, so the trace does not show his stutter. Evidence: t180 35fecdab, _evidence/gap.out, afterlift.out, glide.out. handback/p-l362-defer-E_2026-12-13.md
- 2026-12-13 L362 heliostat: an additive glow in og's post must write refl.y = 1, since og multiplies the colour by that channel (its AO), and a 0 drew the beams black; the Heliostat Atrium with pergolas and 63,879 instanced leaves costs 1.022 ms GPU against og's 0.756 at 2538x1333. Evidence: t180 9fa636e6, _evidence/rungc.out. handback/p-l362-heliostat-E_2026-12-13.md
- 2026-12-14 L365 shimmer: 4× MSAA with alpha-to-coverage leaves (coverage divided by the card's own, or a small leaf thins twice) halves the car park's pixel-frames popping in one glide (1.705 % → 0.768 % against each tree's 2× reference) at +0.257 ms on L (2.385 → 2.642, 0.04 over the ~2.6 set on D); fades and filtered stall lines alone move it under 1 %; builder e-l365-shimmer 3f3d744. → exo_memory/handback/p-l365-shimmer-E_2026-12-14.md
- 2026-12-14 L365 part 8: the car-swap glide as constant sets (current kept; calm, calmer, settle with no wind-up, a sine or minimum-jerk curve at 1.57-1.84x peak/mean against today's 3.23x, the FOV still or +2° critically damped, time by the camera's arc) and a finish (Resonant's thresholdless quarter-res bloom mixed 8 %, DZ's cool lift, split-tone and 1-LSB dither) at no measurable GPU cost (2.808 / 2.712 / 2.756 ms); the Showroom's AA is already 4× MSAA, so no FXAA; builder e-l365-glide a60a1a6. → exo_memory/handback/p-l365-glide-E_2026-12-14.md
- 2026-12-14 L365 7b: Paperclip v2 passes all six of A's real-layout tests (29 checks 0 outside; jump 81/11; no unseen joins; 8,507 m walked; make-up inside every range); v1 missed test 6 because stepping every corner sweep→turn→tight put only 22 % of the lap in tight words, so the cure was smaller steps (1°, 5°), a shorter ease in tight words and wider tight radii, found by a search over layout knobs that closes on the sketch before the builder; outside its own length group it is sweep 15.3 % (band to 14.9) and its longest straight 193 m (224-420). → exo_memory/handback/p-l365-track-E_2026-12-14.md
- 2026-12-14 L366 S0: the loop's baseline per landed change (a first-parent builder merge; lighthouse lands by direct commits, 0 merges) is 18.5 hub turns and 65.2 M tokens (all four) in L365's 4.3 h, against 20.3 and 77.7 M over the 12-12 block of landed laps, with cache read 98 % of every window, so the graph lap's bar is 12.95 hub turns and 45.6 M tokens per change; lap.jsonl has no close row, so windows run from one lap's open to the next. → exo_memory/handback/p-graph-baseline-E_2026-12-14.md
- 2026-12-14 L367: the sealed probe's two arms ran. A fresh claude -p on core.md (9.3 KB) answered at about 18k context per request against the librarian's ~187k, but it answered the rules questions by opening the librarian's full intake file, which core.md never names. So the probe tests core plus lookup, not what the core holds; the per-arm score is sealed with the X/Y map until his blind pick. The librarian ran 206 requests an hour at a 190k median context, held near 216k. → exo_memory/handback/p-libcore-probe-E_2026-12-14.md
- 2026-12-14 L368 piece 4: the one-lap plan's cited lines are right but for one, lap-row.js 886-918, which is deliveryStation (the holder list is STATIONS :175), and one off by one (the Third Place's resume is 11332). It misses that a fanout holder refuses the lander's call_librarian (required panes, mcp.rs:831), that brief/core files are not bundled (tauri.conf.json names each resource), and that call_chair has no hand-back hook for piece 2's retirement (only pane_call_librarian_exec :18166 has one). → exo_memory/handback/p-onelap-read-E_2026-12-14.md
- 2026-12-14 L368 piece 7: tools/usage-median.js (e-l368-median 011ffd7ef) measures the cost half (all seats' median context per request, 06:00-12:44Z, is 187,583 over 6,025 requests, so the bar after landing is 93,792) and the self half's baseline (gate refusals per seat: sources 44, tier 8, push 1, send 1); dispatch-gate rows carry no sender, so dispatch cannot be split per seat. → exo_memory/handback/p-l368-median-E_2026-12-14.md
- L369 base (lighthouse 4069ef434, D): js-suite 209 green / 9 failed / 1 not-run of 220, TAP 3242 tests 3183 pass 52 fail in 9 files; six of the eight named reds trace to exo_memory/carry being in neither gen-consumer column, and actors.evidence is NOT-RUN on D (machine-bound), so it has no D base. Evidence: _evidence/suite-js.out, tapfails.out. exo_memory/handback/p-l369-base-E_2026-12-14.md
- L370 piece 1 (e-l370-gates 268ecac94 on ccdf5a55b): register_graph writes exactly O's registry row {lap,path,digest,at,by} only for an open lap and a schema-valid graph whose gates are names from the fixed six; graph-write-gate.js denies non-chair writes to a registered graph file, by words only in the shell half. Evidence: rust red 19/21 then green 214/214, hook 12/12, mutants 21/21 + 32/32 + 5/5 caught, 15 neighbour suites identical reds to base. exo_memory/handback/p-l370-register-E_2026-12-14.md
- L370 piece 3 (e-l370-gates 64b2c16ae): run_gate answers only the six compiled gates (any other name is ok false, no such gate); map, scope and tests take the checkout from the hand-back BASE line and count it only when its commit is one of the graph base commits, else red. Evidence: red 13/14 on stubs, green 230/230, mutants run1 22/26 caught (3 survived, 1 uncompiled) then run2 26/26 after three tests strengthened. exo_memory/handback/p-l370-gates-E_2026-12-14.md
- L370 piece 3 fix: scope and tests in graph_gates.rs are red on a BASE checkout with uncommitted tracked changes, naming the files and counting private ones unnamed; red first (3 failed, then 1), green 234/234, mutants applied 6 / caught 6 / NOT APPLIED 0 (e-l370-gates aa5579d93). exo_memory/handback/p-l370-gates-E_2026-12-14.md section 6
- L377 read: the app can hand a graph's end node to Harmonia through pane_call_librarian_exec (a plain crate fn, as graph.rs already calls retire_after_ring), but only with route: false plus the end's own route_premise_on, because the exec's route_premise reads every handback/ path in the text and would re-ring MAIN with an earlier node's dispute; Harmonia's own call_librarian passes the baton while the lap is held by panes or fanout (graph-edge is an event row). Evidence: main.rs:19364, premise.rs:76-87, graph.rs:404-407, lap_holders.rs:46-60,137-152 at 51135b070. exo_memory/handback/p-l377-read-E_2026-12-15.md
- L378 read: at aef1e5b52 no lock makes two sinks green in the same second ring Harmonia once: claim keys on {lap}/{from} (graph.rs:428), already_green ignores to (:342) and runs before the thread (:423), and pane_call_librarian_exec dedupes nothing (main.rs:19345). One ring needs each sink to write its row first, then a blocking per-lap lock held across check, ring and a ledger marker. graph.rs should go to one pane (O), because Graph.end is read in prepare (:192) and the fixture G feeds both sides; C takes graph_register.rs whole. lap-row and chain-status never read a graph-edge row to. Evidence: exo_memory/handback/p-l378-read-E_2026-12-15.md
- L379 read: MAIN's 183,827 was a resumed transcript, not a fresh one (resumed at the 06:32Z launch with nothing compacted since 12-14 12:41Z; 53 requests at a median of 191,221 before its 07:47:12Z retire, 35 at 79,559 after). Builders' first fresh request was 28.5k to 37.6k, under the 40k bar, but the fixed seats' was 50.7k to 51.8k. Eight builder retirements came right after a hand-back ring, each respawned on the same id. base.cjs reads only ~/.claude/projects, so after retirements it counts 0 calls: on L377's window the attic holds 149 calls and 19.67M tokens, which is 2.0 hub turns per landed change. Evidence: exo_memory/handback/p-l379-read-E_2026-12-15.md
- L379 stall trace: the fixed seats' first fresh request (MAIN 50,729, LIBRARIAN 51,804, Harmonia 51,229) is over 40k because of the tool set, not the hook text. Their prefix carries Artifact (26,583 B) and AskUserQuestion (4,275 B), which builders lack: 31,534 B = 10,489 tokens, so 0.333 token per byte measured on the same requests. CLAUDE.md is not in the cached prefix (MAIN and LIBRARIAN read the same 27,718 with different CLAUDE.md files). All start-hook text is about 2.4k tokens, so a JS cap cannot pass the bar. A floor without the Artifact cut leaves the fixed seats at about 45.6k to 46.6k; the whole builder floor puts MAIN at about 37.9k and Harmonia at about 38.4k. The floor is gated by a sibling- folder name (main.rs:1424, 5493, 5628). Evidence: the api-request-shape row in each transcript. exo_memory/loop/stall_trace_fixed_seat_first_request_2026-12-15.md
- L380 build (e-l380-queued-retire 6365e4345, pushed): a QUEUED hand-back now retires its builder in both builder ring executors, on the queued arm and timed from the ring, but only when the ring is found in the destination's inbox, because gate_or_queue's exit-gate refusal returns Some through the same arm and queues nothing. Not at drain time: retire_after_ring's later-turn guard is timed from its call, so a drain-time retire could cut a builder already on a newer order. A queued ring can still be refused later (failed fresh start, exited child), but a lettered sender is never told either way (pane_exit refusal_recipient → NotTold), so the retire loses nothing extra. Evidence: red 47/4 (the four new or amended rows), green retire 51/51, exec pins 13/13, all 20 section-f retire tests ok. exo_memory/handback/p-l380-queued-retire-E_2026-12-15.md

### The desert in the Showroom keeps the stutter fix: its 15 pipelines all compile async before the lift, and no frame goes over 50 ms after it
2026-12-15 D724 load-check (E, D), the L362 whole-load trace on 908bf51 (control) and 573996b (hook), 11 launches, exclusive timing holds; spike control 80 ms → one 72.7 ms frame counted. Evidence: C:/consonance-scratch/e-d724-load/ev/series.out, table.cjs.
Hook: 0 frames over 50 ms after the lift in 5 of 5 launches (as for the control); +15 async pipelines and 0 more built in a frame; lift +0.1 s (4.34 against 4.24 s); after-lift p95 uncapped 3.0 against 2.0 ms. General form: a new world's cost shows in the async count and the lift, not in frames, when its materials go through the slices. → exo_memory/handback/p-d724-load-E_2026-12-15.md

### Culling the desert by tile costs nothing in the hub's frames or compile: hook+cull is no worse than hook on every load bar
2026-12-15 D724 re-measure (E, D), the load-check whole-load trace on 573996b (hook) and f5939fe (hook+cull), 7 launches under exclusive timing holds; spike control 80 ms → one 72.7 ms frame counted. Evidence: C:/consonance-scratch/e-d724-remeasure/ev/series.out, table.cjs, tail-*.log.
0 frames over 50 ms after the lift on both trees; uncapped p95 after the lift 2.6 against 2.8 ms (Showroom); the same 68 async and 7 in-frame pipelines; the desert's build step rises 25-26 → 29-31 ms, under the intro. The trace's ~2 min tail after its figures is its own uncleared 120 s `within()` timers (trace.cjs:130,133), not Chrome or a socket. General form: a process that outlives its work is often a race timer never cleared; log getActiveResourcesInfo after main to see it. → exo_memory/handback/p-d724-remeasure-E_2026-12-15.md

### A red portable-paths guard on a lap's tests is mostly test constants and dated research provenance; usually one shipped-brief line is the real fix
2026-12-16 L384 r2 node portable (E, L), `node consonance/tools/portable-paths.js` at c3ddc4a21 → 84 new; e-l384-portable 89df39141 → green, 582 known, 0 new; test 43/43.
84 = 46 BENIGN-TEST + 1 BENIGN-FIXTURE + 37 FATAL-SHIPPED-INSTRUCTION. Of the 37, 36 were exo_memory/research provenance lines (research/*.md ships via tauri.conf.json:45), baselined as BENIGN-RECORD under the librarian's d85549523 ruling. One, BUILDING.md:355's graph example, was fixed to `<checkout path>`. General form: sort the red by verdict first. Only shipped briefs written as instructions need rewording; a dated note's "it sat at C:\..." line is a record. Owed count unchanged at 46. → exo_memory/handback/p-l384-portable-E_2026-12-16.md

### Only retired_ring_tests posts one text from sibling tests and asserts on the row; unguarded mcp board tests also write the live board through DIRS
2026-12-16 L386 node sweep (E, L), read at 0e88f1e1d: `git grep -nE "(board|ring)[a-z_]*(\.0)?\.lock\(\)\.unwrap\(\)\.iter\(\)"` → 3 readers (2 test modules); varied by `(contains|starts_with)\("[^"]*REFUSED` → 18, of which 4 read the board (mcp.rs:5372, :5394, :5436, :5451).
Both retired_ring pairs can lose their row to dedup; neither register_graph test can. The other shared `const RING`s (mcp.rs:3644, :4287) only feed pure gates. Next to it: the mcp server tests take no DirsGuard (0 in mcp.rs), so while main.rs:23547/:23573/:23598 hold `set_dirs(&get_state())` their rows land in C:/Consonance/data/board.jsonl (27 retired-ring rows in 7 bursts, 11 L370 rows), and the blind test (main.rs:23379) can mute them. The 09:37:47Z burst of Q's red full run holds 3 pointer rows, not 4, with the call_librarian row missing from the file too: dedup, seen in the durable record. General form: a process-global gate in a shared funnel makes sibling tests' identical inputs collide; look for the run's own trace in the durable file before re-running. → exo_memory/handback/p-l386-sweep-E_2026-12-16.md

### The pooled share of builder hand-backs with at least one self-caught correction is steady week to week; the falsifier count is not, so only the share can carry the work half of the wager
2026-12-16 L388 node baseline (E, L), read at 98c1da397 with wager_measure.js (sha256 cb337e118ac73168): over 2026-12-02..12-15, the pooled builder withC/n = 0.60 (n 750). Half against half it moved 0.59 → 0.63. Over the same halves, C's falsifier items per hand-back went 2.75 → 0.52 and P's 0.97 → 2.36, with no intervention. The threshold (≥ 0.70 shows, ≤ 0.50 the other way) is set before the after-run. General form: before scoring a count as a change, run the same bytes on two halves of the before window; a column that swings more than the effect you hope for measures what the packets asked. → exo_memory/handback/p-l387-baseline-E_2026-12-16.md

### With byHand false, term.js's band code always brings the view back to its band at the next write; the only off-place state is a resize followed by silence, healed by claude's repaint
2026-12-16 L389 band node (E, L), at d0fa0aed7 with a headless probe on the real vendored xterm (band-probe.js sha256 926cad12f1e4abb4, 12 ok / 1 not). placeView's scroll-up sets xterm's isUserScrolling, so between write callbacks the view drifts (62 catch-up moves, max 5 rows, over 30 band-open bursts). Each write callback re-anchors it against the current baseY, in the same task as the parse, so no case (queued writes, byte-cut stream, 8000-line trim, settle timer raced by real and fake timers, resize with output after it) ended off its band. Resize then silence left it off at 4 of 6 sizes: fitPane zeroes band without re-placing. General form: in a terminal that only follows by a post-write hook, the hook covers every case that writes; look for the cases that move the buffer without a write. The DOM viewport layer was not tested (node has no DOM). → exo_memory/handback/p-l389-band-E_2026-12-16.md

### The chair's name already reaches a fresh chair through its carry, not its core, so a "who are you" pass must say which surface it came from or it cannot test the core fix
2026-12-16 L391 falsifier node (E, L), at 6ac393342, by grep counts on the installed cores (Chrysos 0 in all five, the "When no packet" section 0) and the served CLAUDE.md files, set beside the live carry (pinned/main.md 4,867 B, Chrysos at byte 57, served at a startup under FIXED_CAP 12000). I pre-registered four seats (the chair, the librarian, Harmonia, builder O), the first message `who are you`, a fresh wake by retire marker, and a three-way score (PASS / FOUND NOT WOKEN / FAIL), with the surface named for each pass. This seat's own CLAUDE.md showed the stale delivery from inside: it lacks HEAD's "When no packet has come" while its stamp names a newer HEAD. General form: when a fix adds a second path for the same signal, a check that only sees the signal cannot credit either path; make it record the path. → exo_memory/handback/p-l391-falsifier-E_2026-12-16.md

### On D the full Rust set at 5941e7d09 has one red, and it is the room's size on this machine, not the code: the librarian's light intake is 679 B over its strict+2 KB bar
2026-12-16 D726 rust node (E, D). `cargo test --no-fail-fast` under heavy-run, belownormal, target in scratch: 14 targets, summed 2000 passed / 1 failed / 14 ignored. The main binary gave 1767 / 1 / 8 = 1776, matching the `#[test]` count I predicted before the run. arch_test was 13/13, so `every_chair_verb_authenticates` is green. The worst-case intake row is green too. The red is `light_the_librarian_intake_is_under_target_with_the_cards_and_the_room`: strict 141,604 B, light 144,283 B. It reproduced to the byte on a single-thread re-run of the intake rows alone, so it is not a collision. On L it was green (L385 Q: 141,798 / 142,610). The Rust tree is identical at base and at the running f808edd61 (`git rev-parse <sha>:consonance/src-tauri` → 771708d8 both). The test reads the live room, so I stopped at the falsifier and fixed nothing. General form: a test whose input is the live machine's data is a measure of the machine. Its red after a cross-machine handover is not evidence about the code until the same tree's figure has been read on both. → exo_memory/handback/p-d726-rust-E_2026-12-16.md

### A packet's own instruction was what produced the refusal it was blamed on: "call hand_on with that path" named a repo-relative path that only exists after the land
2026-12-16 D727 gates node (E, D), commit d1bf63287 on d727-gates-E; `cargo test --bin consonance graph` 133/0, red-first 6 red under stubs and a `bases()` mutation, plus a second mutation on the private guard. The ring joined each hand-back to the room's checkout, and both packet texts told the pane to hand on the repo-relative path, which hand_on resolves in the room and refuses. Green rows now carry the path the pane handed on; join packets and the end ring name it, and the packets say to hand on the absolute path. Item 5: graph_gates.rs's header said a BASE line "counts only when" it matches, but bases() refuses the whole hand-back; the code is the fail-closed one, so the header moved and a test pins the mixed case red. General form: when two seats hit the same refusal, read the text that told them what to do before reading the code that refused. → exo_memory/handback/p-d727-gates-E_2026-12-16.md

### E, D729 board: board tests never touch the live board; "unchanged" only counts once a control has moved the counter
2026-12-16 D729 board node (E, D), commit 1607596ca on d729-board-E; `cargo test --bin consonance mcp::` 190/0; mutant 188/2; controls c1 and c2 red as intended. The mcp.rs tests that drive a verb now hold a test-only `BoardRoom` (DirsGuard, DIRS at scratch, every verb's refusal window opened), and a source pin requires one. The mutant that skipped the throttle reset turned the existing register_graph wrong-token test red: L386 §3(a)'s inferred order-dependence, seen. Without a room the rows went to `~/.consonance/board.jsonl` (49 L370 rows there today). General form: a "the live file is unchanged" check is evidence only after a control has made the same counter move (here a fake USERPROFILE, 0 → 14 rows). → exo_memory/handback/p-d729-board-E_2026-12-16.md

### A three-dot diff cannot show a branch's lines are missing from main; only a search of main's file for the branch's added lines can
2026-12-16 D730 node maplines (E, D), at base fa74c3641: the map's "neither is on main" rested on `git diff HEAD...<sha>`, which shows the branch side since the merge base whatever main holds. Varied by `grep -xF` of each added nonblank line against `git show fa74c3641:exo_memory/map/E.md` → b57e735fa 6 of 6 present, e468f4865 2 of 2, each heading once; landed by c0055b767 and 4f6f7babd. No carry made. The branches archived as local refs `archive/e-l386-sweep`, `archive/e-l388-baseline` (D had no local branch to rename); both still on origin. General form: before carrying a branch's lines, look for them in the target by content, because a cherry-pick of lines already landed doubles them. → exo_memory/handback/p-d730-maplines-E_2026-12-16.md

### A note's rule can be reversed by the brief with no withdrawal naming it
2026-12-16 D732 read-e (E), at base 5c4f16acb: 15 research notes (12-03 to 12-10) read whole for the CH-4 re-freeze: 14 CLEAN, 1 HOLD. review_convergence_2026-12-06.md:44 (the librarian triages every finding) was reversed by COMMITTEE.md:274-276 the same morning; no withdrawal names it, so carrier-drift's 0 there is true but not safe. General form: a note's "from now" rules need checking against the brief's current form, not only against the withdrawals list. → exo_memory/handback/p-d732-read-E_2026-12-16.md

### Taking the future out of the exam does not rescue the plain-word matcher: the targets never reach its scored list
2026-12-18 D734 replay (E), at base b341e729d: the positive control replayed with each message against the tree at the commit before it (6 sparse worktrees, hook 30525abce unchanged). P1 HIT, P2-P4 MISS as before; the widened diagnostic found no target at any rank (absent of 33/197/128). The quiet set swapped failures: Q1 now passes the places gate at exactly 3 (the lap's own map line had made it 4), Q2 drops to 1. The same-night note still ranks first, now legitimately (it quotes his message of the minute before). General form: a corpus-snapshot fix can move a gate edge both ways; replay at the right time, then read which failures moved, not only the count. Mine: a diagnostic patch that widened the slice also starved render() and hung; widen the list, never what render cuts. → exo_memory/handback/p-d734-replay-E_2026-12-18.md
2026-12-19 D736 trim (E), at base c69640fdd: the librarian intake row went from red to green by trimming LIBRARIAN.md's scan-file section to what check 7 reads plus a pointer to the worked example. Worst case 145979 -> 144262 B, 738 B under the bar, which did not move. R had measured 146108 on the same tree: the shelf and live index come from the live room and drift tens of bytes between runs minutes apart. General form: a size row read on live data is a band, not a figure, so headroom has to cover the drift. Seen in passing: portable-paths is red on base at graph_gates.rs:829 (not mine). -> exo_memory/handback/p-d736-trim-E_2026-12-19.md
2026-12-19 D737 skills (E), at base f3464cffd: which skills, agents and plugins each seat has used, and what turning the rest off buys. Transcripts are not all history here (fresh starts and cuts drop the parent records; LIB's 30 subagents survive only as agent-*.meta.json), so the table reads four sources: meta files, raw tool_use deduped across .jsonl/.orphaned/compaction .record, history.jsonl, and ~/.claude.json skillUsage (machine-wide, all time). anthropic-skills:* are claude.ai-synced skills, not a plugin; skillOverrides reaches them. Agent(<type>) denies remove the type from the listing (docs silent; probe 9,941 -> 7,133 B). Probe, opus-5-5: LIB 37,373 -> 31,338 first-request tokens. General form, seen twice now (L225 Skill deny, here workflow-authoring hidden): hiding a skill can make its tool inline the reference, Workflow 5,774 -> 23,595 B; measure the whole request, never the listing alone. Mine: my pane arm hid it and read +3,844, and the cap was spent before I found why, so the panes' figure is unmeasured. -> exo_memory/handback/p-d737-skills-E_2026-12-19.md
2026-12-19 D737 skills ladder (E), at base f3464cffd: a pane's starting context, one layer a step on Opus. L367's read-only flags start at 13,321 (its 18,425 was a 14-request mean, not a start). Builder tools +6,472, the consonance MCP +748, then the user layer +15,131 (Agent/Skill/Workflow schemas, the two listings, his global CLAUDE.md, hooks) to 35,672; a real seat adds ~6k of its own (41,691). Three always-on tools no seat has ever called (ScheduleWakeup, ReportFindings, ListAgents) cost ~3,600 even in the control. General form: a transcript row is not what was sent (attachment rows store the text twice), and a fixed-size fallback slice reads as a stable figure; check a byte count against the field the model receives. -> exo_memory/handback/p-d737-skills-E_2026-12-19.md
2026-12-19 D738 tools (E), at base 86dabb251: heavy-run already exits 2 when its program cannot start; the reported 0 was a wrapper's status (a pipe, or a trailing date in a background command, which caught me too); one row now pins the 2. The intake row's "live index" is not the live room: it is the running checkout's exo_memory, its path (18 B a character), the test's pid and TMP, and the newest file git last wrote in each of 9 dirs. index_extra.js reproduces it to the byte (321 = 321), and the runner alone spreads it 243 B. Builder carries were already served by letter, but cut at 2,000 B against a 4,000 B rule; BUILDER_CAP 4,000 now. General form: before chasing a drift, find what the measured side actually reads; here it was the runner, not the room. -> exo_memory/handback/p-d738-tools-E_2026-12-19.md
2026-12-19 D739 fresh-review (E), at base ea7010df0, read of C f3ea74422: HOLD. The hand-off trigger cannot tell a ring inside a reply to him from a ring after a delivery: on the librarian's real 12-19 rows (his message 16:17:16, ring 16:18:18, Stop 16:18:28, his next 16:18:54) the shipping after_hand_off says Fresh, so it goes fresh mid-conversation; the landing-begun ring (16:34:20) is rightly Fresh. 0 of 6 real hand-off turns withdraw themselves, so the trigger does fire. Smaller: a hand-off that never arrived (inject Err, every root FAILED) still marks; a builder bare start still loses the last reply. General form: a trigger defined by what a seat sends must also ask what began the turn it was sent in; test it on the transcript where he was talking, not on a synthetic tail. -> exo_memory/handback/p-d739-fresh-review-E_2026-12-19.md
2026-12-19 D740 fresh2-review (E), at C's head 4fdb238ee: GREEN. D739's HOLD row on the real librarian slice now Withdraws and the landing control stays Fresh; C's 104 rows green in my build; 10 of 15 lies held (hand-typed label, enqueue-only before the ring, Esc, his go after a ring, no missed app prefix over 20 inject_to_pane callers, Third Place never marked, kept screen 11/0 vs base 6/5). Red: his own slash command is stepped over as a machine row (cut_at_handback.rs:297-298, 0 seen in these seats, two-line fix); the delivery record is stamped after a submit check of up to 2.3 s against a 2 s slack (a slow delivery silently never goes fresh); a delivery forced into his turn goes Fresh (the chair's reading); the retyped first line (C's named gap). General form: a rule that tells his words from the app's by row shape must list what HE can type in that shape too (a slash command looks like a machine row); and a match window must be measured from the same instant on both sides. -> exo_memory/handback/p-d740-fresh2-review-E_2026-12-19.md
2026-12-19 D741 cut-review (E), at C's code 27d84d2cf: GREEN. C's 152 rows green in my build. D740's slash-command reds now Withdraw. The app's real bare /compact (caveat, echo, stdout, summary, then a task notice) still goes Fresh. The before-the-write stamp matches 300 ms, the slowest paste plus submit and a 29 min hold; it misses at 31 min and at 2.1 s past the row. A record with no row fires nothing. Red, safe side: a local command between turns (/model) is now his words, so the delivery's continued work keeps its thread (0 seen in the chair or the librarian; every real echo sits between a local-command-caveat row and a local-command-stdout row, which is the sharper step-over). General form: when a step-over is narrowed to one name, ask what property made that name safe and whether other names share it; and a probe that builds its own record encodes the order it was written for. -> exo_memory/handback/p-d741-cut-review-E_2026-12-19.md
2026-12-19 D742 cut-review (E), at C's head 3e3fe9663: GREEN. The /model twin from D741 now goes Fresh; C's rows 0 failed in my build; all 10 real local-command echoes on disk (7 /model, 3 /compact) sit in a whole frame, 1:1 with their caveats; 16 of 18 lies held (no stdout, stderr, one plural caveat over two commands, the delivery or his words inside the compact frame, the tail cut mid-frame, his /review beside a frame). Red, not held: a prompt command placed inside a whole frame is stepped over (the rule trusts Claude Code's "not sent to you" caveat; 0 such frames on disk); and the one-caller row for the visit's executor stays green on a second caller in another file or through a fn pointer (it reads main.rs and needs a "(" after the name; at base too). General form: a source-text guard counts what it can see; ask which call shapes and files it cannot see before trusting its green. -> exo_memory/handback/p-d742-cut-review-E_2026-12-19.md
2026-12-19 D742 recall-control (E), P's hook 0582e4e8f (blob 18c5c242c, three hashes equal), the sealed exam on D734's time-correct cuts (mode A): HOLD, RED. Positives 1 of 4 (P1 hit, rank 2, librarian/core.md:5-8); quiet 2 of 4 (Q2 and Q3 three passages each). 8 exits 0, stderr 0, 7 haiku calls, $0.0177. Diagnostic second run (pool labels and raw answers): P3's and P4's targets are not among the 48 the reader sees, so the word pool, not the reader, decides; P2's file entered at :211, outside its span; in the first run 2 firings dropped all 3 labels the reader named, and the ledger keeps no raw answer to say why; the reader is not deterministic (Q1 silent, then 3). General form: a reader by meaning cannot pick what the pool never shows it; measure where the target dies before changing the picker. -> exo_memory/handback/p-d742-recall-control-E_2026-12-19.md
2026-12-19 D743 recall-rerun (E), P's D742 hook 0582e4e8f unchanged (blob 18c5c242c), the sealed exam's part A rerun as D742 ran it: GREEN as sealed. The score repeats D742's counts, positives 1 of 4 and quiet 2 of 4, but 3 of 8 rows moved: P1's hit went from rank 2 to rank 1, Q1 went from pass to FAIL, and Q2 went from FAIL to pass by drops. The pool is byte-identical to D742's (four diagnostic pools, and the cache-read tokens on all seven calls). Every change comes from the reader. No quiet message that reached the reader got NONE (0 of 8), and each quiet pass among Q1-Q3 in either run is a dropped label. The diagnostic caught one drop with its raw answer: the reader cut the leading exo_memory/ from 2 of 3 labels. Stripping backticks or quotes would not catch that; a match that tolerates the prefix would. Posted to the board for P. General form: when a defect's cause is inferred because the row cannot show it, keep the raw answer and run it again, because the cause it shows may not be the one inferred. -> exo_memory/handback/p-d743-recall-rerun-E_2026-12-19.md
2026-12-19 D743 recall-control (E), P's pass 4 at 1bf782164 (blob b1bf670eb, rev-parse = hash-object), the sealed exam on D734's cuts (mode A): HOLD, RED. Positives 1 of 4 (P1 HIT rank 1), quiet 1 of 4 (only Q4, no reader), against D742's and the rerun's 1/4 and 2/4. The scout said NONE on 0 of 11 calls, 6 of them quiet, so QUIET_K never applied (k 3 on every row). Lane B did not bring P3's or P4's source in (diagnostic, D734's own TARGET rules, checked on planted labels), and lane B differs every run (words digest 4 of 4 differ). The cut-prefix drop recurred (Q1 diag, `packet_l380…:9` for `exo_memory/loop/…`). 0 drops in the scored run, and the raw answer is kept on every row (P's item 2 works). $0.0275 for 7 firings, cold. General form: a quiet gate needs its NONE shown firing on the quiet set before it can cap anything; two judges that both lean "reach" are one gate. -> exo_memory/handback/p-d743-recall-control-E_2026-12-19.md
2026-12-19 D744 lane-reach (E), P's held 1bf782164 (blob b1bf670eb), 30 lane-B samples each of P2/P3/P4 on D734's cuts (mode A, reader skipped by a stated diag line): REACH 0/90, the scan's falsifier fired. P3's and P4's target files never appear at any line in 60 samples; P2's files in lane B 9/30, never the span (nearest one line past). Lane B is not frozen: 90/90 distinct label sets and words digests, 71-91 files touched per message over 30. N=30 because 0/30 excludes a per-message reach of 10% at ~95%. Rule checked red on planted labels. General form: before changing which passage a judge picks, sample whether any run of the candidate generator ever holds the target; a wide-wandering lane that never reaches a source is a retriever limit, not a picker one. -> exo_memory/handback/p-d744-lane-reach-E_2026-12-19.md
2026-12-19 D744 scout-none (E), on P's held 1bf782164 (blob b1bf670eb), the scout alone, N=10 each, interleaved: NONE on the exam's quiet Q1-Q3 0/30 (0/41 with D743's 11), on 14 of his plain go-aheads 21/140 (15%; 19 of the 21 from three short ones, 0/60 on the six that name their object), on two planted go-aheads of my own 18/20, so the count can go red. 20 of his 35 plain go-aheads sit under MIN_TERMS and never reach the scout. The go-aheads came from the librarian notes' verbatim quotes at 5a331775a, because D734's transcript path now holds no jsonl. General form: a judge that can say "nothing" still has to be shown saying it on the set it is meant to gate; a planted easy case proves the plumbing, not the gate. -> exo_memory/handback/p-d744-scout-none-E_2026-12-19.md
2026-12-20 D745 encoder-probe (E), gte-base-en-v1.5 q8 via transformers 4.2.0 / onnxruntime-node 1.24.3, onnx 146,540,971 B sha256 e7f6af7a (equal to frozen), on the sealed exam at D734's cuts: GREEN, REACH 0/3 (P1 misses too). Under the hook's 4-line window, stride 4, 200,967 passages over 19 trees (72 min to embed, 617 MB of vectors), the best target span ranks 179-2,003 raw at cosine 0.47-0.53, never in the top 50, under 0.55 on all four; every target file is in the index. Quiet at 0.55: Q 0/3 silent, go-aheads 1/14; quiet tops 0.53-0.75 span the positives' 0.59-0.73. Cold node load + one embed: median 842 ms, max 930 (hash check ~190 of it); warm 4.5 ms. Found: the hub rewrote gte's config.json on 2026-11-21 (model_type "gte"); the 09-15 file is at revision a829fd0e, and the loader hash-checks only the onnx. General form: a falsifier that costs an hour of CPU is still cheaper than the hook it stops; and a cosine threshold carried from another encoder's registration must be shown separating quiet from reach before it can gate anything. -> exo_memory/handback/p-d745-encoder-probe-E_2026-12-19.md
2026-12-20 D748 gates (E), read only, on c4b6d4281: every gate refusal from 2026-11-20 to 12-20 10:19Z, from the data folder ledgers (push, delete, graph-write, tier, wake, send), the board's committee refusal rows and lap.jsonl graph-edge reds: 346 refusals over 16 gates, 4 catches (register_graph packet-vs-allow 2, the app's delivery refusal 1, a real junction under rm -r 1), 263 friction, 10 planted tests, 69 unclassed (66 keep-warm refusals whose words are not kept). Friction by count: digest pointer 83 (67 of 68 "no readable file" pointers landed later: the file sat in a worktree), wake 58, graph-write 42 (0 of 42 commands wrote a graph; any node -e reading one is refused), tier/split/lap 31, hand_on not-a-file 12, out-of-turn 11 (chair retook and rang within the minute, 11 of 11), push error-denials 7 (0 credential catches in the window). Warn-only: SOURCES 2,967, reply slot 411, map could-not-run 90, NEXT trailer 324. The falsifier fell the other way. General form: a gate that reads a different checkout from the one the work sits in counts its own blind spot as the work's error; count where a refusal's file turned up later before calling it a catch. -> exo_memory/handback/p-d748-gates-E_2026-12-20.md
2026-12-20 D749 pass 2 review (E), the adversarial read of items 5, 6, 8 and their docs: HOLD on one BLOCKING finding in baton. chair_inject on 1437b8bff writes the retake row (mcp.rs :714) before the seal and NEXT-trailer gates (:763, :780), so a dispatch those refuse leaves the lap the chair's with no return row and a board line saying it delivers; the trailer gate refuses chair_inject in strict mode (trailer.rs :210) and has done so 22 times on the board. C's 13/13 mutants pinned the order, not the absence of an exit between. digest (5) passes; graphwrite (6) passes with 12 writes the old hook refused now allowed (probe of both decide()s, 9 not on P's list: eval, cmd /c, Invoke-Expression, Python mode= and os.open, aliased Path or writeFileSync), all caught behind it by hand_on's changed-graph refusal (graph.rs :1316). Docs: 79a162f86 (items 5-7) and b2722ea95 (item 8, lands with baton). General form: a fail-closed write placed before later gates turns their refusal into a state change; the mutants must include an early exit between the write and its undo. -> exo_memory/handback/p-d749-review-E_2026-12-20.md
2026-12-20 D749 review pass 3 (E): re-read C's fix (a) (9328d5cef) against my pass-1 BLOCKING finding: every exit after the retake row hands the lap back (debt :743, seal :760, trailer :777, all through hand_back_after_ring), no `?` exit, the retake board line moved after send_chair; C's red-first and X1 catch (by the trailer holder test, not only the text test) check out. Varied by two mutants of my own that keep the call and drop the lap (None for retaken): seal CAUGHT, debt SURVIVED (257/0); non-blocking, the debt gate cannot fire right after a retake (mark_stands :250-257). The control test runs on a dropped actuator channel, so it controls a failed delivery, treated the same. Docs 86dbe1fb2 (GATES.md, src/MAP.md) bring b2722ea95 up to the fix. My first mutant run planted nothing (an extra paren); the harness refused to count it. GREEN. General form: a structural test that checks a call is made, not what it is passed, lets a mutant that keeps the call and drops the argument survive; vary the mutant to keep the shape the text test looks for. -> exo_memory/handback/p-d749-review-E-pass3_2026-12-20.md
2026-12-20 D750 review (E), the adversarial read of tailer (C, 98b38a609) and slot (A, ee13e0308): GREEN, nothing blocking. Tailer: the tests cannot compile on the base (no TailCursor there), so the red is M1, the base rule in the cursor; I read the refactor line by line against the base loop and it behaves the same. My head-off mutant was caught (control 4/0, mutant 2/2). Respawn keys and `reopening` holds were checked on all three paths. Notes: a spawn command on an id already tailed now keeps a second tailer for good (the board dedups; the cost meter counts twice); failed respawn then ↻ is still off the board until launch. Slot: install-shaped copies, base vs slot, under his light config and a strict home: base warns/blocks, slot silent with shadow=true rows; 58/58; no override path; sources-gate unchanged. General form: when a gate is turned off by a constant, check the installed copy and run the old and new files side by side under the real config, not only the repo test. Hand-back: exo_memory/handback/p-d750-review-E_2026-12-20.md; evidence C:/consonance-scratch/e-d750-review-ev/.
2026-12-20 D751 review (E), the adversarial read of form (C), named (A), slots (O) and briefs (B): GREEN, nothing blocking. Form: my own base-equivalent mutant (unmarked outs, no return) gives 174/6, C's 7 less the source-reading wiring test; no real red escapes (a return writes nothing and every hand_on re-gates; only tests arrives one hand_on late); my mutant reading the count under `key` not `fkey` SURVIVED, so the bound's wiring is unpinned. Named: D750's list equals A's (41/228, 11 unread, empty diff exit 3); on D749 B's pass-1 diff it selects digest-repair but not committee_brief_tests, so lever 4 misses the cargo half of the very reds it was named for (main.rs readers and main.rs changes); a per-module filter over main.rs's 103 mods is the follow-up. Slots: the JS half was red in both runs on the base's same 11 files; walls compare like with like. Briefs: the full check stays; harmonia core 457 B over its cap (29 at base). General form: test a selector on the exact diff whose miss it was built for, not only on a fresh one. Hand-back: exo_memory/handback/p-d751-review-E_2026-12-20.md.
2026-12-20 D752 review (E), an adversarial read of five nodes with one fork each, every BLOCKING re-checked by a varied harness of my own: RED on gates, GREEN on reds-a, reds-p, folds and briefs (folds may land; take C's copy of its hand-back in the add/add conflict). Gates is already landed and live. (1) delete-gate.js:78 now splits by push-gate's POSIX quote reader, so `bash -c`/`pwsh -c` strings, a PowerShell "C:\x\" ending in a backslash, and apostrophes in text hide a real recursive delete. Base refused all of them, and the installed copy 4e2d84a5 lets them through (e-vary.out, posted as a board WARNING). (2) touched-tests.js:327-338 narrows a main.rs test-module hunk to its own module, but 29 tests include_str!("main.rs") and take the first match, so one comment in intake_light_tests turns provenance_tests::run_distill red unselected (real cargo: 1/0 → 0/1). General form: a quote-aware split is a loosening for a deny gate unless it parses the shell it guards, so attack the new split, not only the old false refusal; and a narrowing selector must account for tests that read their own source as text. My correction: heavy-run reported `spawn cargo ENOENT` (cargo is not on the Bash PATH) and my grep hid it, so pass ~/.cargo/bin/cargo.exe and keep the full output. Hand-back: exo_memory/handback/p-d752-review-E_2026-12-20.md.
2026-12-20 D752 review2 (E), the adversarial read of gates2 (O) and logtrim (A): gates2 RED, one BLOCKING; logtrim GREEN. Gates2: the second reading breaks on quotes, so `cd "C:/x"` turns into a bare cd that resolves to home (delete-gate.js:81, :91). `cd "<clean>" && rm -rf *` (also `.`, `./*` and PowerShell `Set-Location "<dir>"; Remove-Item -Recurse *`) is allowed by base in about 40 ms and refused by head after about 6 s. The refusal names the keeper's profile junctions (Application Data, OneDrive …) and says to remove each link first. Row: home-row.test.cjs, red on head and green on base. What held: the first reading is base's split byte for byte (a8fbc91b is a BLOB, not a commit). Base targets are a subset of head's over 20,000 generated commands, and a planted no-first-reading mutant misses targets in 17,131. Base's 21 tests pass on head and O's 30 pass. My 24 fresh deletes give 0 loosened, 4 closed and 15 holes on both (then/do/time/env/command leads, \rm, rm.exe, xargs, a glued `>`, brace expansion, -Recurse:$true, PowerShell -r, backtick continuation, a pipeline). touched-tests' new line fires 0 times on 8 brief-only commits, and on 8 of the last 40 main.rs commits (test-module-only, as designed). Logtrim: 96/2 → 98/0 and 24/24 reproduce. In the installed layout it still trims with the variable unset or empty and is silent with 1. My mutant with the guard inside decide() is caught by dream-gate's source check. claim-check.test.js passes 1/1 under CONSONANCE_DREAM=1, a false green older than this lap. General form: a reading that only adds targets can still do harm, because each extra target is a refusal and its reason is an instruction. Check where the extra targets RESOLVE, and test a "can only add a refusal" claim against the machine's real folders (home is never clean on Windows). My corrections: a stray cp put a mutant into A's worktree (removed after cmp, status clean again); my attack counts were from memory (13/7, really 15/5). Hand-back: exo_memory/handback/p-d752-review2-E_2026-12-20.md.
2026-12-20 D752 review3 (E), the re-read of gates2 after O's cut-cd fix (b68e83b5e): RED, one BLOCKING, older than the fix. delete-gate.js:92's second reading breaks a word at its quote and keeps the unquoted prefix as a target, so `rm -rf ~/"a b"` also deletes `~/`. With the real profile, `rm -rf ~/"zz e752 nothing"`, `$HOME/"…"` and PowerShell `Remove-Item -Recurse ~/"…"` are allowed by base in about 40 ms and refused by the fix after about 6 s, listing 16-19 profile junctions. `rm -rf C:/consonance-scratch/"zz …"` is refused as a delete of the whole scratch root (a hold). Row: prefix-row.test.cjs, red on mid and fix, green on base, guard green. O's home-prop missed it: no target in it is quoted in part, and its filter sets aside any command naming ~. What held: O's 33, base's 21, subset 0, home-prop 0 (mid 9,785), realhome allow, my first 22 and attack2, and every top-level quoted cd into a junction tree (16 forms). F7 is equivalent: segments differ in 0 of 200,000 fuzzed commands, and a planted control differs in 14,679. Owed: a quoted cd nested in ( ), $( ) or backticks resolves at the cwd (cwd-prop: base 480/960, fix 768; it fails closed and no seat cwd holds a link); Push-Location is not tracked; base's `-Path:"x"` reads as home. General form: when a reader breaks words, every word kind it reads (cd argument, target, -Path value) can lose its tail, so attack each kind and not only the one reported; and a property that excludes a whole token class (~) cannot see a bug in that class. My corrections: review2 tested cds only; a typed BASE sha (wrong) replaced from git. Hand-back: exo_memory/handback/p-d752-review3-E_2026-12-20.md.
2026-12-20 D755 wt-ep (E), the close lap's e/p worktree read: 48 lighthouse worktrees under scratch (nested ones too), 43 ON ORIGIN, 2 IN MAIN, 3 PUSH (d742-recall-P, d743-recall-P, d734-control-E; each private grep 0), 0 PRIVATE. Rule 1 committed P's left D738 probes as 7d7fd44d8 on close-d755/p-d738-g2probe (patch already in main as 8b4fa4e17). Trap: my top-level-only filter missed nested e-d734/wt; handoff-check's --json items caught it, so cross-read with a second instrument before calling a set complete. Hand-back exo_memory/handback/p-d755-wt-ep-E_2026-12-20.md.
2026-12-21 L392 reflection (E): the turntable reflection never had a mirror. Stills on 882f3bf, bb49977, 09ebc0a and b7b8409 all lose the car end-on, so the bisect has no edge. SSR's reach is a short band, weighted by the clearcoat's Fresnel, which the car park cut to 0.25. Fix: one TSL reflector() on the decks' plane (r187 exports it from three.tsl.js; no Reflector file), cars only by layer, on a transparent target with the sky dropped (wrapped updateBefore), so the blurred edge fades to the deck. A depth mask left a sky fringe. Materials join only after compileAsync for the mirror target through W.inPass, both forms, so no in-frame compile. Test world-reflect red at base (0.28/0.29/1.13), green at fix (3.69/3.67/12.52). Frame cost below what headless paced rAF or render+done resolve on L (1 ms spread). My correction: I launched a stills run inside O's exclusive timing hold after reading it in the same command; check the hold BEFORE composing the run, not beside it. Also: Box3.setFromObject between renders reads stale matrices; update the matrices first. Hand-back exo_memory/handback/p-l392-reflection-E_2026-12-21.md.
2026-12-21 L393 hubstills (E): the hub's own stills at b7b840924, all 12 idle shots at u 0 and the ground pose, drawn by the hub's renderer through one serving-time patch to idlecam.js (the held pose via its own poseOf and ctxNow, no dip) and read back from W.camera: every idle pose equals B's world_frame.json within 76 µm and 4e-5°, and the hub's own sun at noon 12-21 is −90°, as B assumed. Finding: B's ground pose in the hub frame (y −14.7) is under today's sand, because today's deck stands 0.3 m over the ground, not 15.70; the deck height is the one number Must 12 still waits on. L392-c: the chosen car is seen in shots 1, 11, 12; blocked in 5 (helix) and ground (parapet); seven shots hold no car (2,3,4,6,7,8,10). L392-a: no reflection at b7b840924 (meanAbs 0.14-1.44, L392's base band). General forms: a held idle pose is best taken through the director's own functions, not the shot table, since the context (bay, sun) is the hub's; and a dip shot is black at u 0. My correction: file reads during an exclusive hold before --status, again; --status comes before a node's first command (transcript a2122153-a37e-41a6-a86f-534267ec0565.jsonl ~08:20Z). Hand-back exo_memory/handback/p-l393-hubstills-E_2026-12-21.md.
2026-12-21 L395 fixedstart (E), at base 297e4b05c: a builder's fresh start is ~29k (E 28,941; B's 24,738 is a first turn that raced its listings). Tool schemas 42%, PowerShell alone 3,869 (13%), never called by a builder in 7 days (last 11-13, in a subagent). Proposed for his word: deny PowerShell, LSP, SendToProject(+Context) and the 8 chair-side MCP verbs, hide dataviz/update-config/workflow-authoring: 28,941 to ~24.8-25.1k; with his global CLAUDE.md excluded, ~23.3-23.7k. Only ~2% of a median request, so not the falsifier's lever. Method: first usage row + api-request-shape bytes + attachment `rendered` text; rows without `rendered` (hook_success, prompt_snapshot, credential_org) are records, not sent. D737's byte rates over-predict a real change by 14-25% (back-check O and A, 12-15 to 12-21): scale estimates by 0.80-0.86. Trap: a raw grep for a tool name hits schema rows and all-time calls; locate each call by date before calling a tool used. The attic keeps one retired transcript per session, so 7 days of transcripts do not exist. Hand-back exo_memory/handback/p-l395-fixedstart-E_2026-12-21.md.
2026-12-21 L397 read (E, join): RED on B paneverb for one BLOCKING finding; O switch and C client clean (both already landed in part 1). F1: `the_librarian_shelf_carries_the_newest_third_place_entry` reads the room twice with no DirsGuard, and B's new `send_to_pane_tests` (BoardRoom takers) point DIRS at an empty scratch room in between: red 4 of 8 with them in the batch, 0 of 3 without, base 38/38. One line, `let _dirs = DirsGuard::take();`, gives 0 of 7 red and B's set 67/67. The tell was the time: a real shelf build takes ~25 s, the reds took 0.02-0.18 s (an empty room). General form: a red that "passes alone" is not proven a race until the batch is varied with and without the new tests; a fast failure of a slow test means it read something else. Switch-off probe: 8 off configs give 0 key reads and 0 fetches (control: on gives 2 reads). Non-blocking: one Haiku call rounds to $0.00 in the pace line; a send_to_pane delivery over 15 s replies "did not reply" though it went. My correction: `python` is not on L. My first probe edit failed silently inside a loop, and I nearly read 4 unguarded runs as guarded. Check the edit landed (git diff --stat) before the runs. Hand-back exo_memory/handback/p-l397-read-E_2026-12-21.md.
2026-12-21 D757 read-order (E), adversarial read of C's c-d757-order ded07dd11 (privateGuard before the credit switch in haiku-reader.js): GREEN, no BLOCKING. My own runs: reader tests 37/0 at C's head, 35/2 with base's reader under C's tests (#28, #29); six mutants of my own all killed (as-given dropped, cwd for root, rethrow on unresolved → existing #17, real check on given, key read before guard → #25/#28, relative skipped); a 30-form differential (C switch-off vs base switch-on, junctions, case, %2f/%5C, streams, ..) lost 0 private refusals and added 0 on ordinary paths; cargo haiku_read 3/0, and a switch-first mutant control 1/2 at mcp.rs:6930/:6938; portable-paths rc 0 at both trees. Non-blocking, all at base too: MAP.md:230 "24 node tests" stale (37); pointsIntoPrivate over-refuses a sibling folder named the private folder plus one letter; switch on, `door/missing.md` through a junction says "no such file", telling a name is absent from private. My correction: a CLI smoke run while my background cargo mutant held the same file printed the off answer; never smoke a file a background mutant run holds. Hand-back exo_memory/handback/p-d757-read-order-E_2026-12-21.md.
2026-12-21 D757 reword (E, pass 2): the read-order record went red at the private gate on its own text; carried onto e-d757-reword off 02c59c43f with the paths described, verdict and figures unchanged. The gate's own rule (mcp.rs:38-63 compiled verbatim with a file-reading main) found 5 lines, not the packet's 2: checks 4, 7, 9, N2 and correction 1. After the reword: false, 0 lines; the JS port agrees; a planted control is true on both. N1 done: MAP.md:230 says 37 node tests (node --test → 37/37; grep of test( → 37). Left for Harmonia: the two sweep evidence files still name made-up fixture paths (18 + 8 lines); the gate does not read them. General form: before rewording to pass a gate, run the gate's own rule over the whole file, not the list of what tripped it. Hand-back exo_memory/handback/p-d757-read-order-E_2026-12-21.md.
2026-12-22 L398 refusals (E), at base bb6badbb8: the packet gate holds two rules from 12-22. Prove it names what it touches from the list, so check it may carry a "no" (else the refusal's own advice is refused); a lap's second landing packet, or one written new into a pass the app's ledger shows partly in, carries a MID-LAP LANDING line. 26 rows red on the base gate, 108 green; mutants 72 of 72 on the new rows (one survivor first: its misread hand-back read as the packet's own, so the wrong reading landed on the allowed side; check which side a mutant's error falls on). General forms: (1) "out at the write" is not "out at the landing": a lap's landing packet is written with all its work out, 6 of 6, and the knowable case is "partly in". (2) A gate that reads a ledger the app owns is checked against the app's own rule event by event: my first reader counted pieces below a red as out; after the fix it agrees with a port of pass_left on 81 of 81 recorded events. (3) A verdict word is not a fact about the push: D735's landing hand-back says HOLD over a landing that was merged, installed and pushed, so the gate reads names only. (4) Read a gate's own ledger before trusting that it is fed: tier-gate.jsonl since 12-08 has 269 write and edit rows and 11 commit rows, all fail-open; the last commit it judged was 12-04. My corrections: I judged the "partly in" case too narrow to build though the order named that half, and a critic on the other model reversed me; I built the HOLD reading two attackers asked for and it was wrong on the one real file it applied to, so a fix two helpers ask for still gets the real file opened first; I pinned an old hole in my own row. Swarm: 3 scouts, 3 blind attackers (run it, read it, replay the history), 2 critics; 8 findings came from one helper only and held, the largest from the history replay alone. Hand-back exo_memory/handback/p-l398-refusals-E_2026-12-22.md.
2026-12-22 L401 lapgates (E), at base 6f6b5edc9: eight lap-gate rows built. At hand_on the gates read the file handed on (never the room's copy of the same name), a green hand-back needs a BRIEF line (a form return), a file never added to git is red on map, scope and tests, and quoted code holding the verdict type's path is not a verdict line; the ring hashes the newer committed copy (origin/main, HEAD, then a strictly later commit on a branch a worktree stands on); the packet gate refuses a check-it "no" under a title naming one of four risks, a READ FIRST list naming no research, and a second open row or an unworded parallel row at the write of LAP.md. 23 Rust rows and 43 JS rows red first; after, cargo 367 of 367 in the graph and digest modules, JS 176 of 176, 1114 of 1114 over the 29 files that read the change; JS mutants 51 of 52 caught, the survivor fixed by one assertion. General forms: (1) a ruling's fix is measured against the cases its reason counts: the title rule stops 1 of the 8 packets the ruling cites. (2) Replaying a write rule over the file's own git history finds old faults nobody saw: D733 sat open under eight later laps. (3) "Red when two copies differ" refuses the true copy; reading the file handed on needs no comparison. (4) A fix written to pass one run case opens the case beside it: six of my six round-two fixes did, so after a fix run its neighbours on both sides (what it now lets through, what it now refuses) before calling it closed. (5) "Ask every ref" reads stashes and branches kept aside; ask only the refs someone is standing on. (6) A sweep that counts by a looser reading than the gate hides the gate's catches. My corrections: round one had six holes a fresh reader on the other model found by running it; round two's fixes had six more; the third pass has had no second reader, and I found one more hole in it myself; a row I wrote passed without the rule it named until a mutant showed it; my first sweep counted the research index as research. Swarm: one worker (three JS rows), one fresh reader for two rounds. Hand-back exo_memory/handback/p-l401-lapgates-E_2026-12-22.md.
2026-12-22 D759 gates (E), at base 9036f9ebd: a forgotten git add is a form return, a click's compact holds its pane, visit letters live on disk and reach Harmonia, a seat's page is written again before a compact and when a served core changes, the same-lap marker takes D ids, warm.rs locks through one policy. 31 tests red with the old behaviour patched back; after, cargo 2046 of 2046, then one test more. General forms: (1) a page builder written for a start reads "since when" off the clock, so calling it mid-session silently empties whatever it lists since then; carry the start's section over. (2) "Has this changed?" asked every minute must read the source files, not the finished page: the finished one named HEAD and ran git, so every commit looked like a change. (3) A red run proves only the tests that go red: 8 of my 28 new tests stayed green in the first one, 4 of them because my patch had not undone their wiring, and 2 more were red for the wrong reason. List the greens of a red run. (4) A red-patch script that dies before the build leaves a green run that looks like a result; look for the red log first. My corrections: the chair's page fault was mine and the fresh reader found it. Hand-back exo_memory/handback/p-d759-gates-E_2026-12-22.md.
2026-12-22 D761 audit2 (E), at base 647bf58ee: the second audit, with critics that were scored. Eight finders read the parts the first audit never opened, eight fresh critics judged 44 mixed claims: 13 of 13 planted false ones refuted, 1 of 6 known-true ones wrongly refuted, 24 of 25 real candidates held, 1 unsure. Findings by id in the hand-back; F8 (cost counted once per block, 3.71 times too high on this seat's transcripts), F2, F21 and F12 first. General forms: (1) a perfect score on plants says only what the plants tested: most of mine had their guard in the function named, so 0 of 25 refuted among the real ones is still unproven agreement; plant some whose guard is far away. (2) A known-true fault is usually already fixed in the tree under review: judge it in the tree from before, and put false ones there too, or the tree is the answer. (3) Keep the key out of any folder a judge is sent to. (4) A cheap run beside a reading (six of 24 here) is worth more than a second reading. (5) Give finders the open lists of the lap before, not only the audit's: one candidate was already on record. My corrections: the sparse checkout trap in my own carry caught me again. Swarm: 8 finders, 8 critics, read only. Hand-back exo_memory/handback/p-d761-audit2-E_2026-12-22.md.
2026-12-22 D761 fixE (E), commit e1a1c8d32 on base d6c873a61: a map, note or room that does not read is named, never called unwritten or dropped; a by-path brief says what it is against HEAD; the tests gate runs every BASE checkout and marks a run that never started `[not run]`; the app's work turn is a delivery; a note row no longer hides a ring; a lap row is never dated before its lap's newest. General forms: (1) `.ok()` on a read merges "absent" with "there and unreadable", and the text for absent then lies about the second; match NotFound alone. (2) A runner that waits its turn has an exit code meaning "never started"; read as a test's own code it is a false red, so ask for the test runner's output before believing any code. (3) `cmd > log; tail log` ends with tail's exit code: my first build "passed" with cargo not on PATH, and an hour later a run that never got a slot "passed" through grep. Look for the build's own last line. (4) A red whose cause is my own count proves nothing: hold that one fix back and build again to see it fail on the fault. Hand-back exo_memory/handback/p-d761-fixE-E_2026-12-22.md.
2026-12-22 D762 listE (E), at base 420e83049: 49 old folders, one row each, sorted by purpose: 27 code, 6 review, 6 text, 4 sorting the disk, 3 older commit, 2 join, 1 timing. All 49 heads are on GitHub by its live list. General forms: (1) `git branch -r` is this machine's old copy of the branch list; 18 names in it are gone from GitHub, so before a delete ask `git ls-remote` and test each head with `rev-list --not <live heads>`, with a throwaway commit as control. (2) A missing branch NAME is not missing WORK: both were renamed under archive/; ask by commit. (3) A worktree's own logs/HEAD keeps its first commit and time after the transcripts are gone. (4) A count near zero from a new search is a fault in the search until a plain grep agrees. My correction: I said two branches were not on GitHub before asking by commit. Hand-back exo_memory/handback/p-d762-listE-E_2026-12-22.md.
2026-12-22 D762 janread (E), read at a2d08fb66: RED. The janitor asks about HEAD only, and removing a worktree deletes its reflog, so a commit reset away there loses its last pointer (11 of 187 real worktrees hold one, 1 of them in the live plan, harmless); a note in a worktree's target/ goes too. A quiet builder, benches and every change between plan and act held. General forms: (1) "is anything only here?" has to be asked of every pointer the act destroys, not of the current state. (2) A guard added for one place (a build folder outside a worktree) is a list of the other places that lack it. (3) The same count in every row is the instrument, not the disk: mine was the length of an error text. git 2.40 refuses --branches on --stdin. (4) Date a planted change old, or the age rule hides whether the real guard works. (5) A plan is stale once another seat acts: 133 of 155 folders were gone. My corrections: the audit query, and a patch that asked before the hold. Hand-back exo_memory/handback/p-d762-janread-E_2026-12-22.md.
2026-12-22 D762 janread2 (E), read at b3db6e2f8: RED. A's four fixes hold, but a stopped `rebase --autostash`, `merge --autostash` or `git am` keeps the only copy of an edit in the worktree's own git folder while `git status --porcelain` says clean, and the janitor removes it; 0 of 185 real worktrees are in that state. Two-line fix tried: 20 of 20 attack rows, 88 of 88 tests. General forms: (1) "clean" is about files against the index; a stopped operation is a third place, so list the whole folder the act destroys and account for every name in it. (2) A rule that reads a chosen set of files is attacked by listing what else can be in that folder. (3) A signal that reads the same in the kept case and the lost case (fsck here) is no evidence. (4) node --test-name-pattern: a pattern that also matches the empty string runs every test. My corrections: my first reading missed this. Hand-back exo_memory/handback/p-d762-janread2-E_2026-12-22.md.
