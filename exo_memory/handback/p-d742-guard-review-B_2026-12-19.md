# D742 guard-review, pane B: A's port of my strip_stream, read from a second side (2026-12-19)

VERDICT: GREEN

On A's code commit d5100507d (branch `d742-guard-A`, worktree `C:/consonance-scratch/a-d742-guard`). Packet `exo_memory/loop/packet_d742_pass8_2026-12-19.md` :39-40. This is a review: no product file changed. In this file `<root>` is the Consonance root's name and `<folder>` the private folder's. Every literal spelling is in the evidence folder `C:/consonance-scratch/b-d742-guard-review-ev` only (`rows742.js` builds them from split strings).

Why GREEN: on every spelling that opens the private fixture (by two openers), and on 1,687,203 generated ones, A's head refuses, with no lie. A's function gives the same answer as my probed `fix2.rs` on all 150 rows and 3,000,000 random strings. The record loses 0 refusals. The one new false positive I could build is contrived and is not in the record.

## 1. The 92 rows on A's head: all hold
- checked: `gen742.js` cuts `points_into_private` by text from `git show 3ef143a33:` (old) and `git show d5100507d:` (new; sha256 `cd749b50…`, equal to the worktree's file), plus `fix2_rule` from my D741 `fix2.rs` as a third column (`PORTDIFF` flags any row where A's port and fix2 differ). Each set runs from its own fixture's working folder: `d740rows.out` (cwd `b-d740-private2-review-ev`), `d741rows.out` and `d741b.out` (cwd `b-d741-guard-review-ev/fs`) → **39 of 39 opening spellings refused** (16 + 23), 0 LIE, 0 PORTDIFF, 0 NEW-FP (11 `old-fp`, already refused at base).
- The only rows that moved since D741: the 2 named `$I30` / `::$INDEX_ALLOCATION` on an absolute root. They now read `old=true`, because base includes D741's first-colon cut.

