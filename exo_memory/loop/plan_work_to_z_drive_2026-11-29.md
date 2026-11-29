# Plan: all of our work onto Z: (librarian, D, 2026-11-29)

## His words, 01:14 to 01:15 on D

- 01:14: "do you think we can move all of that to the HDD and always store our work there instead of the c drive SSD? and future work too"
- 01:15, after I told him G: is the NVMe and Z: the HDD: "well i want all of our work to go on the Z drive"

## The drives (measured 01:14, `Get-PhysicalDisk`, `Get-Partition`, `Get-PSDrive`)

| letter | disk | kind | free |
|---|---|---|---|
| C: | Seagate BarraCuda 120 SSD | SATA SSD, 930 GB | 84.3 GB |
| G: | Lexar NM790 2TB | NVMe SSD | 195 GB |
| Z: | ST3000DM008 | HDD, a 2,048 GB partition | 477 GB |

## What does not move, and why

- **`C:\Consonance`** (the seats' instance folders, `data/`). Claude Code keys every seat's session by its folder path (e.g.
  `~/.claude/projects/C--Consonance-instances-librarian`). Moving a seat's folder would cut it from its own history. This is the
  program, not the work.
- **`~/.claude`**: Claude Code reads it from the user profile.
- Windows, apps, games, and the caches of other programs (not ours).

## Phase 1, now, by a pane (P), each move through a heavy-run slot so no timing hold is disturbed

Each move is copy, verify (file count and bytes equal, then a hash sample), then remove the source. A source is never removed
before its copy verifies. Destination root: `Z:\consonance\`.

1. **The films and their tools in Downloads** → `Z:\consonance\films\`:
   - `fungi_samurai`, `fungi_samurai_v2`;
   - `everything_i_can_see`, `what_i_can_see`;
   - `always_returning`, `flame_passed`, `carried`, `seven`, `photon`;
   - `film_tools`.
   - First check that no seat's running process or open file names them.
   - Tell the Third Place where they went (it opens its earlier films, `third_place/` notes).
2. **The new film's working copy and frames**, `G:\consonance-scratch\mts` (18 GB) → `Z:\consonance\films\more_than_something\`.
   The first draft in Downloads stays where he will find it.
3. **Old T-180 backup builds** in `%LOCALAPPDATA%\T-180 Track Builder\*.before-*` (about 170, 2.2 GB) →
   `Z:\consonance\t180-backups\`. The newest five stay in place, including `.before-d679-c522ea6`, the one-step rollback.
4. The room's notes, briefs and handbacks that name a moved folder get one line saying where it went. Old dated entries are left
   as they are.

## Phase 2, after D680 lands (no pane working in a checkout)

5. **New work's scratch onto Z:**
   - set `scratch_dir` in `~/.consonance.json` to `Z:\consonance-scratch` (`consonance/tools/scratch.js`, D454);
   - update the briefs and packets that say "G:\consonance-scratch" for worktrees;
   - leave the janitor's prefixes as they are.
6. **The working repositories onto Z:**
   - the room (`Desktop\lighthouse`), the builder (`Downloads\t180-fresh`), the telemetry tool (`Desktop\blackbox`), the builder
     archive (`Desktop\t180-track-builder`), and `Desktop\worktrees`;
   - **this is a migration, not a move:** `room_path` in `~/.consonance.json`, the hooks, every seat's built CLAUDE.md, launch
     scripts, and any absolute path in tools or tests;
   - `node consonance/tools/portable-paths.js` lists the known sites;
   - its own packet, prove it, with a dry run and a rollback;
   - `lighthouse\consonance\src-tauri\target` (18 GB, a build cache) is not copied; it rebuilds on Z:.
6b. **The Third Place's tools**, when it rings that they are free (its message, 01:20):
    - `C:\Consonance\blender` (portable) moves to `Z:\consonance\tools\blender`.
    - `C:\Consonance\film-env` is **made again** on Z:, not moved, because a venv carries absolute paths. Same Python 3.12.10 and the
      same package versions (torch 2.14.1+cu130, numpy 2.5.5, soundfile 0.14.0, pillow 13.0.0). Then its `in_concert` copies move
      beside it.
    - **mts** (all of it, not only what_arrives) moves only when the Third Place rings that nothing of its holds a path into it. Its
      render, its painters and its join use absolute G: paths.
7. **Timings re-baselined:** every registered timing comparison (D642, drag-frame, sculpt-frame, the Even fixture rows) was read
   with the checkouts on C: and G:. After the move, the first timing session runs a new base on Z: before comparing anything. A
   build from the HDD is slower; the bars are about the app, not the build.

## Not in this plan, still his word

- Deleting caches that rebuild themselves (the NVIDIA and D3D shader caches, the pip cache). He has not said yes to these.
- Removing any film frames rather than moving them.
