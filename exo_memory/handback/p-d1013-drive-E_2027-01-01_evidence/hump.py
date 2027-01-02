# hump.py <drive>..: every lap's way to the Switchback hump: km/h and metres left at nine rows, seconds of brake before the turn, longest gap between two decisions, through or lost
import sys
def rd(n):
    L=[l.rstrip('\n').split('\t') for l in open(f'Z:/consonance/e-d1006/read/e_d906_{n}.tsv')];F={}
    for i,k in enumerate(L[0]): F.setdefault(k,i)
    R=[[float(l[F[k]] or 0) for k in('t','row','d','v','nose','p_gas','p_brake','foot')] for l in L[1:]];laps=[[]]
    for a,b in zip(R,R[1:]):
        laps[-1].append(a)
        if a[1]>8000 and b[1]<1000: laps.append([])
    return [l for l in laps if len(l)>300 and any(3300<r[1]<3500 and abs(r[2])<13 for r in l)]
print('km/h / metres left at rows 3200 3330 3400 3440 3480 3520 3560 3600 3620 | brake s 3250-3430')
for n in sys.argv[1:]:
    for k,Q in enumerate(rd(n),1):
        o=[]
        for q in(3200,3330,3400,3440,3480,3520,3560,3600,3620):
            r=next((r for r in Q if q<=r[1]<q+12),None);o.append('%3.0f/%5.1f'%(r[3]*3.6,r[2]) if r else '    -    ')
        U=[r for r in Q if 3250<=r[1]<=3430];br=sum((b[0]-a[0])*a[6] for a,b in zip(U,U[1:]) if b[0]-a[0]<.1)
        g=max([(b[0]-a[0],a[1]) for a,b in zip(Q,Q[1:]) if 200<a[1]<3700],default=(0,0));ok=any(3900<r[1]<4000 and abs(r[2])<13 for r in Q)
        print('%-6s%d'%(n,k),' '.join(o),'%.2f'%br,'through' if ok else 'LOST','gap %.2f s at %.0f'%g)
