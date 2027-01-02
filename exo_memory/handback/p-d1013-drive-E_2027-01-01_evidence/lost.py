# lost.py <drive>: the last 6 s before the car leaves the road for good, every 0.2 s
import sys
L=[l.rstrip('\n').split('\t') for l in open(f'Z:/consonance/e-d1006/read/e_d906_{sys.argv[1]}.tsv')];F={}
for i,k in enumerate(L[0]): F.setdefault(k,i)
R=[[float(l[F[k]] or 0) for k in('t','row','d','v','nose','p_gas','p_brake','gear','h','foot','stick','override')] for l in L[1:]]
e=next((i for i in range(1,len(R)) if R[i][0]>10 and R[i][3]>20 and abs(R[i][1]-R[i-1][1])>60 and not(R[i-1][1]>8000 and R[i][1]<1000)),len(R)-1)
k=max([i for i in range(e) if abs(R[i][2])<9.5] or [0]);t=-9;print('on the road to row %.0f, t %.1f'%(R[k][1],R[k][0]))
for r in R[:min(len(R),k+20)]:
    if r[0]>R[k][0]-6 and r[0]-t>=.2: t=r[0];print('row %5.0f d %6.1f v %3.0f nose %4.0f gas %.2f brake %.2f G%d h %.1f foot %.2f stick %.2f'%(r[1],r[2],r[3]*3.6,r[4]*57.3,*r[5:7],r[7],r[8],r[9],r[10]))
