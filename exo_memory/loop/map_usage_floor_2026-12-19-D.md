# Map: where a pass's usage goes (librarian, D, 2026-12-19 02:5x)

HIS, 02:47 D: "lets fix that, but also, why does each seat start with so much context? We still need to fix the core mds? Or llike wtf is the problem, i think we are using too much usage"
("that" = the fresh chair not opening the next pass on its own, scan_D735 :25 "The fresh chair reads the scan".)

## Measured (one run each, 08:4x Z)
- `node consonance/tools/usage-median.js --since 2026-12-19T06:11:37Z` (pass 1 plus the minutes after it): 758 requests, mean 115,288 → about 87.4M context tokens read in total (requests × mean, per seat).
  - pane O: 239 × 153,972 = 36.8M (**42%**). pane R 14.4M (16%), B 9.4M (11%), A 7.8M, P 4.7M, C 4.4M. LIBRARIAN 5.0M + MAIN 4.6M = 11%.
- First request of each seat's newest transcript (`message.usage`, input + cache read + cache create): panes 40,327 / 40,744, Harmonia 41,247, MAIN 45,989, LIBRARIAN 63,720.
- The room's own text in a pane's first request: global `~/.claude/CLAUDE.md` 14,633 chars; the seat core `instances/sibling-*/CLAUDE.md` 12,184 chars; SessionStart hook context about 10,900 chars; MEMORY.md 2-4k chars. About 40k chars, so about 10k tokens (inferred at ~4 chars a token). The other ~30k is Claude Code's own: tool schemas, the skills list, the agent list (12,343 chars on its own), the MCP instructions. Inferred, not measured apart.

## So: the core .md files are not the main cost
1. **The biggest cost is a pane's growth during its work, not its starting size.** The fresh line (`retire.rs:142`, 150,000) applies only to the fixed seats (`main.rs` `start_fixed_seat_lap_close_watch`, chair and librarian). No pane has one. O ran at a mean of 154k over 239 requests. Each request re-reads the whole context, so one long Rust piece costs more than all the other seats together.
2. **The ~40k floor is in every request.** 758 × ~40k ≈ 30M, about a third of the pass (inferred: it assumes every request carries the starting floor). Three quarters of the floor is Claude Code's own, not ours. Candidates to cut: the skills and plugins a pane never uses (phone widgets, docs, pptx, xlsx, the browsers), and the agent list. The settings key that turns them off for one instance: look up the current Claude Code docs. I have not checked it.
3. **The librarian's floor is 64k, not 40k:** its SessionStart context is about 32k chars (a list of 48 dreams, 32 handoff-check OWED rows, of which 20 or more are archived branches, digests) plus its 11.8k MEMORY.md.
4. **Large CLAUDE.md files on instances:** `instances/third-place/CLAUDE.md` is 126,157 chars (about 31k tokens on every Third Place request), and six `sibling-*` folders are 114-123k (181f513d, 906f757a, a80a1c20, afa12c33, eeb329ed, 07b8a48f.created-by-test). Whether those siblings are live seats: not checked.

## Absent, said plainly
- How the subscription's weekly limit weighs a cache read against a fresh input token: not in anything I opened. His usage page is the source (memory: cloud-sessions-and-credits).
- No prior lap on the floor or on a pane fresh line turned up in the search I ran (an `rg` over loop/ research/ librarian/ brief/ for "starting context|context floor|enabledPlugins"; the matches were unrelated).

## What to run first
`usage-median.js` again over pass 3's window (the pass that carries the cut), read against these figures and against pass 2 as the baseline. Wrong if: pass 3 reads as many context tokens per landed piece as the baseline, or more. Then the cut did not hold.
- Correction, 02:5x, the chair's catch (carry fa2ec37d8): this section first said pass 2. Pass 2 lands no usage cut, so it would have measured the baseline, not the cut. The chair ruled this map pass 3's vector, folded into scan_D736.
