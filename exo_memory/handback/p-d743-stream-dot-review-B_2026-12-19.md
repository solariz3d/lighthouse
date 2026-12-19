# D743 stream-dot-review, pane B: A's dot-after-the-type row against the disk (2026-12-19)

VERDICT: GREEN (tier: read and runs; A's node was prove it)

Packet `exo_memory/loop/packet_d743_pass9_2026-12-19.md` :54-55. Under review: A's code commit **4e527b4cc** (`d743-stream-dot-row-A`; hand-back `p-d743-stream-dot-row-A_2026-12-19.md`). Read only. My worktree `C:/consonance-scratch/b-d743-stream-dot-review` (off abaafb73d) carries just this record. In this file `<root>` is the Consonance root's name, `<folder>` the private folder's and `<ev>` my evidence folder. Every literal spelling is in `<ev>` only.

## 1. The spelling the row pins opens on disk: yes, with two openers
My own fixture: `<ev>/fs/<root>/<folder>/x.md`, holding a marker. cwd = `<ev>/fs`, so `C:<root>` is drive-relative.
- **Opener 1, Rust `std::fs::read_to_string`** (`probe743.exe`, made by `gen743.js`). checked: `probe743.exe < rows743.tsv` (cwd = fixture) → `probe743.out`. The row's drive-relative spelling (the `::$INDEX_ALLOCATION` type then one dot) **opens**, and so does its absolute twin. It is the same with the `:$I30` and `:$I30:$INDEX_ALLOCATION` types followed by one dot. Controls: the plain path opens, and a misspelled root with the dot does not.
- **Opener 2, `cmd //c type`** (`type743.cmd` → `type743.out`): [1] drive-relative dot after the type: the marker, [2] absolute twin: the marker, [9] plain control: the marker, [10] misspelled root: "cannot find the path".
- The two openers agree with each other, with A's `open.out` [1], [2] and with my D742 `type742.out`.

## 2. Red at 3ef143a33, green at A's head: yes, on whole crates
A spliced the old function into head's file. I varied that: I used **the whole crate at 3ef143a33**, with A's 12 added lines (the `+` lines of the commit's diff) put at the end of `mod private_spelling_tests` by `<ev>/insert.js`, since A's diff does not apply there (its context is a D742 test). For head I used a detached checkout of 4e527b4cc as it stands. checked: `heavy-run.js --run --priority belownormal -- node <ev>/redgreen743.js` (target `b-d739-target`) → `redgreen743.out`:
- `old-row: exit 101 … 0 passed; 1 failed`, and `old-module: exit 101 … 5 passed; 1 failed`. The one failure is the new test. checked: `old-row.log:10` → only the drive-relative row is listed as missed. The absolute twin is already refused at 3ef143a33, which agrees with A's :23.
- `head-row: exit 0 … 1 passed`, and `head-module: exit 0 … 8 passed; 0 failed`.
- My spliced checkout was removed after the run (`git worktree remove --force`), and A's branch was never written to.

## 3. A doubled dot, or a dot then a space: the row still catches it
82 rows (`rows743.js`). Three types (`::$INDEX_ALLOCATION`, `:$I30`, `:$I30:$INDEX_ALLOCATION`) × eight tails after the type (none, `.`, `..`, `...`, `. `, ` .`, ` `, `. .`) × {drive-relative path, absolute path, prose-led drive-relative}, plus the row's own six strings, plus four controls. checked: `probe743.out` → **rows 82, opened 14, LIE 0, base-miss 6.** `new=false` appears once, on the misspelled-root control.
- **Rule at A's head:** every row refuses, all 24 prose rows included (`old=false new=true` ×24).
- **The row's own string with the dot doubled, or with a dot then a space**, drive-relative: `old=false new=true`. Absolute: `old=true new=true`. So a row written either way would be red at 3ef143a33 and green at head, exactly as A's is.
- **Disk:** only none or one dot after the type opens. `..`, `...`, `. `, ` .`, ` `, `. .` open with neither opener ([3]-[8] in `type743.out`: "syntax is incorrect"; `opens=no` in `probe743.out`). This confirms A's "inferred, not run" at :34 with two openers. A was right not to add rows for them.
- The 6 base misses are the drive-relative none/one-dot rows of the three types, the same 6 as my D742 `enum742b.out`. A refuses all 6.

## Judgement
The row pins a real opening spelling, fails where it should and passes where it should. The variants the packet named are refused at head, and on disk they do not open anyway. Nothing held.

## Corrections
None this node. One note so it is not misread later: the whole-crate run at 3ef143a33 shows **5 passed, 1 failed**, where A's splice shows 5 passed, 3 failed. Both are right. My crate is 3ef143a33's own, which has no D742 rows. A's file was head's, holding 8 tests with the old function inside.

## Left out
- No mutation run of my own: A's 13/13 (`a-d743-stream-dot-row-ev/mutate.out`) was not asked of me to repeat, and repeating it would not vary the check.
- A driven ring with this spelling, 8.3 names, `%2e`: not asked. Still held (scan_D742 item 5).

## Peak context
checked: `node C:/consonance-scratch/a-d740-private2-evidence/peak.js ~/.claude/projects/C--Consonance-instances-sibling-5bf9d657/12fb81f6-f4c0-4ef8-aad8-f0cdce091925.jsonl 2026-12-19T21:13:00Z` → `requests 46 peak 70195` (21:20Z, before this file was written).

## On disk
- Evidence `C:/consonance-scratch/b-d743-stream-dot-review-ev`: `fs/`, `gen743.js`, `rows743.js`, `rows743.tsv`, `probe743.rs`, `probe743.exe`, `probe743.out`, `type743.cmd`, `type743.out`, `insert.js`, `arow.diff`, `redgreen743.js`, `redgreen743.out`, `old-row.log`, `old-module.log`, `head-row.log`, `head-module.log`, `hr.log`, `mcp.old.rs`, `mcp.new.rs` (sha256 `a461325e…03f8` = A's committed file).
- Worktree `C:/consonance-scratch/b-d743-stream-dot-review` (branch `d743-stream-dot-review-B`): this file, my carry and my map line. Both detached worktrees removed. Nothing running, and no slot held by me.

BASE: C:/consonance-scratch/b-d743-stream-dot-review abaafb73d
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d743_pass9_2026-12-19.md; C:/consonance-scratch/a-d743-stream-dot-row/exo_memory/handback/p-d743-stream-dot-row-A_2026-12-19.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d742-guard-review-B_2026-12-19.md :10-22; git show 4e527b4cc (mcp.rs diff); C:/consonance-scratch/b-d742-guard-review-ev/gen742.js; C:/consonance-scratch/a-d743-stream-dot-row-ev/redgreen.js :10,:25; C:/Users/nname/Desktop/lighthouse/exo_memory/map/README.md :1-45
NEXT: Harmonia land D743 when recall-control, caller-row, stream-dot-review and core are handed on
