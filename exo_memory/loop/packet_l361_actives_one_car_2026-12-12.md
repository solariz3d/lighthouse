# Packet: each T-180 and its active version are one car in the hub (librarian, D, 2026-12-12 14:5x)

LAP: L361 — the L→D handoff of 12-12; this is a mini lap on the hub, at his 14:33 and 14:50
TIER: check it — seen at once: yes; cheap to undo: yes (a UI flow; no stored data beyond the hub's own last-car choice)

## His words
- 14:33 (D): "since they are technically the same cars, just different config, we can combine them into one car in the hub, and then there is a sub drop down in the thing that lets you change it from active to normal."
- 14:50 (D): "when you click change car, it should go only one version of the t-180, but then when you hover over it it has a drop down that lets you make it active."

## Facts, checked on D (14:5x)
- His AC has 14 T-180 cars plus 10 `<id>_active` folders. Every active has its normal version (10 of 10 pair). So the hub shows 14 cars, not 24.
- Nobody added the actives. The T-180 filter (home.rs, L319) takes any id containing t180.
- The Change car list is built at `app/home/drive/layer.js`:213 from `st.cars` (builder main 4da9526). The ring's slots come from the same car list.

## The change (one shot first; his eye is the check)
1. **Pairing, in one place:** `<id>_active` belongs to `<id>` when both are installed. An `_active` with no normal version stays its own car.
2. **Change car shows one row per car.** Hovering a row that has an active version opens a small drop-down beside it: Normal / Active. Clicking the row picks the version currently shown for that car (Normal by default).
3. **The ring has one slot per car** (14 on D). The slot shows the version picked.
4. The choice of version is remembered with the last car, the way the car itself is remembered now.
5. ‹ › stepping goes car to car, never through the active versions.

## Checks (check it)
- The tests that read the touched files. One new row: the pairing (a pair; an orphan `_active`; a car with no active).
- One headless look: the Change car list with the hover drop-down open, and the ring with 14 slots. A still of each in the hand-back.
- No timing run (a scratch UI change, COMMITTEE 12-12 amendment).

## Not in this packet
- Any change to what an active car is or how it drives. The game reads whichever id is launched, as today.

## Falsifier
This failed if he opens Change car and still sees a car twice, or the hover gives no way to the active version, or a launch picks the version he did not choose.
