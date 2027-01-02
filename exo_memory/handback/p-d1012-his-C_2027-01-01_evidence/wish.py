# wish.py : ours, from the first brake to row 5,580: who let the brake go, the driver (its wish) or the landing part (phase 4)
import pickle,numpy as np
R=[p for p in pickle.load(open('Z:/consonance/c-d1012/his/passes.pkl','rb')) if p['who']=='ours']
R.sort(key=lambda p:(p['row'].max()<6100,p['name']))
print('pass: s from first brake to 5580 | s it wished brake>.5 | pressed >.5 | wished >.3 and not pressed >.15 | wished gas | pressed gas>.05, of that wished brake | phase 4 ends at row | min wheels-off s')
for p in R:
    r,t=p['row'],p['t'];i=np.where((p['p_brake']>.5)&(r>5385))[0][0];m=(np.arange(len(r))>=i)&(r<5580);dt=np.gradient(t)[m];w=p['foot'][m];b=p['p_brake'][m];g=p['p_gas'][m];s=lambda c:float(dt[c].sum())
    ph=p['phase'];e=r[(ph==4)&(r<5700)].max()
    first=np.where((r>5300)&(w.size>0)&(p['foot']<-.3)&(r<5600))[0][0]
    print('%-7s%s'%(p['name'],' ' if r.max()>6100 else 'X'),'%.2f | %.2f | %.2f | %.2f | %.2f | %.2f, %.2f | %.0f | first asks at %.0f'%(dt.sum(),s(w<-.5),s(b>.5),s((w<-.3)&(b<.15)),s(w>0),s(g>.05),s((g>.05)&(w<-.05)),e,r[first]))
