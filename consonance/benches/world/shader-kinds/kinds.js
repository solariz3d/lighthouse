'use strict';
/* kinds.js: WHAT SETS THE SHADERS OF A PAGE APART. No browser: a record in, the sheet out.
 *
 *   record: { opened, texts: [code], pipes: [{ label, v, f, state, from, to }] }   v, f: places in texts (f null for a pass that only writes depth); state: the rest
 *           of what the pipeline was asked with, as text; from, to: ms; opened: ms, when the picture stood
 *   sheetOf(record) -> { after, texts, steps, families, states }
 *
 * A text is worn down step by step, and after each step it is counted how many are still different:
 *   as it is     what the card's compiler is really given
 *   names        a number that is only part of a made-up name (NodeBuffer_812) is taken out: the texts say the same
 *   counts       how long a list is (array<mat4x4<f32>, 37>) is taken out: the same shader for another number of copies
 *   numbers      every number written into the text is taken out: the same shader with another colour, height or size, which a uniform could carry
 * What is still different then has another build: other steps, other pictures, other lights. */
const NAMES = [[/\b([A-Za-z]+(?:Buffer|Struct|Uniforms?|Group)_)\d+/g, '$1N'], [/\b(Node[A-Za-z]*_|f_node_|bufferStruct|buffer)\d+/g, '$1N']];
const COUNTS = [/(array<\s*[\w<>\s]+,\s*)\d+u?(\s*>)/g, '$1N$2'];
const NUMBERS = [/(?<![\w.])\d+(?:\.\d*)?(?:e[-+]?\d+)?[uif]?(?![\w])/gi, '#'];
const STEPS = ['as it is', 'names', 'counts', 'numbers'];
const worn = (code) => { const a = NAMES.reduce((t, [re, to]) => t.replace(re, to), code), b = a.replace(...COUNTS); return [code, a, b, b.replace(...NUMBERS).replace(/-\s*#/g, '#')]; };   // (a sign goes with its number)
const owner = (label) => (label || '').replace(/^renderPipeline_/, '').replace(/_\d+$/, '') || 'no name';
const tally = (list) => { const m = new Map(); for (const x of list) m.set(x, (m.get(x) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };
/** the lines in which two texts of one family differ, at most n: [[here, there]] */
function apart(a, b, n = 6) { const x = a.split('\n'), y = b.split('\n'), out = []; for (let i = 0; i < Math.max(x.length, y.length) && out.length < n; i++) if (x[i] !== y[i]) out.push([(x[i] || '').trim(), (y[i] || '').trim()]); return out; }

function sheetOf(r) {
  const after = r.pipes.filter((p) => p.from > r.opened), W = r.texts.map(worn), used = (key) => [...new Set(after.map((p) => p[key]).filter((i) => i !== null && i !== undefined))];
  const steps = STEPS.map((name, s) => ({ name, vertex: new Set(used('v').map((i) => W[i][s])).size, fragment: new Set(used('f').map((i) => W[i][s])).size,
    pairs: new Set(after.map((p) => W[p.v][s] + '\0' + (p.f === null ? '' : W[p.f][s]))).size, pipelines: new Set(after.map((p) => W[p.v][s] + '\0' + (p.f === null ? '' : W[p.f][s]) + '\0' + p.state)).size }));
  // the families: pipelines whose two texts are the same once the numbers are out
  const by = new Map(); for (const p of after) { const k = W[p.v][3] + '\0' + (p.f === null ? '' : W[p.f][3]); if (!by.has(k)) by.set(k, []); by.get(k).push(p); }
  const families = [...by.values()].map((ps) => { const pair = (p) => p.v + ' ' + p.f, own = [...new Set(ps.map(pair))], first = ps[0], other = ps.find((p) => pair(p) !== pair(first));
    return { pipelines: ps.length, pairs: own.length, atCounts: new Set(ps.map((p) => W[p.v][2] + '\0' + (p.f === null ? '' : W[p.f][2]))).size, vertex: new Set(ps.map((p) => p.v)).size, fragment: new Set(ps.map((p) => p.f)).size, states: new Set(ps.map((p) => p.state)).size,
      ms: Math.round(ps.reduce((s, p) => s + ((p.to || p.from) - p.from), 0)), chars: r.texts[first.v].length + (first.f === null ? 0 : r.texts[first.f].length), owners: tally(ps.map((p) => owner(p.label))),
      differ: other ? { vertex: apart(r.texts[first.v], r.texts[other.v]), fragment: first.f === null ? [] : apart(r.texts[first.f], r.texts[other.f]) } : null }; }).sort((a, b) => b.pairs - a.pairs || b.pipelines - a.pipelines);
  // the same two texts asked for again with another state
  const same = new Map(); for (const p of after) { const k = p.v + ' ' + p.f; if (!same.has(k)) same.set(k, []); same.get(k).push(p); }
  const again = [...same.values()].filter((l) => l.length > 1), why = []; for (const l of again) for (const p of l.slice(1)) { const a = JSON.parse(l[0].state), b = JSON.parse(p.state), keys = Object.keys({ ...a, ...b }).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k])); why.push(keys.join(' and ') || 'nothing: asked for twice'); }
  const took = after.map((p) => (p.to || p.from) - p.from).sort((a, b) => a - b);
  return { all: r.pipes.length, after: after.length, chars: used('v').concat(used('f')).reduce((s, i) => s + r.texts[i].length, 0), median: Math.round(took[took.length >> 1] || 0), last: after.length ? Math.round(Math.max(...after.map((p) => p.to || p.from)) - r.opened) : 0, steps, families, again: { pipelines: why.length, why: tally(why) } };
}
const pad = (v, n) => String(v).padStart(n);
function linesOf(s, top = 25) {
  const out = [`${s.all} pipelines, ${s.after} of them after the picture, the middle one ${s.median} ms, the last ready ${(s.last / 1000).toFixed(1)} s after it; ${(s.chars / 1e6).toFixed(1)} million characters of shader`, '', '  different when worn down to   vertex  fragment  both  with state'];
  for (const t of s.steps) out.push('  ' + t.name.padEnd(28) + pad(t.vertex, 8) + pad(t.fragment, 10) + pad(t.pairs, 6) + pad(t.pipelines, 12));
  out.push('', `asked for again with the same two texts: ${s.again.pipelines}` + (s.again.why.length ? '; what was another: ' + s.again.why.map(([k, n]) => `${k} ${n}`).join(', ') : ''), '', 'families: alike once the numbers are out. texts: how many of them there are now; lists: how many if only list lengths were made one');
  out.push('  texts lists  vert  frag  pipes    ms  chars  whose');
  for (const f of s.families.slice(0, top)) out.push('  ' + pad(f.pairs, 5) + pad(f.atCounts, 6) + pad(f.vertex, 6) + pad(f.fragment, 6) + pad(f.pipelines, 7) + pad(f.ms, 6) + pad(f.chars, 7) + '  ' + f.owners.slice(0, 5).map(([n, c]) => n + (c > 1 ? ' x' + c : '')).join(', ') + (f.owners.length > 5 ? ` and ${f.owners.length - 5} more` : ''));
  if (s.families.length > top) { const rest = s.families.slice(top); out.push(`  and ${rest.length} more families, ${rest.reduce((n, f) => n + f.pairs, 0)} texts, ${rest.reduce((n, f) => n + f.pipelines, 0)} pipelines`); }
  return out;
}
module.exports = { sheetOf, linesOf, worn, STEPS };
