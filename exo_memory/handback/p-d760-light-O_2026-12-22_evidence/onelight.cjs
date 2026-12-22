// onelight.cjs <world folder>: the shell's, the roof's and the roads' own sums for the open air exchanged for the shared lightOf (for the look copy; offered to their builders)
const fs=require('fs'),path=require('path'),edit=require('./edit1.cjs'),H=path.join(process.argv[2],'hub');
let s=fs.readFileSync(path.join(H,'shell.js'),'utf8').replace(/\r\n/g,'\n');
const one=(t,a,b,n)=>{const i=t.indexOf(a),j=t.indexOf(b,i);if(i<0||j<0)throw new Error('no '+n);return [i,j];};
{ const a="    const sky = vec3(0.9, 0.96, 1.06).mul(uAmb).mul(SKY)",b="    const gx = P.x.mul"; const [i,j]=one(s,a,b,'shell sky'); s=s.slice(0,i)+s.slice(j);
  const r="return alb.mul(sky.add(sand).add(lamp).add(sunCol.mul(SUN_I).mul(max(dot(N, toSun), 0)).mul(sunAt(P.add(N.mul(0.05)))))); };"; if(!s.includes(r))throw new Error('shell return'); s=s.replace(r,"return mats.lightOf(alb, P, N).add(alb.mul(lamp)); };"); fs.writeFileSync(path.join(H,'shell.js'),s); }
let r=fs.readFileSync(path.join(H,'roof_light.js'),'utf8').replace(/\r\n/g,'\n');
{ const q="return alb.mul(sky.add(warm).add(lamp).add(sunCol.mul(SUN_I).mul(dot(N, toSun).max(0)).mul(test(P.add(N.mul(0.06)))))); };"; if(!r.includes(q))throw new Error('roof return'); r=r.replace(q,"return mats.lightOf(alb, P, N).add(alb.mul(lamp)); };"); fs.writeFileSync(path.join(H,'roof_light.js'),r); }
let d=fs.readFileSync(path.join(H,'roads.js'),'utf8').replace(/\r\n/g,'\n');
{ const q="return haze(mix(room, open, o), P).add(air(P).mul(float(1).sub(outside(P)))); })();"; if(!d.includes(q))throw new Error('roads return'); d=d.replace(q,"return haze(room, P).add(air(P)); })();"); fs.writeFileSync(path.join(H,'roads.js'),d); }
console.log('one light in the look copy');
