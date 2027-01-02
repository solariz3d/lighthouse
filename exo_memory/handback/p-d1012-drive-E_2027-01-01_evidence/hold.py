# hold.py <seat.tsv>..: how long the jacks were held at the big jump, every pass the decisions have, in groups of 0.05 s
import sys,collections
for f in sys.argv[1:]:
    L=[x.split('\t') for x in open(f).read().strip().split('\n')];I={}
    for i,k in enumerate(L[0]): I.setdefault(k,i)
    H=[];was=0
    for x in L[1:]:
        r=float(x[I['row']] or 0)
        if 5120<=r<5300:
            if not 5120<=was<5300: H.append(0)
            H[-1]+=.012*(float(x[I['p_jacks']] or 0)>0)
        was=r
    print(f.split('/')[-2:],len(H),'passes',sorted(collections.Counter(round(h//.05*.05,2) for h in H).items()))
