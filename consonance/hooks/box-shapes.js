// box-shapes.js - which `rm` / `rmdir` commands make Claude Code stop and ask a person, told before it does. Pure reading: it runs nothing and opens nothing.
//
// WHY. In a seat of the room nobody may be there to press the box, and the seat stands until it runs out (two minutes) or is pressed. delete-gate.js asks this
// file, in a room seat only, and refuses such a command with the rewrite in one line, so the seat goes on by itself. A session of the keeper's own keeps its box.
//
// THE CHECK ITSELF STAYS. Nothing here approves anything: a shape this file misses still brings the box. The refusal offers only what the check itself
// recommends (a full literal path, or "${NAME:?}"), which goes through the same check. It never offers a script or another tool: that would be a way round it.
//
// WHERE THE SHAPES COME FROM. The documentation (code.claude.com/docs/en/permission-modes.md, "Critical paths") and the installed program's own answers,
// version 2.1.358, over some 2,900 commands (tools/box-shapes.cases.js keeps the telling ones, with the answers). A plain variable never asks: `rm "$f"`, `rm -rf $T`,
// `rm "$T/name"`. What asks is a target that turns dangerous when its variables are EMPTY, or that the program cannot place:
//   empty      $A/$b  $A/*  $A/*.png  $A/  $A/tmp       a variable, a slash, then nothing sure
//   moved      cd x; rm y/*                             a relative y/* or .. in a command that also changes folder
//   critical   C:/x  /tmp  ~  .  ..  the seat's folder  a root, the top folder of a drive, home, the working folder or one above it; also V=$(pwd); rm $V
//   output     rm -r $(ls)                              a recursive target that is only the output of another command
//   globs      a/*/*  a/*/                              a wildcard under a wildcard
//   unplaced   V=$(cmd); rm "$V/x"/*                 a folder emptied under what a command printed
//   spelling   /c/a//b  C:/a/../b                       a full path with // or . or .. in it
// A variable the command itself sets to a plain path counts as that path, but only as far as the program follows it: set in the first statements, and nothing
// but plain commands between (KNOWN, below). Where this reading is unsure it refuses; that costs one rewrite.
//
// LONG COMMANDS: past 10,000 characters it reads a heredoc's body as commands too, so a command that only WRITES a file holding such a line is stopped. Write
// long text with the Write tool.
//
// NOT SEEN: the program's doubt about a command it cannot parse ("not ruled out"), which needs no rm; `rm` spelled "rm" in quotes, which the program misses too.
'use strict';
const os = require('os');
const path = require('path');

