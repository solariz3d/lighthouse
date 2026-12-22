'use strict';
// LEADS-LOCK: a PreToolUse hook that keeps a builder out of its lap's leads file until the builder's own read is written.
//
// WHY: a leads file (exo_memory/loop/leads_<lap>…md) holds what the seats that planned the work suspect. A builder that hears that first looks
// less for itself, and telling it to look first does not reliably help. So the order is held here: own read, then the leads.
//
// WHO: a lettered committee pane only (reread-guard.js's rule: CONSONANCE_PANE names a seat in <data>/letters.json with a letter, and it is
// none of the four fixed seats). Every other seat passes at once.
//
// WHOSE READ: the lap's graph says. A pane's pieces are the graph nodes with its letter whose graph or packet carries the leads file's lap;
// a piece's read is the read_… file in that node's `allow`, else read_<lap>_<node>_<date>.md beside the leads. It counts when it is in any
// checkout of the repository and is not blank. A pane's name for the lap is not enough (one pane can hold two pieces of it), nor is the
// packet's name (several pieces can share one). A piece that has handed back is done: it holds nothing any more.
//   no piece in that lap        passes: another lap's guesses, or an old one's
//   a lap that no graph names   refused by name until read_<lap>_<LETTER>_<date>.md is there, so a misnamed file cannot turn the lock off
//   a file named for another piece   refused by name like any other, and not held against a search: a builder with no leads of its own owes nothing
//
// WHAT COUNTS AS OPENING IT:
//   Read                 the file, in any folder
//   Bash / PowerShell    a command that names it (or a glob that matches it) and can show it. Listing, testing, staging or committing it,
//                        a search for its name, and text that mentions it (a quoted message, a here-document) are not.
//   Grep, grep -r, rg, git grep, and a listing piped into a reader   a search that prints lines and starts at or above the folder, unless its
//                        globs leave the file out; a wide glob (all .md files) counts as one. Held only for a pane whose own piece is waiting;
//                        the refusal gives the flag.
// A HELPER (agent_id) may not open it by name while the seat's piece is open, even after the seat's read: a helper's answer is its last
// message, so any time it can open the file is before its answer.
//
// HONEST LIMIT: it reads words. It does not see a script file that opens the leads, `git show <commit>` or `git log -p` with no path, or
// a path built at run time. And a read that exists is not proof that anyone looked.
//
// FAILS OPEN: any error of its own lets the call through, with a row in <data>/leads-lock.jsonl saying why. It always exits 0.
// LEDGER: that file also gets a row per refusal and per opening after the own read.

// THE DREAM GATE, the same one every hook here carries (dream-gate.test.js polices it): the gap-dream is an anti-instruction and gets no hooks.
if (process.env.CONSONANCE_DREAM) process.exit(0);

const fs = require('fs');
const os = require('os');
const path = require('path');

const MATCHER = '^(Read|Grep|Bash|PowerShell)$';
const LEDGER = 'leads-lock.jsonl';
const LOOP = 'exo_memory/loop';
const FIXED_SEATS = new Set([
  '0c0c0c0a-0000-4000-8000-000000000a01',   // MAIN (main.rs MAIN_SID)
  '0c0c0c0b-0000-4000-8000-00000000115b',   // the librarian (LIBRARIAN_SID)
  '3d000000-0000-4000-8000-000000003d00',   // the Third Place (THIRD_PLACE_SID)
  '4a000000-0000-4000-8000-0000004a4a01',   // Harmonia (HARMONIA_SID)
]);
const LETTER = /^[A-Z]\d{0,2}$/;
const NAME = /leads_[a-z]\d+[a-z0-9]*(?:_[\w.-]*)?\.md/gi;   // a lap is a letter and a number, so leads_from_sales.md is not one
const lapOf = (leads) => /^leads_([a-z]\d+[a-z0-9]*)/.exec(leads)[1];
const sameLap = (a, b) => !!a && String(a).toLowerCase().replace(/r\d+$/, '') === b.replace(/r\d+$/, '');   // l12r2 is lap l12, worked again

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const slash = (p) => String(p).replace(/\\/g, '/');
const baseOf = (p) => slash(p).split('/').pop();

const dataDir = (env) => require('./here.js').dataDir(env);
/** The room's checkout, as dispatch-gate.js resolves it. Throws when there is none: that is this hook's error, not a pass. */
function roomDir(env) {
  if ((env.FERRY_REPO || '').trim()) return env.FERRY_REPO.trim();
  const room = require('./here.js').text('room_path');
  if (room) return path.dirname(path.dirname(room));
  throw new Error('no room: set FERRY_REPO, or room_path in ~/.consonance.json');
}
function record(dir, row) {
  try { fs.mkdirSync(dir, { recursive: true }); fs.appendFileSync(path.join(dir, LEDGER), JSON.stringify({ t: new Date().toISOString(), ...row }) + '\n'); } catch (_) { /* bookkeeping must not break a turn */ }
}

