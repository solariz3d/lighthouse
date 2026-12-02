# Lighthouse (the room), handoff from D to L, 2026-12-02 (day)

TIER: just do it — seen at once: yes (a handoff, read on the other machine); cheap to undo: yes (a text file)

Written by the librarian on D at 13:1x, at his word of 13:15 (quoted in `loop/handoff_t180_2026-12-02-D.md`).
- Read before this: `loop/handoff_lighthouse_2026-12-02-L.md`. The day's record: `librarian/2026-12-02.md`.

## L must apply (machine changes made on D today; his 01:27 word: every change on one machine is made on the other)
1. **The tier gate hook:** `dev/shell/install.ps1 -Only tier-gate.js`, backup of `~/.claude/settings.json` first, read back
   (`cmp` the installed `~/.claude/shell/hooks/tier-gate.js` against `consonance/hooks/tier-gate.js`).
2. **The pinned carry hook:** `dev/shell/install.ps1 -Only sessionstart-pinned.js`, same way (installed as `~/.claude/shell/sessionstart-pinned.js`).
3. D already has L's two compaction keys (autoCompactWindow 900000, idleCompaction false) and the current push-gate and board-digest.

## Landed on room main today
- **D688, the tier gate** (C; `handback/p-d688-tier-gate-C_2026-12-02.md` §1-§7; main 72da24f3 and on). His words 10:32-10:37 and 11:40, in
  `briefs/lighthouse_the_room.md`. Every `loop/packet_*.md` needs `TIER: just do it | check it | prove it — seen at once: …; cheap to undo: …`
  near the top; a just-do-it packet may not carry heavy checks; a just-do-it or check-it packet touching a prove-it area is refused unless a
  `TOUCHES:` line says why; a release packet needs `REVIEW:`. `consonance/tools/tier-time.js` measures his-ask-to-his-eyes time (baseline
  D686, 3.2 min) and counts laps that came back wrong.
- **D689, pinned carry** (C; `handback/p-d689-pinned-carry-C_2026-12-02.md`): `exo_memory/pinned/<seat>.md` (≤ 2,000 B) is put back word for
  word at compaction and resume. The librarian's is seeded.
- The approved list's item 1 (native switches) stays "do not switch", as A found on L (`handback/p-l277-native-A_2026-12-02.md`).

## Open with him (the room's)
- The falsifier's two calls (minimum count; whether his after-look asks count as wrong). See the builder handoff.
- Carry the Light: deferred by him ("we save carry the light for another time", 09:02). The original Always Returning films are on D:
  `Downloads/always_returning.mp4` and `_v2` to `_v5` (09-23 to 09-26), copies in `Z:/consonance/films/always_returning/out`.
- Approved list, next: item 3 (fixed-form hand-backs), then 4-8, as in L's handoff.

## Misses of this seat today (each in the note, with his words where they caught it)
- The L283 packet built a refusal on two crash dumps without calibrating against lines that load (A caught it before building).
- The Light packet tiered visible drawing like invisible work (his 10:32 catch; the seventh time, memory match-checking-to-risk).
- I said P's final module was still owed to the thumbnail; it was already in (A's §8).
- A sentence of mine shortened B's 0° finding into the 0.4.41 changelog (12-01, B's review caught it).
