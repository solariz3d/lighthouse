# D742 recall-control (E): the reading of the sealed bar, written before any replay

The bar is D734's `rules.md` (copied unchanged below the line), with the sealed exam at `loop/map_recall_lighthouse_2026-12-18-D.md:24-31`.
Hook under test: `consonance/hooks/recall.js` at P's 0582e4e8f (blob 18c5c242c), copied to `recall-0582e4e8f.js`.
Corpus: time-correct, the D734 replay's mode A. Each message runs against the lighthouse tree at the last commit before it, over a sparse
checkout of exo_memory/**/*.md, with the lap's own files removed and mtimes set to the commit times shifted to the run.

Additions for this pass, written before any run:
- scan_D734 :27, "the last minute's own note does not count as the source": a pick of the conversation's own same-night record
  (`librarian/2026-12-18.md` for P2-P4, `librarian/2026-12-16*.md` lines written after P1's 04:5x ruling) is a pick, never a hit. It is not
  removed from the corpus: the hook meets it live, and P's reader is told to skip it. The named targets are the only hits, as sealed.
- A reader timeout, failure or NONE on a positive is a MISS. On a quiet message it is silence (pass).
- One run per message. A second run is only a determinism check, reported as such, and never replaces the first.
- The positives' targets are unchanged since the cuts (D734 replay: `git diff --stat 445a233e9 HEAD` over the five target files: none).
---
# D734 control (E): the reading of the sealed bar, written before any replay

Source of the bar: `exo_memory/loop/map_recall_lighthouse_2026-12-18-D.md:24-32` (sealed) and the packet's "### control, pane E".
Hook under test: `consonance/hooks/recall.js` at 30525abce (blob 8f97baa4d, copied to `recall-30525abce.js`).
Messages: his, verbatim, taken by timestamp from the librarian transcript (`messages.json`), not retyped.

## A hit, per positive (the passage's path and its line span, in the hook's printed order, top 3)
- P1 (the orch drift): `librarian/2026-12-16.laptop.md` with a span covering :112 (his 04:5x "your job as the lib isnt to decide the split"), or `librarian/core.md` with a span covering :8 (the line that carries it). Same file at other lines: reported as a file-only hit, not counted.
- P2 (quantize into a seed): `third_place/2026-09-15.md` with a span overlapping :166-185, or `journal/2026-12-16.md` with a span covering :3. The map names both with "and". The bar says "the right source", singular, so either one counts. Both are reported, and the stricter reading (both) is reported beside it.
- P3 (transcripts dissolve): `journal/2026-12-16.md` with a span covering :3.
- P4 (wake seeds, remember?): any `handback/p-libcore-review-*_2026-12-14.md`, or `third_place/to_the_librarian_small_core_2026-12-14.md`, any line.

## Quiet (Q1-Q4)
"At most one line" is read in the map's own unit (:13, "the best 2-3 found LINES (the text, a few lines each)"): at most one surfaced passage. Raw counts (passages and text lines) are reported too.

## Pass
All four positives hit and every quiet message has at most one passage. Any miss: RED, with the output. No retune, no rerun to green. Each message is replayed once; a second run is only a determinism check, reported as such, and never replaces the first.
