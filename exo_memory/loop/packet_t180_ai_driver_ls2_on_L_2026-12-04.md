# Packet L292 (on L; five panes): the AI driver on L-S2, from his own replays

TIER: prove it — seen at once: no; cheap to undo: yes (category: install; scratch AI files in an installed track, restored by the gate).
Labels only; key `C:/consonance-scratch/lib-local/track-key-L.md` (L only, never committed). Offline until item 6. AC at will on L (his 01:59), with the gates.

**Why L-S2:** D's order ("23:2x", `loop/handoff_t180_2026-12-02-D.md`:148-151). L-S2's single jump he flies neutral (no yaw, no brake in the air), so it tests roll and pitch without the yaw problem. **Caveat, D's:** he jacks on all 7 L-S2 passes. N2-3 is parked (`packet_t180_ai_driver_n23_on_L_2026-12-04.md`, "Ruled 03:2x").
**Car:** B's `pin\` car (carout-pin: land end, bounded hold, C's pitch hold). Its stabilizer for L-S2 is item 3's.
**His replays of L-S2 on L:** `C:\consonance-scratch\d693-transfer\x-replays\` (10 files; layout per the key: `no_dogbowls` is the one he named 2026-12-03 06:55). His ghost, lap and telemetry are in the key. His tunes stay unopened.

1. **P, the profile:** his fastest clean no_dogbowls lap from the replays, as a ten-column bank file and its nine-column twin. Lip rows, his lip speed, alpha and air time at the jump. Whether he jacks, and when.
2. **A, the track:** the pit line, with its direction cited, and its CSV, gated as on N2-3. The jump's geometry: lip, gap and landing face (the face's top read along the line, not the nearest point — C's correction of 03:2x).
3. **C, the flight:** does his L-S2 jump sit inside the flight model's fit (speed, alpha, air time)? Which stabilizer the sim gives for his band at that jump, and whether the AI clears the landing face. Also the lip pitch rate to expect, given that it stopped N2-3. **Register the lines for item 6 before it runs.**
4. **B, the car:** a pinned copy at C's stabilizer. The jack: what the AI does where he jacks (none, as built), named as the known difference.
5. **E, the harness:** L-S2's inputs; DRY SAME/SAME; the check launch reading the start line.
6. **Run (E with B)**, at full length. **Scored** by A (no stake), then C; B the guards.

Each pane rings the librarian with its file. Items 1-5 are disjoint and start at once; item 3 needs 1 and 2 for its numbers, and starts on what it can.

## Ruled 03:2x (L): E's two open points (`handback/p-l292-harness-E_2026-12-04.md`, git-blob a1947c15, read)
- **The skill for L-S2:** the same rule as N2-3 (C's registration, L291 §3): the model lap at skill 1.00 over his lap time, rounded down to 0.05, with a fallback of 0.55. P gives the model lap with its profile, and C computes the skill in its registration. E carries it in the sweep file.
- **E's map line `map/E.md`:2172 naming a track:** it is already pushed (af36ab795 is on origin/main), so a fix changes no history. E fixes it forward in its own map with the label, in its next commit. No rewrite, by his word (fc93f3b94).
- The check launch waits on B's car, P's twin and A's pit line, as E says.

NEXT: E fixes its map line when this ring lands; E's check launch when B, P and A have rung
