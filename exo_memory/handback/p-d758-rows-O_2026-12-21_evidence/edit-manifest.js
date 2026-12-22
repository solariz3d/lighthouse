// edit-manifest.js <manifest>: rewords two whys, adds one row, by exact line swaps; refuses if a line is not found once.
const fs = require('fs');
const p = process.argv[2];
let s = fs.readFileSync(p, 'utf8');
function swap(from, to) {
  const n = s.split(from).length - 1;
  if (n !== 1) throw new Error(`expected 1 match, found ${n}: ${from.slice(0, 80)}`);
  s = s.replace(from, () => to);
}
const LEAVE_OLD = `"why": "the Leave's result (sync_launch.rs LEAVE_RESULT): written by THIS machine's app at close, read by THIS machine's exit waiter (dev/stick-waiter.js) to stand down for this app pid. The outcome of a save from this machine's data dir; on the other machine it would read as a Leave that never happened there. D183: unruled, it refused every publish at close as REFUSED_UNPLACED (state-sync.push.json, 2026-09-28). Shape copied from stick-apply.result.json above." }`;
const LEAVE_NEW = `"why": "LEFT BY THE REMOVED USB MODE: the Leave's result for the exit waiter, written by THIS machine's app at close; nothing writes it now. Kept classified so a copy left in a data dir that ran the mode stays here: unplaced, it would make every push refuse REFUSED_UNPLACED (D183, state-sync.push.json, 2026-09-28). Deleting the file is the keeper's call. The outcome of a save from this machine's data dir; on the other machine it would read as a Leave that never happened there." }`;
const KEEP_OLD = `"why": "the keeper's KEEP-THIS-MACHINE'S choices per seat, written by the app's setup window (sync_launch.rs STICK_KEEP — E's file, placed here because it lands in this data dir, L059 §9 R-3). A choice about THIS machine's copy of a conversation; carried, it would tell the other machine to keep a copy it does not hold, and suppress the window there for a seat nobody chose on." }`;
const KEEP_NEW = `"why": "LEFT BY THE REMOVED USB MODE: the keeper's KEEP-THIS-MACHINE'S choices per seat, from the stick's setup window; nothing writes it now. Kept classified so a copy left in a data dir that ran the mode stays here: unplaced, it would make every push refuse REFUSED_UNPLACED. Deleting the file is the keeper's call. A choice about THIS machine's copy of a conversation; carried, it would tell the other machine to keep a copy it does not hold." }`;
const STARTED = `{ "glob": "app-started.json", "class": "STAYS", "why": "DECLARED WITH THE CODE THAT WRITES IT (the app, once at startup, by write-to-temp then rename). {at, pid}: when THIS machine's running app started and its pid, read by chain-status.js as the app's start. This machine's app process state: a travelled copy would date the other machine's launch by this one." },`;
const TMP_ROW = `\n    { "glob": "app-started.json.tmp", "class": "STAYS", "why": "DECLARED WITH THE CODE THAT WRITES IT (the app's write-to-temp then rename of app-started.json, the line above). The temp half: present only if the app stopped between the write and the rename (a failed rename removes it). The same {at, pid} process state of THIS machine as its parent, and a leftover nothing reads, so STAYS like its parent." },`;
swap(LEAVE_OLD, LEAVE_NEW);
swap(KEEP_OLD, KEEP_NEW);
swap(STARTED, STARTED + TMP_ROW);
JSON.parse(s);
fs.writeFileSync(p, s);
console.log('edited');
