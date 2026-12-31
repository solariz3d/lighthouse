# the last look: forms of the nose at speed, chosen on the Thunderhead drives alone, judged on two drives of the network on two roads that no figure of it has seen
import numpy as np, itertools, sim, n as N
from sim import S,D2
ramp=lambda x,a,b:np.clip((x-a)/(b-a),0,1); R='C:/consonance-scratch/lib-swarm3-1231/9/rot/'; E='Z:/consonance/e-d1002/drives/'
def load(paths,car):
    N.T=sim.T=S.car(R+car+'.txt'); sim.DS=[N.rd(p) for p in paths]
    for k,d in enumerate(sim.DS): d['k']=k
    sim.base=np.cumsum([0]+[len(d['t']) for d in sim.DS]); sim.X={f:np.nan_to_num(np.concatenate([d[f] for d in sim.DS])) for f in sim.F}; sim.X['turn']=sim.X['yaw']-sim.X['r']
one=lambda v,w,n:np.full_like(v,.03)
def form(a,c,w1):   # rad/s: a x (nose - c x the path's own turning), from 85 to 100 m/s, less on heavy wheels; the turning is handed in by the roll
    def f(v,w,n,g): q=ramp(v,85,100)*(1-ramp(w,40,w1)); x=np.clip(n,-.35,.35); return a*q*(x-c*f.turn)/.03
    return f
old=sim.roll
def roll(W,extra=None,**k):
    if extra is None or not hasattr(extra,'need'): return old(W,extra=extra,**k)
    return old(W,extra=extra,**k)
def score(W,ex=None):
    i0=sim.base[W[:,0]]+W[:,1]
    if ex is not None: ex.turn=sim.X['turn'][i0]   # its turning at the start of the look: half a second
    er,i=sim.err(W,tau=one,neutral=0.,sub=2,extra=ex); return np.mean([np.mean(np.minimum(abs(er[m]),25)) for m in(21,42)]),er
G=[(0,0,90)]+[(a,c,w1) for a in(1.,2.,3.5) for c in(0.,.2,.35) for w1 in(90,140)]; T={}
for nm,paths,car in(('Thunderhead',N.OLD+N.NEW,'2'),('Sakura',[E+'e_d902_np1sakura.tsv'],'3'),('Centrifuge',[E+'e_d902_np1centri.tsv'],'4')):
    load(paths,car); W=sim.windows(every=8 if nm=='Thunderhead' else 3); v=sim.X['v'][sim.base[W[:,0]]+W[:,1]]; W=W[v>84]; i0=sim.base[W[:,0]]+W[:,1]; print(nm,'fast windows',len(W),'nose out, middle and 9 in 10: %.0f %.0f'%tuple(np.percentile(D2(abs(sim.X['nose'][i0])),(50,90))),'on light wheels',int((sim.X['w'][i0]<50).sum()))
    for g in G: s,er=score(W,form(*g) if g[0] else None); T.setdefault(g,[]).append((s,np.mean(np.clip(er[42],-25,25)),np.percentile(abs(er[42]),90)))
print('a, c, w1 | mean miss, lean at 0.5 s, 9 in 10 : Thunderhead | Sakura | Centrifuge')
for g in sorted(T,key=lambda g:T[g][0][0]): print(g,' | '.join('%.3f %+.1f %.1f'%x for x in T[g]))
