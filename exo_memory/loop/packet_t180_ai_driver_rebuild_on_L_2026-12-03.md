# Packet (on L; two builders in parallel, and an exporter): rebuild the AI harness and the local AI driver on L, for a first run tonight

TIER: check it — seen at once: yes (he watches the first run in AC); cheap to undo: yes (local scratch only; car folder and app placed per run and removed after)
TOUCHES: export — the exporter only runs the pushed branch d691-speed-profile-a to make CSVs; no builder code changes

The lap id is lap-row.js's. The librarian does not coin it.

**His words, 00:37** (verbatim in `briefs/t180_export_ai_line.md`): "i cant grab the folder from one drive, god damnit both of you guys
can be so dumb transfering shit, our onedrive doesnt work right so dont use it. Now we are fucked working on this for the night"
- The D librarian put the harness and driver in OneDrive (`loop/handoff_t180_2026-12-02-D.md`, "Added 23:3x"), and they never reached L.
  That was the librarian's miss. **We rebuild them on L tonight from the hand-backs, which ARE in the room.**
- The plan they follow is `loop/plan_t180_ai_driver_2026-12-02.md`. Targets, his (14:01): (1) a general AI that finishes laps at a steady
  pace and never stays stuck; (2) later, his pace.

## Never
- **Nothing of the car's code goes into any repo** (its LICENSE: physics CC BY-NC-SA 4.0, art CC BY-NC-ND 4.0; his rule: local only). Work
  in your scratch. Not OneDrive.
- Do not launch AC or his app. The first run is with him, at the chair's word.
- Never write over his installed car or his settings. Back up every file a run would touch.

## Role 1, the local driver (B; it wrote D's: `handback/p-d691-p3-B_2026-12-02.md`, read whole first)
- Clone the car's public GitHub head at **e20c2488** into scratch, the same base as D's. Check the head's `script_opponent.lua` sha256
  starts `68e7aaff623a3b51` (354 lines).
- Rebuild from B's hand-back:
  - `t180_profile.lua` (reads the CSV, builds the target, finds the car on the line);
  - the driver added to `script_opponent.lua` (profile × skill, the floor respected, jump windows, owned controls, the stuck check and the
    tow, the head's driver kept as the fallback);
  - the car as its own folder `b_d691_t180_ai`, built as §1 says, from L's installed mach6 model.
- The same three offline checks, each with seeded faults: parse, every CSP name against the SDK `lib.lua` on L, and the profile reader on
  real CSVs. The CSVs come from Role 3.
- Hand back: what differs from D's (by sha where you can say), the checks, and B's §5 falsifiers carried over.

## Role 2, the harness (E; it wrote D's: `handback/p-d691-p2-E_2026-12-02.md`, and the plan in `handback/p-d690-r4-E_2026-12-02.md`
"THE HARNESS PLAN", read first)
- Rebuild the CSP Lua app: it records every 0.1 s, acts only when car 1 is named for the run, and ends itself.
- Rebuild the place-and-restore scripts: the app folder and the car folder go into AC only for a run and come out after; `race.ini`,
  `video.ini` (windowed, if he wants) and every file in E's "Every file my D690 runs changed" list are backed up and restored.
- **Restore is proved before any run:** a dry run that places, then removes, and shows his Documents and AC folders equal to before (the
  1,451-file compare E made on D, made here).
- AC's paths on L differ from D's. Documents is `C:\Users\zackn\OneDrive\Documents\Assetto Corsa`; AC is under
  `C:\Program Files (x86)\Steam\steamapps\common\assettocorsa`. Read them, never guess.

## Role 3, the CSVs (A)
- Build `d691-speed-profile-a` 5d10860 in a worktree and export his tracks A and B (R3's labels: `handback/p-d690-r3-O_2026-12-02.md`)
  into scratch, never into his AC folder. Hand B the `ai/t180_profile.csv` of each. Read A's own `handback/p-d691-p1-A_2026-12-02.md` first.

## Then
- Each role rings the librarian. When all three are in, the librarian asks him for the first run: track A, skill below 1, windowed,
  recorded, everything restored after.
- **Heavy work waits:** the 0.4.43 suite and these builds do not run while AC runs.
