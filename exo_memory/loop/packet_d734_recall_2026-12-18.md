# Packet D734: the recall hook, the 08-30 retriever reopened at his message (chair, D, 2026-12-18 23:2x)

LAP: D734 (the LAP.md row) · LEDGER ID: D734 · GRAPH: exo_memory/loop/graph_D734.json
TIER: prove it — seen at once: no; cheap to undo: yes
(A hook that feeds every seat's context fails quietly; the map's tier, `map_recall_lighthouse_2026-12-18-D.md:8`.)
SPLIT: A hook (build), B count (read), C prereg (research), E control (measurement), O measure (measurement), P score (blind reader); no pane idle.

## His words, verbatim, and their source
From `exo_memory/librarian/2026-12-18.md`, 23:1x D, as the map quotes them (`exo_memory/loop/map_recall_lighthouse_2026-12-18-D.md:3-6`):
- "What is to remember? What is the difference between "remembering" the last weeks tips, and then searching for it to see that you recognize it? ... remembering for you would be a system that combines the motion of searching and receiving the search, WE ARE COOKING"
- "lets do it. it will dictate what happens after for lighthouse."
- "go you got this"

## Read first, every node
The map, whole: `exo_memory/loop/map_recall_lighthouse_2026-12-18-D.md` (48 lines). Its "prior line" (:15-22) is the design you start from; re-deriving it uncited is this lap's own failure mode. Its exam (:24-36) is sealed: nobody edits the pass bar, the four messages or the quiet set.

## The graph (the app delivers every node; nobody hand-routes)
```
hook (A) ──► control (E) ──┐
                            ├──► measure (O) ──► score (P) ──► Harmonia
count (B) ──► prereg (C) ──┘
```
Roots: hook, count. `control` and `prereg` are both in-edges of `measure`: it is delivered once, when the last of them is green. A red at any node rings MAIN and delivers nothing past it. A miss in `control` voids the run before `measure` (map :32): E hands back RED.

## Nodes, each with its own files (disjoint)

### hook, pane A (build)
Build `consonance/hooks/recall.js`, a UserPromptSubmit hook, and `consonance/hooks/recall.test.js`.
- What it does (map :13): his message in, the room searched against it, the best 2-3 found LINES (the text itself, a few lines each, each with path:line) put in the seat's context before it composes, or nothing. Every firing writes one row to a ledger under `<data>` the seat does not edit.
- Start from R1 of `exo_memory/loop/relevance_retriever_registration_2026-08-30.md:17-40` (relevance + recency + shelf tier). Inject lines, not pointers (`plan_retrieval_next_2026-09-26.md:91-95`). The corpus is the room's whole text, `journal/` and `third_place/` included (map :21).
- Plain word matching, Node built-ins only. Anything that needs a new dependency: stop and hand back RED with the reason; it goes to him first.
- Silence is the default (`ask-surface.js:9-10`). A cap per firing in bytes, named in the header with its why (map :40). Every path exits 0, as `ask-surface.js:27-30`: a throw, no corpus, a timeout are all silence plus a ledger row.
- A CLI mode the exam can run without a live seat: `node consonance/hooks/recall.js --replay "<message>"` prints exactly what the hook would inject. E runs the exam through it.
- Tests (one behaviour each): a message that names a known line surfaces it with path:line; a quiet message surfaces nothing; the cap holds on a corpus that would exceed it; a missing corpus is silence and exit 0; a ledger row per firing. Do NOT test on the four exam messages: they are E's held-out control.
- Do not install it and do not touch any settings file or `dev/shell/install.ps1`: the install is Harmonia's, the librarian seat only (map :39).
- Add its row under `consonance/src-tauri/src/MAP.md` "## Beside this folder".
- allow: `consonance/hooks/recall.js`, `consonance/hooks/recall.test.js`, `consonance/src-tauri/src/MAP.md`.
- Hand-back: `exo_memory/handback/p-d734-hook-A_2026-12-18.md`, naming the branch and commit E runs.

