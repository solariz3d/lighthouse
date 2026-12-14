// node score.cjs <frames dir of PNGs> <reference dir of .u8 (2x supersampled, box-filtered)> [from] [to] [x0 y0 w h]
// err: mean |frame - ref| (luma, 0-255); errFlicker: mean |e(t) - e(t-1)|, the aliasing error changing frame to frame (the crawl); over24: its pops
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const src = fs.readFileSync(path.join(__dirname, 'shim.cjs'), 'utf8'), png = eval('(' + src.slice(src.indexOf('function png('), src.indexOf('\n(async')).trim() + ')');
const [, , FD, RD, A = 30, B = 120, X0, Y0, CW, CH] = process.argv, W = 2538;
let ab = 0, fl = 0, fo = 0, n = 0, m = 0, prev = null;
for (let t = +A; t < +B; t++) {
  const R = fs.readFileSync(path.join(RD, String(t).padStart(3, '0') + '.u8')), F = png(fs.readFileSync(path.join(FD, String(t).padStart(3, '0') + '.png'))).L, H = Math.floor(R.length / W);
  const x0 = +(X0 || 0), y0 = +(Y0 || 0), cw = +(CW || W), ch = +(CH || H), e = new Float32Array(cw * ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const i = (y0 + y) * W + x0 + x, k = y * cw + x; e[k] = F[i] - R[i]; ab += Math.abs(e[k]); n++; }
  if (prev) for (let k = 0; k < e.length; k++) { const v = Math.abs(e[k] - prev[k]); fl += v; if (v > 24) fo++; m++; } prev = e;
}
console.log(JSON.stringify({ frames: FD.split(/[\\/]/).slice(-2, -1)[0], ref: RD.split(/[\\/]/).slice(-2, -1)[0], region: X0 ? [+X0, +Y0, +CW, +CH] : 'whole', err: +(ab / n).toFixed(3), errFlicker: +(fl / m).toFixed(3), over24: +(100 * fo / m).toFixed(3) + '%' }));
