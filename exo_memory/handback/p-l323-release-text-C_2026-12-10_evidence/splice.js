// splice.js: put the plain 0.5.0 section in place of [Unreleased], take the misfiled DX10 entry out of [0.4.43],
// and set README's installer line, link, list and "How fast" line to 0.5.0. Keeps CRLF.
'use strict';
const fs = require('fs'), path = require('path');
const WT = process.argv[2], SEC = process.argv[3];
const one = (s, a, b, what) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`${what}: ${n} matches`); return s.replace(a, () => b); };

// CHANGELOG
const cf = path.join(WT, 'CHANGELOG.md');
let c = fs.readFileSync(cf, 'utf8');
if (!c.includes('\r\n')) throw new Error('CHANGELOG is not CRLF');
const sec = fs.readFileSync(SEC, 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '\n\n').replace(/\n/g, '\r\n');
const i = c.indexOf('## [Unreleased]\r\n'), j = c.indexOf('## [0.4.43] - 2026-12-03\r\n');
if (i < 0 || j < 0 || j < i) throw new Error('headings not found');
c = c.slice(0, i) + sec + c.slice(j);
const k = c.indexOf('- **Every T-180 now stands in the world, including cars whose skin pictures carry a DX10 header.**');
const e = c.indexOf('- **A test export\'s AI line no longer starts on the very edge of the road.**');
if (k < 0 || e < 0 || e < k || c.indexOf('## [0.4.43]') > k) throw new Error('DX10 entry not found under 0.4.43');
c = c.slice(0, k) + c.slice(e);
fs.writeFileSync(cf, c);

// README
const rf = path.join(WT, 'README.md');
let r = fs.readFileSync(rf, 'utf8');
r = one(r, '**The current installer is 0.4.43** (2026-12-03), `T-180.Track.Builder_0.4.43_x64-setup.exe`, from the',
  '**The current installer is 0.5.0** (2026-12-10), `T-180.Track.Builder_0.5.0_x64-setup.exe`, from the', 'installer line');
r = one(r, '[v0.4.43 release](https://github.com/solariz3d/t180-track-builder/releases/tag/v0.4.43)',
  '[v0.5.0 release](https://github.com/solariz3d/t180-track-builder/releases/tag/v0.5.0)', 'link');
r = one(r, 'is listed under\r\n`[0.4.43]`, ', 'is listed under\r\n`[0.5.0]`, `[0.4.43]`, ', 'list');
r = one(r, 'At version 0.4.43 this builder is about 45,000 lines of program code and 65,000 lines of tests, from its first line to thirty-eight releases in about two months.',
  'At version 0.5.0 this builder is about 54,000 lines of program code and 68,000 lines of tests, from its first line to thirty-nine releases in about two and a half months.', 'how fast');
fs.writeFileSync(rf, r);
console.log('ok');
