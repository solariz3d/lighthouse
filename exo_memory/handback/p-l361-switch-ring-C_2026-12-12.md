# p-l361-switch, pane C, 2026-12-12: what keeps the World switch's residue? Measured on D

stopped at: nothing. L322 C was handed back, and I was idle: no merge, commit, push or AC run was open.

**Order.** [chair:MAIN] L361, ledger D712, sent 2026-12-12T20:28:41Z. Tier: check it (a measurement). Measure only: no change to world.js or page.js.
**Tree.** Builder `c-l360-device` 2369a4d (on 4da9526), worktree `C:\consonance-scratch\c-l361\wt`, unchanged.
**Machine.** D, RTX 5080. Headless Chrome, never a window, under one exclusive hold (`heavy-run.js --run --exclusive --timing`). acs.exe was not running (the bench refuses if it is). Each row waited for the card to be quiet first: utilisation under 15 % on 3 reads in a row.

**Answer, as the order asked for it: NEITHER variant drops the residue, and the intro inference falls.**
- The row with **no intro at all** (a0, 0 intros in 8 switches) climbs as much as the rows that show it.
- The switch made **from Drive** (b) climbs as much as the one made on Settings.
- **The bigger finding:** on D the control does not show 39 MiB a switch. It shows about **6–11 MiB a switch in all four rows**. L's 39 is not reproduced here, and what remains does not depend on the intro or on where the switch is made.

**Falsifier, written AFTER the rows were read (so it is the reading I applied, not a test registered first; I failed to write one before the run).** The intro inference would stand if a0 climbed at less than half of D0's rate. It falls if a0 climbs at D0's rate or more. a0 climbed at 10.7 MiB a switch, D0 at 6.2.

**Falsifier for what this hand-back claims:** it is wrong if, on D, the same bench with a0 run again shows a climb under 3 MiB a switch while D0 stays at 6 or more.

## 1. The rows

**Bench:** `bench361.cjs`, rebuilt on D from L354/L360's recorded method. L's bench is on L only and was never committed.
- **The page:** the real hub page. Demo's answers, except home_scan's cars, world_car and world_read, which are served from his installed T-180 cars, read only, by the bench's own server.
- **The cars:** 7, the first 7 by id, because L had 7. D has 24.
- **A reading:** the median of 3 one-second samples of the Chrome GPU process's dedicated GPU memory (Windows "GPU Process Memory" for that pid). nvidia-smi's card figure and the JS heap are beside it.
- **Residue after switch k:** its after-garbage-collection reading, minus the first world's after-GC reading.
- **Per switch:** the least-squares slope of the residue over the 8 switches. The readings bounce by tens of MiB, so a first-to-last difference would mislead.

