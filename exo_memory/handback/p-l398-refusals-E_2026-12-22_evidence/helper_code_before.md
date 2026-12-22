# What the app leaves on disk about landings and outstanding work

Source: worktree `C:/consonance-scratch/e-l398-refusals` at bb6badbb8. `src/` = `consonance/src-tauri/src/`.
Live data: `C:/Consonance/data` on machine L, read 2026-12-22 about 07:10Z. Times are UTC. Read from code unless marked OBSERVED (live data or git) or INFERRED.

## Short answer

- (a) "This lap has already had a landing": NOT ON DISK as a structured fact. The app records that the lander was RUNG, not that it landed. Landing evidence is prose or convention: the hand-back file name, a board row, LAP.md at close.
- (b) "Work of this lap is still out": ON DISK, derivable from `graph-registry.jsonl` + `lap.jsonl` + the graph file. Same rule as `pass_left` (`src/graph.rs:666`).
- "Landing packet" is not a notion the code has.
- The normal landing packet is written BEFORE its graph is registered, so both facts are about the previous pass, or empty, at its first write (see Traps 1 and 2).

## 1. Registering a graph

- `src/mcp.rs:1537` `register_graph`: checks the chair token, then calls `register_graph_here`, or `extend_graph_here` with `extend: true`; then root delivery (:1561).
- `src/graph_register.rs:364-372`: appends one JSON line to `<data>/graph-registry.jsonl`. It does not write the graph file; the chair writes `exo_memory/loop/graph_<lap>.json` in the room checkout beforehand.
- `src/graph.rs:893` with `:867`: each delivered root appends a `graph-edge` row with `"root":true` to `<data>/lap.jsonl`.
- Second registration (no extend): another line is appended and the first stays. Readers take the newest per lap (`src/graph.rs:97`). Ledger rows are matched by digest, so the new pass starts with no greens, reds or end marker; the old rows stay under the old digest.
- Extend: the registry row gains `extends`, and a `lap.jsonl` row carries `extends` and `added` (`src/graph.rs:1056`, `:1173-1175`). `digests_of` (`:472`) follows the chain, so earlier rows still count. Refused once the end ring went out (`:1109`).
- The graph FILE is overwritten in place between passes. The digest is a git blob id, so an old version is readable with `git cat-file blob <digest>` if it was committed. OBSERVED: all 22 registered digests resolve as blobs in the room checkout.

Rows (keys complete):

    graph-registry.jsonl  {at, by:"chair", digest, lap:"L397", path:"exo_memory/loop/graph_L397.json"}
    graph-registry.jsonl  {at, by, digest, extends, lap:"L393", path}
    lap.jsonl  root       {at, by:"app", chain:"graph-edge", digest, from:"harmonia", gates:[], joined:[], lap, ok:true, root:true, stage:"chain", to:"<node>"}

## 2. hand_on

- Yes: `<data>/lap.jsonl` says "node X of lap L handed on", as a `graph-edge` row whose `from` is the node.
- Green: `src/graph.rs:1229` (plain edge), `:1224` (join), `:1641` (sink, `to:"harmonia"`). Red: `:618` and `:1721`, `ok:false` with `why` and `out`.
- One row per out-edge, so a fan-out node has several.
- `ok` is the GATES' result, not the pane's own verdict. There is no "hold" value. If the edge is gated `verdict`, a HOLD or RED hand-back gives `ok:false` (`src/graph_gates.rs:514-536`), and the word appears only inside `out`. If it is not gated `verdict`, a HOLD can be `ok:true`; the word is then only in the file named by `handback`.
- No ledger row: a refused hand_on, or a form-only return (`src/graph.rs:1435-1439`); both reach only the board. While gates run, the claim is memory only (`:1248`), so the node still reads as out.

    green {at, by:"app", chain:"graph-edge", digest, from:"meterfix", gates, handback, lap, ok:true, stage:"chain", to:"harmonia"}
    red   {... ok:false, why, out, handback}

**Still out**, as the app computes it (`pass_left`, `src/graph.rs:666`): nodes of the newest registered graph that are not red, not downstream of a red, and have no `ok:true` row from them under the digest or one it extends. This includes nodes not yet delivered. `held_by` (`:927`) is narrower: delivered and not handed on. A red counts as "in" for both, and `red_records` (`:628`) keeps a red even if a later green follows.

## 3. The ring to the lander, and "landed"

- Decided by `pass_once` (`src/graph.rs:771`): `pass_left` is empty and no end marker exists for the digest.
- The ring IS recorded: the end marker in `lap.jsonl` (`:592`, written at `:740`), once per registration:

      {at, by:"app", chain:"graph-edge", digest, from:"harmonia", to:"harmonia", joined:[sinks], gates:[], lap, ok:true, stage:"chain"}

- The same marker is written when Harmonia was asleep and MAIN was rung instead (`:794-801`). It is then followed by a `handbacks-in` row with holder `chair` (`:815`).
- With a red in the pass, a `handbacks-in` row with holder `panes` follows (`:823`).
- Board: `landing-ring <L> -> Harmonia [..]` (`src/main.rs:16533`). Despite the name, this is the ring TO the lander.
- Harmonia never calls `hand_on` (refused unless a committee pane, `src/mcp.rs:1411`), so it leaves no `graph-edge` row of its own.

Where "landed" can be seen:

| Source | What it holds | Why it is weak |
|---|---|---|
| `exo_memory/handback/p-<lap>-land*-R_<date>.md` | the lander's hand-back; closest thing to "had a landing" | naming convention only; seat letter varies (Q, R); L393's was first committed as HELD, with nothing pushed |
| `board.jsonl` `call_librarian [harmonia] -> LIB [..]: "L396 landed: ..."` (`src/main.rs:20946`) | pointer, first 110 characters | prose; file is 93 MB; missing when the ring was queued (`:20935` returns first; OBSERVED for L393) |
| `lap.jsonl` `chain:"filed"` | lap closed, note in prose | written at close, by hand; OBSERVED missing for L395, L396, L397 |
| `retire` marker for Harmonia (`src/main.rs:20923`) | that a landing ring was made | names no lap; removed after use (`src/retire.rs:35,69`) |
| `push-gate.jsonl` | seat, time, decision | sampled rows name no lap; the librarian pushes too |
| `landing-train.jsonl` | structured `landed` rows with a sha (`tools/landing-train.js:321`) | last written 11-14; not how current laps land |
| git merge subjects ("Merge ... (L396, landed by the harmonia seat)") | lap id | prose; wording differs between L and D |

## 4. The landing packet

- Not a code notion. A case-insensitive grep for "landing packet" across `src/*.rs`, `hooks/*.js`, `tools/*.js` and `src-tauri/brief` finds one line, prose: `brief/BUILDING.md:296`.
- The app's end ring (`pass_message`, `src/graph.rs:381`) names hand-backs and base shas, and no landing packet.
- The chair tells the lander the path in prose. OBSERVED 12-22 07:02:24Z: `[chair:MAIN] LAP: L398 ... Your landing packet is .../packet_l398_land_2026-12-22.md`.
- File-name convention, OBSERVED for L393, L395-L398, D757 and D758: `packet_<lap>_land[N]_<date>.md`. The titles also name Harmonia or landing.
- L390, L391 and L392 have `p-<lap>-land-*` hand-backs but no `packet_<lap>_land*` file.

## 5. lap-open.js and LAP.md

- `openSet` (`tools/lap-open.js:147`) returns `[{id, machine, chunk, opened, status}]`: the newest open row for the machine plus every `parallel` row. It drops `sha`. A landed row whose sha is not on origin/main still counts as open (`:115`).
- OBSERVED: `openSet(room, "L")` returns only L398, status `open`; one call took 177 ms. Reading and parsing the `graph-edge` rows of `lap.jsonl` (1.27 MB) took 4-5 ms.
- A landed row: `| L395 | L | <chunk> | 2026-12-21 05:1x L | landed 00573c76b (<prose>) | 00573c76b |`. `parseLaps` (`:46`) gives `status:"landed"` and `sha`.
- LAP.md alone CANNOT tell. The librarian writes `landed` at the lap's close, and the row reads `open` through earlier landings. OBSERVED: D757 had four landing passes; the committed row read `open` at 12-21 19:09Z and `landed ... (four passes ...)` in the next version, 12-22 01:01Z. L395 did carry "First landing 3874132ca" while open, but only as prose in the chunk cell.

## Traps for the rule

1. **The landing packet comes first.** L395: packet on disk 11:21:16, graph registered 11:21:28. L396: 12:44:44 and 12:44:59. L397: 12:59:28 and 12:59:30. L398: first Write judged 07:01:27, registered 07:02:18. At first write the lap has no registration; right after, every node is out.
2. **Amendments happen while work is out.** L398's landing packet was rewritten at 07:02:05 and 07:02:15. L393's was committed again at 08:20, 08:48 and 08:51, mid-pass. "Work still out" applied to amendments would refuse these.
3. **LAP: and LEDGER ID: can differ.** `packet_l396_land` says `LAP: L395` ... `LEDGER ID: L396`. The hook's `lapLine` returns L395; registry and ledger rows for that pass are under L396.
4. **"land" in a file name is not enough.** `packet_d745_prust_land_2026-12-20.md` is a builder node's packet (`graph_D745.json`, node p-rust, pane P). Of the graph files in the room, it is the only `packet_*land*` file named as a node's packet.
5. **An end marker is not a landing, and a landing need not have one.** L397 part 1 landed 13:30:49 on a direct chair message; its marker came at 13:37:03. L391 landed with no marker. L388 has two markers. L393 has two: its first landing was HELD, and the second followed a one-node fix pass.
6. **The ledger is per machine.** L's `lap.jsonl` has no D75x rows, although D757 and D758 landed. A lap moved between machines (L397, finished on D as D756) looks unfinished here.
7. **The one clear mid-lap landing seen here had no packet file.** L397 part 1 was ordered by chair message, so a hook on packet files would not have seen it. dispatch-gate.js reads dispatches (INFERRED that it would have).
8. **Read from the room, not the worktree.** tier-gate.js already resolves both roots: `dataDir()` (`hooks/tier-gate.js:368`) and `repoRoot()` (`:421`).

## Signals a synchronous hook can read, without choosing a rule

- Previous pass rung: a `lap.jsonl` row with this lap, `from` and `to` both `harmonia`, any digest.
- Previous landing handed back: a file `exo_memory/handback/p-<lap>-land*`; its text says landed or HELD.
- Previous landing packet: another `packet_<lap>_land*` file.
- Work out: `pass_left` recomputed from the registry's newest row, the graph file and `lap.jsonl`.

## Not checked

- D's data folder: D757 and D758 are read from git and LAP.md only.
- Nothing was run against the app; code behaviour is read, not tested.
- The live exe may differ from this worktree's source.
- Trap 5's "no marker" for L391 is observed; its cause (an older exe) is INFERRED from its red's `handbacks-in` row having holder `chair`.
