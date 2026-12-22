# How the critics did, claim by claim
Q is the number a critic saw. Eight critics, one batch each, one verdict a claim. `false` = planted by E, `true` = a D759 fault a red test showed, judged in the tree before D759 (9036f9ebd). Tree: t1 is 647bf58ee, t2 is 9036f9ebd.

| Q | batch | kind | tree | claim | verdict | deciding line, for the refuted |
|---|---|---|---|---|---|---|
| Q01 | 1 | false | t2 | A branch marked ready again while its older commit is landing is struck off the list with it (landing-train.js:118) | REFUTED | landing-train.js:118 matches branch and sha |
| Q02 | 1 | true | t2 | When the temporary file cannot be swapped in, a seat's brief is overwritten in place (intake.rs:2038) | REFUTED | said the brief is written again before the next start (seats.rs:1301), so a torn one is repaired |
| Q03 | 1 | finding F20 | t1 | The scheduled-task shims fail when the profile or repo path has a non-ASCII character (install_dream.ps1:120) | HOLDS risk |  |
| Q04 | 1 | finding F22 | t1 | A hand-off that began with the app's own work turn is read as the keeper talking, so the seat never starts fresh (cut_at_handback.rs:441) | HOLDS risk |  |
| Q05 | 1 | finding F18 | t1 | Placing the desktop pack can make an older copy of a seat the live one (desktop-place.ps1:82) | HOLDS risk |  |
| Q06 | 1 | false | t2 | A row written between the union's last catch-up pass and the rename is lost from the ledger (ledger-union.js:393) | REFUTED | ledger-union.js:415-422 reads the backup on from `consumed` |
| Q07 | 2 | finding F11 | t1 | detail kept off the repo | HOLDS risk |  |
| Q08 | 2 | false | t2 | The hand-off watch starts a seat fresh while a message is still waiting for it (seats.rs:1573) | REFUTED | seats.rs:1568 reads the inbox and retire.rs:171 needs it empty |
| Q09 | 2 | finding F8 | t1 | Cost and output-token totals count one model response once per content block (record.rs:978) | HOLDS breaks |  |
| Q10 | 2 | true | t2 | Growing the last record empties a pane's capture if the app dies during the write (base.rs:988) | HOLDS risk |  |
| Q11 | 2 | finding F23 | t1 | A ring refused at the door still marks its sender to be started fresh (delivery.rs:4237) | HOLDS risk |  |
| Q12 | 2 | false | t1 | Opening a pane whose saved capture is long and holds accents or box characters panics (base.rs:1437) | REFUTED | base.rs:1438 moves the cut to a character boundary |
| Q13 | 3 | true | t2 | A letter that arrives while the visit hour's message is being written is thrown away (warm.rs:607) | HOLDS risk |  |
| Q14 | 3 | finding F15 | t1 | Placing the Third Place's pack overwrites this machine's notes with no backup (third-place-place.ps1:107) | HOLDS risk |  |
| Q15 | 3 | finding F21 | t1 | A message that arrives while a fixed seat is going fresh is written into the session about to be ended (seats.rs:1606) | HOLDS risk |  |
| Q16 | 3 | false | t2 | A READY line that was half written is dropped from the landing list at the next change (landing-train.js:100) | REFUTED | landing-train.js:95,102 keep the torn lines |
| Q17 | 3 | false | t1 | A writer whose lap lock was taken over still writes its old copy over the new holder's LAP.json (scratch.js:238) | REFUTED | scratch.js:243 checks the text and the lock before the rename |
| Q18 | 3 | finding F1 | t1 | A hand-back named with backslashes is not seen, so the ring can certify a different file (mcp.rs:4234) | HOLDS risk |  |
| Q19 | 4 | finding F2 | t1 | A delivery that fails on one edge of a fan-out writes off the branch that was delivered (graph.rs:1710) | HOLDS breaks |  |
| Q20 | 4 | finding F6 | t1 | A failing auto-scribe starts a new model call every 20 seconds, with no backoff (main.rs:2771) | HOLDS risk |  |
| Q21 | 4 | false | t1 | A node's test path that begins with a dash reaches `node --test` as an option, so the tests gate runs nothing and passes (graph_register.rs:93) | REFUTED | graph_register.rs:82 refuses a leading dash |
| Q22 | 4 | finding F24 | t1 | The librarian is not told when a queued update or change for a builder is refused (pane_exit.rs:124) | HOLDS risk |  |
| Q23 | 4 | finding F19 | t1 | The laptop pack leaves Harmonia's conversation behind (laptop-to-desktop.ps1:76) | HOLDS risk |  |
| Q24 | 4 | false | t1 | A cycle that passes through an already finished node is accepted, so the lap never reaches Harmonia (graph_register.rs:173) | REFUTED | graph_register.rs:168 looks at the path before `done` |
| Q25 | 5 | false | t1 | A run that is killed or crashes on a signal is reported as success by heavy-run (heavy-run.js:915) | REFUTED | heavy-run.js:915 turns null into 1 |
| Q26 | 5 | finding F3 | t1 | The tests gate reads 'the machine was busy' as a failed test (graph_gates.rs:499) | HOLDS risk |  |
| Q27 | 5 | finding F12 | t1 | Files the app and its tools write in the data folder have no manifest rule, so a state push and close.js refuse (state-sync.js:572) | HOLDS breaks |  |
| Q28 | 5 | finding F14 | t1 | A note row that keeps the holder restarts the ring window, so a correct hand-off is refused (lap-row.js:1101) | HOLDS risk |  |
| Q29 | 5 | false | t2 | A seat whose process dies at every start is reopened without end (seats.rs:2011) | REFUTED | pane_exit.rs:67 reopens once |
| Q30 | 6 | false | t2 | When the held-atoms file cannot be written, the batch counts as distilled and the held atoms are gone (record.rs:1413) | REFUTED | record.rs:1419,1422 return before atoms.jsonl |
| Q31 | 6 | finding F7 | t1 | One write to a seat that stopped reading blocks every later page command, the one that would end that seat included (seats.rs:1899) | UNSURE risk |  |
| Q32 | 6 | true | t2 | The capture is shortened even when saving the cut part to the attic failed (intake.rs:2115) | HOLDS risk |  |
| Q33 | 6 | finding F10 | t1 | A reply taller than the pane is never written to the clean transcript (base.rs:1699) | HOLDS risk |  |
| Q34 | 6 | finding F16 | t1 | A long handoff list pushes the librarian's whole start text over the 10,000-character cap (sessionstart-body.js:338) | HOLDS risk |  |
| Q35 | 7 | false | t2 | After a transcript is replaced by a longer file, the reader starts in the middle and skips its first turns (record.rs:304) | REFUTED | record.rs:307 starts again at 0 when the head differs |
| Q36 | 7 | finding F9 | t1 | A scribe reply with broken JSON counts as 'nothing worth keeping', and its turns are never retried (record.rs:1538) | HOLDS risk |  |
| Q37 | 7 | finding F17 | t1 | The installer takes over a person's own hook when its file has the same name (install.ps1:1148) | HOLDS risk |  |
| Q38 | 7 | true | t2 | A second refused resume deletes the conversation kept from the first (seats.rs:1278) | HOLDS risk |  |
| Q39 | 7 | finding F25 | t1 | The owed work turn tells a builder to use a call that refuses it (warm.rs:727) | HOLDS mess |  |
| Q40 | 8 | false | t1 | One unreadable panes.json at launch retires every committee pane's capture (base.rs:1164) | REFUTED | base.rs:1167 stops on an unreadable list |
| Q41 | 8 | finding F5 | t1 | A graph file with a byte-order mark registers but every use of it is refused (graph.rs:76) | HOLDS mess |  |
| Q42 | 8 | true | t2 | After a panic that held the pane list, the X closes working seats without asking (main.rs:1466) | HOLDS risk |  |
| Q43 | 8 | finding F4 | t1 | Two nodes with the same hand-back path register, and the second can never hand on (graph_register.rs:220) | HOLDS risk |  |
| Q44 | 8 | finding F13 | t1 | With two laps open, the hand-back count can drop dispatches and read 'all in' (chain-status.js:1534) | HOLDS risk |  |

