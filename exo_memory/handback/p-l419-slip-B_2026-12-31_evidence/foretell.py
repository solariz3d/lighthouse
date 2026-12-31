# foretell.py <folder of export.js's files>: does a feeling tell of the nose before the nose does?
# 1. how well the nose's turning over the next h seconds is foretold from what today's drivers feel, and with more feelings added; fitted on two tracks, tried on the third
# 2. unsent swings: the nose ends 5 degrees or more from where the stick sent it within 0.25 s; which alarm rings first, each set to cry wolf equally often
import numpy as np, json, sys, os
DEG=float(os.environ.get('DEG',5)); PLAIN=os.environ.get('PLAIN')   # the size of a swing; PLAIN: straight-line fits, no products
D=sys.argv[1]; NAMES=json.load(open(D+'/drive2.bin.json')); TR={'drive0':'th','drive1':'th','drive2':'th','drive5':'th','drive3':'sa','drive4':'ce'}; HZ=100
ANS=np.array([[23.5,4.4,0],[30,3.6,-1.7],[50,3.2,-.6],[70,3.4,.6],[90,4.6,2.5],[110,4.9,2.5],[135,4.7,2.5]])
def load(d):
    a=np.fromfile(f'{D}/{d}.bin').reshape(-1,len(NAMES)); t=a[:,0]; g=np.arange(t[0],t[-1],1/HZ); c={n:np.interp(g,t,a[:,i]) for i,n in enumerate(NAMES)}
    c['t']=g; j=np.searchsorted(t,g).clip(0,len(t)-1); c['row']=a[j,1]; c['gear']=a[j,NAMES.index('gear')]; c['air']=np.zeros(len(g),bool)
    up=c['height']>0.35; up|=np.gradient(g)*0>1; k=np.where(up)[0]
    for i in k: c['air'][max(0,i-30):i+60]=True                                   # flights and their landings are left out
    v=c['v']; keen=np.interp(v,ANS[:,0],ANS[:,1]); home=np.interp(v,ANS[:,0],ANS[:,2]); told=np.zeros(len(g)); n=25; e=np.zeros(len(g))
    # sent: from the true turning 0.25 s ago, run on with the stick and the slide as they stood
    for i in range(n,len(g)):
        y=c['yaw'][i-n]; s=0.
        for q in range(i-n,i): y+=(-keen[q]*c['steer'][q]-home[q]*c['slide'][q]-y)*(1/HZ)/.1; s+=(c['yaw'][q]-y)/HZ
        e[i]=s*57.3
    c['unsent']=e; c['told0']=-keen*c['steer']-home*c['slide']
    # slip across, degrees, at each wheel: the way its patch goes against the way it points; along: slipRatio
    for i,(x,z) in enumerate([(1.7,.9),(1.7,-.9),(-1.7,.9),(-1.7,-.9)]): c[f'sa{i}']=(SGN*c[f'wa{i}'])+57.3*(c['slide']+0*z) - 57.3*x*c['yaw']/v
    return c

SGN=1   # looked at: with this sign the slip across is 0.4 degrees in still driving, with the other 1.8
HOLD=sys.argv[2]; C={d:load(d) for d in TR}; N=lambda c,k: np.roll(c,k)
def feats(c):
    v=c['v']; L=lambda n,s: N(c[n],int(round(s*HZ))); f={}
    f['today']=[v/100,c['slide']*3,c['yaw'],c['told0']/3,*[L('steer',s)*2 for s in (0,.04,.08,.12)],c['gas'],c['brake'],*[c[f'need{i}']/v for i in range(4)],*[c[f'wt{i}']/60 for i in range(3)],c['off']/3,c['head']*5,*[c[f'st{i}']*10 for i in range(4)]]
    f['its own last turning']=[L('yaw',.04),L('yaw',.08),L('slide',.04)*3]
    f['slip along']=[np.clip(c[f'sr{i}'],-.3,.3)*10 for i in range(4)]+[np.clip(L(f'sr{i}',.04),-.3,.3)*10 for i in range(4)]
    f['true wheel angles']=[c[f'wa{i}']/10 for i in range(4)]
    f['slip across']=[c[f'sa{i}']/5 for i in range(4)]
    f['springs, how fast']=[(c[f'st{i}']-L(f'st{i}',.03))*30 for i in range(4)]
    f['jet and heat']=[c['jet'],c['push']*2,c['over']]
    return {k:np.array(x).T for k,x in f.items()}
F={d:feats(C[d]) for d in TR}
SETS={'today':['today'],'+ own last turning':['today','its own last turning'],'+ slip along':['today','its own last turning','slip along'],'+ true wheel angles':['today','its own last turning','true wheel angles'],'+ slip across':['today','its own last turning','slip across'],'+ springs, how fast':['today','its own last turning','springs, how fast'],'+ all of it':['today','its own last turning','slip along','true wheel angles','springs, how fast','jet and heat'],'slip alone':['slip along','slip across']}
def X(d,S,extra=None):
    x=np.hstack([F[d][k] for k in S]+([extra] if extra is not None else [])); return x
def quad(x):
    if PLAIN: return np.hstack([np.ones((len(x),1)),x])
    n=x.shape[1]; i,j=np.triu_indices(n); return np.hstack([np.ones((len(x),1)),x,x[:,i]*x[:,j]])
