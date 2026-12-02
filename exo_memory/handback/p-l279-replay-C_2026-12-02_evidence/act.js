// act.js: pane C, L279 replay read. What the telemetry copy (telemetry.act) is: blackbox's parseTelemetry tried on it, its header words, and printable strings;
// and the replay's own telemetry tail (rp.telemetry) as the parser reads it.
const fs = require('fs'), R = require('C:/Users/zackn/blackbox/ui/acreplay.js');
const b = fs.readFileSync('telemetry.act'); let t = null;
try { t = R.parseTelemetry(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); console.log('parseTelemetry on .act:', t ? JSON.stringify(Object.keys(t)).slice(0, 200) : t); } catch (e) { console.log('parseTelemetry on .act refused:', e.message.slice(0, 120)); }
console.log('first 16 uint32:', Array.from({ length: 16 }, (_, i) => b.readUInt32LE(i * 4)).join(' '));
const strs = (b.toString('latin1').match(/[ -~]{6,}/g) || []); console.log('printable runs >= 6:', strs.length, JSON.stringify(strs.slice(0, 12)));
const r = fs.readFileSync('run.acreplay'), rp = R.parseReplay(r.buffer.slice(r.byteOffset, r.byteOffset + r.byteLength));
console.log('replay telemetry tail:', rp.telemetry ? JSON.stringify(Object.fromEntries(Object.entries(rp.telemetry).map(([k, v]) => [k, v && v.length !== undefined ? `len ${v.length}` : typeof v === 'object' ? Object.keys(v || {}).slice(0, 12).join(',') : v]))).slice(0, 600) : rp.telemetry);
