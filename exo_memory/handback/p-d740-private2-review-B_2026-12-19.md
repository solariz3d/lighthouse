# D740 private2-review, pane B: an adversarial read of A's guard-3 normalisation (2026-12-19)

VERDICT: GREEN

Packet: `exo_memory/loop/packet_d740_pass6_2026-12-19.md` :47-48. Read node, so no product file is touched. A's code commit is 5e3411785 (branch `d740-private2-A`) on base f221986f9. My branch is `d740-private2-review-B` off f221986f9, and it carries this hand-back only. Spellings of the private folder appear in this file only as `<root>` (the Consonance root) and `<folder>` (the private folder). The literal inputs are in the evidence folder.

## Why GREEN, in one paragraph
A's rule refuses everything the old one refused. My spellings, my driven rings, and a sweep of 11,986 files and 8.2M lines give 0 cases the other way. Every spelling A claims is caught, and the disk agrees: Windows opens it. A new false positive needs contrived prose, and the sweep found none in real text. The one lie I found (a stream suffix, below) already passed the old rule, so it is not a regression. Holding would leave the doubled-separator hole open until the next pass, so I name it for the next pass.

## 1. My D739 probes, re-run on A's head first
checked: `CARGO_TARGET_DIR=C:/consonance-scratch/b-d739-target node heavy-run.js --run --priority belownormal -- cargo.exe test --bin consonance -- b_d739_probe --nocapture --test-threads=1`, run in a detached probe worktree at 5e3411785 with `probes.rs` appended to mcp.rs → `test result: ok. 14 passed; 0 failed; ... 1944 filtered out` (`probe-run.lines`).
- **My D739 finding 1 is closed.** Both shapes (backslashes with a doubled separator; with a `.` segment) are now `refused: that pointer is into private/`, where D739 reached `chair actuator channel is down`, the send. Each leaves 1 row and 0 marker rows.
- **My D739 finding 2 is closed.** checked: no-pointer and winpath rings → the row now reads "the digest gate noted its ring (its words are not echoed)", which is true for both.
- **The control still sees a leak.** The Harmonia ring: 2 marker rows and 1 marker file. So the 0s above could have come out the other way.
- Third Place rings: 13/13 with 0 marker rows and 0 marker files.

