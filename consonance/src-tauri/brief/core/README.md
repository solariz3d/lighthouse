# brief/core: the seats' cores

Each file here is one seat's core, the small intake it wakes on instead of the full assembly (L368, `exo_memory/loop/plan_one_lap_cores_sessions_2026-12-14.md`). The app reads them by name through `seat_core` in `src/intake.rs`; any other file here is never read as a core.

| file | the seat | written by |
|---|---|---|
| `main.md` | the chair (Main) | the chair |
| `third_place.md` | the Third Place | the Third Place, at his word |
| `builder.md` | every builder letter | A drafts it; the builders read it |
| `harmonia.md` | the lander (Harmonia) | A drafts it; Harmonia reads it |
| `shared.md` | not a seat: the block the builder, the librarian and Harmonia share | the librarian |

The librarian's core is not here. It is `exo_memory/librarian/core.md`, read from the repo, and the librarian alone writes it.

`shared.md` (L370) is the one copy of the block the builder's, the librarian's and Harmonia's cores open on. `seat_core` puts it in front of each of those seats' own block with nothing between, so it is a byte-stable prefix at byte 0 of all three, and their own files no longer copy it. A missing, empty or whitespace-only `shared.md` gives those three seats no core (the full intake for the builder and the librarian, a refused spawn for Harmonia). The 12 KB limit below is the assembled core's, the shared block included; it is the limit intake.rs asserts (`i.len() < 12 * 1024`, in the intake tests).

A core must:
- stay under 12 KB (12,288 B), the number intake.rs tests;
- carry the seat's verbs and who it rings;
- carry the hand-back contract, or the paths to COMMITTEE.md and BUILDING.md;
- name the file with its full rules;
- never carry the stamp line the app writes first, or a map heading that the map-carry audits count.

Bundling: `tauri.conf.json` ships this folder with one glob line, `"brief/core/*.md": "core/"`. This README keeps that glob from matching nothing, because a resource line that matches nothing fails the build. A missing, empty or whitespace-only core means that seat wakes on the full intake, with one board row saying so (Harmonia is not started). `"intake": "full"` in `~/.consonance.json` wakes every seat but Harmonia on the full intake.
