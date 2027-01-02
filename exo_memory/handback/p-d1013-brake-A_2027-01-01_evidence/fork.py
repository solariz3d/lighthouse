# fork.py <dir>: per lay row: how many of 20 brake by 7,370; state at 7,300 practice less game (out +): of those that brake | those that never do
import glob,statistics as S,sys
Z={}
for p in glob.glob(f'cup/{sys.argv[1]}/*.txt'):
    L=[l.split('\t') for l in open(p).read().split('\n')];G={w[2]:list(map(float,w[4:])) for w in L if w[0]=='GAME'}
    br={w[1]:float(w[3]) for w in L if w[0]=='BR'}
    for w in L:
        if w[0]=='AT' and w[2]=='7300':
            a=list(map(float,w[4:]));g=G['7300'];Z.setdefault(w[1],[]).append((br[w[1]]<7370,[a[0]-g[0],-(a[1]-g[1]),a[2]-g[2],a[3]-g[3],-(a[4]-g[4]),a[5]-g[5],a[6]-g[6],a[8],p]))
m=lambda v:S.median(v) if v else float('nan')
print('lay  brake | km/h nose place way turning foot stick weight, practice less game: braking || never')
for r,q in sorted(Z.items()):
    f=lambda k:' '.join('%6.2f'%m([x[1][i] for x in q if x[0]==k]) for i in range(8))
    print(r,'%2d of %d'%(sum(x[0] for x in q),len(q)),'|',f(True),'||',f(False))