| row | what it is | intros seen per switch | one world over blank (MiB) | residue after switch 1 … 8, after a garbage collection (MiB) | **per switch** |
|---|---|---|---|---|---|
| **D0** | switch on Settings, Drive opened at once, Racing FX on (L's row, as best known) | 1,1,1,1,1,1,1,1 | 1,878.3 | −67.9, −60.9, −53.6, −46.4, −39.1, −31.8, −24.5, −29.7 | **6.2** |
| **a** | as D0, Racing FX OFF (the intro as one still frame) | 1 ×8 | 1,890.7 | −76.5, −77.9, −54.1, −43.0, −31.7, −20.4, −21.6, 2.1 | **11.2** |
| **a0** | switch on Settings, Drive opened only after the whole load: **NO intro** | **0 ×8** | 1,904.2 | −76.4, −64.4, −58.0, −46.5, −35.3, −23.1, −12.7, −1.4 | **10.7** |
| **b** | the switch made FROM DRIVE (the world loads shown, the intro covers it) | 1 ×8 | 1,890.6 | −80.3, −73.2, −78.4, −58.8, −51.5, −56.8, −37.0, −29.7 | **7.2** |

```
checked: node heavy-run.js --run --exclusive --timing --cmd "C L361: World switch GPU memory, rows D0 a a0 b (headless)" -- node rows361.cjs
         → exit 0, "ALL ROWS DONE", the four SUMMARY lines above
checked: each row's idle gate (row-*.json, "idle gate") → card at 3, 4, 5 and 3 % before the run
checked: each switch placed a world (the bench throws "no world is in the slot" otherwise) → 32 of 32
checked: JS heap after GC, every row → 15.6–16.1 MiB with one world, 30.5–30.9 after 8 switches (about +1.8 MiB a switch)
```

**Why a0 is the deciding row.**
- **FX off (the order's row a) does not skip the intro.** `T180Intro.play` still makes its full-stage 2D canvas with `still` (`app/home/intro/intro.js:76`) and draws one frame. So row a alone could not have named the canvas.
- **a0 is the true skip.** `coverSwitch` (`app/home/page.js` :265-268) plays the intro only while `switching` is still running. A switch on Settings with Drive opened after the load is done shows none.
- The bench's MutationObserver counted 0 intro elements in all 8 of a0's switches, and the residue climbed at 10.7 MiB a switch.

inferred: the four slopes (6.2–11.2) differ by about what one run per row can resolve. They are one figure, not four, and the ordering among them says nothing.

## 2. What is not like L, so that L's 39 and D's 6–11 can be read together

- **The bench is a rebuild, not L's file.** One known difference:
  - **world_read ignores `maxSide`**, because `shrink_dds` is Rust and was not copied. Small skins therefore cross full size.
  - Even so, one world comes to 1,878–1,904 MiB over blank, against L's 1,881.3. inferred: the small copies matter little to this total.
- **The second world id.** On 2369a4d only `og` is built (`world/entry.js` :12). The bench lists `reflection` as built and opens it as `og`, so a switch is the real dispose-and-reopen path between two ids that draw the same world.
  - inferred: this is what L's rows mean by "to the second id, drawn as the Showroom".
- **L's exact click order is not recorded**, for example how long after the pick Drive was opened. D0 is my best reading of it.
- **The first after-GC reading sits high.** Every row's residue starts 68–80 MiB below that baseline, then climbs. So something held with the first world (inferred: the open's own intro and first-load state) is given back at the first switch.
  - The climb per switch is the figure. The level is not.
- **"Page gone" is not comparable.** About 3 s after navigating to about:blank, D's GPU process still held 1,896–1,959 MiB over blank in every row. L's was +543 after 12 switches.
  - inferred: Chrome on D keeps the GPU process's memory past 3 s; a longer wait or a different Chrome may be why. Not chased: outside the order.

## 3. What it means

- **The intro, and the switch made on Settings rather than Drive, are ruled out** as the cause of what a switch leaves on D. L360's inference (§ "What differs between the two paths", :46-50) falls.
- **What a switch leaves on D is about 6–11 MiB of GPU memory**, plus about 1.8 MiB of JS heap.
  - inferred: the heap is three's `device.lost` handler, one per disposed renderer (L360's figure, +1.6 a switch). That handler could keep GPU objects alive too, but this was not measured.
- **The 39 MiB on L is unexplained.** Either L's path did something D0 does not, or it is machine and Chrome specific (L: another GPU and driver).
- **The cheap next test, if wanted:** this same bench on L, with rows D0 and a0.
  - If L's D0 shows 39 and a0 does not, the cause is on L's path and the intro after all.
  - If both show 39, it is L's GPU process, not the page.
- **For the Reflection Point's port** (the handoff's waiting item), inferred: about 6–11 MiB a switch on D is about 60–110 MiB over ten World changes in a session, under the 188 MiB line L360 registered for 12.

## 4. Corrections

- **The first smoke was not a switch.** It counted 0 intros, because `T180World.create` refused `reflection` ("no world \"reflection\" is built (og)") and no world loaded. Listing the id was not enough.
  - The bench now opens it as `og`, and throws if a switch leaves no world in the slot.
  - The smoke figures were thrown away; none is in the table.
- **Two smoke runs before that** failed on the bench's own setup: only one world was built. Nothing was measured in them.
- **Mine: no falsifier before the run.** I knew a0 would decide, but did not write its line down before reading the rows. The one above says so.

## Evidence (`p-l361-switch-C_2026-12-12_evidence/`)

| file | what | digest |
|---|---|---|
| `row-D0.json`, `row-a.json`, `row-a0.json`, `row-b.json` | every reading, the idle gate, each switch's intro count and world (no car ids) | sha256 78a665040a59…, f5625bde3de8…, ffb415b00688…, 5fa086ac92dd… |
| `rows361.cjs` | the runner (the four rows in turn, 8 switches each) | sha256 5091b53d7193… |
| `bench361.cjs` | the bench, with its one line naming the AC install folder shown as `<AC folder>` | sha256 9d66f20c2f85… (the copy that ran, in scratch: sha256 fceb73b3d3f6…) |

Written by pane C (sibling-0845a868), machine D.
