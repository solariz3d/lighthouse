# D681 role 1: the room's scratch off G: (pane P, machine D, 2026-11-29)

Packet: `exo_memory/loop/packet_room_scratch_off_g_and_standing_reds_2026-11-29.md`, role 1. Tier: prove it (the disk-floor row: check it).
The chair's correction of 12:19Z (the librarian's ring of 12:18Z) arrived mid-run and is applied in §4.
My scratch folder is called S below. Evidence is in `p-d681-scratch-off-g-P_2026-11-29_evidence/`.

## 0. In one screen

- **`scratch_dir` is now `C:\consonance-scratch`.** The backup sits beside the file as `~/.consonance.json.before-d681-scratch`.
  - checked: `~/.consonance.json:35` → `"scratch_dir": "C:\\consonance-scratch",`
  - checked: `heavy-run.js --status` → `scratch root C:\consonance-scratch`
- **G: holds nothing of ours except what was held** (§3). checked: `ls -A G:\` at 12:42Z → of ours, only `consonance-scratch` (5 entries) and `Consonance-tools` (5 entries).
- **Of 574.10 GB measured** (12 folders, 1,298,788 files, classify walk at 10:50:54Z):
  - 92.08 GB of build caches deleted;
  - 121 worktrees removed through their repositories (12 had changes, saved to Z: first, and 1 bundle);
  - 413.48 GB in 815 entries copied to `Z:\consonance\archive\g-*` and verified;
  - 339.57 GB in 810 entries then removed from G:, each re-checked first.
  - Held on G:: the five live folders (§3) and five uncited tool installs (73.91 GB, §4.3: "not shown to be ours").
- **Every verify passed; nothing stopped.**
  - checked: `grep -c STOP S/rm_live.out` → 0
  - checked: the remove dry run re-hashed the sample on Z: → equal 7,293 of 7,293
- **G: free is now 1,169.6 GB; Z: free 384.6 GB; C: free 339.4 GB.** checked: `df` and `heavy-run.js --status` at 12:42Z.
- **The disk-floor warning** is commit `84e8826d`, merged over origin/main as `76eab6ba`. heavy-run.test.js gives 148/148 at the merge, its 7 FLOOR rows red first (§5).

## 1. The two figures the chair asked for before any removal (12:19Z)

Taken at 12:21Z from my own ledger (`node S/figs2.js`, rows of `S/gact.jsonl`), while the copy was finishing; no source had been removed.
The final figures, from the same ledger after the copy ended at 12:22:10Z (`node S/final.js`):

| from (G:) | to (Z:\consonance\archive\) | entries | bytes | files |
|---|---|---|---|---|
| G:\consonance-scratch | g-consonance-scratch | 774 | 289,333,917,237 | 209,023 |
| G:\Consonance-tools | g-Consonance-tools | 31 | 117,033,327,993 | 260,919 |
| G:\b-eval | g-b-eval | 1 | 5,857,081,057 | 16,806 |
| G:\oss-eval | g-oss-eval | 1 | 1.03 GB | 280 |
| G:\t180-backups | g-t180-backups | 1 | 225,387,808 | 11 |
| G:\consonance-worktrees | g-consonance-worktrees | 5 | 60,032 | 5 |
| G:\consonance-tmp, G:\consonance-fetch | g-consonance-tmp, g-consonance-fetch | 2 | 5,600 | 2 |
| **all** | | **815** | **413.48 GB** | |

- checked: `gact.log` 12:22:10Z → `copy: 815 entries verified on Z:, 413.48 GB`.
- The 20 largest entries, with bytes, are in `figs_copied.md` (the 12:21Z table).

**Z: free, and the chair's 351 GB.**
- Z: free was 797.8 GB before my first move (Get-PSDrive, this session) and is 384.6 GB now, a fall of 413.2 GB. My copy is 413.48 GB.
- inferred: the copy accounts for all of the fall since my baseline, so nothing else wrote to Z: net in that time.
- The librarian read 744.9 GB at 02:21 local, lower than my later baseline. So about 53 GB was freed on Z: between that read and my first move, and not by me.
- I did not touch `Z:\SteamLibrary` or anything outside `Z:\consonance\archive\g-*`.

## 2. Each folder: its size, what was done, the verify

From `final.md` (`node S/final.js`, classify.json plus every live ledger row):

| G:\ folder | measured | build caches deleted | worktrees removed (saved first) | copied to Z: and verified | source removed after the verify | on G: now |
|---|---|---|---|---|---|---|
| consonance-scratch | 385.78 GB, 755,885 files | 8, 33.69 GB | 108 (12) | 774, 289.33 GB | 774, 289.33 GB | 5 entries, all held (§3) |
| Consonance-tools | 137.92 GB, 293,514 files | 5, 20.89 GB | - | 31, 117.03 GB | 26, 43.12 GB | 5 entries, held (§4.3) |
| ctarget | 22.65 GB, 32,537 files | 1, 22.65 GB | - | - | - | gone |
| consonance-build-d277 | 8.77 GB, 14,006 files | 1, 8.77 GB | - | - | - | gone |
| consonance-cargo-target-a299 | 3.03 GB, 4,303 files | 1, 3.03 GB | - | - | - | gone |
| consonance-cargo-target-a309 | 3.04 GB, 4,303 files | 1, 3.04 GB | - | - | - | gone |
| b-eval | 5.86 GB, 16,806 files | - | - | 1, 5.86 GB | 1, 5.86 GB | gone |
| oss-eval | 1.03 GB, 280 files | - | - | 1, 1.03 GB | 1, 1.03 GB | gone |
| consonance-worktrees | 5.78 GB, 177,141 files | - | 13 (0) | 5, 0.00 GB | 5, 0.00 GB | removed when empty |
| t180-backups | 0.23 GB, 11 files | - | - | 1, 0.23 GB | 1, 0.23 GB | gone |
| consonance-tmp | 0.00 GB, 1 file | - | - | 1 | 1 | gone |
| consonance-fetch | 0.00 GB, 1 file | - | - | 1 | 1 | gone |
| worktrees | empty | - | - | - | - | removed when empty |
| **all** | **574.10 GB** | **92.08 GB** | **121** | **413.48 GB** | **339.57 GB** | |

### How each class was handled

- **Build caches (17, 92.08 GB): deleted.** These were cargo targets: a folder carrying CACHEDIR.TAG or .rustc_info.json, or the four build/target tops.
  - checked: `gact.log` 11:02:02Z.
- **Worktrees (121): the save-then-remove rule.**
  - A dirty worktree first had HEAD.txt, `git diff HEAD --binary` and its untracked files saved to `Z:\consonance\archive\g-worktrees\<top>\<name>` (12 of them).
  - A HEAD on no ref was bundled with `--not --branches --remotes` and the bundle verified (1: a-m3c-e22, HEAD ff6151cde4, 4,175 B, `bundle verify` ok).
  - Then each went through `git -C <repo> worktree remove --force --force`.
  - No worktree holding a link was removed that way: gact stops on one, because a --force removal empties a junction's target. None did.
  - 98 were top level. 23 were nested inside other scratch folders: the top-level walk had missed them, and 22 were found still registered in their repositories after the first pass.
  - checked: `gact.log` 11:11:53Z → `nested --live worktrees: 23 removed; 0 with changes saved; 0 bundles`.
  - The live nested run removed 5 more than its dry run, all under `e-d678`. The dry run held them because a running bash named that folder; that process was gone by the live run, which re-checks every command line before acting.
- **Everything else (815 entries): copied, verified, then removed.**
  - The copy: robocopy `/E /XJ /COPY:DAT /DCOPY:DAT` at low priority, exit under 8.
  - The verify:
    - an lstat walk of source and copy, with every path, size and file count equal;
    - a sha256 sample;
    - each junction re-pointed into the copy (b-eval's 4) and checked to resolve;
    - for single files, a full sha256.
  - The remove step re-checked each entry before acting:
    - the verify is ok for that path;
    - the source inventory equals the verify's (files, bytes, dirs, links);
    - the sample re-hashes equal on Z: (7,293 of 7,293 in all);
    - the copy's junctions resolve.
  - It then unlinked junctions one by one with plain `rmdir` (b-eval's four; their targets still existed until the tree went), then `rmdir /s /q`.
  - Every delete and move ran under heavy-run at BelowNormal; robocopy was set to Idle priority.

## 3. Not touched: live, by the packet's rule

- checked: `ls -A G:\consonance-scratch` at 12:42Z → these five, and nothing else:
  - `mts`: the Third Place's film, until it rings. Its render is running: two bash processes, 3 h 6 m old, whose parent is the Third Place's session (leftovers below). Not mine; not ended.
  - `a-d680`, `o-d680`: until D680 lands. Their nested worktrees `a-d680\wt` and `o-d680\wt` are untouched too.
  - `js-suite-tmp-liD25j`, `js-suite-tmp-NoM2lj`: live suite temp names (the janitor's own prefix). Held by name, since a running suite may own them.

## 4. The correction of 12:19Z, as applied

1. **The two figures** were taken before any source removal: §1, taken at 12:21Z. The removal started at 12:32:02Z.
2. **Prefix scratch inside G:\consonance-scratch is dead: delete, do not archive.**
   - Classified with the janitor's own `sourcePrefixes()` and `roomTempName()` from d8a9c71c (`node S/prefix.js`):
     - **41 entries, 0.59 GB, carry a room prefix**: gen-consumer-* 34, heavy-run-* 2, js-suite-tmp-* 2, gen-crlf-cfg-*, gen-crlf-out-*, gen-dirty-*.
     - **831 do not**, 385.19 GB.
   - The copy had already passed through consonance-scratch when the correction arrived: 39 of the 41 were on Z:.
   - Their G: sources are removed, which is what deletion asks on G:. The 2 js-suite-tmp folders are held (§3).
3. **Deleting the Z: copy of prefix scratch: not done, on its own condition.**
   - The correction makes it fine "if what is already copied to Z: is mostly prefix scratch". It is not: 0.59 GB of 413.48 GB.
   - So the 39 Z: copies stay, listed in `lists.txt`, first section. A one-line ruling removes them; I did not take the permission past its condition.
   - **Archive only what a seat named.** Of the 738 non-prefix entries still on G: at the correction, a whole-token name search over all 13,480 tracked exo_memory text files at d8a9c71c (`node S/cited.js`) gave:
     - **266 named, 325.60 GB**;
     - **472 not named, 3.65 GB**.
   - All were already on Z:. The correction authorises deleting Z: copies only for prefix scratch, so the 472 unnamed copies are KEPT and listed (`lists.txt`, second section) for a ruling.
   - inferred: the name test is generous. A short name like `d454s` counts as named wherever the token appears, so "named" over-counts and the unnamed list is the floor, not the ceiling.
4. **"Touch nothing of his": five Consonance-tools entries left on G:. You may refuse; this is that result.**
   - The five: `ComfyUI` (21.08 GB), `ComfyUI_windows_portable_nvidia_v0.38.0.7z` (1.99 GB), `higgs-tts3` (21.87 GB), `indextts25` (28.96 GB) and `_licences`, 73.91 GB in all.
   - checked: `node S/cited2.js` → no exo_memory file names any of them.
   - checked: `git grep -i -F` for ComfyUI and indextts → 0 files.
   - They are model installs, not room work any record shows. They are also the one class whose move would break absolute paths if they are in use.
   - They were copied to Z: and verified before the correction, so each now exists twice. One ruling decides which copy goes: the room's, if they are ours to archive; the Z: copy, if they are his.
   - `qwen3-tts` (16.55 GB) was archived and removed, because the Third Place's record of 2026-09-26 names it as installed for the room's voice trial.

## 5. The disk-floor warning (packet step 5, tier: check it)

- **Commit `84e8826d`** (heavy-run.js, heavy-run.test.js, GATES.md).
  - **Red:** C: under 50 GB free, or the scratch root over 100 GB (a bounded walk, 3 s cap).
  - **On `--status`:** the floor row is second, `DISK FLOOR: ok — …` or `DISK FLOOR: RED — …` with advice.
  - **On the board:** heavy-run posts it through the seat's mount, at most every 6 h while red and checked at most every 10 min, state in `<data>/disk-floor.json`. With no mount it does nothing.
  - It sits beside `checkDisk`, which already refuses under 20 GB.
- **Tests:** 7 FLOOR rows (RED FIRST), each seen red before the code. heavy-run.test.js gives 148/148 at the merge `76eab6ba`.
  - checked: `node --test consonance/tools/heavy-run.test.js` → `tests 148 / pass 148 / fail 0` (`S/hr-merge.txt`).
- **Live now:** checked: `heavy-run.js --status` at 12:42Z → `DISK FLOOR: ok — C:\ 339.4 GB free; scratch root C:\consonance-scratch at least 2.0 GB (the walk was cut short)`.
- No MAP.md line is owed: the code map covers `src-tauri/src` only.

## 6. leftovers.js after the work

`node consonance/tools/leftovers.js`, run at 12:42:37Z. The home path is shown as `~`:

```
leftovers · 2026-11-29T12:42:37.596Z · read-only
tab proxies          UNCALIBRATED (read 0, and the control made none (0 → 0 → 0))
worktrees            consonance-scratch/p-d681 9 linked + main
strays               not scanned (give --strays <folder> --prefix <name>-)
fake roots           0
orphan browsers      0 headless roots whose parent is gone
our long-running     2 (older than 120 min, infrastructure left out)
  pid 1596  3h 6m  bash.exe  … -c "source ~/.claude/shell-snapshots/snapshot-bash-…   (the Third Place's film render, §3; not mine)
  pid 11372  3h 6m  bash.exe  … (its child)
