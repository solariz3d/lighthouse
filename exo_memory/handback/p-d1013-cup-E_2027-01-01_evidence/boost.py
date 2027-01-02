# boost.py <drive.lap index>: the override by named part of the track, his 101.22 lap beside ours: seconds pressed, seconds flat on the gas without it, heats
import re,sys
from fork import laps
V=eval(re.search(r'const V=(\[\[.*?\]\])',open('Z:/consonance/e-d1006/named.cjs').read(),re.S).group(1))
def he():
    L=[l.rstrip('\n').split('\t') for l in open('C:/consonance-scratch/lib-research-1231/data/new_2026-12-30_044329_thunderhead.tsv')];I={k:i for i,k in enumerate(L[0])}
    return [[float(l[I[k]] or 0) for k in('t','row','over','gas','brake','kmh','slide')] for l in L[1:] if 17<=float(l[0])<=121]
def ours(n,k):
    L,F,I=laps(n);g=lambda x,c:float(x[F[c]] or 0) if x[F[c]]!='na' else 0
    R=[[g(x,'t'),g(x,'row'),g(x,'p_burner'),g(x,'p_gas'),g(x,'p_brake'),g(x,'v')*3.6,g(x,'nose')*57.3,g(x,'heat_core'),g(x,'heat_frame'),g(x,'override')] for x in L[k]]
    print(n,k,'most heat: core %.0f of 1740, frame %.0f of 960'%(max(r[7] for r in R),max(r[8] for r in R)));return R
def part(R):
    o={}
    for a,b in zip(R,R[1:]):
        dt=b[0]-a[0]
        if not 0<dt<.2: continue
        q=next((v[0] for v in V if v[1]<=a[1]<v[2]),'-');z=o.setdefault(q,[0,0,0,0]);z[0]+=dt;z[1]+=dt*(a[2]>0);z[2]+=dt*(a[3]>.95 and a[2]<=0);z[3]+=dt*(a[3]<=.95 and a[2]>0)
    return o
H=he();A=[part(H)]+[part(ours(*(lambda s:(s[0],int(s[1])))(x.split(':')))) for x in sys.argv[1:]]
def presses(R):return sum(a[2]<=0<b[2] for a,b in zip(R,R[1:]))
print('he: %d presses'%presses(H));print('part'.ljust(24)+'| time, pressed, flat without | he, then '+' '.join(sys.argv[1:]))
for v in V: print(v[0].ljust(24)+' | '.join('%5.2f %5.2f %5.2f'%tuple(o.get(v[0],[0]*4)[:3]) for o in A))
print('all'.ljust(24)+' | '.join('%5.1f %5.1f %5.1f'%tuple(sum(z[i] for z in o.values()) for i in range(3)) for o in A))
