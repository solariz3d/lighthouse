# After D968: what still stops his picture while places come in (librarian, D, 2026-12-27)

**What he will see when it is right:** the places come in and the picture never catches.
**HIS, 23:04 (12-26):** "but yes it is still stuttering bad while loading in more things, but runs good framerate besides the bad stutters"

## READ FIRST
1. `loop/stall_loading_his_screen_2026-12-26.md`: his words and his app's own record.
2. `handback/p-d968-stops-B_2026-12-26.md`: the cause (shaders being built), and WEAKEST: what ends it is fewer or smaller shaders.
3. `handback/p-d859-kinds-A_2026-12-25.md`: 864 shaders brought to 296; the rest that differ are the places' own materials; 33 took over 0.6 s each.
4. `research/webgpu_loading_without_stops_2026-12-23.md`: section 1 (the store) and section 6 (what to try, in order).
Bench: `consonance/benches/world/shader-kinds`; Bravo's recorder `C:/consonance-scratch/b-d968-out/rec.cjs`.

## Checked by me
- D968 and D960 are on T-180's main, ca435189. Counted as landed. **His complaint is not closed:** by Bravo's word stops over 25 ms are as many as before.
- **His bad opening was the first of a new build.** Installed 23:01:16 (`librarian/2026-12-26.desktop.md`, the 23:01:16 line), opening logged 23:02:01 (`input-late.log`). Bravo's recorder empties the browser's folder by default too (`rec.cjs`, `fresh`); the command `turn1` was run with I did not see. So the record we work from may be the worst case only.
- **The log does not settle it.** 15:56 and 16:05 also had stops, up to 127 and 221 ms, and which of those were first openings I did not trace. The large shader store is on in his app (`shader-store.log`).
- **How far `turn1` carries:** one opening, settings changed every 4 s. 34 of the 65 frames over 25 ms beside one shader fall in one such window (12 to 16 s, the solar tower and the protos). Without that window the link to shaders still holds; "14 to 5" over 50 ms is a handful of stops. Its better figures at 8 rows come from that same window: no lead there.

## The pieces, in order
1. **One run, first:** the same build opened twice in one browser folder (`fresh=no` the second time). Stops over 25 and over 50 ms, first against second.
   - Second nearly clean: the trouble is the first opening after an install. The cure is there, and in fewer installs.
   - Second as bad: the store does not help, and piece 2 is the whole cure.
2. **The longest shaders made smaller or gone,** as Bravo names them: 5.4 s begun 3 s after the hub shows; the farm leaves 2.2 s; the roadside steel 1.2 s. A new player's first opening needs this whatever piece 1 says.

**Wrong if** his next record on a build with both still has stops over 25 ms while a place comes in.
**Absent:** no record says which shader the 5.4 s one is, beyond Bravo's line. Not looked at by anyone: a car picked in the first minutes under one at a time (Bravo's WEAKEST); the build after next should be tried with an old car picked early.
**When:** after D972 and the hub build he waits for. Nothing here runs in front of those.
