#!/usr/bin/env node
'use strict';
// job-context.js (L395, pane O): where one job's context went, by source, from its Claude Code transcript. Read-only.
//   node consonance/tools/job-context.js <transcript.jsonl> [<transcript.jsonl> ...] [--json]
// Promoted from a reader's scratch meter (ctxmeter.js, 2026-12-21); the calibration rule below is that meter's.
//
// THE RULE. A REQUEST is one assistant message id (a response is split over several rows that share the id, and every row of an
// id carries the same usage). Context at request k = input_tokens + cache_creation_input_tokens + cache_read_input_tokens.
//   - Request 0's whole context is START: the system prompt and tool listings (not in the transcript), the instructions, the
//     session-start context and the first message.
//   - The growth from request k-1 to k is split in two. The previous response enters at its exact output_tokens: its
//     thinking_tokens to THINKING, the rest to its TEXT and TOOL INPUTS by characters. The remainder goes across what arrived
//     in between, by characters: tool results (READ, BASH (Bash and PowerShell), OTHER TOOLS), HOOKS (hook context injected
//     with a prompt), USER (messages, injections, notifications) and HARNESS (the harness's own reminders).
//   - What a gap cannot place (a response with output but no text or tool input; a remainder with nothing to land on, as when
//     only an image arrived) goes to UNATTRIBUTED, so the sources sum to the last request's context, less rounding.
// Characters are only the split inside one gap; every gap's total is the measured usage, so chars-per-token never sets a total.
//
// EDGES, each counted and said, never dropped silently:
//   - a line that is not JSON (a torn write): counted as `notJson`;
//   - a sidechain row (a subagent's, not this seat's context): counted as `sidechain` and skipped;
//   - a compaction (`system` row, subtype `compact_boundary`): counted; the attribution covers the stretch after the last one,
//     whose first request is its start, and the requests before it are counted apart;
//   - a drop in context with no compaction row: counted as `drops` (its gap's share is negative and is still summed);
//   - an empty transcript, or one with no request: `requests: 0`, and the render says there is nothing to attribute.
const fs = require('fs');

const SOURCES = ['start', 'Read', 'Bash', 'other_tools', 'thinking', 'tool_inputs', 'text', 'hooks', 'user', 'harness', 'unattributed'];

function textOf(c) {
  if (c == null) return '';
  if (typeof c === 'string') return c;
  if (Array.isArray(c)) return c.map(textOf).join('');
  if (c.type === 'text') return c.text || '';
  if (c.type === 'image') return '';
  if (c.content !== undefined) return textOf(c.content);
  return JSON.stringify(c);
}
function countImages(c) {
  if (!c || typeof c !== 'object') return 0;
  if (Array.isArray(c)) return c.reduce((a, x) => a + countImages(x), 0);
  if (c.type === 'image') return 1;
  return c.content !== undefined ? countImages(c.content) : 0;
}
function toolSource(name) {
  if (name === 'Read') return 'Read';
  if (name === 'Bash' || name === 'PowerShell') return 'Bash';
  return 'other_tools';
}
function labelOf(name, input) {
  if (!input) return name;
  if (input.file_path) return name + ' ' + input.file_path + (input.offset ? ' @' + input.offset : '') + (input.limit ? ' +' + input.limit : '');
  if (input.command) return name + ' ' + String(input.command).replace(/\s+/g, ' ').slice(0, 120);
  if (input.pattern) return name + ' ' + input.pattern + ' in ' + (input.path || '.');
  return name + ' ' + JSON.stringify(input).slice(0, 100);
}

/** Parse the transcript's lines -> { rows, notJson }. A blank line is not counted; a line that will not parse is. */
function parseLines(text) {
  const rows = [];
  let notJson = 0;
  for (const line of String(text).split('\n')) {
    if (!line.trim()) continue;
    try { rows.push(JSON.parse(line)); } catch (_) { notJson++; }
  }
  return { rows, notJson };
}

