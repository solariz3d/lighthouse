const fs=require('fs');const ed=(f,subs)=>{let s=fs.readFileSync(f,'utf8');const cr=s.includes('\r\n');s=s.replace(/\r\n/g,'\n');for(const[a,b]of subs){const n=s.split(a).length-1;if(n!==1)throw new Error(f+' '+n+' times: '+a.slice(0,70));s=s.replace(a,()=>b);}fs.writeFileSync(f,cr?s.replace(/\n/g,'\r\n'):s);};
// the test tree: window.__off.plantcorners and .plantair put main's way back while the page runs
ed('C:/consonance-scratch/c-d807-ab/app/home/world/hub/garden_wild.js',[
 ['const { Fn, If, float,','const OFF = (k) => typeof window !== "undefined" && window.__off && window.__off[k];\nconst airAll = TSL.uniform(0).onFrameUpdate(() => (OFF("plantair") ? 1 : 0));\nconst { Fn, If, float,'],
 ['If(solid.or(t4.a.greaterThan(0)),','If(solid.or(t4.a.greaterThan(0)).or(airAll.greaterThan(0.5)),'],
 ['if (need > side) break; n = end;','if (need > side && !OFF("plantcorners")) break; n = end;'],
 ['im.onBeforeRender = (_r, _s, camera) => { EYE.setFromMatrixPosition(camera.matrixWorld); if (!(asked','im.onBeforeRender = (_r, _s, camera) => { EYE.setFromMatrixPosition(camera.matrixWorld); if (OFF("plantcorners")) { if (!im.boundingSphere) im.computeBoundingSphere(); g.setDrawRange(0, 3 * Math.min(leavesAt(shape, GREEN), leavesAt(shape, EYE.distanceTo(im.boundingSphere.center) - im.boundingSphere.radius))); return; } if (!(asked'],
]);
for(const root of ['C:/consonance-scratch/c-d807-out/tools','C:/consonance-scratch/c-d807-card-rec']){const d=root+'/consonance/benches/world/frame-times/';
 ed(d+'cost.js',[
  ["async function install({ served }) {","async function install({ served, flags = [], only = false }) {"],
  ["  S.list = () => SW.map(","  // switches the checkout reads for itself, as window.__off.<name>: each is a row\n  if (only) SW.length = 0;\n  for (const f of flags) add('flag-' + f, 'the checkout\\'s own switch: ' + f, () => flag((b) => { window.__off[f] = b; }));\n  S.list = () => SW.map("],
  ["install, { served: applied })","install, { served: applied, flags: list(inputs.flags || ''), only: inputs['flags-only'] === 'yes' })"],
 ]);
 ed(d+'bench.json',[['"openings": {','"flags": {\n      "what": "with sheet: names, with commas, of switches the checkout reads for itself as window.__off.<name>; each gets a row of its own, so two ways of doing one thing are timed frame by frame in one opening",\n      "default": ""\n    },\n    "flags-only": {\n      "what": "with flags: yes leaves every other row of the sheet out, for a short run",\n      "values": [\n        "yes",\n        "no"\n      ],\n      "default": "no"\n    },\n    "openings": {']]);JSON.parse(fs.readFileSync(d+'bench.json','utf8'));}
