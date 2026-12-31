from force import *
import warnings;warnings.filterwarnings('ignore')
D=[rd(p) for p in N.OLD];z=np.nan_to_num;TT=[rd(E+'e_d902_%s.tsv'%n) for n in('np1','wild','np1sakura','np1centri')];sm1=lambda x,k=5:np.convolve(z(x),np.ones(k)/k,'same')
def get(d,nm,dead):
    a,b,la,lb=('slip0','slip1','load0','load1') if nm=='f' else('slip2','slip3','load2','load3');y=(z(d[a])*z(d[la])+z(d[b])*z(d[lb]))/(z(d[la])+z(d[lb])+1);q=d['ok']&(d['v']>40)&(abs(d['nose'])<1)&(d['w']>12)&np.isfinite(d['yaw']);q[:30]=False;u=np.interp(d['tt']-dead,d['tt'],z(d['p_stick']))
    return np.c_[d['nose'],u,z(d['yaw'])/np.maximum(d['v'],20),d['nose']**3,sm1(d['r'])][q],y[q]
for dead in(0,.02,.04,.055,.075):
    for nm in('f','r'):
        G=[get(d,nm,dead) for d in D];X=np.concatenate([g[0] for g in G]);Y=np.concatenate([g[1] for g in G]);o=[]
        for c in(4,5):
            w=np.ones(len(Y));A=X[:,:c]
            for _ in range(8): b=np.linalg.lstsq(A*w[:,None]**.5,Y*w**.5,rcond=None)[0];w=1/np.maximum(abs(Y-A@b),.01)
            un=[np.median(abs(g[1]-g[0][:,:c]@b)) for g in(get(d,nm,dead) for d in TT)];o.append('%.4f unseen %s'%(np.median(abs(Y-A@b)),' '.join('%.4f'%x for x in un)))
        print(dead,nm,'without the rate',o[0],'| with it',o[1],'| nose %.3f stick %.3f yaw/v %.3f nose3 %.3f noserate %.4f'%tuple(b))
