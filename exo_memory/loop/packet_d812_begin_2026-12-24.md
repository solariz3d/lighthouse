# Packet D812, node begin: pane B: the road begins where he clicks

LAP: D765 — begin (graph D812)
TIER: prove it (the saved track's start place is stored data) — seen at once: no; cheap to undo: no
SPLIT: B where the road begins; O all the places in the builder, far ones first; P rock and buildings that hide the track and are hidden by it; C the door from the hub and back; then E joins the four and looks at the whole as he would use it. A is on the power line (D811). Yours here: begin.

## His words
13:43 today: "dont forget the exporting the world into track builder for me to finally build the actual t-180 track that endurance races throughout the world, the same shape and pattern, it is beatitful, but when i was a kid, i played this game on my ps2 called thrille ville, sort of same concept, this world, different themed areas and then drawing a coaster through them, the track builder is sort of the same". 12-14: "we port the environment into an experimental test version of builder to let me see the environment in the preview to build the track within". (C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_draw_in_the_world_2026-12-24.md:3-4)

## What must come out
**He clicks the ground, turns an arrow, and draws from there.** Today the first piece starts at 0, the middle of the hub, and nothing sets it. The document already holds `start: { pos, heading, pitch }` (`src/core/README.md`): use it, no new field unless you must, and then say why.
1. With the world on and no road yet: a point on the land under the mouse, an arrow he turns, then the usual drawing. He must see how to begin without asking: one short line on the page at most.
2. Saved, opened again and undone like the rest; moved later the same way while the road has pieces.
3. A track without a world, and every track he has saved, opens and draws exactly as before.
The land's height under a click: `land.js` is plain sums. Rock over a hollow, water and the hub's own floor: say what a click there does.
**Wrong if** an old track file reads or saves back any differently; test that first, on made-up documents. His own saved tracks are not opened.

**READ FIRST,** and name in the hand-back what you opened: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_draw_in_the_world_2026-12-24.md; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/plan_world_in_builder_2026-12-23-L.md; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_world_in_builder_2026-12-22-D.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d768-proof-E_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d768-landing-R_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/research/hub_like_butter_2026-12-24.md.

## Yours
`src/core/`, `src/doc/`, `app/core/`, `app/palette/`, `app/index.html` in few lines. O has `app/preview/worldview.js`, P `app/preview/renderer.js`, C `app/preview/index.js` and `app/home/`. `app/preview/preview.js`: B the pointer's lines, P the depth's; say on the board which lines you take.
Aim: 60 minutes. Half an hour over it: hand on what stands, with the rest named. **It need not be done tonight.** At 22:55 commit what stands and let nothing run; go on when the chair says so.

## How to work
- Code: a new worktree `C:/consonance-scratch/b-d812-begin`, branch `b-d812-begin`, from `6f96df70` in `C:/Users/nname/Downloads/t180-fresh` (T-180 main, installed). `C:/Users/nname/Downloads/t180-fresh` itself is never built in.
- Hand-back: your own landed worktree `C:/consonance-scratch/b-d808-learn-rec`, used again to save the disk: see that nothing uncommitted lies in it, then `git switch -c b-d812-begin-rec b2c46673473c94cb0b7603e645d9a541aaefa447` (the room's main).
- C: has 68 GB free and the limit is 60: make no other worktree.
- **Bench:** `world/map-stills` for a picture of the arrow on the land; `node --test` on the document's, the core's and the undo's own files. What a bench cannot do becomes a setting of it, never a loose script. The proof is the one named above; Harmonia runs the suite once at the landing.
- Before each batch of commands look for `C:/Consonance/data/heavy-run.hold` with Glob, not with a shell. While it stands, start no process at all: Read, Edit and Write only. Heavy work goes through `heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>` (in `C:/Users/nname/Desktop/lighthouse/consonance/tools/`), started in your own checkout, with an end of its own at 6 minutes, and your ending step takes the pid of that very run. D811 goes first in the queue until it is installed.
- He is away: no window on his screen, no sound, no question to him, nothing of his closed. Headless browsers muted, titled `zz-headless-test`, none while `t180-track-builder.exe`, `T-180 hub preview.exe` or `acs.exe` is open; `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core`.
- T-180's repository is public: no lap ids, room paths or his words in code or commits. Push nothing. Delete nothing but your own scratch; under 60 GB free on C:, no new worktree.
- **His PC while he is away** (his word, 13:30; whole in `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_the_world_between_2026-12-24.md`, the part of that name): before each heavy run, and every 10 minutes in a long one, `node C:/consonance-scratch/main-day/pcwatch.cjs --once`. Stop the run, let it cool and say so on the board at 80 C on the card for a minute, under 12 GB of memory free, or under 60 GB free on C:. Two heavy slots however many helpers; never two open hubs beside a build; frames capped at 60 outside a timing run; no change to fans, clocks, drivers or power; no restart; nothing installed but the T-180 builds. Close your own browsers after each run, by their process ids. Nothing of ours runs at 23:00.
- You may refuse or change this brief: say why, with what you saw. A file that is not yours: `raise_pull` before you hand on.

## Hand-back
`exo_memory/handback/p-d812-begin-B_2026-12-24.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; the test on old documents with its command; three pictures: click, arrow, first piece; what is weakest; the changelog line, and one `MAP.md` line for each new file under `## MAP.md lines for Harmonia`. What missed its mark is taken out and named; GREEN means the branch can be merged. This BASE line only:
    BASE: C:/consonance-scratch/b-d812-begin 6f96df700be6d0b9d035adaf2e4f32b8ac06a7d5

BASE: C:/consonance-scratch/b-d812-begin 6f96df700be6d0b9d035adaf2e4f32b8ac06a7d5
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_draw_in_the_world_2026-12-24.md, C:/Users/nname/Desktop/lighthouse/exo_memory/loop/plan_world_in_builder_2026-12-23-L.md
NEXT: B hand_on exo_memory/handback/p-d812-begin-B_2026-12-24.md when the rows above stand
