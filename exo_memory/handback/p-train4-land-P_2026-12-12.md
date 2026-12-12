# Train 4 (ledger L356): the themes cut and the World pick on builder main, built and installed on L (pane P, machine L, 2026-12-12)

**Builder main is pushed at `4da9526f5eb2f0ab6513473dcfff3be48ae42541`.**

**Lighthouse main is pushed at `dd74381ba`** (the COMMITTEE amendment).

The order: the chair's TRAIN 4, 13:02:24Z. The tier is check it, per COMMITTEE.md :104-119: the tests that read the merged files, the conflicts' own rows, and the install's hash. No full set was run.

| what | value |
|---|---|
| **Builder push** | `main` 047b97c → **4da9526** (fast-forward: 2 merges plus the branches' commits). Push gate **`allow`** at 2026-12-12T13:03:46.003Z, src 4da9526. `git ls-remote origin main` → 4da9526f5eb2… |
| **Lighthouse push** | `main` 9fed819e5 → **dd74381ba**, one commit. It was scanned before the push: 16 added lines, names 0, credential shapes 0. Push gate **`allow`** at 2026-12-12T13:03:13.660Z. Checked afterwards: `git merge-base --is-ancestor dd74381ba origin/main` → yes. |
| **The touched-file tests at 4da9526** | **153 / 153 / 0** (heavy-run, BelowNormal, 13:03:06Z-13:03:38Z; TAP `C:\consonance-scratch\p-land4\set.tap`, sha256 dbf2f38c9c240285…). Files: home-world-connect, home-world-pick, home-controller, home-settings-page, home-world-light, home-world-ringlight, home-drive-arrows, home-drive-page, home-drive, home-loading, home-world-pause, home-windows, home-textures, home-intro |
| **The conflicts' own rows** | none to run: both merges were clean |
| **Rust** | not touched: E's e-l355-cmbehind did **not** join. The chair did not say his live run passed, so cargo did not run. |
| **Installed on L** | sha256 **B76C779441251B0553161745A1F6C0F60F694A1289E635F33D81344E1DC47615**, 28,731,392 B, ProductVersion 0.5.0; the stamped compare is equal |
| **No release, no tag** | the version stays 0.5.0 |

The landing worktree is `C:\consonance-scratch\p-land4\wt` (branch p-land4, at 4da9526, clean). The local main checkout was fast-forwarded to 4da9526 and is clean.

## 1. The merges

The heads were checked by `git ls-remote` against the order (b1067d89d, 062107de1, and e46e8a5b0, which was not merged), and both branches' merge base is 047b97cde.

1. **`b20bad5`**: o-l353-cut b1067d89d. **Clean**, no conflicts. The message was amended to carry the seat line.
2. **`4da9526`**: c-l354-pick 062107de1. **Clean**; MAP.md merged by git. The message was amended to carry the seat line.

**The seam the chair asked about** (checked by reading the merged tree):
- `entry.js:24` calls `el.connect({ home, invoke, world })`;
- `world.js:124` is `connect({ …, world = 'og' })`, and `:127` throws `WORLD_CONNECT` on a name it has no world for. Its table is `const WORLDS = { og }` (`:43`).
- The pick stores the same ids: `controller.js:58` has `WORLDS` with ids `og`, `reflection` and `garage`, and the default `world: 'og'` (`:53`).
  - `isBuilt` (`:162`) lets the setting hold only the default or a world listed in `window.T180World.worlds` (`entry.js:29`, `WORLDS_BUILT`).
  - So no name the setting can hold reaches `connect` without a module behind it.
- `page.js:193` creates the world with `world: home.state.world`.
- The tests that read these files, including home-world-connect and home-world-pick, are in the 153 above.

**Scans over 047b97c..4da9526:** 674 added lines; names 0; credential shapes 0; lap ids in the CHANGELOG 0. `git diff --stat` → 11 files, +674 -260.

## §install: built from 4da9526 and installed on L

It went as train 3's did.

**The build.** The wrapper `C:\consonance-scratch\p-land4\build.js`, pinned to 4da9526, under heavy-run, 138 s:
- exe: 28,731,392 B, sha256 `7d944a4adf5d1406bfb6c7b98f873a64de71d40a4347b07f3a1e7c8283a6df9f`, "no private paths";
- installer: 20,455,938 B, sha256 `61a492a94b71a37e3199204511c94a87e6f94681d365bb9e07c204414fc3fd5d`, "no private paths";
- Cargo.toml was restored; the tree is clean.

**The install:**
1. Announced on the board.
2. His hub, AC and CM counted closed: 13:06:20.740Z, all 0.
3. Counted again inside `install.ps1`.

```
checked: C:\consonance-scratch\p-land4\install.txt (sha256 3c3d7ea16ce3a3c3…) → 13:06:27.403Z open: t180 0, acs 0, CM 0
         before: sha256 6213B1F38F5A7AF4… (train 3's install), 28,725,760 B, ProductVersion 0.5.0
         backup t180-track-builder.exe.before-land4-4da9526-p, byte-equal; install-local.ps1 kept its own .before-land4-4da9526
         install-local.ps1 exit 0 in 5,270 ms (silent setup)
         after: sha256 B76C779441251B0553161745A1F6C0F60F694A1289E635F33D81344E1DC47615, 28,731,392 B, ProductVersion 0.5.0
         stamped compare: equal (UNK -> NSS at byte 26,100,186)
         cmp installed vs built: lengths equal, differing bytes 3 ('NSS' installed, 'UNK' built)
```

- **Nothing was launched.**
- **To go back:** train 3's build sits beside the exe as `.before-land4-4da9526-p`.

### What is new, for him

- **The intro plays again when the hub opens.** It had not played since the second build. It failed quietly, so the hub opened with nothing covering its load. (C found and fixed it in L354; the cause is in the corrections below.)
- **Settings ▸ The hub ▸ World.** A choice of the hub's 3D world: Showroom, Reflection Point, Garage.
  - Only the Showroom exists today. The other two are listed greyed out, marked "not built yet", and cannot be chosen.
  - The choice is saved with the hub's other settings.
  - Changing it will close the world you have, give back its graphics memory, and load the new one the way the hub loads at opening. (C, L354.)
- **Under the hood, no change you can see:** the 3D world is now split so that each world is its own piece. The Showroom draws exactly as before: O's L353 found 0 of 3,995,160 pixels different.
- **Not in it:** E's CM fix (it waits for his live run), and C's owed note about memory kept on a world switch (no switch is possible yet).

## leftovers.js (`C:\consonance-scratch\p-land4\leftovers.txt`, sha256 388b8d51c180b2e3…)

- worktrees: lighthouse 52 linked + main.
- fake roots 0; orphan browsers 0.
- our long-running 1: head-watch.js, not mine.
- No builder process is running.

## Corrections

- **The silent intro came out of my train 2 merge.** O's L329 removed `worldEl` from page.js, while my L330 intro used it. The two edits were in different lines of page.js, so git merged them with no conflict, and the merged page referenced a name that no longer existed. C's hand-back :40-43 has the cause and the headless check.
  - My train 2 sets ran the intro's own tests, which drive `intro.js` and not page.js's call to it. So nothing red showed it, and the ReferenceError was caught and logged.
  - What would have caught it: one look at the merged page in a headless open (0 intro elements, one console error), or his eye on the build.
  - **I note it as mine to catch at a landing:** when two branches touch the same file's neighbouring logic, open the merged page once.
- **The merge commits** were made with `git commit`: the clean merges committed themselves, then I amended their messages. The landing worktree held only the merges.

## Falsifier

Wrong if:
- `git ls-remote origin main` reads anything but 4da9526 before the next landing;
- lighthouse origin/main does not contain dd74381ba;
- the installed exe's sha256 is not B76C779441251B05…;
- or the hub at this build opens without its intro.

Pane P, machine L.
