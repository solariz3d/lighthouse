// the scratch copy of the hands with two switches: SHARP (the bend asked is sharpened: sooner, past the held angle, back) and REACH (the ask's own rate is told to the nose)
const fs=require('fs');let t=fs.readFileSync('C:/consonance-scratch/b-d994/driver/real/t180_hands.lua','utf8');
const rep=(a,b)=>{if(t.split(a).length!==2)throw new Error('not once: '+a);t=t.replace(a,()=>b)};
rep('  SETTLE = 0.10, ','  SHARP = 0, WIDE_S = 0.6, REACH = 0, REACH_S = 0.06, REACH_MAX = 1.3,\n  SETTLE = 0.10, ');
rep("lifts[k]; if l and l[1] < v * S.TAKE_S then local on","lifts[k]; local lifting = false; if l and l[1] < v * S.TAKE_S then lifting = true; local on");
rep("bend = bend + R.bend[R.w(q + j)] / (2 * half + 1) end","bend = bend + R.bend[R.w(q + j)] / (2 * half + 1) end\n    if S.SHARP > 0 and not lifting then local wide, m = floor(v * S.WIDE_S / 2 + 0.5), 0; for j = -wide, wide do m = m + R.bend[R.w(q + j)] / (2 * wide + 1) end; bend = bend + S.SHARP * (bend - m) end");
rep("    w.turn = now + bring\n","    if S.REACH > 0 and not lifting then local h = max(1, floor(v * S.REACH_S + 0.5))\n      local function there(c) local b = 0; for j = -half, half do b = b + R.bend[R.w(c + j)] / (2 * half + 1) end; c = R.w(c); return M.slideFor(S.PUSH, v * v * b + G * R.e[c].y - self.more, held(press(c)), v, M.most(S, press(c))) end\n      bring = bring + clamp(S.REACH * (there(q + h) - there(q - h)) * v / (2 * h), -S.REACH_MAX, S.REACH_MAX) end\n    w.turn = now + bring\n");
fs.writeFileSync('h_new.lua',t);
// LEAD_LIFT: near a lift (NEAR_S before or behind it) the road is read so far ahead instead of LEAD_S; 0: everywhere LEAD_S
t=fs.readFileSync('h_new.lua','utf8');
rep('  SETTLE = 0.10, ','  LEAD_LIFT = 0, NEAR_S = 1,\n  SETTLE = 0.10, ');
rep("    local q, l = floor(s.row + v * S.LEAD_S + 1.5), lifts[k];","    local lead = S.LEAD_S; if S.LEAD_LIFT > 0 then for j = -floor(v * S.NEAR_S), floor(v * S.NEAR_S), 2 do local z = lifts[R.w(k + j)]; if z and z[1] == 0 then lead = S.LEAD_LIFT; break end end end\n    local q, l = floor(s.row + v * lead + 1.5), lifts[k];");
fs.writeFileSync('h_new2.lua',t);
