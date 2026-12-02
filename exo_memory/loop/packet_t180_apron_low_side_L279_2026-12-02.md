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

## Ruled 05:5x, his answer "i think option 1 right?": the build (A builds, C reads)

**The rule, exactly:** for each side, compute both of these and lay the apron at whichever falls FURTHER below the road's
edge:
- (a) 0.4.42's: the set slope measured from level, with its existing cap;
- (b) v0.4.41's: the set slope measured in the road's frame, from the section lateral.

So the high side of a bank keeps 0.4.42's level, and the low side gets back v0.4.41's catch. On an unbanked road (a) and (b)
are equal, so nothing changes. Saved tracks need no migration: the field means the same.

**A builds,** on a branch in a worktree from builder main 2406936:
- **Red first, on his track (A's copy):**
  - at s 600 and s 1000 the low side falls at least v0.4.41's value below the edge surface (C's table);
  - the high side equals 0.4.42's to 0.001°.
  - Plus B's Q1 banked fixture, both signs of bank, and an unbanked road (byte-equal to 0.4.42).
- Re-render A's mid-bank picture on the fix, beside the 0.4.42 one.
- The menu text and the Changed line say it plainly: "level where that drops away from the road; on the low side of a bank,
  at least the road's own fall". There is no quote of him and no lap id.
- Run the apron and underskin test files alone, under heavy-run. Name the counts.
- Above 30° of bank the high side still rises above level (A's finding). That is the hull's cap and is NOT this fix. It goes
  under Known issues.

**C reads** A's branch, varying the check: C's own stations, the mirrored track, and an unbanked track byte-equal.

The release is decided after C's CLEAN. The librarian tells him first.

## Amended 05:5x, his drawing (supersedes the low-side half of "Ruled 05:5x")

His picture (`C:\Users\zackn\OneDrive\Pictures\midbank_section.png`, his words in the brief at 05:52) shows the low side's
apron falling as steeply away from the road as the high side's does. "At least v0.4.41's fall" (15.5° below the edge) is
too shallow for that.

**The rule now: mirror the break.**
- **High side:** unchanged from 0.4.42. It is laid from level, with the existing cap. Call its angle below the road's edge
  surface `B`.
- **Low side:** laid at the same `B` below the road's edge surface, in the mirrored direction. Where 0.4.42's level would
  already fall further, keep the further one.
- **An unbanked road:** both sides are equal, as today, and byte-equal to 0.4.42.

**Red first on his track:**
- s 600 and s 1000: the low side's angle below the edge surface equals the high side's to within 0.01°;
- the high side equals 0.4.42's;
- both signs of bank;
- an unbanked road byte-equal.

**Also report:**
- the low side's outer drop in metres against the 3 m underside, and whether the hull still follows (name any station where
  it can't);
- re-render the mid-bank picture.

C's read varies the check as before.

## Amended 05:5x (second), his 05:54 word: the catch decides, and the look follows

His words are in the brief at 05:54: the apron's job is to catch a wheel that drops off the edge. The builder already
measures this. `apron.js` `wheelCaught` holds only for a slope of about 13.72° to 25.49° below the road, with a width of at
least 0.86 m (`handback/p-d680-apron-tunable-A_2026-11-29.md:191`). A 43° mirrored break is far outside that window.

**Before landing anything, A runs `wheelCaught` (the builder's own; nothing re-implemented):**
- on each side;
- at each of the 8 stations;
- under three rules: v0.4.41, 0.4.42, and mirror-the-break.

Name what the function measures and in which frame.

**The rule A builds, ruled now:**
- Each side mirrors the other's break from the road edge, as drawn.
- The break is clamped so that `wheelCaught` holds on both sides at every station.
- If his set slope (0°, level) cannot hold the catch on a side, the catch wins there, and the export tells him in one plain
  line. This applies to the high side too, if the run shows it.

**Red first:** `wheelCaught` is true on the low side at s 600 and s 1000 (false on 0.4.42 there), and on both sides
wherever it was true on 0.4.42. Report the table in the hand-back. The re-rendered picture marks each side caught or not.

## Amended 05:5x (third): the clamp is withdrawn, at his catch (05:56)

His word: "we only tested those values as ones that worked, doesnt mean others dont". Checked at `src/export/apron.js:97-103`
(2406936). `wheelCaught` asks whether the apron lies within 0.1 m of where ONE recorded rear wheel fell (0.86 m past the edge,
0.31 m under the surface). That is "catches the way the default does", not a measured edge past which a wheel goes through.
Treating it as a limit was my error.

**The build is "Amended 05:5x" (the first): mirror the break as he drew it, with no clamp.**
- Report `wheelCaught` per side per station as information only. It is not a gate.
- Also report, per side per station, where the recorded wheel point (0.86 m out, 0.31 m under the edge) sits against the
  apron: above it (the wheel falls further onto it) or below it.
- The real test is his drive in the game. The release decision comes after it.

## Added 05:58, his reminder: the generator itself, not his track

- The change goes in the shared generator (`underskin.js` `plankAt`), so every banked track the export and the preview make
  gets the mirror. His track is one fixture among several, not the target.
- The preview reaches the same code through `app/preview/edgejob.js` → `src/export/edgelay.js` `edgeScene`. Show it: on at
  least two other fixtures (B's banked fixture, and a left-hand banked turn), the preview's apron and the export's apron lie
  the same, mirrored on both sides.
- No change to any saved track and no per-track setting. The rule is the generator's.

## Ruled 06:5x: C's read is CLEAN (`handback/p-l279-control-C_2026-12-02.md`, "Read of A's build", git-blob 2c43d4a1; read)

- C1 to C8 hold, from C's own stations and fixtures. Low side = high side's break within 0.01° (42.6599 / 42.6600 at s 1000).
  The high side is 0.4.42's to 0.001. Mirrored 260/260. Unbanked and unset-slope exports byte-equal on 20/20. Preview =
  plankAt within 0.0002°. 0 words of his.
- C1(d) failed as C worded it; C names its own wording as the error (§5). Accepted.
- **For his drive, named and not blocking:**
  - from 60° to 90° of roll the low side hangs straight down, a 2 m vertical skirt, and the hull holds under it (0.375 m
    clear);
  - where the two rims differ, the break differs by that difference.
- **Next: the test install** (`loop/packet_t180_apron_test_install_L279_2026-12-02.md`), B, now.

## Added 06:53, his word: see it in 3D, as he did (O renders; read by the librarian)

His words are in the brief at 06:53. Cross-section plots are not what he looked at. He looked at the builder's own 3D view.
- **O** takes his track (a COPY: `eq-APRON TEST BANKING.t180track`, 27,746 B, sha256 b3864661…) and renders the builder's
  OWN preview, headless (the page-test route the suite already uses for preview pages). Never his app, never his window.
  - Render on 2406936 (0.4.42) and on 1293bee (the fix), from the same three views as his screenshots:
    1. the start straight looking along the road into the bank (his "APRON starts at 0 on a cupped straight");
    2. the high (left) side of the right-hand bank, from outside;
    3. the low (right) side from below and outside, where he circled it.
  - Add one more on 1293bee at a stretch banked between 60° and 90°, where the low side hangs as a vertical skirt.
- Pair the pictures 0.4.42 | fix, and label the version on each. Put them in
  `handback/p-l279-render-O_2026-12-02_evidence/` with a short hand-back.
- Use heavy-run. B's test build has the slot first, so O renders after it or queues behind it. Nothing pushed.
