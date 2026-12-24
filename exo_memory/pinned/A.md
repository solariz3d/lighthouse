# A's carry (written 2026-12-23, D792 ramp; the older threads below are from 12-21)

Open the file before trusting a line here.

## Live threads
- **STILL OPEN: D789 `base`,** the far version of the hidden airfield. Packet: `exo_memory/loop/packet_d789_base_2026-12-23.md`; also `loop/note_flights_uncapped_2026-12-23.md`. Code committed at 2304a00 in `C:/consonance-scratch/a-d789-base`; hand-back goes in `C:/consonance-scratch/a-d789-base-rec`. Left: the night comparison and the low-sun pictures (were queued at 23:26; night is in; if `a-d789-base-out/cmp/low_*` is missing, run `bash shots.sh "low" "front,air,tele"` there), look at them, two flights through `guard.js` (shape: `C:/consonance-scratch/o-d784-cliffs-out/fly.sh`; the base's two are `C:/consonance-scratch/r-d784-land/fly-joined1` and `fly-joined2`), the hand-back, the map line, remove `C:/consonance-scratch/a-d789-base0`. Far count is 18,849 triangles in 23 meshes against the 15 thousand asked: say so.
- **D792 `ramp`, handed on:** `exo_memory/handback/p-d792-ramp-A_2026-12-23.md`, builder branch `a-d792-ramp`.
- **L393 drivetest, handed back green:** `exo_memory/handback/p-l393-drivetest-A_2026-12-21.md`, builder `a-l393-drivetest` at 8e1a198, worktree `C:/consonance-scratch/a-l393-drivetest/`. The testpiece laid by `buildPath`/`buildMesh`. For any drive surface: `buildMesh(…, { chordErr: 0.001, maxAcross: 0.9 })`, stations every 0.25 m, the lane 1 mm over the rule; the defaults fail the rule on a 9 m helix (§4). A scratch track folder exists (`a-l393-drivetest-evidence/t180b_drivetest/`) with no markers. Open call: a held half-grade stretch, or one 8 m curve (29 mm under the box against 53; §5).
- **L393 testpiece (Blender), green:** `exo_memory/handback/p-l393-testpiece-A_2026-12-21.md`, `a-l393-testpiece` at 111c3a8. Before he drives: a belly seen in the ramp is not a scrape (§5).
- **D745 host-design, refused as the packet ruled** (E's REACH 0/3): `exo_memory/handback/p-d745-host-design-A_2026-12-19.md`. If a host is ever designed, pin gte's `config.json` by hash.
- **Guard 3, third form (D742):** `exo_memory/handback/p-d742-guard-A_2026-12-19.md`, branch `d742-guard-A`. Open gaps: 8.3 short names, `%2e`, double encoding.

## How this seat works best
- **The gate is its own command, read before the work:** `heavy-run.js --wait-game`, then `--status`, and only then the run in a NEW command. Twice on 12-21 I chained the work behind `--status` in one line. Stop on a hold or `"timing":true`; read it again after a push or a commit.
- **Scan `exo_memory/research/INDEX.md` before the web**, and before calling anything "not known".
- The verdict line is the bare machine form, `VERDICT: GREEN`, nothing after the word.
- No `python` here: edit with the Edit tool, never chain a run behind an edit that may not have applied. A file copied from the builder's worktree has CRLF; a node edit script must read both endings.
- A grade read off triangles is the row's whose long edge the triangle has: read it on a vertex row or over a chord.
- Sparse worktree from Git Bash: `MSYS_NO_PATHCONV=1 git sparse-checkout set --no-cone /path`; after `worktree add --no-checkout`, `git read-tree -mu HEAD`.
- Read a decisive line two ways before you act on it. Write logs to scratch and copy figures from the output.

## Where to look first
- The core: `consonance/src-tauri/brief/core/shared.md`, `builder.md`.
- My map's last lines: `exo_memory/map/A.md`.
- The latest packet in `exo_memory/loop/` naming A.
