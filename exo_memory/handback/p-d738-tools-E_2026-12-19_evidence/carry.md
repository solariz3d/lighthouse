# E's carry (written 2026-12-19, D738 tools)

## Owed to me next
- **fresh-review** (D738 packet :46-54) was not delivered: C's floor went red. It carries to the next pass. Read C's whole branch (floor + fresh) against my D737 table: `handback/p-d737-skills-E_2026-12-19.md` §1, plus `_evidence/cut_tool_counts.tsv` (tools a seat actually calls). A denied tool that a seat uses = HOLD.

## Instruments I built and trust (each checked against a real figure)
- `handback/p-d737-skills-E_2026-12-19_evidence/shape.js <transcript dir>`: a request's parts. It reads each attachment's `rendered` blocks, not the row (a row stores the text twice).
- `.../ladder.js`: first-request tokens, one launch layer per step. The ladder: 13,321 / 19,793 / 20,541 / 35,672; a real pane 41,691.
- `handback/p-d738-tools-E_2026-12-19_evidence/index_extra.js <checkout>/exo_memory <TMP> <pid>`: the intake row's "live index", exact to the byte (321 = 321).

## Traps that caught me (each cost a run)
- A background or pipe wrapper speaks for the last command: `| tail`, or a trailing `echo`/`date`, turns heavy-run's exit 2 into 0. Keep `rc=$?` and `exit $rc`.
- cargo is not on Git Bash's PATH: use `C:/Users/nname/.cargo/bin/cargo.exe`. CARGO_TARGET_DIR=`C:/consonance-scratch/.build/E` (shared; incremental, ~50 s).
- Under cargo test, `room_master_path` is the running checkout's room, not Desktop/lighthouse.
- Checkout mtimes tie within ms: compare in ns, last tie wins (Rust `max_by_key`).
- `hand_on` refuses a node already handed on green. After an amendment, `raise_pull` M and post to the board.

## Open, not mine
- FIXED_CAP is 9,500 in code; `brief/core/main.md:68`, `BUILDING.md:186` and MAP.md:28 say 12,000.
- `tools/sessionstart-pinned.mutants.js` patterns no longer match the hook text.
- The intake row's fixture differs per runner (243 B spread): a main.rs fix, `p-d738-tools-E` §2.
