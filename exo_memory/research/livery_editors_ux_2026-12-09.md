# Livery maker: how editors place designs without UVs, CarX Street first (research agent 2 of 3, run by the librarian on L, 2026-12-09)

Ask: his 01:46, and his 01:48 "CarX street does liveries prob the best imo" (briefs/t180_home_launcher.md). This is a research agent's report, filed as returned.
- Many official pages refused automated fetches (Forza support 403, the GT7 manual, Steam/SteamDB patch notes). Points marked (sec) come from forums, snippets or patch-note relays.
- CM's PaintShop was read in its source (gro-ove/actools `AcManager/PaintShop/PaintShop.cs`:243-306).

## CarX Street (the lead case)
- **Placement:** the design is projected from the camera onto the 3D body.
- **Its most-reported bug** is a decal low on the car being duplicated on the far side; the workaround is to look down before confirming (sec).
- **Update 1.16.0** (public test, Oct 2026) reportedly adds a projection that stays put while the camera rotates, a depth limit, an angle limit, undo/redo, opacity, hex colours and favourites (sec).
- **Complaints:**
  - colour shows through panel gaps;
  - the saved livery is projected onto a lower-poly car with lower-res stickers;
  - mirrored layers land on both sides;
  - no layer groups;
  - no typed text (each letter is placed by hand);
  - stickers use a different shader from the paint (all sec).
- **Praised for:** more flexibility than Forza, and stickers on windows.

## The others
- **Forza:** layers kept per side; saved vinyl groups. FM7 (March 2018) mirrors about the car's axis, so angled vinyls need re-angling (sec). FH5 has matte/gloss per vinyl (forum). Complaints: "jenky", no coordinate readout.
- **GT7 / GT Sport:** surface-aligned or camera projection (a GT7 manual snippet); GT Sport adds depth and angle limits (Gamepressure); 300 stickers; no mirror tool; the move directions stay fixed as the camera turns (forum).
- **iRacing + Trading Paints:** paint on the flat 2D template; 3D is only for checking. "Flop" and "Mirror Clone"; a non-destructive layer stack with spec-map finish per layer.
- **CM Paint Shop:** the car's author defines colours, patterns, numbers, labels, flags and decals at fixed positions in JSON. The player only picks them, which is easy for players and heavy for the author.
- **CSP Paintshop app:** in-game 3D brushes, stamps and mirroring tools; layers still TODO.
- **Blender:** projection needs UVs first; Seam Bleed covers seams.

## Rules for a "no guessing" T-180 livery maker
1. Project from the camera, then lock it, so orbiting does not move the design (CarX 1.16, sec).
2. Limit depth and angle by default, and show how far a projection reaches. It never hits the far side (the CarX bug; the GT Sport fix).
3. Decals go on body panels only; glass is an explicit separate target.
4. Mirror across the car's centre plane, flipping the decal's own angle too (fixes Forza's re-angling and CarX's leak).
5. Per-car author slots for numbers, names and flags at fixed positions, like CM's JSON; typed text drops into a slot.
6. A non-destructive stack, with groups, undo and one order.
7. Save exactly what is previewed: the same mesh, resolution and shader (CarX bakes lower).
8. A finish per layer (gloss, matte, metallic) on the paint's own shader.
9. Spread paint past seams so colour never shows through gaps.

**The agent's call:** follow CarX's free 3D placement, which is what he rates best, with Forza's per-side guards and CM's author slots added. CarX's complaints come from missing exactly those.

Sources (as the agent gave them): steamcommunity.com/app/1114150 threads 601894230866002562, 592902882169327481, 4852155593254113232; wreckedmagazine.com (CarX review); gtplanet.net FM7 March 2018 update thread; forums.forza.net 550631 and 36955; gran-turismo.com/us/gt7/manual/liveryeditor/03; gamepressure.com GT Sport decals; help.tradingpaints.com (paint-builder basics, graphics, changelog); github.com/gro-ove/actools AcManager/PaintShop; github.com/ac-custom-shaders-patch/app-paintshop; docs.blender.org 2.79 texture paint options.
