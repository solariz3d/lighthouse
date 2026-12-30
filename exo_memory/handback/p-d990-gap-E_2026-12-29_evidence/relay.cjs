const fs=require('fs');let s=fs.readFileSync('lay.cjs','utf8');const rep=(a,b)=>{if(!s.includes(a))throw new Error('no '+a);s=s.split(a).join(b)};
rep('0.6*Math.pow(1.07,i)','0.5*Math.pow(1.1,i)');
rep("RULERS=[{eye:[60,900,120],dir:[1,0,0]},{eye:[924.12,6.1,1155.48],dir:[-.51,.16,.86]}]","RULERS=[{eye:[60,900,120],dir:[1,0,0],D:1000},{eye:[924.12,6.1,1155.48],dir:[-.51,.09,.86],D:250}]");
rep('a=(c-5.5)*12,b=(row===0?62-y*12:-8-y*12)','F=R.D/1000,a=(c-5.5)*12*F,b=(row===0?62-y*12:-8-y*12)*F');rep('f[j]*1000','f[j]*R.D');rep('r[j]*s+u[j]*t)','r[j]*s*F+u[j]*t*F)');
rep("ruler.json'","ruler2.json'");
rep("const seats=[[0,93],[1,40],[2,120]].map(([o,fov])=>({name:'rim-'+fov,","const seats=[[0,93,0],[1,40,0],[2,120,0],[3,93,1],[4,93,2],[5,93,5]].map(([o,fov,mode])=>({name:'rim-'+(mode?'mode'+mode:fov),mode,");
rep("({fovSeat,...s})","({fovSeat,mode,...s})");
rep('[null,.7,.5,.35]','[null,.1,.05,.033]');rep('[null,.35]','[null,.033]');rep("'own':'m35'","'own':'m33'");rep("'m'+m*100","'m'+Math.round(m*1000)");
rep('[10,15,20,30,40,50,60,75,93,120]','[10,20,30,40,60,93]');rep('[[1,60],[.5,60],[.5,20]]','[[.1,60],[.05,60],[.033,60],[.033,20],[.033,93]]');rep("m${m*100}","m${Math.round(m*1000)}");
rep("${s.car.join(', ')}, ${s.fovSeat} }","${s.car.join(', ')}, ${s.fovSeat}, ${s.mode} }");
rep("f = s[4] end end","f = s end end");
rep("if f then ac.setFirstPersonCameraFOV(f) else ac.resetFirstPersonCameraFOV() end end","if f then ac.setCurrentCamera(f[5]); ac.setFirstPersonCameraFOV(f[4]) else ac.resetFirstPersonCameraFOV() end; ac.log('GAPSTAGE seat stage ' .. tostring(f and f[4]) .. ' ' .. tostring(f and f[5])) end");
rep('t180b_e_','t180b_e2_');rep("'e_","'e2_");
s=s.replace(/for\(const n of \['hub','far-off'\]\)/,"for(const n of ['hub'])");
// the first and the last stops: boost off early as well
fs.writeFileSync('lay2.cjs',s);let r=fs.readFileSync('readrule.cjs','utf8').replace("ruler.json","ruler2.json").replace('e_near.json','e2_near.json');fs.writeFileSync('readrule2.cjs',r);
