# fall.py <twist:car> .. : the yaw's push at the falls, row by row at the game's own state: the game beside each car. + is further out
import sys;from whole import *
import axles
for n,a,b in(('e_d903_tspin',3085,3175),('e_d903_pchth',4690,4800),('e_d903_ufar',4690,4800),('e_d903_ufar',3085,3175)):
    d=drives(['../test/%s.json'%n])[0];R=d['R'];rw=np.load('../road/%s.npy'%n)[:,4]%9393;Z=points([d]);al=np.arange(12,len(R)-12);j=lambda q:R[al+q];ok=np.all([np.isfinite(j(q)[:,1])&(j(q)[:,15]==1) for q in range(-3,8)],0)&(R[al,1]>36)&np.isfinite(R[al,9]);al=al[ok];m=np.where((rw[al]>=a)&(rw[al]<=b)&(R[al,0]>20)&(R[al,0]<115))[0]
    s=np.sign(np.nanmean(R[al[m],2]));sm=lambda x:np.convolve(x,np.ones(5)/5,'same');P=[]
    for c in sys.argv[1:]:
        k,f=c.split(':',1);axles.KT=float(k);z=np.load(f+'.npz');P.append(sm(press(z['P'],z['T'],Z,m,False))*s)
    g=sm(Z['a'][m])*s;print('==',n,'row nose km/h g stick brake gas over | game |',' '.join(c.split('/')[-1] for c in sys.argv[1:]))
    for i in range(0,len(m),3): q=al[m[i]];print('%5.0f %3.0f %4.0f %5.1f %+.2f %.1f %.1f %.0f | %+5.1f |'%(rw[q],s*R[q,2]/RAD,R[q,1]*3.6,Z['w'][0][m[i]],s*R[q,9],R[q,11],R[q,10],R[q,12],g[i]),' '.join('%+5.1f'%p[i] for p in P))
