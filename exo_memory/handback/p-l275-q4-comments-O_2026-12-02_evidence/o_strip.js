// o_strip.js (pane O, L275 Q4; scratch): a small JS and Rust lexer that finds comments, for the strip-equal proof.
// Installs nothing. JS: strings, template literals with nested ${}, regex literals (by the previous significant token),
// line and block comments. Rust: strings, raw strings r#".."#, byte strings, char literals vs lifetimes, nested block comments.
//   strip(text, lang)    -> the file with every comment replaced (" " if it holds no newline, "\n" if it does), trailing
//                           whitespace removed from each line, and whitespace-only lines dropped
//   comments(text, lang) -> [{ start, end, line, text }]
'use strict';
const KW_BEFORE_REGEX = new Set(['return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'instanceof', 'yield', 'await']);
function lexJs(s) {
  const out = []; let i = 0, line = 1; const n = s.length;
  let prev = null; // previous significant token: { kind: 'id'|'num'|'punct'|'str'|'regex'|'tmpl', v }
  const stack = []; // for template literal ${ } nesting: each entry = brace depth at which the template resumes
  let depth = 0;
  const regexAllowed = () => {
    if (!prev) return true;
    if (prev.kind === 'num' || prev.kind === 'str' || prev.kind === 'regex' || prev.kind === 'tmpl') return false;
    if (prev.kind === 'id') return KW_BEFORE_REGEX.has(prev.v);
    return !(prev.v === ')' || prev.v === ']' || prev.v === '}');
  };
  const count = (a, b) => { for (let k = a; k < b; k++) if (s[k] === '\n') line++; };
  const tmpl = () => { // at s[i] just after ` or just after the } closing a ${ }
    while (i < n) {
      const c = s[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '`') { i++; prev = { kind: 'tmpl' }; return; }
      if (c === '$' && s[i + 1] === '{') { i += 2; stack.push(depth); depth++; prev = { kind: 'punct', v: '${' }; return; }
      if (c === '\n') line++;
      i++;
    }
    throw new Error('unterminated template');
  };
  while (i < n) {
    const c = s[i], d = s[i + 1];
    if (c === '\n') { line++; i++; continue; }
    if (c === ' ' || c === '\t' || c === '\r' || c === '\f' || c === '\v' || c === '﻿' || c === ' ') { i++; continue; }
    if (c === '/' && d === '/') { const a = i; while (i < n && s[i] !== '\n' && s[i] !== '\r') i++; out.push({ start: a, end: i, line, text: s.slice(a, i) }); continue; }
    if (c === '/' && d === '*') { const a = i, l0 = line; const e = s.indexOf('*/', i + 2); if (e < 0) throw new Error('unterminated block comment at line ' + line); i = e + 2; count(a, i); out.push({ start: a, end: i, line: l0, text: s.slice(a, i) }); continue; }
    if (c === '#' && d === '!' && i === 0) { while (i < n && s[i] !== '\n') i++; continue; }
    if (c === '"' || c === "'") { const q = c; i++; while (i < n && s[i] !== q) { if (s[i] === '\\') i++; else if (s[i] === '\n') throw new Error('newline in string at line ' + line); i++; } i++; prev = { kind: 'str' }; continue; }
    if (c === '`') { i++; tmpl(); continue; }
    if (c === '/') {
      if (regexAllowed()) {
        i++; let cls = false;
        while (i < n) { const r = s[i]; if (r === '\\') { i += 2; continue; } if (r === '\n') throw new Error('newline in regex at line ' + line); if (cls) { if (r === ']') cls = false; } else if (r === '[') cls = true; else if (r === '/') break; i++; }
        i++; while (i < n && /[a-z]/i.test(s[i])) i++; prev = { kind: 'regex' }; continue;
      }
      i++; if (s[i] === '=') i++; prev = { kind: 'punct', v: '/' }; continue;
    }
    if (/[A-Za-z_$\u0080-￿]/.test(c)) { const a = i; while (i < n && /[A-Za-z0-9_$\u0080-￿]/.test(s[i])) i++; prev = { kind: 'id', v: s.slice(a, i) }; continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(d))) { while (i < n && /[0-9A-Za-z_.]/.test(s[i])) { if ((s[i] === 'e' || s[i] === 'E') && (s[i + 1] === '+' || s[i + 1] === '-')) i++; i++; } prev = { kind: 'num' }; continue; }
    if (c === '{') { depth++; i++; prev = { kind: 'punct', v: '{' }; continue; }
    if (c === '}') {
      if (stack.length && stack[stack.length - 1] === depth - 1) { stack.pop(); depth--; i++; tmpl(); continue; }
      depth--; i++; prev = { kind: 'punct', v: '}' }; continue;
    }
    if (c === ')' || c === ']') { i++; prev = { kind: 'punct', v: c }; continue; }
    if ((c === '+' || c === '-') && d === c) { i += 2; prev = { kind: 'punct', v: c + c }; if (false) continue; continue; }
    i++; prev = { kind: 'punct', v: c };
  }
  if (stack.length) throw new Error('unterminated ${');
  return out;
}
function lexRs(s) {
  const out = []; let i = 0, line = 1; const n = s.length;
  while (i < n) {
    const c = s[i], d = s[i + 1];
    if (c === '\n') { line++; i++; continue; }
    if (c === '/' && d === '/') { const a = i; while (i < n && s[i] !== '\n' && s[i] !== '\r') i++; out.push({ start: a, end: i, line, text: s.slice(a, i) }); continue; }
    if (c === '/' && d === '*') { const a = i, l0 = line; let lv = 0; while (i < n) { if (s[i] === '/' && s[i + 1] === '*') { lv++; i += 2; continue; } if (s[i] === '*' && s[i + 1] === '/') { lv--; i += 2; if (!lv) break; continue; } if (s[i] === '\n') line++; i++; } out.push({ start: a, end: i, line: l0, text: s.slice(a, i) }); continue; }
    const raw = /^b?r(#*)"/.exec(s.slice(i, i + 40));
    if (raw && (i === 0 || !/[A-Za-z0-9_]/.test(s[i - 1]))) { const close = '"' + raw[1]; i += raw[0].length; const e = s.indexOf(close, i); if (e < 0) throw new Error('unterminated raw string'); for (let k = i; k < e; k++) if (s[k] === '\n') line++; i = e + close.length; continue; }
    if (c === '"' || (c === 'b' && d === '"' && (i === 0 || !/[A-Za-z0-9_]/.test(s[i - 1])))) { i += c === 'b' ? 2 : 1; while (i < n && s[i] !== '"') { if (s[i] === '\\') i++; if (s[i] === '\n') line++; i++; } i++; continue; }
    if (c === "'") { // char literal or lifetime
      const m = /^'(\\(x[0-9a-fA-F]{2}|u\{[0-9a-fA-F]+\}|.)|[^\\'\n])'/u.exec(s.slice(i, i + 16));
      if (m) { i += m[0].length; continue; }
      i++; continue; // lifetime or label
    }
    if (c === 'b' && d === "'") { const m = /^b'(\\(x[0-9a-fA-F]{2}|.)|[^\\'\n])'/.exec(s.slice(i, i + 10)); if (m) { i += m[0].length; continue; } }
    if (/[A-Za-z0-9_]/.test(c)) { while (i < n && /[A-Za-z0-9_]/.test(s[i])) i++; continue; }
    i++;
  }
  return out;
}
function lexCss(s) {
  const out = []; let i = 0, line = 1; const n = s.length;
  while (i < n) {
    const c = s[i];
    if (c === '\n') { line++; i++; continue; }
    if (c === '/' && s[i + 1] === '*') { const a = i, l0 = line; const e = s.indexOf('*/', i + 2); if (e < 0) throw new Error('unterminated css comment'); i = e + 2; for (let k = a; k < i; k++) if (s[k] === '\n') line++; out.push({ start: a, end: i, line: l0, text: s.slice(a, i) }); continue; }
    if (c === '"' || c === "'") { const q = c; i++; while (i < n && s[i] !== q) { if (s[i] === '\\') i++; if (s[i] === '\n') line++; i++; } i++; continue; }
    i++;
  }
  return out;
}
function lexHtml(s) {
  const out = []; let i = 0; const n = s.length;
  const lineAt = (k) => { let l = 1; for (let j = 0; j < k; j++) if (s[j] === '\n') l++; return l; };
  while (i < n) {
    if (s.startsWith('<!--', i)) { const e = s.indexOf('-->', i + 4); if (e < 0) throw new Error('unterminated html comment'); out.push({ start: i, end: e + 3, line: lineAt(i), text: s.slice(i, e + 3) }); i = e + 3; continue; }
    const m = /^<(script|style)\b[^>]*>/i.exec(s.slice(i, i + 200));
    if (m) {
      const tag = m[1].toLowerCase(), a = i + m[0].length, e = s.toLowerCase().indexOf('</' + tag, a); if (e < 0) throw new Error('unterminated ' + tag);
      const body = s.slice(a, e), l0 = lineAt(a);
      for (const c of (tag === 'script' ? lexJs(body) : lexCss(body))) out.push({ start: a + c.start, end: a + c.end, line: l0 + c.line - 1, text: c.text });
      i = e; continue;
    }
    i++;
  }
  return out;
}
const langOf = (f) => (f.endsWith('.rs') ? 'rs' : f.endsWith('.css') ? 'css' : f.endsWith('.html') ? 'html' : 'js');
function comments(text, lang) { return lang === 'rs' ? lexRs(text) : lang === 'css' ? lexCss(text) : lang === 'html' ? lexHtml(text) : lexJs(text); }
function strip(text, lang) {
  const cs = comments(text, lang); let r = '', at = 0;
  for (const c of cs) { r += text.slice(at, c.start) + (c.text.includes('\n') ? '\n' : ' '); at = c.end; }
  r += text.slice(at);
  return r.split('\n').map((l) => l.replace(/[ \t\r]+$/, '')).filter((l) => l.length).join('\n');
}
module.exports = { comments, strip, langOf };
