const fs=require('fs'),path=require('path'),W='C:/consonance-scratch/b-d994/driver/real/',{road,dot,sub}=require(W+'hands_laps.js'),{drive}=require(W+'hands_game.js'),{lua}=require(W+'hands_lua.js'),id='_thunderhead_raceway__no_dogbowls.csv',L='Z:/consonance/e-d993/third/line/';
const R=road(L+'t180_profile'+id,L+'t180_up'+id),A=drive('Z:/consonance/e-d993/third/runs/E-54-third-drive',R,{from:13}).filter(s=>s.ok&&s.k>4100&&s.k<4600);
const rows=(f)=>fs.readFileSync(f,'utf8').trim().split(/\r?\n/).slice(1).join('\n');
fs.writeFileSync(W+'zz_replay.lua',`local H=Hands.new({road=Hands.road(LINE,UP)});local out={};local last
for l in HELD:gmatch('[^\\n]+') do local q={};for v in l:gmatch('%S+') do q[#q+1]=tonumber(v) end
 local s={dt=q[2],v=q[3],row=q[4]-1,pos={x=q[5],y=q[6],z=q[7]},vel={x=q[8],y=q[9],z=q[10]},fwd={x=q[11],y=q[12],z=q[13]},up={x=q[14],y=q[15],z=q[16]},yaw=q[17]}
 if last then H.stick=last end;local o={};H:update(s,{phase='ground'},o);last=q[18];out[#out+1]=string.format('[%d,%.3f,%.3f,%.2f,%.3f,%.3f,%.2f,%.2f]',q[4],o.stick,q[18],H.more,H.slideWant,H.slide,H.off,H.swing) end
return '['..table.concat(out,',')..']'`);
const held=A.map((s,i)=>[i,i?s.t-A[i-1].t:.01,s.v,s.k+1,...s.pos,...s.vel,...s.fwd,...s.up,s.yaw,s.stick].map(x=>+x.toFixed(5)).join(' ')).join('\n');
lua(['zz_replay.lua'],`Hands=(function()\n${fs.readFileSync(W+'t180_hands.lua','utf8')}\nend)()\nLINE=[=[\n${rows(L+'t180_profile'+id)}\n]=]\nUP=[=[\n${rows(L+'t180_up'+id)}\n]=]\nHELD=[=[\n${held}\n]=]\n`).then(q=>{fs.unlinkSync(W+'zz_replay.lua');console.log('row | stick real, asked | more | slide wanted, had | off | swing');for(let r=4200;r<4600;r+=12){const z=q[0].length?q.filter(x=>x[0]>=r&&x[0]<r+12):[];const m=(i,k=1)=>(z.reduce((p,x)=>p+x[i],0)/z.length*k).toFixed(1).padStart(6);console.log(r,'|',m(2,180),m(1,180),'|',m(3),'|',m(4,57.3),m(5,57.3),'|',m(6),'|',m(7))}}).catch(e=>{console.error(e.message)});
