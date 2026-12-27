// solar.json: the solar farm, the solar tower and the hub's roof panels, each hidden and shown by turns, at the hub and in the idle shot "the solar tower and the hub". "on" is hidden, so what a try "saves" is what the part costs
const at = [-1410, 153, -3215], to = [1500 * Math.cos(-112 * Math.PI / 180), 70, 1500 * Math.sin(-112 * Math.PI / 180)], v = to.map((c, i) => c - at[i]), l = Math.hypot(...v), pose = { pos: at, dir: v.map((c) => c / l), fov: 2 * Math.atan(10.125 / 35) * 180 / Math.PI };   // the middle of the shot's way (idleshots.js), its lens
const def = `window.__sun = window.__sun || ((re, roof) => { if (window.__still && window.__still.pose) window.__still.pose = ${JSON.stringify(pose)};
  const G = W.scene.getObjectByName('hub-roof'), k = G ? G.children.slice(-4) : []; if (k.length !== 4 || !k[0].isInstancedMesh || !k[1].isInstancedMesh || k[0].count !== k[1].count || !k[3].isInstancedMesh) throw new Error('the roof panels are not the last four of the roof');
  for (const o of k) o.layers.mask = roof ? 0 : 1; if (re && !T.off(re)) throw new Error('nothing is named ' + re); if (!re) T.off(''); }); `;
const t = (label, re, roof) => ({ label: label + ' hidden', on: `${def}window.__sun('${re}', ${roof})`, off: `${def}window.__sun('', false)` });
const round = [t('the solar farm', 'solarfarm', false), t('the solar tower', 'solartower', false), t('the roof panels', '', true), t('all three', 'solarfarm|solartower', true)];
require('fs').writeFileSync(__dirname + '/solar.json', JSON.stringify([...round, ...round]));
