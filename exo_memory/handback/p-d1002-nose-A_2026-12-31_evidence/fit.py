from sim import *
import itertools
TEST=['e_d420_t3grid','e_d420_t3grid2','e_d420_t3grid3','e_d420_p53grid','e_d902_np1','e_d902_np12']
A,B=split(windows(every=8),TEST); print('fit on',len(A),'judge on',len(B)); one=lambda v,w,n:np.full_like(v,.03)
ramp=lambda x,a,b:np.clip((x-a)/(b-a),0,1)
def ex(a,v0,v1,w0,w1,heavy,cap):   # rad/s for a rad of nose, over the lag: extra is a speeding up, so /tau
    return lambda v,w,n,g: a*ramp(v,v0,v1)*(heavy+(1-heavy)*(1-ramp(w,w0,w1)))*np.clip(n,-cap,cap)/.03
def score(W,**k):
    E,i0=err(W,sub=3,**k); q=np.ones(len(W),bool); return sum(np.mean(np.minimum(abs(E[m]),25)) for m in(21,42)),E,i0
res=[]
C=A[X['v'][base[A[:,0]]+A[:,1]]>74]; print('of them over 266 km/h',len(C)); print('as it is',round(score(C,tau=one)[0],3))
for a,v0,(w0,w1),hv,cap in itertools.product((1.,2.,3.),(70,80),((20,60),(40,90)),(0.,.3,.6),(.35,.8)):
    res.append((score(C,tau=one,extra=ex(a,v0,95,w0,w1,hv,cap))[0],(a,v0,95,w0,w1,hv,cap)))
res.sort(); [print('%.3f'%r[0],r[1]) for r in res[:8]]
best=res[0][1]
for tag,k in(('AS IT IS',{}),('BEST',dict(extra=ex(*best))),('AS IT IS neutral .5',dict(neutral=.5)),('BEST neutral .5',dict(extra=ex(*best),neutral=.5))):
    s_,E,i0=score(B,tau=one,**k); print('-- left out:',round(s_,3)); show(tag,B,E,i0)
