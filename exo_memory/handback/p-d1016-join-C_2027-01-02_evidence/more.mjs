// what a walk down the middle does not show: pushing on every wall, the stage, hopping the parapet, a car on its plate, and nobody stuck from any spot of the hall. node more.mjs <protos>
import { pathToFileURL } from 'node:url';
const W = pathToFileURL('C:/consonance-scratch/c-d988/app/home/world/').href, im = (f) => import(W + f), n = Number(process.argv[2] || 3);
const { hubSizes } = await im('hub/sizes.js'), F = await im('walk/feet.js'), H = await im('walk/hall.js'), { createWalker } = await im('walk/walker.js'), { protosPlan, place } = await im('areas/protos/plan.js'), G = await im('areas/protos/stage_plan.js'), { poolSolids } = await im('roadside/ring/index.js'), { hallSpots } = await im('hub/speakers_plan.js');
const S = hubSizes(14), P = protosPlan({ edge: S.gate.r1, back: S.back.a, cars: n }), m = place(P, 0, 0), yaw = (x, z) => Math.atan2(m[0] - x, m[1] - z);
const cars = P.bays.map((b) => { const [x, z] = place(P, b.x, b.z); return F.carSolid(x, z, yaw(x, z), 4.8, 2, P.top + 0.16); });
const q = G.stageSpot(P), at = F.standAt(S, 0), w = createWalker([...F.hubSolids(S), ...poolSolids(S.gate.r1), ...H.hallSolids(G.withStage(P), S), ...G.stageSolids(P), ...cars, F.carSolid(q.x, q.z, q.yaw, 4.3, 1.9, q.y)], { back: at, bound: H.boundsOf(F.BOUND, P) });
const own = (s) => { const c = Math.cos(P.a), k = Math.sin(P.a); return [s.x * c + s.z * k - P.c, -s.x * k + s.z * c]; };
const go = (x, z, sec, jump = false) => { let put = false; const [X, Z] = place(P, x, z); for (let i = 0; i < 240 * sec; i++) { const s = w.state(), d = Math.hypot(X - s.x, Z - s.z); if (d < 0.4) break; w.tick({ wx: (X - s.x) / d, wz: (Z - s.z) / d, forward: true, jump: jump && i % 200 < 40 }); const e = w.state(); if (Math.hypot(e.x - s.x, e.z - s.z) > 1) put = true; } return put; };
const spawn = (x, z, y = P.top) => { const [X, Z] = place(P, x, z); w.spawn({ x: X, y, z: Z }); }, still = () => { for (let i = 0; i < 150; i++) w.tick({}); };
const out = [`-- ${n} protos`], say = (t) => { const s = w.state(), [x, z] = own(s); out.push(`${t}: x ${x.toFixed(2)} z ${z.toFixed(2)} y ${s.y.toFixed(2)}`); };
spawn(-9, 0); go(-5.2, 0, 4); say('walks at the stage'); go(0, 0, 6, true); say('jumps up to the car');
const mid = -P.c + P.bridge.up + 2; for (const v of [6, -6]) { spawn(mid, 0); go(mid, v, 5); say('pushes at the parapet'); }
for (const s of hallSpots(P).slice(0, 2)) { spawn(s.own[0] * 0.92, s.own[1] * 0.92); go(s.own[0] * 1.05, s.own[1] * 1.05, 3); say(`pushes at the speaker ${(s.turn * 57.3 - 180).toFixed(0)} deg`); }
const b = P.bays[0]; spawn(b.x * 0.6, b.z * 0.6); go(b.x, b.z, 4); say(`pushes at the car at ${b.x.toFixed(1)}, ${b.z.toFixed(1)}`);
let puts = 0, tried = 0; const stuck = [];
for (let r = 7; r < 28; r += 2) for (let a = 0; a < 6.28; a += 0.21) { const x = r * Math.cos(a), z = r * Math.sin(a); let most = 0; tried++; for (const t of [0, 1.57, 3.14, 4.71]) { spawn(x, z, P.top + 1.3); still(); const c = own(w.state()); if (go(c[0] + 3 * Math.cos(t), c[1] + 3 * Math.sin(t), 1.2)) puts++; const e = own(w.state()); most = Math.max(most, Math.hypot(e[0] - c[0], e[1] - c[1])); } if (most < 0.6) stuck.push(`${x.toFixed(1)}/${z.toFixed(1)}`); }
spawn(18, 13); let p = go(44, 32, 10); say(`on past the far side${p ? ' PUT BACK' : ''}`);
spawn(mid, 0); go(mid, 14, 6, true); say('over the parapet'); p = go(-P.c + S.edge + 2, 30, 10, true); say(`and out of the pool${p ? ' PUT BACK' : ''}`);
console.log(`${out.join('\n')}\nfrom ${tried} spots: put back ${puts}, cannot leave ${stuck.length} ${stuck.slice(0, 6)}`);
for (const t of G.STAIR.at) { const c = Math.cos(t), k = Math.sin(t); spawn(7.5 * c, 7.5 * k); go(3.2 * c, 3.2 * k, 4); const s = w.state(), [x, z] = own(s); const b = own(w.state()); go(7.5 * c, 7.5 * k, 4); const e = own(w.state()); console.log(`step ${(t * 57.3).toFixed(0)}: walks up to r ${Math.hypot(x, z).toFixed(2)}, ${(s.y - P.top).toFixed(2)} over the floor; back at r ${Math.hypot(...e).toFixed(2)}`); }
