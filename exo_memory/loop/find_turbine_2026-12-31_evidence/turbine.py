# the button against the flame, the turbine's spool, and how often a foot turns about; from row 300, same ruler for both
import csv
def rev(ts,fs,step,eps):
    out=[];nx=ts[0]
    for t,f in zip(ts,fs):
        if t>=nx:out.append(f);nx+=step
    w=0;n=0;l=out[0]
    for f in out[1:]:
        d=f-l
        if abs(d)>eps:
            s=1 if d>0 else -1
            if w and s!=w:n+=1
            w=s;l=f
    return n/(ts[-1]-ts[0])
for name in ('kmore1','kmore1g'):
    try:L=[l.rstrip('\n').split('\t') for l in open('Z:/consonance/e-d1003/drives/e_d903_%s.tsv'%name)]
    except OSError as e:print(e);continue
    c=L[0].index;on=False;S=dict(all=0,press=0,lit=0,press_dark=0,lit_mean=0);tb=[];P=[];was=False;st=0;spool=[];ts=[];fs=[];dark=0
    for p,q in zip(L[1:],L[2:]):
        r=float(q[c('row')])
        if not on and 300<=r<600:on=True
        if not on:continue
        if r<float(p[c('row')])-4000:break
        t=float(q[c('t')]);dt=t-float(p[c('t')]);o=float(q[c('p_burner')])>.5;b=float(q[c('burner')]);u=float(q[c('turbine')])
        S['all']+=dt;S['press']+=o*dt;S['lit']+=(b>.5)*dt;S['press_dark']+=(o and b<=.5)*dt;S['lit_mean']+=b*dt;tb.append((u,dt))
        if o and not was:st=t;u0=u
        if was and not o:P.append((t-st,u0))
        was=o;ts.append(t);fs.append(float(q[c('p_gas')])-float(q[c('p_brake')]))
    w=sum(d for _,d in tb)
    print(name,{k:round(v,1) for k,v in S.items()},'presses',len(P),'mean %.2f s'%(sum(x[0] for x in P)/len(P)),'| turbine mean %.2f, over .9 %.0f%%, under .5 %.0f%%'%(sum(u*d for u,d in tb)/w,100*sum(d for u,d in tb if u>.9)/w,100*sum(d for u,d in tb if u<.5)/w),'| turbine as pressed, mean %.2f'%(sum(x[1] for x in P)/len(P)))
    print('  foot turns a second, sampled each .05 s, over .1: %.1f, over .3: %.1f'%(rev(ts,fs,.05,.1),rev(ts,fs,.05,.3)))
H=[x for x in csv.DictReader(open('C:/consonance-scratch/lib-research-1231/data/new_2026-12-30_044329_thunderhead.tsv'),delimiter='\t') if x['row']]
# his best lap by the lap clock
s=[i for i in range(1,len(H)) if float(H[i]['lap_ms'])<float(H[i-1]['lap_ms'])-5000]
e=[(float(H[b-1]['lap_ms']),a,b) for a,b in zip([0]+s,s+[len(H)]) if float(H[b-1]['lap_ms'])>95000 and float(H[a]['lap_ms'])<1000]
ms,a,b=min(e);Z=H[a:b];ts=[float(x['t']) for x in Z];fs=[float(x['gas'])-float(x['brake']) for x in Z];pr=[];was=False
for x in Z:
    o=x['over'] in('1','1.0','true')
    if o and not was:st=float(x['t'])
    if was and not o:pr.append(float(x['t'])-st)
    was=o
print('his',ms,'presses',len(pr),'mean %.2f s, all %.1f s'%(sum(pr)/len(pr),sum(pr)),'foot turns a second over .1: %.1f, over .3: %.1f'%(rev(ts,fs,.05,.1),rev(ts,fs,.05,.3)))
