# Packet L279 (on L; two panes): his 0.4.42 test, the low-side apron on a banked turn

**His words, 05:29** (verbatim in `briefs/t180_sculpt_even.md`): "found something important about the apron. Look at newest
save, then these screen shots to see what I mean ... if you scan the geometry itself you will see what I mean. Almost like
for banked turns, the side the turn is going with the bank doesnt write the apron how it should mirroring the other side of
the top of the banked turn".
- His screenshots, in `C:\Users\zackn\OneDrive\Pictures\Screenshots\`:
  - "APRON starts at 0 on a cupped straight.png";
  - "continued from straight the apron on the left side of a banked right turn works good.png";
  - "but the right side apron becomes almost level with the track itself meaning if a tire clips off there is no apron to save it.png".
- **His save, copied (read the copy, never his file):** the librarian's scratch `apron_test_banking_0529.t180track`, sha256
  starts with the hash printed in the hand-back that ordered this. The original is
  `%APPDATA%\com.solariz3d.t180-track-builder\tracks\eq-APRON TEST BANKING.t180track` (27,746 B, 05:25). Copy that file to your
  own scratch, check its size, and do not touch the original.
  - Its fields: `edgeApronSlopeDeg: 0`, `undersideDepthM: 3`.
  - The readout shows a right turn with bank to gravity about −56°.

**The rule 0.4.42 shipped (Q1):** the slope is measured from level, so 0° is a level shelf on both sides of a bank. The
high side's fall is capped where the underside cannot follow. B's review §4 adds that the apron is turned toward level by
at most 30°.

## A, measure (0.4.42, builder main 2406936)

- Through the builder's own geometry code (the export or underskin path the app uses; find it, don't re-implement it), take
  the apron cross-section of his track at sampled stations: the straight, the entry to the bank, mid-bank and the exit.
- Report it for BOTH sides at each station:
  - the apron's angle to level and to the road surface;
  - its width;
  - the drop from the road edge to the apron's outer edge.
- Say plainly what the low side does against the high side: does it fall away from the road, lie in the road's plane, or
  rise? Does it differ from a mirror of the high side, and by how much?
- Name the line of code that makes the difference.
- Show one picture. Render a cross-section at mid-bank as a PNG, the two sides labelled; a plot of the profile is enough.
- No fix. Hand-back: `handback/p-l279-measure-A_2026-12-02.md`.

## C, control and read

- The same stations on 0.4.41 (tag v0.4.41), where the slope was measured from the road. That shows what Q1 changed on this
  very track.
- Then read A's numbers, varying A's check, not repeating it.
- Hand-back: `handback/p-l279-control-C_2026-12-02.md`.

Heavy-run for any build or run (`--status` first). No build while his app is open. Check `tasklist` for
t180-track-builder.exe; read-only geometry code in node is fine. Nothing pushed.
