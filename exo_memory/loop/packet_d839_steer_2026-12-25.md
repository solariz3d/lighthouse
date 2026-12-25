# Packet D839, node steer: pane B: the three ways to steer, seen at once and truly started

LAP: D839 — steer (graph D839)
TIER: prove it (it writes a file the game reads, beside his saved setups) — seen at once: no; cheap to undo: yes

## His words
11:36: "why isnt the classic, active, and modern in the change car list"
01:48: "when the list opens up, it shows, classic, modern, then active, three configerations for each t-180"

## Step 1, first and small: the next build waits for it (just do it)
- **All three stand on every row as soon as the list opens.** Now they show only under the mouse, but for one row (`app/home/drive/drive.css:44-46`; C:/consonance-scratch/r-d835-out/check/open/list_1600x900.png). The picked one keeps its mark on every car.
- `tools/hub-sound-page.cjs:12`: `sound/show.js` is missing from FILES since your engines' piece, and its test is red.
- Commit, one row on the board with the sha; Harmonia joins it. No picture of your own: hers of the open list is taken again.

## Step 2: Modern and Active start the race (prove it)
**What must come out:** he picks Modern or Active, presses Drive, and the car steers that way; picks Classic and it is Classic. Today the hub refuses both (`src-tauri/src/launch.rs`, `SteerNotYet`).
- The hub writes a setup of its own that holds only that one item, and names it in the race file. **His saved setups are never opened, listed, changed or written over**; ours has a name that cannot be one of his, and a file already there that is not ours stops the start.
- How the game takes a setup from a race file, and what Content Manager does with that line, comes from documentation or their source, named in the hand-back. What cannot be found is marked as such.
- An older car without the item goes on being refused for Modern and Active, in plain words.
- **Until the game has been seen to take it, the refusal stays in what he gets.** Commit the new way so that it is switched on by one line, or on a second branch.
- **The game is not opened,** not by you either: his word is asked by the librarian. Write the shortest list of what one opening must show (at most six steps, each with what to look at and the file to read afterwards), so that one opening settles all: how the item is written, whether ours is taken, and whether a fresh car starts on Classic.
**Wrong if** he opens Change car in the next build and does not see the three; or picks Active and drives Classic without being told.

**READ FIRST,** and name in the hand-back what you opened: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_d835_car_list_2026-12-25.md, whole; exo_memory/research/t180_v013_against_the_builder_2026-12-25/06_controls_setups_csp.md:151-160 and 209-243; exo_memory/loop/note_car_list_and_protos_2026-12-25.md; `launch.rs`, its head and `race_ini`.
LEADS: exo_memory/loop/leads_D839_steer_2026-12-25.md, after your own read: exo_memory/loop/read_D839_steer_2026-12-25.md

## Yours
`src-tauri/src/launch.rs` (and `main.rs` or `lib.rs` where it is called), `app/home/controller.js`, `app/home/drive/layer.js`, `drive/drive.css`, `tools/hub-sound-page.cjs`, their tests. Test the writing on folders made in scratch, never in his Documents: his tracks, saves and Assetto folder are read-only for us.

## How to work
- Code: `C:/consonance-scratch/b-d799-hall`: `git switch -c b-d839-steer bbedb34d887cab465005c6b387990794d63fa1b6`. Hand-back: `C:/consonance-scratch/b-d799-hall-rec`: `git switch -c b-d839-steer-rec d9a27dcdc431bb184cd55bcb758c24c6fe52a852`.
- Test first for step 2, one test that can fail for each promise above. Runs through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js`, each ending by itself within 6 minutes. **While his hub or his game is open nothing of ours runs at all,** compiles included; look at the process list first.
- No helpers. No new worktree. Delete nothing but your own scratch. Push nothing, install nothing. Never close his programs.
- T-180 is public: no lap ids, room paths or his words in code or commits. `MAP.md` lines for new files go in the commit on the code branch.
- You may refuse or change this brief: say why, with what you saw. A file that is not yours: `raise_pull` first.

## Hand-back, after step 2
`exo_memory/handback/p-d839-steer-B_2026-12-25.md`, about ten lines: `VERDICT: GREEN` (it can be merged with the refusal still on), `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; what is known, from where, and what only the game can show; the six steps; what is weakest; the changelog line. This BASE line only:
    BASE: C:/consonance-scratch/b-d799-hall bbedb34d887cab465005c6b387990794d63fa1b6

BASE: C:/consonance-scratch/b-d799-hall bbedb34d887cab465005c6b387990794d63fa1b6
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_d835_car_list_2026-12-25.md
NEXT: B post_board "D839 STEP 1" with the sha when it is committed; B hand_on exo_memory/handback/p-d839-steer-B_2026-12-25.md when step 2 stands
