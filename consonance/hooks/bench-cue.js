// bench-cue.js: the bench shelf speaks up when a seat writes a new script in a scratch folder.
//
// WHY. The same small scripts were written again in folder after folder while a bench for the purpose stood on the shelf, and one line at the wake
// had faded by the time it mattered. So the cue comes when the script is born.
//
// A PostToolUse hook on Write, Bash and PowerShell. A NEW .js .mjs .cjs .ps1 or .py under the scratch root (scratch.js; rootFor below) and in no git
// worktree gets the writing seat one line, as `additionalContext`: the benches nearest to the file's name and head, or that none fits and to make
// one. Once per folder per session. The tool has already run, so nothing here can refuse or change a write; a fault is silence with a row.
//
// NEW. Write says so itself: tool_response.type is "create" or "update". The shells say nothing, so the script is taken out of the command (a
// redirect, tee, Set-Content, Out-File and their kind; never cp or mv) and counts when it was born while the command ran: writing over a file keeps
// its birth time. Not seen: a file a program writes itself, a path built by a command, and a command that failed (no PostToolUse follows it).
//
// ITS LOG IS ITS MEMORY: <data>/bench-cue.jsonl, a row per cue and a row per fault. A cue's row goes in first and is read back, and only the first
// row for a folder and session speaks, so two scripts written side by side get one line. A log that cannot be written is silence.
//
// It searches in its own process and leaves no search in the shelf's uses.jsonl: nobody asked, and a miss there is read as a seat's.
'use strict';

if (process.env.CONSONANCE_DREAM) process.exit(0);   // THE DREAM GATE (dream-gate.test.js)

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const LEDGER = 'bench-cue.jsonl';
const SCRIPT = /\.(?:[mc]?js|ps1|py)$/i;
const SHOW = 2, HEAD_BYTES = 2000, HEAD_CHARS = 200, USE_CHARS = 160;
const SLACK_MS = 5000, UNTIMED_MS = 60000;   // a shell file's age: the command's own duration and this slack, or a minute when no duration is given
// How near is near, in bench.js rank()'s score. NAME: one word of a card's own wording that most cards do not share. HEAD: four words of the first
// comment at least, because a sentence of plain prose shares two or three with any card.
const NAME_SCORE = 3.2, HEAD_SCORE = 12, HEAD_HITS = 4;
// Names the room gives its picture scripts, which no card says in those words.
const PICTURE = /^(?:shoot|shots?|snap|look|eyes?|views?|cam|camera)\d*$/i;

const win = process.platform === 'win32';
const dataDir = () => require('./here.js').dataDir();
function record(row) { fs.appendFileSync(path.join(dataDir(), LEDGER), JSON.stringify({ t: new Date().toISOString(), ...row }) + '\n'); }
function fault(e, payload) { try { record({ fault: String((e && e.message) || e).split('\n')[0], session: payload && payload.session_id, tool: payload && payload.tool_name }); } catch (_) { /* nowhere to say it */ } }