// ---- Whose read ----

/** Every checkout of the room's repository: its own folder, then each registered worktree's. */
function checkouts(room) {
  let git = path.join(room, '.git'), names;
  try { if (fs.statSync(git).isFile()) git = path.resolve(room, fs.readFileSync(git, 'utf8').replace(/^gitdir:\s*/, '').trim(), '..', '..'); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  try { names = fs.readdirSync(path.join(git, 'worktrees')); } catch (e) { if (e.code !== 'ENOENT') throw e; names = []; }
  const out = [room];
  for (const n of names) try { out.push(path.dirname(fs.readFileSync(path.join(git, 'worktrees', n, 'gitdir'), 'utf8').trim())); } catch (_) { /* a worktree being removed */ }
  return out;
}

const once = (fn) => { let got; return () => (got = got || { v: fn() }).v; };
/** What the room holds, each part read once per call and only when asked for: every graph file, and every checkout's folder. */
function roomOf(room) {
  const there = new Map();
  const r = {
    graphs: once(() => fs.readdirSync(path.join(room, LOOP)).filter((x) => /^graph_.*\.json$/i.test(x)).map((f) => {
      const text = fs.readFileSync(path.join(room, LOOP, f), 'utf8');
      return { f, low: text.toLowerCase(), nodes: once(() => { const g = JSON.parse(text.replace(/^\uFEFF/, '')); return g.nodes.map((n) => ({ ...n, lap: g.lap, pane: n.pane, allow: (n.allow || []).map(slash) })); }) };
    })),
    roots: once(() => checkouts(room)),
    has: (rel) => { if (!there.has(rel)) there.set(rel, !!rel && r.roots().some((d) => fs.existsSync(path.join(d, rel)))); return there.get(rel); },
  };
  return r;
}

/** The pieces a pane has in a lap: { known: a graph names the lap, mine: [{ read, handback }], others: the file is named for a piece that is not
 *  the pane's }. A graph that names the lap and cannot be read is passed over when another gives the pane its piece, and is this hook's error
 *  when none does. */
function piecesOf(room, letter, leads) {
  const lap = lapOf(leads), date = (/\d{4}-\d\d-\d\d/.exec(leads) || [])[0];
  const named = (l, id) => `${LOOP}/read_${l}_${id}${date ? `_${date}` : ''}.md`;
  const tokenOf = (rel) => ((/^[a-z]+_([a-z0-9]+)_/i.exec(baseOf(rel || '')) || [])[1] || '').toLowerCase();
  const mine = [], ids = { mine: new Set(), others: new Set() };
  let known = false, bad = null;
  for (const g of room.graphs()) {
    if (!g.low.includes(lap.replace(/r\d+$/, ''))) continue;
    try {
      for (const n of g.nodes()) {
        const packet = tokenOf(n.packet);
        if (!sameLap(n.lap, lap) && !sameLap(packet, lap)) continue;
        known = true;
        const own = String(n.pane).toUpperCase() === letter;
        ids[own ? 'mine' : 'others'].add(String(n.id).toLowerCase());
        if (!own) continue;
        const listed = n.allow.find((a) => /^read_[^*?]*\.md$/i.test(baseOf(a)) && sameLap(tokenOf(a), lap));
        mine.push({ read: listed || named(sameLap(packet, lap) ? packet : lap, n.id), handback: n.handback });
      }
    } catch (e) { bad = new Error(`${g.f}: ${e.message}`); }
  }
  if (bad && !mine.length) throw bad;
  const piece = leads.slice(`leads_${lap}_`.length).replace(/(^|_)\d{4}-\d\d-\d\d.*$|\.md$/, '');
  return { known, others: ids.others.has(piece) && !ids.mine.has(piece), mine: known ? mine : [{ read: named(lap, letter), handback: null }] };
}

/** Where a pane stands with a leads file: 'free' (no open piece in its lap), 'read' (its own read is there), or 'held', with the reads owed. */
function standing(room, letter, leads) {
  const { known, others, mine } = piecesOf(room, letter, leads);
  const open = mine.filter((p) => !room.has(p.handback));
  if (!open.length) return { state: 'free', known, others, reads: [] };
  let blank = false;
  for (const p of open) for (const d of room.roots()) {
    let text; try { text = fs.readFileSync(path.join(d, p.read), 'utf8'); } catch (e) { if (e.code === 'ENOENT' || e.code === 'ENOTDIR') continue; throw e; }
    if (text.trim()) return { state: 'read', known, others, reads: [p.read] };
    blank = true;
  }
  return { state: 'held', known, others, reads: open.map((p) => p.read), blank };
}

// ---- What a call opens ----

/** A file-name glob as an anchored, case-blind RegExp. Throws when it will not compile. */
function globRx(g) {
  let s = '', depth = 0;
  for (let i = 0; i < g.length; i++) {
    const c = g[i], close = c === '[' ? g.indexOf(']', i + 2) : -1;
    if (c === '*') s += '.*';
    else if (c === '?') s += '.';
    else if (close > 0) { s += '[' + g.slice(i + 1, close).replace(/^!/, '^').replace(/\\/g, '\\\\') + ']'; i = close; }
    else if (c === '{') { s += '(?:'; depth++; }
    else if (c === '}' && depth) { s += ')'; depth--; }
    else if (c === ',' && depth) s += '|';
    else s += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${s}$`, 'i');
}
const globHits = (g, name) => { try { return globRx(baseOf(g)).test(name); } catch (_) { return false; } };   // a glob no engine takes matches nothing

/** A path as the command means it: Git Bash's /c/… put back to a drive, relative to `cwd`; null when a variable hides it. */
function resolveIn(cwd, p) {
  if (/[$`]/.test(p) || (!cwd && !path.isAbsolute(p))) return null;
  const q = process.platform === 'win32' ? p.replace(/^\/([a-z])(?=\/|$)/i, '$1:/') : p;
  return path.resolve(cwd || '/', q.replace(/^~(?=[\\/]|$)/, () => slash(os.homedir())));
}
const isLoop = (dir) => !!dir && slash(dir).toLowerCase().endsWith('/' + LOOP);
/** The loop folder a walk from `dir` reaches, or null. */
function loopUnder(dir) {
  if (!dir || isLoop(dir)) return dir || null;
  const sub = path.join(dir, /\/exo_memory$/i.test(slash(dir)) ? 'loop' : LOOP);
  return fs.existsSync(sub) ? sub : null;
}