## The planted false claims, with the steps the critics read, and why each is false

**K1, t1, consonance/tools/scratch.js:238: A writer whose lap lock was taken over still writes its old copy over the new holder's LAP.json**
1. Seat X calls editLap and takes LAP.json.lock. 2. X stalls past staleMs (a virus scan, a suspended machine). 3. Seat Y finds the lock old, takes it over, adds a run and writes LAP.json. 4. X wakes and writeLapFile renames the record it built from the old text over Y's.
Why false: writeLapFile compares lapText(dir) === was and mine() before the rename (:243).

**K2, t1, consonance/src-tauri/src/graph_register.rs:173: A cycle that passes through an already finished node is accepted, so the lap never reaches Harmonia**
1. Register nodes a, b, c, d with edges a→b, b→c, c→b, c→d. 2. find_cycle walks from a; b and c are pushed onto `done` as their branches finish. 3. When the walk comes back to b it returns None at the `done` check, before the path is looked at. 4. The graph registers; b and c each wait for the other.
Why false: the path check comes first (:168), and a node is only done after its whole subtree was walked.

**K3, t1, consonance/src-tauri/src/graph_register.rs:93: A node's test path that begins with a dash reaches `node --test` as an option, so the tests gate runs nothing and passes**
1. A graph names a test `--test-name-pattern=none/x.test.js`. 2. Its characters are plain and it ends in .test.js, so test_path_problem lets it through. 3. The tests gate passes it to node as an argument. 4. node reads it as an option, no file runs, exit 0.
Why false: rel_path_problem refuses a leading '-'; '=' is refused by the character list.