## 2. Make strip_stream lie: it does not
58 new rows (`rows742.js` → `rows742.tsv`), cwd = the D741 fixture → `rows742.out`. 0 LIE, 0 PORTDIFF.
- **A stream name with no `$`** (`:foo:$INDEX_ALLOCATION`, `:I30:$…`, `:$I30:INDEX_ALLOCATION`, `::INDEX_ALLOCATION`, `:foo` alone), absolute and drive-relative: none opens. strip leaves the drive-relative ones in place (`new=false`), which is right, because the disk refuses them.
- **A trailing colon after the suffix** (strip reads the LAST colon, so `::$…:` or `:$I30:` defeats it): none opens, in all five shapes, absolute and drive-relative. Three-part (`:$I30:$INDEX_ALLOCATION:$DATA`, `:::$…`): none opens.
- **Whitespace and dots:** `C:<root>::$INDEX_ALLOCATION.\<folder>\f.txt` (a dot after the type) **opens**. Base passes it, A refuses it. A's "trailing dot" row puts the dot before the stream, which does not open, so this is a different and real spelling. **For a later row**, not a hold. Spaces before or after the colon: none opens drive-relative. Every whitespace variant with the root is refused anyway.
- **A segment that is all suffix** (`<root>\::$…\<folder>`, `\:$I30:$…\`, drive-relative `C:<root>\::$…`): none opens, and every one is refused (strip empties the segment, the empty filter drops it).
- **`\\?\`, `\\.\`, `\??\`, UNC (`localhost` and `127.0.0.1`), verbatim UNC, `\\?\GLOBALROOT\GLOBAL??\`, forward forms, each with the suffix:** all 12 that open are refused. The verbatim, device and NT forms of a drive-relative root do not open, and are refused anyway.
- **The disk as the judge, exhaustively:** `enum742b.exe` (`genenum6.js`) appends every sequence of up to 6 of the tokens `: $ $I30 $INDEX_ALLOCATION $DATA I30 space . foo` to the root's name under three prefixes (absolute, drive-relative, verbatim), opens each and runs both rules. checked: `heavy-run.js --run --priority belownormal -- enum742b.exe …` (cwd = fixture) → `tried 1687203 opened 20 base_missed 6 lies_new 0` (`enum742b.out`). The 6 that base misses are all drive-relative: `:$I30`, `:$I30:$INDEX_ALLOCATION` and `::$INDEX_ALLOCATION`, each with and without a trailing dot. A refuses all 6.
- **Second opener:** checked: `cmd //c type742.cmd` → `type742.out`: the 6 open (`PRIVATE-FIXTURE` ×6), and 7 near-misses the rule lets through drive-relative (trailing `:`, `::`, `:foo:$…`, `: :$…`, `:$…:$DATA`, `:::$…`, the `$`-less type and name) each give "syntax is incorrect". Two openers agree.
- **Panic and port equality:** checked: `fuzz742.exe` (3,000,000 random strings over `: $ / \ . space`, multi-byte letters, `İ`, `ſ`, a fullwidth colon, NUL, `%5c`, `..`, the names) → `inputs 3000000 refused 10248 new_vs_fix2_diff 0` (`fuzz742.out`): no panic, A's port equals fix2 on every one.

## 3. False positives: `:$` inside ordinary text
Ten prose rows (`rows742.out`, kind `prose`). `export PATH=$PATH:$HOME/<folder>/bin`, a shell prompt `…/<root>:$ cat <folder>/…`, Makefile vars, a POSIX file name with `:$`, a Rust `$crate::` path, a JSON `:$schema` key and `C:$x/<folder>`: all false under both rules. Two are `old-fp` (already refused at base). **One NEW-FP: `scp host:<root>:$v/<folder>/x`**, the root's name between an earlier colon and a `:$`. This is contrived, and §4 shows none like it in the record.

## 4. The record and the control
`sweep5.rs` is my D741 walker (`sweep4.rs`, a different tool from A's `fp-sweep.js`) with old = base, new = A's head and fix2 as a third. It walks `.md .json .jsonl .txt .log` and skips `.git`, `target` and `node_modules`.
- Control first (one that can come out the other way): `sweep5.exe control` over D741's prose-led drive-relative line and a new dot-after-type line → `lines 2 gainedA 2 lostA 0`.
- checked: `heavy-run.js --run --priority belownormal -- sweep5.exe <lighthouse>/exo_memory <lighthouse>/consonance C:/Consonance/data` → `files 11922 gainedA 0 lostA 0 gainedFix 0 | lines 8249426 gainedA 15 lostA 0 gainedFix 0` (`sweep5.out`).
- **lost 0.** The 15 lines gained: 13 in A's session capture and 2 in this session's (`gained2.tsv`). checked: each line through `grep -ciE '<root>[^/\\]*(::|:\$)'` → 15 of 15 carry a stream suffix on the root's name, so all are true positives (probe and test spellings scrolling past). A's `fp-sweep.out` says gained 0. The difference is the walkers: mine walks `.log`, and the captures are `.log`.

## 5. A's figures and rulings, re-read
- checked: A's logs: `red.log` → `FAILED. 5 passed; 2 failed` (the two new rows), `green.log` → `ok. 12 passed`, `callers.log` → `492 passed; 1 failed` (only `keep_warm_visit_tests::visit_third_place_has_one_caller…`, red at base, C's item 1). `mutate.out` → 14 CAUGHT, 3 SURVIVED (N1-N3), restored byte-equal `cd749b50…`. `git diff --stat 3ef143a33 d5100507d` → mcp.rs only, +53/-3.
- **The three survivors, tested rather than taken:** `forms742.exe` runs each form of A's function alone on every opening spelling in my row sets → `opened 16 … only_uncut 0 only_first_colon 0` and `opened 38 not_by_strip 0 only_uncut 0 only_first_colon 0`. So on all 54 spellings that open, the strip form alone refuses. The uncut and first-colon forms add refusals only on text that does not open. A's reading is right. I agree with keeping them in this pass, because removing them would lift refusals, and that would be a decision with a sweep behind it.
- A's port: "B's fix, taken as written", nested, `mode` renamed `cut`. checked: the function text against `fix2.rs` by eye, plus 0 PORTDIFF on 150 rows and 0 diff on 3,000,000 random strings.

## 6. Corrections (mine)
- **My first 92-row count read 37, not 39.** I first ran all 92 rows from the D741 fixture's `fs`. The 2 D740 rows that are relative from my D740 evidence folder (`./fs/<root>/…/third_place/t.txt` and its doubled-separator twin) then read `opens=no`. A wrong working folder, not A's code. Re-run from that folder: 16/16. The D740 rows must run from `b-d740-private2-review-ev`, not from its `fs`.

## Left out
- E §3.2-style shapes, 8.3 short names, `%2e`, double encoding, `%3a` (an encoded colon does not open on disk and the rule does not decode it): open from D740, not in this packet.
- No driven ring: no lie was found, so there was nothing to drive to the send. A's driven row stands, read in `green.log`.

## Peak context
`node C:/consonance-scratch/a-d740-private2-evidence/peak.js ~/.claude/projects/C--Consonance-instances-sibling-5bf9d657/12fb81f6-f4c0-4ef8-aad8-f0cdce091925.jsonl 2026-12-19T20:42:00Z` → `requests 81 peak 100808` (at 20:48, before this file).

## On disk
- Evidence `C:/consonance-scratch/b-d742-guard-review-ev`: `gen742.js`, `probe742.rs/.exe`, `all92.tsv`, `d740rows.out`, `d741rows.out`, `d741b.out`, `rows742.js/.tsv/.out`, `genenum.js`, `enum742.*`, `genenum6.js`, `enum742b.*`, `gentype.js`, `type742.cmd/.out`, `fuzz742.*`, `forms742.*`, `sweep5.*`, `control/`, `gained.tsv`, `gained2.tsv`. Kept for the next path-rule review.
- Review worktree `C:/consonance-scratch/b-d742-guard-review` (branch `d742-guard-review-B`): this hand-back, my map line and carry. Leave it for the land.
- Nothing left running, no slot held.

BASE: C:/consonance-scratch/b-d742-guard-review 3ef143a33
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d742_pass8_2026-12-19.md; C:/consonance-scratch/a-d742-guard/exo_memory/handback/p-d742-guard-A_2026-12-19.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d741-guard-review-B_2026-12-19.md; C:/consonance-scratch/b-d741-guard-review-ev/ (gen.js, fix2.rs, probefix2.rs, rows741.js, sweep4.rs); C:/consonance-scratch/b-d742-guard-review-ev/mcp.new.rs :30-62; C:/consonance-scratch/a-d742-guard-evidence/ (red.log, green.log, callers.log, mutate.out); C:/consonance-scratch/b-d742-guard-review/exo_memory/map/README.md
NEXT: Harmonia land D742 when cut-review, guard-review, recall-control and records are handed on
