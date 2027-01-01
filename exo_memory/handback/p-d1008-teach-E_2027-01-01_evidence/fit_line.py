import numpy as np, sys
R=[l.rstrip('\n').split('\t') for l in open('out/his.tsv')]
road=np.array([r[0] for r in R]); X=np.array([[float(v) for v in r[2:]] for r in R]); rec=np.array([r[0]+r[1] for r in R])
t,row,d,half,speed,nose,way,foot,over,air,counts,need=X[:,:12].T; N=X[:,12::2]; P=X[:,13::2]
ok=(counts==1)&(half>3)&(speed>30); y=np.clip(d/half,-1,1)
roads=sorted(set(road)); print('rows',ok.sum(),'half m',{r[:8]:round(float(np.median(half[road==r])),1) for r in roads})
w=np.zeros(len(y)); 
for r in roads: m=ok&(road==r); w[m]=1/m.sum()
def ridge(F,m,lam):
    W=w[m][:,None]; A=F[m]; return np.linalg.solve(A.T@(A*W)+lam*np.eye(F.shape[1]),A.T@(y[m]*w[m]))
def feats(s): return np.tanh(N/s)
for s in (0.5,1,2,4,8):
  for lam in (0.01,0.1):
    F=feats(s); out=[]
    for r in roads:
        c=ridge(F,ok&(road!=r),lam); m=ok&(road==r); p=F[m]@c; out.append((np.corrcoef(p,y[m])[0,1], 1-((y[m]-p)**2).sum()/(y[m]**2).sum()))
    print('s',s,'lam',lam,'left-out road: corr',' '.join(f'{r[:6]} {a:.2f}/{b:.2f}' for r,(a,b) in zip(roads,out)),'mean',np.round(np.mean(out,0),2))
F=feats(2); c=ridge(F,ok,0.01); print('coef all s2', np.round(c,2), 'sum',c.sum().round(2))
for r in roads: print(r[:10], np.round(ridge(F,ok&(road==r),0.01),2))
