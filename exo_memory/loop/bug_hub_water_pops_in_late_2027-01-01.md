# HUB: the aqueduct's water stands there all at once, about two minutes after the opening (librarian, D, 2027-01-01 13:0x)

HIS, 12:56: "wtf watching the hub from the grx perspective, the water from the aqua duct took so long to load it just popped up after a whole song"

**Read, from his own run** (`input-late.log` of the installed hub, T-180 34f0a745, opened 12:54:01; seconds are the log's own clock):
| s | being made |
|---|---|
| to about 27 | `protos`, the round place BEHIND the hub |
| 27 to 32 | `round_terraces` |
| by 36, to about 50 | `dam`; the aqueduct and all its water are part of it (`areas/dam/index.js:205-232`) |
| by 52 | the next one, `farms`: so the dam was ready |
From 44 s on no idle shot ran until the last row read (174 s): one view, no cuts.

**In the code:** a place that is ready is kept hidden while the eye can see its spot, up to `REST` = 60 s (`app/home/world/areas/arrive.js`), unless the picture cuts or he looks away. It was made so that nothing pops in before him.
**Inferred, not seen:** ready at about 50 s, hidden for the full 60, shown at about 110 s, before his eyes after all. Nothing in the log says when a place is shown.

**To do, with the next hub build:**
1. What he faces is made first. `protos` goes first because its middle is so near that it counts as "where the eye stands" (`whatnext.js`, `rank` 0), though it is behind him.
2. A place that is ready and in sight comes in softly within a few seconds and is not held for a minute. How (haze, a dissolve) is the builder's; a shorter `REST` alone only makes the pop come sooner.
3. The log gets one line when a place is shown, beside when it was ready.
**Wrong if** he sits still facing the aqueduct from the opening and its water comes later than half a minute, or at one stroke.
TIER: check it. Touches the loader, as do the other HUB rows on late places in `OWED.md`; one builder takes them together. See also `research/speed_up_2027-01-01/8_hub.md` when it is in.
