'use strict';
/* A silent film of what a page shows while something runs: every picture the browser makes of it, at the time it was made. A stop is a picture that stands. */
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');

/** film(cdp, dir, on, { wide, high }) -> the mp4 beside dir, or null where the page made fewer than two pictures; dir is made and taken away again. */
async function film(cdp, dir, on, { wide = 960, high = 600 } = {}) { fs.mkdirSync(dir, { recursive: true }); const at = []; const f = (e) => { const n = at.length; at.push(e.metadata.timestamp); fs.writeFileSync(path.join(dir, String(n).padStart(5, '0') + '.jpg'), Buffer.from(e.data, 'base64')); cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}); };
  cdp.on('Page.screencastFrame', f); await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: wide, maxHeight: high });
  try { await on(); } finally { await cdp.send('Page.stopScreencast'); cdp.off('Page.screencastFrame', f); }
  if (at.length < 2) return null; const list = path.join(dir, 'list.txt'); fs.writeFileSync(list, at.map((t, i) => `file '${String(i).padStart(5, '0')}.jpg'\nduration ${i + 1 < at.length ? Math.max(0.001, at[i + 1] - t).toFixed(4) : 0.5}`).join('\n') + '\n');
  const to = dir + '.mp4', r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-vf', 'fps=30,pad=ceil(iw/2)*2:ceil(ih/2)*2', '-pix_fmt', 'yuv420p', to], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0) throw new Error('ffmpeg: ' + (r.stderr || r.error)); fs.rmSync(dir, { recursive: true, force: true }); return to; }

module.exports = { film };
