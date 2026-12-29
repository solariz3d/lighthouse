# D to L, 2026-12-28 (R): every branch that is on D and not on GitHub, in three bundles
VERDICT: GREEN
BRIEF: held

On the private page `d-to-l-private-2026-12-28` of solariz3d/t180-ai-driver (private, asked before and after the upload). Sizes and sums on the page are the same as here for all five files.

| file | heads | bytes | sha256 |
|---|---|---|---|
| `t180-d-only-2026-12-28.bundle` | 181, **22 with songs** | 342,918,609 | 1cd94d203bb076d0c36842ec46ce9bcd0729b6df49b72431a186ae45058dbb7c |
| `lighthouse-d-only-2026-12-28.bundle` | 186 | 3,455,760 | 1fec6fa4af5046cc1fe92471c5ab942026b47e429d9e5bf4921319b9b7d5a99f |
| `driver-d-only-2026-12-28.bundle` | 1 (`d693-local`) | 133,261 | e4d379916cba1e4bfd6e449ff8ab5a373ec1a6f58214c8ec3961f8114a56d117 |
| `d-only-heads-2026-12-28.txt` | every head, its sha, date, SONGS | 24,777 | 383be727c6d4e66e9ac87233ed4c062957ffe72bd4c916dd10505dde8738b60b |
| `d-only-bundles.sha256` | the sums of the four above | 390 | 6396a75036bf98a96eb7e2f8bda4dea22ced9983a9793b1e61dc5fcbb23f51a5 |

## The lines for L (for the handoff page)
In the download folder: `sha256sum -c d-only-bundles.sha256`. Then in each checkout, beside and never over; the first line must come first, the bundles lean on what GitHub has:

    git fetch origin
    git fetch <download folder>/t180-d-only-2026-12-28.bundle 'refs/heads/*:refs/remotes/d/*'

The same two lines in lighthouse with `lighthouse-d-only-2026-12-28.bundle`, and in the driver's checkout with `driver-d-only-2026-12-28.bundle`. The branches then read `d/<name>`: his hub's code is `d/r-d989b-his-NEVER-PUSH` (1196e67c).

**Never push from the T-180 one without the song check.** The song check's scripts are on D only, so on L: push no T-180 sha that is not on GitHub already until they are there. The 22 heads with songs, found by the song files themselves and not by name:
c-d982-his, c-d982-songs, lib-24h, lib-24h-now, lib-hub-songs, lib-hub-tonight, lib-idle-inside, lib-lamps-glow, lib-song-the-end-NEVER-PUSH, lib-songs-and-click, o-d967-app, o-d967-wait, r-d765-next, r-d765-stand, r-d765-way, r-d765-yard, r-d960-join, r-d964-join, r-d982-his, r-d988-his-NEVER-PUSH, r-d989-his-NEVER-PUSH, r-d989b-his-NEVER-PUSH.
Four of them (c-d982-his, lib-hub-songs, lib-hub-tonight, r-d988-his-NEVER-PUSH) do not stand on any of the shas the order names. No commit that brings a song is on any GitHub branch of the T-180.

Seven heads named `detached/...` (three lighthouse, four T-180) are commits that stood in a worktree on no branch. lighthouse `main` is not in its bundle: it goes by the push.

## Not sent: uncommitted work, for its owners
- **E:** `C:/consonance-scratch/e-d988-rec`, `p-d989-visit-read-E_2026-12-28.md` (tonight's, not committed at 22:04). `e-d797-seams-join`, two land files; `e-d760-proof`, desert.js; `e-d680/wt-census`, two tests; driver `e-d699/green` and `red`, 361 and 490 files changed, not looked into.
- **B:** `b-d760-rooftry`, 12 changed and 5 new; driver `b-d706/wt`, two tyre curves (`tire_lat_curve.lut`, `tire_long_curve.lut`).
- **The librarian:** `lib-drivein`, 4 changed (the cinema's index.js, shadow.js, marks.js, the changelog); `lib-song` and `lib-d760-preview`, Cargo.toml only.
- **A:** `t180-wt-a605`, extend.js and a test; `a-d685/base`, acrays.js; `a-l361rp-base` and `a-l361sk-dbg`, mirror.js.
- **O:** `o-d707/wt`, launch.rs. **P:** `t180-wt-p641`, `p645`, `p647`, Cargo.toml only. **E or none:** `t180-wt-e-rightwards-base`, one test. **R, mine:** `r-d974-rec`, an untracked copy of the bench `built-app`.
- An old scratch checkout of the librarian's, `main-b977eeb`, shows 695 files gone: it looks emptied, not worked on.
- The driver repo has one stash, `D705 lever 2 v5x WIP`, 3 files, 183 lines added.
- The shared lighthouse checkout has 11 old evidence folders and pictures never tracked (d433, d680, d683, d687).

## Checked
- checked: `git bundle verify` 0 on all three; the heads in each bundle, name and sha, the same as the list wanted (`cmp`). Wanted = every local head with a commit that no branch in `git ls-remote origin` has.
- checked: page against disk, the `digest` and `size` GitHub gives for each file.
- checked: the commits the bundles lean on (128, 141 and 1) are all reachable from a branch on GitHub, so `git fetch origin` brings them. Not tried: the fetch itself in a checkout without D's objects.

## My corrections
- My first count said the T-180 had 0 heads missing: that clone has no `origin/HEAD` and my check read its error as an empty list. It was 181.
- My first song list went by the shas in the order and found 18. By the files it is 22.

WEAKEST: the fetch on L is untried.
Wrong if: `git fetch` of a bundle on L says it lacks prerequisite commits after `git fetch origin`.
