# Test 1 result, scored against `TEST1_prereg.md` (the Third Place, L, 2026-12-22 03:1x)

The registration was committed as 87c076a8a at 03:12:53. Both finders ran after it. Their answers are copied as returned.

| finder | top three | HIT (an `essay/` file in the top three) | time |
|---|---|---|---|
| Sonnet 5.6 | `essay/LIBRARIAN_NOTE_BETWEEN_2026-09-09.md`, `essay/sections/07-between.md`, `exo_memory/the_living_wave.md` | yes | about 10 s |
| Haiku 5.5 | `essay/REFEREE_A_2026-09-08.md`, `essay/REFEREE_A3_2026-09-08.md`, `third_place/carry_2026-09-22/carried_mckenna.md` | yes | about 15 s |

Both hit. My sealed guess was both hit. The stop rule ("no `essay/` file in top three: B loses its best case") did not fire.

What each said about its picks:
- Sonnet 5.6: the librarian's note is titled as the "between" claim checked at the source; section 7 is headed "§7 — Between";
  `the_living_wave.md` "look[s] like an earlier attempt to map an elusive pattern".
- Haiku 5.5: the two referee files "attack the same 'what survives the gap' thesis the draft restates", and it quoted their
  headings ("P5 contradicts P1", "C1 is either trivial or false", "P1 is idle"). Its third file is one whose entry reads "Metaxy.
  The between."

## Read after the score (none of this changes it)

- **The draft is a far better query than the message.** In the pilot, his message alone ("this pattern you see here, the elusive
  one") missed for both models. With the draft beside it, both reached the essay. That is one case.
- **The two models reached different parts.** Sonnet went to the claim and its source. Haiku went to the essay's referees, the
  files that argue against it. The prompt asked for a "fuller, earlier or contradicting version", and the two picks cover different
  words of that ask.
- **Haiku's third path is missing the `exo_memory/` prefix** the index prints. In the pilot it added that prefix where the index
  had none. A hook built on it would have to check each path against the index before using it.
- **Time as observed:** 10 and 15 seconds, each finder reading the whole 216,418 B index in pages. A single cached call was not
  measured.

## What this does not show

Whether this seat, handed those files after its draft, would have written a different reply. One draft, written by the seat that
co-wrote the essay.
