# the nose while the box changes: as the override holds it, or as with the foot off; on all moments with a change in the half second after
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): from last import *
for nm,p,car in(('Thunderhead, chosen on',[x for x in N.OLD if any(k in x for k in('l1end','l0end','t3g1','l0grid'))],'2'),('Thunderhead, left out',[x for x in N.OLD if not any(k in x for k in('l1end','l0end','t3g1','l0grid'))]+N.NEW[:2],'2'),('Sakura, unseen',[E+'e_d902_np1sakura.tsv'],'3'),('Centrifuge, unseen',[E+'e_d902_np1centri.tsv'],'4')):
    load(p,car); W=sim.windows(every=2); i0=sim.base[W[:,0]]+W[:,1]; g=sim.X['gear']; b=sim.X['burner']; W=W[[bool(((g[i:i+30]==0)&(b[i:i+30]>.5)).sum()>5) for i in i0]]
    if len(W)<10: print(nm,len(W),'moments'); continue
    o=[]
    for nt in(1.,0.): er,i=sim.err(W,tau=one,neutral=nt,sub=2); o.append('%.2f at 0.25 s, %.2f at 0.5 s'%tuple(np.mean(np.minimum(abs(er[m]),25)) for m in(21,42)))
    print('%-24s %4d moments, mean miss of the nose in degrees: before %s | after %s'%(nm,len(W),*o))
