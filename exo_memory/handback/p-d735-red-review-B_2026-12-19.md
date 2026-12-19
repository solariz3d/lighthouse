# Hand-back D735 red-review (B): an adversarial read of O's red route (2026-12-19 06:4xZ, D)

VERDICT: HOLD

Packet: `exo_memory/loop/packet_d735_pass_loop_2026-12-19.md`, node `red-review`, pane B. O's hand-back: `C:/consonance-scratch/O-d735-red/exo_memory/handback/p-d735-red-O_2026-12-19.md`. The diff I read is 704dfad32..a024dbd3f (code 6be02cb5d), `graph.rs` lines 1-1294 (the code, not the tests) and the two briefs.

## The one lie I found, by test: after a fallback the pass is rung again

When Harmonia refuses the pass's ring (not awake), `pass_once` rings MAIN ("The baton is the chair's: land it by hand or replan"), writes `main_baton_row` (holder chair), and writes **no marker** (`graph.rs:773-779`; `once` writes the marker only on `Fired(Ok)`, `:703-708`). Every later hand_on that asks the pass then finds `pass_left` empty and no marker, so it **fires again**. The callers that can still come after the pass is decided are a red node handing on again (`already_green` reads only ok:true rows, `:525-534`) and a red's descendant delivered before its parent's other edge failed (a half fan-out). The red one goes through `red` → `settle`, the green one through `finish`'s new check (`:1117-1118`).

- `b_probe_a_fallback_pass_is_not_rung_again_by_a_late_descendant` (FAN: n1→n2 delivered, n5 in, n1 red on n1→n3, Harmonia asleep → MAIN; then n2 hands on green, join n4 waits on n3, and `pass_once(own None)` with Harmonia awake): **FAILED**, `left: (1, 1) right: (1, 0)`: MAIN was rung once, then Harmonia was rung with "it is yours to land", and the baton went from chair to `Open(Some("panes"))`. MAIN and Harmonia both hold the same pass, each told it is theirs.
- `b_probe_a_fallback_pass_does_not_ring_main_twice` (the same, Harmonia still asleep): **FAILED**, `MAIN rung red for one pass 2 times`.

checked: `cargo test --bin consonance -- graph::tests` in `C:/consonance-scratch/B-d735-red-review-ev/wt` (O's a024dbd3f plus my four probes, under heavy-run BelowNormal) → `FAILED. 77 passed; 2 failed`, the two above. Output: `C:/consonance-scratch/B-d735-red-review-ev/probes.txt`; the probes: `probes.diff` beside it.

This is new with the route. Before it, a refused end ring had no later caller (every sink was in, and each sink's second hand_on is refused), and a red rang MAIN by design. Now the pass invites late callers, and a refused ring leaves the door open to them. The comment on `land_sink` (`:1169`) says "no marker is written (a retry is the chair's replan)", but this retry is not the chair's. A descendant's hand_on makes it, against the chair's instruction in the fallback text.

**Fix (narrow, mine to name, O's or the next pass's to build):** when the fallback reached MAIN (`rung.is_ok()`, `:775`), write the marker too, the pass's or a distinct `fallback` one that `once` reads as `Done`, so that only a new registration rings again (the rule the join doc already states, `:660-661`). When MAIN was not rung either, leave the door open, as now. My two probes are the red-first tests for it. Turn the first one's assertion into `second == Passed::Done`.

Why HOLD, not GREEN with a note: it is reachable only when Harmonia is asleep at the pass's end AND a late hand_on comes. But its cost is two landers for one pass, or MAIN rung red over and over, and nobody would see it until it happened. That is the "prove it" class. The rest of the route held (below), so the next pass needs a one-line vector, not a rebuild.

## What I tried that held (each a check that could have come out the other way)

- **A descendant that lands early** (`b_probe_a_half_delivered_child_cannot_end_the_pass_before_its_parent_s_red`, graph HALF: n1→n2 and n1→n3, both sinks, plus n5). n2 was delivered and hands on green BEFORE n1's red row is written. I expected it might end the pass as a green. It did not. **ok**: `Waiting(["n3"])`, because the undelivered sibling n3 is neither green nor yet downstream of a red, so it holds the pass. After n1's red, the one ring names n2 "downstream of a red, not to land". General form: every delivered or undelivered child of a node blocks the pass until it hands on or a red covers it, so a half fan-out cannot ring early.
- **O's inferred claim, now tested** (`b_probe_a_red_node_handed_on_green_later_stays_red_in_the_ring`): n5 red, then n5 green, then n4 green → one ring, n5 "RED, not to land". **ok**. O's "inferred (from `red_records`, not tested)" becomes checked.
- **A red reaching MAIN with Harmonia awake**: read, not tested. The only ways to MAIN are `EndRing::Refused` (`end_outcome`, `:443-452`: "not delivered", "nothing was delivered", "delivery failed") and `Passed::Failed` (the ledger unwritable or unreadable, `:686-695`), which rings MAIN loudly by design. `pane_call_librarian_exec` (`main.rs:20009-20064`) has no station gate of its own, so a chair-held lap cannot refuse the app's ring before the baton row is written. checked by reading; none found.
- **A ring that fires twice with Harmonia awake**: O's 30-round race holds. My B3 and O's join test end in `Done` on a second ask. The marker key is unchanged from 704dfad32 (`join_once(..., &sinks, END_ROW_TO, ...)` then, `once(..., END_ROW_TO, ...)` now; `git show 704dfad32:…graph.rs`, line 899), so a lap in flight across the install does not ring twice.
- **A ring that fires never**: a green that ends a pass with a red asks it (`finish`, `:1117`). The red-check-after-own-row ordering gives never-zero: the green's row is written before its red check, and the red's row before its locked read. checked by reading. The impure ordering is pinned by `green_retires_the_sender_as_a_delivered_hand_back_does` and O's mutant 19.
- **A baton row refused**: Harmonia's `call_librarian` uses `auth_station` with no lap (`mcp.rs:1096`), so `station_allows(panes)` over every open lap's holder. O's test reads exactly that. checked: `mcp.rs:989`, `:1096`.
- O's own tests, run again from a fresh worktree and target dir: all 75 of O's `graph::tests` pass in my run (77 passed less my 2 passing probes). This is a different worktree and build from O's, not a repeat of O's command.

## For the chair and the lander, stale text outside O's allow (O named the first; I add the second)

1. `mcp.rs:1252`, the `hand_on` tool's description, which every pane reads at the call: "Any red: it rings MAIN with the gate output, hands the baton to the chair". After the install it is false.
2. **`mcp.rs:1590`, the MCP server's instructions**, shown to every seat on connection: "(the next pane's packet, MAIN on a red, Harmonia once the last sink is green)". O did not name this one. checked: `grep -rn "MAIN on a red" consonance` → that line only.
3. O's refusal of gap 8's relabel (`counted_ring_row`, its four readers and two pins) is sound as written. I confirmed the shape is read by `lap-row.js` `deliveryStation` (`:918-919` reads `graph-red`/`graph-edge`; `call_librarian … -> LIB` elsewhere, as O cites).