/** The attribution, from parsed rows. */
function analyse(rows, opts = {}) {
  let sidechain = 0;
  const main = [];
  for (const o of rows) { if (o && o.isSidechain) sidechain++; else if (o) main.push(o); }
  // The stretch after the last compaction is the one whose sum is the last request's context.
  let cut = -1;
  main.forEach((o, i) => { if (o.type === 'system' && o.subtype === 'compact_boundary') cut = i; });
  const compactions = main.filter((o) => o.type === 'system' && o.subtype === 'compact_boundary').length;
  const before = new Set();
  let peakBefore = 0;
  for (let i = 0; i < cut; i++) {
    const m = main[i].type === 'assistant' && main[i].message;
    if (m && m.usage && m.id && !before.has(m.id)) { before.add(m.id); peakBefore = Math.max(peakBefore, ctxOf(m.usage)); }
  }

  const requests = [];          // { id, ctx, out, thinking, ts }
  const reqIndex = new Map();   // message id -> index
  const items = [];             // { gap, src, chars, req (for assistant blocks), label, tool }
  const toolUses = new Map();   // tool_use id -> { name, input }
  let images = 0;
  for (const o of main.slice(cut + 1)) {
    if (o.type === 'assistant' && o.message) {
      const m = o.message;
      if (m.usage && m.id && !reqIndex.has(m.id)) {
        reqIndex.set(m.id, requests.length);
        const u = m.usage;
        requests.push({ id: m.id, ts: o.timestamp, ctx: ctxOf(u), out: u.output_tokens || 0, thinking: (u.output_tokens_details && u.output_tokens_details.thinking_tokens) || 0 });
      }
      const k = reqIndex.has(m.id) ? reqIndex.get(m.id) : null;
      // A response's blocks enter the context of the NEXT request (gap k+1). A block with no request yet waits in the open gap.
      const gap = k === null ? requests.length : k + 1;
      for (const c of Array.isArray(m.content) ? m.content : []) {
        if (c.type === 'text') items.push({ gap, req: k, src: 'text', chars: (c.text || '').length });
        else if (c.type === 'thinking' || c.type === 'redacted_thinking') items.push({ gap, req: k, src: 'thinking', chars: (c.thinking || '').length });
        else if (c.type === 'tool_use') {
          toolUses.set(c.id, { name: c.name, input: c.input });
          items.push({ gap, req: k, src: 'tool_inputs', chars: JSON.stringify(c.input || {}).length, tool: c.name });
        }
      }
      continue;
    }
    const gap = requests.length;   // everything else arrives before the next request
    if (o.type === 'user' && o.message) {
      const mc = o.message.content;
      if (Array.isArray(mc) && mc.some((x) => x && x.type === 'tool_result')) {
        for (const c of mc) {
          if (!c || c.type !== 'tool_result') { items.push({ gap, src: 'user', chars: textOf(c).length }); continue; }
          const tu = toolUses.get(c.tool_use_id) || { name: '?', input: null };
          images += countImages(c.content);
          items.push({ gap, src: toolSource(tu.name), chars: textOf(c.content).length, tool: tu.name, label: labelOf(tu.name, tu.input), filePath: tu.name === 'Read' && tu.input ? tu.input.file_path : null });
        }
      } else {
        images += countImages(mc);
        items.push({ gap, src: 'user', chars: textOf(mc).length });
      }
      continue;
    }
    if (o.type === 'attachment' && o.attachment) {
      const rendered = Array.isArray(o.rendered) ? o.rendered.map((r) => textOf(r && r.content)).join('') : '';
      if (!rendered) continue;   // not sent to the model (hook_success logs, snapshots, records)
      items.push({ gap, src: o.attachment.type === 'hook_additional_context' ? 'hooks' : 'harness', chars: rendered.length });
    }
    // Every other row type (system, api-request, file-history, ...) is the app's own record, not context.
  }

  const tokens = Object.fromEntries(SOURCES.map((s) => [s, 0]));
  const n = Object.fromEntries(SOURCES.map((s) => [s, 0]));
  const chars = Object.fromEntries(SOURCES.map((s) => [s, 0]));
  const R = requests.length;
  for (const it of items) { if (it.gap >= R) continue; const s = it.gap === 0 ? 'start' : it.src; n[s]++; chars[s] += it.chars; }
  let drops = 0;
  const gapItems = Array.from({ length: R }, () => []);
  for (const it of items) if (it.gap < R) gapItems[it.gap].push(it);
  for (let g = 0; g < R; g++) {
    if (g === 0) { tokens.start += requests[0].ctx; continue; }
    const d = requests[g].ctx - requests[g - 1].ctx;
    if (d < 0) drops++;
    const prev = requests[g - 1];
    const own = gapItems[g].filter((it) => it.req === g - 1);
    const other = gapItems[g].filter((it) => it.req !== g - 1);
    const th = Math.min(prev.thinking, prev.out);
    tokens.thinking += th;
    const rest = prev.out - th;
    const restItems = own.filter((it) => it.src !== 'thinking');
    const rc = restItems.reduce((a, it) => a + it.chars, 0);
    if (rc > 0) for (const it of restItems) { it.tok = (rest * it.chars) / rc; tokens[it.src] += it.tok; }
    else tokens.unattributed += rest;
    const remain = d - prev.out;
    const oc = other.reduce((a, it) => a + it.chars, 0);
    if (oc > 0) for (const it of other) { it.tok = (remain * it.chars) / oc; tokens[it.src] += it.tok; }
    else tokens.unattributed += remain;
  }
  const sum = SOURCES.reduce((a, s) => a + tokens[s], 0);
  const ctxLast = R ? requests[R - 1].ctx : 0;
  const bySource = Object.fromEntries(SOURCES.map((s) => [s, { n: n[s], chars: chars[s], tokens: Math.round(tokens[s]) }]));
  const results = items.filter((it) => it.gap > 0 && it.gap < R && it.tool && it.label);
  const top = results.slice().sort((a, b) => b.tok - a.tok).slice(0, opts.top || 10).map((it) => ({ label: it.label, chars: it.chars, tokens: Math.round(it.tok) }));
  const reads = new Map();
  for (const it of results) {
    if (!it.filePath) continue;
    const key = String(it.filePath).replace(/\\/g, '/').toLowerCase();
    const r = reads.get(key) || { path: it.filePath, n: 0, tokens: 0, laterTokens: 0 };
    if (r.n > 0) r.laterTokens += it.tok;
    r.n++; r.tokens += it.tok;
    reads.set(key, r);
  }
  const repeatedReads = [...reads.values()].filter((r) => r.n > 1).sort((a, b) => b.laterTokens - a.laterTokens)
    .map((r) => ({ path: r.path, n: r.n, tokens: Math.round(r.tokens), laterTokens: Math.round(r.laterTokens) }));
  return {
    requests: R, ctxFirst: R ? requests[0].ctx : 0, ctxLast, ctxMax: R ? Math.max(...requests.map((r) => r.ctx)) : 0,
    firstTs: R ? requests[0].ts : null, lastTs: R ? requests[R - 1].ts : null,
    output: requests.reduce((a, r) => a + r.out, 0), thinkingOutput: requests.reduce((a, r) => a + r.thinking, 0),
    sidechain, compactions, requestsBeforeCompaction: before.size, peakBeforeCompaction: peakBefore, drops, images,
    bySource, sum: Math.round(sum), sumDiffPct: ctxLast ? Math.abs(sum - ctxLast) / ctxLast * 100 : 0,
    top, repeatedReads,
  };
}
function ctxOf(u) { return (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0); }

