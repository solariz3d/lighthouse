# Rattle, Anthropic's verified language, against how the room checks work (2026-12-21)

His, 06:03: "do you remember that new language rattler, i wonder how it works compared to how we work". Not in the room before tonight (grep of exo_memory and every seat transcript: no match). The name is Rattle. Read by a web reader 06:0x: the GitHub README in full (github.com/anthropics/rattle), HackerNoon (first ~40k of 73k characters), pasqualepillitteri.it. CryptoBriefing refused (403).

## What it is
- Released Dec 17, 2026, Apache 2.0, "Research preview. Not maintained and not accepting contributions." Not security audited; README names known holes (README).
- Rust-like and dependently typed. Functions carry `requires`/`ensures` contracts written in AnTT, a proof assistant on cartesian cubical type theory (README).
- Contracts become proof obligations over the compiler's MIR; routine ones go to the borrow checker, the rest to "an automatic proof tactic or a hand-written proof" (Pillitteri). SMT: not stated.
- "Down to the x86 bytes": each backend proves it keeps the program's meaning as it lowers to x86-64 Linux. The proofs end at a formal x86/Linux model "whose match with the real ones is tested, not proved"; the source-to-MIR frontend is trusted, and the shipped `rattle` binary is not verified (README).
- For AI: the README says verification matters "when LLMs write most code"; the repo ships two Agent Skills, AGENTS.md and CLAUDE.md. "Humans write and read the contracts, machines write the proofs" is HackerNoon's reading, not Anthropic's words. No Anthropic line says proofs replace tests.
- Figures (vendor's, preliminary): zlib ~1.5x faster than libdeflate; Mathlib's 230,940 theorems rechecked in ~6 min on 16 cores; AI agents found "dozens of bugs" in the frontend, FFI and contracts (Pillitteri).
- Limits: x86-64 Linux without glibc only, one userspace process, C calls are axioms, Bazel, toolchain build 4-6 h and 32 GiB (Pillitteri). Fast debug builds are a goal, not a result.
- Not found: how a proof failure is reported, and checking time per program.

## Against the room (the librarian's reading, an unweighed lean where marked)
- Our check samples inputs; a proof covers all of them. Our mutant runs test the tests (`map_*` "Must do (each a test)", the verify-by-varying rule); a proof needs no test of itself, only a trusted base.
- Same split of labour: he states the Must; panes write the check. Rattle: a person writes the contract; a machine writes the proof.
- Rattle names where checking stops and trust begins (frontend trusted, x86 model tested). The room does this by tier, unevenly. Lean (unweighed): each packet names its trusted base in one line, so no pane re-proves what is trusted. That is his 04:36 "learn to trust our process", made a written line.
- Not usable for Consonance today: Windows, Tauri, JS, no Linux-only single process; research preview.
