# Classic, Modern and Active go into the next build (librarian, D, 2026-12-25 11:4x)

**HIS, 11:36:** "why isnt the classic, active, and modern in the change car list"
**HIS, 01:48:** "when the list opens up, it shows, classic, modern, then active, three configerations for each t-180"

**What he will see:** Change car opens each T-180 to Classic, Modern, Active, in that order.

## READ FIRST
- His words above; `exo_memory/loop/note_car_list_and_protos_2026-12-25.md`.
- `exo_memory/research/t180_v013_against_the_builder_2026-12-25/06_controls_setups_csp.md`:153-160, 222, 243: the setup item, its three values, the open point about the default.

## Checked
- It is built: T-180 `l/p-l406-carlist` ecd88ade, two commits, six files and the CHANGELOG. It is in neither main nor `r-d835-join` 4ccdb3f9. No piece of today held it.
- Tried with `git merge-tree` onto 4ccdb3f9: two conflicts, `CHANGELOG.md` and `app/test/home-controller.test.js`; the code files merge by themselves. That is text only: nothing was run, and its Rust has never been compiled.
- On that branch Modern and Active start nothing, and the hub says so (`launch.rs`, kind `steer_not_yet`).

## A. Into D835: the list as it stands on the branch
Both conflicts keep both sides. Rust compiled, the touched files' tests once, one picture of the open list beside the rev panel (both are in the car select since).
TIER: check it — seen at once: yes; cheap to undo: yes

## B. Right after: Modern and Active start the race
One builder. The hub writes a setup of its own holding only the steering item, and names it in the race file. Never his saved setups: not opened, not listed, not written over. How the game writes that item has not been seen.
**It needs the game open once. He is asked by me; nobody starts it before his word.** The code can be written before.
Not guessed at: if the item does not take, the hub goes on refusing, for a race that quietly starts on Classic is worse.
TIER: prove it — seen at once: no; cheap to undo: yes

**Wrong if** he opens Change car in the next build and does not see the three; or picks Active and drives Classic without being told.