## Nits (not the HOLD)

- `pass_once` drops the `main_baton_row` write error (`let _ = append_row(...)`, `:776`). The red baton row's error is reported (`:767-768`); this one should say so the same way.
- The Harmonia core's new line, "Ring the librarian once; the app gave your station the baton", is true only when Harmonia was rung (not on the fallback). Harmless, since on the fallback Harmonia gets no ring to read it from.

## Corrections of my own

- My first probe run died at once: `heavy-run: could not start cargo: spawnSync cargo ENOENT` (Git Bash's PATH has no cargo). Rerun with `C:/Users/nname/.cargo/bin/cargo.exe`. Nothing ran the first time.
- I first suspected that a half fan-out's child could ring the pass early as a green. B2 says no, and I record that above as held, not as a finding.

## Left out, and why

- No mutation run: I changed no code. The four probes are evidence, not for landing. Whoever builds the fix takes B1/B1b in as its red-first tests.
- The live run (an app ring with Harmonia really asleep): not done. It needs the hub and a registered graph, which this packet does not allow. The pure `pass_once` is the same function `settle` calls.

## On disk

- Evidence `C:/consonance-scratch/B-d735-red-review-ev/`: `probes.txt`, `probes.diff`, `holders.js` (a read-only ledger reader I used and then set aside: its open-lap approximation is not `open_holders`, so no claim rests on it).
- The probe worktree `C:/consonance-scratch/B-d735-red-review-ev/wt` was removed after the diff was saved (see the map line).
- This hand-back's worktree `C:/consonance-scratch/B-d735-red-review`, branch `d735-red-review-B` off 704dfad32: this file and my map line. Not pushed; Harmonia lands it.
- Nothing left running.

BASE: C:/consonance-scratch/B-d735-red-review 704dfad32
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d735_pass_loop_2026-12-19.md · C:/consonance-scratch/O-d735-red/exo_memory/handback/p-d735-red-O_2026-12-19.md · C:/consonance-scratch/O-d735-red/consonance/src-tauri/src/graph.rs · C:/consonance-scratch/O-d735-red/consonance/src-tauri/src/main.rs · C:/consonance-scratch/O-d735-red/consonance/src-tauri/src/mcp.rs · C:/consonance-scratch/O-d735-red/consonance/src-tauri/src/lap_holders.rs · C:/consonance-scratch/O-d735-red/consonance/tools/chain-status.js · C:/consonance-scratch/O-d735-red-ev/red.mutants.js · C:/consonance-scratch/p-d735-gate-review/exo_memory/handback/p-d735-gate-review-P_2026-12-19.md · C:/Users/nname/Desktop/lighthouse/exo_memory/map/README.md · C:/consonance-scratch/B-d735-red-review-ev/probes.txt
NEXT: Harmonia land D735's red as a record only (O's d735-red-O a024dbd3f, branch kept, per this HOLD) when the last of gate-review, red-review and wake is handed on; the next pass writes the marker on the fallback, red first with B1/B1b
