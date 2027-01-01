import numpy as np
R=[l.rstrip('\n').split('\t') for l in open('out/his.tsv')]
road=np.array([r[0] for r in R]); X=np.array([[float(v) for v in r[2:]] for r in R])
t,row,d,half,speed,nose,way,foot,over,air,counts,need=X[:,:12].T; N=X[:,12::2]; P=X[:,13::2]
ok=(counts==1)&(half>3)&(speed>30)
def F(extra_nose=True):
    c=[np.ones(len(t)),speed/100,(speed/100)**2]+[np.tanh(np.abs(N[:,k])/4) for k in range(16)]+[np.clip(P[:,k]/10,-1,2) for k in range(16)]
    if extra_nose: c+= [np.minimum(np.abs(nose),1),np.minimum(np.abs(nose),1)**2]
    return np.array(c).T
def logit(A,y,w,lam=1e-3,it=30):
    b=np.zeros(A.shape[1]); w=w/w.sum()
    for _ in range(it):
        p=1/(1+np.exp(-np.clip(A@b,-30,30))); g=A.T@(w*(p-y))+lam*b*np.r_[0,np.ones(len(b)-1)]; H=(A*(w*np.maximum(p*(1-p),1e-6))[:,None]).T@A+lam*np.eye(len(b)); b-=np.linalg.solve(H,g)
    return b
def auc(s,y):
    o=np.argsort(s); r=np.empty(len(s)); r[o]=np.arange(len(s)); n1=y.sum(); n0=len(y)-n1
    return (r[y==1].sum()-n1*(n1-1)/2)/max(n1*n0,1)
def show(name,s,y):
    p=s>0; q=s>np.quantile(s,1-y.mean()); print(f'  {name}: auc {auc(s,y):.3f}, he {y.mean():.3f}, says at 0 {p.mean():.3f}, agree when as often: of his {q[y==1].mean():.2f}, of its own {y[q].mean():.2f}')
roads=sorted(set(road)); A=F(); 
# backwards noses: some old recordings have it; look
print('share nose>100deg',{r[:6]:round(float((np.abs(nose[road==r])>1.75).mean()),3) for r in roads})
print('BRAKE (foot<-0.3), road left out')
yb=(foot<-0.3).astype(float)
for r in roads:
    m=ok&(road!=r)&(np.abs(nose)<1.3); w=np.zeros(len(t)); 
    for q in roads:
        k=m&(road==q)
        if k.sum(): w[k]=1/k.sum()
    b=logit(A[m],yb[m],w[m]); k=ok&(road==r)&(np.abs(nose)<1.3); show(r[:10],A[k]@b,yb[k])
print('BUTTON, Thunderhead, a fifth of the road left out at a time')
has=ok&np.isfinite(over)&(np.abs(nose)<1.3); print('moments',has.sum(),'button',over[has].mean().round(3),'foot flat of button',(foot[has&(over>0)]>0.9).mean().round(3), 'button of flat & nose<8', over[has&(foot>.9)&(np.abs(nose)<.14)].mean().round(3))
n=row[has].max()+1; S=np.zeros(len(t))
for noseon in (True,False):
    A=F(noseon)
    for q in range(5):
        te=has&((row//(n/25)).astype(int)%5==q); tr=has&~te; b=logit(A[tr],over[tr],np.ones(tr.sum())); S[te]=A[te]@b
    show('nose '+str(noseon),S[has],over[has]); fl=has&(foot>.9); show(' of flat',S[fl],over[fl])
b=logit(F()[has],over[has],np.ones(has.sum())); print('button coef: 1,v,v2',b[:3].round(1),'need',b[3:19].round(1),'press',b[19:35].round(1),'nose',b[35:].round(1))
