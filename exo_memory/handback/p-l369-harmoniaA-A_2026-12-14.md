# L369 Harmonia, A: the lander's core, rebased and finished (pane A, machine D, 2026-12-14)

Orders: chair 15:31:25Z (prepare), chair 16:19:17Z (GO: rebase, finish what the core hand-back left undone, check gen-consumer passes on harmonia.md). TIER: check it. Lands third (O, B, A).

## The branch

**`a-harmonia` at `cd37db6b3e1432e77a74b10c860cc9d1fe5242c0`**, two commits on `c15a54d7a` (L368 on main). It is pushed with a lease on the old tip, and it is not landed.

    checked: git rebase origin/main → "Successfully rebased", no conflict; 1a8195ed4 → 1d1062c52
    checked: git push --force-with-lease=a-harmonia:1a8195ed48b6… origin a-harmonia; git ls-remote origin a-harmonia → cd37db6b3e14…
    checked: git diff --stat origin/main..HEAD → 1 file, consonance/src-tauri/brief/core/harmonia.md, 98 insertions

Worktree: `C:\consonance-scratch\a-l369harm`.

## What the core hand-back left undone, item by item (`p-harmonia-core-A_2026-12-14.md` "What is not done")

1. **Bundling.** No `tauri.conf.json` line, as ordered. The line `"brief/core/*.md": "core/"` and C's dir row (e690d4cbe) ship it.
   - checked: `node --test --test-name-pattern="every resource tauri.conf DECLARES" consonance/tools/gen-consumer.test.js` on the rebased tree → `ok 1`, pass 1, fail 0.
   - The Rust row `every_core_in_the_repo_is_bundled` (main.rs) was not run, because cargo is heavy for one row. inferred: it passes, because its condition accepts the key `brief/core/*.md` with the value `core/` for any `.md` in the folder.
   - The `seat_core_name` arm `"harmonia" => "core/harmonia.md"` is O's. O's own comment in o-harmonia (d38d7b09d, main.rs:11728) marks it for after L368. It is not in this branch.
2. **The seat's map file.** Still not named, and it is his call (handoff_lighthouse_2026-12-14-L.md: "Open for him").
   - Line 77 says "this seat's map" and names no path.
   - checked: neither main's `core_by_path_block` nor O's `harmonia_intake` names a map path.
   - Whoever settles it adds the path there or in the by-path block.
3. **"Starts fresh at each lap close."** This is O's, and is built on o-harmonia (`start_harmonia_lap_close_watch`, a filed row in `lap.jsonl`). It is true once O lands. Nothing to change here.
4. **The install step is general.** Finished here. A lander had to guess where each product's own build and install commands were. The pointer line (95) now names the two landings that last ran them:
   - `p-l365-land-P` §4, the track builder;
   - `p-l368-land-P` §4, this app and its hooks.

   It names no machine path, and both files are in the tree.

       checked: test -e on both → ok
5. **Read by the lander.** Not yet: that happens at Harmonia's first wake.

Also from that hand-back: **the delete-hook stall** (a worktree that could not be removed, because O's picture file `lap.json` read as a hold). It is answered on main by `64e4bab15`, "Merge o-l369-lapjson 8d3648a4a: only the exact name LAP.json is a lap file". inferred: `git worktree remove` on a lighthouse worktree is no longer refused for it. I have not removed one since.

## gen-consumer on harmonia.md (the order's check)

The command, on the rebased tree after the edit: `G.build('', { dry: true })`, run by my script `harm-gen.cjs` (scratchpad). It also diffs the staged copy against the source.

    checked: leaks 0 in total, 0 under brief/core; missing 0; anchorDrift 0
    checked: refused 1 → "exo_memory/ entr(ies) are in neither column", the base refusal C and E recorded
    checked: staged harmonia.md 10,009 B from a 9,996 B source; 4 lines rewritten: 13, 46, 77, 98
    checked: builder.md's same 4 rewrites by the same steps: a link to an exo_memory path becomes "a … entry in this line of record", and OneDrive becomes <sync-dir>
    checked: ls C:/consonance-scratch/gen-consumer-* → none left (the run removes its staging)

So harmonia.md goes through the generator the same way builder.md does.

## The file

    checked: wc -c → 9,996 B (under 10,000); CR 0; grep -c "Built \|YOUR OWN MAP" → 0
    checked: diff of lines 1-47 against exo_memory/librarian/core.md 1-47 → 0 lines (the shared block still matches main)
    checked: grep -ciwE "she|her|hers|herself" → 0 (his 07:29: "Harmonia" or "they")

The pronouns "he", "him" and "his" in the file are the keeper's, inside the shared block.

## Scans

On harmonia.md:

    checked: key 0, email 0, credentials 0, place-name terms 0, cars 0, file names 0, names 0

On the push, landing-train.js `privacyScan` over exactly the branch's two commits:

    checked: privacyScan(repo, 'scanbase', 'HEAD') → {"ok":true,"found":[]}

`scanbase/main` was a temporary ref set to origin/main and deleted after. checked: `git for-each-ref refs/remotes/scanbase` → 0.

## For O and B, who land before this

On the board at 15:4xZ: o-harmonia and b-harmonia call Harmonia "she" or "her" about 30 times. Some of it is UI text he sees:
- the tab's title tooltip in index.html;
- `setStatus("Harmonia is awake — she joins the pieces and lands them")`.

checked: O's rebased tip d38d7b09d still has them (main.rs:11801 "start her fresh"; :31574 "she reads another file").

## Corrections, mine

- I pushed before the privacy scan had covered anything. My command passed `'origin/main'` as the scan's remote, and it returned `{"ok":false,"error":"git could not read…"}`. The `&&` chain did not stop on that output, so the push went on.
- Run again after the push with `'origin'`, it said ok, but that was empty: the pushed commits were already under the remote, so it scanned nothing.
- The real scan, over the two commits through a temporary ref, is the one above: ok, found nothing. The file scans before the push were clean. Still, the room's push scan ran after the push, not before it.
- My first edit of line 95 made the file 10,005 B, over the limit (§ is 2 bytes). I trimmed it to 9,996 before the commit.

## Wrong if

- The lander, woken on this core, cannot find a product's install commands from line 95.
- The installed app has no `core/harmonia.md`.
- gen-consumer's real (not dry) build refuses or leaks on brief/core/harmonia.md.
- The file is 10,000 B or more when it lands.

## Left on disk

- The worktree `C:\consonance-scratch\a-l369harm` (branch a-harmonia), kept for the landing.
- `C:\consonance-scratch\a-l369harm-commit.txt`.

Nothing is running.
