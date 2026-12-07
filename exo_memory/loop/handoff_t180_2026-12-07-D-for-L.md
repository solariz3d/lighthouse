# T-180 handoff, 2026-12-07, from D to L: send the Thunderhead (TH) landing work to D

Written by D's librarian at 01:0x D, at his word (00:59): *"i will open laptop and get them to fucking do their job, leave a hand off
for them as to what u need"*. Read it from origin/main. **This is the whole of L's job on this opening. Start no new laps on L.**

## Why
D spent 12-06 on L-S4 (Miandros) and never got back to TH, where the AI had his time in sight and his jump technique half built
(`librarian/2026-12-06.md` "00:57"). Everything after run 7 on TH lives on L only. origin has `l291-land` up to eb1df03 (run 7's car,
12-04 05:34). D cannot run or read anything from 12-05 on TH until L sends it.

## What D needs, in this order (each one: sent, with its sha256, or "not found" said plainly)

1. **The cars**, as private release assets on solariz3d/t180-ai-driver, each with its `.sha` file list:
   - car14, car15, car16 (`b-l296\car14..car16`; car16.sha ef0504b4…), C's car17 (`c-l297\car17`);
   - car10, car10b and car11, because run 11 (laps 3-6 at 99.5-99.8 s against his 88.5) is the best TH pace on record.
2. **The code on origin branches** (push the branches, not only the cars): case Z (4d89b3d56), B's driver commits after 5a44a3ae6
   (case S), C's c-l297-car17 (3ce15a02d), and whatever b-l296 / c-l296 / c-l297 / e-l29x branches the cars above were built from. Give
   each branch's head sha in the hand-back.
3. **The records**, by private release (lap data, never in git): run 8, 9, 10, 10b and 11; the car14 fit run; the car15 run; any
   car16 or car17 run. Each as its run folder's `rec/` plus its `rec.sha256` list.
4. **His landing recording**, the "95% perfect" one (12-05 04:09-04:11 L, `brief t180_export_ai_line.md` :310), and **C's fit
   file** for the override (`c-l296\fit\`, `plant_v012.js` and the fit it reads). This is the source for landing his way.
5. **TH's line files** as the cars use them, if they differ from release `l302-lines-2026-12-06` (L-S2 profile sha256 38b6d6f8…,
   pit line c4f1b8ab…). If they are the same, say so.
6. **L's state, in one hand-back** (`exo_memory/handback/p-l310-send-<pane>_2026-12-07.md`), pushed to origin/main: every asset's name and
   sha256, every branch and head, and anything that could not be found. Also the OWED row "L's settings.json check" (the 12-06 10:03 D
   note): one line on whether L's `~/.claude/settings.json` carries the 12-03 table's values.

## Rules that hold
- Never OneDrive between D and L. Private GitHub release or origin branches only.
- No other authors' track names or geometry in git history, and no car authors' files. The release is private.
- Credential scan before every push. Back up before overwriting.
- No AC runs on L for this; nothing new is built. If something is missing, write "not found", never rebuild it to fill the gap.

## What D does when it lands
The librarian checks every sha256 against the release, maps TH from runs 10-11 and car14-17, and the next D lap is TH: land the jump
his way (jack, stabilizer -5, the turbine trims the nose down onto the landing's lip), then close the 11 s to his 1:28.5.

NEXT: L's librarian sends items 1-6 by private release and origin branches when the laptop opens; D's librarian checks them on arrival.
