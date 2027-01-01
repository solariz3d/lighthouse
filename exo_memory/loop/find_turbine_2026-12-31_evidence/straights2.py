import csv,numpy as np
P=np.array([[float(v) for v in l.split(',')[1:4]] for l in open('Z:/consonance/b-d1002/roads/line/t180_profile_thunderhead_raceway__no_dogbowls.csv') if l[:1].isdigit()]);n=len(P)
def near(X):
    o=[];far=[];last=None
    for p in X:
        if last is None:d=((P-p)**2).sum(1);j=int(d.argmin())
        else:
            ix=np.arange(last-60,last+200)%n;d=((P[ix]-p)**2).sum(1);a=int(d.argmin());j=int(ix[a])
            if d.min()>900:
                d=((P-p)**2).sum(1);j=int(d.argmin())
        last=j;o.append(j);far.append(d.min()**.5)
    print('furthest from the line: 95%% %.1f m, worst %.1f m'%(np.percentile(far,95),max(far)));return np.array(o,float)
def grid(r,cols):
    r=np.array(r,float);keep=[0];m=r[0]
    for i in range(1,len(r)):
        if r[i]>m+1e-6:keep.append(i);m=r[i]
    return {k:np.interp(np.arange(n+1.),r[keep],np.array(v,float)[keep]) for k,v in cols.items()}
def laps(row):
    o=[];lap=0;last=None
    for r in row:
        if last is not None and r<last-n/2:lap+=1
        last=r;o.append(r+lap*n)
    return np.array(o)
