# judge.py: today's file and the new one on drives neither learnt from, by the same sums as last.py of a-d1002/nose (nose rolled on alone, over 302 km/h, mean of 0.25 and 0.5 s, 25 degrees at most)
import sys,numpy as np; sys.path.insert(0,'Z:/consonance/a-d1002/nose'); import sim, n as N; from sim import S,D2
R='C:/consonance-scratch/lib-swarm3-1231/9/rot/'; E='Z:/consonance/e-d1002/drives/e_d902_'; O='Z:/consonance/b-d1002/carfile/files/'
def load(paths,car):
    N.T=sim.T=S.car(car); sim.DS=[N.rd(p) for p in paths]
    for k,d in enumerate(sim.DS): d['k']=k
    sim.base=np.cumsum([0]+[len(d['t']) for d in sim.DS]); sim.X={f:np.nan_to_num(np.concatenate([d[f] for d in sim.DS])) for f in sim.F}; sim.X['turn']=sim.X['yaw']-sim.X['r']; return float(sim.T['lag'])
for nm,paths,cars in(('Centrifuge wild',['Z:/consonance/e-d1002/drives/e_d902_wildcentri.tsv'],[('today',R+'4.txt'),('b30',O+'b30_1.txt')]),('Thunderhead wild',['Z:/consonance/e-d1002/drives/e_d902_wild.tsv'],[('today',R+'2.txt'),('b30',O+'b30_0.82.txt')]),('Thunderhead np1g',['Z:/consonance/e-d1002/drives/b_d902_np1g.tsv'],[('today',R+'2.txt'),('b30',O+'b30_0.82.txt')]),('Sakura',['Z:/consonance/e-d1002/drives/e_d902_np1sakura.tsv'],[('today',R+'3.txt'),('b30',O+'b30_1.txt')]),('Centrifuge',['Z:/consonance/e-d1002/drives/e_d902_np1centri.tsv'],[('today',R+'4.txt'),('b30',O+'b30_1.txt')])):
    for tag,car in cars:
        lag=load(paths,car); W=sim.windows(every=3); i0=sim.base[W[:,0]]+W[:,1]; W=W[sim.X['v'][i0]>84] if '-a' not in sys.argv else W; o=[]
        for t in(.03,lag):
            er,i=sim.err(W,tau=lambda v,w,n:np.full_like(v,t),neutral=0.,sub=2); o.append('%.2f lean %+.1f 9 in 10 %.1f'%(np.mean([np.mean(np.minimum(abs(er[m]),25)) for m in(21,42)]),np.mean(np.clip(er[42],-25,25)),np.percentile(abs(er[42]),90)))
        print('%-18s %-20s windows %4d | as last.py: %s | with its own lag %.3f: %s'%(nm,tag,len(W),o[0],lag,o[1]),flush=True)
