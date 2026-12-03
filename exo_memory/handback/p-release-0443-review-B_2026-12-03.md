# Release review of 0.4.43 (builder landing-0443 ccd7791): reviewer **C**, not B

The file keeps the name the packet gave it; the reviewer is pane C (seat 0845a868, L), as ruled at "Ruled 2026-12-03 00:4x"
(`loop/packet_t180_release_0443_on_L_2026-12-02.md`, room 53507be). It answers the chair's L285 review order (2026-12-03T06:41:24Z).

## 1. Registration (written and committed before any diff was read)

Read before this: the packet whole, and P's hand-back §00, §3 and §6 (their claims, not the diffs). Not yet read: any diff, any file at
any of the commits below, the notes file.

**The default is NOT CLEAN. CLEAN needs every one of R1 to R7.**

Chain: 2406936 (origin main, v0.4.42) → d560451 (apron) → 9687119 (AI line) → d6664bf (Light) → cd630a5 (ids out) → ccd7791 (version).

- **R1, the trees (each squash is the branch it says).**
  - (a) `d560451^{tree}` = `1293bee^{tree}`.
  - (b) every path 9687119 changes, other than `CHANGELOG.md`, has the same blob at 9687119 as at da00342, and 9687119 changes no path
    da00342 does not; the CHANGELOG's added lines at 9687119 are the apron's and da00342's, none removed.
  - (c) the same for d6664bf against b8bf5a2, outside `CHANGELOG.md`, `MAP.md`, `app/test/export-isolated.test.js` and
    `app/test/export-isolated-page.test.js`; in those four, every line either side added is present, and nothing else changes but
    the two re-derived pins and one comment on them.
  - (d) the pins at the tip are what the combined tree exports: I re-derive the lap and open pins on ccd7791's tree myself.
  - (e) cd630a5 changes comments and the four test titles only: with comments stripped (my own stripper, not O's), every changed
    `.js` file is byte-equal before and after, apart from the four titles, and each of those differs only by a dropped id prefix.
  - (f) ccd7791 changes exactly the version files, README and CHANGELOG, and the version reads 0.4.43 in `tauri.conf.json`,
    `Cargo.toml` and `Cargo.lock`'s own package, with no other lock entry moved.
- **R2, every notes line true** against the code or a run of mine. In particular:
  - the apron line: the low side is laid by the rule the code holds (`levelFall` with `|rc|`), as read at L279;
  - the Light line: an export of a fixture of mine writes `ui/outline.png` at 730 × 384, and the file-size claim (if any) is the
    size I measure ±5%;
  - the Fixed line: on an open fixture of mine the AI line's first and last points lie inside the road, 1.5 m in as the line claims
    (±0.05 m along the road), and a closed fixture's `ai/fast_lane.ai` is byte-equal to 2406936's;
  - the over-30° known issue: true of the code at the tip;
  - README: the version, date, installer name and link agree with each other and with `tauri.conf.json`'s product name; the
    counts re-derived by me within the rounding the line uses; "thirty-eight" = origin's `v*` tags + 1.
- **R3, the AI-line known issue as ruled at 00:3x.** It (a) does not say or imply the crash is proven gone; (b) gives delete
  `ai/fast_lane.ai` and CSP's `[AI_SPLINES] SAFE_NORMALS_RAYCASTING=1`, with the file named where CSP actually reads it (checked
  against a real CSP config on L, read only); (c) says nothing about the game's code (no function, address, ray or loader internals).
- **R4, P's two wording choices (§6.2)** are ruled by me with a reason each. Not a CLEAN condition by itself; a line I rule must
  change makes it NOT CLEAN until changed.
- **R5, no quote, lap id, room path or Seat line** in any added line of 2406936..ccd7791, any of the five commit messages, or the
  notes file: my own grep (`\b[LDK]\d{3}[a-z]?\b`, `exo_memory`, `lighthouse`, `Consonance`, `handback`, `packet_`, `Seat:`, `pane `,
  keeper, "the user", his account name outside the repository URL, an email shape), with a planted control caught for each pattern;
  and 0 five-word runs shared with his words in the brief files I name in the read.
- **R6, the touched tests I run pass** (at most three files, light, through heavy-run): `test/ailine_vertical.test.js`,
  `test/trackfiles.test.js`, and the pin row of `app/test/export-isolated.test.js`. P's whole suite is P's; I do not rule on it.
- **R7, the notes file** (`p-release-0443-P_2026-12-02_evidence/notes_v0.4.43.md`) is byte-equal to ccd7791's `[0.4.43]` section
  without its heading (line endings aside).

**Reported, not deciding:** anything in 0.4.42's older known issues that 0.4.43 makes untrue; developer-voice lines.

**The unwelcome outcomes, named:** "a squash's tree is not its branch"; "the id commit changed code"; "a pin is neither side's and
also not what the tree exports"; "a notes line claims what the code does not do"; "the Light picture is not 730 × 384"; "an open
line's end is not inside the road"; "a closed line moved"; "the known issue reads as if the crash is fixed"; "the CSP setting is in
the wrong file"; "a lap id or a quote of him is in an added line".
