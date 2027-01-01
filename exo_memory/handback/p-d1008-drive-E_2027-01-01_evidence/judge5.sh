#!/bin/bash
# judge5.sh <threads> <version>..: whole laps in the mended k_1x and in k_1w with the gear rule, Thunderhead (two starts) 96 cars, Centrifuge and Sakura 48: home, median, where lost
cd Z:/consonance/e-d1008; export MASS=872; T=$1; shift; PG=C:/consonance-scratch/e-l420/driver/brain/page/page.txt
[ -f gr/roads_w_first.txt ] || { mkdir -p gr; for f in $(cut -d'|' -f3 Z:/consonance/a-d1006/practise/roads_k_1w_hisbox.txt | grep txt | sort -u); do n=gr/w_first_$(basename $f); { cat $f; } | sed 's/^wheels_give=.*/&\nfirst_nose=15/' > $n; done; python - <<'P'
import os
o=[]
for l in open('Z:/consonance/a-d1006/practise/roads_k_1w_hisbox.txt'):
    w=l.rstrip('\n').split('|')
    if len(w)>3: w[2]='Z:/consonance/e-d1008/gr/w_first_'+os.path.basename(w[2])
    o.append('|'.join(w))
open('gr/roads_w_first.txt','w').write('\n'.join(o)+'\n')
P
}
for v in "$@"; do for c in first w_first; do for s in th:96 other:48; do target_join/release/judge2.exe gr/roads_$c.txt $PG $v --starts starts_${s%:*}.txt --cars ${s#*:} --threads $T --seed 91000 --spread 0.35 2>/dev/null | python -c "
import sys,json
for l in sys.stdin:
  if l[0]=='{':
    d=json.loads(l); f=d['falls']; t=d['times']; print('%-16s %-8s %-6s %3d/%d  med %.1f best %.1f  bus %d bridge %d other %d'%('$(basename $v)','$c',d['road'][:6],len(t),d['cars'],t[len(t)//2] if t else 0,t[0] if t else 0,sum(1900<x<2500 for x in f),sum(5300<x<6100 for x in f),sum(not(1900<x<2500 or 5300<x<6100) for x in f)))"; done; done; done
