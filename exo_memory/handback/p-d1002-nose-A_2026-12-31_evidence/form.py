# which form: rate - want = a x nose + T x (how fast the path's own turning falls away) + c x the path's turning, on light and on heavier wheels, fast; by drive
from sim import *
import json
def rob(G,y):
    e=np.ones(len(y))
    for _ in range(15): m=np.linalg.lstsq(G*e[:,None],y*e,rcond=None)[0]; e=1/np.sqrt(np.maximum(abs(y-G@m),.05))
    return m,np.mean(np.minimum(abs(y-G@m),1)),np.mean(np.minimum(abs(y),1))
def tell(tag,nose,y,turn,dt,q):
    s=np.where(nose<0,-1,1); d=np.gradient(np.convolve(turn,np.ones(5)/5,'same'),dt); q=q&np.isfinite(y)&np.isfinite(d)&(abs(d)<8)
    if q.sum()<60: return
    Y=y[q]; n=nose[q]; tt=turn[q]; dd=-d[q]; o=[]
    for nm,G in(('nose',np.c_[n]),('path falls',np.c_[dd]),('path',np.c_[tt]),('all',np.c_[n,dd,tt])): m,a,b=rob(G,Y); o.append('%s %s left %.3f'%(nm,' '.join('%+.2f'%x for x in m),a))
    print('%-22s n%5d of %.3f | '%(tag,q.sum(),b)+' | '.join(o))
want=np.concatenate([d['want'] for d in DS]); ok=np.concatenate([d['ok'] for d in DS]); k=np.concatenate([np.full(len(d['t']),d['k']) for d in DS])
for nm,(a,b) in {'light':(10,50),'heavier':(50,120)}.items():
    q=ok&(X['v']>90)&(X['w']>a)&(X['w']<b)&(X['p_brake']<.05)&(X['gear']>0)&(abs(X['nose'])<.35)
    fit=np.isin(k,[d['k'] for d in DS if d['name'] in('b_d420_l1end','b_d420_l0end','e_d420_t3g1','e_d420_l0grid','e_d420_l0grid2')])
    tell(nm+' fitting drives',X['nose'],X['r']-want,X['turn'],.012,q&fit); tell(nm+' left out',X['nose'],X['r']-want,X['turn'],.012,q&~fit)
K={'Sakura':('kept/e-l418-out_drive3.json','3'),'Centrifuge':('kept/e-l418-out_drive4.json','4')}
for n,(p,r) in K.items():
    J=json.load(open(p)); c=S.car('C:/consonance-scratch/lib-swarm3-1231/9/rot/'+r+'.txt'); A=np.array([x if x else [np.nan]*16 for x in J['R']],float); t,v,nose,rate,turn,along,press,side,slope,stick,gas,brake,over,gear,h,o=A.T; z=np.nan_to_num
    s=np.where(nose<0,-1.,1.); w=z(press)+.17*z(v)+.0009*z(v)**2; f=z(np.array([brake,(1-brake)*(1-over)*(1-gas),(1-brake)*(1-over)*gas,(1-brake)*over])); O,H,k0=(S.hold(c,x,z(nose),np.maximum(z(press),0),z(v),f) for x in('out','home','keep')); u=stick*s
    wa=np.where(u>=k0,O*(u-k0)/np.maximum(1-k0,1e-6),H*(k0-u)/np.maximum(1+k0,1e-6))*s
    for nm,(a,b) in {'light':(10,50),'heavier':(50,120)}.items(): tell(n+' '+nm,z(nose),rate-wa,z(turn),.02,(o==1)&(z(v)>90)&(w>a)&(w<b)&(brake<.05)&(gear>0)&(abs(z(nose))<.35))
