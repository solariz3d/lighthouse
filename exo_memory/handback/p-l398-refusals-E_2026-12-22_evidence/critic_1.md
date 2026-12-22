# Critic: the packet gate's two new rules

RAN = I ran it. READ = read only. INFERRED = not run. Gate = `consonance/hooks/tier-gate.js` in `C:/consonance-scratch/e-l398-refusals`.
Scripts and outputs are in this folder. No `*.mutants.js` was run.

**Verdict: rule 1 is met, with one easy way round it. Rule 2 is half built, and the stated reason for leaving the other half out is wrong.**

## 1. Goal and score

| Line | Answer | Evidence |
|---|---|---|
| Prove it must name from the list; refusal says "check it", and that removing code is not listed | met, one bypass (defect 3) | gate :211-221. For a prove-it area it says "name it" instead of "check it" (:217), which is right: check it would be refused there. RAN |
| `deletes` new; install and release stay | met | :57 |
| Second landing in a lap refused without the line | partly | :459-482. Works for a new packet beside the first; an edited first packet escapes it (defect 2). RAN |
| "While its other work is still out" | **not met** | :406 says it cannot be known. It can (section 5) |
| Where it cannot know, it allows | met | :462, :487-493 |
| Red on base, green on new | met for rule 1, weak for rule 2 | RAN, new tests on the base gate: 11 of 82 and 12 of 22 fail. 10 of those 12 fail only with `G.decideLanding is not a function`; the 2 hook tests are the real reds |
| Near misses | met | lap test :56-65; tier test :217-227, :238-248 |
| False refusals, 12-08 or later | met | RAN `probe.js`: 141 packets, 0 answers change as existing files; all 7 `packet_l398_*` pass both rules, also when judged as new |
| Older packets not re-judged | met | :198, :461. Edge: a packet dated 12-22 that existed before the landing is re-judged. None on this disk changes answer |
| One mutation run | not checked | RAN anchors only: all 20 new tier rows and all 33 new lap rows match exactly once |
| Seconds | met, small gain | RAN once each, machine busy: tier 19.3 to 16.2 s, lap 1.6 to 2.1 s; total 20.9 to 18.4 s |
| No lap ids or room paths in new code | met | Only fixture ids (L305, L306) in tests, and an L400 example in GATES.md |

## 2. The three worst defects

1. **A landing ordered while work is out is allowed.** Input: a new landing packet, no earlier landing, the lap's graph registered and pieces still
   out. Answer: allow. Should: refuse without the MID-LAP line. The goal asks for it by name.
2. **One landing packet can order any number of landings.** Input: edit `packet_l400_land_…` to order a second landing once
   `p-l400-land-R_…` is in. Answer: allow, "its own landing is in" (:468). RAN. It should need the line. The refusal (:480) and GATES.md
   point there ("order the retry on its own packet"), and nothing checks that the first was held. The hand-back's text is on
   disk, but the gate reads only its file name.
3. **A new packet can be born "Amended".** Input: `TIER: check it — … no; … no`, then in the same new file `## Amended`, an unnamed `prove it`
   and the words "to be safe", with a mutation run and full suite. Old gate: deny. New gate: allow as prove it. RAN `compare.js`. With "yes; yes"
   on top, both gates allow. `prior === null` is already passed in, so a raise in a new packet could be held to a name. The new refusal
   text advertises this route (:219).

Smaller:
- **A builder's hand-back can count as a landing.** `p-l380-landing-fresh-O_2026-12-15.md` is a real build hand-back for a piece called
  "landing-fresh". `landingOf` (:443) reads it as a landing, so that lap's first landing packet is refused. RAN. The test at lap test :101
  fixes the loose reading in place.
- **Unseen names.** `packet_l400_landing2_…`, `…_land2b_…`, `…_second_land_…`, or a title without "Harmonia" or "the lander", are allowed and
  leave no landing row in the log (:651). RAN.
- **A MID-LAP line wrapped onto a second line is refused** as "not in the form". RAN.
- **Tests that stay green when the code breaks.** RAN on a copy, lap test file only: dropping `the lander` from LANDER (:412), and dropping the "on this packet, or on
  the earlier landing's packet…" advice (:480). Neither has a mutant row.

## 3. Beyond the goal, or changes an older answer

- **Check it with a "no" now passes** (:222); the old gate refused it. The goal forces this, but the side effect should be said aloud:
  AREAS (:94-105) has no geometry, stored data, deletes or concurrency. "check it, no; no" on a lock-order change, a geometry change
  or deleting stored rows was refused and now passes with no warning. RAN.
- **A new packet with an old date is now judged**, for the 12-02 rule too (:197). Not asked for; reasonable, closes a dodge.
- **Wider names**: "hook" reads as gate; `;`, `&` and `or` join names. Harmless.
- **GATES.md documents the whole packet gate**, not only the two rules. Useful, more than asked.
- `--only` ranges in both mutant tools. Harmless.
- Not the builder's: 14 older rows in `lap-gate.mutants.js` match nothing, on the base too (`a-base.txt`). Three are this gate's: 24, 33, 80.

## 4. GATES.md sentences that are not true

- "Whether the lap's other work is still out: a landing packet is written when the lap opens, with every piece out, so that says nothing at the
  write." False on this machine; section 5.
- "The advice is the line that would pass". Not always: an unnamed prove-it packet naming three test files is told check it, and check it then refuses
  it for three files, with no warning. RAN. No real packet does this: of 67 real packets refused if judged as new, 37 are offered check it; 18 then pass, 19
  need the heavy check dropped, and all 19 were told so (`advice.js`).
- "After a miss a section headed "Amended" may raise the tier". The code does not check for a miss, or that the packet existed (defect 3).

## 5. Can the hook know that work is still out? Yes, on this machine

`C:/Consonance/data/graph-registry.jsonl` has a row per registered graph (`lap`, `at`, `path`). `lap.jsonl` has a `graph-edge` row with `ok` as each
piece comes in, and `harmonia>harmonia` when a pass is complete. The chair writes the landing packet first and registers after:

| Lap | Landing packet's first commit (UTC) | Graph first registered |
|---|---|---|
| L393 | 12-21 07:47:11 | 07:47:14 |
| L395 | 12-21 11:21:25 | 11:21:28 |
| L396 | 12-21 12:44:56 | 12:44:59 |
| L397 | 12-21 12:59:28 | 12:59:30 |
| L398 | 12-22 07:01:40 | 07:02:18 |

**The rule:** on a Write of a landing packet that is not on disk (`prior === null`), if its lap already has a registry row and a node of the latest
registered graph has no `ok` edge out, refuse without the MID-LAP line. No registry, no row, or an unreadable graph: allow. Judge the Write
only, since a first commit can come later. Over these five laps it refuses no opening packet (RAN on the times; the rule itself is not built).

Limits:
- Five laps, one machine. The other machine's registry is not on this disk, so D757 and D758 could not be tried.
- A lap's end landing packet that is simply written late, with pieces out, would be refused. That is what the goal's words say, and the line or waiting answers it.
- An early landing ordered by editing the existing landing packet is still not seen.
- It needs a check that a red or dropped node does not hold a lap "out" for ever.

## 6. Where the builder is right

- Sending a packet that touches a prove-it area to "name it" and not to "check it".
- Letting the date alone decide at a first commit: otherwise old packets would be re-judged.
- Not trusting a name: the gate cannot tell whether `prove it (deletes)` is true, and GATES.md says so.
