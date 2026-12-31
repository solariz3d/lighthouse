# n.py: every drive's nose beside the car file. rate: deg/s out (+) of its own side; want: the file's, from the stick as pressed `dead` s before
import sys,os,numpy as np
sys.path.insert(0,'C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-l420-wheels-A_evidence')
import swing as S
T=S.car('C:/consonance-scratch/lib-swarm3-1231/9/rot/2.txt'); DEAD=.075
KEEP=['t','row','v','nose','yaw','load0','load1','load2','load3','spring0','spring1','spring2','spring3','slip0','slip1','slip2','slip3','gear','rpm','turbine','burner','stick','p_stick','p_gas','p_brake','p_burner','p_gear','phase','need_here','rod_front','rod_rear','push_side','push_along']
def rd(p):
    h=open(p).readline().rstrip('\n').split('\t'); A=np.genfromtxt(p,skip_header=1,delimiter='\t',usecols=[h.index(k) for k in KEEP],invalid_raise=False); d=dict(zip(KEEP,A.T)); n=len(A)
    t=np.arange(n)*.012; d['tt']=t; nose=np.unwrap(np.nan_to_num(d['nose'])); d['nose']=nose; d['r']=np.gradient(nose,.012); d['w']=sum(d['load%d'%k] for k in range(4))/850
    x=np.nan_to_num(d['w']-(.17*d['v']+.0009*d['v']**2)); br=d['p_brake']; ov=d['burner']; g=d['p_gas']*(d['gear']>0)
    foot=np.nan_to_num(np.array([br,(1-br)*(1-ov)*(1-g),(1-br)*(1-ov)*g,(1-br)*ov])); v=np.nan_to_num(d['v'])
    for k in('across','out','home','keep','sure'): d['h_'+k]=S.hold(T,k,nose,np.maximum(x,0),v,foot)
    sg=np.where(nose<0,-1,1); u=np.interp(t-DEAD,t,np.nan_to_num(d['p_stick'])); d['u']=u; o=u*sg; k=d['h_keep']
    want=np.where(o>=k,d['h_out']*(o-k)/np.maximum(1-k,1e-6),d['h_home']*(k-o)/np.maximum(1+k,1e-6)); lo=np.minimum(d['h_home'],d['h_out']); hi=np.maximum(d['h_home'],d['h_out']); d['want']=np.clip(np.clip(want,lo,hi),-1.75,1.75)*sg
    sp=np.max([d['spring%d'%k] for k in range(4)],0); d['ok']=(d['phase']==1)&(d['v']>15)&(d['t']>5)&(sp<.27)&(d['w']>10); d['name']=os.path.basename(p)[:-4]; return d
OLD=['C:/consonance-scratch/e-l420-out/'+f for f in open('Z:/consonance/e-d1002/nine.txt').read().split()]; NEW=['Z:/consonance/e-d1002/drives/e_d902_%s.tsv'%x for x in('np1','np12','flat','plain','dend')]
def all_(): return [rd(p) for p in OLD+NEW]
