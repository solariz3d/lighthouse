# History for the one-landing-per-lap rule (for E, L398)

Read from `C:/Consonance/lighthouse` at 5d58073cb. Paths below are under `exo_memory/` unless absolute. Scripts and outputs are beside this file.

**Limit on all "on disk" claims.** They come from git: the tree of the ordering commit's parent (`atcommit.js` -> `atcommit.txt`). D757, D758 and D756 were ordered on machine D, and this checkout has no reflog for them. Uncommitted files in D's checkout, and the minute a packet was written (as opposed to committed), cannot be recovered. "In" means the hand-back was in that tree; "out" means it was not.

## Facts that matter most

1. **Every lap-opening landing packet checked was written while all its work was out.** It is committed with the lap's packets and graph. 6 of 6: `d757_land`, `d758_land`, `l393_land`, `l395_land`, `l397_land`, `l398_land`, each with 0 hand-backs in (`atcommit.txt`). Read literally at write time, "while its other work is still out" refuses all of them.
2. **All four later landings of D757/D758 were ordered by a NEW file.** None was an edit (`git log --follow -- <file>` gives one commit each). In all four, the earlier landing's hand-back (`handback/p-<lap>-land*-R_*.md`) was already in the tree.
3. **The graph file holds only the current pass.** D757 has 5 versions, D758 has 2. Work outstanding from an earlier pass is not in it.
4. **The hook's own `lapLine` returns null for `LAP: D757. LEDGER ID: ...`** (a full stop after the id). That hits 11 of D757's 22 packets, including `d757_land` and `d757_land3` (`outside.txt`, run with `consonance/tools/lap-open.js` lapLine). `LAP: D757 same lap.` parses. How those 11 passed the existing lap gate on D: not found.
5. **L397's early landing, D757 pass 1 and D758 pass 1 wrote no packet when they landed part of the lap.** A packet hook had nothing to judge.

## Q1. The three laps

### Later landings ordered by a packet

| Order | Commit, time (-0600) | Graph before -> after | Landing hand-backs in | Earlier work still out |
|---|---|---|---|---|
| `packet_d757_land2` (new) | 44ab22b3a 14:30:29 | usb, order, forget, briefs, read-usb, read-order -> exclude, reword, gates (same commit) | land | read-usb (B), read-order (E) |
| `packet_d757_land3` (new) | ff86cacec 14:58:59 | **unchanged in this commit** (still exclude, reword, gates); usb2, read-usb, guide came 11 s later in e2c80bcae | land, land2 | read-usb (B) |
| `packet_d757_land4` (new) | 45e4d1d9a 16:32:23 | usb2, read-usb, guide -> rust, dev, stamp, prose, read4 (same commit); `wake` added cf2cef196 16:36:44 | land, land2, land3 | none |
| `packet_d758_land2` (new) | fc82d38b0 21:32:58 | cut, rows, words, read -> fix, read2 (same commit) | land | none |

Each new pass's own packets were also out, always.

Two traps in reading "in" as "done":
- At land2, A's `usb` hand-back was in and said GREEN, but its code was held (`handback/p-d757-land-R_2026-12-21.md:8`).
- Two packets can share one hand-back path: read-usb and read-usb3; read-order and reword. When the shared file arrives, both look done.

### Partial landings with no packet

| Landing | What ordered it | Landed | Still out or held |
|---|---|---|---|
| L397 part 1, merges 07:29:38-39 (9dd9faef0, 0f643e8e5) | The chair's ring, 13:28:59Z (`handback/p-l397-land1-R_2026-12-21.md:4`), at his 07:50 cutoff. `packet_l397_land` has one commit, 823f153e6 06:59:28, and was never edited. Graph has one version, 4 nodes | O switch, C client | B paneverb: hand-back on its branch only (029d9400b). E read: not in until dac111ace 07:38:16 |
| D757 pass 1, merges from 13:42:17 | `packet_d757_land:3`: "rung once, when every node not red (or below a red) is in" | C, O, P | A's code red; B no hand-back at all; E's record held (`p-d757-land-R:9`) |
| D758 pass 1, merges from 20:49:18 | Same wording, `packet_d758_land:20` | O, P, records | A's code, on B's RED (`p-d758-land-R`, "NOT landed") |

L397 part 2 was landed as **lap D756**, by two builder packets with a "For Harmonia" section and no landing packet: `packet_l397_fix` (171d67dc0 10:34:06) and `packet_l397_fix_r2` (7d7ac2d76 10:50:11). File name says l397; `LAP:` says D756. `p-l397-land-R` and `p-l397-land1-R` were already in. Both commits are off HEAD's first-parent line, so the room tree at those minutes is inferred.

## Q2. Landing packets dated 2026-12-08 or later

141 packets surveyed (`survey.js`). I called a packet a landing packet if its file name has `_land`; all but one also say so in the title and are addressed to Harmonia.

