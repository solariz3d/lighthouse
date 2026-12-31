import json,numpy as np
from spring import note
J=json.load(open('C:/consonance-scratch/lib-swarm3-1231/2/m_2.json')); A=np.array([r for r in J['R'] if r and r[15]]); row=A[:,16]
print('drive 2 (came round), g: felt by its path | the road file at its place | miss; km/h, height over the road mm')
for r in range(4260,4400,8):
    i=np.argmin(np.abs(row-r)); print(r,'%5.1f %5.1f %5.1f  %4.0f  d %.1f'%(A[i,6]/9.81,A[i,19]/9.81,(A[i,6]-A[i,19])/9.81,A[i,1]*3.6,A[i,17]), 'rows off' if abs(row[i]-r)>8 else '')
N=note('nf'); L=sum(N['load%d'%k] for k in range(4))/850/9.81; rr=N['row']
print('the second fall (every step): weight on the wheels g | road says (its own sum) g | wheels LF RF LR RR kN | km/h')
idx=[i for i in range(len(rr)) if 4180<=rr[i]<=4330]; idx=idx[::max(1,len(idx)//28)]
for i in idx: print('%.0f  %5.1f | %5.1f | %s | %.0f nose %.0f d %.1f high %.2f'%(rr[i],L[i],N['press'][i]/9.81,' '.join('%4.1f'%(N['load%d'%k][i]/1000) for k in range(4)),N['v'][i]*3.6,np.degrees(N['nose'][i]),N['d'][i],N['high'][i]))
