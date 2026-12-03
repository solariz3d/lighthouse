// weigh.js <worktree>: each slice of six, its file count, its weight sum and its files of 200 s or more
const path=require('path'),fs=require('fs');const wt=process.argv[2];const src=fs.readFileSync(path.join(wt,'scripts/test-fast.cjs'),'utf8');
const W={};for(const m of src.matchAll(/'([^']+\.test\.js)': (\d+)/g))W[m[1]]=+m[2];
const TF=require(path.join(wt,'scripts/test-fast.cjs'));const L=TF.files().filter(f=>!TF.MUTATION.test(f)&&!TF.FRAME_TIMING.has(f));
TF.shards(L,6).forEach((s,i)=>console.log(`${i+1}/6 files ${s.length} weight ${s.reduce((a,f)=>a+(W[f]??8),0)} s: ${s.filter(f=>(W[f]??8)>=200).map(f=>path.basename(f,'.test.js')+' '+W[f]).join(', ')}`));
