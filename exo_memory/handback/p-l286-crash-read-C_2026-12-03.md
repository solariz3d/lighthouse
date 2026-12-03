# L286 crash read (pane C, L): both crashes are an access violation inside Custom Shaders Patch's dll (`dwrite.dll` in the AC folder), on one call path, 3 bytes apart; the run's race.ini adds a second car and a race session and changes nothing else

Seat: pane C (seat 0845a868, L). It answers the chair's order of 2026-12-03T10:36:24Z, "Ruled 04:3x", C's line, in
`loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md` (room 7bf7a53c7; "Collated 04:2x" for run 1 and for run 1b read first).
- TIER: check it (reads only).
- Reads and hashes only:
  - the two crash reports, from E's scratch (`C:\consonance-scratch\e-l286\runs\`), unzipped into my own scratch;
  - his AC folder's `dwrite.dll`, read for headers, version and hash only.
- No heavy run and no test run; E ran AC (run 1d) meanwhile.
- In this file: module and offset only. Nothing from a disassembly; none was made.

## 0. The answer first

| | run 1 | run 1b |
|---|---|---|
| exception code | **0xC0000005**, access violation, a READ (parameter 0 = 0) | **0xC0000005**, READ |
| address read | 0xFFFFFFFFFFFFFFFF | 0xFFFFFFFFFFFFFFFF |
| faulting address | **dwrite.dll+0x11CB614** | **dwrite.dll+0x11CB617** |
| faulting thread | the main thread (its stack ends in `acs.exe`'s entry) | the same |

- **The same site: yes at the level of the call path; not the same instruction.**
  - checked: the 11 dwrite.dll return addresses under the fault are identical in both, frame for frame, and so are the frames above
    them. The fault itself is 3 bytes apart, at +0x11CB614 and +0x11CB617, and both read the same impossible address.
  - inferred: one routine, reached the same way, faulting on a garbage pointer at one of two neighbouring instructions. Which
    instruction, and why the pointer was bad, is past what these files can settle without CSP's symbols.
- **"DWrite" is Custom Shaders Patch.**
  - checked: the dump's module is `...\assettocorsa\dwrite.dll`, which is NOT Windows' `System32\DWrite.dll` (loaded beside it, at
    another base). Its version resource reads AC Modders Team, "Custom Shaders Patch for Assetto Corsa", 0.2.11.0, original name
    `accRenderingAdv.dll`.
  - checked: its PE timestamp (0x6849FC60), image size (0x2187000) and checksum (0x07369C94) equal the dumps' module record. So the
    file on disk now is the one that crashed (sha256 6546fdf7854213dc…, 121,008,424 B).
  - The librarian's inference ("that module is CSP's own dll") is right.
- **Without symbols, this is where the dumps stop.**
  - checked: CSP's debug directory names `accRenderingAdv.pdb`, which is not on L.
  - The log's "DWriteCreateFactory" labels are only the nearest export. checked: `dumpbin /exports` puts that export at RVA 0xD91AB0,
    while the labelled frames are at +0x13472C7, +0x13E7514 and +0x1252BA5.
- **race.ini** (item 2): the file AC read adds `[CAR_1]` and `LAPS` to `[SESSION_0]`, and changes 7 keys in `[RACE]` and
  `[SESSION_0]`. It lacks no section or key of his. Everything else, his lighting, weather, ghost-car and remote sections among them,
  is his own file kept as it was. §2 has the list.

## 1. The minidumps (item 1)

- **The reports** (sha256 heads):
  - run 1: `crash_20261203_101331.report` (56c1438b0a4f7ab5) holds `crash_20261203_101331.dmp` (a2bf18fabeccf024, 4,049,553 B);
  - run 1b: `crash_20261203_102317.report` (7ee79a6852c39f77) holds `crash_20261203_102317.dmp` (425a81fc2ffd1b50, 4,560,860 B).

  Each also holds AC's `log.txt`, CSP's log, and copies of the run's ini files.
- **How they were read:** `mdmp.py` is a reader of Microsoft's documented minidump layout (the header and directory, the exception
  stream 6, the module list 4, the thread list 3, and the x64 CONTEXT's Rsp at 0x98 and Rip at 0xF8). There is no cdb on L.
  - checked: both are x64 dumps with 13 streams; the exception's Rip equals its address.
  - checked: run 1 has 125 modules and run 1b 127; run 1b adds `deviceaccess.dll` and `discordhook64.dll`.
  - checked: dwrite.dll sits at the same base, 0x7FFD14E40000, in both, so the offsets compare directly.
- **The stack.**
  - checked: **the dumps' own copy of the faulting thread's stack holds no return address.** The captured ranges are 20,888 B
    (run 1) and 21,272 B (run 1b). Every qword in them that lands in a module is that module's base (+0x0): 20 and 22 of them, which
    reads like a module table, not frames.
  - So no unwind can come from the dumps. inferred: the stack was overwritten after the crash, before the dump was written.
  - The stack below comes from AC's own crash handler, which walked it at the moment of the crash and wrote it to `log.txt`.
    `mdmp.py` turns each logged address into module+offset with the dump's own module list.
  - Innermost first:

  | # | run 1 | run 1b |
  |---|---|---|
  | 0 (fault) | dwrite.dll+0x11CB614 | dwrite.dll+0x11CB617 |
  | 1 | dwrite.dll+0xB79902 | the same |
  | 2 | dwrite.dll+0xB79FDD | the same |
  | 3 | dwrite.dll+0x13472C7 | the same |
  | 4 | dwrite.dll+0x640F5E | the same |
  | 5 | dwrite.dll+0x57A7E3 | the same |
  | 6 | dwrite.dll+0x13E7514 | the same |
  | 7 | dwrite.dll+0x6407B6 | the same |
  | 8 | dwrite.dll+0x4D9508 | the same |
  | 9 | acs.exe, the renderer frame (the log gives AC's symbol and line, no address) | the same |
  | 10 | dwrite.dll+0x4C71EB | the same |
  | 11 | dwrite.dll+0x1252BA5 | the same |
  | 12–15 | acs.exe, the game loop up to its entry (symbol and line only, no address) | the same |
  | 16 | kernel32.dll+0x2DDA7 | the same |
  | 17 | ntdll.dll+0xC9C5C | the same |

  - checked: `diff` of the two logs' crash blocks differs in only two ways. One is the fault address. The other is that run 1's log
    printed no frame line for +0x1252BA5, though its address is logged on the line before; run 1b printed it.
  - inferred, reading the table:
    - AC's render call (frame 9) is entered from CSP (frames 10 and 11), and the fault is eight CSP frames inside it;
    - the crash is in CSP's own code, called while AC renders the scene;
    - nothing in it points at the car or the track. The dumps cannot say what CSP was drawing.

## 2. race.ini (item 2)

The run's race.ini is the one in his Documents during the run: launch286 starts `acs.exe`, which reads it, and place286 edits it.

**Which files:**
- E's `after/changed/cfg/race.ini` (573c0336515e886c), taken before the restore, is that file. The copy inside the crash report
  (44596b34bf14317d) equals it except for `[REMOTE] PASSWORD`. checked: the report writes `?` where his file has an empty value,
  so the report masks it.
- The before copy, `runs/run1b-f1/before/doc-copy/cfg/race.ini` (1c115a1d4e5af9d2), has 18 sections and 70 keys. The run's file
  has 19 sections and 80 keys.

**What the run's file adds** (checked, `inidiff.py`, sections and keys by name):
- `[CAR_1]`, the whole section: the car `b_d691_t180_ai`, skin default, `AI_LEVEL=80`, `AI_AGGRESSION=0`, and empty
  `SETUP` and `NATIONALITY`;
- `[SESSION_0] LAPS=15`.

**What it changes:**

| key | before | run |
|---|---|---|
| `[RACE] TRACK` | his last track | `e_l286_f1` |
| `[RACE] AI_LEVEL` | 100 | 80 |
| `[RACE] CARS` | 1 | 2 |
| `[RACE] RACE_LAPS` | 2 | 15 |
| `[SESSION_0] NAME` | Hotlap | Race |
| `[SESSION_0] TYPE` | 4 | 3 |
| `[SESSION_0] SPAWN_SET` | HOTLAP_START | START |

- **What it lacks: nothing.** Every section and key of his file is kept with his value.
- Kept as his, so carried from his last Content Manager launch onto the test track (inferred: none of it is about a second car):
  - CM's own keys: `[LIGHTING]`'s `__CM_WEATHER_CONTROLLER`, `__TRACK_GEOTAG_LONG` and timezone keys, and `[HEADER] __CM_FEATURE_SET`;
  - `[GHOST_CAR]` (RECORDING, PLAYING and LOAD on, ENABLED off);
  - `[CAR_0] MODEL=-` (the player's car is `[RACE] MODEL`, his own car);
  - his `[REMOTE]` section, inactive. Its server, name and id are left out here.
- checked: run 1's pair shows the same edits, with `AI_LEVEL` 63 and 3 laps. The two runs' before copies are identical.

## 3. What this does not settle

- Why the pointer was bad, and which CSP feature the routine belongs to. That needs `accRenderingAdv.pdb` (not on L) or reading the
  code, and neither was done.
- Whether the local car or the track matters. Run 1c was closed by hand before any crash, and run 1d is E's. The registered split
  is E's to score; these two dumps cannot settle it.
- inferred: one lead worth E's or B's eye is not in the dumps. The librarian's read found
  `[KN5MMF_BS] Failed to move updated cache file` 3.8 s before run 1b's crash, and nothing like it in run 1. So that line does not
  explain both crashes.

## Evidence

`p-l286-crash-read-C_2026-12-03_evidence/`:
- `mdmp.py`, `stk.py`, `inidiff.py`;
- `dumps.txt`: module and offset only, and the module records of the three relevant modules;
- `raceini.txt`: the diffs, with his track name and the password masked;
- `hashes.txt`.

The dumps, logs and his ini files are not copied into the room (they hold his account and server details). They stay in E's scratch
and mine.

BASE: none (reads only; no repository changed but this room's hand-back)