// ---- which scripts a shell command wrote ----
const WORD = String.raw`((?:"[^"\n]*"|'[^'\n]*'|[^\s;|&<>()"'])+)`;
const STEP = new RegExp([
  String.raw`(?:^|[;&|({\n])\s*(?:cd|pushd|Set-Location|sl)\s+(?:-(?:Literal)?Path\s+)?` + WORD,   // 1: the folder it moves to
  String.raw`(?:^|[\s;&|({])\$?([A-Za-z_]\w*)\s*=\s*` + WORD,                                     // 2, 3: a variable and its value
  String.raw`(?<![=\-<>&\d])>{1,2}\|?\s*` + WORD,                                                 // 4: a redirect
  String.raw`\btee\s+(?:-a\s+)?` + WORD,                                                          // 5
  String.raw`\b(?:Set-Content|Add-Content|Out-File|Tee-Object|New-Item)\b([^|;\n]*)`,             // 6: the rest of the statement
  String.raw`\bWriteAll(?:Text|Lines|Bytes)\(\s*` + WORD,                                         // 7
].join('|'), 'gi');
/** The command without the text it feeds to files: that text is not a command, and an arrow function in it is not a redirect. */
const bare = (command) => command
  .replace(/@(['"])[ \t]*\r?\n[\s\S]*?\n\1@/g, "''")
  .replace(/(?<!<)<<-?[ \t]*(['"]?)([A-Za-z_]\w*)\1([^\n]*)\n(?:[\s\S]*?\n)??[ \t]*\2(?=[ \t\r]*(?:\n|$))/g, '$3');
/** A word of a command as a path: quotes off, variables in. null when one of them is not known. */
function plain(word, vars) {
  let known = true;
  let s = word.replace(/["']/g, '').replace(/\$\{?(env:)?(\w+)\}?/gi, (_, env, name) => {
    const v = (env ? undefined : vars.get(name)) ?? process.env[name];
    if (v === undefined) known = false;
    return v;
  });
  if (!known || !s || /[`$]/.test(s)) return null;
  if (/^~(?=[\\/]|$)/.test(s)) s = os.homedir() + s.slice(1);
  return win ? s.replace(/^\/([a-z])(?=\/|$)/i, '$1:') : s;   // Git Bash's name for a drive
}
/** The script files a command names as written, as full paths; whether they are there is not asked. */
function writtenBy(command, cwd) {
  const vars = new Map(), found = [];
  let at = cwd;
  const add = (word) => {
    const p = plain(word, vars);
    if (p && SCRIPT.test(p)) found.push(path.resolve(at, p), path.resolve(cwd, p));   // cwd too: it may already be the folder a cd went to
  };
  for (const m of bare(command).matchAll(STEP)) {
    if (m[1]) { const d = plain(m[1], vars); if (d) at = path.resolve(at, d); }
    else if (m[2]) { const v = plain(m[3], vars); if (v === null) vars.delete(m[2]); else vars.set(m[2], v); }
    else if (m[6] !== undefined) for (const w of m[6].matchAll(new RegExp(WORD, 'g'))) add(w[1]);
    else add(m[4] || m[5] || m[7]);
  }
  return [...new Set(found)];
}
/** Was this file made while the command ran? */
function born(file, payload, now = Date.now()) {
  const took = Number.isFinite(payload.duration_ms) ? payload.duration_ms : UNTIMED_MS;
  try { const s = fs.statSync(file); return s.isFile() && now - s.birthtimeMs <= took + SLACK_MS; } catch (_) { return false; }
}

/** The new scripts this call made. Throws when a Write's reply does not say whether the file is new. */
function newScripts(payload) {
  const input = payload.tool_input || {}, cwd = payload.cwd || process.cwd();
  if (payload.tool_name === 'Write') {
    if (!SCRIPT.test(input.file_path || '')) return [];
    const type = payload.tool_response && payload.tool_response.type;
    if (type !== 'create' && type !== 'update') throw new Error('the Write reply does not say create or update');
    return type === 'create' ? [path.resolve(cwd, input.file_path)] : [];
  }
  if (payload.tool_name !== 'Bash' && payload.tool_name !== 'PowerShell') return [];
  return typeof input.command === 'string' ? writtenBy(input.command, cwd).filter((f) => born(f, payload)) : [];
}

/** The scratch root this file is under, or null. The helper's root, else the folder of the helper's conventional name at the top of the file's
 *  drive: a machine whose settings name no scratch_dir has the temp folder for its root, and its seats still work in that one. */
function rootFor(file, root) {
  const under = (r) => { const rel = path.relative(r, file); return rel && !/^\.\.(?:[\\/]|$)/.test(rel) && !path.isAbsolute(rel); };
  return [root, path.join(path.parse(file).root, require('../tools/scratch.js').DEFAULT_DRIVE_DIR)].find(under) || null;
}
/** Under a scratch root, with no .git in its folder or any folder above it up to that root. */
function loose(file, helperRoot) {
  const root = rootFor(file, helperRoot);
  if (!root) return false;
  for (let d = path.dirname(file); ; d = path.dirname(d)) {
    if (fs.existsSync(path.join(d, '.git'))) return false;
    if (!path.relative(root, d)) return true;
  }
}

// ---- the shelf ----
function shelfFile() {
  const room = require('./here.js').room();
  const places = [path.join(__dirname, '..'), room && path.join(room, 'consonance')].filter(Boolean).map((d) => path.join(d, 'benches', 'bench.js'));   // the repository's own, then the main checkout's
  const file = places.find((p) => fs.existsSync(p));
  if (!file) throw new Error('no bench.js at ' + places.join(' or ') + (room ? '' : '; room_path names no repository'));
  return file;
}
/** The first comment of a file, without the paths in it. */
function firstComment(file) {
  const fd = fs.openSync(file, 'r');
  try {
    const b = Buffer.alloc(HEAD_BYTES), text = b.toString('utf8', 0, fs.readSync(fd, b, 0, HEAD_BYTES, 0));
    const m = /^[ \t]*(?:\/\/|\/\*|#(?!!)|<#|""")(.*(?:\r?\n[ \t]*(?:\/\/|\*|#).*)*)/m.exec(text);
    return m ? m[1].replace(/\S*[\\/]\S*/g, ' ').trim().slice(0, HEAD_CHARS) : '';
  } finally { fs.closeSync(fd); }
}
/** The nearest benches, best first: by the file's name when that says enough, else by its first comment. */
function nearest(bench, file) {
  const cards = bench.readCards();
  const words = path.basename(file).replace(SCRIPT, '').replace(/([a-z])([A-Z])/g, '$1 $2').split(/[^A-Za-z0-9]+/);
  if (words.some((w) => PICTURE.test(w))) words.push('picture', 'screenshot');
  const named = bench.rank(cards, words.join(' ')).filter((r) => r.score >= NAME_SCORE);
  const near = named.length ? named : bench.rank(cards, firstComment(file)).filter((r) => r.hit >= HEAD_HITS && r.score >= HEAD_SCORE);
  return near.slice(0, SHOW).map((r) => r.card);
}
function line(file, cards, shelf) {
  const tool = 'node "' + shelf.replace(/\\/g, '/') + '"', start = '[bench cue] ' + path.basename(file) + ' is a new script in a scratch folder. ';
  if (!cards.length) return start + 'On the bench shelf none fits: make the bench if this will be needed again: ' + tool + ' new <group>/<name>';
  const said = cards.map((c) => c.group + '/' + c.name + ' (' + String(c.use_when).replace(/\s+/g, ' ').slice(0, USE_CHARS) + ')').join('; ');
  return start + 'Nearest on the bench shelf: ' + said + ' Its settings: ' + tool + ' show ' + cards[0].name + '. If none fits, make the bench: the same tool, new <group>/<name>.';
}

// ---- once per folder per session ----
const folderOf = (file) => { const d = path.dirname(file).replace(/\\/g, '/'); return win ? d.toLowerCase() : d; };
function firstCue(session, folder) {
  let text; try { text = fs.readFileSync(path.join(dataDir(), LEDGER), 'utf8'); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
  for (const l of text.split('\n')) {
    if (!l.includes(session)) continue;
    let r; try { r = JSON.parse(l); } catch (_) { continue; }
    if (r.session === session && r.folder === folder) return r;
  }
  return null;
}

/** The line for this call, or null. */
function cue(payload) {
  const made = newScripts(payload);
  if (!made.length) return null;
  const root = require('../tools/scratch.js').scratchRoot();   // a literal, so install.ps1's require check sees it
  const session = String(payload.session_id || '');
  const file = made.find((f) => loose(f, root) && !firstCue(session, folderOf(f)));
  if (!file) return null;
  if (!session) throw new Error('the call names no session');
  const shelf = shelfFile(), cards = nearest(require(shelf), file), folder = folderOf(file), id = crypto.randomUUID();
  record({ id, session, folder, file: path.basename(file), offered: cards.map((c) => c.group + '/' + c.name) });
  return firstCue(session, folder).id === id ? line(file, cards, shelf) : null;
}

function main() {
  let payload;
  try {
    payload = JSON.parse(fs.readFileSync(0, 'utf8'));
    const said = cue(payload);
    if (said) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: said } }));
  } catch (e) { fault(e, payload); }
}

if (require.main === module) { try { main(); } catch (_) { /* fail OPEN */ } process.exit(0); }

module.exports = { writtenBy, born, rootFor };
