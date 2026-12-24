// node his_way.mjs : bake.mjs, roads.mjs and make_page.mjs changed for HIS way on (no bridge; a ledge that climbs to the top over the river, then the top to the east rim road)
import fs from 'node:fs'; const ed = (f, src, L) => { let s = fs.readFileSync(src, 'utf8'); for (const [a, b] of L) { const c = s.split(a).length - 1; if (c !== 1) throw new Error(f + ': ' + c + ' times: ' + a.slice(0, 90)); s = s.replace(a, () => b); } fs.writeFileSync(f, s); console.log(f, L.length, 'changes'); };
ed('bake.mjs', 'with_bridge/bake.mjs', [
  ['grid(-4740, -1380, -2060, 40, 3), G0', 'grid(-4992, -1380, -3180, 40, 3.5), G0'],
  ['BR = [[-3838, -1735], [-4304, -1797]], V2', 'V2'],
  ['let w = way.slice(3, -4);', 'let w = way.slice(3, -5);'],
  ['const u = [BR[1][0] - BR[0][0], BR[1][1] - BR[0][1]], m = Math.hypot(...u), on = (d) => [BR[0][0] + u[0] / m * d, BR[0][1] + u[1] / m * d]; return [...head, ...w, on(-26), on(0), ...[.2, .4, .6, .8].map((k) => on(k * m)), on(m), on(m + 30), [-4392, -1832], [-4452, -1884], [-4545, -1928], [-4640, -1928], [-4712, -1921]]; })();', 'return [...head, ...w, [-4745, -2884], [-4800, -2876]]; })();'],
  [', s0 = nearest(BR[0], p2), s1 = nearest(BR[1], p2);', ', s0 = -99, s1 = -99, CL = [1190, 2480];'],
  ['Math.max(289, Math.min(309, land.at(...v)))), 60); y2 = soft(y2, 40); {', 'Math.max(268, Math.min(434, land.at(...v)))), 60); y2 = soft(y2, 40); {'],
  ['const yb = [299, 306]; for (let i = 0; i < n2; i++) { const t = (S2[i] - S2[s0]) / (S2[s1] - S2[s0]), b = mix(yb[0], yb[1], t); const w = ss(S2[s0] - 140, S2[s0] - 20, S2[i]) * (1 - ss(S2[s1] + 20, S2[s1] + 140, S2[i])); y2[i] = mix(y2[i], Math.max(yb[0] - 2, Math.min(yb[1] + 2, b)), w); } ', ''],
  ["'tightest', (1 / Math.max(...b2.map(Math.abs))).toFixed(0), 'm; bridge', (S2[s1] - S2[s0]).toFixed(0), 'm long,', Math.max(...deep.slice(s0, s1).map((v) => -v)).toFixed(0), 'm up; deepest cut'", "'tightest', (1 / Math.max(...b2.map(Math.abs))).toFixed(0), 'm; most fill', Math.max(...deep.map((v) => -v)).toFixed(0), 'at', S2[deep.indexOf(Math.min(...deep))].toFixed(0), 'deepest cut'"],
  ['* (z + (onTop ? 846 : 800))) || 1) : 0,', '* (z + (onTop ? 846 : 800))) || 1) : p === p2 && S2[i] > CL[0] && S2[i] < CL[1] ? -1 : 0,'],
  ['fill += (v - was) * 9 : cut += (was - v) * 9;', 'fill += (v - was) * G.d * G.d : cut += (was - v) * G.d * G.d;'],
  ["slot: S[n - 1] + S[jm] - S[j2] + S2[slotAt.indexOf(Math.max(...slotAt))], bridge: S[n - 1] + S[jm] - S[j2] + (S2[s0] + S2[s1]) / 2 }", "ledge: S[n - 1] + S[jm] - S[j2] + 560, gap: S[n - 1] + S[jm] - S[j2] + 1130, river: S[n - 1] + S[jm] - S[j2] + 1850, plateau: S[n - 1] + S[jm] - S[j2] + 3300 }"],
]);
ed('roads.mjs', 'roads.mjs', fs.readFileSync('roads.mjs', 'utf8').includes('Q.east') ? [] : [["cut(NET.curve(Q.loop, 6), 8, 0);", "cut(NET.curve(Q.loop, 6), 8, 0); cut(NET.curve([[-4479, -2302], [-4487, -2478], [-4540, -2661], [-4790, -2852], [-4985, -3010], [-5060, -3142]], 6), 8, 0); // Q.east: the piece of the east rim road he drew into"]]);
ed('make_page.mjs', 'with_bridge/make_page.mjs', [
  ['once("if(Y>520)break", "if(Y>470)break");', 'once("if(Y>520)break", "if(Y>560)break");'],
  ["const st=[.52,.27,.17],N0=B-A", "if(A<0)return;const st=[.52,.27,.17],N0=B-A"],
  ["'HI=335;'".replace(/'/g, '"'), '"HI=455;"'],
  ["[SETS.neu.marks.slot,'the slot'],[SETS.neu.marks.bridge,'high bridge']", "[SETS.neu.marks.ledge,'the ledge'],[SETS.neu.marks.river,'over the river'],[SETS.neu.marks.plateau,'along the top']"],
  ["const O=D.NEW.over,[A,B]=D.NEW.span,mid=O[(A+B)>>1],sl=O[D.NEW.OS.findIndex(v=>v>1290)];return{whole:['The whole way','Up the mountain on the left, past the lookout, then on along the top to the rim road.',[-2950,140,-1050],.30,.62,3700]", "const O=D.NEW.over,at=(m)=>O[D.NEW.OS.findIndex(v=>v>m)];return{whole:['The whole way','Up the mountain, past the car park, then on beside the river the way you drew it, to the east rim road.',[-3150,200,-1650],2.55,.62,4500]"],
  ["ledge:['The ledge','High along the cliffs, no climbing left to do.',[-2650,290,-1000],.5,.45,900],slot:['The slot','A narrow way between two mesas.',[-3090,310,-1310],1.25,.55,620],bridge:['The high bridge','470 metres across, 300 metres up. The rim road starts on the far side.',[mid[0],mid[1]-60,mid[2]],-.25,.12,760]", "ledge:['The ledge','A shelf that was already in the rock, on the far side of the mesa.',at(620),.5,.45,900],gap:['Through the gap','Out through a short cut, and the river and the mirrors open up.',at(1150),2.3,.5,620],river:['Over the river','Climbing along the cliff to the very top.',at(1850),2.2,.3,1000],plateau:['Along the top','Flat out across the top of the rock.',at(3300),2.6,.42,1100],east:['The east rim road','It ends where you drew it.',at(4500),2.4,.6,900]"],
]);
