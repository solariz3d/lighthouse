# does one law, left = (1 - x^2)^p, x = brake as a share of what the tyres hold, stand in what the car files are sure of?
import numpy as np, share as H
import swing as S
g=H.g; m=np.nanmedian
def fit(x,r,w):
    P=np.arange(.2,2.01,.01); e=[np.sum(w*abs((1-np.clip(x,0,.98)**2)**p-r)) for p in P]; return P[int(np.argmin(e))]
def told(nm,x,r,w):
    print('%-34s n%5d p %.2f | '%(nm,len(x),fit(x,r,w))+' | '.join('x%.2f left %.2f n%d'%(m(x[q]),m(r[q]),q.sum()) for a,b in((.1,.3),(.3,.4),(.4,.5),(.5,.6),(.6,.7),(.7,.9)) for q in[(x>=a)&(x<b)] if q.sum()>4))
for nm,A in(('drives: others',H.O),('drives: Echo\'s nine',H.N)):
    n,b,w,ac,of,cap,ok,v,ha,al=A; q=(ok>0)&(b>.8)&(of>8)&(n>8)&np.isfinite(ac); told(nm,(-al/cap)[q],(ac/of)[q],np.ones(q.sum()))
for f,mu in(('Z:/consonance/a-d1002/cars/friction_0.82.txt',.82),('Z:/consonance/a-d1002/cars/friction_1.txt',1.),('Z:/consonance/a-d1002/cars/friction_1_sakura.txt',1.)):
    c=S.car(f); T=c['t']; A=c['ax']; ax=[a+d*np.arange(k) for a,d,k in A]; N,L,V=np.meshgrid(*ax,indexing='ij'); w=L*9.81+c_down(c,V) if False else L*9.81+float(c['down'])*V+float(c['more'])*V*V
    for tell,mm in((mu,'as told'),(1.,'at 1'))[:1 if mu==1 else 2]:
        cap=tell*np.interp(w*850/4,g[:,0],g[:,1])*w; sure=np.minimum(T['sure'][0],T['sure'][1])
        q=(sure>.3)&(T['across'][1]>8)&(N>.1)&(V>=40); told(f.split('/')[-1]+' cells, grip '+mm,(-T['along'][0]/cap)[q],(T['across'][0]/T['across'][1])[q],sure[q])
