// D737 E: what one request carried, by part, from a Claude Code transcript. No model call.
// For each transcript folder: the first assistant message.usage (input + cache read + cache create), the api-request-shape's
// system parts and per-tool schema bytes (JSON), and the bytes of each attachment's rendered text sent before the first assistant row.
//   node shape.js <transcript folder> [...more]      prints one JSON object per folder
const fs = require('fs'), path = require('path');
function shape(dir) {
  const out = { dir, usage: null, total: null, system: [], tools: {}, attachments: {} };
  if (!fs.existsSync(dir)) return { ...out, error: 'no transcript folder' };
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.jsonl'));
  if (!files.length) return { ...out, error: 'no .jsonl' };
  for (const f of files) {
    let beforeFirst = true;
    for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
      if (!l) continue;
      let v; try { v = JSON.parse(l); } catch { continue; }
      if (v.type === 'assistant' && v.message && v.message.usage && !out.usage) {
        out.usage = v.message.usage; beforeFirst = false;
        const u = v.message.usage; out.total = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
      }
      if (v.type === 'api-request-shape' && !out.system.length && v.shape) {
        out.system = (v.shape.system || []).map((s) => JSON.stringify(s).length);
        for (const t of v.shape.tools || []) out.tools[t.name || t.type] = JSON.stringify(t).length;
      }
      if (beforeFirst && v.type === 'attachment' && v.attachment) {
        // `rendered` is the text the model is sent; the row also stores the same content structured in `attachment`, so the
        // whole row is about twice what is sent (the 09:06 hand-back's 9,941 B agent figure was the whole row).
        // `rendered` is an array of blocks, each with a string `content` (seen on 2.1.353); a row without it counts its attachment JSON.
        const r = v.rendered, k = v.attachment.type;
        const t = Array.isArray(r) ? r.map((b) => (typeof b.content === 'string' ? b.content : typeof b.text === 'string' ? b.text : JSON.stringify(b))).join('')
          : typeof r === 'string' ? r : JSON.stringify(v.attachment);
        out.attachments[k] = (out.attachments[k] || 0) + Buffer.byteLength(t);
      }
    }
  }
  if (!out.usage) out.error = 'no assistant usage';
  return out;
}
if (require.main === module) {
  const dirs = process.argv.slice(2);
  if (!dirs.length) { console.error('usage: shape.js <transcript folder> [...]'); process.exit(2); }
  for (const d of dirs) console.log(JSON.stringify(shape(d)));
}
module.exports = { shape };
