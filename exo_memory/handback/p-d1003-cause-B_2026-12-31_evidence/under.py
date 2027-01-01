# under.py : for every drive the road under each of its rows: press, twist, bowl (1/m), the way to the line -> road/<name>.npy
import numpy as np,json,glob,os,sys;sys.path.insert(0,'Z:/consonance/b-d1003');from roadrd import Road
ID=lambda n:'sakura_speedway' if 'sak' in n else 'centrifuge' if 'cen' in n else 'eagleton__eagleton' if 'eag' in n else 'thunderhead_raceway__no_dogbowls'
RD={};os.makedirs('road',exist_ok=True);nine={}
for l in open('Z:/consonance/e-d1002/nine.txt').read().split(): nine['_'.join(os.path.splitext(os.path.basename(l))[0].split('_'))]='C:/consonance-scratch/e-l420-out/'+l
def spots(r,id_):
    P=[]
    for l in open(f'Z:/consonance/a-d1002/ground/road/t180_one_{id_}_road.txt'):
        if l[0].isdigit() or l[0]=='-': P.append([float(x) for x in l.split(',')[:12]])
    return np.array(P)
for f in sorted(set(glob.glob('setA/*.json')+glob.glob('setB/*.json')),key=os.path.basename):
    n=os.path.basename(f)[:-5];id_=ID(n);r=RD.setdefault(id_,Road(id_));J=json.load(open(f));T=np.array([q[0] if q else np.nan for q in J['R']]);v=np.array([q[1] if q else np.nan for q in J['R']])
    if os.path.exists('pos/%s.pos'%n):
        A=np.loadtxt('pos/%s.pos'%n);S_=spots(r,id_);rw=np.full(len(A),np.nan);dd=rw.copy();last=None
        for i in range(len(A)):
            e=((S_[:,:3]-A[i,1:])**2).sum(1)
            k=int(e.argmin());z=A[i,1:]-S_[k,:3]
            if e[k]>900: continue
            rw[i]=k*r.every+z@S_[k,3:6];dd[i]=z@S_[k,9:12]
        t=A[:,0]
    else:
        g=glob.glob('Z:/consonance/*/drives/%s.tsv'%n)+([nine[n]] if n in nine else [])
        if not g: print('no record of',n);continue
        h=open(g[0]).readline().rstrip('\n').split('\t');A=np.genfromtxt(g[0],skip_header=1,delimiter='\t',usecols=[h.index(c) for c in('t','row','d')],invalid_raise=False);t=np.arange(len(A))*.012;rw,dd=A[:,1],A[:,2]
    ok=np.isfinite(rw);t2=t[ok];w=np.unwrap(rw[ok],period=r.n);R_=np.interp(T,t2,w);D_=np.interp(T,t2,dd[ok]);bad=~np.isfinite(T);R_[bad]=0;D_[bad]=0
    a=np.interp(T+.05,t2,dd[ok]);b=np.interp(T-.05,t2,dd[ok]);a2=np.interp(T+.05,t2,w);b2=np.interp(T-.05,t2,w);g=r.at(R_,D_);way=np.arctan2((a-b)*g['wide'],np.maximum((a2-b2)*g['go'],.5));way=np.clip(np.nan_to_num(way),-.6,.6)
    np.save('road/%s.npy'%n,np.c_[g['press'],g['twist'],g['bowl'],way,R_,D_]);
print(len(glob.glob('road/*.npy')),'drives with a road under them')
