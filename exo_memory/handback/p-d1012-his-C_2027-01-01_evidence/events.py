# events.py : per pass, from the first touch: contact, brake, nose, speed, seconds
import pickle,numpy as np
R=pickle.load(open('Z:/consonance/c-d1012/his/passes.pkl','rb'));out=[]
def con(p):  # time, wheels that carry 0..4, brake, gas at the finest rate there is
    if p['who']=='he':
        F,c=p['F'],p['cF'];return F[:,0],sum((F[:,c.index('ld'+k)]>.5).astype(int) for k in('FL','FR','RL','RR')),F[:,c.index('brake')],F[:,c.index('gas')]
    return p['t'],sum((p['load%d'%k]>0).astype(int) for k in range(4)),p['p_brake'],p['p_gas']
def ev(p):
    row,t,v=p['row'],p['t'],p['kmh'];nose=p['nose'] if p['who']=='he' else np.degrees(p['nose'])
    yr=np.gradient(p['head'],t) if p['who']=='he' else np.degrees(p['yaw'])
    ct,w,br,ga=con(p);crow=np.interp(ct,t,row);at=lambda tt,a:float(np.interp(tt,t,a))
    k=np.where((crow>5300)&(w>0))[0]
    if not len(k) or row.max()<5500:return None
    t0=ct[k[0]];e=dict(who=p['who'],name=p['name'],touch=at(t0,row),v0=at(t0,v),nose0=at(t0,nose),yr0=at(t0-.03,yr),d0=at(t0,p['d']))
    i=np.searchsorted(t,t0);e['down']=-(p['h'][i]-p['h'][max(0,i-8)])/(t[i]-t[max(0,i-8)])
    for a,b in((0,.5),(.5,1),(1,1.5),(1.5,2)):
        m=(ct>=t0+a)&(ct<t0+b);e['c%g'%a]=float((w[m]>=3).mean()) if m.sum()>10 else np.nan;e['g%g'%a]=float(ga[m].mean()) if m.sum()>10 else np.nan;e['b%g'%a]=float(br[m].mean()) if m.sum()>10 else np.nan
    q=np.where((ct>t0)&(br>.5)&(crow<5700))[0]
    if len(q):
        tb=ct[q[0]];e.update(br_row=at(tb,row),br_after=tb-t0,br_v=at(tb,v),br_nose=at(tb,nose))
        m=(ct>=tb)&(crow<5580);e['held']=float((br[m]>.5).mean());e['lets']=int(((br[m][:-1]>.5)&(br[m][1:]<=.5)).sum());e['hang']=float((w[m]<3).mean());e['br_s']=float(np.trapezoid((br[m]>.5).astype(float),ct[m]))
        z=(t>=tb)&(row<5580);e['decel']=(v[z][0]-v[z][-1])/3.6/9.81/(t[z][-1]-t[z][0])
    e['v5440'],e['v5480'],e['v5540'],e['v5580']=[float(np.interp(x,row,v)) if row.max()>x else np.nan for x in(5440,5480,5540,5580)]
    m=(row>5380)&(row<5570);e['nosemax']=float(nose[m][np.abs(nose[m]).argmax()])
    T=lambda a,b:float(np.interp(b,row,t)-np.interp(a,row,t)) if row.max()>=b else np.nan
    e['s1'],e['s2'],e['s3'],e['s4']=T(5200,5380),T(5380,5580),T(5580,5800),T(5800,6080);e['last']=row.max();e['vmin']=float(v[(row>5560)&(row<6080)].min()) if row.max()>5600 else np.nan
    return e
for p in R:
    e=ev(p)
    if e:out.append(e)
if __name__=='__main__':
    out.sort(key=lambda e:(e['who'],e['last']<6100,e['name']))
    f=lambda e,ks:' '.join((('%'+('6.2f' if abs(e.get(k,np.nan))<10 or np.isnan(e.get(k,np.nan)) else '6.0f'))%e.get(k,np.nan)) for k in ks)
    for T,ks in(('touch',['touch','v0','nose0','yr0','d0','down','c0','c0.5','c1','c1.5','g0','g0.5','b0','b0.5','b1','nosemax']),('brake',['br_row','br_after','br_v','br_nose','br_s','held','lets','hang','decel','v5440','v5480','v5540','v5580']),('sec',['s1','s2','s3','s4','vmin','last'])):
        print('%-12s'%T,' '.join('%6s'%k[:6] for k in ks))
        for e in out:print('%-12s'%(e['who'][:2]+' '+e['name']+('' if e['last']>6100 else ' X')),f(e,ks))
