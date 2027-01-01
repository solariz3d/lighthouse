# the nose out of pitch, roll and the way, for the recorder's 0.1.0 files: T.y = cos(n) look.y + sin(n) left.y in the car's own plane. Tried against the true nose of the 0.3.0 files.
import numpy as np,glob,sys
H='C:/consonance-scratch/lib-s125/his_1230/'
def load(f):
    S=[];F=[];cS=cF=None
    for l in open(f,errors='replace'):
        q=l.rstrip('\r\n').split('\t')
        if q[0]=='H' and len(q)>2:
            if q[1]=='cols_S':cS=q[2].split(',')
            if q[1]=='cols_F':cF=q[2].split(',')
        elif q[0] in'SF' and len(q)>5:(S if q[0]=='S' else F).append([float(x) if x not in('na','') else np.nan for x in q[1:]])
    n=len(cS);return np.array([r[:n]+[np.nan]*(n-len(r)) for r in S]),cS,np.array([r for r in F if len(r)==len(cF)]),cF
def two(F,c):  # both answers, degrees, + nose left of the way; and how steep the car stands
    g=lambda k:F[:,c.index(k)];p=np.radians(g('pitch'));r=np.radians(g('roll'));v=np.sqrt(g('vx')**2+g('vy')**2+g('vz')**2);Ly=np.sin(p);Ry=np.cos(p)*np.sin(r);T=g('vy')/np.maximum(v,1)
    R=np.hypot(Ly,Ry);ph=np.arctan2(Ry,Ly);a=np.arccos(np.clip(T/np.maximum(R,1e-6),-1,1));w=lambda x:np.degrees((x+np.pi)%(2*np.pi)-np.pi);return w(ph+a),w(ph-a),np.degrees(np.arcsin(np.clip(R,0,1))),v*3.6
if __name__=='__main__':
    E=[]
    for f in sorted(glob.glob(H+'*.tsv')):
        S,cS,F,cF=load(f)
        if len(F)<50:continue
        s=lambda k:S[:,cS.index(k)];t=F[:,0];j=np.searchsorted(s('t'),t).clip(0,len(S)-1);near=abs(s('t')[j]-t)<.02
        look=np.c_[s('lx'),s('ly'),s('lz')][j];V=F[:,[cF.index(k) for k in('vx','vy','vz')]];p=np.radians(F[:,cF.index('pitch')]);r=np.radians(F[:,cF.index('roll')]);uy=np.cos(p)*np.cos(r)
        # true up from look and the two angles: up = uy-part: solve up·look=0, side.y known
        sy=np.cos(p)*np.sin(r);h=np.hypot(look[:,0],look[:,2]);fx,fz=look[:,0]/h,look[:,2]/h;  # side.y = fz'*ux-fx'*uz (times h)
        a=sy/h;b=-uy*look[:,1]/h;ux=fz*a+fx*b;uz=-fx*a+fz*b;U=np.c_[ux,uy,uz];T=V-(V*U).sum(1)[:,None]*U;left=np.cross(U,T)
        true=np.degrees(np.arctan2((look*left).sum(1)/np.linalg.norm(T,axis=1),(look*T).sum(1)/np.linalg.norm(T,axis=1)))
        A,B,st,kmh=two(F,cF);k=near&(F[:,-1]==0)&(kmh>100);E.append(np.c_[true,A,B,st,kmh][k])
    E=np.concatenate(E)
    for sg in(1,-1):
        m=np.minimum(abs(E[:,1]*sg-E[:,0]),abs(E[:,2]*sg-E[:,0]));print('sign',sg,'n',len(E),'better of two, by steepness:',[(l,int(((E[:,3]>=l)&(E[:,3]<h)).sum()),round(float(np.median(m[(E[:,3]>=l)&(E[:,3]<h)])),1),round(float(np.quantile(m[(E[:,3]>=l)&(E[:,3]<h)],.9)),1)) for l,h in((0,5),(5,10),(10,20),(20,30),(30,45),(45,90))])
