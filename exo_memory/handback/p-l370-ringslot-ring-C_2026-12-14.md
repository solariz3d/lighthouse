# p-l370-ringslot (pane C, D), 2026-12-14

Order: [chair:MAIN] 17:08:27Z, L370 same lap. My piece 5 finding (§4 of `p-l370-premise-C_2026-12-14.md`), widened by the librarian: the reply slot's RING missed `graph:` and `harmonia:`. TIER: check it.

Branch `c-l370-ringslot` 7745671b3 (one commit), from origin/main dd58700a5. P lands it with `install.ps1 -Only reply-slot.js`.

## 1. What changed

- `consonance/hooks/reply-slot.js:116`: RING now also matches `graph:` and `harmonia:`. A turn whose last prompt begins `[graph:...` or `[harmonia:...` (plain or inside a pasted block) is a `'ring'` prompt. Both sessions skip it as `skip-not-keeper-ring`, as they already skip `[chair:`, `[librarian:`, `[sync]`, `[lap ` and `[orchestrator]`.
- The forms come from the code, not from memory:
  - graph.rs (`o-l370-redhold`:239) labels a delivery `[graph:{lap} {from}→{to}]`, and its red ring into MAIN starts `[graph:<lap> <from>→MAIN] RED` (graph.rs:686, the test).
  - main.rs (origin/main :19000) writes `[harmonia:HAR] {text}`.
- Nothing else changed. `[pane:` keeps its own path (PANE_RING: keeper-facing in the librarian session only).

checked: `git diff --stat dd58700a5 7745671b3` → 2 files changed, 16 insertions(+), 1 deletion(-)
checked: `git grep -n "chair:|pane:|librarian:" -- consonance/hooks/*.js consonance/tools/*.js` (non-test) → reply-slot.js:116 only; no other copy of the list exists to update.

## 2. Tests (red first)

Two new rows in `consonance/hooks/reply-slot.test.js`, one per label. Each row runs the plain and pasted forms in the chair session (`CONSONANCE_PANE` = MAIN) and in the librarian session, and asserts `kind` `skip-not-keeper-ring`, the `seat`, and `prompt` `'ring'`.

- `L370 RING: a [graph: ring (plain or pasted) is not a keeper turn, in the chair session and the librarian session`
- `L370 RING: a [harmonia: ring (plain or pasted) is not a keeper turn, in the librarian session and the chair session`

checked: red, `node --test --test-reporter=tap consonance/hooks/reply-slot.test.js` before the RING change → tests 57, pass 55, fail 2: `not ok 16` and `not ok 17`, exactly the two new rows. Both failed on `would-block-missing` where `skip-not-keeper-ring` was expected, which is the bug as named.
checked: green, same command after → tests 57, pass 57, fail 0.

There was no mutation run, because the tier is check it and this is not a gate's landing. No live run either: the hook takes effect when P installs it.

## 3. Decisions

- Both labels join RING, the plain list, not PANE_RING. A graph ring or a Harmonia ring is the system's label from a mount. It is not a pane's hand-back that the librarian must judge as keeper-facing. So both sessions skip it, as the order asks.
- I left out a guard row for keeper words that merely mention `graph:` mid-line. RING is anchored at the start (`^\s*\[`), as before, and the existing keeper rows still pass.

## 4. Owed

- Nothing from me. O adds the owed `route_premise_on` call in graph.rs (the chair's order).

## Corrections

- None.

BASE: C:/consonance-scratch/c-d693/lh dd58700a5
SOURCES: consonance/hooks/reply-slot.js:116,138-156,318-326; consonance/hooks/reply-slot.test.js:151-172; origin/o-l370-redhold graph.rs:8,237-239,686; origin/main main.rs:18985-19000; C:/consonance-scratch/c-l370/ringslot-red.txt; C:/consonance-scratch/c-l370/ringslot-green.txt
NEXT: P land c-l370-ringslot 7745671b3 and install it with install.ps1 -Only reply-slot.js, when the librarian rules it in
