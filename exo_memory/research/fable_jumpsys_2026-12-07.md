# Fable reader 2: the shortest path to his jump system (2026-12-07, D)

Asked by the librarian at his word (05:51: "perhaps lets spin up some fable agents to help you make sense of it more").
The reader was a read-only Fable subagent with no AC. "Checked" in its report means it read the cited file; it ran no instrument.
Its report is kept verbatim in the librarian's transcript. This file holds the plan as ruled.

## Its plan (the room tests each step before building on it)
1. Run car20r on TH, 3 or more passes, first. If a gated pass (touchdown within 1.0 m and 13° roll) slides past 15° before row
   5800, all jump work waits.
2. Offline, no AC: C scores its pooled plant on his own recorder flights, about 74 no-jack flights over other lips (A, replays §2).
   Score clearance at the top as well as pitch rms: the plant gets pitch to 1.4-1.8° but sits 1.4-1.9 m high on D's TH passes
   (pitch-C §5). Wrong if the median pitch rms is over 2.6° or the clearance error is over 0.4 m.
3. Instead of the 96-cell sweep: about 24 designed TH passes (about 40 min) on the sweep car rebased to car20r.
   - Holds 0.45 / 0.75 / 1.13 s × release 0.03 / 0.05 / 0.07 / 0.09 s × override on/off.
   - This settles the kick-vs-hold dispute (jackfit-C §9, zone-B §5).
   - First, 3 passes at ×0.95 and ×1.04 to see whether the lip speed moves at all (TH's run-up is ceiling-capped).
4. One law: the solver everywhere, his recordings as the target and the held-out test, not as control values.
   - Key on lip speed, path angle, lip pitch and pitch rate, road-end distance, gap and drop to the landing's top, and landing slope.
   - The jack choice is the middle of the override's trim window, not the least kick: aim slightly long, then the turbine trims.
5. First try on L-S4's five lips once the AI laps it, with the 100% zone on. His recorder 0.2.0 is installed first, at his word.

## Its cuts
- The 96-cell factorial. About a third of the cells are predicted face strikes, and the leads 0.11 and 0.17 s lie outside every
  landing choice.
- The per-jump his/solver switch, and car20 vs car20s. A new track has no "his" line.
- Further motion-to-controls work on the 108 replays.