```

- The lighthouse repository went from 46 linked worktrees (my D680 read at 08:20Z) to 9.
- checked: `git -C <lighthouse> worktree list | grep -ic G:/` → 0 worktrees still registered on G:.
- The whole output is in `leftovers_after.txt`.

## 7. Corrections, mine

- My first classify waited behind the film's lock: its cwd was outside git, so it shared the non-git tree key. I stopped it by my own task id and re-queued it from my worktree.
- The top-level classifier missed the nested worktrees (above). I added the nested pass and dry-ran it. That dry run first stopped on a top-level entry it should have skipped, which I fixed before the live run.
- Three of my own scratch scripts were broken by shell escaping (a regex, a CR). Each was caught by its guard or a syntax error before it touched a real path.
- My 12:21Z per-folder table first read 0 copied, because it dropped copy rows (logged `live:false`). It was fixed before any figure left my scratch.

- Added 13:40Z: §5's FLOOR fixtures (`C:\`, `C:\scr`) turned main red on portable-paths from 29eb38fe (12:45Z) until I baselined them at
  26def03c (13:22Z). I had run heavy-run.test.js, not the guard. Details are in `p-d681-standing-reds-landing-P_2026-11-29.md` §3-§4.

## 8. What is owed by others

- **A ruling: the five tool installs** (§4.4): which copy goes.
- **Optional rulings:** the 39 prefix-scratch Z: copies (0.59 GB) and the 472 unnamed Z: copies (3.65 GB); either can be deleted on a word. Both lists are in `lists.txt`.
- **mts, a-d680, o-d680, the two js-suite-tmp folders:** still on G:. Once their owners ring they need the same treatment: the scripts are `S/gact.js` (plan, caches, worktrees, nested, copy, remove), with `S/seq.js` to chain the steps.

## 9. Added 13:40Z: the Third Place's film folder moved to C: (the chair's orders of 13:16Z)

- **The landed path is `C:\Consonance\films\more_than_something`.** It is on C:, not Z:, because it is live work: his 01:23 rule is to make on C:
  and archive on Z:.
  - It was copied WHOLE, as the Third Place asked, with nothing pruned: about 44,000 draft frames plus each part's earlier versions.
  - `G:\consonance-scratch\mts` is gone.
  - checked: `ls -A G:\consonance-scratch` → only `a-d680`, `o-d680` and the two `js-suite-tmp-*`.
- **Before:** the Third Place rang that its renders ended at 07:09 local and that it runs nothing until the move is done.
  - checked: Win32_Process command lines naming `consonance-scratch\mts` → 0, at 13:2xZ.
  - The script checks again before the copy and again right before the removal.
- **The source:** checked: `zmove.js inventory` → 88,057 files, 48,305,705,674 B, 626 dirs, 0 links. The librarian's du figure of 46 GB is the
  same size in GiB.
- **The copy:** `S/mtsmove.js copy` under heavy-run at BelowNormal, with robocopy at Idle priority (`/E /XJ /COPY:DAT /DCOPY:DAT`).
  - robocopy exit 1; its log `S/robo/mts-to-C.log` → Dirs 627/627 copied, Files 88,057/88,057, 0 skipped, 0 mismatch, 0 FAILED, 0 extras;
    2 min 10 s, at 372 MB/s.
- **The verify:** `zmove.js verify` → `ok: true`.
  - Every file's relative path and size is equal on both sides, every dir is present, and C: holds nothing extra (dst_counts equal to
    src_counts: 88,057 / 48,305,705,674 B / 626 / 0).
  - The sha256 sample: 45 of 45 equal (40 seeded-random files and the 5 largest, the largest 325,532,232 B). The record is
    `S/verify/mts-to-C.json`, at 13:38:54Z.
- **The removal:** `S/mtsmove.js remove`, dry and then live, under heavy-run. Each run re-checked first:
  - the verify is ok for this path;
  - the source inventory equals the verify's;
  - the sample re-hashes equal on C: (45/45, both runs);
  - no process names mts;
  - the source holds no link.
  - Then `rmdir /s /q`. checked: `gact.log` 13:39:37Z → `removed G:\consonance-scratch\mts in 7 s; the folder is
    C:\Consonance\films\more_than_something`.
- **The drives now:** C: 304.9 GB free, still far above the 50 GB floor; G: 1,214.9 GB free.
- **Not touched:** `C:\Consonance\blender` and `C:\Consonance\film-env`, which were already on C: (no move, no rebuild). The Third Place fixes its
  own G: paths in `film\ENRICH.md`.

## 10. Added 16:31Z: the five Consonance-tools entries, and where I STOPPED at his 10:28 pause

The librarian ruled at 16:06Z (his 10:06 word, "not sure what that is") that the five are room installs nobody recorded, so their G: copies were to
be removed and the Z: copies kept. **Work then paused at his 10:28 word (16:28Z).** The chair's PAUSE was sent at 16:29:16Z and delivered to me at
16:30:35Z. The librarian's hold note is in main at 948b93a4, 16:29:06Z. Both arrived after the step below.

**Re-verify, before any delete** (`S/five.js verify`, heavy-run at BelowNormal, 16:10:58Z-16:16:02Z): every Z: copy was equal to its G: source.

| entry | G: = Z: | check |
|---|---|---|
| ComfyUI | 58,296 files, 21,083,233,905 B, 5,960 dirs, 0 links | every path and size, nothing extra; sample 45/45 |
| ComfyUI_windows_portable_nvidia_v0.38.0.7z | 1 file, 1,994,326,521 B | full sha256 equal (8f137eac345707fd…) |
| higgs-tts3 | 36,914 files, 21,869,821,295 B, 4,579 dirs, 0 links | every path and size, nothing extra; sample 45/45 |
| indextts25 | 75,355 files, 28,961,493,699 B, 8,808 dirs, 0 links | every path and size, nothing extra; sample 45/45 |
| _licences | 10 files, 184,330 B | every path and size, nothing extra; sample 7/7 |
| **all** | **170,576 files, 73,909,059,750 B** | |

**The removal** (`S/five.js remove`, dry at 16:17:46Z-16:21:04Z, live under heavy-run):
- Each entry was re-checked first: its verify ok, its source unchanged, the sample re-hashed equal on Z:, no running process naming it, no link
  inside.
- Each was then removed by `S/rmbg.ps1`, which puts its own process into Windows background mode (low I/O priority) and refuses any tree holding
  a reparse point. I tested it on throwaway folders first: it removed a plain one and refused one holding a junction, leaving the target intact.
- The timeline (`S/gact.log`):
  - 16:25:50Z ComfyUI removed. 16:26:05Z the .7z removed. 16:27:48Z higgs-tts3 removed. **All before his 10:28 word.**
  - 16:29:05Z indextts25 started. 16:29:14Z it **STOPPED part-way**: .NET's recursive delete refused two READ-ONLY git pack files (git marks its
    packs that way).
    - What remained on G: was 2 files, 35,838,689 B, 4 dirs: `index-tts\.git\objects\pack\pack-6f40….idx` and `.pack`.
    - Both were checked in FULL sha256 against their Z: twins: equal.
  - 16:29:57Z, not yet knowing of the pause, I finished it. rmbg.ps1 now clears the read-only flag on a link-free tree first. **indextts25's
    remainder and `_licences` were removed**, and then the empty `G:\Consonance-tools` (plain `rmdir`, which refuses a non-empty folder).
- **Against the pause order:**
  - Finishing indextts25 matches "a removal that has already started must not be left half-done: finish removing only what has verified".
  - **Removing `_licences` does not match it.** That removal had not started when he paused, and the order says do not delete. It is 10 files,
    184,330 B, and its Z: copy is verified.
  - The librarian's "both copies kept" (948b93a4) is not the state; e6a20e27 corrects it.

**The state I stopped in, at 16:31Z:**
- **G:** none of the five; `G:\Consonance-tools` is gone. Of ours, only `G:\consonance-scratch\{a-d680, o-d680, js-suite-tmp-liD25j,
  js-suite-tmp-NoM2lj}` remain, untouched.
- **Z:** all five under `Z:\consonance\archive\g-Consonance-tools\`, as verified above. Nothing on Z: was touched.
- **Running:** nothing of mine. checked: `heavy-run.js --status` → both slots free; no process runs five.js, mtsmove.js, gact.js, rmbg.ps1,
  seq.js or run.js.
- **To undo, on his word only:** robocopy each entry from `Z:\consonance\archive\g-Consonance-tools\<name>` back to `G:\Consonance-tools\<name>`,
  then verify. Not done, because work is paused.

BASE: C:\consonance-scratch\p-d681 edd1a8f3115e77c654008aa6e92e4946240ac068
SOURCES: S/gact.log; S/gact.jsonl; S/classify.json; S/rm_dry.txt; S/rm_live.out; S/final.md; S/figs_copied.md; S/prefix.json; S/cited.json; S/cited2.json; S/hr-merge.txt; leftovers.js; heavy-run.js --status; consonance/tools/janitor.js; ls -A G:\
NEXT: librarian read this hand-back and rule on §8 when it reaches you; P lands role 2 (the standing reds) once this rings
