// Sort every LINE-DIFF by the normalisation that produced the match. "escaped" = JSON/Rust-escaped backslashes (\\) between root and folder.
const fs = require('fs');
const diffs = fs.readFileSync('sweep2.out', 'utf8').split('\n').filter(l => l.startsWith('LINE-DIFF ')).map(l => { const m = l.match(/^LINE-DIFF (.+?\.(?:jsonl|json|md|txt|log)):(\d+) /); return [m[1], +m[2]]; });
const byFile = {}; for (const [f, n] of diffs) (byFile[f] ||= []).push(n);
const tally = {}, other = [];
const readline=require('readline');
(async()=>{
for (const [f, ns] of Object.entries(byFile)) {
  const want=new Set(ns), lines={}; let i=0; for await (const ln of readline.createInterface({input:fs.createReadStream(f)})) { i++; if (want.has(i)) lines[i-1]=ln; }
  for (const n of ns) {
    const l = lines[n - 1].toLowerCase();
    let k;
    if (/consonance(\\\\|\/\/)+private|private(\\\\|\/\/)+third_place/.test(l)) k = 'escaped or doubled separator';
    else if (/consonance[\\/]+(\.[\\/]+)+private/.test(l)) k = 'dot segment';
    else if (/\.\.[\\/]/.test(l) && /private/.test(l)) k = 'dotdot';
    else if (/consonance[. ]+[\\/]+private/.test(l)) k = 'trailing dot/space';
    else if (/%5c|%2f/.test(l)) k = 'url-encoded';
    else { k = 'other'; { const c=lines[n-1].replace(/\x1b\[[0-9;?]*[a-zA-Z]/g,''); const j=c.toLowerCase().search(/private/); other.push(f.slice(-12) + ':' + n + ' ' + JSON.stringify(c.slice(Math.max(0,j-80), j+30))); } }
    (tally[k] ||= {}); tally[k][f.replace(/.*[\\/]/, '')] = (tally[k][f.replace(/.*[\\/]/, '')] || 0) + 1;
  }
}
console.log(JSON.stringify(tally, null, 1)); console.log('other', other.length, other.slice(0, 20).join('\n')); })();
