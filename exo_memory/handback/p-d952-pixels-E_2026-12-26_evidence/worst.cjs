const {spawnSync}=require('child_process'),D='C:/consonance-scratch/e-d952-out/full/',PW=2560,PH=1440,W=480,H=300;
const ff=(a)=>{const r=spawnSync('ffmpeg',['-v','error','-y',...a],{maxBuffer:1e9,windowsHide:true});if(r.status)throw new Error(String(r.stderr).slice(0,400));return r.stdout};
const lum=(f)=>ff(['-i',f,'-pix_fmt','gray','-f','rawvideo','-']);
const edge=(a)=>{let s=0;for(let y=0;y<PH-1;y++)for(let x=0;x<PW-1;x++){const i=y*PW+x;s+=Math.abs(a[i+1]-a[i])+Math.abs(a[i+PW]-a[i])}return s};
const sheet=(o,n,boxes,out)=>ff(['-i',o,'-i',n,'-filter_complex',boxes.map(([x,y],k)=>[0,1].map(j=>`[${j}]crop=${W}:${H}:${x}:${y},scale=${W*2}:-1:flags=neighbor,pad=${W*2+6}:${H*2+6}:0:0:white[c${k}${j}]`).join(';')+`;[c${k}0][c${k}1]hstack[r${k}]`).join(';')+';'+boxes.map((_,k)=>`[r${k}]`).join('')+(boxes.length>1?`vstack=${boxes.length}`:'null'),'-q:v','2',out]);
for(const v of ['hub-at-rest','leaves','wires','mirrors','water-and-palms']){const o=D+v+'_old.png',n=D+v+'_new.png',a=lum(o),b=lum(n),c=new Float64Array((PW+1)*(PH+1));
 for(let y=0;y<PH;y++){let r=0;for(let x=0;x<PW;x++){r+=Math.abs(a[y*PW+x]-b[y*PW+x]);c[(y+1)*(PW+1)+x+1]=c[y*(PW+1)+x+1]+r}}
 const q=[],at=(x,y)=>c[y*(PW+1)+x];for(let y=0;y<=PH-H;y+=30)for(let x=0;x<=PW-W;x+=40)q.push([(at(x+W,y+H)-at(x,y+H)-at(x+W,y)+at(x,y))/(W*H),x,y]);q.sort((p,r)=>r[0]-p[0]);
 const best=[];for(const t of q){if(best.every(b=>Math.abs(t[1]-b[1])>=W||Math.abs(t[2]-b[2])>=H))best.push(t);if(best.length===2)break}
 console.log(v,'mean diff',(at(PW,PH)/(PW*PH)).toFixed(2),'worst',best.map(b=>b[0].toFixed(1)+' at '+b[1]+','+b[2]).join(' | '),'edges new/old',(edge(b)/edge(a)).toFixed(3));sheet(o,n,best.map(b=>[b[1],b[2]]),D+'crop_'+v+'.jpg')}
for(const [v,boxes] of [['hub-at-rest',[[860,40],[340,760]]],['water-and-palms',[[0,860],[1720,680]]]]){const F=D+'film_'+v+'/';let s=0,m=0;for(let k=0;k<150;k+=25){const f=String(k).padStart(4,'0')+'.jpg';s+=edge(lum(F+'new/'+f))/edge(lum(F+'old/'+f));m++}console.log(v,'moving, edges new/old',(s/m).toFixed(3));sheet(F+'old/0100.jpg',F+'new/0100.jpg',boxes,D+'move_'+v+'.jpg')}
