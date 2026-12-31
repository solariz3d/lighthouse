from fit3 import *
best=model(2.,85,100,40,90,.35,.03,0.)
n0=D2(abs(X['nose'][i0])); U=A[(n0>14)&(X['v'][i0]>40)]; nb=D2(abs(X['nose'][base[B[:,0]]+B[:,1]])); UB=B[(nb>14)&(X['v'][base[B[:,0]]+B[:,1]]>40)]
print('far out windows, fit',len(U),'left out',len(UB),'| over 24 deg by drive',{DS[k]['name']:int(((A[:,0]==k)&(n0>24)).sum()) for k in set(A[:,0])})
def deep(k,to=3140):
    o=[]
    for p in('e_d902_np1','e_d420_p53grid','e_d420_t3grid','e_d420_l0grid','e_d420_t3g1'):
        d=[d for d in DS if d['name']==p][0]; i=int(np.where((d['row']>=3040)&(d['t']>5))[0][0]); e=int(np.where((d['row']>=to)&(d['t']>5))[0][0]); N,_=roll(np.array([[d['k'],i]]),sub=2,steps=e-i,**k); o.append('%s %.0f/%.0f'%(p[-7:],D2(N[-1][0]),D2(d['nose'][e])))
    return ' '.join(o)
r=[('as built',best)]
for s0,mk,mh in itertools.product((.1,.2,.3),(0.,.5,1.),(0.,.4,.7)): r.append((('unsure',s0,mk,mh),dict(best,unsure=(s0,mk,mh))))
R=[(score(U,k),t,k) for t,k in r]; print('as built: %.3f left out %.3f'%(R[0][0],score(UB,best)),deep(best)); R.sort(key=lambda q:q[0])
for s_,t,k in R[:6]: print('%.3f'%s_,t,'left out %.3f'%score(UB,k),deep(k))
k=R[0][2]
for t,q in(('as built',best),('chosen',k)): E,i=err(B,sub=2,**q); show('LEFT OUT '+t,B,E,i); E,i=err(A,sub=2,**q); show('fit '+t,A,E,i)
