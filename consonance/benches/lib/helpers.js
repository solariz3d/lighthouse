'use strict';
/* helpers.js: everything a seat can call that is not a bench, as cards bench.js find can rank: the room's tools, the pieces inside the benches, and the
 * builder's scripts, tools and test helpers.
 *
 * WHY. find knew the benches only, and the README names a handful of some hundred tools, so what a seat did not know of it wrote again.
 *
 * NO LIST IS KEPT. Every search reads the folders as they stand. A card is made from the file itself: what it does is the first sentence of its first
 * comment, how it is called is the comment's own usage line, else what it exports. So a tool is found by the words its author opened it with: write
 * those as the moment somebody needs it, and put `node <path> ...` on a line of its own.
 *
 * MORE WORDS FOR ONE. Where a search missed a tool whose own comment cannot be changed, its line in tools/README.md (- **`name.js`** and what it does) is
 * read as well. The README is for that, and nothing has to stand in it to be found.
 *
 *   readHelpers()                   the cards: { kind (tool, piece, builder), name, use_when, words, variations, says, calls, file, head }
 *   builderRoot()                   the builder's main checkout on this machine, or null
 *
 * THE BUILDER is found, not named: CONSONANCE_BUILDER, else builder_path in ~/.consonance.json, else the main checkout (.git a folder, so no worktree)
 * under Downloads with a t180- name that git last moved. */
const fs = require('fs');
const os = require('os');
const path = require('path');

const REPO = path.resolve(__dirname, '..', '..', '..');
const SCRIPT = /\.(?:js|cjs|mjs|ps1|cmd|sh)$/i;
const NOT_A_TOOL = /\.(?:test|mutants)\./i;
const PLANTS = /(?:^|[-_])mutation\./i;   // the builder's own planted faults, one file a subject
const SAID = 170;        // a line that says what it does is cut here

const at = (f) => f.replace(/\\/g, '/');
const flat = (s) => s.replace(/\s+/g, ' ').trim();
const cut = (s, n = SAID) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n)) + ' ...');
const filesIn = (dir) => { try { return fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isFile() && SCRIPT.test(e.name)).map((e) => path.join(dir, e.name)); } catch (e) { if (e.code === 'ENOENT') return []; throw e; } };

