import glob,statistics as S
def rd(p):
    L=open(p).read().split('\n');h=L[0].split('\t');Q=[]
    for l in L[1:]:
        if l:
            x=dict(zip(h,map(float,l.split('\t'))))
            if abs(x['nose0'])>10 and x['press_m']>25 and abs(x['across'])>15 and x['v_m']>40: x['g']=1 if x['nose_m']>=0 else -1;Q.append(x)
    return Q
print('drive: share of side push too much, 0.36 s | as from 0.12 s | by seconds since the start: 0-30 30-60 60-100 100-160 160+ (rolls)')
for p in sorted(glob.glob('cup/g/*_0.36.tsv')):
    Q=rd(p)
    if len(Q)<20: continue
    f=lambda x,s:100*x['g']*(x['d_p']-x['d'])*2/s**2/abs(x['across']);R=rd(p.replace('0.36','0.12'));t0=min(x['t'] for x in Q)
    o=[]
    for a,b in((0,30),(30,60),(60,100),(100,160),(160,999)):
        q=[f(x,.36) for x in Q if a<=x['t']-t0<b];o.append('%+.1f (%d)'%(S.median(q),len(q)) if len(q)>9 else '-')
    print(p.replace('\\','/').split('/')[-1][:-9].ljust(10),'%+.1f%% | %+.1f%% |'%(S.median([f(x,.36) for x in Q]),S.median([f(x,.12) for x in R])),' '.join(o))
