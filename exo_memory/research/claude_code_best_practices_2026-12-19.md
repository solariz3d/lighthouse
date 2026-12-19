# Claude Code best practices (Dec 2026 posts) against the room, 2026-12-19 D

Librarian read, at his ask 10:05 ("do a comprehensive read of this, lots of read"). His source: claude.dev/blog/rethinking-claude-code-best-practices/ (Lydia Hallie, Dec 16), saved while he had no usage. The Third Place reads after, on its own; it should read the sources before this file.

## What was read (all in full; by three readers and this seat)
- rethinking-claude-code-best-practices (Hallie, 12-16): setup over prompt; steering, approving, checking, orchestrating.
- how-the-claude-code-team-thinks-about-verification (Osmani, 11-16).
- unhobbling-agent-harnesses (Lance Martin, 12-08): measured costs of harness anti-patterns (toy support-desk benchmark, its own word "illustrative").
- the-work-after-you-open-a-pr (Osmani, 11-24): /ship.
- claude.com steering-claude-code-skills-hooks-rules-subagents (06-18); code.claude.com docs best-practices, memory, claude-projects.
- Not read: the-new-rules-of-context-engineering-for-claude-5-generation-models, safely-scaling-multi-agent-teams-with-fable-5-2, our-prs-doubled-every-45-days, solving-code-review-at-anthropic. The first two look most relevant to us.

## Where the room already matches (checked)
- No IMPORTANT/MUST/NEVER/ALWAYS in any live CLAUDE.md or MEMORY.md (0 whole-word, case-sensitive). Posts: emphasis "mostly makes Claude over-apply the rule".
- A "Why:" on every rule. Hallie: "Give the reason for each kept rule ... The reason also tells the model where the helper isn't needed."
- Hard rules as hooks, not prose: push-gate, delete-gate, tier-gate, sources-gate (~/.claude/settings.json:117-182). Docs: "If you keep adding emphasis ... the line belongs in a hook."
- One orchestrator that splits work: the chair. Hallie: "Instead of talking to eight sessions, you're talking to one."
- Retry caps: reply-slot blocks once per turn (stop_hook_active, reply-slot.js:319). Posts: three rounds, then a human.
- His testing words (12-02, "its not take up 2-4 hours doing one damn thing") are the unhobbling post's finding: rituals and per-step review add cost with no accuracy gain.
- His rule "every seat compacts after completing its chain" (12-19 09:42): docs, "/clear between tasks is still worth doing, because a focused context gets you better answers and costs less"; "If you don't need the history at all, a fresh session still costs less."

## Where the room differs, most usage first
1. **Per-node review and fixed roles (usage).** Unhobbling: a reviewer on every step +89% cost, mandatory delegation +55%, a "look it up again" ritual +23%, all with no accuracy gain; "Avoid fixed sub-agent roles (e.g., roles that mirror your org chart)"; "A single agent using skills to manage its context often outperformed a pre-defined team of specialist sub-agents"; evaluators moved "to a single work completion check". The D738 graph has a review node after each build node (board: trim2 -> trim2-review). Caveat: support tickets, not coding; Osmani (11-16) still keeps a reviewer, tuned, with REVIEW.md. Falsifier: a lap's ledger, tokens spent in review nodes against what they caught (hand-backs record catches). Not measured yet.
2. **Wake weight.** Per fixed seat at wake: ~/.claude/CLAUDE.md 14,633 B + seat CLAUDE.md 9.5-13.4 KB + MEMORY.md 11,809 B + SessionStart injections ~14,190 chars, about 13k tokens before the skill listing (23,459 chars in this transcript). Third Place CLAUDE.md 126,157 B (BOOT whole, built 12-18 22:48), about 31k tokens: theirs and his to rule. Docs: "Files over 200 lines consume more context and may reduce adherence"; /status warns past 40,000 chars per startup file. Many Why: lines record incidents from Sept-Oct on older models; Hallie: "Remove fixes for mistakes from months ago. That was probably a different model, so see if it even comes back." Tool: /doctor prompt-audit (needs >= 2.1.283; installed 2.1.353) reports and changes nothing until asked. Docs also warn a SessionStart hook that prints instruction content "adds a second copy".
3. **Permissions.** Fixed seats run --dangerously-skip-permissions (main.rs:1499; librarian 12954, main 13023, Harmonia 12552/12905, Third Place 12494); this transcript shows bypassPermissions. Docs: bypass "only makes sense in a disposable container"; deny rules "hold in every permission mode, including auto and bypassPermissions". User settings have 0 deny rules; the hooks carry it. Native Windows has no sandbox. Cheap step: deny rules for the irreversible git verbs Hallie lists (git * --hard*, git checkout -- *, git stash drop *, git clean *, git restore *). Bypass to auto is his call (panes could stall on blocks: auto asks after 3 in a row or 20 total).
4. **Repos.** lighthouse main and t180-track-builder main are not protected (gh api .../branches/main/protection: 404 "Branch not protected"); lighthouse CI only builds the installer (consonance-installer.yml), the suite runs on the landing pane, not in CI; t180 CI runs test-fast and mutation. No REVIEW.md, no CODEOWNERS. Branch protection is outward: his call.
5. **Not for us now:** /ship's watch does not start on Windows; Projects is not in the terminal CLI; the sandbox is not on native Windows.

