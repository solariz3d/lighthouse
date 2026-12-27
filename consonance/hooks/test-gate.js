// test-gate.js - PreToolUse on Bash and PowerShell: a builder's test run started plainly is refused, unless its piece is prove it or the command
// names a fault that was seen. (D927, 2026-12-26)
//
// WHY. A piece's tests run once, at the landing (COMMITTEE.md, "One run"). Said in briefs and messages it grew back four times in three days; this
// says it at the call, to the one who makes it. The queue holds the longer runs by the same rule (consonance/tools/heavy-run-log.js).
//
// WHAT IT READS. The command, cut into its parts; a part that starts `node --test`, `node <x>.test.js`, `touched-tests.js` or `cargo test`. Text in
// a heredoc or in quotes is not a part, and what goes through `heavy-run.js --run` is the queue's to judge. Which piece the seat is on, and whether
// its size binds, come from piece.js, the same as the queue's: prove it, the lander, a piece given before the rule and a piece it cannot find go.
// A seat with several pieces out names the one it tests, LAP=D941 in the command, as a run in the queue does at the head of its text; else it is the newest.
// THE WAY ON: hand on; or BUG="<what was seen>" in the command ($env:BUG in PowerShell). Off: CONSONANCE_RUN_SIZE=off.
// Refusals, and runs let by for a bug, are lines in <data>/heavy-run.jsonl. FAILS OPEN on any error of its own.
'use strict';
const fs = require('fs');
const path = require('path');

if (process.env.CONSONANCE_DREAM) process.exit(0);

const BEFORE = /^(?:[({!&\s]+|(?:env|time|nice|exec|then|do|else)\s+|timeout\s+(?:-\S+\s+)*\S+\s+|[A-Za-z_]\w*=\S*\s+)+/;
/** The command's parts: heredoc bodies out, a quoted text with a space or a separator in it put out of sight (a quoted path to a program kept). */
function parts(command) {
  return String(command).replace(/\r/g, '').replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n\s*\2(?=\n|$)/g, '$3').replace(/@(['"])\n[\s\S]*?\n\1@/g, 'TEXT').replace(/[\\`]\n/g, ' ')
    .replace(/"((?:[^"\\]|\\.)*)"|'([^']*)'/g, (_, a, b) => { const t = a === undefined ? b : a; return !/[\s;|&]/.test(t) ? t : /^[^;|&\n]*[\\/](?:node|cargo)(?:\.exe)?$/i.test(t) ? t.split(/[\\/]/).pop() : 'TEXT'; })
    .split(/&&|\|\||[;|\n]|&(?!\d)/).map((p) => p.trim().replace(BEFORE, ''));
}
const isTest = (p) => !/heavy-run\.js\s+--run\b/.test(p) && (
  /^(?:\S*[\\/])?node(?:\.exe)?\s(?:.*\s)?(?:--test(?=\s|$)|\S*touched-tests\.js\b|(?!-)\S+\.test\.[cm]?js(?=\s|$))/i.test(p)
  || /^(?:\S*[\\/])?cargo(?:\.exe)?\s+(?:\+\S+\s+)?(?:test|nextest)(?=\s|$)/i.test(p)) && !/\s--check\s/.test(p);
const saidIn = (name) => { const re = new RegExp(`(?:^|[\\s;&(])(?:\\$env:)?${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"';&|]+))`, 'i'); return (command) => { const m = re.exec(command); return m ? (m[1] || m[2] || m[3] || '').trim() : ''; }; };
const bugIn = saidIn('BUG'), lapIn = saidIn('LAP');

/** null: let it go in silence; { bug } let it go and write it down; { reason } refuse. */
function decide(command, { pane, dataDir, room, env = process.env }) {
  if (!parts(command).some(isTest)) return null;
  const P = require('./piece.js'), seat = P.letterOf(pane, dataDir), found = P.pieceOf(seat, { dataDir, room, cmd: lapIn(command) });
  if (!P.sized(found, seat, { dataDir, env })) return null;
  const bug = bugIn(command), who = { seat, piece: found.piece, tier: found.tier };
  return bug ? { who, bug } : { who, reason: `test-gate: refused: ${found.piece} is "${found.tier}", so its tests run once, at Harmonia's landing.\nHand on what you have. If you saw a fault, name it in the command: BUG="<what was seen>" ${process.platform === 'win32' ? '($env:BUG = "..."; in PowerShell) ' : ''}before the run. A run for another open piece of yours says LAP=<lap> there.` };
}

function main() {
  const input = JSON.parse(fs.readFileSync(0, 'utf8').replace(/^\uFEFF/, ''));
  if (input.tool_name !== 'Bash' && input.tool_name !== 'PowerShell') return;
  const command = input.tool_input && input.tool_input.command; if (typeof command !== 'string') return;
  const here = require('./here.js'), dataDir = here.dataDir(), d = decide(command, { pane: process.env.CONSONANCE_PANE, dataDir, room: here.room() });
  if (!d) return;
  try { fs.appendFileSync(path.join(dataDir, 'heavy-run.jsonl'), JSON.stringify({ at: new Date().toISOString(), ...d.who, cmd: command.slice(0, 160), lane: 'plain', waited: 0, ran: 0, ended: d.reason ? 'refused' : 'let by', bug: d.bug }) + '\n'); } catch (_) { /* the log never decides */ }
  if (d.reason) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: d.reason } }));
}

if (require.main === module) { try { main(); } catch (_) { /* fails open */ } }
module.exports = { parts, isTest, bugIn, decide };
