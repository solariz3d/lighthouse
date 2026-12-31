# load of each wheel (every 3 ms, the driver's note) beside the game's own spring travel (rec, tr0..3): what do springs and dampers do?
import numpy as np, glob, sys
J='C:/consonance-scratch/lib-swarm2-1231/JOIN/'
RUN={'n1':J+'drive1','n4':J+'drive4','n7':J+'drive7','nf':'C:/consonance-scratch/e-l420-out/drivefell'}
W='C:/consonance-scratch/a-l420-out/w/'
def note(n):
    L=open(W+n+'.tsv').read().split('\n'); h=L[0].split('\t'); keep=[i for i,k in enumerate(h) if k not in('state','phase','held')]
    A=[]
    for l in L[1:]:
        p=l.split('\t')
        if len(p)<len(h): continue
        try: A.append([float(p[i]) for i in keep])
        except ValueError: pass
    return {h[i]:np.array([a[j] for a in A]) for j,i in enumerate(keep)}
def rec(n):
    d=glob.glob(RUN[n]+'/runs/*/rec')[0]; c=None; A=[]
    for f in sorted(glob.glob(d+'/*.tsv')):
        for l in open(f,encoding='latin1'):
            p=l.rstrip('\n').split('\t')
            if p[0]=='H' and p[1]=='cols_S': c=p[2].split(',')
            if p[0]!='A' or c is None or p[2]!='1' or len(p)<=len(c): continue
            A.append([float(p[1+c.index(k)]) if p[1+c.index(k)]!='na' else np.nan for k in ('t','x','y','z','st0','st1','st2','st3','pitch','roll','hdg','kmh')])
    return np.array(A)
if __name__=='__main__':
    X=[];Y=[]
    for n in ('n1','n4','n7','nf'):
        N=note(n); R=rec(n); ok=(N['x']!=0)&(N['v']>20)&(N['ground']==4)
        P=np.c_[N['x'],N['y'],N['z']]
        # clock offset by place: nearest note for some rec rows
        off=[]
        for r in R[(R[:,11]>150)][::200]:
            q=np.argmin(((P-r[1:4])**2).sum(1));
            if ((P[q]-r[1:4])**2).sum()<.3: off.append(r[0]-N['t'][q])
        off=np.array(off); print(n,'offset',np.median(off),np.percentile(off,[5,95]),'note dt',np.median(np.diff(N['t'])),'rec dt',np.median(np.diff(R[:,0])))
        o=np.median(off); T=N['t']+o
        for w in range(4):
            tr=np.interp(T,R[:,0],R[:,4+w]); d=np.gradient(tr,T);
            sm=np.convolve(d,np.ones(3)/3,'same')
            X.append(np.c_[tr[ok],sm[ok],np.full(ok.sum(),w),N['v'][ok]]); Y.append(N['load%d'%w][ok])
    X=np.vstack(X);Y=np.concatenate(Y)
    print('n',len(Y),'travel pct',np.percentile(X[:,0],[1,10,50,90,99]))
    q=np.abs(X[:,1])<.05
    for a in np.arange(-.02,.32,.02):
        m=q&(X[:,0]>=a)&(X[:,0]<a+.02)
        if m.sum()>50: print('travel %.2f n %6d load kN 10/50/90 %s'%(a+.01,m.sum(),np.round(np.percentile(Y[m],[10,50,90])/1000,1)), 'v',round(np.median(X[m,3])))
    # residual against rate at given travel
    f=np.interp(X[:,0],np.arange(-.01,.33,.02),[np.median(Y[q&(np.abs(X[:,0]-c)<.01)]) if (q&(np.abs(X[:,0]-c)<.01)).sum()>20 else np.nan for c in np.arange(-.01,.33,.02)])
    e=Y-f
    for a in np.arange(-1.2,1.3,.2):
        m=(np.abs(X[:,1]-a)<.1)&np.isfinite(e)&(Y>0)
        if m.sum()>30: print('rate %.1f n %6d left kN %s'%(a,m.sum(),np.round(np.percentile(e[m],[10,50,90])/1000,2)))
