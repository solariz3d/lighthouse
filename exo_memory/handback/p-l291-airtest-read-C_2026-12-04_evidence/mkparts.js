// mkparts.js (pane C, L291 read): copies of B's carout-pitch parts (read only) into at/<name>/, each with one change to the module,
// for running B's airtest.js unchanged against them. The needle must appear exactly once.
'use strict'; const fs = require('fs'), path = require('path');
const SRC = 'C:/consonance-scratch/b-l291/wt/driver/parts/carout-pitch';
const M = { asis: null,
  signflip: ['return clamp01(M.KP * (M.REF - alpha) - M.KD * rate)', 'return clamp01(M.KP * (alpha - M.REF) - M.KD * rate)'],
  nohold: ['return clamp01(M.KP * (M.REF - alpha) - M.KD * rate)', 'return 0'],
  ref_m20: ['M.REF = 3.5 ', 'M.REF = -20 '],
  kp_half: ['M.KP = 0.75 ', 'M.KP = 0.5 '],
  ref_0: ['M.REF = 3.5 ', 'M.REF = 0 '],
  bneutral_nohold: ["      why = 'b-neutral'", "      u, why = 0, 'b-neutral'"],
};
for (const [name, ch] of Object.entries(M)) {
  const dst = path.join(__dirname, name); fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(SRC)) fs.copyFileSync(path.join(SRC, f), path.join(dst, f));
  if (ch) { const p = path.join(dst, 't180_airpitch.lua'), s = fs.readFileSync(p, 'utf8'); const n = s.split(ch[0]).length - 1;
    if (n !== 1) throw new Error(`${name}: needle found ${n} times`); fs.writeFileSync(p, s.replace(ch[0], ch[1])); }
  console.log(name, fs.readdirSync(dst).join(' '));
}
