# does the override show in the pull? On the 30 December files, where the button is written: foot flat, on the ground. Files kept apart (learnt on the others).
import numpy as np,glob
from nose import load
from back import clean,stretches,nose_of
H='C:/consonance-scratch/lib-s125/his_1230/';HZ=.02;X=[];Y=[];I=[];TT=[]
for fi,f in enumerate(sorted(glob.glob(H+'*.tsv'))):
    S,cS,F,cF=load(f)
    if len(F)<50:continue
    F=clean(F);s=lambda k:S[:,cS.index(k)];g=lambda G,k:G[:,cF.index(k)]
    for q in stretches(F[:,0]):
        t=F[q][:,0];T=np.arange(t[0],t[-1],HZ);G=np.stack([np.interp(T,t,np.nan_to_num(F[q][:,k])) for k in range(F.shape[1])],1);V=np.c_[g(G,'vx'),g(G,'vy'),g(G,'vz')];lk=np.stack([np.interp(T,s('t'),s(k)) for k in('lx','ly','lz')],1)
        n,L,U,W=nose_of(np.arctan2(lk[:,0],lk[:,2]),np.radians(g(G,'pitch')),np.radians(g(G,'roll')),V);a=np.gradient(V,HZ,axis=0);k=np.ones(9)/9;a=np.stack([np.convolve(a[:,i],k,'same') for i in range(3)],1);a[:,1]+=9.81
        al=(a*L).sum(1);sd=abs((a*np.cross(U,L)).sum(1));pr=(a*U).sum(1);v=np.linalg.norm(V,axis=1);ld=sum(g(G,k) for k in('ldFL','ldFR','ldRL','ldRR'));j=np.searchsorted(s('t'),T).clip(0,len(S)-1);gear=s('gear')[j];rpm=s('rpm')[j];btn=(s('btn')[j].astype(int)&32)>0;cl=s('clutch')[j];st=abs(np.r_[g(G,'steer')[4:],[0]*4])/156
        ok=(ld>.3)&(g(G,'gas')>.95)&(g(G,'brake')<.05)&(v>25)&(gear>0);X.append(np.c_[al/3,v/12,abs(np.degrees(n))/8,sd/12,pr/20,rpm/2500,st,gear][ok]);Y.append(btn[ok]);I.append(np.full(ok.sum(),fi));TT.append(T[ok])
X=np.concatenate(X);Y=np.concatenate(Y);I=np.concatenate(I);print('moments',len(Y),'pressed %.2f'%Y.mean())
def knn(use):
    p=np.empty(len(Y))
    for fi in np.unique(I):
        te=np.flatnonzero(I==fi);tr=np.flatnonzero(I!=fi)[::3]
        for b in range(0,len(te),500):
            d=((X[te[b:b+500]][:,None,use]-X[tr][None][:,:,use])**2).sum(2);j=np.argpartition(d,25,1)[:,:25];p[te[b:b+500]]=Y[tr][j].mean(1)
    return p
if __name__!="__main__":
    def knn(u):return None
def say(n,p):
    k=np.ones(15)/15;p=np.convolve(p,k,'same');c=p>.5;print(n,'right %.3f (never: %.3f) found %.2f true %.2f'%((c==Y).mean(),1-Y.mean(),(c&Y).sum()/Y.sum(),(c&Y).sum()/max(1,c.sum())),' where surest half: right %.3f'%((c==Y)[abs(p-.5)>=np.median(abs(p-.5))]).mean())
if __name__=="__main__":
    say("with the pull",knn(list(range(8))));say("without",knn(list(range(1,8))))
for l,h in() if __name__!="__main__" else ((90,200),(200,300),(300,400),(400,520)):
    v=X[:,1]*12*3.6;k=(v>=l)&(v<h)&(X[:,2]*8<8);print(l,h,'pull with the button %.1f, without %.1f'%(np.median(X[k&Y,0])*3,np.median(X[k&~Y,0])*3),(k&Y).sum(),(k&~Y).sum())
