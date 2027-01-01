# The sliding shadow on far cliffs: cured, and in his map (librarian, D, 2027-01-01): ASSETTO

**What it was:** past about 1.5 km the game has no shadows of its own, and a wall lives on the light we wrote into its points. We wrote 0.68 for "full sun"; the game makes 0.28 of the sun of that. So a dark edge slid over each wall as he drove at it. (`research/speed_up_2027-01-01/3_far-shadow.md`; before it `loop/result_far_shadows_2027-01-01.md`.)

**Tried on a copy, one opening, 88 pictures.** Redness of the wall's middle at 9:30, this morning and now:
| wall | 1,400 m | 1,700 m | 2,100 m | 3,200 m |
|---|---|---|---|---|
| w021 | 81, 82 | 67, 80 | 45, 78 | 41, 71 |
| w034 | 64, 66 | 55, 64 | 32, 61 | 30, 56 |

Sixteen other walls, both halves of the map, morning and afternoon: a median of 0.90 of the redness kept from 1,200 to 2,200 m. The one under 0.75 (w112) has solar panels before it. 234 and 250 do the same, so 234, the smaller step.

**Done**
- HIS MAP in the game (`t180b_world_look`): 2,896 files of `extension/carry`, far points of 210 to 233 raised to 234, and the map's own list with the new sums; all 12,032 files read again against it, none wrong. Its version now reads "2026-12-29 far rock in full sun". Back to before: `python Z:/consonance/lib-shade2/install.py back`, game closed (old files in `Z:/consonance/lib-shade2/before_234`, 1.7 GB).
- THE BUILDER: branch `lib-far-sun` of the T-180 repository, off `origin/main` 8f322f8c, worktree `C:/consonance-scratch/lib-farsun`: `FAR_SUN` 0.84, the two comments, the test that held the mistake (red at 0.68, green at 0.84; the file's 7 pass), a changelog line. To be landed with the next train; not pushed.

**Not seen:** his own map has not been opened since the change, only the copy it was made like. Near walls in shade are a little lighter too (w021 at 16:00: 25 to 31). Nobody has driven at a wall at speed with it.
**Wrong if** he still sees a dark edge move over a sunlit cliff as he drives at it.
**L:** its copy of the map has the old light: the same change by the script, when the map goes over next.

Pictures: `Z:/consonance/lib-shade2/all.jpg`.
