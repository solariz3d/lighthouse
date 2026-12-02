# Packet: L283 on D, the AI line that crashes AC: guard and fix, done right

Written by the librarian on D, 2026-12-02 09:0x. **His word, 09:02:** "Ahhhhh, yes, lets first get the ai line crash fix done right. and then 3. we save carry the light for another time".
Tier: **prove it** (export, a file another program loads). Base: t180 `main` **2406936** (0.4.42). The mirrored apron (1293bee) is on L only and
touches the apron, not `src/export/ailine.js`, so the two merge later.

## Read first (the cause is found; do not re-derive it)
- `handback/p-l283-ai-line-A_2026-12-02.md` §6 (AC's load check, from its code) and §7 (the second crash path), and "Where I stopped".
- `handback/p-l283-ai-line-A_2026-12-02_evidence/diag/`: `README.md`, `acrays.draft.js` (the draft guard), `guardkn5.js`, `readlines.js`.
- His words and rulings: `briefs/t180_export_ai_line.md` 07:20-07:34 (L). L's handoff: `loop/handoff_t180_2026-12-02-L.md`, the L283 sections.

## The mechanism, in plain words (A §6.1, checked on L against both crash dumps)
At load, for each AI point, AC casts a ray straight down from 2 m above it, at most 100 m. If that ray finds a physics surface, it casts
two more from 0.6 m to each side, square in plan to the step from the PREVIOUS point (for point 0, the LAST point). It never checks that
the side rays found anything, and one that finds nothing crashes AC.
- **Path 1, any OPEN line:** point 0's "previous" is the far end, so its side is skewed and a ray can fall just off the road's first
  row (0.324 m behind it on his track). Lines: `ailine.js:156-157` (station 0 is point 0), `:163`, `:193-195` (written open).
- **Path 2, a road tilted past about 73° (atan(2/0.6)):** the uphill side ray starts under the road surface (point 415 on his track).
- The present guard, `clearVertical` (`:109-125`), reads only the tangent.

## Role 1, a builder pane (the chair names it)
1. **The guard.** Replay AC's load check, as above, against the meshes the export registers as physics surfaces: the centre ray, the
   stale "previous" (a centre miss leaves it where it was), the side sign, both side rays. Count a back-face hit under both readings
   (hit and not hit); refuse the line if either reading leaves a side ray empty where the centre ray hits. A refused line is left out
   and the export message says why in plain words, as the vertical refusal does. Start from `acrays.draft.js`; its 1 cm cross rule for
   a ray on a shared edge stays (A §7).
2. **The fix in the generator.** An open line's first point sits far enough into the road that a side ray pointing any way still lands
   on road: at least 0.6 m plus a margin (A's draft used 1.5 m; a station 2 m in clears it). Name the margin and why in the hand-back.
3. **Red first, on fixtures** (his track is on L only, and its line stays out of the public repos):
   - an open fixture whose 0.4.42 export the replay says crashes at point 0 (path 1);
   - a fixture tilted past 73° (path 2): the guard must leave its line out;
   - a closed lap and ELYSIUM-shaped pitch (a loop that pitches, not rolls): the line is still written.
   Each red on 2406936, green after.
4. **Unchanged where it should be:** every closed line byte-equal to 0.4.42 on the fixtures and his 27 tracks; open lines differ only
   where the first point moved (say how many bytes and which). The guard refuses none of his tracks' lines unless the replay says AC
   would crash on it, and then names the point.
5. **Comments and commits in plain words only.** Nothing from the disassembly (addresses, register names, instruction text) goes into
   the builder repo, its comments or commit messages: only the behaviour (A §7, the 07:34 ruling).
6. The mutation harness that covers `ailine.js` and the export, whole; the touched files' tests.

## Role 2, a reader who did not write it (C on L's plan; the chair picks on D)
The diff against the mechanism above; the fixtures' red-first; byte-equality; no disassembly text in the repo; and one export a reader
builds by hand that the guard should refuse, to see it refuse.

## Role 3, his hands (the proof)
A pane prepares, in a folder outside the repos:
- an open test track exported by 0.4.42 that the replay predicts crashes AC, and the same track exported by the branch;
- he loads each in AC (crash first, then load) when he chooses. Optional and his call: A's D1/D2 copies of his own line, when the
  laptop's export (sha256 731a463b) reaches D.

## Then
A landing pane: the whole suite once, build, no install and no release without his word. It joins 0.4.43 with the mirrored apron once
the laptop pushes `l279-apron-low-side`.

## After this, his item 3
The room's approved list, item 1: native seat-to-seat messages (`crossSessionInbound: "accept"`) and native worktrees
(`worktree.baseRef: "head"`), each checked against Claude Code's own docs first (`loop/handoff_lighthouse_2026-12-02-L.md`,
"Approved for after 0.4.42", and A's L277 finding: every seat runs in bypass). Its own packet when L283 is built.

NEXT: chair dispatches role 1 to a free builder pane when this ring lands; the pane rings the librarian when the red-first rows are green.

## Ruling on A's stop (librarian, 09:2x, D685; A's `handback/p-d685-ai-line-guard-A_2026-12-02.md` §2-§5, git-blob 451b8031)

A measured the packet's premise against lines AC is known to load and it does not hold: the replay refuses ELYSIUM's own line (2943, a
side ray under a road banked 75.4°) and 26 of his 31 installed lines, seven of which have a replay newer than the line (so AC loaded them),
including open lines whose point-0 side ray has nothing below it at all (x17, x03). So "a side ray that misses crashes AC" is true
sometimes (L's dumps) and false on D at least seven times. My packet built a refusal on a mechanism read from two crashes, with no
calibration against lines that load; A registered that unwelcome outcome before building, and it came true.

Ruled (A §5's option 1, not 3):
1. **Land only the generator fix.** An open line's first and last points sit `END_IN_M` = 1.5 m into the road (0.6 m reach + 0.01 m
   doubt + margin). Red first: an open fixture whose point 0 sits on the road's first row, red on 2406936, green after. Closed lines
   byte-equal on the fixtures and his tracks. It removes the one miss that has crashed AC (twice on L, point 0), and costs a closed line
   nothing.
2. **No refusal and no warning in the export.** The replay is not a discriminator: a warning would fire on 26 of his 31 lines, including
   lines that load, and a line that fires on most tracks gets ignored. `src/export/acrays.js` and the refusal wiring (`fromwords.js`,
   `exportwords.js`) do not land; the replay stays a probe in A's scratch and the room's evidence.
3. **For L (the discriminator):** compare L's `acs.exe` (sha256, size, date) with D's (22,890,776 B, 2025-06-06, sha256 `0df569c840f8303f…`,
   CSP present). If they differ, the crash may be L's build. Then, on L, his apron track exported by the branch and loaded in AC is the
   proof (role 3 moves to L: no track on D is known to crash).
4. Reader after A's commit: C or B, on the generator diff, the red-first row and byte-equality.