/** One transcript file -> its attribution, with the line counts. A file that cannot be read throws (loud, not an empty job). */
function meter(file, opts = {}) {
  const text = fs.readFileSync(file, 'utf8');
  const { rows, notJson } = parseLines(text);
  return { file, lines: rows.length + notJson, notJson, ...analyse(rows, opts) };
}

const fmt = (x) => Math.round(x).toLocaleString('en-US');
function render(r) {
  const out = [];
  out.push('job-context: ' + r.file);
  const said = [r.lines + ' lines', r.notJson + ' not JSON', r.sidechain + ' sidechain rows skipped', r.compactions + ' compactions', r.drops + ' drops without a compaction', r.images + ' images (0 characters: their tokens fall to the rest of their gap)'];
  out.push('  ' + said.join(', '));
  if (r.compactions) out.push('  attributed: the stretch after the last compaction; ' + r.requestsBeforeCompaction + ' requests before it, peak ' + fmt(r.peakBeforeCompaction));
  if (!r.requests) { out.push('  no requests: nothing to attribute'); return out.join('\n'); }
  out.push('  ' + r.requests + ' requests, ' + r.firstTs + ' -> ' + r.lastTs + ', context ' + fmt(r.ctxFirst) + ' -> ' + fmt(r.ctxLast) + ' (peak ' + fmt(r.ctxMax) + '), output ' + fmt(r.output) + ' (thinking ' + fmt(r.thinkingOutput) + ')');
  out.push('  source        items   chars         tokens     share');
  for (const s of SOURCES) {
    const b = r.bySource[s];
    out.push('  ' + s.padEnd(13) + String(b.n).padStart(6) + fmt(b.chars).padStart(12) + fmt(b.tokens).padStart(15) + ((b.tokens / r.ctxLast * 100).toFixed(1) + '%').padStart(9));
  }
  out.push('  sum ' + fmt(r.sum) + ' against the last request\'s context ' + fmt(r.ctxLast) + ' (' + r.sumDiffPct.toFixed(3) + '% apart)');
  if (r.top.length) { out.push('  largest tool results (tokens):'); for (const t of r.top) out.push('    ' + fmt(t.tokens).padStart(8) + '  ' + t.label); }
  if (r.repeatedReads.length) { out.push('  files Read more than once (tokens after the first):'); for (const x of r.repeatedReads.slice(0, 10)) out.push('    ' + fmt(x.laterTokens).padStart(8) + '  x' + x.n + '  ' + x.path); }
  return out.join('\n');
}

function main(argv) {
  const files = argv.filter((a) => a !== '--json');
  if (!files.length || files.some((a) => a.startsWith('--'))) { console.error('usage: node job-context.js <transcript.jsonl> [...] [--json]'); return 2; }
  const results = files.map((f) => meter(f));
  console.log(argv.includes('--json') ? JSON.stringify(results, null, 1) : results.map(render).join('\n\n'));
  return 0;
}

if (require.main === module) process.exit(main(process.argv.slice(2)));
module.exports = { analyse, parseLines, meter, render, SOURCES };
