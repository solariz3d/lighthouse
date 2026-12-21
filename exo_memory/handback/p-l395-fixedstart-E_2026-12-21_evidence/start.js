// L395 fixedstart (E): what a builder seat's first request after a fresh wake carried, by part, from each top-level transcript
// (the live session and the attic's retired one). No model call. Bytes are what the row says was sent: the api-request-shape's
// system blocks and tool schemas, each attachment's `rendered` text (a row with no `rendered`, such as hook_success,
// prompt_snapshot or credential_org, is a record and is not sent: counted in notSent), and the user text, before the first assistant row.
//   node start.js     prints one JSON object per transcript file
const fs = require('fs'), path = require('path'), os = require('os');
const SEATS = { A: '3d57124e', B: '5bf9d657', C: '0845a868', E: '07b8a48f', O: '46981c3e', P: '617f22aa' };
const roots = [path.join(os.homedir(), '.claude/projects'), path.join(os.homedir(), '.claude/consonance-attic')];
const txt = (r) => Array.isArray(r) ? r.map((b) => typeof b.content === 'string' ? b.content : typeof b.text === 'string' ? b.text : JSON.stringify(b)).join('') : typeof r === 'string' ? r : '';
for (const [L, h] of Object.entries(SEATS)) for (const root of roots) {
  const d = path.join(root, 'C--Consonance-instances-sibling-' + h); if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d).filter((x) => x.endsWith('.jsonl'))) {
    const o = { seat: L, file: path.join(path.basename(root), f), t: null, total: null, version: null, system: 0, systemBlocks: [], tools: {}, att: {}, user: 0, hookCtx: 0, notSent: {} };
    for (const l of fs.readFileSync(path.join(d, f), 'utf8').split('\n')) {
      if (!l) continue; let v; try { v = JSON.parse(l); } catch { continue; }
      if (v.type === 'api-request-shape' && !o.system && v.shape) {
        o.version = v.version; o.systemBlocks = (v.shape.system || []).map((s) => Buffer.byteLength(s.text || ''));
        o.system = o.systemBlocks.reduce((a, b) => a + b, 0);
        for (const t of v.shape.tools || []) o.tools[t.name || t.type] = Buffer.byteLength(JSON.stringify(t));
      }
      if (v.type === 'assistant' && v.message && v.message.usage) { const u = v.message.usage; o.t = v.timestamp; o.total = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0); break; }
      if (v.type === 'attachment' && v.attachment) { const k = v.attachment.type; if (v.rendered === undefined) { o.notSent[k] = (o.notSent[k] || 0) + 1; continue; } o.att[k] = (o.att[k] || 0) + Buffer.byteLength(txt(v.rendered)); }
      if (v.type === 'user' && v.message) { const c = v.message.content; o.user += Buffer.byteLength(typeof c === 'string' ? c : JSON.stringify(c)); }
    }
    console.log(JSON.stringify(o));
  }
}
