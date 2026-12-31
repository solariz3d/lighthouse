# part.py : the newest drive's spin, row by row: what the yaw does in the game beside t_9 and q_4, at the game's own state
from whole import *
import axles;NR=9393
d=drives(['../late/e_d903_tspin.json'])[0];R=d['R'];rw=np.load('../learn/road/e_d903_tspin.npy')[:,4];Z=points([d]);al=np.arange(12,len(R)-12);j=lambda q:R[al+q];ok=np.all([np.isfinite(j(q)[:,1])&(j(q)[:,15]==1) for q in range(-3,8)],0)&(R[al,1]>36)&np.isfinite(R[al,9]);al=al[ok];m=np.where((np.mod(rw[al],NR)>=3040)&(np.mod(rw[al],NR)<=3200)&(R[al,0]>20))[0];o=[]
for K,c in((8,'x8'),(0,'../../b-d1002/spin/q_4')):
    axles.KT=K;z=np.load(c+'.npz');e=press(z['P'],z['T'],Z,m,False);o.append(np.convolve(e,np.ones(5)/5,'same'))
axles.KT=8;tw=axles.twist(Z['n'],Z['w'][0],Z['mu'],Z['rr']);g=np.convolve(Z['a'][m],np.ones(5)/5,'same')
print('row nose kmh press g stick brake over | yaw rad/s2, evened: game, t_9 (of it the twist), q_4')
for i in range(0,len(m),4): q=al[m[i]];print('%5.0f %+4.0f %4.0f %5.1f %+.2f %.1f %.0f | %+5.1f %+5.1f (%+.1f) %+5.1f'%(rw[q]%NR,R[q,2]/RAD,R[q,1]*3.6,Z['w'][0][m[i]],R[q,9],R[q,11],R[q,12],g[i],o[0][i],tw[m[i]],o[1][i]))