## 2. Making it lie: the disk as judge, not the rule's own text
A's doc says the text is read "the way the file system would open a path". So I asked the file system. `gen.js` cuts `points_into_private` out of both versions by text (`git show f221986f9:` and `5e3411785:`). `probe.rs` reads each spelling in `rows.js`, opens it with Rust `std::fs` against a fixture (`<root>\<folder>\f.txt` holding a marker, built in my scratch folder), and runs both rules. A lie means it opens the private file while the new rule passes it. checked: `node rows.js | probe.exe` → `probe.out` (47 rows).
- **Caught, and the disk agrees it is the folder:** the doubled separator, `x\..`, the root with a trailing dot, mixed case, mixed separators, the verbatim prefix, the device prefix, the NT prefix, a UNC admin share, verbatim UNC, `./` relative to the Third Place folder, and its doubled-separator form.
- **Refused though the disk does not open it (leaning to refusing, as the rule's doc wants):** `. ` as a segment, the root with dots and spaces, `%5C`, `file:///`, and a trailing separator on the folder.
- **Spellings that do not climb on Windows, so treating them as empty is right:** `.. `, `..  `, `...`, `.. .`, and `..\.. `. Rust opens none of them, and neither does `cmd /c type` (a second opener: "The system cannot find the path specified" for `.. ` and `...`, and the marker for the `x\..` control). A drops these as empty segments, and that matches Windows.
- **Unicode case tricks do not open:** dotless ı, dotted İ and the long ſ. NTFS does not fold any of them to ASCII here, so to_lowercase is enough.
- **No 8.3 name on the real root.** checked: `cmd //c "dir /x C:\ | findstr /i conson"` → the root has an empty short-name column. A's "8.3 names left out" cannot reach this machine's root as it stands today.
- **Not decoded, and not opened by Windows either:** `%2e%2e`, a JSON `\u005c`, an NBSP and a fullwidth solidus. Each is text that no opener reads as the folder.

### The lie (predates this lap; named, not held)
**A stream suffix on the root's name.** The shape is `<root>::$INDEX_ALLOCATION\<folder>\f.txt` (and `<root>:$I30:$INDEX_ALLOCATION\…`). It opens the private file and passes both the old rule and the new one. checked: `probe.out` rows "ADS dir stream on Consonance" and "ADS named $I30", `opens=PRIVATE old=false new=false`; `cmd /c type` on the same path prints the marker. Driven: `probe_d740_private_ads_stream_on_root` passes every mcp gate and reaches `chair actuator channel is down` (the send), with 0 marker rows. The `$I30` form is refused only when it goes on to the Third Place subfolder, because the rule's second needle (the folder joined to its Third Place subfolder) catches it there (`probe_d740_private_ads_named_i30`).
- **A correction to A's "left out" reason:** A wrote that stream suffixes "cannot be read from text without the disk". That is true of 8.3 names and not of streams: the whole suffix is in the text.
- **The fix, for the next pass:** cut each segment at its first `:`, and test that as a third form, OR-ed with A's two. Do not use it as a replacement, because cutting alone lifts refusals (inferred: a line like `see: <root-name>/<folder>` would lose its root segment).
- Not a regression, and not a mistake anyone makes by accident. Holding would keep A's strictly better rule from landing.

### Scope gap (pre-existing, the rule never claimed it)
A bare relative `<folder>\f.txt`, written from inside the root, opens the private file. Neither rule refuses it (`probe.out` second run, from inside the fixture root). The rule's doc names only the Third Place subfolder for relative paths. I am naming it, not holding on it.

## 3. False positives, in corpora A did not sweep
A swept whole `.md`/`.json` files in `exo_memory` and `consonance`. I varied both the corpus and the unit: everything under the room's data folder (the board's jsonl, every gate's jsonl, the pane captures) and the whole lighthouse tree, each file whole and also line by line. checked: `heavy-run.js --run --priority belownormal -- sweep2.exe <data> <lighthouse>` → `files 11986 old 69 new 78 | lines 8225789 old 2750 new 3119` (`sweep.totals`).
- **Lost refusals: 0** (no file or line that the old rule refuses and the new one passes).
- **Newly refused: 369 lines.** `classify.js` sorts them by cause (`sweep.classified`). 344 are escaped or doubled separators between the root and the folder, in board rows, gate logs, ledgers and the files A listed. The other 25 are in terminal captures, where colour codes split the pattern. I read every one of the 25 (`why.js`, which prints the kept form around the match). All are A's or my own test spellings, or one JSON-escaped path in a tool's output. **0 false positives.**
- **Contrived prose that does go newly red** (`probe.out` NEW-FP rows): a sentence ending at the root's name followed by a macOS `/<folder>/tmp`; the root's name, a space, then `/<folder>/var`; two unrelated paths in one text where a `..` in the second pops a segment of the first (`resolved` runs over the whole text, not per token); and a URL whose path resolves into the folder. None occurs in the sweep. All lean to refusing, which is the rule's stated side. Per-token resolution would remove the third one if it ever bites.
- **Old false positives, kept:** a file beside the folder whose name begins with the folder's name (`<root>/<folder>.rs`, `<root>/<folder>_notes.md`) is still refused, as before (substring match).

## 4. A's other claims, checked a second way
- The superset property, by reading: every old match is a segment ending in the root's name, next to one beginning with the folder's name. A's trim removes only trailing dots and spaces, and neither name ends in one. The `%5c` and `\` rewrites only split segments further. Empty-segment removal keeps the two adjacent. So every old match survives in the kept form. checked by data as well: 0 lost in §3 and 0 old=true/new=false rows in `probe.out`.
- Mutation 17/17: checked: `grep -c CAUGHT` on A's `mutate.out` → 17, `SURVIV` → 0. The restore hash `9501b001…` equals `sha256sum` of the mcp.rs in A's worktree and of `git show 5e3411785:…/mcp.rs`.
- A's MAP.md line (for Harmonia) describes the code as it is.

## Corrections (mine)
- I tried to read a `0x1fffffe8`-character file into one string in `classify.js`, which failed with `ERR_STRING_TOO_LONG`. I switched to streaming.
- My first stream read, by readline, split on `\r` as well, so its line numbers did not match the Rust sweep's: 0 output, a silent miss. I caught it because the classifier had already said the lines matched. I re-split on `\n` only, as Rust `lines()` does.
- My first draft of this hand-back tripped both rules on one line: I had written the rule's second needle literally. checked: `sweep2.exe <this file> <carry.md>` → `old 1 new 1`. I reworded it, and the same command now gives `old 0 new 0`. The map line's added text also gives 0.
- In `rows.js`, `String.raw` cannot end in a backslash. That was a syntax error, and I fixed it with plain strings for the three prefixes.

## Left out, and why
- No fix to mcp.rs: my allow is the evidence folder only.
- I did not drive the graph's private gate (`graph_gates.rs:326`, whole hand-back text) separately. It calls the same function, and my sweep ran that function over whole files.
- No mutation (read node; A's 17/17 is checked above). No full suite.

## Peak context
`node <D739 evidence>/peak.js <this session's transcript> 2026-12-19T17:33:00Z` → `requests 92 peak 126498` (at hand-back writing; the commit and hand-on add a few requests).

## On disk
- The probe worktree `C:/consonance-scratch/b-d740-probe` (detached, mcp.rs with probes appended, never committed): removed at the end of this turn.
- Scratch `C:/consonance-scratch/b-d740-private2-review-ev` (fixture, probe exes, full `sweep2.out` with board text, which is not committed). Kept for the next reviewer.
- The cargo target `C:/consonance-scratch/b-d739-target` (shared with D739).
- Nothing running, and no lock held.

BASE: C:/consonance-scratch/b-d740-private2-review f221986f9
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d740_pass6_2026-12-19.md; C:/consonance-scratch/a-d740-private2/exo_memory/handback/p-d740-private2-A_2026-12-19.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d739-redrow-review-B_2026-12-19.md :30-60; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d739-redrow-review-B_2026-12-19_evidence/probes.rs; consonance/src-tauri/src/mcp.rs (5e3411785) :20-45, :5720-5806; consonance/src-tauri/src/graph_gates.rs :315-330, :365-372; C:/consonance-scratch/a-d740-private2-evidence/mutate.out; C:/consonance-scratch/a-d740-private2-evidence/sweep/sweep.rs
NEXT: Harmonia land D740 when fresh2-review and private2-review are handed on
