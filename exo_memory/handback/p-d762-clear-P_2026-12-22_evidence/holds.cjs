// Read only. Holds written only in prose: lines of the room's notes (and today's list hand-backs) naming a listed folder beside a word that keeps it.
const fs=require('fs'),path=require('path');const R='C:/Users/nname/Desktop/lighthouse/exo_memory';
const paths=fs.readFileSync(__dirname+'/paths.txt','utf8').split(/\r?\n/).filter(Boolean).map(p=>p.replace('C:/consonance-scratch/',''));
const KEEP=/\b(hold|holds|held|keep|keeps|kept|leave|do not (delete|remove)|don't (delete|remove)|not to be (deleted|removed)|stays?|only copy|needed|until)\b/i;
const files=[];(function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=d+'/'+e.name;if(e.isDirectory()){if(!/_evidence$|node_modules/.test(e.name))w(p)}else if(/\.(md|json)$/.test(e.name)&&fs.statSync(p).size<5e6)files.push(p)}})(R);
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\//g,'[\\\\/]+');
const rx=paths.map(p=>{const parts=p.split('/');return[p,new RegExp('(?<![\\w-])'+esc(p)+'(?![\\w-])','i'),parts.length>1?new RegExp('(?<![\\w-])'+esc(parts[0])+'(?![\\w-])','i'):null]});
let n=0;for(const f of files){const t=fs.readFileSync(f,'utf8').split('\n');t.forEach((l,i)=>{if(!KEEP.test(l))return;for(const [p,a,b] of rx){const m=a.exec(l)||(b&&b.exec(l));if(!m)continue;
 const seg=l.slice(Math.max(0,m.index-160),m.index+p.length+200);if(!KEEP.test(seg))continue;n++;console.log([p,path.basename(f)+':'+(i+1),seg.replace(/\s+/g,' ')].join('\t'))}})}
console.error(files.length+' files, '+n+' lines');
