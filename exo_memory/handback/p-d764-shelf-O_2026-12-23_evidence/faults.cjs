const F='consonance/benches/lib/shelf.js',fs=require('fs');
const rows=[
["m1 card may lack a hash",F,"[f && SHA.test(f.sha256 || ''), ","[true, ","a card is refused"],
["m2 absent drive passes",F,"if (stored && !fs.existsSync(where.dir)) throw","if (false) throw","with the shelf's drive out"],
["m2 shelf not used first",F,"stored = where.dir ? path.join(where.dir, f.sha256) : ''","stored = ''","on a machine with a shelf"],
["m3 no upload",F,"    if (!had) {","    if (false) {","shelving sends"],
["m3 upload not looked at",F,"if (!whole(there())) throw","if (false) throw","did not arrive whole"],
["m3 no size limit",F,"if (bytes >= max) throw","if (false) throw","GitHub's limit"],
["m4 hash not checked",F,"if (got.sha256 !== f.sha256 || got.bytes !== f.bytes) throw","if (false) throw","wrong hash"],
["m4 wrong file kept",F,"} catch (e) { folder.drop(); throw e; }","} catch (e) { throw e; }","wrong hash"],
["m4 not dropped after","consonance/benches/bench.js","const left = drop(); if","const left = []; if","drops it after"],
["m5 public repo passes",F,"if (seen !== 'PRIVATE') throw","if (false) throw","repository"],
["m5 internal passes",F,"seen !== 'PRIVATE'","seen === 'PUBLIC'","INTERNAL"],
["m5 no key scan",F,"if (k) return 'it holds","if (false) return 'it holds","a credential"],
["m5 no first bytes",F,"if (m) return 'it is '","if (false) return 'it is '","another name"],
["m5 outside scratch passes",F,"isLink(from) || !inside || inside.startsWith('..') || path.isAbsolute(inside)","false","from outside scratch"],
["m6 link entered on drop",F,"if (isLink(d)) return null;","if (false) return null;","never goes through a link"],
["m6 whole folder removed",F,"  if (!ours) fs.unlinkSync(list);","  fs.rmSync(dir, { recursive: true, force: true }); if (!ours) fs.unlinkSync(list);","somebody else put"],
["m6 link base passes",F,"if (isLink(d)) throw refuse(d + ' is a link, so nothing","if (false) throw refuse(d + ' is a link, so nothing","is a link"],
["m6 running one swept",F,"if (m && !alive(Number(m[2])))","if (m)","killed run"]];
rows.forEach(([name,file,from,to,expect],i)=>rows[i]={name:name.replace(/ /,'-'+i+' '),file,from,to,expect});
fs.writeFileSync('f1.json',JSON.stringify(rows.slice(0,9)));fs.writeFileSync('f2.json',JSON.stringify(rows.slice(9)));