def fit(x,y,l=30.):
    m,s=x.mean(0),x.std(0)+1e-6; q=quad(np.clip((x-m)/s,-4,4)); A=q.T@q; A[np.diag_indices_from(A)]+=l; w=np.linalg.solve(A,q.T@y); return lambda z: quad(np.clip((z-m)/s,-4,4))@w
fitD=[d for d in TR if TR[d]!=HOLD]; tryD=[d for d in TR if TR[d]==HOLD]; out={'hold':HOLD,'foretell':{},'alarm':{}}
ok={d:(~C[d]['air'])&(np.arange(len(C[d]['t']))>40)&(np.arange(len(C[d]['t']))<len(C[d]['t'])-45)&(C[d]['v']>35) for d in TR}
for h in (.05,.1,.2,.3):
    n=int(round(h*HZ))
    def ext(d): c=C[d]; return np.array([N(c['steer'],-int(n*q))*2 for q in (.34,.67,1)]+[N(c['gas'],-n),N(c['brake'],-n)]).T
    y={d:(N(C[d]['slide'],-n)-C[d]['slide'])*57.3 for d in TR}
    for k,S in SETS.items():
        m=fit(np.vstack([X(d,S,ext(d))[ok[d]] for d in fitD]),np.concatenate([y[d][ok[d]] for d in fitD])); r=[];b=[]
        for d in tryD: p=m(X(d,S,ext(d))[ok[d]]); e=p-y[d][ok[d]]; r.append(e); b.append(np.abs(C[d]['slide'][ok[d]])>.2)
        r=np.concatenate(r); b=np.concatenate(b); out['foretell'][f'{k}|{h}']=[float(np.sqrt((r**2).mean())),float(np.sqrt((r[b]**2).mean())),float(np.percentile(np.abs(r),99))]
# the alarms. an unsent swing: 5 degrees or more off where the stick sent it, the first moment of it, not within 0.5 s of the last
def onsets(d):
    c=C[d]; a=np.abs(c['unsent'])>=DEG; a&=ok[d]; k=[]; last=-999
    for i in np.where(a)[0]:
        if i-last>50: k.append(i)
        last=i
    return k,a
ON={d:onsets(d) for d in TR}; W=int(.4*HZ)
def lab(d): y=np.zeros(len(C[d]['t'])); [y.__setitem__(slice(max(0,i-20),i),1) for i in ON[d][0]]; return y
def quiet(d): q=ok[d]&~ON[d][1]; return q
def judge(sc):   # sc: {drive: score}; the bar at which it cries wolf 6 times a minute; the hits, and how long before the swing it rang
    al=np.concatenate([sc[d][quiet(d)] for d in tryD]); mins=sum(ok[d].sum() for d in tryD)/HZ/60; res={}
    for rate in (6,20):
        lo,hi=np.percentile(al,50),al.max()+1e-9
        for _ in range(30):
            th=(lo+hi)/2; wolf=0
            for d in tryD:
                near=np.zeros(len(C[d]['t']),bool); [near.__setitem__(slice(max(0,i-W),i+50),True) for i in ON[d][0]]; a=(sc[d]>th)&quiet(d)&~near; k=np.where(a)[0]; wolf+=0 if len(k)==0 else 1+int((np.diff(k)>30).sum())
            if wolf/mins>rate: lo=th
            else: hi=th
        lead=[];n=0
        for d in tryD:
            for i in ON[d][0]:
                n+=1; k=np.where(sc[d][max(0,i-W):i]>hi)[0]
                # unbroken up to the swing or not, the first ring of the last 0.4 s counts
                if len(k): lead.append((min(i,W)-k[0])/HZ)
        res[rate]=[len(lead),n,float(np.median(lead)) if lead else None,float(np.mean([x>=.1 for x in lead])*len(lead)/max(1,n)) if lead else 0.]
    return res
for k,S in SETS.items():
    m=fit(np.vstack([X(d,S)[quiet(d)] for d in fitD]),np.concatenate([lab(d)[quiet(d)] for d in fitD]),100.); out['alarm'][k]=judge({d:m(X(d,S)) for d in tryD})
raw={'the nose itself: off by so much already':lambda c:np.abs(c['unsent']),'the turning against the stick':lambda c:np.abs(c['yaw']-c['told0']),'slip along, the most of the four':lambda c:np.max([np.abs(c[f'sr{i}']) for i in range(4)],0),'slip along, left against right':lambda c:np.abs(c['sr0']+c['sr2']-c['sr1']-c['sr3']),'slip across, the most of the four':lambda c:np.max([np.abs(c[f'sa{i}']) for i in range(4)],0),'slip across, front against rear':lambda c:np.abs(c['sa0']+c['sa1']-c['sa2']-c['sa3']),'weight, the least wheel':lambda c:-np.min([c[f'st{i}'] for i in range(4)],0),'how far the nose is out':lambda c:np.abs(c['slide'])}
for k,g in raw.items(): out['alarm']['raw: '+k]=judge({d:g(C[d]) for d in tryD})
out['events']={d:len(ON[d][0]) for d in TR}; out['minutes']={d:round(float(ok[d].sum())/HZ/60,2) for d in TR}
json.dump(out,open(f"{D}/{os.environ.get('OUT','out')}_{HOLD}.json",'w'))
