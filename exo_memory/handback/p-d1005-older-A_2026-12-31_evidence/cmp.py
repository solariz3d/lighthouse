import numpy as np,glob,os
def rd(f):
    c=None;r=[]
    for l in open(f,errors='replace'):
        q=l.rstrip('\r\n').split('\t')
        if q[:2]==['H','cols_S']:c=q[2].split(',')
        elif q[0]=='S':r.append([float(x) if x!='na' else np.nan for x in q[1:len(c)+1]])
    return np.array(r),c
H='C:/consonance-scratch/lib-s125/his_1230/';A=[];B=[]
for f in glob.glob('tried/*.tsv'):
    a,c=rd(f);b,d=rd(H+os.path.basename(f));j=np.searchsorted(b[:,0],a[:,0]).clip(0,len(b)-1);k=abs(b[j,0]-a[:,0])<.012
    L=lambda m,c:m[:,[c.index(x) for x in('lx','ly','lz')]];w=np.degrees(np.arccos(np.clip((L(a,c)*L(b[j],d)).sum(1),-1,1)));A.append(np.c_[w,a[:,c.index('btn')].astype(int)&32,b[j,d.index('btn')].astype(int)&32,np.hypot(a[:,c.index('x')]-b[j,d.index('x')],a[:,c.index('z')]-b[j,d.index('z')]),abs(a[:,c.index('steer')]-b[j,d.index('steer')])][k])
A=np.concatenate(A);p,q=A[:,1]>0,A[:,2]>0
print('rows beside the true ones',len(A),'look off, middle %.1f, 19 in 20 under %.1f degrees (flights in)'%(np.median(A[:,0]),np.quantile(A[:,0],.95)),'place off %.2f m'%np.median(A[:,3]),'stick off %.1f deg'%np.median(A[:,4]));print('override: true share %.3f, named %.3f, found %.2f, true when named %.2f (these files were learnt from: flattered)'%(q.mean(),p.mean(),(p&q).sum()/q.sum(),(p&q).sum()/p.sum()))
