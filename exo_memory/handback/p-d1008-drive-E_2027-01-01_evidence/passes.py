# passes.py <drive>..: each lap's Bus Stop and Bridge Turns: gears, most nose, speed, where the brake comes on after the jump
import sys
for n in sys.argv[1:]:
    L=[l.split('\t') for l in open(f'Z:/consonance/e-d1006/read/e_d906_{n}.tsv').read().strip().split('\n')]; I={}
    for i,k in enumerate(L[0]): I.setdefault(k,i)
    R=[[float(l[I[k]] or 0) for k in('t','row','v','gear','nose','p_gas','p_brake')] for l in L[1:]]; laps=[[]]
    for a,b in zip(R,R[1:]):
        laps[-1].append(a)
        if a[1]>8000 and b[1]<1000: laps.append([])
    laps[-1].append(R[-1])
    for k,Q in enumerate(x for x in laps if len(x)>400 and min(r[1] for r in x)<1500):
        B=[r for r in Q if 1900<=r[1]<=2300]; G=[r for r in Q if 5400<=r[1]<=5900]; at=lambda q:next((r for r in Q if q<=r[1]<q+8),None)
        o=f'{n} lap {k+1}: '
        if B: o+='Bus Stop gears %s, nose %.0f, %s | '%(sorted({int(r[3]) for r in B}-{0}),max(abs(r[4]) for r in B)*57.3,'through' if at(2450) else 'LOST')
        if G: on=next((r[1] for r in G if r[6]>.7),0); a=at(5540); o+='Bridge: brake over 0.7 from %.0f, %.0f km/h at 5,540, %s'%(on,a[2]*3.6 if a else 0,'through' if at(5900) else 'LOST')
        print(o,'| last row %.0f at %.1f s'%(Q[-1][1],Q[-1][0]))
