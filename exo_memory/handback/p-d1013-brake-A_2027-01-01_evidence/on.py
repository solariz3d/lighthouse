# on.py <force dir>..: practice held to the game's state: push along the nose, practice less game, g; by row in the Cup, and by foot and nose over the whole run-up and lap end
import sys,glob,math
import statistics as S
def rd(p):
    L=open(p).read().split('\n');h=L[0].split('\t');return [dict(zip(h,map(float,l.split('\t')))) for l in L[1:] if l]
md=lambda v:S.median(v) if v else float('nan')
for D in sys.argv[1:]:
    F={p.replace('\\','/').split('/')[-1][:-4]:rd(p) for p in sorted(glob.glob(f'real/f/{D}/*.tsv'))}
    print('##',D,'rows: foot | push along, g: game, practice | revs game, practice: lost 5 | clean 15')
    for r in range(7285,7365,5):
        o=[]
        for k in(1,0):
            q=[x for n,R in F.items() if n.endswith('_L')==bool(k) for x in R if r<=x['row']<r+5]
            o.append('%5.2f | %5.2f %5.2f | %5.0f %5.0f |w %4.1f n %4.0f'%(md([x['gas']-x['brake'] for x in q]),md([x['on'] for x in q])/9.81,md([x['on_p'] for x in q])/9.81,md([x['rpm'] for x in q]),md([x['rpm_p'] for x in q]),md([x['load'] for x in q])/9.81,md([math.degrees(x['nose']) for x in q])))
        print(r,'  '.join(o))
    al=[x for R in F.values() for x in R if x['v']<85 and x['load']>20]
    print('practice less game, g, by foot (down) and nose out (across 0-10 10-20 20-30 30-45): middle (moments); all rows but the Cup 7,280-7,380')
    for lab,sel in(('elsewhere',lambda x:not 7280<=x['row']<7380),('the Cup',lambda x:7280<=x['row']<7380)):
        print(lab)
        for a,b in((-1.1,-.9),(-.9,-.7),(-.7,-.5),(-.5,-.3),(-.3,-.1),(-.1,.1),(.1,.3),(.3,.6),(.6,1.1)):
            o=[]
            for c,d in((0,10),(10,20),(20,30),(30,45)):
                q=[(x['on_p']-x['on'])/9.81 for x in al if sel(x) and a<=x['gas']-x['brake']<b and c<=abs(math.degrees(x['nose']))<d]
                o.append('%6.2f (%4d)'%(md(q),len(q)) if len(q)>5 else '   -       ')
            print('  foot %4.1f to %4.1f '%(a,b),' '.join(o))
