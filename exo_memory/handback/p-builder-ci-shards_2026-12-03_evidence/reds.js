// reds.js <gh run --log file>: per job, the ✖ entries of node's "failing tests:" block (todos, marked ⚠, left out) as file:line + title,
// and the job's "ℹ tests/pass/fail/cancelled/todo" summary
const fs=require('fs');const L=fs.readFileSync(process.argv[2],'utf8').split(/\r?\n/);
const jobs={};
for(const raw of L){const m=/^([^\t]+)\t[^\t]*\t\S+Z (.*)$/.exec(raw);if(!m)continue;const [,job,line]=m;const j=jobs[job]??={inBlock:false,at:null,reds:[],sum:{}};
  if(line.startsWith('✖ failing tests:')){j.inBlock=true;continue}
  const s=/^ℹ (tests|pass|fail|cancelled|todo|skipped|duration_ms) (\S+)/.exec(line);if(s){j.sum[s[1]]=s[2];continue}
  if(!j.inBlock)continue;
  const a=/^test at (\S+):(\d+):\d+$/.exec(line);if(a){j.at=a[1].split(String.fromCharCode(92)).join('/')+':'+a[2];continue}
  if(j.at&&/^[✖⚠] /.test(line)){if(line[0]==='✖')j.reds.push(j.at+'\t'+line.slice(2).replace(/ \([\d.]+m?s\).*$/,'').slice(0,110));j.at=null}
}
for(const [k,j] of Object.entries(jobs)){if(!Object.keys(j.sum).length&&!j.reds.length)continue;console.log(`== ${k}  ${JSON.stringify(j.sum)}`);for(const r of j.reds)console.log('  '+r)}
