# L283 diagnostic copies of the crashing AI line: what each tests, and what his load would mean

Pane A on L, 2026-12-02. Made with plain node from my scratch copy of the export's `ai/fast_lane.ai` (154,952 B, sha256 `731a463b…`).
His AC folder was not written.

**The copies are not committed. This room is public, and they are his track's line.** They sit untracked beside this note. To make them
on D instead, run `diagcopy.js` (committed here) on D's own copy of that export's line:
- `node diagcopy.js <copy of fast_lane.ai> D1_fast_lane.ai 0-0`
- `node diagcopy.js <copy of fast_lane.ai> D2_fast_lane.ai 0-0,402-1610`

Check the result against the sha256 below. The source line must be the 731a463b one.

| copy | bytes | sha256 | points | what is dropped |
|---|---|---|---|---|
| `D1_fast_lane.ai` | 154,860 | `087c4f16b210390c…` | 1,683 | point 0 only |
| `D2_fast_lane.ai` | 43,632 | `8a93bf34a85f5ec1…` | 474 | point 0, and points 402-1610 (every point whose road normal is more than 70° from up) |

`diagcopy.js` keeps every byte of a kept point, except what removing points makes untrue:
- the ids, renumbered;
- the cumulative lengths, re-summed;
- at the one point before a removed stretch: its distance, forward vector and grade to the new next point.

## What each tests (both rest on the hand-back's §6, AC's own load check read from its code)

AC checks each AI point as it loads the track:
- a ray straight down from 2 m above the point, at most 100 m;
- if that ray finds road, two more rays from 0.6 m to each side, square to the step from the PREVIOUS point (for point 0 that is the
  LAST point).

AC never checks whether the two side rays found road. One that finds none crashes the game. The crash dump's `Rdi` register holds the
index of the point it died on.

Two ways this line can make a side ray find nothing:
1. **Point 0 of an open line.** Its "previous" point is the far end, so its side is skewed, and one ray falls 0.324 m behind the road's
   first row.
2. **A road tilted past about 72°.** The side rays start only 2 m above the point. On the uphill side, 0.6 m across a road that steep,
   the road surface is above the ray's start, so the ray never meets it.
   - This is inferred from the geometry and replayed by the draft guard (`acrays.draft.js`).
   - The limit is atan(2/0.6) = 73.3° on a flat section. It comes a little earlier on this cupped road, at the line's point 415, where
     the normal is 72.4° from up.

The draft guard replays AC's pass under four readings: which meshes count as physics (narrow or wide) × whether a surface is met from
behind. Its predictions agree under all four (`readings.js`):

| line | predicted | his load would show |
|---|---|---|
| the original (731a463b) | crash at point 0 | **seen**: the 07:18 dump has `Rdi = 0` |
| **D1** (point 0 dropped) | crash at **point 414** | a crash whose dump shows `Rdi = 0x19e` (414) confirms mechanism 2 exactly; a load means AC meets the road some other way and mechanism 2 is wrong |
| **D2** (point 0 and the steep stretch dropped) | **loads** | a load confirms that these two are the only causes on this track; a crash's `Rdi` names the next point to read |

- **Crash at point 0 with either copy:** the copy is wrong; tell me.
- **Crash with `Rdi` at another point:** that index is the next thing to read.

## Where it goes on D, for his load (his hands only; nothing of ours writes there)

The copies fit **only** the export they came from: track folder `t180b_apron_test_banking_test`, whose kn5 is 43,534,079 B, sha256
`5748c36dd613b1c2…`.
- If D does not have that exact export, either carry the whole folder from L's AC, or re-export the same save on D with the same build
  (1293bee). In the second case, check that its `ai/fast_lane.ai` is sha256 `731a463b…` before using these copies.
- **With AC and Content Manager closed:**
  1. In `assettocorsa\content\tracks\t180b_apron_test_banking_test\ai\`, rename `fast_lane.ai` to `fast_lane.ai.orig`.
  2. Copy `D1_fast_lane.ai` in, named `fast_lane.ai`.
  3. Start a practice session on the track, any car. Note whether it loads or crashes.
  4. If it crashes, the newest `crash_*.report` in `Documents\Assetto Corsa\logs\` is the one to send back. The room reads its `Rdi`.
  5. Repeat with `D2_fast_lane.ai`.
  6. Put `fast_lane.ai.orig` back as `fast_lane.ai`.

## Also here (committed; mine, nothing of his)

- `diagcopy.js`, the copy maker.
- `readlines.js`, the per-point reader (the hand-back's §2).
- `acrays.draft.js`, the draft guard: AC's pass replayed against a scene's physics meshes. It was not built into the builder. On his
  07:34 word, D builds the fix and the guard.
  - Its comments carry the compiled-code addresses, so they must not go into the public builder repo as they stand. The behaviour in
    plain words only.
- `readings.js` and `guardkn5.js`, the guard run on an exported kn5 and line.
