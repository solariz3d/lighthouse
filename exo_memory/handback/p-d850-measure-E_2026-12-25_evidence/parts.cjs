// parts.cjs: the opening's page seconds added up by kind, to the first picture and from there until every place stands, out of the trace's own .json
const dir='C:/consonance-scratch/e-d848-out/e-d809-time-1438/';
for (const w of ['first','second']) { const j=require(dir+w+'/trace.json'), rows=j.seconds.rows, sh=j.sheet.shown; if (process.argv[2]) { console.log(JSON.stringify(rows[8]).slice(0,1500)); continue; }
  const S=typeof sh==='number'?(sh>1000?sh/1000:sh):null, sum=(sel)=>{const p={},m={};let n=0;for(const r of rows.filter(sel)){for(const[k,v]of Object.entries(r.page||{})){p[k]=(p[k]||0)+v;n+=v;}for(const x of r.most||[]){const[k,v]=Array.isArray(x)?x:[x.name||x.what,x.ms];m[k]=(m[k]||0)+v;}}const o=(q)=>Object.entries(q).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+(v/1000).toFixed(2)).slice(0,16).join(' | ');return (n/1000).toFixed(1)+' s in all: '+o(p)+'\n      mostly: '+o(m);};
  const at=(r)=>r.at??r.from??r.a??r.s; const until=(r)=>{const a=at(r);return (a>1000||rows.some(q=>at(q)>1000))?a/1000:a;};
  console.log(w,'shown',S,'settled',j.sheet.settled,'| steps',j.seconds.steps.map(s=>JSON.stringify(s).slice(0,110)).join(' ')); console.log('  to the first picture:',sum(r=>until(r)<S-0.5)); console.log('  after it:',sum(r=>until(r)>=S-0.5));
  const P=j.seconds.pipelines; console.log('  pipelines', JSON.stringify(P).slice(0,300)); }
