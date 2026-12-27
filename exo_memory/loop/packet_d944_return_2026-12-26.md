# Packet D944, node return: pane B: the hub comes back by itself

LAP: D765 — return (graph D944)
TIER: prove it (concurrency) — seen at once: no; cheap to undo: yes
SPLIT: Charlie the C: drive (D938), then the player's own cars on the tables in Assetto (D942); Echo the Sports-125 (D931) and the shots' table (D935) as soon as the machine is free, and between them where roads meet in the Assetto world (D943); Alpha what the world costs in Assetto (D940), then the wind, the palms and the green (D934); Bravo the frames after the hub shows (D926), then the hub's return from a lost graphics device (D944), then the loader that loads only what shows (D936); Oscar the light of the world in Assetto (D939), the sand's gain (D937) when the game is closed; Papa how the other places meet their roads (D941), and between them the Assetto world made lighter (D940) as soon as its limit is named, Harmonia the timing and the landings

## His words
26 December, 15:56: "i clicked the hub window, it resized and bugged out didnt come back white screen". He had to start the program again.

## Where it stands
C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_hub_white_after_a_click_2026-12-26.md: what was checked in his hub's own log, and what is only inferred. In short: after one stop of 587 ms nothing was drawn any more while the page went on; that is how our renderer behaves once its graphics device is lost, and `app/home` has no hand for it. That the device was lost is not written anywhere.
One thing more from the same log: at about 15:53:50, over two minutes before, there was a stop of 584 ms and the hub drew on after it. So such a stop alone does not make the white window; what differed the second time is worth knowing.

## What must come out
1. **Red first.** In a hidden hub, lose the device while it runs and see the dead stage. Then resize many times quickly: does the loss come by itself? If it does not, say so; the return is built all the same.
2. **The hub comes back by itself,** by the ways that exist (`releaseWorld`, `restoreWorld` in `app/home/page.js`), at the place he stood, over a dark screen, never a white one. By figure: seconds from the loss to the hub.
3. **Why it was lost is written into the hub's log:** reason, message, size, in front or not. Next time we know.
4. At most a few tries in a row; then a plain line and a button, no endless round.
5. **A resize makes one new size, when the pulling ends,** not one at every step.
6. A device lost while the hub is put away or held for the game comes back too. Oscar's `o-d914-back` 666081ec holds the hub while the game runs and is joined later: say what the two need of each other.
**Wrong if** a lost device still leaves a dead window; or the return loops; or he has to start the program again.

READ FIRST: exo_memory/research/webgpu_loading_without_stops_2026-12-23.md, then C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_hub_white_after_a_click_2026-12-26.md, then WebGPU's own text on a lost device (`GPUDevice.lost`, its reasons) and three's `onDeviceLost` in the vendored file.

## How to work
- First D926: its look, its hand-on. Then `git switch -c b-d944-return` from your b-d926-click. D936 comes after this, on top of it; its draft stays.
- **While his hub or his game is open, one hidden hub of ours at a time.** Give every run that opens one `--on C:/consonance-scratch/one-hidden-hub`, the short lane too: the line then lets only one work. Never provoke a loss that can reach his window: lose your own page's device by its own `destroy()`, do not crash the card's process and do not load the card on purpose.

- Runs hidden, muted, BelowNormal, through heavy-run. **His builder or his game open stops nothing: runs go on hidden and at low priority; only a frame-time figure and an install wait for it. First thing to see within 15 minutes.** Look for a timing's hold before a run; reading, writing and small tests never wait. No helpers, no new worktree. Push nothing, put nothing on his machine.
- T-180 is public: no lap ids, room paths or his words in code or commits.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d944-return-B_2026-12-26.md` in `C:/consonance-scratch/b-d799-hall-rec`, ten lines at most: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; what came of each point; what is weakest; the changelog line. This BASE line only:
    BASE: C:/consonance-scratch/b-d812-begin c94c23e804e6d29ac849b78e77cd60f5618ee431

BASE: C:/consonance-scratch/b-d812-begin c94c23e804e6d29ac849b78e77cd60f5618ee431
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_hub_white_after_a_click_2026-12-26.md
NEXT: B hand_on exo_memory/handback/p-d944-return-B_2026-12-26.md when a hidden hub whose device was lost has come back by itself where it stood
