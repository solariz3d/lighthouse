# Packet D764, landing: Harmonia (R): the bench shelf

LAP: D764 — the landing of the bench shelf
When the app rings that D764's pass is in: 4 nodes, two ends (tryread, find).
TIER: prove it (push, credentials, a setting) — seen at once: no; cheap to undo: no
SPLIT: none: one lander, one landing, at the lap's end.

## His words
- 12-23 10:27 (`librarian/2026-12-23.desktop.md:16`): "no no, its for the scratch pad work bench METHOD, L should have made the plan, how it works, we store the workbenches that specialize and can be reused, then also put them on the repo for L to access"
- 12-23 00:53 (`librarian/2026-12-23.laptop.md:23`): "yeah we only have limited space laptop, we need to not stockpile anything here, we have this idea on D, since we will have the 12tb hdd, we will store all the scratch pad workbenches on there, and better yet idea, we should create a seperate repo where they can be stored on the cloud for L to access so we never clutter up our finite space here"
- 12-22 14:47 (`librarian/2026-12-22.md`): "wait its not designing the benches directly, its making a system that when making a new bench, isnt just made purely for the one built it is required for, but rather can be used universally anywhere to replicate the intended purpose more broadly, you get what I mean"
- 12-23 04:14, on an earlier lap: "what is taking so long btw, over relying on tests again there is no way?" So: one check that can fail for each must, once. No run without an end of its own at 6 minutes.
L is the laptop, D this machine. Z: is D's new 12 TB drive.

## What must come out (each is a test)
1. A bench's card can name a heavy input by name, size and sha256. The recipe stays in the lighthouse repo; the heavy file never enters git.
2. On D the file lives once under `Z:\consonance`, and `bench.js use` finds it there. Z: absent: a clear refusal that names the file, never a silent skip.
3. Putting a file on the shelf also uploads it to the private repo as a release file. A file over 2 GB is split, or refused with the reason.
4. On L `bench.js use` fetches what the card names, checks the sha256 before use, and drops it after. A wrong hash is refused and removed.
5. Refused before any upload: other makers' cars and tracks, his private files, anything the credential scan flags, and a target repo that is not PRIVATE (asked of GitHub each time, not assumed).
6. Dropping removes only what the shelf itself fetched, and never through a link.

**Falsifiers:**
- "Wrong if: fetching a bench takes longer than making it again."
- "Wrong if: a dirty bench gives a wrong result, or seats queue for one."
- "Wrong if: builders keep making new benches while a fitting one exists."

## What lands
1. `o-d764-shelf`, if shelf and tryread are both `VERDICT: GREEN`. If either is not, only the records land.
2. `a-d764-find` (the bench search: plain words, and a miss is recorded), if its own hand-back is GREEN; it lands with or without the shelf. Both branches change `consonance/benches/bench.js`, in different parts: keep both sides, and run `bench.test.js`, `find.test.js` and `lib/shelf.test.js` on the merged tree.
3. The records of C, O, B and A by path, with their map lines, and the MAP.md lines and changelog lines O's and A's hand-backs carry.
4. **The local commits already on lighthouse main** since origin (from `6a8716327` on: notes, journal, the map, this lap's packets). They go up with this push.

## Checks
- The tests of the touched files on the merged tree. No full suite: no app code changes.
- The credential scan (`push-gate.js`), and a look through the whole range that goes up, the local commits included, for his email, private project names, his account name in code, and lap ids or room paths in the bench code. No heavy file is in git.
- GitHub says the shelf's repo is PRIVATE, asked after the merge, and it holds only what O's hand-back lists.

## Install
- If O's hand-back names a key for `~/.consonance.json`: copy the file beside itself first, add that one key for D, change no other. L's value goes in your hand-back for the handoff.
- If a brief changed, it is copied as usual and `install.ps1 -Check` exits 0. The app is not restarted.

## Leave nothing behind
The worktrees `*-d764-*` go once their branch is in main. Look in each first: no uncommitted work, and no link (a removal follows a link and empties what it points to). The file on Z: and in the private repo stays. The untracked files in the main checkout are not this lap's: leave them.

## READ FIRST (paths under `exo_memory/` unless they start with `consonance/`)
1. His words: `librarian/2026-12-23.desktop.md:16`; `librarian/2026-12-23.laptop.md:23` and `:38`; `librarian/2026-12-22.md:142-181`.
2. The plan they come from: `librarian/2026-12-23.laptop.md:24-28`.
3. The bench tool: `consonance/benches/bench.js` (`problems` :64, `stationOf` :148, `use` :183) and `handback/p-d762-bench-O_2026-12-22.md`, `handback/p-d762-benchread-O_2026-12-22.md`, `handback/p-d762-benchfix-O_2026-12-22.md`.
4. The storage we have: `consonance/tools/scratch.js:351` (the store) and `:480` (seal and unseal; `archive_dir` read at `:500`).
5. `research/INDEX.md`: the librarian searched it for bench, worktree, release and storage; no row. The standard way is DVC's: hash the file, keep the bytes outside git, commit a small pointer, `pull` by hash (dvc.org/doc/user-guide/dvc-internals; known from a search summary only).
The map: `loop/map_bench_shelf_2026-12-23-D.md`. The hand-back names which of these you opened.
6. The four hand-backs: `handback/p-d764-find-A_2026-12-23.md`, `handback/p-d764-first-C_2026-12-23.md`, `handback/p-d764-shelf-O_2026-12-23.md`, `handback/p-d764-tryread-B_2026-12-23.md`.

## Hand-back
`exo_memory/handback/p-d764-landing-R_2026-12-23.md`: what is on main, by commit; the tests' figures with their commands; the setting put in; what L has to do to fetch; what was removed and what was left. At most 4000 bytes.

SOURCES: exo_memory/loop/map_bench_shelf_2026-12-23-D.md; exo_memory/loop/graph_D764.json
NEXT: Harmonia lands and rings the librarian with exo_memory/handback/p-d764-landing-R_2026-12-23.md when the app rings that D764's pass is in
