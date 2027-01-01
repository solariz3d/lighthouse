import numpy as np
exec(open('tools/fit_line.py').read().split("for s in (0.5")[0])
now=np.abs(N[:,0]); d2=N[:,1:13]
def first(th,upto,frm=1):   # the first look ahead that asks over th g: its side, and 0 where none
    M=np.abs(N[:,frm:upto])>=th; k=M.argmax(1); v=N[np.arange(len(N)),frm+k]; return np.where(M.any(1),np.sign(v)*np.minimum(np.abs(v)/6,1),0)
def rep(nm,F,lam=.01):
    o=[];b=[]
    for r in roads:
        c=ridge(F,ok&(road!=r),lam); m=ok&(road==r); p=F[m]@c; K=N[m][:,3:9]; pk=K[np.arange(len(K)),np.abs(K).argmax(1)]
        bb=(np.abs(N[m][:,0])<2)&(np.abs(pk)>=4); ii=np.abs(N[m][:,0])>=4; H=half[m]
        o.append((np.corrcoef(p,y[m])[0,1],np.abs((y[m]-p)*H).mean())); b.append(((-np.sign(pk)*p*H)[bb].mean(),(-np.sign(pk)*y[m]*H)[bb].mean(),(-np.sign(N[m][:,0])*p*H)[ii].mean(),(-np.sign(N[m][:,0])*y[m]*H)[ii].mean()))
    print(f'{nm:28s} corr {np.mean(o,0)[0]:.3f} miss m {np.mean(o,0)[1]:.2f} | before: says/he '+' '.join(f'{x[0]:.1f}/{x[1]:.1f}' for x in b)+' | in '+' '.join(f'{x[2]:.1f}/{x[3]:.1f}' for x in b))

F=np.c_[np.tanh(N/2),first(2,16)*np.exp(-(now/3)**2)]; c=ridge(F,ok&(road!='sakura_speedway'),.01); p=F@c
open('his_line.txt','w').write('# where the driver of recorded drives likes to be across the road: shares of the half width, + to the left\nbend 2\nlooks '+' '.join(f'{v:.4f}' for v in c[:16])+f'\nnext {c[16]:.4f}\n')
for r in roads: m=ok&(road==r); print(r[:9],'corr',round(np.corrcoef(p[m],y[m])[0,1],2),'miss m',round(float(np.abs((y-p)*half)[m].mean()),2),'the middle',round(float(np.abs(y*half)[m].mean()),2))
