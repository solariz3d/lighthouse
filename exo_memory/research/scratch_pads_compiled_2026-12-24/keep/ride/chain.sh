cd C:/consonance-scratch/lib-l405-circuit
node p6.mjs > /dev/null && node fit.mjs plan6.json plan6f.json 2>/dev/null | grep corner
node board2.mjs plan6f.json out/p6.png 4 numbers 2>/dev/null | sed -n '1,4p;20,32p;48,60p' | cut -c1-140
node sheet.mjs out/p6.json out/sheet6.png 2>/dev/null
node -e '
const f=require("fs"),a=JSON.parse(f.readFileSync("out/p4.json")),b=JSON.parse(f.readFileSync("out/p6.json"));let sh=0,m0=1e9;a.p.forEach((p,i)=>{if(a.s[i]<6300||a.s[i]>6304)return;b.p.forEach((q,k)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1])+Math.abs(b.y[k]-a.y[i]);if(d<m0){m0=d;sh=b.s[k]-a.s[i]}})});let w=[0],h=[0];a.p.forEach((p,i)=>{const s=a.s[i];if(s<3360||s>8832)return;let m=[1e9];b.p.forEach((q,k)=>{if(Math.abs(b.s[k]-s-sh)>30)return;const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<m[0])m=[d,k]});if(m[0]>w[0])w=[m[0],s];const dy=Math.abs(a.y[i]-b.y[m[1]]);if(dy>h[0])h=[dy,s]});console.log("shift",sh.toFixed(0),"worst sideways",w.map(v=>v.toFixed(1)).join(" at "),"worst height",h.map(v=>v.toFixed(1)).join(" at "))'
cd model && node bake2.mjs data.json 2>/dev/null | grep -v speeds; node build.mjs
[ -e C:/Consonance/data/heavy-run.hold ] && echo HOLD-CAME; sh C:/consonance-scratch/lib-l405-map-tools/w.sh timeout 100 node shots.mjs "v=whole" "v=climb" "v=tight" "s=1600"