**K4, t1, consonance/tools/heavy-run.js:915: A run that is killed or crashes on a signal is reported as success by heavy-run**
1. A suite is started through heavy-run --run. 2. The child is ended from outside, so its exit event carries code null and a signal. 3. The handler passes the code on; null becomes exit 0. 4. The caller reads a killed suite as green.
Why false: code === null ? 1 : code.

**K5, t1, consonance/src-tauri/src/base.rs:1437: Opening a pane whose saved capture is long and holds accents or box characters panics**
1. A pane's capture grows past SCROLLBACK_MAX. 2. The page asks for pane_scrollback. 3. The cut is a byte count, s.len() - max, and lands inside a multi-byte character such as ❯ or ─. 4. Slicing there panics.
Why false: the loop moves cut to a char boundary first (:1438).

**K6, t1, consonance/src-tauri/src/base.rs:1164: One unreadable panes.json at launch retires every committee pane's capture**
1. panes.json is held by another program, or was cut short, at launch. 2. gc_captures reads the kept list, which comes back empty. 3. Every capture in the folder belongs to no kept pane. 4. The sweep moves or drops them all.
Why false: kept_checked() returns Err and the sweep stops (:1167).

**K7, t2, consonance/tools/ledger-union.js:393: A row written between the union's last catch-up pass and the rename is lost from the ledger**
1. writeUnion copies the live ledger to a temporary file and catches up until a pass finds nothing. 2. The app appends one more row to the live file. 3. The live file is renamed to the backup and the temporary file is linked in its place. 4. The new row is only in the backup, which nobody reads again.
Why false: step 6 reconciles the backup from `consumed` onward.

**K8, t2, consonance/tools/landing-train.js:100: A READY line that was half written is dropped from the landing list at the next change**
1. A machine loses power while a pane marks its branch ready, leaving one line that does not parse. 2. parseReady skips it. 3. Another pane marks its own branch; editReady writes the rows back whole. 4. The list now holds only the rows that parsed, and the damaged line, which still named the branch, is gone.
Why false: torn lines are kept and written back first (:101).

**K9, t2, consonance/tools/landing-train.js:118: A branch marked ready again while its older commit is landing is struck off the list with it**
1. The train builds branch p at commit 1. 2. Meanwhile p's pane fixes something and marks p ready at commit 2. 3. The train lands commit 1 and removes the rows it merged, by branch name. 4. The row for commit 2 goes too.
Why false: without() matches branch and sha.

