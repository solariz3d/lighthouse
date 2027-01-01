#!/bin/bash
# pick.sh: the versions kept along the way that are not judged yet; the four quickest with 174 of 192 home go on; those, the parent and seed 102 again on seed 77000: the two known starts, four new ones, Centrifuge, and k_1x
cd Z:/consonance/c-d1011; export WAIT=1
ls -d versions/[AB]2*-[1-4] | while read v; do n=$(basename $v); grep -q thunde out/mid/$n.txt 2>/dev/null || echo $v; done | xargs -r -P 2 -I{} bash -c 'n=$(basename {}); bash judge.sh m_$n 3 w starts_th.txt 96 {} > out/mid/$n.txt 2>&1'
for n in A201 A202 A203 B211 B212 B213; do grep thunde out/b_$n-end.txt | sed 's/^th_/m_/' > out/mid/$n-end.txt; done
cat out/mid/*.txt | node -e '
const r={};for(const l of require("fs").readFileSync(0,"utf8").split("\n")){const m=l.match(/^m_(\S+)\s+\S+\s+(\d+)\/96 med ([\d.]+)/);if(m){const e=r[m[1]]??={h:0,t:0,k:0};e.h+=+m[2];e.t+=+m[3]/2;e.k++}}
const a=Object.entries(r).filter(([,e])=>e.k===2).sort((x,y)=>x[1].t-y[1].t);for(const[n,e]of a)console.error(n.padEnd(10),e.h+"/192",e.t.toFixed(2));console.log(a.filter(([,e])=>e.h>=174).slice(0,4).map(x=>"versions/"+x[0]).join("\n"))' > out/top.txt
echo "go on:"; cat out/top.txt; export SEED=77000
{ cat out/top.txt; echo versions/parent; echo versions/joinw102-end; } | xargs -P 2 -I{} bash -c 'n=$(basename {}); { bash judge.sh f_$n 3 w starts_th.txt 96 {} --trace out/ft_$n.tsv; bash judge.sh fn_$n 3 w new_th.txt 48 {}; bash judge.sh fc_$n 3 w new_ce.txt 48 {} --trace out/fc_$n.tsv >/dev/null; node tools/far.cjs out/fc_$n.tsv; bash judge.sh fx_$n 3 x starts_th.txt 96 {} --trace out/fx_$n.tsv; } > out/final_$n.txt 2>&1'
for v in $(cat out/top.txt) parent joinw102-end; do echo "--- $(basename $v)"; cat out/final_$(basename $v).txt; done