| `packet_...` | LAP | LEDGER | Own hand-back named | Graph nodes now |
|---|---|---|---|---|
| l380_land_Q_2026-12-15 | L380 | none | p-l380-land-R_2026-12-15 (:34) | no graph |
| d745_prust_land_2026-12-20 | D745 | D745 | P's, p-d745-rust-P_2026-12-19 | 1 |
| l393_land_2026-12-21 | L393 | L393 | none named | 1 |
| l395_land_2026-12-21 | L395 | L395 | p-l395-land-R | 6 |
| l396_land_2026-12-21 | **L395** | **L396** | p-l396-land-R | L395: 6; L396: 2 |
| l397_land_2026-12-21 | L397 | L397 | p-l397-land-R | 4 |
| d757_land, land2, land3, land4 | D757 | D757 | p-d757-land-R, land2-R, land3-R, land4-R | 6 |
| d758_land, land2 | D758 | D758 | p-d758-land-R, land2-R | 2 |
| l398_land_2026-12-22 | L398 | L398 | p-l398-land-R_2026-12-22 | 6 |

Name and title disagree:

| Packet | How |
|---|---|
| `d745_prust_land` | Named a landing, but it is P's node packet (it is the graph's one node) with a Harmonia section |
| `d749_pass2`, `d749_pass3` | Title says "one land"; name does not. They are lap packets that also order a landing |
| `l396_meterfix`, `l396_readerfix` | Title starts "land the L395 ..."; they are builder packets |
| `l380_build_O`, `l392_pair` | "landing" / "landed" in the title only; builder packets |

**Most D laps have no landing packet.** One lap packet carries a Harmonia landing section. By heading grep, at least 24 (a floor, other headings were not searched): d734 (2), d735-d744 (10), d745 (2), d749 (3), d750, d751, l378, l382, l386, l397_fix, l397_fix_r2. A file-name test misses all of them.

## Q3. Work packets outside the lap's current graph

Source: `outside.txt`, which checks every committed version of each graph.

| Lap | Outside now | Where they are |
|---|---|---|
| D757 | 12 (all of passes 1-3) | earlier versions |
| D758 | cut, read, rows, words | earlier version |
| L393 | 12 (all but relabel) | earlier versions |
| D745 | encoder_probe, late_before_relaunch | earlier versions |
| D749 | cut, pass2 | earlier versions |
| D756 | l397_fix | earlier version |
| D734 | recall | earlier version |
| D727 | d727b_kept_screen | D728's graph (hook reads its lap as `D727b`) |
| D727 | d727_hidden | **never in a graph, on purpose**: "Joined to D727 by dispatch, NOT by re-registration" (its line 3) |
| L392 | l392_t180_bugs | never |
| L395 | l396_meterfix, l396_readerfix | L396's graph |

(`graphs.txt` is a rougher count: it includes landing packets and reads `D727b` as D727. Use `outside.txt`.)

All other laps with a graph: every same-lap work packet is a node. D718 and D719 have no `packet_*` files (nodes point into `loop/graph_D718/`, `graph_D719/`); L388-L391 point at `orders_*` files; L385's and L386's node packets carry `LAP: L384`.

## Q4. What the rule would have refused wrongly

"Right to exist" is my judgement (inferred); the events are checked.

| Case | Why it was right |
|---|---|
| All 6 lap-opening landing packets in fact 1 | They are the one landing, ordered in advance |
| `l398_land` edited 36 s after creation (c1020b471 -> 639117366) | Same landing; new BASE and one added line |
| `l393_land` edited 3 times before any landing (154a9d0ea, eb404b4fe, 187174288) | The graph was extended and the packet kept in step |
| `l396_land` | Fix pass after meter and reader were red at the L395 landing (`p-l395-land-R:11`) |
| `d758_land2` | A's code held on B's RED; fix, re-read, land |
| `d745_prust_land` | p-rust red only on scope; the chair's own miss (its "Why this re-delivery") |
| `d749_pass3` | Baton's code held on E's BLOCKING finding (`p-d749-land-R`, line 4) |
| `l397_fix`, `l397_fix_r2` (D756) | Finishing a landing stopped at his cutoff. By `LAP:` id it is a new lap, so the rule would not see it |

The cases the rule seems meant for: `d757_land2` and `d757_land4` (new scope mapped into an open lap). `d757_land3` is mixed: A's held USB code plus a new guide piece.

**Not visible to any packet hook:** D752 landed four times (`p-d752-land-R`, `land2-R`, `land3-R`, `land4-R`) on one packet and one graph version (605f98627). Land2-4 were ordered by chair messages (their `Order:` lines). D755's reland was the same.

`MID-LAP LANDING:` appears today only in two L398 packets, `packet_l398_refusals:23` and `packet_l398_rules:27`, as the rule's text. No past packet carries it.

## Not found or not checked
- Write order of packet and graph within one commit; real write times.
- Whether L380's builder hand-backs were in when `l380_land_Q` was written.
- Laps before D718 for repeat landings (L363 has several `land*-P` hand-backs; not opened).
