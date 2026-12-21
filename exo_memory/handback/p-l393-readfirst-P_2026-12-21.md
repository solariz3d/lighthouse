# Hand-back: L393 readfirst (pane P, L, 2026-12-21)

VERDICT: GREEN
READ FIRST opened: 1, 2, 3, 4, 5, 6, 7 (all seven). 1 whole; 2 as the whole map (260 lines, Read); 3 at "Answer first" (:12-25) and "What it asks of a track" (:140-165); 4 at :212-243; 5 at §3-4 (:44-58); 6 at §2-3 (:67-181); 7 at :588-639.
Packet: `exo_memory/loop/packet_l393_readfirst_2026-12-21.md`. Harmonia's landing packet: `exo_memory/loop/packet_l393_land_2026-12-21.md`.

## What was built
One numbered item, 11, at the end of "What a dispatch carries" in `consonance/src-tauri/brief/BUILDING.md` (new :295-301). It says that when the lap's map carries a READ FIRST list, the chair copies it unchanged into every pane packet and into Harmonia's landing packet, and each hand-back names by number which items it opened and which it did not. The item has a Why line citing `exo_memory/loop/map_blender_world_2026-12-21-L.md`:218 and naming L393 as the first lap to carry it. It also has a Falsifier: three laps on, a lap whose map has a READ FIRST block and whose hand-backs carry no `READ FIRST opened:` line. Its instrument is `grep -L "READ FIRST opened" exo_memory/handback/p-<lap>-*`.
- Branch `p-l393-readfirst`, commit 40b0460bc on base def871239, pushed.
- checked: `git show --stat HEAD` → 1 file, 8 insertions(+). `wc -c BUILDING.md` → 57,247 B, against 56,460 B at base.

## Proof (tier: prove it)
- Red first. At the base, in the worktree: `grep -c "READ FIRST" consonance/src-tauri/brief/BUILDING.md` → `0`, exit 1.
- Green after the edit: the same command → `3`, exit 0. `grep -n "^1[01]\. "` → item 10 at :286, item 11 at :295, so the numbering runs on.
- The existing tests that read BUILDING.md's text: `node --test consonance/tools/boundary-check.artifacts.test.js consonance/tools/identity-diff.test.js` in the worktree → tests 13, pass 13, fail 0, exit 0. That includes identity-diff's real generation, which checks that every line of the consumer build is registered, and the new item contains "the keeper".
- main.rs inlines the whole of BUILDING.md into the chair's intake (`main_intake`, :9842-9866).
  - checked by reading: its tests (:9922-9933, :24755-24773) assert only that "# Building with Consonance" is present and that two dated-tail phrases are absent. No test caps the intake's size.
  - inferred: those tests stay green. I did not run cargo. Slot 1 was holding Harmonia's L392 cargo test and release build, and the full check is the lander's.

## The overlap check the packet asked for
- `git show def871239:consonance/src-tauri/brief/BUILDING.md | grep -n "READ FIRST\|research"`: no READ FIRST line. One "research" hit, at :96, which is a citation inside the outside-critique rule and is unrelated.
- A wider grep (`word for word|landing packet|opened|copies`) found the nearest neighbours: :326-330, the chair's `lap-row.js --opened` row, and :494, the lap row's "which paths were then opened". These record which map paths the chair opened. The new item is about which research the panes and Harmonia opened. They are adjacent, and nothing contradicts.
- The same grep over COMMITTEE.md and LIBRARIAN.md at def871239 found no READ FIRST. LIBRARIAN.md:58 lists `research/` as carried in full, for the librarian only, and does not conflict.
- **Where else it could go (a pointer, not built; not my file):**
  - COMMITTEE.md, "The hand-back", is the pane's own rule for what a hand-back holds. The item's last clause ("each hand-back names…") is a pane duty, so a one-line mirror there would reach panes that read only their core.
  - LIBRARIAN.md, the map's shape, could also name the READ FIRST block as a part a map may carry.
  - BUILDING.md is still the right master, because the copying is the chair's act. Whether to mirror it is the chair's or Harmonia's call.

## Corrections, my own
- None to the work. On the process: Harmonia's exclusive timing hold for the L392 landing stood from 07:45Z to about 08:14Z. In that time I ran nothing beyond reads, and waited on the clear with one background until-loop, not a polling loop.

## Left out, and why
- cargo test: see above. It is the lander's, and the lock was Harmonia's.
- No CHANGELOG entry. This is a brief, not builder code, and the room's briefs carry their history in the Why lines.

## On disk
- Worktree `C:/consonance-scratch/p-l393-readfirst/` on `p-l393-readfirst` at 40b0460bc. It stays until Harmonia lands it, then it is removed.
- Push gate: `C:/Consonance/data/push-gate.jsonl`, row 2026-12-21T08:17:14.132Z, session 6e6e002c, decision allow, scanned `p-l393-readfirst`. `git ls-remote --heads origin p-l393-readfirst` → 40b0460bc69dab769e93bb3316e30bd8ec0c7e66.
- Nothing left running.

BASE: C:/consonance-scratch/p-l393-readfirst def871239ca8488ddd0fc33c809b24273aa2879e
NEXT: Harmonia lands p-l393-readfirst (40b0460bc) with L393 per `exo_memory/loop/packet_l393_land_2026-12-21.md` and installs the brief, when the lap's graph reaches the land
