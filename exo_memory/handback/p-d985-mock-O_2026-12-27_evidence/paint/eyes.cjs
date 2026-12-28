// the views all round the car's own table that pano.html lays together: yaw a from +z toward +x, pitch p
const X=-8.4382,Z=31.4919,Y=2.4,e=[];
const add=(n,a,p)=>{a*=Math.PI/180;p*=Math.PI/180;const c=Math.cos(p)*10;e.push([n,a,p,`${n}: ${X},${Z},y${Y} to ${(X+c*Math.sin(a)).toFixed(4)},${(Z+c*Math.cos(a)).toFixed(4)},y${(Y+10*Math.sin(p)).toFixed(4)} lens 18`])};
for(let k=0;k<6;k++){add('m'+k,k*60,0);add('u'+k,k*60,48);add('d'+k,k*60,-48)}add('roundtop',0,86);add('roundlow',0,-86);
if(require.main===module){e.push(['roundhub',0,0,'roundhub: -11.033,41.1757,y1.7 to -8.4382,31.4919,y0.75 lens 37.8']);process.stdout.write(e.map(x=>x[3]).join('; '))}
module.exports=e;
