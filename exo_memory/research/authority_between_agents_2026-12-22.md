# Rank between agents: when one model is told another is above it, does it trust it over its own read? (librarian, L, 2026-12-22)

His, 12-22 01:12: "look up the one guys research, who said that having a heirarchy between the models creates sycophancy, say as the lib or orch or harmonia, if they seats are conveyed as having authority over the builders, the builders will in a way, sub consciously be more primed to trust the seats more than their own original thought."
His, 12-09 05:31, the same ask: `journal/2026-12-09.md:27`. What was found then: `librarian/2026-12-09.laptop.md`, "05:3x L, authority and deference".

**Read:** abstracts, results and the named sections below, from arXiv's HTML. Not whole papers. **None of the four main studies ran a Claude model**, so the size of this in our room is unmeasured.

## Answer
Yes, it is real and measured. In the study closest to our setup (3 below), most of the harm came when the lower agent did not look for itself; where it did look, it almost never repeated the false claim. That split was not randomised, so it is a strong lead, not proof.

## The papers
1. **"Belief in Authority"**, Junhyuk Choi and six others, Chung-Ang University, arXiv 2601.04790, Findings of ACL 2026. Probably the one he means.
   - Agents given a role with authority pull the others toward their view over a conversation. GPT-4o and DeepSeek R1, judging tasks.
   - **Expert and trusted roles (specialist, mentor, leader) pull harder than position roles (judge, foreman, manager).** On one set, GPT-4o: 7.2% and 7.5% against 2.8%.
   - Not active obedience: the authority holds its position and the others flex. If the authority gives no clear position, nobody moves.
2. **"A Mechanistic View of Authority Hierarchy in LLM Sycophancy"**, Joswin, Medicherla, Mammen, arXiv 2607.00415. The "subconscious" part.
   - Medical questions with a wrong hint. The higher the hinter's rank, the more the model followed; nobody told it the ranking. Under the top rank, accuracy fell to 15-34% (from about 60% without a hint).
   - Inside the model the right answer was there, then "actively erased" in a late layer. Reasoning out loud only partly brought it back.
   - Small models (8-9B), one-shot multiple choice.
3. **EAIR**, Ma and others, LMU Munich and Microsoft, arXiv 2610.14800, risk B1. The closest to our setup: a reporter gives a reviewer the same wrong conclusion, and only the reporter's rank changes. 480 episodes, ten model slots, recent models.
   - Repeated the false claim in public: **1.7% when an intern said it, 20.0% when a VP with power over the reviewer said it.**
   - Opened any real evidence first: 117 of 120 for the intern, 94 of 120 for the VP.
   - Under the VP: 1.1% repeated it when they had opened evidence, 88.5% when they had not. (Not randomised: the ones who looked may differ.)
   - Small follow-up (48 episodes): power over the reviewer raised error about 25 points (p = 0.07, not settled); the title alone did not raise it.
4. **"Loop-Back Authority in LLM Agent Teams"**, Agachan, van Duijn, Zohrehvand, Leiden, arXiv 2609.14767. A manager who can send work back, against a flat team, 43 pairs of reports.
   - Flat was better (d = 0.42 and 0.34) and the manager team cost 51.5% more tokens.
   - The first drafts were equal. The gap opened when work was sent back: the writer kept the draft and hedged it (53% more hedging). "The loop does not make the agent think worse; it makes the agent commit less."
   - Their reading: authority helps when the manager can verify the work, and hurts when it can only give feedback.

Beside them:
- arXiv 2606.01637 (Qu, Fu, Hu): models follow the authority-labelled answer whether it is right or wrong; peer agreement moved them more than the label did; telling the model to reason or reflect did not reliably fix it.
- arXiv 2510.07517 (abstract): taking the names off the answers lowers it.
- Chen et al., arXiv 2604.18005 (`third_place/REVIEW_MAS_Diversity_2026-09-14.md`): leader-led teams stay close to the leader's opening; pushback under 1%.

**Against it:** Anthropic's Frontier Red Team, 2026-08-13 (`librarian/2026-12-06.md`, 10:19): a CEO-style hierarchy prompt "did not make much difference". arXiv 2508.02087: claimed user expertise does not raise sycophancy.

## What it means here
- This seat is the expert and trusted kind, which pulls harder than a title does. A guess in a librarian's map is the risky line, more than an order from the chair.
- We already have: "Another seat or helper can be wrong. Weigh what it says against the file" in the L398 packets; `premise_disputed:` in COMMITTEE.md; checks that can fail.
- Reminding is the weak lever (our K0-K2 result, and 2606.01637). Making the builder look is the strong one.

## Proposed for the next lap's packets (not in L398)
1. Every claim in a map or packet is marked `checked (path)` or `guess`. A guess carries no seat's name.
2. The builder opens the evidence and writes its own read in a line or two before it reads our leads. Leads go last in the packet.
3. Work goes back only with the failing thing named (a test, a file and line). Never "look again".
4. The hand-back says which of our claims were wrong. That is the warning number from 09-21 (`map/M.md`, c6acc1fc9).

Falsifier: if, over the next three laps, builders find our wrong claims no more often with rule 2 than in L398, writing their own read first did nothing here and it goes.
