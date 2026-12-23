# Map: the bench shelf (heavy bench files on Z:, a private cloud copy for L)

From the librarian, D, 2026-12-23. For the chair, who splits it. Suggested lap id: D764.
TIER: prove it for the store, fetch and drop code (it uploads, overwrites and deletes); just do it for card text. Seen at once: no; cheap to undo: no.

## READ FIRST
1. His words: `librarian/2026-12-23.desktop.md:16` (10:27, what the 12 TB is for); `librarian/2026-12-23.laptop.md:23` (00:53, a separate repo in the cloud so L is never cluttered) and `:38` (01:14, new ones go by that philosophy); `librarian/2026-12-22.md:142-181` (14:31 to 14:51, what a bench is).
2. The plan it comes from: `librarian/2026-12-23.laptop.md:24-28` (GitHub's limits, the split, what never goes up, the falsifier).
3. The bench tool: `consonance/benches/bench.js` (338 lines; `problems` :64 checks a card, `stationOf` :148, `use` :183) and its hand-backs `handback/p-d762-bench-O_2026-12-22.md`, `p-d762-benchread-O_2026-12-22.md`, `p-d762-benchfix-O_2026-12-22.md`.
4. Storage we already have: `consonance/tools/scratch.js:351` (the store: one read-only copy per distinct file, by sha256; one volume only) and `:480` (seal, unseal, and how `archive_dir` is read, `:500`).
5. `research/INDEX.md`: searched for bench, worktree, release, storage; no row. Research for this is the "Standard way" below.

## Must do (each is a test)
- A bench's card can name a heavy input by name, size and sha256. The recipe stays in the lighthouse repo; the heavy file never enters git.
- On D the file lives once under `Z:\consonance`, and `bench.js use` finds it there. Z: absent: a clear refusal that names the file, never a silent skip.
- Putting a file on the shelf also uploads it to the private repo as a release file. A file over 2 GB is split or refused with the reason.
- On L `bench.js use` fetches what the card names, checks the sha256 before use, and drops it after. A wrong hash is refused and removed.
- Refused before any upload: other makers' cars and tracks, his private files, anything the credential scan flags, and a target repo that is not PRIVATE (asked of GitHub each time, not assumed).
- Dropping removes only what the shelf itself fetched, and never through a link.

## Standard way
DVC does this: hash the file, keep the bytes in a store outside git, commit a small pointer file, and `pull` fetches by hash (dvc.org/doc/user-guide/dvc-internals; read by search summary, not page by page). Ours is the same shape with the card as the pointer. No new dependency: `scratch.js` already hashes and stores, `gh` already moves our release bundles.

## Checked on D, 2026-12-23
- Z: is the 12 TB, empty shelf space, `archive_dir` = `Z:\consonance-archive`; scratch root is on C:, so the store's hard links cannot reach Z: (`scratch.js:351` block: one volume).
- `t180-ai-driver` is PRIVATE and has carried our release bundles so far. There is no repo for benches yet; he asked for a separate one.
- **None of the five benches names a heavy input today.** The bench folder in scratch is about 1.45 GB, nearly all of it O's stations for break-code (791 MB) and compare-versions (660 MB). So the shelf has no customer waiting, and the build should be small.
- The one outside file a bench needs is `puppeteer-core`, which `benches/lib/hubworld.js` takes from any scratch folder that has it. On D the only copy left is `C:\consonance-scratch\.tools`. If that folder is cleaned, the photo benches stop.
- 217 finished job folders moved from `C:\consonance-scratch` to `Z:\consonance\scratch-2026-12-23` today. A hand-back that names the old place means that one.

## Falsifiers
- "Wrong if: fetching a bench takes longer than making it again."
- "Wrong if: a dirty bench gives a wrong result, or seats queue for one."
- "Wrong if: builders keep making new benches while a fitting one exists."

## Run first
`node consonance/benches/bench.js check`, then `report`.

## Absent
- Not looked for: which past jobs had a heavy input worth keeping. Someone should name the first real one before code is written; that is the test case.
- Not measured: upload and download time from L.
- GitHub's limits come from L's search summary, not read on the page today.

## Not in this lap
The nightly transcript pack to Z: is the next piece, private, never in a public repo. Then T-180 main e83dee3 built and installed on D.

## Added 12:2x: finding a bench (his question, 12:20: "retrieval?")
Tried on D, `bench.js find "<words>"`, eight searches: four found the right bench first. "make a sound louder" rightly found none. **"is the game slower than before", "game got slower" and "is it laggy" found nothing, though `frame-times` is that bench** (its card says "lag"; the search does not join "laggy" to it, and has no "slow" beside the game).
- Cause: `rank` matches words, not meaning (`benches/bench.js`, "finding"), and `find` keeps no record of a search, so a miss is never seen. The answer then tells the builder to make a new bench, which is how twins start.
- Must do: every `find` is recorded (words, what it offered), and `report` lists the searches that found nothing. When nothing fits, the answer also shows the groups, so the builder can look before making one. `frame-times` answers the three searches above.
- Research already in the room: `librarian/2026-12-22.md`, 14:40 "Retrieval, looked up": choosing holds until entries overlap in meaning; grouping and a short list first help. Search summaries, papers not opened.
- Wrong if: a builder makes a bench whose purpose an existing card already holds, after a search that missed it.
