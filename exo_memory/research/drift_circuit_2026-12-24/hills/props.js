const lanes=(()=>{const V=[],I=[];for(const R of D.lanes)for(let i=0;i<R.length;i++){const a=R[Math.max(0,i-1)],b=R[Math.min(R.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l,o0=V.length/5;for(const o of[-2.6,0,2.6]){const x=R[i][0]+nx*o,z=R[i][1]+nz*o;V.push(x,ground(x,z)+.16,z,o+3.6,i*3)}if(i){const k=o0;I.push(k-3,k-2,k,k-2,k+1,k,k-2,k-1,k+1,k-1,k+2,k+1)}}const{c,y,u,v,f:[ex,ez]}=D.padk,o=V.length/5;for(const[a,b]of[[-u,-v],[u,-v],[u,v],[-u,v]])V.push(c[0]+ex*a-ez*b,y+.1,c[1]+ez*a+ex*b,3,0);I.push(o,o+1,o+2,o,o+2,o+3);return{V:new Float32Array(V),I:new Uint32Array(I)}})();
const place=(x,z,ex,ez,y=ground(x,z))=>(a0,a1,b0,b1,y0,y1,col,dy=0)=>{const c=(a,b,h)=>[x+ex*a-ez*b,y+h,z+ez*a+ex*b];hexa([c(a0,b0,y0),c(a1,b0,y0),c(a1,b1,y0),c(a0,b1,y0)],[c(a0,b0,y1),c(a1,b0,y1),c(a1,b1,y1+dy),c(a0,b1,y1+dy)],col)};
// panels: each table on its own two posts, tipped to the sun
for(const[x,z,ex,ez]of D.tables){const h=(a,b)=>ground(x+ex*a-ez*b,z+ez*a+ex*b),l=h(-6,0),m=h(6,0),nx=-ez,nz=ex,s=(nx*SUN[0]+nz*SUN[2])>0?1:-1,c=(a,b,t)=>[x+ex*a-ez*b*s,(a<0?l:m)+1.75-b*.42+t,z+ez*a+ex*b*s];hexa([c(-6.3,-1.9,0),c(6.3,-1.9,0),c(6.3,1.9,0),c(-6.3,1.9,0)],[c(-6.3,-1.9,.09),c(6.3,-1.9,.09),c(6.3,1.9,.09),c(-6.3,1.9,.09)],[.17,.29,.50]);for(const b of[-1.9,-.03,1.84])hexa([c(-6.3,b,.09),c(6.3,b,.09),c(6.3,b+.07,.09),c(-6.3,b+.07,.09)],[c(-6.3,b,.12),c(6.3,b,.12),c(6.3,b+.07,.12),c(-6.3,b+.07,.12)],[.75,.8,.85]);const p=place(x,z,ex,ez,Math.min(l,m));for(const a of[-4,4])p(a,a+.18,-.1,.1,-.5,1.7+Math.max(0,(a<0?l:m)-Math.min(l,m)),[.55,.56,.58])}
// the paddock
{const{c,y,f:[ex,ez]}=D.padk,p=place(c[0],c[1],ex,ez,y),W=[.93,.90,.83],G=[.1,.42,.42],K=[.12,.12,.13],R=[.72,.1,.07],GL=[.2,.32,.38];
// six garages with a flat roof out over the doors, a glass clubhouse on top at one end, panels on the roof
p(-31,5,12,20,0,4.4,W);for(let k=0;k<6;k++){p(-30+k*6,-25.4+k*6,11.85,12.1,.05,3.5,k%3===1?K:G)}p(-32,6,8.6,20.6,4.4,4.8,[.97,.95,.9]);for(let k=0;k<7;k++)p(-31.5+k*6,-31.2+k*6,8.9,9.2,0,4.4,K);
p(-9,5,11.5,20,4.8,8,GL);p(-10,6.5,10,20.6,8,8.4,[.97,.95,.9]);p(-10,6.5,8.7,8.8,4.8,5.8,GL);for(let k=0;k<4;k++)p(-30+k*5,-25.6+k*5,11.5,18.5,5,5.12,[.17,.29,.5],1.2);
// timing tower
p(10,14,14,18,0,15,W);p(8.6,15.4,12.6,19.4,15,18.4,GL);p(8.2,15.8,12.2,19.8,18.4,18.9,[.97,.95,.9]);p(10,14,13.8,14,3,13,R);
// tyre shop and containers
p(20,31,14,20,0,4.6,G);p(19.6,31.4,13.4,20.4,4.6,5,W);p(22,28,13.9,14.1,0,3.4,K);for(const[a,b,h,q]of[[22,-19,0,G],[22,-19,2.6,R],[22,-15.6,0,[.85,.55,.15]]])p(a,a+9,b,b+2.6,h,h+2.5,q);
for(let k=0;k<5;k++)for(let h=0;h<4;h++)p(17+k*.95,17.8+k*.95,10.5,11.3,h*.3,h*.3+.27,K);
// parking: two rows, white lines, cars in some
for(const[b0,b1]of[[-20,-15],[-8,-3]])for(let k=0;k<=14;k++)p(-30+k*3,-29.88+k*3,b0,b1,.1,.13,[.95,.95,.95]);
const col=[[.8,.12,.1],[.9,.9,.88],[.15,.3,.6],[.95,.7,.1],[.14,.14,.15],[.5,.52,.55],[.2,.5,.35]];for(let k=0;k<28;k++){if((k*7+3)%5>2)continue;const a=-28.5+(k%14)*3,b=k<14?-17.5:-5.5,q=col[(k*5)%7];p(a-.9,a+.9,b-2.1,b+2.1,.35,.9,q);p(a-.75,a+.75,b-1.1,b+1.3,.9,1.35,K);for(const e of[-1.4,1.4])p(a-.95,a+.95,b+e-.33,b+e+.33,.1,.72,[.06,.06,.06])}
// a shade of panels over the back row
for(let k=0;k<5;k++)p(-30+k*10.3,-29.7+k*10.3,-14.6,-14.3,0,3.1,K);p(-31,13,-20.6,-14,3.1,3.25,[.17,.29,.5],-.0)}
// huts, a small stand, light masts, flags
for(const k of['hut1','hut2']){const p=place(...D.spots[k],...D.fe);p(-3,3,-1.6,1.6,-.4,2.7,[.86,.83,.77]);p(-3.2,3.2,-1.8,1.8,2.7,2.9,[.1,.42,.42]);p(-1,.2,-1.7,-1.55,0,2.1,[.3,.32,.34]);p(4,6.4,-1.2,1.2,-.4,1.9,[.42,.5,.46])}
{const p=place(...D.spots.tower,...D.fe);p(-1.6,1.6,-1.6,1.6,-1,9,[.93,.9,.83]);p(-3,3,-3,3,9,12,[.2,.32,.38]);p(-3.5,3.5,-3.5,3.5,12,12.4,[.97,.95,.9])}
for(const[x,z]of D.masts){const p=place(x,z,...D.fe);p(-.18,.18,-.18,.18,-.5,17,[.5,.52,.54]);p(-1.7,1.7,-.25,.25,16.4,17.6,[.95,.95,.92])}
