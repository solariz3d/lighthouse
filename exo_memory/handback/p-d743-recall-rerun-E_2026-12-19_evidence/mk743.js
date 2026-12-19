// D743 recall-rerun (E): run742.js with two edits only: a header line, and D743's lap files added to the absent-at-every-cut check.
const fs=require('fs');let s=fs.readFileSync('run742.js','utf8');
const rep=(a,b)=>{if(s.split(a).length!==2)throw new Error('not once: '+a);s=s.replace(a,b)};
rep("'loop/graph_D'+'742.json', ","'loop/graph_D'+'742.json', 'loop/packet_d743_pass9_2026-12-19.md', 'loop/scan_D742_2026-12-19.md', 'loop/graph_D'+'743.json', ");
s="// D743 recall-rerun (pane E): D742's run742.js on the same pinned 0582e4e8f, the same cuts and mode A; only D743's lap files added to the check.\n"+s;
fs.writeFileSync('run743.js',s);
