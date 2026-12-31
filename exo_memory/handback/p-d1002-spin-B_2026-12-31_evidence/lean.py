# lean.py <learnt.npz>.. : what the sum pushes beyond the game's own rows, on average, + outward, rad/s2, by foot, nose, load; by whom the rows were driven
import sys;from whole import *
D=drives(sorted(glob.glob(C1+'kept/*.json')));Z=points(D);k=np.concatenate([[i]*len(points([d])['a']) for i,d in enumerate(D)]).astype(int);his=np.array([d['name'].startswith('his') for d in D])[k];n=abs(Z['n'])/RAD;s=np.where(Z['n']<0,-1,1);w=Z['w'][0];b=Z['brake'][0];g=Z['gas'][0];o=Z['over'][0];r=(Z['y']-Z['tu'])*s;v=Z['v'][0]*3.6
E_=[np.clip((press(*(np.load(f)[q] for q in('P','T')),Z,np.arange(len(n)),False)-Z['a'])*s,-15,15) for f in sys.argv[1:]]
print('foot nose load | rows (his), km/h | lean of '+', '.join(sys.argv[1:])+' | while it swings out | while it comes home')
for f,fq in(('brake',b>.5),('off',(b<.2)&(g<.3)&(o<.3)),('gas/over',(b<.2)&((g>.7)|(o>.7)))):
    for a,c in((8,14),(14,20),(20,27),(27,36),(36,60)):
        for l,h in((1,5),(5,9),(9,16)):
            q=fq&(n>=a)&(n<c)&(w>=l)&(w<h)
            if q.sum()<20: continue
            print('%-8s %2d-%2d %2d-%2d g | %5d (%4d) %3.0f | '%(f,a,c,l,h,q.sum(),(q&his).sum(),v[q].mean())+' | '.join(' '.join('%+5.2f'%(e[p].mean() if p.sum()>8 else np.nan) for e in E_) for p in(q,q&(r>.3),q&(r<-.3))))
