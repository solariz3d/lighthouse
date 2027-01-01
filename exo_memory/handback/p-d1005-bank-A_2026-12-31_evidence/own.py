# own.py : held to the game's path, what the practice car's own weight (one spring / body on wheels) does, against the game's load, by the road's press
import numpy as np
from miss import D,sm
W=[];
for n,t in D:
    f='weights/%s.tsv'%n;h=open(f).readline().strip().split('\t');a=np.loadtxt(f,skiprows=1,delimiter='\t');d={k:a[:,i] for i,k in enumerate(h)};s=np.sign(d['nose']);brk=np.where(abs(np.diff(d['t']))>.03)[0];ok=np.ones(len(s),bool)
    for b in brk: ok[max(0,b-9):b+10]=False
    for k in('push_game','push_spring','push_body'): d[k]=sm(d[k])
    ok&=(abs(d['nose'])>.14)&(d['v']>40)&(abs((d['across']-d['push_game']))<25);W.append({**{k:v[ok] for k,v in d.items()},'T':np.array([t[:5]]*ok.sum()),'s':s[ok]})
R={k:np.concatenate([w[k] for w in W]) for k in W[0]};s=R['s']
print('by the road\'s press: n | load game spring body (mean) | swing of it, size about the road: game spring body | wheels light (<15): game spring body % | push more than the game had, mean: at the game\'s load, spring, body')
for t in(None,'thund','sakur','eagle','centr'):
    print('==',t or 'all')
    for a,b in((0,30),(30,50),(50,80),(80,110),(110,140),(140,200)):
        q=(R['road']>=a)&(R['road']<b)&((R['T']==t) if t else True)
        if q.sum()<300: continue
        m=lambda k:R[k][q].mean();z=lambda k:np.sqrt(np.mean((R[k]-R['road'])[q]**2));l=lambda k:100*np.mean(R[k][q]<15);e=lambda k:np.mean(((R[k]-R['across'])*s)[q]);r=lambda k:np.sqrt(np.mean((R[k]-R['across'])[q]**2))
        print('%3d..%3d %6d | %.0f %.0f %.0f | %.0f %.0f %.0f | %.1f %.1f %.1f | %+.1f %+.1f %+.1f (size %.1f %.1f %.1f)'%(a,b,q.sum(),m('load'),m('spring'),m('body'),z('load'),z('spring'),z('body'),l('load'),l('spring'),l('body'),e('push_game'),e('push_spring'),e('push_body'),r('push_game'),r('push_spring'),r('push_body')))
    q=(R['road']>20)&((R['T']==t) if t else True);c=lambda k:np.corrcoef((R['load']-R['road'])[q],(R[k]-R['road'])[q])[0,1];print('   swing of the load goes together with the game\'s: spring %.2f body %.2f'%(c('spring'),c('body')))
