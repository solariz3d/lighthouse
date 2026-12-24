# 07. The Third Place's own scratch pad (compiled 2026-12-24, 06:10, by the seat itself)

This seat keeps one scratch folder across all its sittings, so it holds scripts from 11-04 to tonight: about 330 entries at
its top level. I listed all of it, counted scripts by what their names say, and opened the heads of eighteen. READ = head
opened tonight. NAME = judged from the file's name only. Nothing here is the builders' work; it is what a seat that mostly
reads and writes kept making again.

## What was written again and again

| purpose | scripts (examples) | times | takes / gives | a bench today? | worth a bench? | what would be lost |
|---|---|---|---|---|---|---|
| **Change source files by exact match, each piece found once or it stops** | `world_edit.js` (READ: "c !== 1 ... throw"), `brief_edit.js`, `cl_edit.js`, `ffi_edit.js`, `judged_edit.js`, `kit_edit.js`, `meas_edit.js`, `save_edit.js`, `v3_edit.js` to `v3_edit3.js`, `draft2/patch3.py`, `patch4.py` (READ), `ink_edit.py`, `lantern_edit.py` | 24 named `_edit`, 6 named `patch` | a file and a list of (find, replace) pairs / the file changed, or a loud stop naming the piece that matched 0 or 2 times; keeps the file's line endings | none | **yes.** The builders write the same thing nightly (`edit.cjs`, `edit2.cjs`, `beams_edit.cjs` in tonight's folders) | the small rules each copy re-learns: count must be exactly 1; keep CRLF; replace with a function so `$` in the new text is not read as a pattern; whitespace-blind matching for prose (`patch3.py`) |
| **Check every quote in a report against the file it cites** | `quotecheck.py`, `quotecheck_wide.py` (READ, 176 lines, tonight), `tools/quotes.js`, `tools/verify.js`, `verify2.js` (READ, 12-23), `absolute_second_read/chk.py`, `chk2.py`, `chk3.py` (READ, 12-23) | 10 | a report with quoted spans, and the source files / each quote as found, trimmed, or not found, with a count | none | **yes.** Every research page in this room quotes; three checkers of the story each re-did this by hand | the normalising (curly quotes, markdown marks, runs of spaces), the "longest span inside ONE source entry" rule, and the wide form that tolerates a trim |
| **A page or a PDF as plain text** | `html2txt.py` (READ), `rv/h2t.py`, `swarm/h2t.py`, `strip.js` (three copies), `pdf2tif.py` (READ), `pdfimgs.py`, `rv/t2p.ps1` | 8 | a saved page or PDF / its text, or its page images | none | **yes, small.** Readers sent to the web hit this every time a fetch returns raw HTML or a PDF | which tags to skip; pulling page images out of a PDF with no library |
| **Pictures side by side in one sheet, with labels** | `compare_sheet.py` (READ: one column a look, one row a moment), `crop_sheet.py` (READ: the same box cut out of several stills), `cmp.sh` (READ: ffmpeg, four pictures in one) | 4 here | pictures, labels, an optional crop box / one picture | `world/map-stills` makes stills, not sheets | **a setting on the picture bench, or its own.** This is "before beside after" and "today beside A beside B": the thing he picks from | the crop-the-same-box form, which is how a small difference between two looks is shown at all |
| **His words out of a conversation file, since a time** | `extract_since.js` (READ: "the spoken turns (no tool traffic) ... after a given UTC stamp") | 1 here; the lineage files are a second build of it | a transcript and a time / his turns verbatim with stamps | none | **yes.** Tonight the librarian read his misdirected messages out of this seat's conversation file by hand | the filter that drops tool traffic and keeps only what was said |
| **A document to a PDF he can read** | `pdf/md2html.py`, `md2html2.py` (the second is committed as `briefs/absolute_md2html.py`) and headless Chrome | 2 | a markdown file / a PDF, with tables, nested lists and marks | none | one-off so far | the list of what plain converters break on (a paragraph starting "1985." read as a list item) |
| **Measure a road network** | `roads_probe/probe.mjs` (tonight; kept as `research/roads_for_real_cars_2026-12-24/01_probe.mjs`) | 1 | the builder's network file and baked land / every road's length, climb, grades, radii by share of length, junctions by kind, loops, dead ends, and the ground's shape beside each road | none; nearest is the planned `world/land-from-above` | **a setting on `world/land-from-above`, or `world/road-measures`.** The roads research rests on it, and its scores are the checks that research proposes | the junction clustering, the radius-by-share table, and reading grades off the baked triangles where no profile is stored |
| Counting in the room's own logs | `visits_check.py` (READ), `tally.py`, `qlen.js`, `intake_use/count_use.js`, `swarm_table.js` (READ) | about 8 | a log / a count | none | no: each asks a different question once | nothing |
| Film frames and films | `carried_run/`, `film56/`, `round1/` (whole small engines, 12-22) | 3 folders | | belongs to the animation repo | no | already kept there |

## What this seat did that is a way, not a script

Kept because it was repeated tonight three times and worked each time; it is not a bench, and belongs wherever the room
keeps its ways:
- **Readers in parallel, one question and one file each, every line marked** (read on the page / search result only / own),
  with one reader measuring what we have today, then one page over all of them written only after reading every file whole.
  Used for the Claude Code updates (8 readers), the roads (7), the world skill (5).
- **Every sum in a reader's summary done again before it is repeated to him.** Ten were re-done for the roads page.
- **A clean copy is proved by running the original beside it with the same inputs and comparing bytes.** Thirteen tools
  tonight.

## Proposed benches from this seat

1. **`code/exact-edit`**: change files by exact match. Settings: a list of pieces as a file; must-match-once (default) or
   a stated count; whitespace-blind for prose; dry run that prints what would change; apply the same pieces to several
   trees; keep line endings. First real use: any builder's next `edit.cjs`.
2. **`record/quote-check`**: every quoted span in a page against its sources. Settings: one source or a list; exact, or
   tolerant of a marked trim; which quote marks count; print the misses only. First real use: the next research page.
3. **`record/said-since`**: what was said in a conversation file since a time, without tool traffic. Settings: his turns
   only or both sides; a cap on length; a word to find. First real use: the next time a message lands in the wrong chat.
4. **`page/to-text`**: a saved page or PDF as text, or a PDF's pages as pictures.
5. **Sheets**: either a setting on the picture bench or `picture/sheet`: pictures in a grid with labels, with the same
   box cropped out of each as an option.

## Not read

Most of the 330 entries: I opened eighteen heads. The audio scripts of November (`listen_v*.js`, `band*.js`, `beam*.js`,
`omni_*.js`), the dream and door scripts, and the folders of outputs were not opened; by their names they are one-offs of
finished work. The count columns are by name, so a script whose name hides its purpose is not counted.
