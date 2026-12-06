# The path forward: three primed research agents (librarian, L, 2026-12-06 07:0x)

At his 07:00: "from here, lets spawn in some research agents to help us find the path forward, will be worth it". Primer: the
session scratchpad's primer_path.md (the room, tonight's findings, his three hypotheses, the librarian's reading to be tested). The agents
read only; the judgment stays with the room (his 06:37).

## 1. Communication topology (agent 1; every source's abstract or body opened unless marked)
- Chen et al. arXiv 2604.18005: hierarchy anchors (cosine 0.627 vs 0.441, Table 6), but the abstract also says "dense communication
  topologies accelerate premature convergence". What protects variety is independence (a blind round first) and mixing models
  (+0.648 Vendi, 19/20 topics, Table 14), not flatness. **This corrects the librarian's 06:5x reading** ("flat peers keep variety").
- Review and error-catching, same-model talk: Choi, Zhu & Li NeurIPS 2025 (2508.17536), majority voting explains most debate gains;
  Wynn, Satija & Hadfield (2509.05396), "models frequently shift from correct to incorrect answers in response to peer reasoning";
  AgentVerse (2308.10848), correct agents talked out of answers; Vallecillos-Ruiz et al. (2510.21513), consensus "popularity trap".
  So for review, free talk between copies of one model lowers catching. **Against his hypothesis (2) for review.**
- Kim et al. (2512.08296, room's earlier read): independent agents amplify errors 17.2x, a central check point 4.4x.
- Recommendation: keep the hub and isolated readers for builds and reviews; give open questions their own lap shape (question only,
  blind writing in QUIET, one OPEN round, collate keeping minority items, a different model on one seat if possible). Falsifier: the
  registered arms in third_place/REVIEW_MAS_Diversity_2026-09-14.md:66-69 plus a seeded-defect review arm.

## 2. Grounding and the meta-work spiral (agent 2; scratch C:\consonance-scratch\agent-path-grounding\)
- CRITIC (2305.11738): without tools, self-critique adds marginally or harms; 2-3 rounds give most of the benefit.
- Kamoi et al. survey (2406.01297): self-correction works with reliable external feedback, not with prompted feedback.
- Reflexion (2303.11366): self-written tests passed wrong code 16.3% of the time on MBPP: the invented-fixture failure.
- Google SWE book ch. 13-14: fakes need contract tests against the real implementation; handcrafted data carries the author's bias.
- Anthropic, effective harnesses: agents mark features complete without real testing; told to test "as a human user would", they did.
- ImpossibleBench (2510.20270): letting agents abort cut test-gaming from 54% to 9%; read-only tests cut test modification.
- Goodhart, causal form (1803.04585): a seat writing both the gate and its proof.
- Sharpened: the outside must be EXECUTED (not read), NOT AUTHORED by the builder, and the tester may REFUSE. The variable is grounding,
  not whether the target is the room. Nothing solid found on when to stop improving process.
- Recommendation: no live row, no room lap; the live row is written and run by a non-builder; a line of process work ends when real
  traffic shows zero failures of its class over one night, then product work by default.

## 3. Claude Code native multi-session (agent 3): pending.
