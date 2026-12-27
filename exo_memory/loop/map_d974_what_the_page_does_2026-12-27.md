# D974, HUB: what the page and the browser do in the stops that are left (librarian, D, 2026-12-27)

> **CORRECTED 02:4x by Bravo's record (`handback/p-d974-cinema-B_2026-12-27.md`), checked by me.** His 211 ms and the four looks in the second table are all from builds WITHOUT the mend `ed3b79ee`; I did not check which build each figure came from. The cause has a name: the paved yard of the place, worked out in one go (`hub/roads_yards.js`, `yardOf`), at the cinema, the three stations, the motel and the visitors' place. b21a750a, in his app since 01:02, lays it in steps. Run by me on ae4959d3: the drive-in 195 ms in one go, 6.0 the longest step, the same sum. Still without a name: the grandstand, the power lines, the protos.
> **HIS, 02:59 (12-27):** "i think that was drift, the drive in cinema never had bad, it was in the sand". The cinema is what was LOADING at the 211 ms stop in his log, not where he felt a stutter. The mended step stands; do not call it his complaint.

**What he will see when it is right:** the places come in and the picture never catches.
**HIS, 23:04 (12-26):** "but yes it is still stuttering bad while loading in more things, but runs good framerate besides the bad stutters"

**The short of it:** in his own app most of these stops are the PAGE holding a frame the browser had ready, not the browser waiting. They come back at the same places. The drive-in cinema is the surest: about 110 to 130 ms in four looks at the built app, 211 in his. Trace that one stop first.

## READ FIRST
1. `loop/stall_loading_his_screen_2026-12-26.md`: his words, his app's record.
2. `C:/consonance-scratch/b-d799-hall-rec/exo_memory/handback/p-d973-twice-B_2026-12-27.md`: the used folder; the correction to D968.
3. `C:/consonance-scratch/o-d807-stand-rec/exo_memory/handback/p-d973-start-O_2026-12-27.md`: points 1 and 3.
4. `handback/p-d936-need-B_2026-12-26.md` and `handback/p-d798-hitches-O_2026-12-24.md`: the page given no processor.
5. `handback/p-d765-near-C_2026-12-23.md`, "What is left, by name": memory clean-up, pieces to 104 ms.
6. `research/webgpu_loading_without_stops_2026-12-23.md`: sections 2, 3, and "Before all of them, one trace" in 6.
7. T-180 `app/home/world/walk/record.js`, its head: what `held` and `why` mean.

## Which records hold those stops (checked by me; readers in `C:/consonance-scratch/lib-d974/`)
**His own log** (`%APPDATA%/com.solariz3d.t180-track-builder/input-late.log`), stops while places load, by the app's own cause. It keeps the 30 longest a line, so these are floors:
| | the page, between frames | render, tick | not the page |
|---|---|---|---|
| over 25 ms, 15:56 to 16:10 | 132 | 48 | 21 |
| over 25 ms, from 23:02 | 78 | 47 | 12 |
| over 90 ms, both | 7 | 0 | 6 |

**The built app, looked at by Harmonia** (`C:/consonance-scratch/r-d765-way-out/*/data/input-late.log`, one in `r-d900-out/next2/trial945-a`): the same recorder. Page-held stops over 40 ms, by the place being made (`place.cjs`, ms held):
| place | his app | the looks |
|---|---|---|
| cinema | 211 | 118, 113, 111, 129 |
| grandstand | - | 57, 51, 62, 70 |
| protos | - | 41, 57, 53, 58 |
| power lines | 137, 92 | - |
| the filling stations and the motel | 92, 98, 72, 94 | 50, 53, 46 |

b21a750a, the build he has now: grandstand 62 is its longest of this kind. No cinema stop is in that log; whether the cinema came in there I did not see.
**Bravo's used folder** (`b-d968-out/open3/page.json`): 104 ms, 0.1 s after the cinema began; no shader in the making, no call to the card over 4 ms. His second thread stood 56 of it.
**A limit of that recorder:** it runs with the screen's step switched off, and there the frame's own stamp hardly ever comes late (2 of 35 in `open3`). So it cannot tell a held page from a waiting browser. The app's record can.

## What earlier laps ruled out, and how firmly
- **Shaders as the whole cause: weakened** by Bravo's own correction (D973). His "his 137 ms is the same" (D968) was inferred, and his log calls it the page, held 137.
- **Pictures sent to the card: firm for cars** (D792, longest send 1.2 ms). Not shown for places.
- **"None of it is the page's work": D936, one run, a different way of running.** In 15 of 16 stops the page's thread was given no processor; low priority, 8 of 16 processors. In that run the cinema's longest was 18 ms. So the cinema's own code may not be enough by itself.
- **Memory clean-up: seen, never followed up.** 104 ms in D765, 35 ms in D936.
- **The store of shaders: out as the main cause** (D973, third opening).

## What `held` does not say
The page was busy OR it was given no processor: the record cannot tell. The same place at the same size in five openings speaks for work; Bravo's second thread standing 56 of 104 ms speaks for a starved machine. This is the thing to settle.

## Run first
One trace of the cinema coming in, used folder, the screen's step left on as in his app, the hub at normal priority if the lock allows. For that stop: the page's thread, clock against processor time, and by name. **Bravo's present trace would miss two things:** it stops at the first long frame (the protos come before the cinema), and its categories leave out the memory clean-up (`v8.gc` and its like).
- Page at work, a named function: that piece is cut in steps, and the grandstand, the lines and the stations are looked at for the same shape.
- Clean-up: fewer things made and thrown away while a place is built.
- No processor: it is the machine and the browser's own threads, and nothing in the places will mend it.
**Wrong if** the cinema comes in under 25 ms twice in that set-up: then the stop belongs to the looks and his opening, not to the place.

## Absent
- No trace of a page-held stop exists from the built app. No record says what the page did in any of them.
- Every look by Harmonia had other runs of ours beside it, and so did his opening at 23:02.
- Nothing newer than fb68932f from his own screen: b21a750a is in his app since 01:02, not opened as far as I know.
**Time:** the run itself is some two minutes; the reading is the work.
**Separate, no lap:** an old car that cannot be read leaves the camera waiting with nothing said (Oscar's point 5, `world.js`, `startTo`).
