// the new script with a clock in it: what took the time in each long frame
const fs=require('fs');let t=fs.readFileSync('shapes.lua','utf8');const r=(a,b)=>{if(t.split(a).length!==2)throw new Error('not once '+a);t=t.replace(a,()=>b)};
r("local mesh = root:createMesh('SHAPES_' .. k, source.paint, vb, ib, false, false)","local c0 = clock(); local mesh = root:createMesh('SHAPES_' .. k, source.paint, vb, ib, false, false); local c1 = (clock() - c0) * 1000; D.make = D.make + c1; D.most = math.max(D.most, nv)");
r("if not own[size] then own[size] = ac[kind](size) end","if not own[size] then local c0 = clock(); own[size] = ac[kind](size); D.new = D.new + (clock() - c0) * 1000 end");
r("local groups, queue, bin","local D = { make = 0, new = 0, most = 0 }\nlocal groups, queue, bin");
r("  if fresh or jumped","  D.look = clock()\n  if fresh or jumped");
r("  local rush = missing(); if","  D.sort = clock(); local n0 = made\n  local rush = missing(); if");
r("  for _ = 1, math.min(#bin, rush and 20 or 4) do table.remove(bin):dispose() end\nend","  D.work = clock(); local gone = math.min(#bin, rush and 20 or 4)\n  for _ = 1, gone do table.remove(bin):dispose() end\n  local now = clock(); local gap = (t0 - (D.last or t0)) * 1000\n  if gap > 7.5 and not jumped then say(string.format('LONG %.1f ms at %.0f,%.0f; the frame before: %s', gap, e.x, e.z, D.said or '')) end\n  D.said = string.format('look %.2f sort %.2f work %.2f (making %.2f, new buffers %.2f, %d made, most points %d) letting go %.2f of %d; rush %s, queue %d, heap %.1f', (D.look - t0) * 1000, (D.sort - D.look) * 1000, (D.work - D.sort) * 1000, D.make, D.new, made - n0, D.most, (now - D.work) * 1000, gone, tostring(rush), #queue, collectgarbage('count') / 1024)\n  D.last, D.make, D.new, D.most = t0, 0, 0, 0\nend");
const p='t180b_w_made_diag';if(!fs.existsSync(p)){fs.cpSync('t180b_w_made_new',p,{recursive:true});}
fs.writeFileSync(p+'/extension/shapes.lua',t);
const s=JSON.parse(fs.readFileSync('cure_stops.json'));fs.writeFileSync('diag_stops.json',JSON.stringify([s[0],...s.filter(x=>x.way)],null,1));
fs.writeFileSync('one_made_diag.json',JSON.stringify({parts:[{name:'made-diag',track:p,stops:'diag_stops.json',hour:12,settle:3,watch:2,'load-limit':90,'tour-limit':240}]},null,1));