// Marks that stand in a target for what is not literal text.
const VAR = '\u0001', SUB = '\u0002', SAFE = '\u0003', STAR = '\u0004', HOME = '\u0005', PWD = '\u0006', KNOWN = '\u0007';
const TOP = 'bin|boot|dev|etc|home|lib|lib64|media|mnt|opt|proc|root|run|sbin|srv|sys|tmp|usr|var|users|windows|applications|library|system|volumes|private|cores|programdata|nix|snap|lost\\+found';
const EMPTY = new RegExp(`^${VAR}/(?:$|[/*?[{${VAR}${SUB}${SAFE}${HOME}${PWD}]|(?:${TOP})(?:/\\*?)?$)`, 'i');
const EMPTY_KNOWN = new RegExp(`^[^${VAR}-${PWD}]*${KNOWN}/[${VAR}${SUB}${HOME}${PWD}{]`);   // a path that is known, then a name that may be empty
const EMPTY_SET = new RegExp(`^[${HOME}${PWD}]/[${VAR}${SUB}${SAFE}${HOME}${PWD}]|^${PWD}/(?:$|[*?[{])`);   // $HOME and $PWD are never empty; what follows may be
const NAMED = new RegExp(`^${VAR}/\\w`);   // $A/tmp, told only when nothing says $A has something in it
const RM = /^(?:\\|.*\/)?(rm|rmdir)$/i;
const WRAP = new Set(['timeout', 'nice', 'time', 'env', 'stdbuf', 'sudo', 'ionice', 'busybox', 'command', 'exec', 'nohup', 'setsid', 'doas', 'xargs']);
const TAKES_VALUE = /^-(?:u|k|n|c|s|g|C|I|P|L|d|a)$/;   // a wrapper's option whose value is the next word
const SHELL = /^(?:.*\/)?(?:ba|z|da|k)?sh$/;
const CD = new Set(['cd', 'pushd', 'popd']);
const PRINTS_DIR = /^(?:\$\(|`)\s*(?:pwd\b|git\s+rev-parse\s+--show-toplevel\b|dirname\s+"?\$0"?)/;
const PLAIN = /^[\w.:/\\=;-]+$/;   // a value the program takes as a path: no space, no wildcard, no ~
const MAX_DEPTH = 8, LONG = 10000;   // above LONG characters the program no longer tells a heredoc's text from a command

/** One word being read: `f` is its text with marks for what is not literal, `raw` its source. */
const newWord = () => ({ f: '', raw: '', quoted: false, bare: null, dq: false });

/**
 * Read `src` from `i` up to `end` (')' or '`' or the end of the text), and call `on(command, state)` for each simple command. `st` is one reading's state:
 *   known    variables set to a plain path in the first statements, as long as the program would still follow them
 *   set      the last plain value each variable was given anywhere, and dirs, those given the current folder by a command
 */
function read(src, i, end, st, on, depth) {
  let w = null, words = [], redirect = false, heredocs = [], fn = 0, cases = 0;
  const groups = [];   // open ( and {: { skip } when it is a function's body
  const sub = (from, close) => { if (depth >= MAX_DEPTH) return src.length; const c = child(st), z = read(src, from, close, c, on, depth + 1); if (c.piped) st.lost = st.piped = true; return z; };
  const word = () => (w = w || newWord());
  const endWord = () => {
    if (!w) return;
    if (redirect) redirect = false; else words.push(w);
    w = null;
  };
  const flush = () => {
    endWord(); redirect = false;
    if (!words.length) return;
    let ws = words; words = [];
    for (;;) {   // words of the language before the command
      const k = ws.length && !ws[0].quoted ? ws[0].raw : '';
      if (['if', 'then', 'else', 'elif', 'do', 'until', '!', 'coproc'].includes(k)) { if (k === 'if' || k === 'do') st.nest++; ws = ws.slice(1); continue; }
      if (k === 'while') { st.lost = true; ws = ws.slice(1); continue; }
      break;
    }
    if (!ws.length) return;
    const k = ws[0].quoted ? '' : ws[0].raw;
    if (k === 'for' || k === 'select') { if (ws[1]) { delete st.known[ws[1].raw]; delete st.set[ws[1].raw]; } st.first = false; return; }
    if (k === 'done') { st.nest--; st.lost = true; return; }
    if (k === 'fi') { st.nest--; return; }
    if (k === 'case') { cases++; st.lost = true; st.first = false; return; }
    if (k === 'esac') { cases = Math.max(0, cases - 1); return; }
    if (cases || (groups.some((g) => g.skip) && st.nest <= 0)) return;   // the program does not look at a case's branches, nor at a function's plain body
    on(ws, st); assign(ws, st);
  };
  while (i < src.length) {
    const c = src[i];
    if (c === end) { flush(); return i + 1; }
    if (c === '\\') {
      if (src[i + 1] === '\n') { i += 2; continue; }
      const n = src[i + 1]; if (n === undefined) { i++; continue; } word().raw += c + n; w.f += n === '*' || n === '?' ? STAR : n === '$' ? '$' : n; i += 2; continue;
    }
    if (c === "'") { const e = src.indexOf("'", i + 1), z = e < 0 ? src.length : e; word().quoted = true; w.raw += src.slice(i, z + 1); w.f += src.slice(i + 1, z); i = z + 1; continue; }
    if (c === '"') {
      word().quoted = true; w.dq = true; w.raw += c; i++;
      while (i < src.length && src[i] !== '"') {
        if (src[i] === '\\') { const n = src[i + 1] || ''; w.raw += '\\' + n; w.f += '$`"\\'.includes(n) ? n : '\\' + n; i += 2; continue; }
        i = expansion(i) || (w.raw += src[i], w.f += src[i], i + 1);
      }
      w.raw += '"'; i++; continue;
    }
    if (c === '$' && src[i + 1] === "'") { word().f += '$'; w.raw += c; i++; continue; }
    if (c === '$' || c === '`') { word(); i = expansion(i) || (w.raw += c, w.f += c, i + 1); continue; }
    if (c === '#' && !w) { const e = src.indexOf('\n', i); i = e < 0 ? src.length : e; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { endWord(); i++; continue; }
    if (c === '\n') {
      flush(); i++;
      for (const h of heredocs.splice(0)) i = body(i, h);
      continue;
    }
    if (c === '<' || c === '>') {
      if (src[i + 1] === '(') { word().raw += '<('; w.f += SAFE; st.lost = true; st.root.dirty = true; i = sub(i + 2, ')'); continue; }
      if (w && /^\d+$/.test(w.raw)) w = null; else endWord();
      const h = /^<<(-?)[ \t]*(?:'([^']*)'|"([^"]*)"|(\\?)([\w.-]+))/.exec(src.slice(i, i + 200));
      if (h && src[i + 2] !== '<') { heredocs.push({ tabs: !!h[1], word: h[2] !== undefined ? h[2] : h[3] !== undefined ? h[3] : h[5], text: h[2] !== undefined || h[3] !== undefined || !!h[4] }); i += h[0].length; continue; }
      const op = /^(?:<<<|<>|<&|>>|>&|>\||<|>)/.exec(src.slice(i, i + 3))[0]; i += op.length;
      redirect = true; continue;
    }
    if (c === '&' && src[i + 1] === '>') { endWord(); redirect = true; i += src[i + 2] === '>' ? 3 : 2; continue; }
    if (c === ';') { flush(); i++; continue; }
    if (c === '&' || c === '|') {
      flush();
      if (src.startsWith('&&', i)) { i += 2; st.first = st.first && st.onlySet; continue; }
      if (c === '|' && src[i + 1] !== '|') st.piped = true;
      st.lost = true; i += src[i + 1] === '|' || src[i + 1] === '&' ? 2 : 1; continue;
    }
    if (c === '(') {
      if (src.startsWith('((', i) && !w) { const e = src.indexOf('))', i); st.lost = true; i = e < 0 ? src.length : e + 2; continue; }
      const def = w ? /^\s*\)/.exec(src.slice(i + 1, i + 40)) : null;
      if (def && !words.length) { w = null; fn = 1; st.lost = true; i += 1 + def[0].length; continue; }   // name()
      if (def && words.length === 1 && words[0].raw === 'function') { w = null; words = []; fn = 1; st.lost = true; i += 1 + def[0].length; continue; }
      if (w && /=$/.test(w.raw)) { w.raw += '('; w.f += VAR; st.lost = true; i = sub(i + 1, ')'); continue; }   // an array
      if (w) { w.raw += c; w.f += c; i++; const e = src.indexOf(')', i); if (e > 0 && !/[\s;|&]/.test(src.slice(i, e).replace(/\|/g, ''))) { w.raw += src.slice(i, e + 1); w.f += src.slice(i, e + 1); i = e + 1; } continue; }   // a pattern: @(a|b)
      flush(); groups.push({ skip: !!fn, close: ')' }); fn = 0; st.lost = true; i++; continue;
    }
    if (c === ')') { if (cases) { endWord(); words = []; } else { flush(); groups.pop(); } i++; continue; }
    if (c === '{' && !w && /[\s]/.test(src[i + 1] || ' ')) {
      if (words.length === 2 && words[0].raw === 'function') { words = []; fn = 1; }
      flush(); groups.push({ skip: !!fn, close: '}', nest: st.nest }); if (fn) st.nest = 0; fn = 0; st.lost = true; i++; continue;
    }
    if (c === '}' && !w && !words.length && groups.length) { const g = groups.pop(); if (g.skip) st.nest = g.nest; i++; continue; }
    word().raw += c; w.f += c; i++;
  }
  flush(); return i;

  /** At `$` or a backtick: read the expansion into the word and return where it ends, or 0 when it is a plain sign. */
  function expansion(at) {
    const c = src[at];
    if (c === '`') {
      const e = closeTick(at + 1), inner = src.slice(at + 1, e).replace(/\\([`\\$])/g, '$1');
      if (depth < MAX_DEPTH) read(inner, 0, null, child(st), on, depth + 1);
      w.f += SUB; w.raw += src.slice(at, e + 1); return e + 1;
    }
    if (c !== '$') return 0;
    if (src.startsWith('$((', at)) { const e = src.indexOf('))', at); const z = e < 0 ? src.length : e + 2; w.f += SAFE; w.raw += src.slice(at, z); return z; }
    if (src[at + 1] === '(') { const z = sub(at + 2, ')'); w.f += SUB; w.raw += src.slice(at, z); return z; }
    if (src[at + 1] === '{') {
      let d = 1, z = at + 2;
      while (z < src.length && d) { if (src[z] === '\\') z++; else if (src.startsWith('$(', z)) { z = sub(z + 2, ')'); continue; } else if (src[z] === '{') d++; else if (src[z] === '}') d--; z++; }
      const inner = src.slice(at + 2, z - 1), m = /^([A-Za-z_]\w*|\d+|[@*#?$!_-])([\s\S]*)$/.exec(inner);
      w.raw += src.slice(at, z);
      if (!m || /^[#!]./.test(inner) || m[2][0] === '[') w.f += SAFE;   // a length, a name of a name, an array's part: the program lets these be
      else if (!m[2]) w.f += value(m[1], true);
      else if (/^:\?/.test(m[2])) w.f += m[1] === 'HOME' ? HOME : SAFE;
      else { st.lost = true; st.root.dirty = true; w.f += /^:?[-=][^$`]+$/.test(m[2]) ? SAFE : VAR; w.op = true; }
      return z;
    }
    const m = /^\$([A-Za-z_]\w*|[0-9@*#?$!_-])/.exec(src.slice(at, at + 80)); if (!m) return 0;
    w.raw += m[0]; w.f += /^[#?-]$/.test(m[1]) ? SAFE : value(m[1]); if (/^\$\w+$/.test(w.raw.replace(/^"/, ''))) w.bare = m[1];
    return at + m[0].length;
  }
  function value(name, braces) {
    if (name === 'HOME') return HOME;
    if (name === 'PWD') return PWD;
    if (/^[1-9]$/.test(name) && st.bound >= +name) return SAFE;
    if (name === '$') return w.f ? VAR : SAFE;
    if (!braces && !st.lost && !st.root.untrusted && st.known[name] !== undefined) return st.known[name] + KNOWN;
    if (braces || st.set[name] === undefined || !st.known[name]) st.root.dirty = true;   // one variable it does not know, anywhere, and the program trusts none
    return VAR;
  }
  function closeTick(z) { while (z < src.length && src[z] !== '`') z += src[z] === '\\' ? 2 : 1; return z; }
  /** Past a heredoc's body. It is text; only $( ) and backticks in an unquoted one run. */
  function body(at, h) {
    let z = at;
    for (;;) {
      const e = src.indexOf('\n', z), line = src.slice(z, e < 0 ? src.length : e).replace(/\r$/, '');
      if ((h.tabs ? line.replace(/^\t+/, '') : line) === h.word || e < 0) {
        if (!h.text) {
          st.lost = true; st.root.dirty = true; const t = src.slice(at, z), keep = w; w = newWord();
          for (let p = 0; p < t.length;) { if (t[p] === '\\') { p += 2; continue; } if (t.startsWith('$(', p) && t[p + 2] !== '(') { p = Math.max(p + 2, sub(at + p + 2, ')') - at); continue; } if (t[p] === '`') { const q = expansion(at + p); p = q - at; continue; } p++; }
          w = keep;
        }
        return e < 0 ? src.length : e + 1;
      }
      z = e + 1;
    }
  }
}
/** A reading inside another: a subshell or $( ). It sees what a bare variable was set to, but the program no longer follows a path through it. */
const child = (st) => { return { ...fresh(st.cwd), set: { ...st.set }, dirs: { ...st.dirs }, solid: { ...st.solid }, printed: { ...st.printed }, lost: true, root: st.root, bound: st.bound }; };
function fresh(cwd) { const s = { cwd, known: {}, set: {}, dirs: {}, solid: {}, printed: {}, first: true, onlySet: false, lost: false, nest: 0, bound: 0 }; s.root = s; s.cd = false; return s; }

/** KNOWN: what a statement does to the variables. `V=/a/b` alone, among the first statements, is a path the program follows; anything else is not. */
function assign(ws, st) {
  const start = ['export', 'declare', 'readonly'].includes(ws[0].raw) ? 1 : 0, list = ws.slice(start);
  const clean = (t) => t.split(KNOWN).join('');
  const all = list.length > 0 && list.every((x) => /^[A-Za-z_]\w*\+?=/.test(x.raw));
  if (!all) {
    st.first = false; st.onlySet = false;
    if (ws.some((x) => x.f.includes(SUB))) { st.lost = true; st.root.dirty = true; }
    if (['read', 'unset', 'printf', 'getopts', 'local', 'set'].includes(ws[0].raw)) { if (ws[0].raw !== 'set') { st.lost = true; for (const x of ws.slice(1)) { delete st.set[x.raw]; } } }
    return;
  }
  for (const x of list) {
    const m = /^([A-Za-z_]\w*)(\+?)=/.exec(x.raw), name = m[1], v = clean(x.f).slice(m[0].length), raw = x.raw.slice(m[0].length).replace(/^"/, '');
    const again = st.set[name] !== undefined || st.dirs[name];
    delete st.known[name]; delete st.set[name]; delete st.dirs[name]; delete st.solid[name]; delete st.printed[name];
    if (new RegExp(`[^${VAR}-${PWD}]`).test(v)) st.solid[name] = true;
    if (PRINTS_DIR.test(raw) || v === PWD) st.dirs[name] = true;
    if (/[*?]/.test(v) || (x.dq ? v.includes(SUB) && v !== SUB : v === SUB && !/[;&|]/.test(raw))) st.printed[name] = true;
    if (m[2]) continue;
    const home = v.replace(new RegExp('^' + HOME), os.homedir().replace(/\\/g, '/'));
    if (v === '' || PLAIN.test(home)) st.set[name] = home;
    if (st.first && !st.lost && !again && list.length === 1 && v !== '' && PLAIN.test(home)) st.known[name] = home;
    else st.first = false;
    if (start) st.first = false;
    if (x.dq && x.f.includes(VAR)) st.lost = true;
  }
  st.onlySet = true;
}

/** The words after `rm` in a command, with how it is reached: { name, args, loose } (`loose`: xargs, find or trap, where only the empty shape is told), or null. */
function findRm(ws) {
  let i = 0, loose = false;
  while (i < ws.length && /^[A-Za-z_]\w*\+?=/.test(ws[i].raw)) i++;
  for (;;) {
    if (i >= ws.length || ws[i].quoted) return null;
    const r = ws[i].raw, m = RM.exec(r);
    if (m) return { name: m[1].toLowerCase(), args: ws.slice(i + 1), loose };
    if (r === 'find') {
      const e = ws.findIndex((x, k) => k > i && /^-(?:exec|execdir|ok|okdir)$/.test(x.raw)); if (e < 0) return null;
      const stop = ws.findIndex((x, k) => k > e && (x.raw === '+' || x.raw === '\\;' || x.raw === "';'")), rest = ws.slice(e + 1, stop < 0 ? undefined : stop), inner = findRm(rest);
      return inner ? { ...inner, loose: true } : { rest };
    }
    if (!WRAP.has(r)) return i ? { rest: ws.slice(i) } : null;
    if (r === 'xargs') loose = true;
    for (i++; i < ws.length && (/^-/.test(ws[i].raw) || /^[\d.]+[smhd]?$/.test(ws[i].raw) || /^[A-Za-z_]\w*=/.test(ws[i].raw)); i++) if (TAKES_VALUE.test(ws[i].raw)) i++;
  }
}
/** The text a quoted word hands to another shell. */
const scriptOf = (x) => (/^'[\s\S]*'$/.test(x.raw) ? x.raw.slice(1, -1) : x.raw.replace(/^"|"$/g, '').replace(/\\(["\\`$])/g, '$1'));

const slashes = (p) => p.replace(/\\/g, '/');
/** A path as this machine reads it, in one spelling: c:/a/b. */
const place = (p) => slashes(p).replace(/^\/([a-zA-Z])(?=\/|$)/, '$1:').replace(/\/+$/, '').toLowerCase();
/** Is a full path one the program protects: a root, a folder right under one, home, or the working folder and those above it? */
function critical(full, cwd) {
  const p = place(full), rest = p.replace(/^[a-z]:/, '').split('/').filter(Boolean);
  if (rest.length <= 1) return true;
  const c = place(cwd);
  return p === place(os.homedir()) || p === c || c.startsWith(p + '/');
}
/** Why a target asks, or null. `t`: its text with marks; `o`: { recursive, moved, cwd, loose }. */
function kindOf(t, o) {
  if (EMPTY_KNOWN.test(t) || EMPTY_SET.test(t) || (EMPTY.test(t) && !(o.solid && NAMED.test(t)))) return 'empty';
  if (t.startsWith('/' + KNOWN + '/')) return 'critical';
  t = t.split(KNOWN).join('');
  if (o.loose) return null;
  if (o.recursive && new RegExp(`^${SUB}+(?:/?\\*?|/${SUB}.*)$`).test(t)) return 'output';
  if (new RegExp(`^${HOME}(?:/\\*?|/\\.)?$`).test(t) || /^~(?:\/\*?|\/\.)?$/.test(t)) return 'critical';
  if (new RegExp(`^${HOME}/(?:.*/)?\\.\\.(?:/|$)`).test(t)) return 'spelling';
  t = slashes(t.replace(new RegExp(`^${HOME}`), os.homedir()).split(STAR).join('*'));
  if (/[\u0001-\u0006]/.test(t) || t[0] === '~') return null;
  const full = /^(?:\/|[A-Za-z]:)/.test(t);
  if (/^\/\//.test(t)) return null;   // a network path
  const star = /(?:^|[/:])\*$/.test(t), bare = t.replace(/\/+$/, '').replace(/(^|[/:])\*$/, '$1');
  const parts = t.replace(/^[A-Za-z]:/, '').replace(/^\//, '').replace(/\/+$/, '').split('/');
  if (full) {
    if (parts.length > 1 && parts.some((p) => p === '' || p === '.' || p === '..')) return 'spelling';
    if (critical(bare || '/', o.cwd)) return 'critical';
  } else {
    if (o.moved && !t.includes('{') && (star || /(?:^|\/)\*\/$/.test(t) || t === '**' )) return 'moved';
    if (t === '' || critical(path.resolve(o.cwd, bare || '.'), o.cwd)) return o.moved ? 'moved' : 'critical';
    if (/(?:^|\/)\*\/$/.test(t) || (star && parts[0] === '..')) return 'globs';
  }
  return star && parts.slice(0, -1).some((p) => /[*?[]/.test(p)) ? 'globs' : null;
}

/** The targets of a command that would bring the box: [{ kind, name, target }], in order. [] for one that would not. */
function boxShapes(command, cwd = process.cwd()) {
  const src = String(command || ''); if (!/\b(?:rm|rmdir)\b/i.test(src)) return [];
  const found = [];
  const scan = (text, st, depth, loose) => {
    const rms = [];
    read(text, 0, null, st, (ws, s) => {
      let at = 0; while (at < ws.length && /^[A-Za-z_]\w*\+?=/.test(ws[at].raw)) at++;
      if (['builtin', 'command'].includes((ws[at] || {}).raw)) at++;
      const lead = ws[at] ? ws[at].raw : '';
      if (CD.has(lead)) s.root.cd = true;
      const hit = findRm(ws);
      if (hit && hit.name) { rms.push({ ...hit, loose: hit.loose || loose, s, set: { ...s.set }, dirs: { ...s.dirs }, solid: { ...s.solid }, printed: { ...s.printed } }); return; }
      const rest = hit && hit.rest ? hit.rest : ws.slice(at), r0 = rest[0] ? rest[0].raw : ''; if (depth >= MAX_DEPTH) return;
      if (SHELL.test(r0)) {
        const c = rest.findIndex((x, k) => k && /^-[a-z]*c$/.test(x.raw)); if (c < 0 || !rest[c + 1]) return;
        const x = rest[c + 1], inner = fresh(cwd); inner.lost = true; inner.bound = /^'/.test(x.raw) ? Math.max(0, rest.length - c - 3) : 0; scan(scriptOf(x), inner, depth + 1, loose);
      } else if (r0 === 'eval') { const inner = fresh(cwd); inner.lost = true; inner.root.cd = s.root.cd; scan(rest.slice(1).map(scriptOf).join(' '), inner, depth + 1, loose); }
      else if (r0 === 'trap' && rest[1]) { const inner = fresh(cwd); inner.lost = true; scan(scriptOf(rest[1]), inner, depth + 1, true); }
    }, depth);
    for (const r of rms) {   // after the whole text is read: a cd later in it counts too
      const flags = []; let targets = r.args, k = 0;
      for (; k < r.args.length && r.args[k].raw !== '--'; k++) if (/^-./.test(r.args[k].raw)) flags.push(r.args[k].raw);
      targets = r.args.filter((x, n) => n !== k && (n > k || !/^-/.test(x.raw)));
      const recursive = r.name === 'rm' && flags.some((x) => x === '--recursive' || /^-[a-zA-Z]*[rR]/.test(x));
      const unsure = targets.some((x) => new RegExp(`[${VAR}${SAFE}]`).test(x.f));   // one target it cannot read, and the program leaves the plain ones beside it alone
      for (const x of targets) {
        let t = x.f, kind = null;
        const name = (/^"?\$\{?([A-Za-z_]\w*)\}?"?(\/|$)/.exec(x.raw) || [])[1];
        if (name && !r.loose && /^"?\$\{?\w+\}?"?$/.test(x.raw)) {   // the variable alone: only what it was set to can ask
          if (r.dirs[name] || (name !== 'PWD' && r.set[name] && kindOf(r.set[name], { recursive, moved: false, cwd }) === 'critical')) kind = 'critical';
          else if (name !== 'HOME') continue;
        } else if (name && r.set[name] === '') t = t.replace(new RegExp('^' + VAR), '');
        if (!kind && !r.loose && r.printed[name] && /^"\$\{?\w+\}?\//.test(x.raw) && /\/"?\*"?$/.test(x.raw)) kind = 'unplaced';   // "$V/a"/*, with V=$(…)
        kind = kind || kindOf(t, { recursive, moved: r.s.root.cd, cwd, loose: r.loose, solid: !!r.solid[name] });
        if (unsure && targets.length > 1 && ['critical', 'moved', 'globs', 'spelling', 'output'].includes(kind) && !new RegExp(`[${VAR}${SAFE}]`).test(x.f)) continue;
        if (kind) found.push({ kind, name: r.name, target: x.raw });
      }
    }
  };
  const st = fresh(cwd); scan(src, st, 0, false);
  if (st.dirty && Object.keys(st.known).length) { found.length = 0; const again = fresh(cwd); again.untrusted = true; scan(src, again, 0, false); }
  if (!found.length && src.length > LONG) for (const part of src.split(/[;&|\n]/)) { const m = /^\s*(?:(?:do|then|else)\s+)*((?:rm|rmdir)\s.*)$/.exec(part.replace(/\\"/g, '"')); if (m) { const inner = fresh(cwd); inner.lost = true; scan(m[1], inner, 1, true); } }
  return found;
}

/** `$A/$b` as the check accepts it: every variable in it stops the command when it is empty. */
const guarded = (raw) => raw.replace(/\$\{(\w+)\}|\$([A-Za-z_]\w*)/g, (_, a, b) => '${' + (a || b) + ':?}');
const WHY = {
  empty: (x) => `if a variable in it is empty this is a delete at the root of the disk. ${/\$\{\w+[^\w}]|\$\(|`|\$[^A-Za-z_{]|\$\{?(?:HOME|PWD|TEMP|TMP|USERPROFILE|APPDATA|LOCALAPPDATA)\b/.test(x.target) ? 'Write the full path out' : `Write it as ${guarded(x.target)} or write the full path out`}`,
  moved: () => 'the command also changes folder, so the target cannot be placed. Write the full path in the rm itself',
  output: () => 'the target is only the output of another command. Run that command first, then remove the full paths it prints',
  globs: () => 'a wildcard under a wildcard, or above the folder the command starts in. Write the full path of each folder, with a wildcard in its last part only',
  unplaced: () => 'the variable holds what another command printed, so the folder being emptied cannot be placed. Write the full path out',
  spelling: () => 'a full path with //, . or .. in it. Write the plain full path',
  critical: () => 'this is a root, a folder right under one, home, or the working folder or one above it. Leave it, go on without this delete, and say in your hand-back what you wanted gone and why: only a person may approve it',
};
/** The refusal, one line for each target. */
const reasonOf = (shapes) => 'delete refused (a box nobody may be there to press): Claude Code would stop here and ask a person.\n'
  + shapes.slice(0, 6).map((x) => `  ${x.name} ${x.target}: ${WHY[x.kind](x)}.`).join('\n') + (shapes.length > 6 ? `\n  … and ${shapes.length - 6} more` : '')
  + '\nIf that line is only text this command writes to a file, write the file with the Write tool. Nothing of the command ran. Do not delete it another way (a script, another tool): the rewrite goes through the same check, which is the point of it.';

module.exports = { boxShapes, reasonOf, guarded };
