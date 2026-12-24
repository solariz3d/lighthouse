// puts the hall into mine.json's lap: the big sweep becomes one held bend of 143 m radius in the foot of the cliff
import fs from 'node:fs';const C=JSON.parse(fs.readFileSync('mine.json','utf8'));
const cx=1238,cy=755,R=215,at=(a,r=R)=>[+(cx+r*Math.cos(a*Math.PI/180)).toFixed(1),+(cy+r*Math.sin(a*Math.PI/180)).toFixed(1)];
const p=C.lap.p,i=p.findIndex(v=>v[0]===1060),j=p.findIndex(v=>v[0]===1000&&v[1]===488);
C.lap.p=[...p.slice(0,i),[1040,912],[1140,918],[1232,952],...[68,50,32,14,-4,-22,-40,-58,-74].map(a=>at(a,R*1.017)),[1235,528],[1150,515],[1080,502],...p.slice(j)];
C['pad out'].p=[[1125,647],[1175,665],[1188,730],[1190,810],[1215,890],[1280,942],at(64)];
C.cliff.p[0]=[1118,508];C.cliff.p[1]=[1062,497];
fs.writeFileSync('hall/mine.json',JSON.stringify(C));
