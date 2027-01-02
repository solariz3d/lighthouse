# is any number of the two quick C312 laps outside the range of the ten others, rows 5600 to 7300? and how often is any two of twelve so
import pickle,numpy as np,itertools
P=pickle.load(open('p.pkl','rb'));C=[n for n in P if P[n][0].startswith('C312')];K='v d nose yaw way push_along push_side weight stick foot h pitch roll slip0 slip1 slip2 slip3 rpm turbine heat_core heat_frame grip grip_road gear'.split();R=np.arange(5600,7300,10)
T=np.array([[np.interp(R,P[n][2][:,P[n][1]['row']],P[n][2][:,P[n][1][k]]) for k in K] for n in C])
def score(two):
    o=[i for i in range(len(C)) if i not in two];a=T[list(two)];b=T[o];hi=(a.min(0)>b.max(0)+1e-9);lo=(a.max(0)<b.min(0)-1e-9);return hi|lo
S={p:score(p) for p in itertools.combinations(range(len(C)),2)}
q=tuple(sorted((C.index('sb_a.2'),C.index('sb_b.2'))));tot={p:s.mean() for p,s in S.items()}
print(C);print('quick pair: share of (kind,row) where both lie outside the other ten, same side: %.3f; of all 66 pairs, as much or more: %d; middle pair %.3f'%(tot[q],sum(v>=tot[q] for v in tot.values()),np.median(list(tot.values()))))
for a,b in((5600,6400),(6400,7000),(7000,7300)):
    m=(R>=a)&(R<b);z={p:s[:,m].mean() for p,s in S.items()};print(a,b,'%.3f'%z[q],'as much or more',sum(v>=z[q] for v in z.values()))
print('kinds most outside 7000-7300:',sorted([(round(float(S[q][i][(R>=7000)].mean()),2),k) for i,k in enumerate(K)])[::-1][:6])
f=[i for i,n in enumerate(C) if n.endswith('.2')];s=[i for i,n in enumerate(C) if n.endswith('.3')];print('first laps beside second: kinds and rows where all six of one lie beyond all six of the other');h=(T[f].min(0)>T[s].max(0)+1e-9)|(T[f].max(0)<T[s].min(0)-1e-9);print([(k,int(h[i].sum())) for i,k in enumerate(K) if h[i].any()])
