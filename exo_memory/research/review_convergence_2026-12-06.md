# Making review converge: what the sources say, and the rules this room takes (librarian, L, 2026-12-06 06:1x)

Asked by his 06:13: "well what the fuck, lets use research agents to help us gain more control back", after his 06:10 "bbruh has the
room been unwinding? do you think our fixes are ruining the integrity". Three readers: two on the web (every source opened), one on our
own record. Their reports are in this session's transcript; the sources are below.

## What happened (L306, the LAP gate)
Round 1 (O) found a real miss (F1: tonight's burst, 0 of 16 denied). Rounds 2-4 found mostly edges; each fix grew the code
(merge 44ae5a5ab..b5951fa8c: 1,266 insertions for one rule), and the new code grew new edges.

## Our own record (room-reader)
- Nothing on disk caps review or fix rounds. A gate is "prove it" by category, and that tier permits unlimited apparatus, so four rounds
  broke no written rule.
- Nearest: "Escalate on failure, never by default" (loop/packet_room_tier_gate_2026-12-02.md:24); his 12-02 words at :6-8
  ("it isnt dont do tests, its not take up 2-4 hours doing one damn thing that could be done in 5 mins").

## The sources
- Claude Code best practices (https://code.claude.com/docs/en/best-practices): "A reviewer that's asked to find problems will always find
  *something*. If you fix every finding, you end up with extra abstraction layers and tests for cases that can't happen." Review against
  the spec; report gaps that affect correctness; after two failed corrections, start fresh rather than a third.
- Huang et al., ICLR 2024 (https://arxiv.org/abs/2310.01798): "review your previous answer and find problems", with no external signal,
  lowered accuracy for every model tested; changes turned right answers wrong more often than the reverse.
- Self-Refine (https://arxiv.org/abs/2303.17651): most gains in the first iterations; quality is not monotone, keep the best round.
- MAST (https://arxiv.org/html/2503.13657v3): in 1,642 multi-agent runs, "unaware of when to stop" 12.4%, step repetition 15.7%.
- Anthropic, Building effective agents (https://www.anthropic.com/engineering/building-effective-agents): evaluator loops fit only with
  clear criteria; name a stopping condition such as a maximum number of iterations.
- Google eng-practices: label comments Nit / Optional / FYI, or authors read all as mandatory (review/reviewer/comments.html); approve
  once a change "definitely improves the overall code health", not when "perfect" (standard.html); be "especially vigilant about
  over-engineering" (looking-for.html). Disagreement: "clean up later" degrades codebases, and complexity a change introduces is cleaned
  before submit (pushback.html).
- Chromium (docs/code_reviews.md): expect about 3 review iterations; disagreements go to one owner.
- Linux kernel (process/submitting-patches): Reviewed-by means no "remaining serious technical issues".
- Sadowski et al., Google static analysis, CACM 2018: a check that blocks needs no effective false positives; noisy subchecks are
  removed, not patched; tools that waste time lose developers' trust.
- OPA Rego style guide: "Optimize for readability and obviousness"; split a rule with more than a few expressions.
- Bacchelli and Bird, ICSE 2013: defects were 14% of 570 review comments; review is a poor main quality gate. Tests are.
- Gaps, said plainly: no source measures code growth across agent review rounds; no source tests "would you block on this?" as a prompt.

## The rules (this seat's, from now; the room-wide form is his to approve)
1. **Every finding carries a label from its reader: BLOCKING, NIT or FYI.** Only BLOCKING reopens work. (Google)
2. **BLOCKING needs evidence and a bar.** A run case that fails, against the packet's rows; for a gate, one of: lets what it exists to stop
   through, refuses what it must never refuse (a real STOP), or is silently off. Opinion alone does not reopen. (Huang; kernel; L306's own
   convergence rule)
3. ~~**The librarian triages every finding before any builder sees it:** fix, defer to OWED, or reject, in writing. (Anthropic; Chromium's
   one owner)~~
   Reversed 2026-12-06 by COMMITTEE.md:274-276 (the librarian sees only off-script cases and landings).
4. **Two read rounds per lap at most.** Round 1 reads the build; round 2 reads only what round 1 fixed. Then land with open items in
   OWED, or bring it to him. (Claude Code's two-corrections rule; Chromium's ~3; Self-Refine)
5. **Readers read against the packet, not "find problems".** The order asks: which of the packet's rows fail, and what would you block on?
   (Claude Code)
6. **Growth is a stop signal.** If a fix round's diff is larger than the last while its findings are smaller, stop and land. (inference
   from Self-Refine; untested, and registered below)
7. **Prefer removing or splitting a rule to adding a special case.** (OPA; Sadowski; Google over-engineering)
8. **A blocking gate's false-deny budget is zero, measured on real traffic** (L306: 39 real orders, 0 false denies). (Sadowski)

## Registered
- If, over the next five laps, a lap runs a third read round, or a NIT reopens work, these rules are prose again and become a packet line
  the tier gate reads (READS: and a labelled findings table), not a note.
