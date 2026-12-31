from fit3 import *
r=[]
for a,(w0,w1),cap,t1,nt in itertools.product((1.5,2.,2.5,3.),((40,90),(30,60)),(.35,.6),(.03,.05),(0.,.2,.4)): r.append((score(C,model(a,85,100,w0,w1,cap,t1,nt)),(a,85,100,w0,w1,cap,t1,nt)))
r.sort()
for q in r[:6]: print('%.3f'%q[0],q[1],'left out %.3f'%score(B,model(*q[1])),spin(model(*q[1])))
z=lambda nt:dict(tau=lambda v,w,n:np.full_like(v,.03),neutral=nt)
for nt in(1.,.5,0.): print('neutral alone',nt,'fit %.3f left out %.3f'%(score(C,z(nt)),score(B,z(nt))),spin(z(nt)))
b=r[0][1]
for t,k in(('as it is',z(1.)),('best',model(*b))): E,i=err(B,sub=2,**k); show('LEFT OUT '+t,B,E,i)
i=np.unique(base[windows(every=1)[:,0]]+windows(every=1)[:,1]); G=np.gradient(X['v'],.012)
for l,h in((60,80),(80,95),(95,110)):
    f=lambda c:i[(c&(X['burner']>.95)&(X['p_brake']<.02)&(X['v']>l)&(X['v']<h)&(D2(abs(X['nose']))<12))[i]]; p=f(X['gear']==0); q=f(X['gear']>0); print('push on, m/s2, burner on, %d-%d m/s: neutral %.1f (%d) in gear %.1f (%d)'%(l,h,np.median(X['push_along'][p])/(4049/3)*5*9.81,len(p),np.median(X['push_along'][q])/(4049/3)*5*9.81,len(q)))
