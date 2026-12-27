# Packet D843, node clear: pane E: a bake that buries tar is refused

LAP: D843 — clear (graph D843)
TIER: prove it (a gate on the hub's land) — seen at once: no; cheap to undo: yes
Your D838 timing waits; you go back to it when this is handed on and the build is in. Keep `e-d838-draws` and `e-d838-on-main` as they are.

## His words
12:54, the name of his picture, a red ring round the drift track: "WTF DID YOU DO TO THE DRIFT CIRCUIT" (C:/Users/nname/Pictures/Screenshots/WTF DID YOU DO TO THE DRIFT CIRCUIT.png; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_drift_track_buried_2026-12-25.md:3)
A bake put 155 m of rock on the drift track, and nothing said a word: its tar is in no list the bake looks at.

## What must come out
1. **`tools/land/clear.cjs`:** `clear(heightAt) -> [{ what, way, metre, x, z, deep }]`, empty when no tar lies under the ground. It knows **all** tar the hub draws: every road of `outside/network.js`, the race circuit, every way of the drift track, and whatever else you find that is driven on (pads, aprons, the Hall's drive, the town's street). Each kind asks the piece that owns it for its height, no copied lists: a road added later is in it by itself.
2. **Fast enough to run in every bake:** a few seconds.
3. **What it finds today,** on the land in his program (935a5c6c): the drift track's 449 points must come out by themselves, and **anything else buried that nobody has seen yet.** Post that list as a row at once, "D843 BURIED TODAY": Alpha bakes only once and mends it with this.
4. A test: silent on a land that is right, loud on one with a hill heaped on one piece of tar of each kind.
Alpha puts the call into `tools/hub-land.cjs`: that file is not yours.
**Wrong if** a later bake covers a road, and he is the one who sees it.

**READ FIRST,** and name in the hand-back what you opened: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_drift_track_buried_2026-12-25.md, whole; `exo_memory/loop/evidence_drift_buried_2026-12-25/check.cjs` and `other.cjs`, the librarian's sums for two of the kinds.

## Yours
`tools/land/clear.cjs`, `app/test/hub-land-clear.test.js`, one line in `MAP.md`.

## How to work
- Code: `C:/consonance-scratch/e-d801-dishes`: `git switch -c e-d843-clear bad2b74300f0a8d00eb4f90feeb61fdf17763dda` (the next build's join, not pushed). Hand-back: `C:/consonance-scratch/e-d809-time-rec`: `git switch -c e-d843-clear-rec f4f5a1db6d02aa7e6f1601b6232f0e0c6ee4faa1`.
- **His hub is open since 12:42. Until I ring that it is closed:** write, read, and small sums only: one process, one thread, BelowNormal, under half a minute each, one at a time in the whole room (`node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js`). No bake of the whole land, no browser, no Blender, no test files but this one.
- When the function stands, commit it and post "D843 CLEAR STANDS" with the sha before anything else: Alpha merges it.
- No helpers. No new worktree. Delete nothing but your own scratch. Push nothing, install nothing.
- T-180 is public: no lap ids, room paths or his words in code or commits. `MAP.md` lines for new files go in the commit on the code branch.
- You may refuse or change this brief: say why, with what you saw. A file that is not yours: `raise_pull` first.

## Hand-back
`exo_memory/handback/p-d843-clear-E_2026-12-25.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; the kinds it knows and how many points of each; what it finds on today's land; its time; the test with its command; what tar it cannot see. This BASE line only:
    BASE: C:/consonance-scratch/e-d801-dishes bad2b74300f0a8d00eb4f90feeb61fdf17763dda

BASE: C:/consonance-scratch/e-d801-dishes bad2b74300f0a8d00eb4f90feeb61fdf17763dda
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_drift_track_buried_2026-12-25.md
NEXT: E hand_on exo_memory/handback/p-d843-clear-E_2026-12-25.md when its test is green and today's list is on the board