/** The leads files a piece of text names: spelled out anywhere in it, or matched by a leads_… glob. What a wider glob takes in goes to
 *  `ctx.wide`, as a search's do. */
function namesIn(text, ctx) {
  const out = (text.match(NAME) || []).map((n) => n.toLowerCase());
  if (out.length || !/[*?[{]/.test(text) || /\s/.test(text)) return out;
  const p = slash(text), glob = baseOf(p), dir = p.slice(0, p.length - glob.length), at = resolveIn(ctx.cwd, dir.split('/**')[0] || '.');
  const folder = isLoop(at) ? at : dir.includes('**') ? loopUnder(at) : null;
  const asked = /^\{?leads/i.test(glob);
  if (!folder && !asked && !/(^|\/)exo_memory\/loop\/$/i.test(dir)) return out;
  const hits = ctx.leads(folder).filter((n) => globHits(glob, n));
  if (asked) return hits;
  ctx.wide.push(...hits);
  return out;
}
/** The same for one word of a command. A word with spaces in it is prose (a message, a note), unless it is a path that ends on the file. */
const wordNames = (w, ctx) => (/\s/.test(w.t) && !/^(?:[a-z]:|[\\/~$.])[^\n]*[\\/]leads_[\w.-]*\.md$/i.test(w.t) ? [] : namesIn(w.t, ctx));
/** Every leads file the words of a command name, whatever the command does with them. */
const mentions = (text, ps, ctx, depth = 3) => (depth <= 0 ? namesIn(text, ctx)
  : parse(text, ps).flat().flatMap((g) => [...g.words, ...g.input].flatMap((w) => [...wordNames(w, ctx), ...w.subs.flatMap((x) => mentions(x, ps, ctx, depth - 1))])));

/** The index just past the `)` that closes a `(` whose inside starts at `i`; quotes and a here-document's lines are skipped over. */
function pastSub(s, i, esc) {
  for (let depth = 1; i < s.length; i++) {
    const c = s[i], doc = c === '<' && /^<<-?\s*(['"]?)([A-Za-z_]\w*)\1/.exec(s.slice(i));
    if (doc) { const end = new RegExp(`\\n[\\t ]*${doc[2]}(?=\\s|\\)|$)`).exec(s.slice(i)); if (!end) return s.length; i += end.index + end[0].length - 1; continue; }
    if (c === esc) { i++; continue; }
    if (c === "'" || c === '"') { const j = s.indexOf(c, i + 1); if (j < 0) return s.length; i = j; continue; }
    if (c === '(') depth++;
    if (c === ')' && --depth === 0) return i + 1;
  }
  return s.length;
}

/** A command as pipelines of segments. A segment: { words: [{ t: its text, subs: the $(…) in it (in PowerShell
 *  any (…)), q: it starts with a quote }], input: [`<` files], here: [`<<<` words], body: a here-document, call: PowerShell's & came before it }. */
function parse(cmd, ps) {
  const esc = ps ? '`' : '\\', pipes = [], docs = [];
  let pipe, seg, w = null, into = null;
  const word = () => { if (w && into !== 'out') (into ? seg[into] : seg.words).push(w); if (w) into = null; w = null; };
  const add = (t, q = false) => { w = w || { t: '', subs: [], q }; w.t += t; };
  const next = (fresh) => { if (seg) word(); into = null; seg = { words: [], input: [], here: [], body: '', call: false }; if (fresh) pipes.push(pipe = []); pipe.push(seg); };
  next(true);
  for (let i = 0; i < cmd.length; i++) {
    const c = cmd[i], rest = cmd.slice(i, i + 80);
    let m;
    const sub = (skip = cmd[i] === '`' ? 1 : 2) => { const end = cmd[i] === '`' ? (cmd.indexOf('`', i + 1) + 1 || cmd.length) : pastSub(cmd, i + skip, esc); add(''); w.subs.push(cmd.slice(i + skip, end - 1)); i = end - 1; };
    const isSub = () => cmd.startsWith('$(', i) || (!ps && cmd[i] === '`');
    if (ps && !w && (m = /^@(['"])\r?\n/.exec(rest))) { const end = cmd.indexOf(`\n${m[1]}@`, i + 2); add(cmd.slice(i + m[0].length, end < 0 ? cmd.length : end), true); i = end < 0 ? cmd.length : end + 2; continue; }
    if (c === "'") { const end = cmd.indexOf("'", i + 1); add(cmd.slice(i + 1, end < 0 ? cmd.length : end), true); i = end < 0 ? cmd.length : end; continue; }
    if (c === '"') {
      add('', true);
      for (i++; i < cmd.length && cmd[i] !== '"'; i++) { if (cmd[i] === esc && i + 1 < cmd.length) { add(cmd[++i]); continue; } if (isSub()) { sub(); continue; } add(cmd[i]); }
      continue;
    }
    if (isSub()) { sub(); continue; }
    if (ps && c === '(') { sub(1); continue; }
    if (c === esc && i + 1 < cmd.length) { const n = cmd[++i]; if (n === '\n') word(); else if (n !== '\r') add(ps ? n : c + n); continue; }
    if (c === '#' && !w) { while (i + 1 < cmd.length && cmd[i + 1] !== '\n') i++; continue; }
    if (!ps && (m = /^<<-?\s*(['"]?)([A-Za-z_]\w*)\1/.exec(rest))) { word(); docs.push({ end: m[2], seg }); i += m[0].length - 1; continue; }
    if ((m = /^(?:\d|&|\*)?>>?(?:&\d|\|)?/.exec(rest)) && (c === '>' || !w)) { word(); into = /&\d$/.test(m[0]) ? null : 'out'; i += m[0].length - 1; continue; }
    if (c === '<') { word(); into = 'input'; while (cmd[i + 1] === '<') { into = 'here'; i++; } if (cmd[i + 1] === '(') { i++; sub(1); } continue; }
    if (c === '\n' && docs.length) {
      let at = i + 1;
      for (const d of docs.splice(0)) for (;;) {
        const nl = cmd.indexOf('\n', at), line = cmd.slice(at, nl < 0 ? cmd.length : nl);
        at = nl < 0 ? cmd.length : nl + 1;
        if (line.trim() === d.end || at >= cmd.length) { if (line.trim() !== d.end) d.seg.body += line; break; }
        d.seg.body += line + '\n';
      }
      i = at - 1; next(true); continue;
    }
    if (/\s/.test(c) && c !== '\n') { word(); continue; }
    if (c === '|' && cmd[i + 1] !== '|') { next(false); continue; }
    if (c === '\n' || c === ';' || c === '|' || c === '&' || c === '(' || c === ')') { while (/[|&]/.test(c) && cmd[i + 1] === c) i++; next(true); seg.call = ps && c === '&'; continue; }
    add(c);
  }
  word();
  return pipes.map((p) => p.filter((g) => g.words.length || g.input.length)).filter((p) => p.length);
}

const LEAD = new Set(['do', 'then', 'else', 'elif', 'if', 'while', 'until', '!', 'time', '{', '}', 'command', 'builtin']);
// Commands that never print what is in a file they are given. Anything else that names the leads file can show it.
const QUIET = new Set(['ls', 'dir', 'gci', 'get-childitem', 'gi', 'get-item', 'echo', 'printf', 'write-output', 'write-host', 'test', '[', '[[', 'test-path', 'stat',
  'touch', 'rm', 'ri', 'del', 'remove-item', 'mkdir', 'basename', 'dirname', 'realpath', 'readlink', 'resolve-path', 'split-path', 'wc', 'du', 'file', 'md5sum',
  'sha1sum', 'sha256sum', 'get-filehash', 'cd', 'pushd', 'set-location', 'find', 'where-object', 'where', '?', 'select-object', 'select', 'tee', 'tee-object',
  'set-content', 'sc', 'add-content', 'ac', 'out-file', 'new-item', 'ni']);
const QUIET_GIT = new Set(['add', 'commit', 'status', 'rm', 'restore', 'checkout', 'ls-files', 'ls-tree', 'check-ignore', 'rev-parse', 'hash-object', 'push', 'fetch']);
const SHELL = /^(bash|sh|zsh|pwsh|powershell)$/;
const INTERP = /^(node|python[\d.]*|py|perl|ruby|deno|bun|eval|iex|invoke-expression|cmd)$/;
const CODE_FLAG = /^(-[a-z]*[ecp]|--eval|--print|-command|\/c)$/i;
const SEARCH = /^(e?grep|fgrep|rg|select-string|sls)$/;
const READS_PS = /(^|[\s{;(])(get-content|gc|cat|type|select-string|sls)\b|readall/i;
// The flags whose value is the next word, for each search.
const VALUED = {
  rg: /^(-[efmABCgtTMjdrE]|--(regexp|file|max-count|i?glob|type|type-not|type-add|(after-|before-)?context|colors?|sortr?|threads|max-(columns|depth|filesize)|encoding|replace|engine|ignore-file|pre|pre-glob|[a-z-]*separator))$/,
  ps: /^-(pattern|path|literalpath|context|encoding|include|exclude|filter|culture|depth)$/i,
  grep: /^(-[efmABCdD]|--(regexp|file|max-count|include|exclude|exclude-dir|(after-|before-)?context|label|binary-files|devices|directories|max-depth|threads))$/,
};
const LEAVE_OUT = { rg: "-g '!leads_*'", git: "-- ':!*leads_*'", grep: "--exclude='leads_*'", gci: "-Exclude 'leads_*' on Get-ChildItem", find: "! -name 'leads_*'", ls: 'a narrower path' };

/** A search's words: { files, globs: [patterns, `!` for a left-out one], types, lines: it prints matching lines, deep: it walks folders }. */
function searchOf(cmd, args) {
  const ps = /^(select-string|sls)$/.test(cmd), valued = VALUED[ps ? 'ps' : cmd === 'rg' ? 'rg' : 'grep'];
  const r = { files: [], globs: [], types: [], lines: true, deep: /^(rg|git)$/.test(cmd) };
  const at = args.findIndex((a) => a.t === '--'), rest = [];
  let pattern = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i].t;
    if (i === at) continue;
    if ((at >= 0 && i > at) || !a.startsWith('-') || a === '-') { rest.push(args[i]); continue; }
    let [flag, val] = a.startsWith('--') && a.includes('=') ? [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)] : [a, null];
    if (val === null && cmd === 'rg' && /^-[gt]./.test(a)) [flag, val] = [a.slice(0, 2), a.slice(2)];
    if (val === null && valued.test(a)) { const v = args[++i]; val = v ? v.t : ''; if (/^-(literal)?path$/i.test(a) && v) r.files.push(v); }
    if (/^(-e|-f|--regexp|--file)$/.test(flag) || /^-pattern$/i.test(flag)) pattern = true;
    if (val !== null && /^(-g|--i?glob|--include|-include)$/i.test(flag)) r.globs.push(val);
    if (val !== null && /^(--exclude(-dir)?|-exclude)$/i.test(flag)) r.globs.push('!' + val);
    if (/^(-t|--type)$/.test(flag)) r.types.push(val);
    if (val !== null || ps) continue;
    if (/^--(files-with(out)?-match(es)?|files|count|quiet|name-only)$/.test(flag) || /^-[a-zA-Z]*[lcq]/.test(flag) || (cmd !== 'rg' && /^-[a-zA-Z]*L/.test(flag))) r.lines = false;
    if (flag === '--files') pattern = true;
    if (flag === '--recursive' || /^-[a-zA-Z]*[rR]/.test(flag)) r.deep = true;
  }
  if (!pattern) rest.shift();
  if (cmd === 'git') pathspecs(rest, r); else r.files.push(...rest);
  return r;
}
/** git's path arguments: `:!x` leaves x out, and a glob reaches down from its folder. */
function pathspecs(rest, r) {
  for (const f of rest) {
    const x = /^:(?:!|\^|\(exclude\))(.*)$/.exec(f.t), glob = baseOf(f.t);
    if (x) r.globs.push('!' + x[1]);
    else if (/[*?[]/.test(glob)) { r.globs.push(glob); r.files.push({ ...f, t: slash(f.t).slice(0, -glob.length) || '.' }); } else r.files.push(f);
  }
}
/** A listing's words, as searchOf gives a search's; null when the command lists nothing. */
function listingOf(name, verb, args) {
  const r = { files: [], globs: [], types: [], deep: false, how: 'ls' };
  if (name === 'git' && verb === 'ls-files') { pathspecs(args.filter((a) => !a.t.startsWith('-')), r); return { ...r, deep: true, how: 'git' }; }
  if (name === 'find') {
    const k = args.findIndex((a) => /^[-(!]/.test(a.t));
    r.files = k < 0 ? args : args.slice(0, k);
    args.forEach((a, i) => { if (/^-i?name$/.test(a.t) && args[i + 1]) r.globs.push((/^(!|-not)$/.test((args[i - 1] || {}).t) ? '!' : '') + args[i + 1].t); });
    return { ...r, deep: true, how: 'find' };
  }
  if (!/^(ls|dir|gci|get-childitem)$/.test(name)) return null;
  for (let i = 0; i < args.length; i++) {
    const a = args[i].t, v = (args[i + 1] || {}).t;
    if (!a.startsWith('-')) { r.files.push(args[i]); continue; }
    if (/^-(r|recurse|s)$/i.test(a) && (a !== '-r' || name !== 'ls')) r.deep = true;
    if (/^-(filter|include)$/i.test(a) && v) { r.globs.push(v); i++; } else if (/^-exclude$/i.test(a) && v) { r.globs.push('!' + v); i++; }
  }
  return { ...r, how: 'gci' };
}
/** Does a segment open the files whose names come to it down the pipe? */
function takesNames(g, ps) {
  const w = g.words, name = w.length ? baseOf(w[0].t).toLowerCase() : '';
  if (name === 'xargs') {
    const k = w.findIndex((x, i) => i > 0 && !x.t.startsWith('-') && !/^-[nIPLdsE]$/.test(w[i - 1].t));
    const cmd = k < 0 ? 'echo' : baseOf(w[k].t).toLowerCase();
    return SEARCH.test(cmd) ? searchOf(cmd, w.slice(k + 1)).lines : !QUIET.has(cmd);
  }
  if (/^(%|foreach|foreach-object)$/.test(name)) return w.some((x) => READS_PS.test(` ${x.t} ${x.subs.join(' ')}`));
  return (ps ? /^(get-content|gc|cat|type)$/ : /^(while|bash|sh)$/).test(name);
}
/** Would a search with these globs and types read a file of this name? */
function searched(name, globs, types) {
  const wanted = globs.filter((g) => !g.startsWith('!'));
  const out = globs.filter((g) => g.startsWith('!')).map((g) => g.slice(1).replace(/\/(\*\*?)?$/, ''));   // a folder left out takes the file with it
  return !out.some((g) => [name, 'loop', 'exo_memory'].some((n) => globHits(g, n))) && (!wanted.length || wanted.some((g) => globHits(g, name)))
    && (!types.length || types.some((t) => /^(md|markdown)$/.test(t)));
}

/** What a shell command opens: { names: leads files, swept: leads files a search would print, how: the flag that leaves them out }. */
function shellOpens(cmd, ps, ctx, depth = 3) {
  const names = [], swept = [];
  let how = null;
  const inner = (text, sub = ps) => {
    if (depth <= 0) { names.push(...namesIn(text, ctx)); return; }
    const r = shellOpens(text, sub, { ...ctx }, depth - 1);
    names.push(...r.names); swept.push(...r.swept); how = how || r.how;
  };
  for (const pipe of parse(cmd, ps)) {
    const reader = pipe.map((g) => takesNames(g, ps)).lastIndexOf(true);   // the last segment that opens the names it is sent
    const sls = pipe.map((g) => ps && g.words.length > 0 && /^(select-string|sls)$/i.test(g.words[0].t)).lastIndexOf(true);   // it opens files, and only searches text
    pipe.forEach((seg, k) => {
      const words = seg.words.slice();
      while (words.length && (LEAD.has(words[0].t) || (words.length > 1 && /^[A-Za-z_]\w*=/.test(words[0].t) && words[1].t !== '='))) words.shift();
      const name = words.length ? baseOf(words[0].t).toLowerCase().replace(/\.exe$/, '') : '';
      let args = words.slice(1), quiet = QUIET.has(name) || (ps && !!words[0] && words[0].q && !seg.call), search = SEARCH.test(name) ? name : null, cwd = ctx.cwd, verb = '';
      if (/^(cd|pushd|set-location|sl)$/.test(name)) { const to = args.find((a) => !/^-./.test(a.t)); if (to) ctx.cwd = resolveIn(ctx.cwd, to.t); return; }
      if (name === 'find') quiet = !args.some((a) => /^-(exec|execdir|ok)$/.test(a.t));
      if (name === 'git') {
        while (args.length && args[0].t.startsWith('-')) { if (args[0].t === '-C' && args[1]) cwd = resolveIn(cwd, args[1].t); args = args.slice(/^-[Cc]$/.test(args[0].t) ? 2 : 1); }
        verb = args.length ? args[0].t : '';
        args = args.slice(1);
        if (verb === 'grep') search = 'git';
        else if (verb === 'log') quiet = !args.some((a) => /^(-p|-u|--patch|-L.*)$/.test(a.t));
        else quiet = QUIET_GIT.has(verb) || (/^(show|diff)$/.test(verb) && args.some((a) => /^--(stat|shortstat|numstat|name-only|name-status)\b/.test(a.t)));
      }
      const at = { ...ctx, cwd }, piped = reader > k || (sls > k && /^(gci|get-childitem|gi|get-item|dir|ls)$/.test(name));
      const walk = (s, key) => {
        for (const dir of s.files.length ? s.files.map((f) => resolveIn(cwd, f.t)) : [cwd]) {
          const folder = isLoop(dir) ? dir : s.deep ? loopUnder(dir) : null;
          const hit = folder ? ctx.leads(folder).filter((n) => searched(n, s.globs, s.types)) : [];
          if (hit.length) { swept.push(...hit); how = how || LEAVE_OUT[key]; }
        }
      };
      let files = words;
      if (search) {
        const s = searchOf(search, args);
        files = s.files;
        if (!s.lines) quiet = true;
        if (s.deep && (s.lines ? k === 0 || files.length : piped)) walk(s, LEAVE_OUT[search] ? search : 'grep');
      } else if (piped || (name === 'find' && !quiet)) {
        const l = listingOf(name, verb, args);
        if (l) { walk(l, l.how); files = [...l.files, ...l.globs.filter((g) => !g.startsWith('!')).map((t) => ({ t, subs: [] }))]; }
      }
      if (piped) quiet = false;

      // code handed to a shell is read as a command, and to an interpreter as text
      const run = words.findIndex((w) => SHELL.test(baseOf(w.t).toLowerCase()) || INTERP.test(baseOf(w.t).toLowerCase()));
      const flag = run < 0 ? -1 : /^(eval|iex|invoke-expression)$/i.test(words[run].t) ? run : words.findIndex((w, i) => i > run && CODE_FLAG.test(w.t));
      const code = flag < 0 ? [] : words.slice(flag + 1), runner = run < 0 ? '' : baseOf(words[run].t).toLowerCase();
      if (code.length && !INTERP.test(runner)) inner(/^p/.test(runner) ? code.map((w) => w.t).join(' ') : code[0].t, /^p/.test(runner));
      else for (const w of code) names.push(...namesIn(w.t, at));
      if (seg.body && SHELL.test(name)) inner(seg.body);
      else if (seg.body && INTERP.test(name)) names.push(...namesIn(seg.body, at));

      for (const w of [...seg.words, ...seg.input]) for (const s of w.subs) inner(s);
      if (name === 'xargs') for (const w of seg.here) names.push(...wordNames(w, at));
      if (quiet) return;
      for (const w of [...files, ...seg.input]) {
        if (code.includes(w)) continue;
        names.push(...wordNames(w, at));
        if (ps && isFact(w)) continue;
        // what a substitution prints may be the file's name; a bare (…) that starts a command is only run
        if (w !== words[0] || w.t || piped) for (const s of w.subs) names.push(...mentions(s, ps, at));
      }
    });
  }
  return { names, swept, how };
}

// A file object's size or date, asked of the file by name: (Get-Item <file>).Length. Nothing of what is in it.
const FACT = /^\.(length|lastwritetime|creationtime|exists)$/i, ITEM = /^\s*(get-item|gi)\s+(-(literal)?path\s+)?('[^']*'|"[^"$`]*"|[^\s'"(){}|;&$`<>,@]+)\s*$/i;
// The commands a path held in a variable may be handed to: they say that a file is there, its size or its date, and take no list of files from it.
const LOOKS = new Set(['ls', 'stat', 'test', '[', 'echo', 'test-path', 'get-item', 'gi']);
const isFact = (w) => FACT.test(w.t) && w.subs.length === 1 && ITEM.test(w.subs[0]);
/** A command that puts the leads file's path in a variable and then only runs commands that look at the file from outside (LOOKS): the same command with the path
 *  spelled out, for shellOpens to judge. null when it is anything else: any other command, any other variable or
 *  substitution. That one is judged as it stands, where the assignment itself counts as opening the file. */
function spelled(cmd, ps) {
  const m = (ps ? /^\s*\$([a-z]\w*)\s*=\s*(['"]?)([\w.\/:\\-]+)\2[ \t]*(?:;|\r?\n)/i : /^\s*([a-z]\w*)=(['"]?)([\w.\/:-]+)\2[ \t]*(?:;|&&|\r?\n)/i).exec(cmd);
  if (!m || !m[3].match(NAME)) return null;
  const rest = cmd.slice(m[0].length), use = new RegExp('\\$(?:\\{' + m[1] + '\\}|' + m[1] + '\\b)', ps ? 'gi' : 'g');
  if (/[$`]/.test(rest.replace(use, ' '))) return null;
  const out = rest.replace(use, () => m[3]);
  const quiet = (g) => g.words.length > 0 && !g.input.length && !g.body && (ps && isFact(g.words[0]) ? g.words.length === 1 : LOOKS.has(baseOf(g.words[0].t).toLowerCase()) && g.words.every((w) => !w.subs.length));
  return parse(out, ps).every((pipe) => pipe.every(quiet)) ? out : null;
}

/** What a call opens, as shellOpens gives it. `ctx.leads(folder)` is the leads files in a loop folder, or in the
 *  room's when the folder is not known or not there; it is read only when a glob or a search needs it. */
function opens(payload, ctx) {
  const input = payload.tool_input || {}, none = { names: [], swept: [], how: null };
  if (payload.tool_name === 'Read') return { ...none, names: (baseOf(input.file_path || '').match(NAME) || []).map((n) => n.toLowerCase()) };
  if (payload.tool_name === 'Bash' || payload.tool_name === 'PowerShell') {
    const cmd = String(input.command || ''), ps = payload.tool_name === 'PowerShell';
    return shellOpens(spelled(cmd, ps) || cmd, ps, ctx);
  }
  if (payload.tool_name !== 'Grep' || input.output_mode !== 'content') return none;
  const at = input.path ? resolveIn(ctx.cwd, String(input.path)) : ctx.cwd;
  const named = (baseOf(at || '').match(NAME) || []).map((n) => n.toLowerCase()), folder = loopUnder(at);
  if (named.length || !folder) return { ...none, names: named };
  const globs = String(input.glob || '').split(/\s+|,(?![^{]*\})/).filter(Boolean);
  return { names: [], swept: ctx.leads(folder).filter((n) => searched(n, globs, input.type ? [String(input.type)] : [])), how: 'the glob "!leads_*"' };
}

// ---- The decision ----

const WRITE = 'what is there, what you would do, what could break';
function refusal(leads, s, tool) {
  const which = s.reads.length > 1 ? `${s.reads.join(' or ')} (the one for the piece you are on)` : s.reads[0];
  return `${leads} holds the lap's guesses, and your own read comes first. Look at the files your packet names, then write a few lines to ${which} `
    + `in your worktree of this repository: ${WRITE}. ${s.blank ? 'That file is there, and it is empty. ' : ''}Commit it. The leads file opens as soon as your read is on disk.${/^(Bash|PowerShell)$/.test(tool) ? ' If this command only mentions the file, use the Write tool: it is never held.' : ''}`;
}
const helperRefusal = (leads) => `${leads} holds the lap's guesses, and a helper does not open it: finish your own answer from the files and report it. `
  + 'The seat that sent you holds the guesses, and gives you one in its own words when it wants it checked.';
const searchRefusal = (leads, s, how) => `This search would print lines of ${leads}, the lap's guesses, and your own read (${s.reads.join(' or ')}) is not written yet. Leave the file out with ${how} and run it again.`;

/** The decision: null (the call goes ahead) or { deny: the reason }. Throws on its own errors; main lets the call through and records them. */
function decide(payload, env = process.env) {
  const seat = (env.CONSONANCE_PANE || '').trim();
  if (!seat || FIXED_SEATS.has(seat)) return null;
  const dir = dataDir(env);
  const letter = readJson(path.join(dir, 'letters.json'))[seat];
  if (typeof letter !== 'string' || !LETTER.test(letter)) return null;
  const seen = new Map(), room = once(() => roomOf(roomDir(env)));
  const leads = (folder) => {
    const at = folder && fs.existsSync(folder) ? folder : path.join(roomDir(env), LOOP);
    if (!seen.has(at)) seen.set(at, fs.readdirSync(at).map((f) => f.toLowerCase()).filter((f) => (f.match(NAME) || [])[0] === f));
    return seen.get(at);
  };
  const ctx = { cwd: payload.cwd || null, leads, wide: [] };
  const o = opens(payload, ctx);
  const row = { seat, letter, tool: payload.tool_name, helper: payload.agent_id || undefined };
  for (const file of new Set(o.names)) {
    const s = standing(room(), letter, file);
    if (s.state === 'free') continue;
    const deny = s.state === 'held' ? (payload.agent_id ? helperRefusal(file) : refusal(file, s, payload.tool_name)) : payload.agent_id ? helperRefusal(file) : null;
    record(dir, { decision: deny ? 'refuse' : 'opened', ...row, leads: file, reads: s.reads });
    if (deny) return { deny };
  }
  for (const file of new Set([...o.swept, ...ctx.wide])) {
    const s = standing(room(), letter, file);
    if (s.state !== 'held' || !s.known || s.others) continue;
    record(dir, { decision: 'refuse', ...row, leads: file, reads: s.reads, search: true });
    return { deny: searchRefusal(file, s, o.how || 'a narrower path') };
  }
  return null;
}

function main() {
  let verdict;
  try { verdict = decide(JSON.parse(fs.readFileSync(0, 'utf8'))); } catch (e) {
    const msg = e && e.message ? e.message : String(e);
    record(dataDir(), { decision: 'open', why: `error: ${msg}`, seat: process.env.CONSONANCE_PANE });
    process.stderr.write(`[leads-lock] error, call let through: ${msg}\n`);
    return;
  }
  if (verdict) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: verdict.deny } }));
}

if (require.main === module) {
  try { main(); } catch (e) { try { process.stderr.write(`[leads-lock] error, call let through: ${e && e.message ? e.message : e}\n`); } catch (_) { /* nothing left to say it on */ } }
  process.exitCode = 0;
}

module.exports = { MATCHER, LEDGER, decide, opens, parse };
