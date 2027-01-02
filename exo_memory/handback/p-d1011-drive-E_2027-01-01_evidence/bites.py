# bites.py <seat_read table>..: the gas rule played again over a drive's decisions: where it begins, s until the nose is out over 20, s it holds, how long it overrules the net's own foot
import sys
for f in sys.argv[1:]:
    L=[l.split('\t') for l in open(f).read().strip().split('\n')];I={}
    for i,k in enumerate(L[0]): I.setdefault(k,i)
    R=[[float(l[I[k]] or 0) for k in('t','row','v','nose','foot')] for l in L[1:]]; out=[]; braked=9; on=None
    for a,b in zip(R,R[1:]):
        dt=b[0]-a[0]
        if dt<=0 or dt>1 or b[1]<a[1]-100: braked=9; on=None; continue
        n=abs(a[3])*57.3; w=max(-1,min(1,a[4])); braked=0 if w<=-.5 and n<20 and a[2]>40 else braked+dt
        if on is None and w>-.05 and braked<.4 and n<20: on=[a[0],a[1],a[2]*3.6,None,0]
        if on:
            if n>20 and on[3] is None: on[3]=a[0]-on[0]
            if w<.35: on[4]+=dt
            t=a[0]-on[0]
            if on[3] is not None and n<12 or n>50 or t>3 or on[3] is None and w<=-.5: out.append((on[1],on[2],on[3],t,on[4])); on=None; braked=9
    print(f.split('/')[-1]); K={}
    for r,v,o,t,u in out: K.setdefault(int(r//60*60),[]).append((v,o,t,u))
    for r in sorted(K): q=K[r]; O=sorted(x[1] for x in q if x[1] is not None); print('  row %5d  x%d  %3.0f km/h  nose out after %s (never %d)  held %.1f s, %.2f s of it against the net'%(r,len(q),q[0][0],'%.2f to %.2f s'%(O[0],O[-1]) if O else '-',len(q)-len(O),sum(x[2] for x in q)/len(q),sum(x[3] for x in q)/len(q)))
