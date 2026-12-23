// address-gate.js - THE ADDRESS GATE: a command that holds the signed-in account's e-mail address does not run.
//
// A PreToolUse hook on the tools that run a command (MATCHER below). An address put in a header, a URL or a commit goes out to whoever is at the other
// end and cannot be taken back, and it gets there by one careless command. So the command is read before it runs.
//
// WHERE THE ADDRESS COMES FROM. Claude Code's own account file on this machine (.claude.json in the home, and in CLAUDE_CONFIG_DIR when that is set),
// read at each call. It is written nowhere else: not in this file, not in the refusal, not in the ledger row, which carries no part of the command.
//
// HOW IT IS LOOKED FOR. Anywhere in the command, a here-document's text included, in any case, after what a shell or a server would undo: quotes and
// escapes, a line continuation, two strings joined with +, and a percent, \x or \u code. No word boundary is asked for, since the address can stand
// glued to a flag (-uNAME). A longer address that ends in this one is refused too.
//
// WHEN IT IS NOT KNOWN. Nobody signed in: there is nothing to look for, and every command passes. No file, or one that is there and not readable (of two, either): the address may
// be in the command and this gate could not tell, so a command that holds ANY address is refused, and every other one runs. git@ and noreply@ name nobody.
//
// NOT CAUGHT, and said so: a command that makes the address when it runs (from git's config, a file, a variable or a format, or from another code), and
// what a script it starts sends.
'use strict';

// THE DREAM GATE, the same one every hook here carries (dream-gate.test.js polices it): the gap-dream is an anti-instruction and gets no hooks.
if (process.env.CONSONANCE_DREAM) process.exit(0);

const fs = require('fs');
const os = require('os');
const path = require('path');

const LEDGER = 'address-gate.jsonl';
const MATCHER = '^(Bash|PowerShell|Monitor)$';
const ANY_ADDRESS = /([a-z0-9._%+-]+)@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}/g;
const NOBODY = new Set(['git', 'noreply']);

/** The text as whoever receives it would read it: codes undone, joins and quoting dropped, lower case. */
function plain(text) {
  let s = String(text);
  for (let i = 0; i < 2; i++) s = s.replace(/%([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
  return s.replace(/\\(?:x|u00)([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/[\\`^]\r?\n/g, '').replace(/(["'])\s*\+\s*(["'])/g, '').replace(/["'`\\^]/g, '').toLowerCase();
}

const wait = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
/** The addresses signed in here, or null when that is not known: no file, or any one that is there and cannot be read, whatever the other says. The file is
 * rewritten while sessions run, so a bad read is tried again. */
function accounts(env = process.env) {
  const files = [...new Set([env.CLAUDE_CONFIG_DIR, env.USERPROFILE || os.homedir()].filter(Boolean).map((d) => path.join(d, '.claude.json')))];
  let known = false, unread = false; const found = [];
  for (const f of files) {
    let bad = false;
    for (let i = 0; i < 4; i++) {
      if (i) wait(40);
      let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { bad = e.code !== 'ENOENT'; continue; }   // missing, or half written
      bad = !j || typeof j !== 'object' || Array.isArray(j);
      if (bad) break;
      known = true;
      const a = j.oauthAccount && j.oauthAccount.emailAddress;
      if (typeof a === 'string' && a.includes('@')) found.push(a.trim());
      break;
    }
    unread = unread || bad;
  }
  return known && !unread ? found : null;
}

/** 'allow', 'deny' (it holds the account's address), or 'deny-unknown' (it holds an address, and whose could not be read). */
function decide(command, env = process.env) {
  const text = plain(command);
  if (!text.includes('@')) return 'allow';
  const mine = accounts(env);
  if (mine === null) return [...text.matchAll(ANY_ADDRESS)].some((m) => !NOBODY.has(m[1])) ? 'deny-unknown' : 'allow';
  return mine.some((a) => text.includes(plain(a))) ? 'deny' : 'allow';
}

const REASON = {
  deny: 'command refused (the address gate): it holds the e-mail address of the account signed in on this machine, and it did not run. The address is not shown here. '
    + 'Take it out and run the command again: a generic client name does for a User-Agent, and git already knows who commits. If a service really needs it, ask the user first.',
  'deny-unknown': 'command refused (the address gate): it holds an e-mail address, and the account file on this machine (.claude.json) could not be read, so whether it is the account\'s own is not known. '
    + 'It did not run. Take the address out, or run it again once the file can be read.',
};

function record(row) {
  try {
    const dir = require('./here.js').dataDir();
    fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, LEDGER), JSON.stringify({ t: new Date().toISOString(), seat: (process.env.CONSONANCE_PANE || '').trim() || null, ...row }) + '\n');
  } catch (_) { /* a refusal stands without its row */ }
}
function main() {
  const raw = fs.readFileSync(0, 'utf8');
  let call = null; try { call = JSON.parse(raw); } catch (_) { /* read as text below */ }
  if (call && !new RegExp(MATCHER).test(String(call.tool_name))) return;
  const command = call ? call.tool_input && call.tool_input.command : raw;
  const decision = decide(typeof command === 'string' ? command : JSON.stringify(command === undefined ? call.tool_input || '' : command));
  if (decision === 'allow') return;
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: REASON[decision] } }));
  record({ session: (call && call.session_id) || null, tool: (call && call.tool_name) || null, decision });
}

module.exports = { MATCHER, LEDGER, plain, accounts, decide };

// An error of its own refuses: exit 2 is Claude Code's blocking error.
if (require.main === module) { try { main(); } catch (e) { process.stderr.write(`command refused (the address gate): the gate itself failed (${e.code || e.name}), so the command was not read.\n`); process.exitCode = 2; } }
