// Why do some dots differ? The shipped palms against themselves with one thing changed: of two leaves at the very same depth the first one drawn stays, not the last ("less").
// If that alone moves as many dots as the one list does, the dots are leaves that share a depth. node cause.js <checkout> <out dir> <date>
const fs = require('fs'), Module = require('module'), F = 'C:/consonance-scratch/c-l404-out/pics.js'; let t = fs.readFileSync(F, 'utf8');
const one = (a, b) => { if (t.split(a).length !== 2) throw new Error('not once: ' + a); t = t.replace(a, () => b); };
one("for (const k of ['again', 'one', 'three', 'none'])", "for (const k of ['again', 'one', 'less', 'none'])");
one("take = async (k) => { T.arm(k); ", "take = async (k) => { T.arm(k === 'less' ? 'tiles' : k); pv.v.tiles.traverse((o) => { if (o.isMesh) o.material.depthFunc = k === 'less' ? 2 : 3; }); ");
one("three: await b64(P.three.c)", "less: await b64(P.less.c)");
one("for (const [id, pose] of Object.entries(POSES)) {", "for (const [id, pose] of Object.entries(POSES)) { if (!['road', 'mid', 'far'].includes(id)) continue;");
const m = new Module(F); m.filename = F; m.paths = Module._nodeModulePaths(__dirname); m._compile(t, F);
