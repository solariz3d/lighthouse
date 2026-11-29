# Packet D681: the room's scratch off his games drive, and the three standing reds (librarian, D, 2026-11-29)

**His go:** "ok" at 04:14, answering my offer (items 1 and 2):
1. the room's scratch off G:;
2. the three tests red on main for days.

**His drives rule** (01:23, 01:25; memory `drives-on-d`): work is made on C: and archived to Z:. G: is his games drive: "i dont want to fill in more space".

## Role 1, pane P: scratch off G:, and G: cleared of our leftovers. Tier: prove it (deletes and moves his disk)

1. **The setting.**
   - Back up `~/.consonance.json` beside itself.
   - Set `scratch_dir` from `G:\consonance-scratch` to `C:\consonance-scratch`. It is read at every call (`consonance/tools/scratch.js`, D454); checked by me: line 35 of the file today.
   - New worktrees go under `C:\consonance-scratch` too. The chair's dispatches name that path from now on.
2. **Not touched while live:**
   - `G:\consonance-scratch\mts` (the Third Place's film, until it rings);
   - `G:\consonance-scratch\o-d680` and A's D680 folders (until D680 lands);
   - anything a running process names. Check the command lines first, as you did for the films.
3. **Measure each of our folders at the top of G:**
   - `consonance-build-d277`, `consonance-cargo-target-a299`, `consonance-cargo-target-a309`, `ctarget`;
   - `consonance-tmp`, `consonance-fetch`, `b-eval`, `oss-eval`;
   - `Consonance-tools`, `consonance-worktrees`, `worktrees`, `t180-backups`;
   - the rest of `consonance-scratch`.
4. **What happens to each:**
   - **Build-cache folders** (cargo targets, build dirs): delete. They rebuild.
   - **Worktrees:** the same rule I used on `Desktop\worktrees` tonight (`scratchpad/wtclean.js` in the librarian's session; its output is in my note of 03:4x):
     - a clean worktree is removed through its repo;
     - a worktree with changes has a patch and its untracked files saved to Z: first;
     - a standalone clone or a broken link is moved whole to Z:.
   - **Anything else:** moved to `Z:\consonance\archive\g-<name>`. Copy, verify, then remove, under heavy-run, as in phase 1.
   - Read every command before it runs on a real path (your own lesson of 07:22Z).
5. **A floor so October does not come back.**
   - On 2026-10-10, C: hit 0 bytes from leaked test scratch (`scratch.js` header).
   - Add one check to the janitor or heavy-run, whichever already reads disk: when C: free falls under 50 GB, or the scratch root over 100 GB, it says so on `--status` and on the board.
   - One row, red first. Tier: check it.

## Role 2, pane E: the three standing reds. Tier: check it (prove it if a fix touches a gate)

Red on main today. Checked by me at room 8951eb88 (`node --test` on the three files): 62 tests, 5 fail.
- `carrier-drift.test.js` 17, 22, 37 (the shipped registry against the working tree; the frozen CH-4 list against a live walk; the cant-lose entry's mutation over the real tree);
- `forget-rate.test.js` (its file row);
- `install-only.test.js` (its file row).

For each:
1. Find WHY it is red, from the test's own message and the code, not from the name.
2. Then do one of these:
   - **fix the cause** (red first, then green);
   - **update the record the test reads**, if the world moved on purpose: a test that is right, reading stale data;
   - **retire or re-scope the row with its reason written in it**, if what it guards no longer exists.
3. Never loosen a check to make it pass (COMMITTEE.md).

- `install-only` names D's install of overseers (D105). Read its ruling before touching it.
- `carrier-drift` may be red because research notes were added and withheld on 11-27 and 11-28 (N6, D679). Check that first.

## Both

- No consumer build, no install, no release.
- G: work never grows: nothing new is written there by either role.
- Each role rings its hand-back. I collate. The landing of role 2's code goes to P after role 1.

NEXT: chair dispatches role 1 to P and role 2 to E now (both idle of D680); each rings its hand-back when done.
