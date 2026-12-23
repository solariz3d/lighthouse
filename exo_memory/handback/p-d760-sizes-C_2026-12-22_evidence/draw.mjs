import fs from 'fs'; const Z=await import('file:///C:/consonance-scratch/c-d760-sizes/app/home/world/hub/sizes.js');
const W=640,sc=W/142; let o='';
[7,14,18].forEach((n,k)=>{const S=Z.hubSizes(n),X=x=>(W*k+W/2+x*sc).toFixed(1),Y=z=>(W/2-z*sc).toFixed(1);
 const disc=(x,z,r,c)=>{o+=`<circle cx="${X(x)}" cy="${Y(z)}" r="${(r*sc).toFixed(2)}" fill="${c}"/>`}, ring=(a,b,c)=>{o+=`<circle cx="${X(0)}" cy="${Y(0)}" r="${((a+b)/2*sc).toFixed(2)}" fill="none" stroke="${c}" stroke-width="${((b-a)*sc).toFixed(2)}"/>`};
 const path=(P,w,c)=>{o+=`<polyline fill="none" stroke="${c}" stroke-width="${w*sc}" points="${P.filter(p=>Math.hypot(p[0],p[1])<72).map(p=>X(p[0])+','+Y(p[1])).join(' ')}"/>`}, pol=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
 disc(0,0,S.lower.r1,'#beb0a0');disc(0,0,S.edge,'#969290');for(const r of S.ribs)path([pol(S.openR,r.a),pol(S.edge,r.a)],r.on.length?.5:.2,'#cfc5b8');
 ring(S.loop.r0,S.loop.r1,'#464446');ring(S.spiral.r0,S.spiral.r1,'#6b5a50');
 path(Z.laneAt(S.gate.path),7.2,'#464446');path(Z.laneAt(S.gate.wayOut),7.2,'#464446');path(Z.laneAt(S.wayIn.path),6.9,'#464446');
 o+=`<polygon fill="#d08a3a" points="${S.spiral.landing.outline.map(p=>X(p[0])+','+Y(p[1])).join(' ')}"/>`;ring(S.openR-.12,S.openR+.12,'#f0e070');
 for(const a of S.bays){disc(...pol(S.rr,a),4.85,'#2f6a54');disc(...pol(S.rr,a),3.6,'#8fd6b8');for(const t of[-5.2,5.2]){const [c,s]=pol(1,a),R=S.rr-6.2;disc(R*c-t*s,R*s+t*c,.6,'#7dffc4')}}
 for(const c of S.columns)disc(c.x,c.z,.95,'#ff5a28');for(const a of S.lower.pillars)disc(...pol(S.lower.pillarR,a),.95,'#fff6e6');
 for(let i=0;i<S.ring.n;i++)disc(...pol(S.ring.pillarR,S.ring.a0+i*2*Math.PI/S.ring.n),.6,'#3a78e0');
 const G=S.gate,[c,s]=pol(1,G.a);for(const t of[-1,1])o+=`<polygon fill="#fff6e6" points="${[[G.r0,7],[G.r1,7],[G.r1,8.5],[G.r0,8.5]].map(([u,v])=>X(u*c-t*v*s)+','+Y(u*s+t*v*c)).join(' ')}"/>`;
 o+=`<text x="${W*k+12}" y="24" font-family="sans-serif" font-size="18">${n} cars</text>`;});
fs.writeFileSync('G:/consonance-temp/d760/sizes/plan.html',`<title>zz-headless-test</title><body style="margin:0"><canvas id=c hidden></canvas><svg width="${W*3}" height="${W}" style="background:#d8b28c;display:block">${o}</svg>`);
