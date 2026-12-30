// what the hands reckoned, term by term, on a drive's own record, beside what the car did.  node terms.js <car data> <run> <out json> [hands.lua]
const fs=require('fs'),p=require('path');const D='C:/consonance-scratch/b-d994/driver/real/';const {road}=require(D+'hands_laps.js'),{drive}=require(D+'hands_game.js'),{lua}=require(D+'hands_lua.js');
const [d,run,out,hands]=process.argv.slice(2),f=x=>p.join(d,fs.readdirSync(d).find(n=>n.startsWith('t180_'+x+'_')));const FROM=+process.env.FROM,TO=+process.env.TO;const R=road(f('profile'),f('up'));
let G=drive(run,R,{from:13}).filter(s=>s.ok);const th=[];let lt=-1;for(const s of G)if(s.k>=FROM&&s.k<=TO&&s.t-lt>=.0095){th.push(s);lt=s.t}G=th;
let H=fs.readFileSync(hands||D+'t180_hands.lua','utf8');const mark='    -- 3. the turning that brings';if(!H.includes(mark))throw Error('mark');
H=H.replace(mark,`TAP={off,head,round,v*R.bend[k],v*R.bend[q],v*carry,turn,want,slide,self.more,press(q),M.push(S.PUSH,slide,press(k),v),G*cross(u,going).y,lean,G*R.e[q].y,G*R.e[k].y}\n`+mark);
const txt=x=>`[=[\n${fs.readFileSync(f(x),'utf8').trim().split(/\r?\n/).slice(1).join('\n')}\n]=]`;
const LG=[];for(const x of fs.readFileSync(run+'/custom_shaders_patch.log','latin1').split('REAL\t').slice(1)){const z=x.split(/[\t|]/),q=[28,29,30,31].map(i=>parseFloat(z[i]));if(z.length>31&&q.every(Number.isFinite)&&+z[1]>=FROM-40&&+z[1]<=TO+40)LG.push([+z[1],...q])}LG.sort((a,b)=>a[0]-b[0]);const ld=k=>{let i=0;while(i<LG.length-2&&LG[i+1][0]<k)i++;const a=LG[i],b=LG[i+1],f=Math.max(0,Math.min(1,(k-a[0])/Math.max(1e-6,b[0]-a[0])));return [1,2,3,4].map(j=>a[j]+(b[j]-a[j])*f)};
const S=G.map((s,i)=>[i?s.t-G[i-1].t:.01,s.v,s.k,...s.pos,...s.vel,...s.fwd,...s.up,s.yaw,R.air[s.k]==1?1:0,...ld(s.k)].join(' '));
const L=D+`zz_terms_${process.pid}.lua`;fs.writeFileSync(L,`local H,W=Hands.new({line=LINE,up=UP,mass=850}),{}
for l in ST:gmatch('[^\\n]+') do local z={};for v in l:gmatch('%S+') do z[#z+1]=tonumber(v) end
 local s={dt=z[1],v=z[2],row=z[3],pos={x=z[4],y=z[5],z=z[6]},vel={x=z[7],y=z[8],z=z[9]},fwd={x=z[10],y=z[11],z=z[12]},up={x=z[13],y=z[14],z=z[15]},yaw=z[16],load={[0]=z[18],z[19],z[20],z[21]}}
 TAP=nil;local w,o={phase=z[17]==1 and 'air' or 'ground'},{stick=0};H:update(s,w,o)
 if TAP then local q={};for i=1,#TAP do q[i]=string.format('%.4f',TAP[i]) end W[#W+1]='['..table.concat(q,',')..string.format(',%.4f,%.4f]',w.turn or 0,o.stick or 0) else W[#W+1]='null' end end
return '['..table.concat(W,',')..']'`);
(async()=>{let r;try{r=await lua([p.basename(L)],`Hands=(function()\n${H}\nend)()\nLINE=${txt('profile')}\nUP=${txt('up')}\nST=[=[\n${S.join('\n')}\n]=]\n`)}finally{fs.unlinkSync(L)}
fs.writeFileSync(out,JSON.stringify(G.map((s,i)=>({t:s.t,k:s.k,v:s.v,off:s.off,head:s.head,slide:s.slide,push:s.push,press:s.press,lean:s.lean,yaw:s.yaw,stick:s.stick,q:r[i]}))));console.log(G.length)})();
