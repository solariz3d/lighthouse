# two_places.py <drive>..: every lap's Cup Corner (speed at three rows, brake, widest place out of it) and Switchback hump (speed, place), through or lost
import sys
C=[];S=[]
for n in sys.argv[1:]:
    L=[l.split('\t') for l in open(f'Z:/consonance/e-d1006/read/e_d906_{n}.tsv').read().strip().split('\n')];I={}
    for i,k in enumerate(L[0]): I.setdefault(k,i)
    R=[[float(l[I[k]] or 0) for k in('row','v','d','foot','t','phase')] for l in L[1:]];laps=[[]]
    for a,b in zip(R,R[1:]):
        laps[-1].append(a)
        if a[0]>8000 and b[0]<1000 and b[5]==1: laps.append([])
    for k,Q in enumerate(laps,1):
        if len(Q)<1500: continue
        at=lambda q:next((r for r in Q if q<=r[0]<q+10),None)
        h=at(3640)
        if h:
            z=at(3900);S.append((h[2],h[1]*3.6,'through' if z and z[5]==1 else 'LOST',f'{n}.{k}'))
        c=[at(q) for q in(7300,7355,7450)]
        if all(c):
            w=[r for r in Q if 7540<=r[0]<=7620 and abs(r[2])<30];z=at(7800);U=[r for r in Q if 7300<=r[0]<=7360]
            C.append((c[1][1]*3.6,c[0][1]*3.6,c[2][1]*3.6,sum((b[4]-a[4])*max(0,-a[3]) for a,b in zip(U,U[1:])),c[2][2],min(r[2] for r in w),'through' if z and z[5]==1 else 'LOST',f'{n}.{k}'))
print('Cup Corner, by speed at row 7,355: km/h 7355 | 7300 | 7450 | full brake s 7,300 to 7,360 | d at 7,450 | widest d out of it')
for x in sorted(C): print('%4.0f | %4.0f | %4.0f | %.2f | %5.2f | %6.2f %-8s%s'%x)
print('Switchback hump, by place at row 3,640')
for x in sorted(S): print('%5.2f m %4.0f km/h %-8s%s'%x)
