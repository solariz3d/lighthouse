// edit-docs2.js (E, L321 item 2): the world map lines and a CHANGELOG Changed entry; CRLF kept.
const fs = require('fs'), W = 'C:/consonance-scratch/e-l321/wt/';
function edit(f, from, to) { const p = W + f, s = fs.readFileSync(p, 'utf8'); const n = s.split(from).length - 1; if (n !== 1) throw new Error(`${f}: ${n} matches of ${from.slice(0, 40)}`); fs.writeFileSync(p, s.replace(from, to)); }
edit('MAP.md', "world_read(path)` hands over the bytes of only such a kn5 or a skin's picture (",
  "world_read(path, maxSide?)` hands over the bytes of only such a kn5 or a skin's picture, a DDS made at most `maxSide` a side when asked (`shrink_dds`, L321: cut to a stored level, or a whole-byte uncompressed file box-averaged; anything else as it is) (");
edit('MAP.md', "`W` the timing harness's surface).",
  "`W` the timing harness's surface; L321: only the chosen car reads its skins' full pictures before the first frame, the others wear `SMALL_SIDE` copies until chosen or within `SHARP`, `W.mapSide(i)` says which).");
const C = W + 'CHANGELOG.md', s = fs.readFileSync(C, 'utf8'), at = s.indexOf('### Changed\r\n\r\n');
if (at < 0 || at > s.indexOf('## [0.4.43]')) throw new Error('no Unreleased Changed section');
fs.writeFileSync(C, s.slice(0, at + 15) + "- **The world opens on smaller skins for the cars around the chosen one** (L321). A T-180 skin picture is 4096 x 4096 with no smaller levels stored (67.1 MB), and moving it to the page took about 280 ms (L320). Now only the chosen car reads its full pictures before the world's first frame; every other car wears a copy at most 1024 a side, made by the native read before it crosses (4.2 MB), and the full pictures stream in for the chosen car and the one either side of it, after the first frame and on every glide. The chosen car looks as before. Under reduced motion, a car chosen by a cut wears its small copy until its full one is in.\r\n" + s.slice(at + 15));
