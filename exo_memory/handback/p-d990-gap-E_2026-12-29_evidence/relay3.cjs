// a bare world: the slab, the plates ahead of the car and behind it, and out at the side for the outside camera; what factor does each camera use?
const fs=require('fs');let s=fs.readFileSync('lay2.cjs','utf8');const cut=s.indexOf('const V={hub');const cut2=s.indexOf('// ---- the weighing');const W=s.slice(cut2,s.indexOf('const kept=(b)'));
s=s.slice(0,cut).replace(/const RULERS=\[.*\];/,"const st=JSON.parse(fs.readFileSync(A+'/start.json')),EY=st.y-.5;const RULERS=[{eye:[st.x,300,st.z],dir:[1,0,0],D:1000},{eye:[st.x,EY,st.z],dir:[st.ux,.07,st.uz],D:250},{eye:[st.x,EY,st.z],dir:[-st.ux,.07,-st.uz],D:250}];").replace('ruler2.json','ruler3.json')+W+`
const sx=-st.uz,sz=st.ux,CASES=[['c93',93,0],['c40',40,0],['c120',120,0],['c20',20,0],['chase',0,2],['car',0,1],['onb',0,5],['heli',0,4]].map(([n,fov,mode],i)=>({n,fov,mode,x:st.x+sx*(i-3.5)*6,z:st.z+sz*(i-3.5)*6}));
const lua=\`local S = { \${CASES.map(c=>\`{ \${c.x}, \${c.z}, \${c.fov}, \${c.mode} }\`).join(', ')} }
local sim, was, line, t = ac.getSim(), 0, '', 0
function script.update(dt)
  local c, n, best = ac.getCar(0).position, 0, 2.5
  for i, s in ipairs(S) do local d = math.sqrt((c.x - s[1]) ^ 2 + (c.z - s[2]) ^ 2); if d < best then best, n = d, i end end
  t = t + dt
  if n ~= was then was, t = n, 0; if n > 0 then
    local ok, e = pcall(function() ac.setCurrentCamera(S[n][4]) end); ac.log('GAPSTAGE camera ' .. S[n][4] .. ' ' .. tostring(ok) .. ' ' .. tostring(e))
    if S[n][3] > 0 then ok, e = pcall(function() ac.setFirstPersonCameraFOV(S[n][3]) end); ac.log('GAPSTAGE fov ' .. S[n][3] .. ' ' .. tostring(ok) .. ' ' .. tostring(e)) end end end
  local p, l = sim.cameraPosition, sim.cameraLook
  local now = n .. ' mode ' .. tostring(sim.cameraMode) .. ' fov ' .. math.floor(sim.cameraFOV * 10 + .5) / 10 .. ' far ' .. math.floor(sim.cameraClipFar) .. string.format(' eye %.1f %.1f %.1f look %.3f %.3f %.3f', p.x, p.y, p.z, l.x, l.y, l.z)
  if now ~= line then line = now; ac.log('GAPSTAGE ' .. now) end
end
\`;
const T=O+'t180b_e3_seat';if(fs.existsSync(T))throw new Error(T+' is there');for(const d of ['ui','ai','data'])for(const f of fs.readdirSync(A+'/'+d)){fs.mkdirSync(T+'/'+d,{recursive:true});fs.copyFileSync(A+'/'+d+'/'+f,T+'/'+d+'/'+f)}fs.mkdirSync(T+'/extension');fs.writeFileSync(T+'/extension/ext_config.ini','[SCRIPT_...]\\r\\nSCRIPT = gap_seat.lua\\r\\n');fs.writeFileSync(T+'/extension/gap_seat.lua',lua);
fs.writeFileSync(T+'/slab.kn5',slab());fs.writeFileSync(T+'/ruler_l.kn5',ruler(L.out,[255,0,255],[3,0,3],'ruler_l'));fs.writeFileSync(T+'/models.ini',['slab.kn5','ruler_l.kn5'].map((f,i)=>\`[MODEL_\${i}]\\r\\nFILE=\${f}\\r\\nPOSITION=0,0,0\\r\\nROTATION=0,0,0\\r\\n\`).join('\\r\\n'));
const e=RULERS[0].eye,rule=(f)=>({name:'rule-'+f,eye:e,look:[e[0]+1000,e[1],e[2]],fov:f}),cars=CASES.map(c=>({name:'seat-'+c.n,car:[c.x,st.y-1.5,c.z],facing:[-st.ux,0,-st.uz],calm:true}));
fs.writeFileSync(O+'e3_seat.json',JSON.stringify([{name:'seat'},rule(60),rule(30),...cars],null,1));
fs.writeFileSync(O+'e3_list.json',JSON.stringify({parts:[20000,3000].map(far=>({name:'far-'+far,track:'t180b_e3_seat',stops:'e3_seat.json',hour:12,date:'2026-12-21',settle:2,watch:1,far,'load-limit':75,'tour-limit':170}))}));console.log('laid');`;
fs.writeFileSync('lay3.cjs',s);
