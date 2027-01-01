# his.py : the push across in his drives and ours by one method (the motion alone), against k_1's and b30's table, by press and nose
import sys,os,glob,json,numpy as np
sys.dont_write_bytecode=True;os.environ.update(KEPT='../set',LEAD='0',WIDE='4',NOFEED='',RARE='1',WHO='all',ROW='4',TELL='0',TWIST='8');os.chdir('Z:/consonance/b-d1004/py');sys.path.insert(0,'.')
from axles import drives
def car(f):
    o={};T=None
    for l in open(f):
        l=l.strip()
        if '=' in l and l[0].isalpha(): k,v=l.split('=',1);o[k]=v
        elif l.startswith('across,'): T=np.array(l.split(',')[1:],float)
    ax=[(float(o[k+'0']),float(o[k+'D']),int(o[k+'N'])) for k in('nose','load','speed')];T=T.reshape(4,*[a[2] for a in ax])
    def f(nose,press,v,ft):
        r=0;I=[]
        for x,(a,d,n) in zip((abs(nose),press/9.81,v),ax): q=np.clip((x-a)/d,0,n-1.0001);i=q.astype(int);I.append((i,q-i))
        for c in range(8):
            w=1;ii=[]
            for b in range(3): i,z=I[b];h=c>>b&1;w=w*(z if h else 1-z);ii.append(i+h)
            for k in range(4): r=r+w*ft[k]*T[k][ii[0],ii[1],ii[2]]
        return r
    return f,ax
def rows(fs):
    O=[]
    for d in drives(fs):
        R=d['R'];n=len(R);i=np.arange(6,n-6);ok=np.all([np.isfinite(R[i+k,1])&(R[i+k,15]==1)&(R[i+k,14]<.45) for k in range(-4,5)],0);R=R[i[ok]];O.append(np.c_[R,np.full(len(R),d['grip'])])
    return np.concatenate(O)
if __name__=='__main__':
    K,ax=car('../car/k_1_0.82.txt');B,_=car('Z:/consonance/b-d1002/carfile/files/b30_0.82.txt');print('axes nose, load (g), speed: from, step, n',ax)
    ours=[f for f in sorted(glob.glob('../set/*.json'))+sorted(glob.glob('../ours/*.json')) if json.load(open(f))['track'].startswith('thund') and 'his' not in f]
    for nm,fs in(('his 24 drives',sorted(glob.glob('../set/his*'))),('his kept lap',['../test/his_lap.json']),('ours, older, Thunderhead',ours)):
        R=rows(fs);R=R[(R[:,1]>40)&np.isfinite(R[:,21])&(R[:,-1]<1)];s=np.sign(R[:,2]);g,b,o=R[:,10],R[:,11],R[:,12];ft=[b,(1-b)*(1-o)*(1-g),(1-b)*(1-o)*g,(1-b)*o];p=R[:,21]*s;v=R[:,1];L=R[:,6]+.17*v+.0009*v*v;n=abs(R[:,2])*57.3
        for cn,C in(('k_1',K),('b30',B)):
            f=C(R[:,2],R[:,6],v,ft);f=f*np.sign(np.corrcoef(f,p)[0,1]);e=p-f;q=abs(e)<25;print('==',nm,cn,len(R),'dropped',(~q).sum())
            for a,c in((20,50),(50,80),(80,110),(110,140),(140,180),(180,240)):
                m=q&(L>=a)&(L<c)&(n>8);print('   %d..%d'%(a,c),' | '.join('%+.3f(%d)'%(np.median((e/np.maximum(f,3))[m&(n>=x)&(n<y)]),(m&(n>=x)&(n<y)).sum()) if (m&(n>=x)&(n<y)).sum()>60 else '-' for x,y in((8,15),(15,20),(20,25),(25,35),(35,50),(50,90))))
