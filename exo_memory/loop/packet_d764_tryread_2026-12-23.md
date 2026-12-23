# Packet D764, node tryread: pane B: read the upload and the delete, and fetch as L would

LAP: D764 — tryread: the shelf read and tried by someone who did not build it
TIER: prove it (uploads, deletes, credentials) — seen at once: no; cheap to undo: no
SPLIT: C names the first real heavy input; then O builds; then B reads and tries it. A, E and P have no piece: it is one small body of code in one place, and a second builder would wait on the first one's functions. Harmonia lands once at the end.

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

## The job
O's work is branch `o-d764-shelf` in `C:/consonance-scratch/o-d764-shelf`; the diff is from a610617c3.
1. **Read** the code that uploads and the code that deletes. Look for the way something of his, another maker's file or a key could go up, a repo that is not private could be written to, or a delete could reach past what the shelf fetched.
2. **Try**, once each: fetch the real file as L would, with the store out of reach, starting from the card alone; a changed byte; a repo that answers PUBLIC (a stand-in, never a real one); a link inside the fetched folder.
3. Only something that loses data, leaks or stops a fetch is BLOCKING. The rest is a line each.

## READ FIRST (paths under `exo_memory/` unless they start with `consonance/`)
1. His words: `librarian/2026-12-23.desktop.md:16`; `librarian/2026-12-23.laptop.md:23` and `:38`; `librarian/2026-12-22.md:142-181`.
2. The plan they come from: `librarian/2026-12-23.laptop.md:24-28`.
3. The bench tool: `consonance/benches/bench.js` (`problems` :64, `stationOf` :148, `use` :183) and `handback/p-d762-bench-O_2026-12-22.md`, `handback/p-d762-benchread-O_2026-12-22.md`, `handback/p-d762-benchfix-O_2026-12-22.md`.
4. The storage we have: `consonance/tools/scratch.js:351` (the store) and `:480` (seal and unseal; `archive_dir` read at `:500`).
5. `research/INDEX.md`: the librarian searched it for bench, worktree, release and storage; no row. The standard way is DVC's: hash the file, keep the bytes outside git, commit a small pointer, `pull` by hash (dvc.org/doc/user-guide/dvc-internals; known from a search summary only).
The map: `loop/map_bench_shelf_2026-12-23-D.md`. The hand-back names which of these you opened.

LEADS: exo_memory/loop/leads_bench_shelf_2026-12-23.md, after your own read: exo_memory/loop/read_D764_tryread_2026-12-23.md

## How to work
- Your own new worktree `C:/consonance-scratch/b-d764-tryread`, branch `b-d764-tryread`, made from `C:/Users/nname/Desktop/lighthouse` at a610617c3, for the hand-back and your line in `exo_memory/map/B.md`. O's checkout is read and run, never edited. Upload nothing of your own; faults are tried on made-up folders.
- The repository is public: no lap ids, room paths, words of his, email, account name or private project name in code, cards or changelog. Push nothing to it, install nothing. `~/.consonance.json` is read, not changed. His tracks, saves and AC folder are read-only; G: is read-only; never close `t180-track-builder.exe` or `acs.exe`.
- You may refuse or change this brief: say why, with what you saw. Another part's file is asked for at MAIN, never edited.

## Hand-back
`exo_memory/handback/p-d764-tryread-B_2026-12-23.md`, first line `VERDICT: GREEN` (nothing blocking), HOLD or RED; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then findings with file and line, what each try did, and the fetch time. At most 5000 bytes.

BASE: C:/consonance-scratch/b-d764-tryread a610617c3445e3041c878c44d0c35f7c7a550250
SOURCES: exo_memory/loop/map_bench_shelf_2026-12-23-D.md
NEXT: B hand_on exo_memory/handback/p-d764-tryread-B_2026-12-23.md when the read and the four tries are in; the app rings Harmonia
