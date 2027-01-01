# do the drives given back behave like today's car? along the way, foot flat and no override named, by nose: beside the 30 December recordings (true nose) and the older replays of Thunderhead
import numpy as np,glob
NB=[0,4,8,12,16,20,25,30,35,45,60]
def rows(fs):
    O=[]
    for f in fs:
        c=None;r=[];air=[]
        for l in open(f,errors='replace'):
            q=l.rstrip('\r\n').split('\t')
            if q[:2]==['H','cols_S']:c=q[2].split(',')
            elif q[0]=='S':r.append([float(x) if x!='na' else 0 for x in q[1:len(c)+1]])
            elif q[0]=='F' and (q[-1]=='1' or q[-9:-5]==['0']*4):air.append(float(q[1]))
        if len(r)<50:continue
        a=np.array(r);g=lambda k:a[:,c.index(k)];t=g('t');V=np.c_[g('vx'),g('vy'),g('vz')];L=np.c_[g('lx'),g('ly'),g('lz')];h=3 if np.median(np.diff(t))<.03 else 2
        i=np.arange(h,len(t)-h);d=t[i+h]-t[i-h];ok=d<.2;i=i[ok];d=d[ok];ac=(V[i+h]-V[i-h])/d[:,None];ac[:,1]+=9.81;v=np.linalg.norm(V[i],axis=1);T=V[i]/np.maximum(v,1)[:,None];al=(ac*T).sum(1);pe=np.linalg.norm(ac-al[:,None]*T,axis=1);n=np.degrees(np.arccos(np.clip((T*L[i]).sum(1),-1,1)))
        air=np.array(sorted(air));j=np.searchsorted(air,t[i]-.06);inair=np.zeros(len(i),bool) if not len(air) else (j<len(air))&(air[np.minimum(j,len(air)-1)]<=t[i]+.06)
        O.append(np.c_[v*3.6,n,al,pe,g('gas')[i],g('brake')[i],g('btn')[i].astype(int)&32,inair])
    return np.concatenate(O)
def say(t,a):
    k=(a[:,0]>200)&(a[:,0]<420)&(a[:,4]>.95)&(a[:,5]<.05)&(a[:,6]==0)&(a[:,7]==0)&(a[:,3]>12);print(t.ljust(28),'along by nose',' '.join('%5.1f'%np.median(a[k&(a[:,1]>=l)&(a[:,1]<h),2]) if (k&(a[:,1]>=l)&(a[:,1]<h)).sum()>25 else '    -' for l,h in zip(NB,NB[1:])),'| s',round(len(a)*.02),'| nose over 20: %.2f'%((a[:,1]>20)&(a[:,0]>108)).sum().__truediv__(max(1,(a[:,0]>108).sum())),'foot flat %.2f'%((a[:,4]>.9)&(a[:,0]>108)).sum().__truediv__((a[:,0]>108).sum()),'top %.0f'%np.quantile(a[:,0],.999))
print('nose bins',NB);say('30 Dec, true nose',rows(glob.glob('C:/consonance-scratch/lib-s125/his_1230/*.tsv')));say('30 Dec, nose given back',rows(glob.glob('tried/*.tsv')));say('25 Dec grid',rows(glob.glob('for_bravo/grid/*.tsv')));say('27 Dec Thunderhead',rows(glob.glob('for_bravo/thunderhead/*.tsv')))
print('older Thunderhead, by same.py:  22    20.5  21    19    17    14.5   8     8     7     3')
