const path=require('path'),fs=require('fs'),os=require('os');const H=p=>require(path.join(__dirname,'../../../consonance/hooks',p));
const D=H('delete-gate.js');
const show=(n,v)=>console.log(n.padEnd(58),JSON.stringify(v));
for(const c of ['if (Test-Path wt) { Remove-Item -Recurse -Force wt }','for d in a b; do rm -rf $d; done','(cd x && rm -rf y)','Remove-Item -r x','Remove-Item -Recurse -Path a, b'])show('delete '+c,D.deleteTargets(c,process.cwd()).map(t=>t.target));
const B=H('blind.js');const pk=path.join(os.tmpdir(),'c-d761-pk.md');fs.writeFileSync(pk,'A sealed read of x');
show('blind graph order',B.isSealedDispatch(`[graph:D1 →n1] Your packet: ${pk}. Yours is a first step of`));
show('blind hand_on closes',B.ringAfter([JSON.stringify({pane:'chair',ts:5,text:'hand_on C: lap D1 a→b accepted; x'})],'C',1));fs.unlinkSync(pk);
