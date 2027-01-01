# writes his drives of 25 and 27 December in the recorder's 0.3.0 form: S rows each 0.02 s with the way, the nose given back, and the override read out of the pull. `write.py try` writes the 30 December files the same way from what 0.1.0 would have held, to compare.
import numpy as np,glob,os,sys
from nose import load
from back import clean,stretches,solve,heading,frame,H,HZ
import over   # learns the button from the 30 December files
D='C:/Users/nname/Documents/Assetto Corsa/jump_practice/';SURE=8.   # degrees; on the ground a moment less sure than this is left out
def presses(G,cF,N,L,U,V,S,cS,T):
    g=lambda k:G[:,cF.index(k)];s=lambda k:S[:,cS.index(k)];a=np.gradient(V,HZ,axis=0);k=np.ones(9)/9;a=np.stack([np.convolve(a[:,i],k,'same') for i in range(3)],1);a[:,1]+=9.81
    v=np.linalg.norm(V,axis=1);j=np.searchsorted(s('t'),T).clip(0,len(S)-1);gear=s('gear')[j];rpm=s('rpm')[j];ld=sum(g(k) for k in('ldFL','ldFR','ldRL','ldRR'));st=abs(np.r_[g('steer')[4:],[0]*4])/156
    X=np.c_[(a*L).sum(1)/3,v/12,abs(N)/8,abs((a*np.cross(U,L)).sum(1))/12,(a*U).sum(1)/20,rpm/2500,st,gear];ok=(ld>.3)&(g('gas')>.95)&(g('brake')<.05)&(v>25)&(gear>0);p=np.zeros(len(X));i=np.flatnonzero(ok);tr=slice(None,None,3)
    for b in range(0,len(i),500):d=((X[i[b:b+500]][:,None]-over.X[tr][None])**2).sum(2);q=np.argpartition(d,25,1)[:,:25];p[i[b:b+500]]=over.Y[tr][q].mean(1)
    return np.convolve(p,np.ones(15)/15,'same')>.38
def write(f,out,head):
    S,cS,F,cF=load(f);F=clean(F) if len(F) else F
    if len(F)<50:return 0,0,0
    rows=[];B=[];fr=[];told=0;grd=0;prs=0
    for q in stretches(F[:,0]):
        T,G,N,u,air,p,r,V=solve(F[q],cF);psi=heading(np.radians(N),p,r,V);L,U=frame(psi,p,r);b=presses(G,cF,N,L,U,V,S,cS,T);g=lambda k:G[:,cF.index(k)];keep=(air&(u<60))|(u<SURE);on=False
        j=np.searchsorted(S[:,cS.index('t')],T).clip(0,len(S)-1)
        for i in np.flatnonzero(keep):
            sj=S[j[i]];rows.append('S\t%.3f\t%.1f\t%d\t%.0f\t%.3f\t%.3f\t%.3f\t%.3f\t%d\t%.3f\t%.3f\t%.3f\t%d\tna\t%.3f\t%.3f\t%.3f\t%.4f\t%.4f\t%.4f\tna\tna\tna'%(T[i],g('kmh')[i],sj[cS.index('gear')],sj[cS.index('rpm')],g('gas')[i],g('brake')[i],g('steer')[i],g('clutch')[i],32*b[i]+(int(g('btn')[i])&16),g('x')[i],g('y')[i],g('z')[i],sj[cS.index('wing1')],*V[i],*L[i]))
            if b[i]!=on:on=b[i];B.append('B\t%.3f\tburner\t%s'%(T[i],'down' if on else 'up'))
        if on:B.append('B\t%.3f\tburner\tup'%(T[-1]+.001))
        for i in np.flatnonzero(air&keep):fr.append('F\t'+'\t'.join('0' if c[:2]=='ld' else '%.3f'%G[i,k] for k,c in enumerate(cF)))
        gd=keep&~air&(g('kmh')>20);told+=keep.sum()*HZ;grd+=gd.sum()*HZ;prs+=(b&gd).sum()*HZ
    open(out,'w',newline='\n').write('\n'.join(head+['H\tcols_S\tt,kmh,gear,rpm,gas,brake,steer,clutch,btn,x,y,z,wing1,boost,vx,vy,vz,lx,ly,lz,spline,lap_ms,lap','H\tcols_F\t'+','.join(cF)]+rows+fr+B)+'\n');return told,grd,prs
if __name__=='__main__':
    t='try'==(sys.argv+[''])[1];me=int(sys.argv[2]) if t else int(sys.argv[1]);O='tried/' if t else 'drives/';os.makedirs(O,exist_ok=True)
    fs=sorted(glob.glob(H+'*.tsv')) if t else sorted(glob.glob(D+'2026-12-25*TRACK_G*.tsv')+glob.glob(D+'2026-12-27_041857*.tsv'))
    for f in fs[me::2]:
        h=[l.rstrip('\r\n') for l in open(f,errors='replace') if l[:2]=='H\t'];h=[l for l in h if l.split('\t')[1] in('car','track','began','csp')]
        r=write(f,O+os.path.basename(f),['H\tapp\tjump_practice 0.1.0, written again in the form of 0.3.0: nose from pitch, roll and the way; override from the pull']+h)
        if r[0]:print(os.path.basename(f)[:-4],'told %.1f s, on the ground %.1f, override %.1f'%r,flush=True)
        else:print(os.path.basename(f)[:-4],'nothing')
