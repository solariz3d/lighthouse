# Train 3 (ledger L352): O's way-back cover on builder main, built and installed on L (pane P, machine L, 2026-12-12)

**Builder main is pushed at `047b97cdedc0ac8aaa86540afec05330f132535d`.** Branch the theme packets from it.

The order: the chair's TRAIN 3, 11:11:28Z, TIER: prove it.

| what | value |
|---|---|
| **Pushed** | builder `main` 63535fb → **047b97c** (fast-forward: the merge plus O's one commit). Push gate **`allow`** at 2026-12-12T11:42:11.317Z, src 047b97c. `git ls-remote origin main` → 047b97cdedc0… |
| **Touched set at 047b97c** | home-loading, home-drive-page, home-windows, home-drive-arrows, home-world-pause, home-intro, home-controller: **98 / 98 / 0** |
| **Full JS set + TAP at 047b97c** | **4,345 tests, 4,313 pass, 1 fail, 28 skipped, 3 todo**, 1,405.9 s (heavy-run, BelowNormal, 11:12:43Z-11:36:10Z) |
| **The one fail** | `app/test/drag-frame.test.js` **row 8** (a 1,000 m piece with a left edge, p95 within 6.9 ms): **the known timing red**, red in trains 1 and 2. Alone under heavy-run at 047b97c: **9/9** (11:42:06Z). The train touches no builder file. |
| **Rust** | not touched: `git diff --name-only 63535fb 047b97c -- '*.rs' src-tauri/` → 0 |
| **Installed on L** | sha256 **6213B1F38F5A7AF4596214A4376FB1DCFFA52742041A21FB8FF840799759F8F1**, 28,725,760 B, ProductVersion 0.5.0; the stamped compare is equal |
| **No release, no tag** | the version stays 0.5.0 |

The landing worktree is `C:\consonance-scratch\p-land3\wt` (branch p-land3, at 047b97c, clean). The local main checkout was fast-forwarded to 047b97c and is clean.

## 1. The merge

**`047b97c`**: o-l346-wayback a66ea29b0. The head was checked by `git ls-remote`, and the merge base is 43f0d89 (O's loading tip).

- **The one conflict, MAP.md.**
  - The block held two lines. O changed only its own `app/home/loading/` line, to add the L346 way-back clause; main's copy of that line was unchanged since 43f0d89 (`line3.cjs`: ours span empty). So O's line is taken.
  - O's copy of the intro line equals 43f0d89's (sha256 b732abb34a58 both), so main's L330 intro line (6f928f180c83) is kept.
- **Merged by git:**
  - CHANGELOG.md, where O extended its own race-mode entry in place;
  - page.js.
- **Every side's lines kept** (`keepcheck.sh`): O's 1 / 1 / 2 / 21 / 40 added lines in CHANGELOG, MAP, page.js, loading.js and home-loading.test.js, missing 0. Main's 11 / 4 / 4 in CHANGELOG, MAP and page.js since 43f0d89, missing 0.
- Conflict markers: 0. `node --check` of page.js and loading.js: ok.
- **Scans over 63535fb..047b97c:** 68 added lines; names 0; credential shapes 0; lap ids in the CHANGELOG 0.
- The merge commit is not by path: git refuses a partial commit during a merge, and the worktree held only the merge.

## §install: built from 047b97c and installed on L

It went as train 2's did (`handback/p-train2-land-P_2026-12-12.md` §install).

**The build.** `release.cjs` through the train 3 wrapper (`C:\consonance-scratch\p-land3\build.js`, pinned to 047b97c), under heavy-run, 104 s:
- exe: 28,725,760 B, sha256 `04c7d449b54b9577352eb6cc775f981a7ad96dc1e1d2ad8e7501279e804295ae`, "no private paths";
- installer: 20,450,468 B, sha256 `3bf6a0d9c1381efa0f7d5417c213e701a3c69fece76c68c689744a4751aa295c`, "no private paths";
- Cargo.toml was restored; the tree is clean.

**The install:**
1. Announced on the board.
2. His hub, AC and CM counted closed in a separate step: 11:48:58.443Z, all 0.
3. Counted again inside `install.ps1`.

```
checked: C:\consonance-scratch\p-land3\install.txt (sha256 289dacc6d739fb02…) → 11:49:04.665Z open: t180 0, acs 0, CM 0
         before: sha256 29239706A167F163… (train 2's install), 28,725,248 B, ProductVersion 0.5.0
         backup t180-track-builder.exe.before-land3-047b97c-p, byte-equal; install-local.ps1 kept its own .before-land3-047b97c
         install-local.ps1 exit 0 in 3,102 ms (silent setup)
         after: sha256 6213B1F38F5A7AF4596214A4376FB1DCFFA52742041A21FB8FF840799759F8F1, 28,725,760 B, ProductVersion 0.5.0
         stamped compare: equal (UNK -> NSS at byte 26,094,794)
         cmp installed vs built: lengths equal, differing bytes 3, first at 26,094,794 ('NSS' installed, 'UNK' built)
```

- **Nothing was launched.**
- **To go back:** train 2's build sits beside the exe as `.before-land3-047b97c-p`.

### What is new, for him

**After a race, no empty stage.** When the race ends, the hub loads its 3D world again. The loading screen now stays over the hub until that world has drawn its first frame. Before, you saw an empty stage for about a second after every race.

O's CHANGELOG entry gives the timing:
- the world is back about 1.4 s after the hub notices the race has ended;
- the noticing itself can take up to 3 s;
- the car's turntable starts again from its first angle.

(O, L346; read clean by E's L348.)

Everything from train 2 is still in it.

## leftovers.js (`C:\consonance-scratch\p-land3\leftovers.txt`, sha256 e3fa59aeb8268c5a…)

- worktrees: lighthouse 52 linked + main.
- fake roots 0; orphan browsers 0.
- our long-running 1: head-watch.js, not mine.
- No builder process is running.

## Corrections

None. The alone run went through heavy-run, so no hold was crossed.

## Falsifier

Wrong if:
- `git ls-remote origin main` reads anything but 047b97c before the next landing;
- the installed exe's sha256 is not 6213B1F38F5A7AF4…;
- drag-frame fails when run alone on a quiet L;
- or a line O's branch added is missing from builder main.

Pane P, machine L.
