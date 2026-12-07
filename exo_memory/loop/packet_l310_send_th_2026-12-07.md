# Packet L310 (on L): send the Thunderhead (TH) landing work to D

TIER: prove it — seen at once: no; cheap to undo: yes (category: release, push)
LAP: L310 — send TH to D (the whole of L's job tonight: loop/handoff_t180_2026-12-07-D-for-L.md)

## Why (the librarian's miss)
My 12-06 close checked only the lighthouse repo. It never checked t180-ai-driver or C:\consonance-scratch, where the TH cars and runs
live, so runs 8-11 and car14-17 stayed on L. Checked at 01:0x: four driver branches were on L only. Pushed by the librarian at 01:0x:
c-car13-airtest fa586d9aa, c-l297-car17 3ce15a02d, p-l296-lb a8e4b98f4, l291-land 4d89b3d56 (was eb1df03 on origin).

## One release: `l310-th-2026-12-07` on solariz3d/t180-ai-driver (private repo). P creates it first; every pane uploads with
`gh release upload l310-th-2026-12-07 <file> --clobber`, one archive per item, each with a sha256 line in its hand-back.
No AC runs, nothing rebuilt; anything missing is written "not found". Credential scan before each upload. No OneDrive.

- **P, first:** create the release (empty, notes: "D's 12-07 handoff items 1-5"). Then item 6 at the end.
- **A: item 1, the cars.** `C:\consonance-scratch\b-l296\car10, car10b, car14, car15, car16` (each with its `.sha`), and
  `C:\consonance-scratch\c-l297\car17`. One tar.xz per car, its .sha list inside. Check car16.sha starts ef0504b4.
- **B: item 3, the records.** Runs 8, 9, 10, 10b, 11 on TH, the car14 fit run, the car15 run, any car16/car17 run: each run folder's
  `rec/` plus a `rec.sha256` list. Find them from the brief (exo_memory/briefs/t180_export_ai_line.md :300-360) and the run folders.
- **C: items 4 and 5.** His "95% perfect" landing recording (12-05 04:09-04:11 L, brief t180_export_ai_line.md :310);
  `C:\consonance-scratch\c-l296\fit\` with plant_v012.js and the fit it reads; TH's line files as the cars use them, compared by sha256
  against release l302-lines-2026-12-06 (L-S2 profile 38b6d6f8…, pit line c4f1b8ab…): same, or uploaded.
- **E: item 2's rest.** In t180-ai-driver and every t180 worktree on L: any branch named b-l296 / c-l296 / c-l297 / e-l29x, or any
  local commit not on origin. Push each under its own name; list branch and head. Also any untracked code the cars were built from.
- **P, last: item 6.** exo_memory/handback/p-l310-send-P_2026-12-07.md: every asset with its sha256 (from A, B, C), every branch and
  head (from E and the four above), every "not found"; the settings line (does L's ~/.claude/settings.json carry the 12-03 values).
  Push lighthouse main. Ring the librarian.

## Done when
D's librarian can download every asset, match every sha256, and fetch every branch, from GitHub alone.
