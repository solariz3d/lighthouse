// his recording -> rows {t,x,z,kmh,gas,brake,clutch,burn,nose,gear,rpm,boost,ground,acc}
const fs=require('fs');module.exports=f=>{const L=fs.readFileSync(f,'utf8').split(/\r?\n/);const col=k=>L.find(l=>l.startsWith('H\tcols_'+k)).split('\t')[2].trim().split(',');const S=col('S'),F=col('F'),o=[],air=[];
for(const l of L){const a=l.split('\t');if(a[0]==='F')air.push([+a[1],+a[1+F.indexOf('air')]]);if(a[0]!=='S')continue;const g=k=>+a[1+S.indexOf(k)];const vx=g('vx'),vz=g('vz'),lx=g('lx'),lz=g('lz');
o.push({t:g('t'),x:g('x'),y:g('y'),z:g('z'),kmh:g('kmh'),gas:g('gas'),brake:g('brake'),clutch:g('clutch'),burn:(g('btn')&32)>0,nose:g('kmh')>10?Math.atan2(lx*vz-lz*vx,lx*vx+lz*vz):0,gear:g('gear'),rpm:g('rpm'),boost:g('boost'),vx,vy:g('vy'),vz,steer:g('steer')})}
let j=0;for(const r of o){while(j<air.length-1&&air[j+1][0]<=r.t)j++;r.ground=!(air[j]&&air[j][1]>0)}return o}
