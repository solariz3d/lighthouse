# Packet L392, node soundrender: pane O (map row 5)

LAP: L392 — T-180 fixes only; this node is the leaked Chrome tree. Read the shared part first: `exo_memory/loop/packet_l392_t180_bugs_2026-12-21.md`.
TIER: check it — seen at once: yes (a red that goes green, and a process count); cheap to undo: yes (test-harness cleanup on an unmerged branch).
SPLIT: O row 5 soundrender (this); A row 1; E row 2; B rows 3+4; C row 6; P rows 7+8. The shared packet has the whole split.

## His words, verbatim
- 00:36 L: "yes fix the bugs reported first, then, i have some new resources for you to see before continuing to build"

## The node
- Branch `o-l392-soundrender` from b7b8409, in your worktree `C:/consonance-scratch/o-l392-soundrender/`.
- The guard at `app/test/soundrender.js:128` leaks the re-parented Chrome tree (8 chromes; librarian/2026-12-15.md:15). So `app/test/preview-lod-frame.test.js` rows 1-4 pass alone and fail after it. Fix the cleanup so the tree goes with its parent.
- First find the one soundrender-using test that leaves the tree (eight app/test files use it). Must do: one `node --test` process running that test and then `app/test/preview-lod-frame.test.js`, red at b7b8409 and green at your HEAD, with chrome processes counted before and after (0 left). Those two files and nothing wider.
- Run headless, `--mute-audio`, title `zz-headless-test`, under `heavy-run.js` at BelowNormal.
- Files you own: `app/test/soundrender.js`, `app/test/preview-lod-frame.test.js`, `CHANGELOG.md`, `MAP.md`.
- Hand-back: `exo_memory/handback/p-l392-soundrender-O_2026-12-21.md`. Map line in `exo_memory/map/O.md`.

BASE: C:/Users/zackn/Downloads/t180-track-builder b7b840924b9f7909c135e9616292243ca826befe
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_t180_bugs_2026-12-21-L.md; git grep -l soundrender origin/main -- app/test (8 files); git cat-file -e origin/main:app/test/preview-lod-frame.test.js (ok)
NEXT: O hand_on exo_memory/handback/p-l392-soundrender-O_2026-12-21.md when the pair runs green with 0 chromes left and o-l392-soundrender is pushed
