# Hand-back: D685 role 1 (L283 on D), the AI line that crashes AC: the guard and the fix (pane A on D)

Packet: `exo_memory/loop/packet_t180_ai_line_guard_L283_on_D_2026-12-02.md` (room b5c44725). Dispatch: the chair, 2026-12-02T15:04:14Z.
Base: t180 `main` 2406936 (0.4.42; `git rev-parse origin/main` → 2406936df4af, this turn). Worktree `C:\consonance-scratch\a-d685\wt`, branch
`d685-ai-line-guard-a`. Tier: prove it.

His word, 09:02, verbatim: "Ahhhhh, yes, lets first get the ai line crash fix done right. and then 3. we save carry the light for another time".

Read first, whole: A on L's hand-back §6, §7 and "Where I stopped"; its `diag/` (README, `acrays.draft.js`, `guardkn5.js`, `readings.js`); the brief
07:20-07:34; L's handoff, the L283 sections. The mechanism is A on L's; nothing here re-derives it from the game's code.

## §1 Registration (written 15:1xZ, after a first look and before the guard is wired or the generator touched)

**What I had already seen before writing this**, so none of it counts as a prediction:
- The draft guard, ported as `src/export/acrays.js` (plain words, no change to its logic), on the 0.4.42 export of D's fixtures:
  - **test exports (open lines):** point 0 crashes on F3, F4, F5, F6, F7, F8 under all four readings, and the LAST point crashes on F3, F4, F5, F8. F1
    and F2 (closed laps built open) load. F7 also crashes at point 34, the first point after its jump's landing.
  - **ELYSIUM, closed:** loads when a surface met from behind is not counted; **crashes at point 2943 when it is counted.** ELYSIUM's line is the
    one on record as loading in AC.

**Predictions:**
- **P1 (path 1, the start).** Point 0 moved to the first station at least `START_IN_M` (1.5 m, reasoned in §3) into the road clears point 0 on every open
  fixture under all four readings.
- **P2 (the end).** The last point of an open line has the same edge problem: it is laid on the road's last row whenever the last station is a kept one.
  Pulling it back by the same distance clears it on F3, F4, F5 and F8. This widens the packet's item 2 (it names only the first point), and I name it as a
  widening.
- **P3 (back faces).** ELYSIUM's point 2943 crashes under "met from behind counted" because its CENTRE ray meets the underside of a stretch overhead (from
  behind). Under "not counted" that point is skipped, and its side rays then fall where nothing is. If so, ELYSIUM loading in AC is evidence about AC:
  either its ray does not meet a surface from behind, or it does and the side rays meet something the replay misses. Either way, "refuse if EITHER
  reading crashes" would leave ELYSIUM's line out, which the packet's item 3 forbids.
- **P4 (the landing).** F7's point 34 fails on the 1 cm edge rule, not by metres: the landing road starts exactly at that station, so the side ray lies
  on the road's first row. Exported tracks with jumps, read from his AC install, will show the same flag on lines he has loaded.
- **P5 (path 2).** A fixture rolled past 73° crashes under all four readings at its first steep point, and the guard leaves its line out.

**The unwelcome outcome, in the words that would make it true:** "the guard as the packet specifies it refuses lines AC is known to load". The sign
would be ELYSIUM's line, or a line of his installed exports that he has driven, refused by the replay. If it comes true, the rule's two readings are
not both kept as written, and I say "this is wrong" with the evidence.

**Degenerating, stated before the run:** any of
- a reading dropped, or the edge doubt changed, with no evidence beyond "it makes a fixture pass";
- a red-first row that was never red on 2406936;
- a closed line moved by a byte on the fixtures or his 27 tracks;
- the guard refusing a line of his without naming the point and the reason.

My bias: I want the guard to keep the packet's shape, since the chair and A on L both wrote it that way.
