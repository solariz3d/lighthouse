# grip.py: what is different under the car at the same rows: tyre heat by wheel, each axle's push for its load, and the load itself. Laps against passes of the bench
import glob,sys,numpy as np
sys.argv=['x','Z:/consonance/e-d1011/bend/empty','--line','Z:/consonance/b-d1002/roads/line/t180_profile_thunderhead_raceway__no_dogbowls.csv','--from','1780','--to','2460','--at','1800']
src=open('C:/consonance-scratch/e-l420/driver/real/bench_read.py',encoding='utf8').read(); exec(src[:src.index('F, E = frames')])
def heat(E,t):
    e=min((e for e in E if e[3]=='tyres' and e[2]=='1'),key=lambda e:abs(float(e[1])-t)); return e[9].replace('blown=0','')
def forces(folder):
    W=[]
    for f in sorted(glob.glob(folder+'/forces_*.tsv')): W+=[[float(v) for v in l.split('\t')] for l in open(f).read().strip().split('\n')[1:]]
    return np.array(W)
def one(name,G,R,E,W):
    k=int(np.argmax(R>=1990)); t=G[k,0]; out=[name.ljust(12),heat(E,t)]
    for a,b in((1800,1900),(1900,1930),(2000,2040)):
        m=(R>=a)&(R<b); t0,t1=G[m][0,0],G[m][-1,0]; w=W[(W[:,0]>=t0)&(W[:,0]<=t1)]
        L=w[:,[5,12,19,26]]; S=np.hypot(w[:,[2,9,16,23]],w[:,[3,10,17,24]]); out.append('%d: load %.0f push/load %s slip %s'%(a,L.sum(1).mean(),' '.join('%.2f'%x for x in S.sum(0)/L.sum(0)),' '.join('%.0f'%x for x in np.abs(w[:,[6,13,20,27]]).mean(0))))
    print(' | '.join(out))
O='Z:/consonance/e-d1006/car/'
for n in ('lg43b','lg43a','gr43b','gr43a'):
    f=O+f'e_d906_{n}/runs/E-1-e_d906_{n}/rec'; F,E=frames(f); W=forces(f)
    R=rows(F); cut=[k for k in range(len(R)) if k and o.A+5<=R[k]<o.A+30 and not (R[k-1]>=o.A+5)]
    for k in cut:
        if (R[k:k+900]>=o.A).all(): one('lap '+n,F[k:k+6000],R[k:k+6000],E,W)
f=O+'e_d906_bench3/runs/E-1-e_d906_bench3/rec'; F,E=frames(f); W=forces(f)
for b in [e for e in E if e[3]=='pass_begin' and 'parent' in e[9]]:
    G=F[(F[:,0]>=float(b[1])+15)&(F[:,0]<float(b[1])+27)]; R=rows(G); k=next((k for k in range(1,len(R)) if o.A+5<=R[k]<o.A+30 and not R[k-1]>=o.A+5),None)
    if k: one(b[9].split(';')[1][5:],G[k:],R[k:],E,W)