/** The first comment of a file, its marks taken off, line by line. */
function headOf(text) {
  const out = []; let block = null;
  for (const raw of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const l = raw.trim();
    if (block) { const end = l.indexOf(block); out.push((end < 0 ? l : l.slice(0, end)).replace(/^\*+ ?/, '')); if (end >= 0) break; continue; }
    const open = /^(\/\*+|<#)/.exec(l);
    if (open && !out.length) {
      block = open[1] === '<#' ? '#>' : '*/';
      const rest = l.slice(open[1].length), end = rest.indexOf(block);
      out.push((end < 0 ? rest : rest.slice(0, end)).trim()); if (end >= 0) break; continue;
    }
    const line = /^(?:\/\/|#(?!!|requires)|::|rem\b)(.*)$/i.exec(l);
    if (line) { out.push(line[1].replace(/^ /, '')); continue; }
    if (out.length) break;
    if (l && !/^(?:#!|@echo|'use strict'|"use strict")/i.test(l)) break;   // code before any comment: it says nothing of itself
  }
  return out;
}
const REF = /\s*\((?:[A-Z]{1,3}\d{2,}|[A-Z], )[^)]*\)|^[A-Z]{1,3}\d{2,}[^:]{0,80}:\s*/g;   // which job a file came from: no help in finding it
/** The first sentence, without the file's own name or command in front and without the job it came from. */
function firstSentence(head, base) {
  const lines = head.map((l) => l.trim()), from = lines.findIndex(Boolean);
  if (from < 0) return '';
  const end = lines.findIndex((l, i) => i > from && (!l || /^(?:node|powershell)\s/.test(l))), bare = base.replace(/\.[^.]+$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const para = flat(lines.slice(from, end < 0 ? undefined : end).join(' '))
    .replace(new RegExp('^(?:the )?(?:[\\w./-]*/)?' + bare + '(?:\\.\\w+)?\\s*(?:\\([^)]*\\))?\\s*(?:[:\u2014\u2013-]+\\s*|(?=[A-Z]))', 'i'), '')
    .replace(new RegExp('^node \\S*' + bare + '\\.\\w+[^:]*:\\s*', 'i'), '').replace(REF, '');
  const stop = /[.?!](?=\s+[A-Z"'(])/.exec(para.slice(20));
  return stop ? para.slice(0, 20 + stop.index + 1) : para;
}
const exported = (text) => { const m = /^module\.exports\s*=\s*\{([^}]*)\}/m.exec(text); return m ? [...m[1].replace(/\/\/.*$/gm, '').matchAll(/(?:^|,)\s*([A-Za-z_$][\w$]*)/g)].map((x) => x[1]) : /^module\.exports\s*=/m.test(text) ? [''] : []; };
/** Every way it is called: its own usage lines (in its first comment, or said when it is called wrongly), else what it gives to require, else its plain
 *  command. from: how the file is written in them, so that the line can be run as it stands. */
function callsOf(file, head, text, from) {
  const base = path.basename(file), ext = path.extname(file).toLowerCase(), named = new RegExp('[^\\s`\'"]*' + base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w.])');
  const own = [...head, ...text.split(/\r?\n/).filter((l) => /usage/i.test(l)).map((l) => l.replace(/(['"`])\s*[),;].*$/, ''))].map((l) => { const i = l.search(/\b(?:node|powershell)\s/); return i < 0 ? '' : l.slice(i).trim(); })
    .filter((l) => named.test(l) && !/^node --test/.test(l)).map((l) => cut(l.replace(/`.*$|\\n.*$/, '').replace(/\s{3,}(?=\S)/, '   # ').replace(named, () => from)));
  if (own.length) return [...new Set(own)];
  const names = exported(text).filter(Boolean);
  if (names.length && (/\.test\./.test(base) || !/require\.main === module|process\.argv/.test(text))) return [cut("require('" + at(file) + "')   { " + names.join(', ') + ' }', SAID + 60)];
  return [ext === '.ps1' ? 'powershell -NoProfile -ExecutionPolicy Bypass -File ' + from : /\.(?:js|cjs|mjs)$/.test(ext) ? 'node ' + from : from];
}
/** The functions of a file that carry a comment of their own right above them: what they are called with, what they say, where they stand. */
function pieces(text) {
  const lines = text.split(/\r?\n/), found = [];
  lines.forEach((l, i) => {
    const f = /^(?:async )?function\s+([\w$]+)\s*(\(.*?\))\s*\{/.exec(l) || /^const\s+([\w$]+)\s*=\s*(?:async )?(\(.*?\))\s*=>/.exec(l);
    if (!f) return;
    const said = []; let j = i - 1;
    if (/\*\/\s*$/.test(lines[j] || '')) { for (; j >= 0; j--) { said.unshift(lines[j]); if (/^\s*\/\*/.test(lines[j])) break; } } else for (; j >= 0 && /^\/\//.test(lines[j]) && !/^\/\/ ?-{3}/.test(lines[j]); j--) said.unshift(lines[j]);
    const doc = flat(said.map((s) => s.replace(/^\s*(?:\/\*+|\*\/|\*|\/\/)\s?/, '').replace(/\*\/\s*$/, '')).join(' '));
    if (doc) found.push({ name: f[1], args: f[2], doc, line: i + 1 });
  });
  return found;
}

const apart = (names) => names.join(' ').replace(/([a-z])([A-Z])/g, '$1 $2');   // openedLand answers "opened land"
/** A file as a card: the fields rank() reads are a bench card's own (use_when, words, variations), the rest is what find and show print. */
function fileCard(file, kind, { helper = false, from = at(file) } = {}) {
  const text = fs.readFileSync(file, 'utf8'), base = path.basename(file);
  if (helper && /\.test\./.test(base) && !/^module\.exports\s*=/m.test(text)) return null;   // a test that lends nothing is only a test
  const head = headOf(text), said = firstSentence(head, base);
  return { kind, name: base.replace(SCRIPT, ''), file: at(file), use_when: said, words: [apart(exported(text))], variations: [{ what: head.join(' ').replace(/\S*[\\/]\S*/g, ' ') }],
    says: cut(said || '(it does not say what it is for)'), calls: callsOf(file, head, text, from), head };
}
/** Benches carry their own card; what stands inside them is private to most seats, so each function with a comment is offered by itself. */
function piecesOfBenches(dir) {
  const files = [...filesIn(path.join(dir, 'lib'))];
  for (const g of fs.readdirSync(dir, { withFileTypes: true })) if (g.isDirectory() && g.name !== 'lib') for (const n of fs.readdirSync(path.join(dir, g.name), { withFileTypes: true })) if (n.isDirectory()) files.push(...filesIn(path.join(dir, g.name, n.name)));
  return files.filter((f) => !NOT_A_TOOL.test(path.basename(f)) && path.basename(f) !== path.basename(__filename)).flatMap((f) => {
    const text = fs.readFileSync(f, 'utf8'), out = new Set(exported(text));
    return pieces(text).map((p) => ({ kind: 'piece', name: p.name, file: at(f), use_when: p.doc, words: [apart([p.name])], variations: [], says: cut(p.doc), head: [p.doc],
      calls: [(out.has(p.name) ? "require('" + at(f) + "')." : 'not exported; it stands at ' + at(f) + ':' + p.line + '   ') + p.name + p.args] }));
  });
}

function builderRoot({ env = process.env, home = os.homedir() } = {}) {
  let named = env.CONSONANCE_BUILDER;
  if (!named) { try { named = (JSON.parse(fs.readFileSync(path.join(home, '.consonance.json'), 'utf8').replace(/^\uFEFF/, '')) || {}).builder_path; } catch (e) { if (e.code !== 'ENOENT') throw e; } }
  if (named) return fs.existsSync(path.join(named, 'app', 'test')) ? named : null;
  const dir = path.join(home, 'Downloads');
  let names; try { names = fs.readdirSync(dir).filter((n) => /^t180-/.test(n)); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
  const moved = (d) => { try { return fs.statSync(path.join(d, '.git')).isDirectory() && fs.existsSync(path.join(d, 'app', 'test')) ? fs.statSync(path.join(d, '.git', 'logs', 'HEAD')).mtimeMs : 0; } catch { return 0; } };
  return names.map((n) => path.join(dir, n)).map((d) => [moved(d), d]).filter(([t]) => t).sort((a, b) => b[0] - a[0]).map(([, d]) => d)[0] || null;
}
/** What tools/README.md says of a file, by its name: its line in the list and what is set under it. */
function readmeWords(repo) {
  let text; try { text = fs.readFileSync(path.join(repo, 'consonance', 'tools', 'README.md'), 'utf8'); } catch (e) { if (e.code === 'ENOENT') return new Map(); throw e; }
  return new Map([...text.matchAll(/^- \*\*`([^`]+)`\*\*(.*(?:\r?\n[ \t]+\S.*)*)/gm)].map((m) => [m[1], flat(m[2]).replace(/^[\s\u2014:-]+/, '')]));
}
function readHelpers({ repo = REPO, builder = builderRoot() } = {}) {
  const tools = filesIn(path.join(repo, 'consonance', 'tools')).filter((f) => !NOT_A_TOOL.test(path.basename(f))).map((f) => fileCard(f, 'tool', { from: 'consonance/tools/' + path.basename(f) }));
  const theirs = !builder ? [] : ['scripts', 'tools', path.join('app', 'test')].flatMap((d) => filesIn(path.join(builder, d)).filter((f) => !PLANTS.test(path.basename(f))).map((f) => fileCard(f, 'builder', { helper: true }))).filter(Boolean);
  const words = readmeWords(repo), all = [...tools, ...piecesOfBenches(path.join(repo, 'consonance', 'benches')), ...theirs];
  for (const c of all) { const w = words.get(c.kind === 'piece' ? c.name : path.basename(c.file)); if (!w) continue;
    const said = w.replace(REF, '').split(/(?<=[.?!])\s/)[0], call = /`(node [^`]+)`/.exec(w);
    c.words.push(said); c.says = cut(said); if (call) c.calls = [...new Set([call[1], ...c.calls])];
  }
  return all;
}
module.exports = { readHelpers, builderRoot };
