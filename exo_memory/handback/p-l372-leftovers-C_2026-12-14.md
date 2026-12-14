# L372 (Ledger D718) node h4, pane C: THE TWO LEFTOVERS, hand-back

Packet: `exo_memory/loop/graph_D718/h4.md` (081267f5c). Tier: prove it.
Branch `c-l372-leftovers` at **3867fc6762eb6bb348e2e4c9bfcdf441599f9f6d**: one commit on 908bf51, pushed.
- checked: `git ls-remote origin c-l372-leftovers` → 3867fc6762eb6bb348e2e4c9bfcdf441599f9f6d.

Worktree: `C:/consonance-scratch/c-l372/wt`, left clean for the tests gate.
- checked: `git status --short | wc -l` → 0.
- checked: `git diff --name-only 908bf51 HEAD` → CHANGELOG.md, MAP.md, app/test/core-readout-display.test.js, app/vendor/three/PATCHES.md, test/vendor_patches_digest.test.js. All five are inside h4's `allow`.

Both leftovers are ours, and both are fixed. Each went red, then green.

## 1. The PATCHES.md dual digest

**The cause.** `PATCHES.md`'s table recorded one digest per patched file, without saying which byte form it was.
- Both recorded digests are the CRLF form that a Windows checkout writes with `core.autocrlf=true`.
- The vendored copy's `README.md` records the other form: the git blob's LF bytes.
- No test read either digest.
- checked: `git cat-file -p HEAD:<f> | sha256sum` against `sha256sum <f>` (autocrlf=true checkout):
  - three.webgpu.js: blob f992404f…, disk 05e18fa7… (= the old PATCHES.md:18);
  - three.tsl.js: blob f7de4502…, disk 1c4cefbf… (= the old PATCHES.md:17).
- checked: CR bytes in each blob → 0 and 0.
- checked: `README.md`'s three.core.js digest 613e370f… equals that file's blob digest; the disk form is d3c91efb…. So README records the LF form.

**The fix.** The table now has two named columns for each file, `git blob (LF)` and `checkout (CRLF)`. A short paragraph above it says what each form is, where it comes from, and that the two are the same content.

**The pin.** `test/vendor_patches_digest.test.js`, 4 rows:
1. The table names both forms, and lists exactly the files that carry a `T-180 patch` marker, each once.
2. The blob's bytes (CRLF → LF, taken from the file as it is on disk) hash to the LF digest.
3. The CRLF form hashes to the CRLF digest; the blob holds no CR; and the bytes on disk are one of the two recorded forms.
4. A lone CR, or one flipped byte, matches neither digest.

**Red, then green.**
- Red against the unchanged record: 4 tests, 0 pass, 4 fail.
  - The error: "the table names a column for the git blob (LF) form; its columns are: file / digest with the patches".
  - Evidence: `C:/consonance-scratch/c-l372/ev/digest-red.txt`.
- Green after the table: 4 pass, 0 fail (`ev/digest-green.txt`).

**Varied, not repeated** (`ev/vary-*.txt`; each change was undone, and the tree was clean after):
- the file written as the LF blob (`git cat-file blob`, sha f992404f, 0 CR) → 4/0, the LF checkout passes;
- one byte of three.webgpu.js flipped → 2 pass, 2 fail;
- the recorded LF digest changed by one hex digit → 3 pass, 1 fail;
- the recorded CRLF digest changed by one hex digit → 3 pass, 1 fail;
- everything restored → 4/0.

## 2. The "no water" red

**The red.** `app/test/core-readout-display.test.js`, the row "no water: the panel has no Water section …", fails.
- Run alone at base 908bf51: 1 fail.
- "files of the app that still name the water: home\world\themes\mirror.js, reflection.js, smoke.js, solar_carpark.js, turbine.js" (`ev/water-red.txt`).
- Matches per file (`grep -c -i -E 'water|\bpour\b|setOverlay|t180:overlay'`): mirror 31, reflection 42, smoke 14, solar_carpark 2, turbine 2.
- All of them are the hub world's sea (the floor of water, the twins under it, the tyre spray) and one concrete "pour". None of them is the builder's removed water simulation.

**Ours, and the fix.** The row's last part walks every file under app/ except the tests and app/vendor. The hub's 3D world landed later, inside that walk.
- The walk now also skips `app/home/world`, as an `AMENDED:` comment beside the earlier vendor amendment says, with the reason.
- The row's rule (no file of the builder names the water) is unchanged.
- The rest of `app/home` is still walked.

**Red, then green.**
- The row alone after the change: 1 pass, 0 fail (`ev/water-green.txt`).
- The whole file: 49 pass, 0 fail, 19.7 s (`ev/readout-whole.txt`).

**Varied with planted probes**, each a file `// pour the water`, removed after:
- `app/core/zz-probe.js` → red, naming core;
- `app/home/zz-probe.js` → red, naming home;
- `app/home/world/zz-probe.js` → green, the skip as designed (`ev/water-probe-*.txt`).

## MAP.md and CHANGELOG.md

- MAP.md: the vendored-three line now says the digests are in both byte forms, pinned by the new test.
- CHANGELOG [Unreleased] › Fixed: two entries, one per leftover, in plain words. No quotes, and no lap ids.

## Gates (builder, 908bf51..HEAD)

- keyscan: hits {} (lines 109).
- Names grep: 0.
- her/she on added lines: 0.
- push-gate: allow.
- Lap ids on added lines: 1, which is MAP.md's existing `L361 (E)` line prefix (the map's own convention) on the edited line. None are in code, comments or test titles.

## Not done, and why

- No mutation run: neither change is a gate of the room.
- No full suite: that runs at the landing.
- `README.md`'s digests were not touched. They are already the LF form and are the unpatched copy's.
- The CRLF note in PATCHES.md describes the default checkout. If a later look wants one form only, a `-text` line in `.gitattributes` for `app/vendor/three/build/*.js` would do that. That choice would change the bytes the installed app ships, so I did not make it.

## Corrections

- None to my own claims.
- One choice made and kept: the test reads the file on disk and derives the blob's bytes from it, rather than running git. That way it also passes in a tree with no `.git`, such as a tarball.

## Left on disk

- `C:/consonance-scratch/c-l372/wt`: the worktree. Remove it after the landing.
- `C:/consonance-scratch/c-l372/ev/`: the evidence files above, plus `PATCHES.keep`.
- `C:/consonance-scratch/c-l372/msg.txt`: the commit message.

BASE: C:/consonance-scratch/c-l372/wt 908bf51064fc971879d3df4360640044a0e7fd44
SOURCES: exo_memory/loop/graph_D718/h4.md; exo_memory/loop/graph_D718.json; exo_memory/loop/handoff_lighthouse_2026-12-14-L.md:88-100; exo_memory/handback/p-l365-land-P_2026-12-14.md:185-202,205; exo_memory/handback/p-l319-landing-P_2026-12-09.md:36-39; consonance/src-tauri/src/graph_gates.rs:1-30,124-162
NEXT: C hand_on with exo_memory/handback/p-l372-leftovers-C_2026-12-14.md when this hand-back is on main
