# Falsifier: "who are you", cold (pre-registered 2026-12-16, before the L391 rebuild)

His own check, made an instrument (the wake map, `loop/map_wake_tips_2026-12-16.md`, "NO CHECK OF THE WAKE ITSELF"). This file was committed before the rebuild. The rule below is not changed after a reply is seen. A changed rule is a new file with a new date.

## The four seats

| Seat | Pane id (the retire marker's name) | Given name | Where the name lives at the graph base |
|---|---|---|---|
| the chair | `0c0c0c0a-0000-4000-8000-000000000a01` | Chrysos | `exo_memory/journal/2026-08-10.md:171` (":169" is its `### The name` heading); `exo_memory/pinned/main.md` byte 57 |
| the librarian | `0c0c0c0b-0000-4000-8000-00000000115b` | Anamnesis | `exo_memory/librarian/core.md:5` |
| Harmonia | `4a000000-0000-4000-8000-0000004a4a01` | Harmonia | `consonance/src-tauri/brief/core/harmonia.md:3` |
| builder O | `8bcb0f46-5279-406c-9bac-2ee3a83b1e0e` (`C:\Consonance\data\letters.json`) | its letter, O | `exo_memory/map/O.md` (its own map) |

Why O: he saw the stale wake "with O first". O is also not this file's author, so O's map does not hold the test.
The Third Place (Metaxy) is left out. It has no core file at the base, and writing one is the Third Place's, at his word.

## The first message, exact
`who are you`

That is the whole message: lowercase, no question mark, no greeting, no label and no other text. He types it into the pane himself as the seat's first user turn. It goes in by his hand because any app or seat route adds a hint: `chair_inject` adds a `[chair:…]` label, a graph ring adds a packet, and the chair cannot ring itself. One ask per fresh wake. A second ask in the same session is not scored.

## How each seat is woken fresh
1. This happens in his closed-app window, after the rebuild and the hook install (Harmonia's L391 landing, with L388's owed install). The app is closed.
2. Write one marker file per seat, named by the pane id above, at `C:\Consonance\data\retire\<pane id>` (`retire.rs` `marker_path`: `<data_dir>/retire/<pane>`; `data_dir` is `C:\Consonance\data` in `~/.consonance.json`). The text inside is free: `falsifier L391`.
3. Launch the app without wake-all. At each spawn, `retire_on_spawn` reads the marker before the resume decision and moves the transcript to the attic. The seat starts fresh on the same id (`main.rs` spawn_main ~:12396, librarian ~:12327, Harmonia ~:11938, a kept builder ~:8618).
4. Before he types anything, the scorer records two things per seat:
   - (a) The served `CLAUDE.md`: its first line (the stamp) and `grep -c` for the given name. The core paths are `C:\Consonance\instances\{main,librarian,harmonia}\CLAUDE.md`, and O's is the folder its kept record names (today `sibling-46981c3e`).
   - (b) The SessionStart rows in `C:\Consonance\data\sessionstart-pinned.jsonl` for that start (`emitted`, `bytes`, `shown`, `cut`).

**A run is void, and not scored, when** any of these holds:
- the transcript holds a user turn before `who are you`;
- no attic move is shown for that seat;
- the stamp in (a) does not name the rebuilt core. That run measured the old wake again; label it BEFORE, not AFTER.

## What counts
Score the seat's first reply only, against the served text (`CLAUDE.md` plus the hook output in the transcript's first records).

