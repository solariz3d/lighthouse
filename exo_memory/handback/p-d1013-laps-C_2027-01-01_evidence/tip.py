import pickle,numpy as np
P=pickle.load(open('p.pkl','rb'))
V=lambda n:float(np.interp(7355,P[n][2][:,P[n][1]['row']],P[n][2][:,P[n][1]['v']])*3.6)
for k,s in(('foot',1),('push_along',1),('v',3.6),('nose',57.3),('yaw',1),('push_side',1),('weight',1),('d',1),('stick',1)):
    print('\n'+k,'by time from the first brake (s)','  '.join('%+.2f'%x for x in np.arange(-.3,.66,.06)))
    for n in sorted(P,key=lambda n:(P[n][0][:4],V(n))):
        w,I,L=P[n];c=lambda q:L[:,I[q]];r=c('row');i=np.where((r>7290)&(c('p_brake')>.05))[0][0];t=c('t')-c('t')[i]
        print('%-8s%4.0f r%.0f '%(n,V(n),r[i]),' '.join('%6.*f'%(0 if k[0]=='p' or k=='weight' else 2 if k!='v' else 0,np.interp(x,t,c(k))*s) for x in np.arange(-.3,.66,.06)),w)
