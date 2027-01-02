# sections.py <forces.tsv>: seconds between rows for every driver of the bench, mean and standard error, each beside the first from the same start; jacks' hold and the third-gear change of the spin place
import sys,statistics as st
C=[(4100,4440),(4440,4900),(4900,5180),(5180,5540),(5540,5680),(5680,5880),(4100,5880)]
P={}
with open(sys.argv[1]) as h:
    c=h.readline().rstrip('\n').split('\t');k=[c.index(x) for x in('pass','row','t','gear','nose','kmh')]
    for x in h:
        x=x.rstrip('\n').split('\t')
        if x[k[1]]: P.setdefault(x[k[0]],[]).append((float(x[k[1]]),float(x[k[2]]),float(x[k[3]]),abs(float(x[k[4]])),float(x[k[5]])))
at=lambda R,q:next((r[1] for r in R if r[0]>=q),None)
S={n:[(at(R,b) or 0)-(at(R,a) or 0) for a,b in C] for n,R in P.items()}
W=list(dict.fromkeys(n.split('.')[0] for n in P))
print('rows'.ljust(8),*[f'{a}-{b}'.rjust(14) for a,b in C])
for w in W:
    A={n.split('.')[1]:v for n,v in S.items() if n.split('.')[0]==w};F={n.split('.')[1]:v for n,v in S.items() if n.split('.')[0]==W[0]}
    print(w.ljust(8),*[f'{st.mean(v[i] for v in A.values()):14.2f}' for i in range(len(C))])
    if w!=W[0]: print('  -first',*[(lambda d:f'{st.mean(d):+8.2f}+-{st.stdev(d)/len(d)**.5:.2f}')([A[k][i]-F[k][i] for k in A if k in F]) for i in range(len(C))])
    up=[n for n,R in P.items() if n.split('.')[0]==w and any(a[2]==2 and b[2]==3 and a[3]>45 for a,b in zip(R,R[1:]) if a[0]>5700)]
    print('  changed up 2 to 3 with the nose over 45 past row 5,700:',len(up),*up)
