# foot.py <secs> <in|out> <car>..: rolls inside the Cup (7,280-7,380) or everywhere else, by foot and nose: turning missed a second (rad/s2, out +) | km/h missed, middles (rolls)
import sys,glob,statistics as S,math
s,w=sys.argv[1],sys.argv[2]
for c in sys.argv[3:]:
    Q=[]
    for p in glob.glob(f'cup/r/{c}_{s}/*.tsv'):
        L=open(p).read().split('\n');h=L[0].split('\t')
        for l in L[1:]:
            if l:
                x=dict(zip(h,map(float,l.split('\t'))))
                if (7280<=x['row']<7380)==(w=='in') and x['press_m']>20 and x['v_m']<85: Q.append(x)
    print('##',c,w)
    for a,b in((-1.1,-.6),(-.6,-.2),(-.2,.05),(.05,.4),(.4,1.1)):
        o=[]
        for d,e in((5,15),(15,25),(25,40)):
            q=[x for x in Q if a<=x['gas_m']-x['brake_m']<b and d<=abs(x['nose_m'] if abs(x['nose_m'])>2 else math.degrees(x['nose_m']))<e]
            g=lambda x:1 if x['nose']>=0 else -1
            o.append('%6.2f | %5.2f (%4d)'%(S.median([g(x)*(x['yaw_p']-x['yaw'])/float(s) for x in q]),S.median([x['v_p']-x['kmh'] for x in q]),len(q)) if len(q)>7 else '   -                 ')
        print('  foot %4.1f to %4.1f  '%(a,b),'   '.join(o))
