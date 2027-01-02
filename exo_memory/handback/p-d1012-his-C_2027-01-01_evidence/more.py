# more.py : when the hops end, when the brake comes and goes, and what at the touch goes with letting go
import pickle,numpy as np,itertools,math,contextlib,io
with contextlib.redirect_stdout(io.StringIO()): from events import R,ev,con
print('pass | last moment fewer than 3 wheels carry, s after touch | brake on, off (s after touch), row off, km/h off | nose, stick at off')
E=[]
for p in R:
    e=ev(p)
    if not e:continue
    ct,w,br,ga=con(p);crow=np.interp(ct,p['t'],p['row']);t0=float(np.interp(e['touch'],p['row'],p['t']));z=(ct>t0)&(crow<5580)
    g=ct[z&(w<3)];hop=(g.max()-t0) if len(g) else 0;e['hop']=hop;E.append(e)
    b=(ct>t0)&(crow<5700)&(br>.5);off=ct[b].max() if b.any() else np.nan
    if p['who']=='he' or p['name'][:2]=='dr':
        i=min(np.searchsorted(p['t'],off),len(p['t'])-1) if b.any() else 0;no=p['nose'][i] if p['who']=='he' else np.degrees(p['nose'][i])
        print('%-4s %s%s | %.2f | on %.2f off %.2f, row %.0f, %.0f km/h | nose %.0f stick %.2f'%(p['who'],p['name'],' ' if e['last']>6100 else 'X',hop,e.get('br_after',np.nan),off-t0,p['row'][i],p['kmh'][i],no,p['stick'][i]))
fam=lambda e:'C' if e['name'][:4] in('dr_c',) else 'P' if e['name'][:4]=='dr_p' else 'parent43' if '43' in e['name'] else 'as42'
print('\nwithin one driver: rank of the lost ones by each thing at the touch (chance that a split this clean, either way, is luck)')
for k in('d0','v0','nose0','yr0','down','touch','c0'):
    pr=1;s=[]
    for f in('parent43','P','C'):
        q=[e for e in E if e['who']=='ours' and fam(e)==f];L=[e[k] for e in q if e['last']<6100];G=[e[k] for e in q if e['last']>6100]
        u=sum((a>b) for a in L for b in G);s.append('%s %d of %d pairs higher'%(f,u,len(L)*len(G)))
    print(k,'|',' | '.join(s))
for f in('parent43','P','C'):
    q=[e for e in E if e['who']=='ours' and fam(e)==f];print(f,'metres left at the touch: lost',sorted(round(e['d0'],2) for e in q if e['last']<6100),'home',sorted(round(e['d0'],2) for e in q if e['last']>6100))
