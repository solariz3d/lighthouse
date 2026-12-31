# D1002, for the next step: the driver changes up too early (librarian, 2026-12-31, after the two drives of N_plain-1)

HIS, 12:28, watching the drives: "still upshifts wayyyy too early", then: "flew off at same spot"

## What the recordings say (checked: `Z:/consonance/e-d1002/drives/e_d902_np1.tsv`, `e_d902_np12.tsv`; his lap by `C:/consonance-scratch/lib-s125`, `vs.js`)
1. **One is far too early, in both drives:** first to second at row 2184, 160 km/h, at 6,817 and 7,120 rpm. He takes that change at 8,992 and 9,058 rpm, 212 and 220 km/h. In the second drive it went back to first and changed up again at row 2275. Likely the rule for a lip (`driver/real/t180_feet.lua`, `F:shift`, "the gear it leaves in is taken early"): inferred, not looked into.
2. **One comes in the middle of a slide, in both drives:** third to fourth at row 3082, with the nose already going out at 72 to 75 degrees a second: some 0.2 s without push, then the spin. The nose was going before the change (Echo's page says the same), so it is not shown to be the cause. `SWING_RATE` holds a gear in a swing only on light wheels; here the wheels were loaded.
3. **The rest are a little early:** 8,860 to 9,070 rpm; his 20 are mostly 9,000 to 9,216. Second to third at 287 to 293 km/h, his 298 to 310; third to fourth at 353 to 355, his 362 to 369. The gearing is close to the same. `UP_UNDER` is 100 and `LEAD_S` 0.06.
4. The practice car has a rule of its own: up at 0.97 of the limiter (`driver/brain/place/src/lib.rs:87`), so it learns with changes earlier still than the game's.

## What he should see
It holds each gear to the top as he does, never changes up at 7,000, and does not change up while the nose is swinging out, unless the engine is on the limiter with nothing left. Game and practice car by the same rule.

## Beside Echo's next step
Echo's cause for the spin stands: the practice car forgives at 340 to 375 km/h with the override on. The change of gear falls inside that stretch, so whoever mends the car there should have the 0.2 s without push in it too. One thing different in each drive: the gears alone, on the same weights, would show what they are worth at row 3089.
The split and the order are the chair's.

TIER: check it — seen at once: yes; cheap to undo: yes
