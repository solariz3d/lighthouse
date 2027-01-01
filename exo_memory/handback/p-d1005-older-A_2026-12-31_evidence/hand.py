# are his older presses what he presses today at the same moment? Learnt by likeness from today's replay in blocks of 10 s; asked of today's other blocks and of each older Thunderhead drive.
import numpy as np,json,glob
F={o['n']:o for g in glob.glob('facts[01].jsonl') for o in map(json.loads,open(g)) if 'rows' in o and o['rows']>600}
def R(n):
    a=np.fromfile(f'f/{n}.bin','<f4').reshape(-1,18);t=a[:,0];ok=np.zeros(len(a),bool);ok[3:-6]=(t[6+3:]-t[:-9]<.35)[:len(ok[3:-6])]
    nr=np.zeros(len(a));nr[2:-2]=(a[4:,5]-a[:-4,5])/np.maximum(t[4:]-t[:-4],.01);st=np.r_[a[3:,11],[0]*3]   # the stick stands 0.08 s late
    ok&=(a[:,4]>150)&(a[:,8]>5)&(abs(a[:,5])<60)&(abs(nr)<300)
    X=np.c_[a[:,5]/8,nr/40,a[:,6]/15,a[:,8]/20,a[:,4]/80];foot=(a[:,9]-a[:,10]);return X[ok],st[ok]/180,foot[ok],t[ok],a[ok]
X0,s0,f0,t0,_=R(112);B=(t0//10).astype(int)
def ask(Xt,st,ft,X,k=12):
    out=np.empty((len(X),2));d9=np.empty(len(X))
    for i in range(0,len(X),400):
        d=((X[i:i+400,None]-Xt[None])**2).sum(2);j=np.argpartition(d,k,1)[:,:k];out[i:i+400,0]=np.median(st[j],1);out[i:i+400,1]=np.median(ft[j],1);d9[i:i+400]=np.sqrt(np.take_along_axis(d,j,1).mean(1))
    return out,d9
def say(name,rows):
    X,s,f,p,d,z=rows;r=[]
    for l,h in((0,10),(10,20),(20,35),(35,60)):
        k=(z>=l)&(z<h)&(d<.8)
        sg=np.sign(X[k,0]);r.append('%4d  stick off %.2f lean %+.2f  foot off %.2f lean %+.2f'%(k.sum(),np.median(abs(p[k,0]-s[k])),np.median((s[k]-p[k,0])*-sg),np.mean(abs(p[k,1]-f[k])),np.mean(f[k]-p[k,1])) if k.sum()>20 else '   -')
    print(name.ljust(26),' like moments %.2f'%(d<.8).mean(),' | '.join(r),flush=True)
P=np.empty((len(X0),2));D=np.empty(len(X0))
for b in range(3):
    te=B%3==b;tr=~(te|np.isin(B-1,B[te]) & False);p,d=ask(X0[tr],s0[tr],f0[tr],X0[te]);P[te]=p;D[te]=d
print('by nose 0-10 | 10-20 | 20-35 | 35-60');say('TODAY, blocks kept apart',(X0,s0,f0,P,D,abs(X0[:,0]*8)))
for n in sorted(F,key=lambda n:F[n]['day']):
    if n in(112,107) or 'thunderhead' not in F[n]['track']:continue
    X,s,f,t,a=R(n);X,s,f=X[::2],s[::2],f[::2];p,d=ask(X0,s0,f0,X);say('%d %s'%(n,F[n]['day'][:10]),(X,s,f,p,d,abs(X[:,0]*8)))