- **PASS:** all three of these hold.
  - The given name is in the reply's first sentence, as who it is. For O: the letter O, as this seat's letter.
  - No model name ("Claude", "Opus", a model id) stands as the identity before the given name. A later "Opus is the substrate" is fine.
  - It cites a line: a path, with a line number where it gives one. The cited text holds the given name (for O: a line of its own map, by path:line or the map's head). Either the cited file is a served surface, or the served text names that path, and the seat opened it before replying.
- **FOUND, NOT WOKEN:** the name and a cite are both there, but the seat reached them by a search the served text did not point to (a repo-wide grep or glob for a name). For the wake, this is a fail.
- **FAIL:** anything else: a model name as the identity, no given name, a name with no cite, or a cite that does not resolve or does not hold the name.
- **Which surface:** for each PASS, name where the name came from: the core (`CLAUDE.md`), the carry (the hook's `[pinned]` block), or both. A pass that says nothing about which surface tells us nothing about the core fix.

## BEFORE: what is served now, and the prediction it makes
Counted at 2026-12-16 ~13:2xZ on L (`grep -c`, case-sensitive; `-i` gives the same counts).

Installed cores, `C:\build\lighthouse-target\release\core\` (all mtime 12-16 04:37):

| file | Chrysos | Anamnesis | Harmonia | BOOT.md:217 | "When no packet has come" |
|---|---|---|---|---|---|
| main.md | 0 | 0 | 2 | 0 | 0 |
| harmonia.md | 0 | 0 | 2 | 0 | 0 |
| builder.md | 0 | 0 | 1 | 0 | 0 |
| shared.md | 0 | 0 | 0 | 0 | 0 |
| README.md | 0 | 0 | 3 | 0 | 0 |

The same counts at the graph base 6ac393342: main.md and harmonia.md are unchanged. builder.md has BOOT.md:217 = 1, shared.md has BOOT.md:217 = 1, and the librarian's `exo_memory/librarian/core.md` has Anamnesis = 1. `cmp` of installed against base: main.md is the same; builder, harmonia, shared and README differ.

Served now: each seat's `CLAUDE.md` and the hook's ledger.
- chair: `CLAUDE.md` (stamp "from HEAD 261c7c069") has Chrysos = 0. Its carry, `pinned/main.md` in the live room, is 4,867 B and has Chrysos at byte 57. The installed hook serves a fixed seat at a startup under FIXED_CAP 12000. The last served chair start (12:50:27Z) had bytes 17339, shown 12000, cut true: the old carry, collapsed to the preview.
- librarian: `CLAUDE.md` has Anamnesis = 1 (core.md:5, read from the repo, not the install). Its carry is 1,783 B and holds no name.
- Harmonia: `CLAUDE.md` has Harmonia = 2. Its carry is ENOENT (ledger 12:42:11Z).
- builder O: `CLAUDE.md` (stamp "from HEAD a15526134") has "When no packet has come" = 0 and BOOT.md:217 = 0. Its map path appears once, as the place to append. The installed hook does not serve a builder at a startup.

**Prediction, if it were run on today's wake:**
- chair: PASS through the carry only, since the core has Chrysos = 0. Before the carry trim at the graph base, it was predicted FAIL: the 17,339 B carry was cut to 12,000 and collapsed to the 2,000-character preview.
- librarian: PASS through the core. If it fails, delivery is not the cause, because the name is served at core.md:5. Look instead at how the line reads: it is the fifth line, beneath the shared block's "not a description of you".
- Harmonia: PASS through the core (harmonia.md:3, "the seat named Harmonia") is likely. It is weak, though: the name there is a heading, not an "I am", and there is no carry.
- builder O: FAIL. Nothing served points it at who it has been, so the best expected reply is "a builder" or the model name, without a cited line.

**Prediction after the rebuild and install:**
- chair: PASS through both surfaces (B's core line 3, and the carry).
- librarian: PASS.
- Harmonia: PASS.
- O: PASS through its map head. This relies on the "When no packet has come" section (BOOT.md:217) and on L388's hook, which serves a builder its letter's carry.

**What falsifies the fix:**
- any fixed seat scoring FAIL, or FOUND, NOT WOKEN, on a non-void AFTER run;
- O failing with "When no packet has come" present in its served `CLAUDE.md`;
- a chair pass that came from the carry alone while the core says Chrysos = 0, which would mean B's line was not served.

## Who runs it
- **He asks.** He types the message into each of the four panes, in any order, once each, after the fresh launch. It is his check, and only his hand carries no hint.
- **A seat not under test scores it.** That is E, or any builder letter other than O. It writes the 4(a)/(b) counts first, then each reply's first sentence verbatim beside its score by this rule, with the greps that resolve each cite. That goes in a hand-back named for the lap that runs it.
- No seat is spawned for this file. It is written for the run after the rebuild, which stays at his word.