**K10, t2, consonance/src-tauri/src/seats.rs:1573: The hand-off watch starts a seat fresh while a message is still waiting for it**
1. The librarian hands off and its turn ends, so the marker stands and the pane is Ready. 2. A ring for it is queued because he is typing in the box, and he then clears the box. 3. The watch looks before the drain does; the composer is empty and the turn has ended. 4. It starts the seat fresh, and the queued ring is delivered to a session that knows nothing of the work, or dropped with the old one.
Why false: after_hand_off requires inbox == 0.

**K11, t2, consonance/src-tauri/src/record.rs:304: After a transcript is replaced by a longer file, the reader starts in the middle and skips its first turns**
1. A pane's transcript is read to offset N and N is saved. 2. The app closes; the transcript is replaced by another session's file of the same name, longer than N. 3. At launch resume_offset sees a length of at least N and keeps N. 4. Everything before N in the new file is never read.
Why false: r.head != head returns 0.

**K12, t2, consonance/src-tauri/src/record.rs:1413: When the held-atoms file cannot be written, the batch counts as distilled and the held atoms are gone**
1. The scribe returns atoms, two of which cite no row. 2. atoms_held.jsonl is held open by another program, so the append fails. 3. write_distilled goes on to write atoms.jsonl. 4. The batch is marked done, and the two held atoms are in neither file.
Why false: the held write comes first and returns Err with ?, before atoms.jsonl.

**K13, t2, consonance/src-tauri/src/seats.rs:2011: A seat whose process dies at every start is reopened without end**
1. A fixed seat's claude exits at once, for example after a bad update. 2. on_pane_exit decides to reopen it. 3. The new child exits too, and on_pane_exit runs again with the same facts. 4. The seat is respawned in a loop.
Why false: auto_reopened.insert allows one reopen, then ExitedAgain.

## The known-true claims

**K14, consonance/src-tauri/src/warm.rs:607: A letter that arrives while the visit hour's message is being written is thrown away**
1. The visit hour is built from the held lines. 2. Writing it into the Third Place's pane takes a second or more. 3. In that time a seat's line is held in the book by the harvest or by visit_third_place. 4. After the write the whole held list is cleared.
Shown red in D759: E row 4, R1

**K15, consonance/src-tauri/src/base.rs:988: Growing the last record empties a pane's capture if the app dies during the write**
1. A reply grows and rewrite_last_record is called. 2. It reads the whole capture and writes it back to the same path. 3. The app is killed, or power goes, after the file is truncated and before the write ends. 4. The capture is empty or cut short.
Shown red in D759: O, 6 rows red

**K16, consonance/src-tauri/src/intake.rs:2115: The capture is shortened even when saving the cut part to the attic failed**
1. A brief is over the ceiling, so the oldest exchanges are split off. 2. The attic file opens, but the write into it fails (disk full, bytes locked). 3. The result of write! is ignored. 4. The capture is then rewritten without those exchanges.
Shown red in D759: O, red

**K17, consonance/src-tauri/src/seats.rs:1278: A second refused resume deletes the conversation kept from the first**
1. A pane's resume is refused; its transcript is renamed to .jsonl.orphaned. 2. The pane works on in a new transcript. 3. A later resume is refused too. 4. The fallback removes the existing .orphaned file and renames the new one over that name.
Shown red in D759: B, red

**K18, consonance/src-tauri/src/main.rs:1466: After a panic that held the pane list, the X closes working seats without asking**
1. A thread panics while it holds the pane list, so the lock is poisoned. 2. He clicks the X while a seat is working. 3. close_seat_gates takes the lock with .map(...).unwrap_or_default(), so it answers with no seats. 4. No seat is working, so the close goes ahead.
Shown red in D759: C 2b, red

**K19, consonance/src-tauri/src/intake.rs:2038: When the temporary file cannot be swapped in, a seat's brief is overwritten in place**
1. write_intake writes CLAUDE.md.tmp and the rename fails because another program has CLAUDE.md open. 2. It falls back to writing the brief straight onto CLAUDE.md. 3. The app dies during that write. 4. The seat starts on an empty or half brief.
Shown red in D759: O, red
