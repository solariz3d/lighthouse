// L362 defer (E): per defer2 launch, (a) frames after the lift, (b) each glide's [to, at ms after the lift, warm at go, far left, warm at land],
// the errors, the "could not make car N ready" count, and the far warm's log. Run in C:/consonance-scratch/e-l362-defer/ev.
const fs = require('fs');
for (const f of fs.readdirSync('.').filter((f) => /^defer2-(pick|open|glide)60-\d\.json$/.test(f)).sort()) {
  const j = JSON.parse(fs.readFileSync(f)), s = j.summary, L = (s.far && s.far.log) || [];
  const couldNot = j.logs.filter((x) => /could not make/.test(JSON.stringify(x))).length, pre = j.logs.filter((x) => /_precompilationState/.test(JSON.stringify(x))).length;
  const car = L.map((x) => x.carMs).filter((x) => x != null);
  console.log(f, '| errors', s.errors, 'couldNot', couldNot, 'precompState', pre, '| far n', L.length, 'left', s.far && s.far.left, 'carMs', Math.min(...car).toFixed(0) + '-' + Math.max(...car).toFixed(0),
    '| glides', JSON.stringify(((s.glide && s.glide.out) || []).map((o) => [o.to, o.atMs, o.warmAtGo, o.farLeft, o.warmAtLand])));
}
