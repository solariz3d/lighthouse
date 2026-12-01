# Checklist: the apron build, `landing-1130-apron` 3e4c4e4 (installed on D, 0.4.40)

For him, while he builds a new track from scratch (his 23:47 ask: "a checklist to test trckbuilder while i do an organic test
buiilding a new track"). Only what needs his eyes, hands or the drive; the rest was checked headless
(`handback/p-d682-landing-P_2026-11-30.md`). Anything that surprises him is a finding.

## New in this build
1. **The apron shows in the preview.** As the road grows, the sloped strip along each edge and the underside below it appear,
   in a slightly darker shade of the road. Within about 800 m of the camera.
   - After an edit, the old edge stays drawn and the new one replaces it a few seconds later. Feel: is the wait noticeable?
2. **Track > Edge apron: Width, Slope, Underside depth.** Defaults 2 m, 25 deg, 1.5 m: a new track looks exactly as before.
   - Slope 25 to 30 deg. Above about 25.4 deg the apron no longer catches a dropping wheel; the help line says so.
   - Underside depth 1.2 to 1.5 m.
   - Each change is one Undo step. Does the preview follow it?
3. **The pit lane check.** Once a pit lane is added:
   - the status line says "pit lane: N problems the export would refuse" if any;
   - the checker panel shows the same count and words (red on a closed lap, a warning on an open one);
   - while it rebuilds, it says the lane is being checked, never an old count.
   - Feel: does the pit lane sit where you expected against the track (your 11-30 03:41 thought on how it meshes in)?

## Carried from the last build, still worth noticing
4. **Width holds after a brush** at the road's end, then Extend.
5. **The ghost** on Extend sits where the piece will go (it may swing after a grab near the end; that is open question 5/16).
6. **The slope grab** (kept at your 08:55 yes): a pull on a banked edge keeps the bank.
7. **Even** puts a pulled edge back in line, and its message says how far it moved.

## The drive
8. Export, drive it in AC:
   - the wheel catch on the apron at the default slope (the feel you praised on 10-31);
   - if you change Slope or depth, drive that too;
   - the pit lane in and out.

Going back: the previous exe is beside the new one (`.before-d682-0ba1da9`). One step restores it.
Release (merge to main) waits on your word after this.