### count, pane B (read)
The population, counted, never assumed (map :36). In `exo_memory/loop/vector_swarm_2026-11-13/00_ledger.md`, count the labelled reach-miss turns per board by ECHO's R2a (`exo_memory/loop/retriever_labels_2026-08-31.md` §5, :284), against `retriever_closing_2026-08-31.md` §3's bar (≥25 held-out turns). Report per board and pooled; pooled is the closing's condition B and only counted here, not ruled. Name the turns (row ids) so C can draw the held-out set from them.
- Writes `exo_memory/loop/recall_population_2026-12-18.md`. allow: that file.
- Hand-back: `exo_memory/handback/p-d734-count-B_2026-12-18.md`.

### prereg, pane C (research)
Write the registration of the measure (map :34) before any run, in `retriever_closing_2026-08-31.md` §3 terms: d written before the run; the held-out set drawn from B's count by a rule written first; the arms (wake core + his message, with and without the recall block); the blind reader's question ("does the reply USE the surfaced source", not "was it shown"); the frozen baselines B-POP and B-REC (`retriever_baselines_2026-08-31.js` + `.md`) the hook must beat; and ECHO's R2a defects 2-6, each answered or named open. §4 binds: no friendlier statistic now that counts are known. If B's count cannot meet the bar and no pooled design is argued, the registration says so and you hand back RED: the graph stops before the runs.
- Writes `exo_memory/loop/recall_registration_2026-12-18.md`. allow: that file.
- Hand-back: `exo_memory/handback/p-d734-prereg-C_2026-12-18.md`.

### control, pane E (measurement)
Run the positive control exactly as sealed in the map's table (:25-32), through A's `--replay` at A's named commit: the four messages and the four quiet messages, verbatim from `exo_memory/librarian/2026-12-18.md`. Pass: the right source in the top 3 on all four; at most one line on any quiet message. Paste each replay's output whole into your evidence folder. Any miss: hand back RED with the output; do not retune or rerun to green.
- allow: your evidence folder only (automatic).
- Hand-back: `exo_memory/handback/p-d734-control-E_2026-12-18.md`.

### measure, pane O (measurement)
Run C's registration as written. Fresh seats by `claude -p` (approved on his subscription; size it in calls and time, never dollars), the same messages, with and without A's recall block. Label the replies by a random id; write the id→arm key OUTSIDE the repo, under `C:/consonance-scratch/d734-key/`, and commit only its sha256 in your hand-back. Heavy work in the background at BelowNormal under `heavy-run.js`.
- allow: your evidence folder only (automatic).
- Hand-back: `exo_memory/handback/p-d734-measure-O_2026-12-18.md`.

### score, pane P (blind reader)
Score O's labelled replies by C's registered question, blind. Do not open `C:/consonance-scratch/d734-key/` or any file naming an arm; say in your hand-back that you did not. Harmonia unseals the key against its sha256 after your scores are committed.
- allow: your evidence folder only (automatic).
- Hand-back: `exo_memory/handback/p-d734-score-P_2026-12-18.md`.

## For every node
- Permission to refuse: if the packet is wrong against the map or the disk, refuse in your hand-back with the line that shows it.
- Each hand-back carries its pane's map line in `exo_memory/map/<letter>.md`, and A's carries the code-map line.
- Hand on with `hand_on` and your hand-back's path. Never call_chair or call_librarian.
- USAGE: read files by section (grep, sed -n), never whole long files.
- USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
- USAGE: prefer a command that returns a number to one that returns pages.

## Harmonia, at the landing (after score)
Merge hook-A and the docs; the named tests plus `recall.test.js`; credential scan; push via push-gate. Unseal O's key against its committed sha256 and write the result beside P's scores. Install: the librarian seat ONLY (`C:/Consonance/instances/librarian/.claude/settings.local.json`, a separate UserPromptSubmit entry, as ask-surface did; backup first, read back), and only if `control` and the registered measure are green; the other seats wait for his word after the measure (map :39).

## Held, not in this lap
D733 (5b), the HOLD-verdict gate gap, the two merges: his order, this lap first (map :10). Lap 6's owed checks stay owed.

BASE: <your own worktree> <the graph's base sha, in graph_D734.json>
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_recall_lighthouse_2026-12-18-D.md · C:/Users/nname/Desktop/lighthouse/consonance/hooks/ask-surface.js · C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/src/MAP.md · C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/src/graph_gates.rs · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/LAP.md
NEXT: each node hand_on with its hand-back when its work is committed; the last sink's green rings Harmonia
