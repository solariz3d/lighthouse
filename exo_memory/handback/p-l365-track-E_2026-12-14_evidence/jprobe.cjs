// node jprobe.cjs: the Paperclip jump at several (gap, drop): its take-off speed and where both falls land, from the builder's own validate (no mesh)
const B = 'C:/consonance-scratch/e-l365-trackwt/', D = require(B + 'src/doc/index.js'), { buildPath } = require(B + 'src/geom/index.js'), { validate } = require(B + 'src/validate/index.js');
const doc0 = D.parse(require('fs').readFileSync('paperclip.try.t180doc', 'utf8')), jw = doc0.words.find((w) => w.word === 'jump');
const tries = JSON.parse(process.argv[2] || '[[90,6]]');
for (const [gap, drop] of tries) {
  const doc = D.editWord(doc0, jw.id, { handles: { ...jw.handles, gap, drop } });
  const segs = D.resolve({ ...doc, closed: false }).segments, p = buildPath(segs, { step: 2, closed: true });
  const v = validate(p, segs, { csp: true, fullSpeed: true });
  for (const j of v.jumps || []) console.log(gap, drop, JSON.stringify({ kmh: +(j.speed * 3.6).toFixed(0), gap: j.gap, climb: j.climb, rampDeg: j.rampDeg, landings: j.landings }).slice(0, 600));
  console.log('  red', v.red.length, 'amber', (v.amber || []).length);
}
