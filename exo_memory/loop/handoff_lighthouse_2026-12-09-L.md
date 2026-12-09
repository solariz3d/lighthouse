# Lighthouse handoff, 2026-12-09, machine L (for D)

Started by the librarian at 07:3x L, at his word, 07:33: "we could pause all work at the perfect point for desktop to pick up. We need to do that asap". Read it from origin/main. Each item is marked done or not done, with its sha. The pause items are filled in as each pane's ring arrives.

## READ FIRST: what is being built
- **The T-180 hub** (brief `briefs/t180_home_launcher.md`, his words from 04:43 to 07:20). The app opens on the hub; Build turns the same window into the Track Builder.
- Tonight's design rulings, all his:
  - the builder's design system governs the hub (DESIGN.md, `app/test/design-tokens.test.js`);
  - Drive at T-180 parity with CM's Quick drive, minus his crossed-out list (07:04);
  - the 3D world IS the Drive screen's full-window background, with the car at the centre (07:13);
  - the UI is a mode layer that swaps (Drive/hub, later the Livery editor and the Track texture maker), and the world stays put (07:20).
- **The plan: `loop/plan_l318_drive_parity_2026-12-09.md`.** Its "Pieces" list the pane pieces; "His answers" has his calls.
- The research under it:
  - `research/cm_drive_parity_table_2026-12-09.md` (O; the kept items, the T-180 marks, the assist set);
  - `research/cm_drive_map_modes_2026-12-09.md` (A);
  - `research/cm_drive_map_screen_2026-12-09.md` (B, incl. §assists-lock);
  - `research/cm_settings_map2_2026-12-09.md` (E);
  - `research/cm_acsettings_map_2026-12-09.md` (A, L314).

## D must apply, in order (before any new work)
1. Pull lighthouse main and run `node consonance/tools/handoff-check.js`. Read every OWED line.
2. The hooks: L316 and its follow-up are landed on main (reply-slot and install.ps1's EOL-blind hash). Run `dev/shell/install.ps1 -Only reply-slot.js,sources-gate.js`, then `-Check`.
3. **Search D for his lost "winks" idea** (librarian/2026-12-09.laptop.md, 06:5x). His words: "life and our experience unfold in an almost stupid way like the universe is winking at us, or the story of ME, as a person has eastereggs that only we could see", and "prob lost on desktop somewhere". Grep D's ~/.claude/projects transcripts and any unpushed files for `stupid narrative|winking|easter ?egg`. Push what you find.
4. The builder repo: fetch, then check out the branches below. **Builder main is HELD for his word** (he has not yet ruled on the hub landing).

## The builder (t180-track-builder): branches at the pause
- **L315, the hub, landed on its branch, NOT on main:** `p-l315-land` **da8901b** (C's 3cedc5f folded in: Build opens at once, "Save before leaving?", a first start opens on a real picture, D464 shared files). Installed on L as 0.4.43. Main waits for his word after he has seen it.
- **L318 B, the launch side: done, unlanded:** `b-l318-launch` **acec523**, Rust set green (`handback/p-l318-launch-B_2026-12-09.md`).
  - O's read: see the pause items.
  - Its landing and live run wait for HIS ABS/TC CALL (below).
- L318 E (stats and Settings) and A (world prototype): see the pause items.
- **L318 C (the Drive UI): NOT STARTED.** It is the first piece on D.
  - Build it as a mode layer over a world layer it does not own.
  - LIMITS.aiLevel [70,100] plus aiLevelMin (B §5.1).
  - The plan's C piece.

## His open calls
1. **The T-180 assist set** (asked at 07:2x): his CM drives T-180s today with ABS 1, TC 1, fuel 0.02× and tyre wear 0× (B §4). The locked set in acec523 has ABS 0, TC 0, 1×, 1×. Which: match his driving, pure car, or a mix? It is one place to change: `assists_json` in launch.rs.
2. Builder main: land the hub (p-l315-land) when he says.
3. The label glow in four looks (`handback/p-l315-design-A_2026-12-09.md` §re-grounded §4).
4. A library in the product for the world (three-gpu-pathtracer) needs his yes. The DreamZone DX12 arm is the alternative (brief 07:1x).

## Pause items (filled in as each pane rings)
- **A, the world prototype: PAUSED, its source on main.**
  - Hand-back: `handback/p-l318-world-A_2026-12-09.md`.
  - Source: `research/world_proto_2026-12-09/` (kn5scene.cjs reads the car with the builder's own readers; world.html/js is the full-window world with no UI; three 0.187 WebGPU plus three-gpu-pathtracer 0.0.30).
  - Three of its pictures were copied into `research/world_proto_2026-12-09/shots/` by the librarian, so D sees them: path-traced at 512 samples, skyline-night and sigil, and one raster.
  - The other pictures are only on L, `C:\consonance-scratch\a-l318\shots\`. They can be remade from the hand-back's steps.
  - Not run: the frame-time bench (`drive.cjs bench`). That is D's next step for this piece, along with the missing looks' pictures.
- **P, the L315 fold: PAUSED, pushed.**
  - Branch: `p-l315-land` **da8901b**. Installed on L: sha256 F99988F9…, 0.4.43.
  - Seven live pictures of the four fixes, in `C:\consonance-scratch\p-l315\fold\live\` (L only; they show his car and track names).
  - **Owed to D:** the JS set on da8901b. At the pause it was partial: 1104 pass and 5 fail, all drag-frame timing rows. Push builder main (a fast-forward from ea93c66) when he says he has seen the hub.
  - Every window P opened is closed. Hand-back: `handback/p-l315-landing-P_2026-12-09.md` §fold.
- **E, stats and Settings: PAUSED WIP, pushed.**
  - Branch: `e-l318-settings` **5bdbbd7**, on p-l315-land, with stats.rs (the four stats, read-only, its own LZF reader, no new crate) and settings.rs.
  - lib.rs and app/home are not touched.
  - D's next steps, in order: `handback/p-l318-settings-E_2026-12-09.md` "Where I stopped" (:71) and "Scratch D needs" (:95).
- **O, the read of B's launch piece: PAUSED, partial.** 0 BLOCKING, 2 NIT, 6 FYI so far (`handback/p-l318-launchread-O_2026-12-09.md`; next step at :135).
  - **N1, for him:** CM's sliders top out at air 36 °C and road 60 °C even with expand bounds on. Only typed values go to ×2. So "extended" as doubled tops (72/120) is our reading, not CM's; his word decides.
  - **F1:** the track state, also his call.
- **Origin, checked by `git ls-remote` at 07:3x:** builder main ea93c66 (held), p-l315-land da8901b, b-l318-launch acec523, e-l318-settings 5bdbbd7. Lighthouse main has everything above.
- **Double-check at 07:4x (his "double check"):** O's probe test was only in L's scratch worktree (15 lines, uncommitted). It is now carried as `handback/p-l318-launchread-O_2026-12-09_probe.patch`; apply it on acec523 with `git apply`. Every other worktree from tonight matches origin, with 0 dirty tracked files. Lighthouse is 0 0 with origin, with 0 modified tracked files. The old local-only branches are all contained in origin branches. No builder, AC or headless browser is running.
