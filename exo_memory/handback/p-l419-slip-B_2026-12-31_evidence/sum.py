# sum.py <folder>: the three tests (a swing of 5 degrees; of 3; straight-line fits), all three held-out tracks together
import json,sys
S=['today','+ own last turning','+ slip along','+ true wheel angles','+ slip across','+ springs, how fast','+ all of it','slip alone']
for k,w in (('out','a swing is 5 degrees'),('deg3','a swing is 3 degrees'),('plain','5 degrees, straight-line fits')):
    O=[json.load(open(f'{sys.argv[1]}/{k}_{h}.json')) for h in ('th','sa','ce')]; n=sum(o['alarm']['today']['20'][1] for o in O); print(f'\n## {w}: {n} swings in {sum(O[0]["minutes"].values()):.1f} minutes; lead s and misses are Thunderhead Sakura Centrifuge, each held out of the fit')
    for s in S:
        r=[]
        for q in ('6','20'):
            c=sum(o['alarm'][s][q][0] for o in O); e=sum(o['alarm'][s][q][3]*o['alarm'][s][q][1] for o in O); r.append(f"{q} false/min: caught {c/n:.2f}, 0.1 s before {e/n:.2f}, lead "+' '.join(f"{(o['alarm'][s][q][2] or 0):.2f}" for o in O))
        print(s.ljust(22),' | '.join(r),'| nose missed by, deg, after .05 .1 .2 .3 s:',' '.join('/'.join(f"{o['foretell'][s+'|'+h][0]:.2f}" for o in O) for h in ('0.05','0.1','0.2','0.3')))
