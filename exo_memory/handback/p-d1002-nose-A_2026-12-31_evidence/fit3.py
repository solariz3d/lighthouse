from sim import *
import itertools,sys
TEST=['e_d420_t3grid','e_d420_t3grid2','e_d420_t3grid3','e_d420_p53grid','e_d902_np1','e_d902_np12']
ramp=lambda x,a,b:np.clip((x-a)/(b-a),0,1)
def model(a,v0,v1,w0,w1,cap,t1,neutral):  # t1: the lateness at v1 and light; .03 below v0
    f=lambda v,w:ramp(v,v0,v1)*(1-ramp(w,w0,w1)); tau=lambda v,w,n:.03+(t1-.03)*f(v,w); return dict(tau=tau,neutral=neutral,extra=lambda v,w,n,g:a*f(v,w)*np.clip(n,-cap,cap)/tau(v,w,n))
A,B=split(windows(every=4),TEST); i0=base[A[:,0]]+A[:,1]; br=X['p_brake'][i0]
C=A[(X['v'][i0]>84)&(br<.3)]
def score(W,k):
    E,i=err(W,sub=2,**k); return np.mean([np.mean(np.minimum(abs(E[m]),25)) for m in(21,42)])
def spin(k):
    o=[]
    for p in('e_d902_np1','e_d902_np12','e_d420_p53grid','e_d420_t3grid','e_d420_t3grid2','e_d420_t3grid3','e_d420_l0grid','e_d420_t3g1'):
        d=[d for d in DS if d['name']==p][0]; a=np.where((d['row']>=3000)&(d['t']>5))[0]; b=np.where((d['row']>=3110)&(d['t']>5))[0]
        if len(a) and len(b): i,e=int(a[0]),int(b[0]); N,_=roll(np.array([[d['k'],i]]),sub=2,steps=e-i,**k); o.append('%s %.0f/%.0f'%(p[-7:],D2(N[-1][0]),D2(d['nose'][e])))
    return ' '.join(o)
if __name__=='__main__':
    print('fast ones to fit on',len(C),'by drive',{DS[k]['name']:int((C[:,0]==k).sum()) for k in set(C[:,0])}); z=dict(tau=lambda v,w,n:np.full_like(v,.03)); print('as it is %.3f left out %.3f'%(score(C,z),score(B,z)))
    r=[]
    for a,(v0,v1),(w0,w1),cap,t1 in itertools.product((1.,2.,3.,4.),((75,95),(80,95),(85,100)),((30,60),(40,90)),(.35,.8),(.03,.07)): r.append((score(C,model(a,v0,v1,w0,w1,cap,t1,1.)),(a,v0,v1,w0,w1,cap,t1)))
    r.sort()
    for q in r[:5]: print('%.3f'%q[0],q[1],'left out %.3f'%score(B,model(*q[1],1.)),spin(model(*q[1],1.)))
    q=r[0][1]; print('neutral .4: %.3f'%score(C,model(*q,.4)),'left out %.3f'%score(B,model(*q,.4)),spin(model(*q,.4)))
    print('as it is:',spin(z))
    for a in(1,2,3,4): b=min(x for x in r if x[1][0]==a); print('best with',a,'%.3f'%b[0],b[1],'left out %.3f'%score(B,model(*b[1],1.)),spin(model(*b[1],1.)))
