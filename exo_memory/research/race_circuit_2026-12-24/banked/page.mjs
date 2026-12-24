import fs from 'node:fs';const L=fs.readFileSync('ride_old.html','utf8').split('\n');const all=()=>L.join('\n');
L[20]='<script type="application/json" id="data">'+fs.readFileSync('data_new.json','utf8')+'</script>';
const r=(i,a,b)=>{if(!L[i].includes(a))throw Error(i+' missing '+a);L[i]=L[i].replace(a,b)};
r(0,'<title>The Circuit in 3D</title>','<title>The Circuit, banked</title><meta name="claude:search" content="A 3D model of a race circuit in a desert canyon, with steeper hills and banked corners. Turn it by dragging, jump to the changed corners, or ride a lap in a race car or a faster T-180 and watch the height strip. A track walk or onboard lap viewer.">');
r(16,'<h1>The Circuit</h1>','<h1>The Circuit, banked</h1>');
const v=L.findIndex(l=>l.startsWith('const VIEWS='));
L[v]='const VIEWS='+JSON.stringify({whole:['Whole track','Hollows are banked and catch you. Crests are flat and let you go.',[-2650,20,-5980],-.16,.66,3500],
 bowl:['The Bowl','The second hairpin drops into a 16 degree bank. It leaned 8.',[-2996,22,-5580],1.35,.36,190],
 screw:['The Corkscrew','Blind over the top, then down 17 metres into a banked right.',[-3500,14,-5650],-.55,.33,330],
 waves:['The Waves','Up on the rock: crest, hollow, crest, hollow. The banks sit in the hollows.',[-3330,62,-6700],.15,.36,560],
 dive:['The dive','Over the lip, down under the bridge, into a bank that catches you at the bottom.',[-2440,14,-6480],.9,.30,520],
 last:['The last bank','180 degrees of right hander at 18 degrees, on to the straight. It leaned 9.',[-1165,8,-6152],-1.2,.30,330]})+';';
const s=L.findIndex(l=>l.startsWith("const hl=$('hill')"));
r(s,"hc.font='700 12px","hc.beginPath();for(let i=0;i<n;i+=3)hc[i?'lineTo':'moveTo'](X(S[i]),Y(D.OY[i]));hc.strokeStyle='#f6ede2aa';hc.lineWidth=1.2;hc.stroke();hc.font='700 12px");
r(s,"[[2350,'tight part'],[S[D.up],'bridge'],[S[ND.W],'the Needle'],[S[D.low],'dive']]","[[2096,'Bowl'],[3106,'Corkscrew'],[6500,'Waves'],[S[D.up],'bridge'],[S[ND.W],'the Needle'],[S[D.low],'dive'],[12700,'last bank']]");
r(s,"' m. Click to ride from there.'","' m. Thin line: before. Click to ride.'");
fs.writeFileSync('index.html',all());
