# side.py <from: push file> <out name> <ridge> : the push across set right on the measured rows of ../set (a smooth table on top of the file's own), at the friction 0.82, others by the file's own power
import sys,subprocess;from whole import *
import whole
src,out,rg=sys.argv[1],sys.argv[2],float(sys.argv[3]);J=json.load(open('../push/files/%s.json'%src));ca=J['grip']['across'];whole.KER=ker((1.,1.,1.2))
D=drives(sorted(glob.glob(os.environ.get('SIDESET','../set')+'/*.json')));Z=points(D);R=[];his=[]
for d in D:
    r=d['R'];i=np.arange(12,len(r)-12);j=lambda q:r[i+q];ok=np.all([np.isfinite(j(q)[:,1])&(j(q)[:,15]==1) for q in range(-3,8)],0)&(r[i,1]>36)&np.isfinite(r[i,9]);R.append(r[i[ok]]);his+=[d['who']=='player']*ok.sum()
R=np.concatenate(R);his=np.array(his);p=R[:,21]*np.sign(Z['n']);n=abs(Z['n'])/RAD;A=np.array(J['across'],float);assert A.size==4*SZ
q=np.clip(n/5,0,10.9999);i=q.astype(np.int32);q=q-i;I=Z['I'][:,0]+i*(NL*NS);W=Z['W'][:,0];JJ=np.concatenate([I,I+NL*NS]);V=np.concatenate([W*(1-q),W*q]).astype(np.float32);g=Z['mu']**ca;ok=(n>2)&(Z['w'][0]>.5)&((Z['mu']<1.1) if os.environ['MU']=='0.82' else (Z['mu']>1.1))
f=lambda a:(a[JJ]*V).sum(0)*g;base=f(A);sg=np.sign(np.corrcoef(base[ok],p[ok])[0,1]);p=p*sg;t=p-base
w=ok*np.where(n>30,4,np.where(n>20,2,1.))*np.where(n<8,.4,1);w=w/w.sum()
sm1=lambda x,b:smooth(np.stack([x.reshape(4,SZ)]*1).repeat(4,0).reshape(4,4,SZ) if False else np.broadcast_to(x.reshape(4,SZ),(4,4,SZ)),b)[0].ravel()
fw=lambda x:f(sm1(x,False));bk=lambda r:sm1(np.bincount(JJ.ravel(),(V*(r*g)).ravel(),4*SZ),True);x=np.zeros(4*SZ)
for _ in range(4):
    e=fw(x)-t;wt=w/np.maximum(abs(e),1.);r=-bk(wt*e)-rg*x;d=r.copy();rr=(r*r).sum()
    for _ in range(60): Ad=bk(wt*fw(d))+rg*d;a=rr/(d*Ad).sum();x=x+a*d;r=r-a*Ad;r2=(r*r).sum();d=r+r2/rr*d;rr=r2
e=fw(x)-t
for a,b in((5,15),(15,30),(30,45),(45,80)):
    for nm,h in(('his',his),('ours',~his)): m=ok&h&(n>=a)&(n<b);print('nose %d-%d %-4s n %6d: m/s2 off before %+.2f (miss %.2f) after %+.2f (miss %.2f)'%(a,b,nm,m.sum(),np.median(-t[m]),np.median(abs(t[m])),np.median(e[m]),np.median(abs(e[m]))))
J['across']=[round(float(v),4) for v in A+sm1(x,False)];json.dump(J,open('../push/files/%s_%s.json'%(out,os.environ['MU']),'w'))
