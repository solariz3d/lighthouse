import numpy as np
for n in('pchth','ufar','pchcen','ufarsak'):
    a=np.loadtxt('lean_%s.tsv'%n,skiprows=1);m=len(a)//20*20;ok=(abs(a[:m,3])<20).reshape(-1,20).all(1)&((a[:m:20,0]+.5)>a[19:m:20,0]);b=a[:m].reshape(-1,20,8).mean(1)[ok];out=np.sign(b[:,7])
    print('==',n,'excess of the turning push by yaw, towards the inside:',' '.join('%d..%d %+.2f (%d)'%(lo,hi,np.mean((b[:,3]*out)[(b[:,1]>=lo)&(b[:,1]<hi)]),((b[:,1]>=lo)&(b[:,1]<hi)).sum()) for lo,hi in((20,50),(50,80),(80,110),(110,180)) if ((b[:,1]>=lo)&(b[:,1]<hi)).sum()>5))
    for f0 in(.3,.6,.8):
        q=(b[:,6]>f0)&(b[:,1]>30)&(abs(b[:,4])<.2)
        if q.sum()<25: continue
        x=(b[:,4]*b[:,5])[q];e=b[q,3];k=(x*e).sum()/(x*x).sum();print('   road flatter than %.1f n %d: go together %.2f, excess = %.2f x lean x press; size before %.2f, left over %.2f; lean outward in the middle %+.3f'%(f0,q.sum(),np.corrcoef(x,e)[0,1],k,np.sqrt((e**2).mean()),np.sqrt(((e-k*x)**2).mean()),np.median((b[:,4]*out)[q])))
