// the jump's take-off speed and where both falls land, from the builder's own validate (no mesh)
const R = 'C:/consonance-scratch/o-l365/wt/', D = require(R + 'src/doc/index.js'), { buildPath } = require(R + 'src/geom/index.js'), { validate } = require(R + 'src/validate/index.js');
const doc = D.parse(require('fs').readFileSync('hub_circuit.t180b', 'utf8'));
const segs = D.resolve({ ...doc, closed: false }).segments, p = buildPath(segs, { step: 2, closed: true });
const v = validate(p, segs, { csp: true, fullSpeed: true });
for (const j of v.jumps || []) console.log(JSON.stringify({ s: j.s, kmh: +(j.speed * 3.6).toFixed(0), gap: j.gap, climb: j.climb, rampDeg: j.rampDeg, minSpeed: j.minSpeed, landings: j.landings }).slice(0, 900));
const g = segs.filter((x) => x.kind === 'gap' || /jump|land/.test(x.word || '')); console.log(g.map((x) => `${x.kind}/${x.word}/${x.length.toFixed(1)}`).join(' '));
