# Packet L406, node heard: pane B: the new cars heard again

LAP: L406 — heard: the new cars heard again (graph L407)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: tonight, all at once. Speed (graph L406): E the trace, alone on the machine; O the even step; then P and E a mend each on what the trace names; E joins and times the whole. Early train (graph L407): B the cars heard again, C the lamps in the sky. A the builder's checks (graph L408). P the desert's own sound first. After the early train: B each car its own start, C the road joints. Harmonia lands each graph.

## His words
- **12-24 23:10:** "i walk up and it says, the car has no sound that can be read, every car"
- **23:19:** "the sounds sound rlly goodf" … "these sound rlly good already, but i want each car to sound like itself"
- **23:20:** "it sounds sick put it in not the music tho, leave the music for me to do"
- 12-24 01:13, to every builder: "how about we re orient a bit what it means to prove it, simply build it with confidence,thats how id prove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself"

## What must come out
**He walks up to any of his cars and it starts, idles and revs as he heard it on 12-24.** The v0.13 banks are Vorbis; our reader takes PCM16 only (`app/home/world/sound/bank.js:79`, `voice.js:79`). A decoder, in the worker that reads the bank already, and both kinds of bank go on working.
1. **First, one line in that worker:** does `AudioDecoder.isConfigSupported` take `vorbis` with the three headers as its description? If yes, that is the way, with no new dependency. If not: wrap the packets as an Ogg file for `decodeAudioData`. If neither: stop and say so on the board; no library is added without a yes.
2. FMOD leaves the setup header out and names it by a number. **All 18 of his banks need only two: 0xa4f666fc and 0xc55efa16.** Take those two entries (not the 2.3 MB table) from `fsb5/vorbis_headers.py` of github.com/HearthSim/python-fsb5 (lines 21522 and 25919), MIT, "Copyright (c) 2016 Simon Pinfold", with its notice beside them and one line in the README where the app names what it stands on. A bank that names another header says so in plain words.
3. Decode only what the voice plays: a whole bank is up to 408 s of sound.
**The look:** where a sample of a v0.12 bank (PCM16, in `C:/ac_backup_2026-12-25/cars`) is the same recording as in v0.13, the decoded one lies on it. Then one car heard on a page for him: `C:/consonance-scratch/b-l406-out/heard/index.html`, all his cars by name, start, idle and revs; one line on the board when it plays, first words "HEARD L406:".

**Wrong if** any of his 18 cars is silent, clicks at a packet's edge, or runs a hair fast or slow; or a frame is longer while a bank is read.

## Known
- Checked by the librarian tonight: codec 15, 48 kHz, 56 to 90 samples a bank, no names in them. The walk over the packets: vgmstream `src/meta/fsb5.c`, `read_vorbis_seek`; a 16-bit size stands before each packet.
- With no names, `recipe.js` `partsOf` finds no starter and no pump. **Each car's own start is your next piece, after this lands;** here the voice may sound as it does today.
- This lands alone and early: small and whole beats more.

**READ FIRST,** and name in the hand-back what you opened:
1. C:/Consonance/lighthouse/exo_memory/loop/map_speed_night_2026-12-24-D.md, whole: his words, his own record, where to look.
2. C:/Consonance/lighthouse/exo_memory/loop/handoff_lighthouse_2026-12-24-D.md, "Work for L tonight", and C:/Consonance/lighthouse/exo_memory/loop/handoff_chair_2026-12-24-D.md, "What today cost".
3. `exo_memory/loop/map_each_car_its_own_start_2026-12-24-D.md`, whole; `exo_memory/research/hub_soundscape_2026-12-23.md`; your own `exo_memory/handback/p-d802-cars-B_2026-12-24.md`.

## Yours
`app/home/world/sound/` (not `music.js`, `speakers.js`), and the notice.
**Helpers:** one reads the packet walk and the two headers, one builds the page; you do the decoder.
Aim: 60 minutes. Half an hour over it: hand on what stands, with the rest named.

## How
- Code: new worktree `C:/consonance-scratch/b-l406-heard`, branch `b-l406-heard`, from `C:/Users/zackn/Downloads/t180-track-builder` at 29eb311e (main, installed here). Each mend its own commit, so that a bad one comes out alone.
- Record: your worktree `C:/consonance-scratch/b-l405-rec` again: see that nothing uncommitted lies in it, then `git switch -c b-l406-rec 26a6ad4beb398a52c2b51b0809f2fcf17b4e7ee5` (all your pieces of tonight go on that one branch; commit before you hand on). Pictures, raw records and downloads: `C:/consonance-scratch/b-l406-out/`.
- One look at what he will see; no test is ordered (Harmonia runs the suite once at the landing). The question of step 1 in the browser takes seconds; do it between E's holds.
- **The machine:** look for `C:/Consonance/data/heavy-run.hold` with Glob before a batch of commands. While it stands E is timing: start no process, only Read, Edit and Write. Anything heavy, and every browser, goes through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, started in your own checkout, with an end of its own within 6 minutes. One browser of ours at a time; none while `tasklist` shows `t180-track-builder.exe` or `acs.exe` (never close them); not at 80 degrees or over on the card, then wait for under 70. Muted, titled `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/Users/zackn/Downloads/always_returning_L/node_modules/puppeteer-core`.
- His cars are other people's work: read from `C:/Program Files (x86)/Steam/steamapps/common/assettocorsa/content/cars` at run time, read only, never copied into a repository. His two `_d1` cars are not opened. Pictures and sounds of his cars stay in scratch.
- T-180 is public: no lap ids, room paths or words of his in code or commits. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-l406-heard-B_2026-12-25.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; which way it went and why; all 18 cars by name, read or not; how the decoded lies on the old; ms to read and decode one car, and where; the page's path; what is weakest; the changelog line, and one `MAP.md` line for each new file under `## MAP.md lines for Harmonia`; your line for `exo_memory/map/B.md` goes in that file. What missed its mark is taken out and named; GREEN means the branch can be merged. This BASE line only:
    BASE: C:/consonance-scratch/b-l406-heard 29eb311e78e932896adb75129501f3371a749ef2

BASE: C:/consonance-scratch/b-l406-heard 29eb311e78e932896adb75129501f3371a749ef2
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_l406_night_2026-12-25-L.md, C:/Consonance/lighthouse/exo_memory/loop/map_each_car_its_own_start_2026-12-24-D.md
NEXT: B hand_on exo_memory/handback/p-l406-heard-B_2026-12-25.md when every car of his is heard and the page plays
