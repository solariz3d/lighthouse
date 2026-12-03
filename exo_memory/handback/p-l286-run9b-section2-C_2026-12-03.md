# L286 run 9b's flights read against the design's §2 (pane C, L): with the jet idle and nothing loaded, car 1's nose rises at 300 to 350°/s² in every flight. That is the stabilizer at 6, and it settles which way the number turns the nose. Two things in §2 change: the jet's "idle" lever is worth nothing on this car, and at 800 km/h the stabilizer out-turns the press. R0's lines stand

Seat: pane C (seat 0845a868, L). It answers the chair's order of 2026-12-03T13:01:25Z, "Ruled 07:0x: after run 9" (packet
`loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md`, librarian 3df7296).
- TIER: check it (a read).
- **What was read:** E's record of run 9b, `e-l286/runs/run9b-jump-rec/` (car 1's every-frame A and regular S rows, read only),
  and E's hand-back `p-l286-harness-E_2026-12-03.md:1691-1875`.
- **No car code is in this file.**
- **I wrote nothing into the packet,** in this turn or the last. I only read it.

## 0. The answer first

**What run 9b shows, flight by flight** (checked: my extraction `r9b/flights.js` over E's record; `flights.out`, `summary.out` in this
file's evidence):

| flight | low after the lip | then the rise to the end of mode 4 | the rise's middle (0.05 to 0.19 s) | channel 8 in mode 4 |
|---|---|---|---|---|
| 1 (0.80) | −1.70° at +0.072 s | to +2.78° (+4.48°) | 16.8°/s; 299°/s² | 0.024 to 0.095 |
| 2 (0.90) | −2.15° at +0.080 s | to +2.00° (+4.15°) | 13.8°/s; 348°/s² | 0.004 to 0.051 |
| 3 (1.00) | −1.70° at +0.072 s | to +2.99° (+4.69°) | 18.0°/s; 314°/s² | 0 |
| 4 (1.00) | −1.68° at +0.063 s | to +3.12° (+4.80°) | 18.2°/s; 301°/s² | 0 |

- **Each flight has two parts.**
  1. **A dip at the lip:** the nose falls 1.7 to 2.2° in the first 0.06 to 0.08 s.
     - inferred: the hover springs. The front pair's rays leave the ledge first, while the rear pair still pushes (`script_opponent`
       head `:33-36`).
  2. **Then a steady rise** through the rest of the flight, with all four wheel loads at 0, and channel 9 at 0 throughout.
- **E's "0.4 to 5.2°"** is the take-off sample against the landing sample. Measured from the dip, the rise is 4.2 to 4.8° in about
  0.17 s.
- **The moment it takes:** 300 to 350°/s² × the box inertia (1,068 kg·m², design note §2) is about 5,600 to 6,500 N·m nose-up.
  - inferred: with the jet at 0, the stabilizer and the body wing are what is left.
  - The body wing sits 0.05 m behind the centre (`aero.ini:4-24`). At this fall it gives under 2,400 N·m (`trim/ladder_rate.out`).
  - So the stabilizer gives most of it.

**What it changes in §2:**
1. **The stabilizer's direction is now read, not assumed.**
   - At 6 the nose is pushed up, toward a trim above the path. So a higher number trims the nose up, and a lower one trims it down.
     inferred: with his word, the lower number's "more downforce" is the body wing loaded by the lower nose.
   - The opposite sign would turn the nose down at 300°/s². Nothing else in the car could then give the rise (the jet is idle, the
     wheels unloaded).
   - §0's trim rule ("set so the unpressed car would end a flight nose-high, and the press brings it down") keeps its form. Its
     direction is now this one.
   - **R1a still runs. It now confirms the direction rather than finding it.**
2. **The stabilizer's size is about 0.6 of §2's** (or the inertia is about 1.6 times the box rule's).
   - §2 gives "1,405 N·m per click" at 808.3 km/h. With the box inertia that would turn the nose at about 470°/s² here, against the
     300 to 350 measured (`trim/ladder_rate.out`).
   - inferred: about 840 N·m per click at 808 km/h, and about 270 N·m per click at 452 km/h.
3. **§2's only nose-up move, "the gas to the floor of the jet", is worth nothing on this car.**
   - In every flight car 1's jet already idles in the air: channel 8 at 0 to 0.095, channel 9 at 0 (E: 0.004 to 0.067; my extraction
     agrees within the samples it counts). inferred: under 1,000 N of thrust, which is where channel 9's scale starts.
   - So there is no jet moment left to take away.
   - The controller has one active lever, the press, and it turns the nose **down**. All nose-up comes from the trim.
   - **Expected for R0b** (inferred): a full-gas burst gives the turbine at most 0.4 × 0.5 in the air (`script.lua:225`, `:242`).
     That is a small force, so R0b's "more than 2° within 0.3 s" probably does not hold. If it does not, §2 stands one-sided, as
     R0b's line says.
4. **At 800 km/h the stabilizer out-turns the press.**
   - The afterburner's moment is about 2,772 N·m (§2, straight flight), against the 5,600 to 6,500 N·m measured from the stabilizer
     at 6.
   - On the ladder a press could not even stop the nose rising. **There, only the trim can bring the landing into his band.** Run 9b
     landed nose-up on a level road (E: +0.82° to +3.56°), every crossing outside his band (3° to 11° nose-down of the road).
   - inferred: the stabilizer's moment falls with the square of the speed. At 452 km/h (track 6) it is about a third of this, so
     the press has its §2 authority back there.
5. **The press starts from an idle turbine** (channel 8 near 0 at the lip).
   - §2 assumed the afterburner when the pedal passes 0.95. How long the turbine takes to come up from idle in the air is not known.
   - R0's trace shows it: channels 8 and 12 by the step, from the press's start.
   - The controller's gains are sized from that measured spool-up, not from the static figure.
6. **The schedule starts after the lip's dip.**
   - The dip is the hover springs at the edge, not the air.
   - The target attitude is taken from about 0.1 s after the lip, so the controller does not answer the dip. A dip is nose-down, so
     the press would not act on it anyway.

**R0's registered lines do not change.** They test the route (channel 210), the press's direction, and the clutch reaching the
turbine. Run 9b says nothing against them.
- One change in how R0 runs, from my companion hand-back (`p-l286-jack-track6-C_2026-12-03.md` §0.5): on track 6, run R0 at −9, not
  6. inferred: at 6, a 1.5 s flight floats nose-high and overflies the landing.

## 1. Corrections

- None to the design note's lines. Its §2 size per click is about 0.6 of what it says (above); the note's "1,405 N·m per click" is
  corrected here and in the companion hand-back's model, not edited in place.

BASE: none in a repository (a read; the room changed only by this hand-back and its evidence)
