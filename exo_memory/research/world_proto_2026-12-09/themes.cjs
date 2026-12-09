// themes.cjs (L318, A, scratch): each builder look's void tokens and sky GLSL -> out/themes.json. Read only on the builder snapshot.
// Tokens: SIGIL from app/index.html :root; the rest from app/themes/<look>.css. Sky GLSL: app/preview/sky/index.js patternSource(style).
'use strict';
const fs = require('fs'), path = require('path');
const S = path.join(__dirname, 'builder-ea93c66/app');
const SKY = require(path.join(S, 'preview/sky/index.js'));
const KEYS = ['--sky', '--sky-a', '--sky-b', '--sky-c', '--fog', '--ground-grid', '--accent', '--text', '--bg', '--sky-style', '--vignette'];
function tokens(css) {
  const t = {};
  for (const k of KEYS) { const m = css.match(new RegExp(k.replace(/-/g, '\\-') + '\\s*:\\s*([^;]+);')); if (m) t[k] = m[1].trim(); }
  return t;
}
const rgb = (v) => {
  if (!v) return null;
  let m = v.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/); if (m) return [+m[1], +m[2], +m[3]];
  m = v.match(/^#([0-9a-f]{6})$/i); if (m) return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255);
  return null;
};
const html = fs.readFileSync(path.join(S, 'index.html'), 'utf8');
const root = html.slice(html.indexOf(':root {'), html.indexOf('}', html.indexOf(':root {')));
const looks = { sigil: tokens(root) };
for (const f of fs.readdirSync(path.join(S, 'themes')).filter((n) => n.endsWith('.css'))) looks[f.slice(0, -4)] = tokens(fs.readFileSync(path.join(S, 'themes', f), 'utf8'));
const out = {};
for (const [name, t] of Object.entries(looks)) {
  const style = t['--sky-style'] || 'none', sky = rgb(t['--sky']);
  out[name] = { style, sky, skyA: rgb(t['--sky-a']) || sky, skyB: rgb(t['--sky-b']) || sky, skyC: rgb(t['--sky-c']) || sky, fog: rgb(t['--fog']), grid: rgb(t['--ground-grid']),
    accent: rgb(t['--accent']), text: rgb(t['--text']), glsl: SKY.patternSource(style) };
  const miss = ['sky', 'fog', 'grid', 'accent'].filter((k) => !out[name][k]); if (miss.length) throw new Error(`${name}: no ${miss.join(', ')}`);
}
fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'out/themes.json'), JSON.stringify(out, null, 1));
for (const [n, o] of Object.entries(out)) console.log(n, o.style, 'sky', o.sky.join(' '), 'fog', o.fog.join(' '), 'accent', o.accent.map((x) => x.toFixed(2)).join(' '), o.glsl ? o.glsl.length + ' chars GLSL' : 'no sky pass');
