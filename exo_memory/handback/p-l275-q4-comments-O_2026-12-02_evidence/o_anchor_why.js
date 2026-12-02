// o_anchor_why.js (scratch): why did o_anchors.js not flag B4? Replays its steps for the one literal.
'use strict';
const { execFileSync } = require('child_process');
const { comments } = require('./o_strip.js');
const W = 'C:/Consonance/t180-wt-o-l275';
const git = (...a) => execFileSync('git', ['-C', W, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const H = 'app/test/core-bank-carry-mutation.test.js', NEEDLE = "own turn (D677)";
for (const rev of ['98ff3b0', 'b354083']) {
  const t = git('show', `${rev}:${H}`);
  let s = '', at = 0; for (const c of comments(t, 'js')) { s += t.slice(at, c.start) + c.text.replace(/[^\n]/g, ' '); at = c.end; } s += t.slice(at);
  const k = t.indexOf(NEEDLE);
  const inComment = comments(t, 'js').some((c) => c.start <= k && k < c.end);
  const re = /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\$]|\\.|\$(?!\{))*`/g;
  let lit = null; for (const m of s.matchAll(re)) if (m[0].includes(NEEDLE)) lit = m[0];
  const cnt = (h, n) => h.split(n).length - 1;
  let v = null; try { v = lit && Function('"use strict"; return ' + lit)(); } catch (e) { v = 'EVAL FAILED ' + e.message; }
  const before = git('show', `${rev === '98ff3b0' ? '98ff3b0' : 'b354083'}:app/core/panel.js`);
  console.log(JSON.stringify({ rev, needleAt: k, needleInsideAComment: inComment, literalFound: !!lit, value: v && String(v).slice(0, 90), countInPanelBase: v ? cnt(before, v) : null, harnessNamesPanel: t.includes('panel.js'), howPIsDefined: (t.match(/const P = [^;]*;/) || [''])[0] }));
}
