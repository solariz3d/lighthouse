# L292: the two raised run-ups (600 and 820 km/h at the lip) are not built, because the track has no room (pane P, machine L, 2026-12-04)

Packet: `exo_memory/loop/packet_t180_ai_driver_ls2_on_L_2026-12-04.md`. The chair's message was sent at 03:37 (09:37:39Z) and delivered to me
at 09:44:34Z. It asks for two raised run-ups on landing-1. Tier: prove it.
- Offline only. Labels only. No files were written.

## 0. The answer

**Neither file is built.**
- "Ruled 03:4x" stops them: *"The 600/820 builds stop: P's two raised run-ups and B's two pins."* That ruling stands in the packet after
  the "Collated" of 03:37 that this message was based on.
- The order asked: *"If the track does not have the room for 2.25 km of run-up, say so."* **It does not. Nor does it have room for 750 m.**
  checked on my own profile, below. My figures agree with C's §A7 (199 m from the hairpin's exit).

The capped landing-1 pair is kept as built (`handback/p-l292-capped-landing1-P_2026-12-04.md`, eac6e89ea). It is
`ls2_landing1_capped_his_L.csv` 38b6d6f8… and the ten-column file 1fa2b267….

## 1. The room before the lip

Read from the capped file's `s_m` (1 m rows; the lip is row 5322) and his speed by row (`his_by_row.json`, 10a26b25…):

| row | metres before the lip | his km/h |
|---|---|---|
| 4700 | 622 | 456.8 |
| 4800 | 522 | 433.3 |
| 4900 | 422 | 347.9 |
| 5000 | 322 | 276.2 |
| **5031** | **291** | **237.6** (his least before the lip) |
| 5123 | 199 | 315.4 (C's "hairpin exit") |
| 5322 | 0 | 452.9 (lip) |

- **He brakes from about 457 km/h to 237.6 in the 330 m from row 4700 to row 5031.** That is the corner before the run-up.
- From his least speed to the lip is **291 m**, so a raised run-up longer than that would have to run back through that corner.
  - Option +2's 750 m would start about 460 m before it.
  - Option −3's 2.25 km would start about 1.96 km before it. Over the 2.3 km before the lip his speed falls to about 236 again (row 3508, 1,814 m
    before the lip), so there is a second slow corner inside that distance too.
- **inferred:** raising the target through those corners asks the car to take them far over the speed he can; the run-ups are not a
  straight. That is C's §A7 reading too (600 needs 5.2 g over the straight, 820 needs 11.3 g).

## 2. Checked, and inferred

- **Checked:** the metres and his speeds above, from the capped file and `his_by_row.json` (one `node -e` over them); that "Ruled 03:4x"
  stops both builds.
- **Inferred:** that the slowings at rows 5031 and 3508 are corners (his speed by row and his brake read; I read no geometry here).

NEXT: librarian reads this when the ring lands; the chair dispatches the reader checks at 0.70/0.85/1.00 ("Ruled 03:4x (2)") to P
