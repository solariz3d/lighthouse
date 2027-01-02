# when.py : the clean lap's push_along given to a net only before the foot's first easing (0 to 0.16 s), or only after it. Brake in full s, 0.6 s from the press; and when the gas is wished for good
import pickle,numpy as np
from swap import lap,Z,step
def run(A,B,a,z):
    n,_,_,_,i=lap(A);m,_,_,_,j=lap(B);N=Z[n]['N'];x=Z[n]['X'][i-25:i+50].copy();y=Z[m]['X'][j-25:j+50];k=N['in'].index('push_along');s=slice(25+a,25+z);x[s,k]=y[s,k];h=Z[n]['H'][i-26].copy();O=[]
    for q in x:
        o,h=step(N,q,h);O.append(o[1])
    return np.array(O[25:])
f=lambda o:'%.2f'%(np.maximum(0,-np.clip(o,-1,1)).sum()*.012)
print('lap given | as driven | push before 0.16 s | after 0.16 s | all')
for B in('sb_a.3','dr_pd.3'):
    for A in('dd_b.2','dd_c.2','dg_a.2','dg_b.2','dg_c.2','sb_a.2','sb_b.2'):
        print(A,'from',B,'|',' | '.join(f(run(A,B,a,z)) for a,z in((0,0),(0,13),(13,50),(0,50))))
for A in('sb_a.3','de_a.2','dr_ca.2'):
    print(A,'from lost dg_a.2 |',' | '.join(f(run(A,'dg_a.2',a,z)) for a,z in((0,0),(0,13),(13,50),(0,50))))
