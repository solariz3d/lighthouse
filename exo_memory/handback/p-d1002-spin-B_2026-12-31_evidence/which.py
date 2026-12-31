# which.py: which measured state goes with the file's miss. miss = turning less wanted, + is further out of its own side; fast (over 85 m/s), nose 5 to 30 out, foot not on the brake.
# rank likeness inside each drive and over all, and the miss by thirds of the state that says most
from yaw import *
sets=(('Thunderhead older',N.OLD,'b30_0.82'),('spins and hfoot',[E+'e_d902_%s.tsv'%x for x in('np1','np12','wild','hfoot')],'b30_0.82'),('Sakura, Centrifuge',[E+'e_d902_%s.tsv'%x for x in('np1sakura','np1centri','wildcentri')],'b30_1'))
def rank(x): return np.argsort(np.argsort(x)).astype(float)
for nm,ps,car in sets:
    load(ps,car);A={};Y=[]
    for d in sim.DS:
        z=np.nan_to_num;w=d['w'];s=np.where(d['nose']<0,-1.,1.);n=abs(d['nose']);sm=lambda x,k=5:np.convolve(z(x),np.ones(k)/k,'same');turn=z(d['yaw']-d['r'])
        q=d['ok']&(d['v']>85)&(n>.087)&(n<.52)&(d['p_brake']<.05)&(w>5);q[:30]=False
        back=lambda x,k:np.r_[np.zeros(k),z(x)[:-k]]
        C={'nose':n,'load':w,'load 0.1 s ago':back(w,8),'load now less 0.1 s ago':w-back(w,8),'front share':(d['load0']+d['load1'])/(w*850+1),'lean to outside':s*(d['load0']+d['load2']-d['load1']-d['load3'])/(w*850+1),'speed':d['v'],'turning of the way, out':s*turn,'way 0.1 s ago less now, out':s*(back(turn,8)-turn),'stick now less 0.075 ago, out':s*(z(d['p_stick'])-d['u']),'stick out':s*d['u'],'stick 0.2 s ago, out':s*back(d['p_stick'],17),'turning 0.1 s ago, out':s*back(sm(d['r']),8),'turning 0.2 s ago, out':s*back(sm(d['r']),17),'front rod, out':-s*d['rod_front'],'rear rod, out':-s*d['rod_rear'],'front slip':s*(d['slip0']+d['slip1'])/2,'rear slip':s*np.where(abs(d['slip2'])>abs(d['slip3']),d['slip2'],d['slip3']),'gear 0':(d['gear']==0)*1.,'burner':d['burner'],'push side':s*z(d['push_side'])}
        for k in C: A.setdefault(k,[]).append(C[k][q][::3])
        Y.append((s*(sm(d['r'])-d['want']))[q][::3])
    y=np.concatenate(Y);print('\n'+nm,len(y),'moments; miss rad/s, middle %.2f, spread %.2f'%(np.median(y),np.std(y)));o=[]
    for k in A:
        x=np.nan_to_num(np.concatenate(A[k]))
        if np.std(x)<1e-9: continue
        c=np.corrcoef(rank(x),rank(y))[0,1];e=np.quantile(x,[.1,.3,.7,.9]);g=np.digitize(x,e);o.append((-abs(c),k,c,' '.join('%+.2f'%y[g==i].mean() if (g==i).any() else '  -  ' for i in range(5))))
    for _,k,c,t in sorted(o)[:12]: print('  %-32s %+.2f | %s'%(k,c,t))
