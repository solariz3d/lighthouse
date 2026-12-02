// actread.js: pane C, L279 replay read. AC's telemetry dump (telemetry.act, a copy), read by its layout as found in the bytes (inferred from them, no spec):
//   each channel is a block starting with its name (16 bytes), then uint32 words 10, 0, 4, 0, <name length>, <rate Hz>, <samples>, ...; a 1,068-byte header;
//   then <samples> float32. Prints each channel's name, rate, count, and its first/last values and range.
const fs = require('fs'), b = fs.readFileSync('telemetry.act'), s = b.toString('latin1');
const names = ['LAP_BEACON', 'STEERANGLE', 'SPEED', 'THROTTLE', 'BRAKE', 'GEAR', 'CLUTCH', 'RPMS', 'SPLINE_POSITION', 'SUS_TRAVEL_LF', 'SUS_TRAVEL_RF', 'SUS_TRAVEL_LR', 'SUS_TRAVEL_RR'];
const ch = {};
for (const n of names) {
  let at = -1, from = 0; while ((at = s.indexOf(n, from)) >= 0) { if (b.readUInt32LE(at + 16) === 10 && b.readUInt32LE(at + 24) === 4) break; from = at + 1; }
  if (at < 0) { console.log(n, 'no block'); continue; }
  const rate = b.readUInt32LE(at + 36), cnt = b.readUInt32LE(at + 40), d0 = at + 1068, v = []; for (let i = 0; i < cnt; i++) v.push(b.readFloatLE(d0 + i * 4));
  ch[n] = { at, rate, cnt, v };
  const fin = v.filter(Number.isFinite); console.log(n, 'at', at, 'rate', rate, 'n', cnt, 'secs', (cnt / rate).toFixed(2), 'min', Math.min(...fin).toFixed(3), 'max', Math.max(...fin).toFixed(3), 'first', v.slice(0, 3).map((x) => x.toFixed(3)).join(','), 'last', v.slice(-3).map((x) => x.toFixed(3)).join(','), 'end of data', d0 + cnt * 4);
}
fs.writeFileSync('act.json', JSON.stringify(Object.fromEntries(Object.entries(ch).map(([k, x]) => [k, { rate: x.rate, v: x.v }]))));