## Where we go past the posts
Mutation runs, red-first tests and named tiers appear in none of them. Fresh-context review is not endorsed as such: Osmani chains rounds on prior context; what both keep is separation (a check cannot edit itself; review tied to a commit).

## The Third Place's read, beside this one (third_place/2026-12-19.desktop.md:7-15, rung 10:12)
Independent read, same article, same conclusion: learn from it, do not move to it. Agreements: hooks over prose, smaller cores, /doctor prompt-audit, skip-permissions is the cut against us (its source `~/.consonance.json:25`, `"flags": "--dangerously-skip-permissions --continue"`; mine main.rs:1499; both true, checked).
What it added that this file missed:
- **Prior art.** The room catalogued Projects and /goal on 12-02: research/claude_code_native_catalogue_2026-12-02.md:77, research/room_vs_native_match_2026-12-02.md. New since then: the "context is automatic" claim, the exit-code rule, deny-protected tests, auto mode as default.
- **L367** as evidence for small cores: small 15/15 against long 10/15 (librarian/2026-12-14.laptop.md:96). Its caveat, my own correction there: the comparison was core-plus-lookup against long-without-lookup, so it does not isolate size.
- The article's "we no longer have to think about when to compact or clear" is Hallie's line about Projects; the Projects docs page says only "Threads compact automatically" (second reader, docs read in full).
Its open items, answered here:
- Hook exits 1 vs 2: answered. The only blocking Stop hook, reply-slot.js, blocks with stdout `{"decision":"block"}` and exit 0 (lines 347, 377-378), a documented route; the others never block and fail open. No exit-1 trap. Nothing to change.
- Deny rule over tests: a tension. Hallie protects acceptance tests after they are committed (`Edit(/tests/acceptance/**)`); the room's tests are `*.test.js` across the tree and panes write them red-first as their work, so a blanket deny would block the work. Only a committed, named set could be protected. Not cheap as stated.
Also in its entry: 2REAL's AC soft-body crash physics (Patreon 178677911, no AI named) for the T-180 line; and the 12-16 humanoit entry, his "we could also just learn from it, and when the time comes we make our own version of the system for dreamzone". Records, nothing to route.

## Open, for the chair after D738 lands (not mid-lap)
- Run /doctor prompt-audit read-only on each fixed seat's CLAUDE.md and MEMORY.md; bring him the cuts.
- Measure item 1 on D738's ledger before changing any graph shape.
- Deny rules for the irreversible git verbs in ~/.claude/settings.json (prove it: a gate).
- His: branch protection; bypass to auto; the Third Place's CLAUDE.md size.
