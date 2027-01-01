import numpy as np,sys
def load(f,his=False):
    o=[]
    for l in open(f):
        w=l.rstrip('\n').split('\t')
        if his:
            if w[0].startswith('thunder') and w[1].startswith(HIS): o.append([float(w[3]),float(w[4]),float(w[6]),float(w[8]),float(w[7]),float(w[9]),float(w[10]),0,float(w[13])])
        elif w[0]=='TR': o.append([float(v) for v in w[2:]])
    return np.array(o)
import glob
HIS=''; H=load('Z:/consonance/e-d1008/out/his2.tsv',True); sets={'HE':H,**{k:load(f'Z:/consonance/e-d1008/out/tr_{k}.txt') for k in sys.argv[3:]}}
a,b=int(sys.argv[1]),int(sys.argv[2])
print('row | who: d m, km/h, way deg, nose deg, foot, button, need g')
for r in range(a,b,20):
    print(r,' | '.join(f"{k}({((z[:,0]>=r)&(z[:,0]<r+20)).sum()}) "+' '.join(f'{x:6.1f}' for x in (lambda q:(q[1],q[2]*3.6,q[3]*57.3,q[4]*57.3))(np.median(z[(z[:,0]>=r)&(z[:,0]<r+20)],0)))+' ft %.2f btn %.2f nd %.0f'%tuple(np.nanmean(z[(z[:,0]>=r)&(z[:,0]<r+20)],0)[[5,6,8]]) for k,z in sets.items() if ((z[:,0]>=r)&(z[:,0]<r+20)).any()))
