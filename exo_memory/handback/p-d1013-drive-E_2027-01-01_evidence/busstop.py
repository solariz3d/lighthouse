# busstop.py <drive>..: every lap through the Bus Stop, rows 1,900 to 2,300: speed, metres left, nose at six rows; net's foot and what was pressed from 1,980 to 2,040; brake behind it; how it ended
import sys
for n in sys.argv[1:]:
    L=[l.rstrip('\n').split('\t') for l in open(f'Z:/consonance/e-d1006/read/e_d906_{n}.tsv')];F={}
    for i,k in enumerate(L[0]): F.setdefault(k,i)
    R=[[float(l[F[k]] or 0) for k in('t','row','d','v','nose','p_gas','p_brake','foot')] for l in L[1:]];laps=[[]]
    for a,b in zip(R,R[1:]):
        laps[-1].append(a)
        if a[1]>8000 and b[1]<1000: laps.append([])
    for k,Q in enumerate(laps):
        if max((r[1] for r in Q),default=0)<1500 or len(Q)<300: continue
        at=lambda q:next((r for r in Q if q<=r[1]<q+12),None);o=[]
        for q in(1990,2045,2100,2140,2170,2200,2230):
            r=at(q);o.append('%3.0f/%5.1f/%4.0f'%(r[3]*3.6,r[2],r[4]*57.3) if r else '     -     ')
        U=[r for r in Q if 2150<=r[1]<=2230];br=sum((b[0]-a[0])*a[6] for a,b in zip(U,U[1:]) if b[0]-a[0]<.1)
        ok=any(2600<r[1]<2700 and abs(r[2])<13 for r in Q);print('%-7s%d'%(n,k),' '.join(o),'brake 2150-2230 %.2f s'%br,'through' if ok else 'LOST')