# ours
L=[l.rstrip('\n').split('\t') for l in open('Z:/consonance/e-d1003/drives/e_d903_kmore1.tsv')];h=L[0];L=L[1:]
c=lambda k:np.array([float(l[h.index(k)]) for l in L])
row=laps(near(np.c_[c('x'),c('y'),c('z')]));q=1 if row[0]>n/2 else 0
m=(row>=q*n-1)&(row<=(q+1)*n+5)
us=grid(row[m]-q*n,{'t':c('t')[m],'kmh':c('v')[m]*(1 if c('v').max()>250 else 3.6),'gas':c('p_gas')[m],'foot':c('foot')[m],'brake':c('p_brake')[m],'jet':(c('p_burner')[m]>.5)*1.,'burner':c('burner')[m],'turbine':c('turbine')[m],'rpm':c('rpm')[m],'gear':c('gear')[m],'nose':np.abs(c('nose')[m])*57.3,'heat':c('heat_core')[m]})
# his
H=[x for x in csv.DictReader(open('C:/consonance-scratch/lib-research-1231/data/new_2026-12-30_044329_thunderhead.tsv'),delimiter='\t') if x['row']]
f=lambda k:np.array([float(x[k] or 0) for x in H]);row=laps(near(np.c_[f('x'),f('y'),f('z')]));over=np.array([x['over'] in('1','true','1.0') for x in H])*1.
best=None
for q in range(int(row[-1]//n)+1):
    m=(row>=q*n-30)&(row<=(q+1)*n+60)
    if m.sum()>10 and row[m][0]<=q*n and row[m][-1]>=(q+1)*n:
        g=grid(row[m]-q*n,{'t':f('t')[m],'kmh':f('kmh')[m],'gas':f('gas')[m],'brake':f('brake')[m],'jet':over[m],'rpm':f('rpm')[m],'gear':f('gear')[m],'nose':np.abs(f('slide')[m])})
        T=g['t'][-1]-g['t'][0]
        if best is None or T<best[0]:best=(T,g)
hi=best[1];print('his lap %.1f ours from first row %.1f'%(best[0],us['t'][-1]-us['t'][0]),'| ours top kmh %.0f his %.0f'%(us['kmh'].max(),hi['kmh'].max()))
print('burner max %.2f turbine max %.2f'%(us['burner'].max(),us['turbine'].max()))
def bend(w):
    a=P-np.roll(P,w,0);b=np.roll(P,-w,0)-P;u=lambda v:v/np.linalg.norm(v,axis=1)[:,None]
    return np.arccos(np.clip((u(a)*u(b)).sum(1),-1,1))/np.linalg.norm(b,axis=1)
k=bend(15)
du=np.diff(us['t']);dh=np.diff(hi['t'])
def tell(name,m):
    m=m&(np.arange(n)>=300);A=du[m].sum();B=dh[m].sum();s=lambda d,c:d[m][c[:n][m]].sum()
    print('\n%s: %d rows | ours %.1f s, his %.1f s, lost %.1f of %.1f'%(name,m.sum(),A,B,A-B,du[300:].sum()-dh[300:].sum()))
    for nm,g,d in(('ours',us,du),('his ',hi,dh)):
        t=d[m].sum();fl=(g['gas']>=.95)&(g['brake']<=.05)
        mid=np.average(g['kmh'][:n][m],weights=d[m]);rp=np.average(g['rpm'][:n][m],weights=d[m])
        print('  %s flat %.0f%% part/off %.0f%% brake %.0f%% | gas over 70%% and no brake %.0f%% | override %.1f s = %.0f%% | rpm %.0f, over 8500 %.0f%%, speed %.0f'%(nm,100*s(d,fl)/t,100*s(d,(~fl)&(g['brake']<=.05))/t,100*s(d,g['brake']>.05)/t,100*s(d,(g['gas']>=.7)&(g['brake']<=.05))/t,s(d,g['jet']>.5),100*s(d,g['jet']>.5)/t,rp,100*s(d,g['rpm']>8500)/t,mid))
for R in(1000,500,250):tell('straight, radius over %d m'%R,k<1/R)
tell('all the rest (bends under 250 m)',k>=1/250)
st=k<1/500
# long straights one by one
i=300;print('\nrows | lost s | enter ours/his | leave ours/his | override s ours/his | flat s ours/his | rpm ours/his')
while i<n:
    if st[i]:
        j=i
        while j<n and st[j:min(n,j+25)].any():j+=1
        if j-i>=150:
            z=slice(i,j);F=lambda g,d:d[z][((g['gas']>=.95)&(g['brake']<=.05))[:n][z]].sum();J=lambda g,d:d[z][(g['jet']>.5)[:n][z]].sum()
            print('%d-%d | %.1f | %.0f/%.0f | %.0f/%.0f | %.1f/%.1f | %.1f/%.1f of %.1f/%.1f | %.0f/%.0f'%(i,j,du[z].sum()-dh[z].sum(),us['kmh'][i],hi['kmh'][i],us['kmh'][j],hi['kmh'][j],J(us,du),J(hi,dh),F(us,du),F(hi,dh),du[z].sum(),dh[z].sum(),us['rpm'][z].mean(),hi['rpm'][z].mean()))
        i=j
    i+=1
# when flat and nose under 15: pull in same speed band, with and without override
print('\npull along, km/h per s, foot flat, nose under 15: band | no override ours/his | override ours/his | share of flat time on override')
for lo in range(200,700,50):
    r=[]
    sh=[]
    for g,d in((us,du),(hi,dh)):
        b=(g['gas']>=.95)&(g['brake']<=.05)&(g['nose']<15)&(g['kmh']>=lo)&(g['kmh']<lo+50);b=b[:n];dv=np.diff(g['kmh']);on=g['jet'][:n]>.5;tt=d[b].sum();sh.append(d[b&on].sum()/tt if tt else float('nan'))
        for w in(~on,on):
            z=b&w;r.append(dv[z].sum()/d[z].sum() if d[z].sum()>.3 else float('nan'))
    print(lo,'| %.0f / %.0f | %.0f / %.0f | %.2f / %.2f'%(r[0],r[2],r[1],r[3],*sh))
for nm,G,R,V in(('ours',c('gear'),c('rpm'),c('v')),('his',f('gear'),f('rpm'),f('kmh'))):
    u=[];lg=lr=0;lv=0
    for a,b,v in zip(G,R,V):
        a=round(a)
        if a<1:continue
        if a>lg and lg>0:u.append((lg,int(lr),int(lv)))
        lg=a;lr=b;lv=v
    print(nm,'changes up (from gear, rpm, speed)',len(u),'median rpm',np.median([x[1] for x in u]),'under 8500:',sum(x[1]<8500 for x in u),[x for x in u if x[1]<8500])
t=us['turbine'];print('our turbine, share of time over .9 when flat: %.2f'%(du[300:][((t>.9*t.max())&(us['gas']>=.95))[300:n]].sum()/du[300:][(us['gas']>=.95)[300:n]].sum()))
