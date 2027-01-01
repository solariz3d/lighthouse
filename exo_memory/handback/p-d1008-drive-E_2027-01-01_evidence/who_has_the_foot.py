# who_has_the_foot.py: over whole laps, where the seat's old parts press other than the network asked: by phase, by row, seconds
import numpy as np,sys
def rd(n):
    L=[l.split('\t') for l in open(f'Z:/consonance/e-d1006/read/e_d906_{n}.tsv').read().strip().split('\n')]; I={}
    for i,k in enumerate(L[0]): I.setdefault(k,i)
    return [[float(l[I[k]] or 0) for k in('t','row','foot','p_gas','p_brake','phase','load0','load1','load2','load3','v')] for l in L[1:]]
for n,a,b,t in (('gr43b',18.7,133.0,'whole lap'),('red43',18.7,133.5,'whole lap'),('as43a',18.7,133.0,'whole lap')):
    R=[r for r in rd(n) if a<=r[0]<=b]; P={}; seg=[]; 
    for r in R:
        net=min(1,max(-1,r[2])); got=r[3]-r[4]; d=got-net; p=int(r[5]); g=sum(x>0 for x in r[6:10]); q=P.setdefault(p,[0,0,0,0]); q[0]+=.012; q[1]+=.012*(abs(d)>.1); q[2]+=.012*(abs(d)>.1 and g>=3); q[3]+=.012*(net>.9 and got<.6 and g>=3)
        if abs(d)>.1:
            if seg and r[0]-seg[-1][1]<.15: s=seg[-1]; s[1]=r[0]; s[3]=r[1]; s[4].append((net,got)); s[5].add(p)
            else: seg.append([r[0],r[0],r[1],r[1],[(net,got)],{p}])
    print(n,t,'phase: s, s pressed otherwise, of it on 3+ wheels, of it flat asked and under 0.6 given:',{k:[round(x,2) for x in v] for k,v in sorted(P.items())})
    for s in seg:
        if s[1]-s[0]>.15: m=np.mean(s[4],0); print('   rows %.0f-%.0f  %.2f s  asked %.2f got %.2f  phase %s'%(s[2],s[3],s[1]-s[0],m[0],m[1],s[5]))
