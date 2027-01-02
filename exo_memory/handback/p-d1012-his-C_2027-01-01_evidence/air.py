# air.py : jacks held and let go, override in the flight, steering pressed after the touch
import pickle,numpy as np,contextlib,io
with contextlib.redirect_stdout(io.StringIO()): from events import R,ev
for p in R:
    e=ev(p);he=p['who']=='he'
    if not e or not(he or p['name'][:2]=='dr'):continue
    r,t=p['row'],p['t'];bt=p['btn'].astype(int) if he else None
    j=(bt&16)>0 if he else p['p_jacks']>.5;o=(bt&32)>0 if he else p['p_burner']>.5;dt=np.gradient(t);t0=float(np.interp(e['touch'],r,t))
    k=np.where(j&(r<5230))[0];i=k[-1] if len(k) else 0;a=i
    while a>0 and j[a-1]:a-=1
    lip=float(np.interp(5190,r,t));f=(t>lip+.03)&(t<t0);ups=int((np.diff(o[f].astype(int))==1).sum());aft=(t>=t0)&(r<5560);st=p['stick'] if he else p['p_stick']
    print('%-4s %s%s jacks held %.2f s%s, let go at row %.0f | override in the air %.2f s of %.2f in %d taps; on the ground to 5560 %.2f s | stick widest after touch to 5540 %.2f'%(p['who'],p['name'],' ' if e['last']>6100 else 'X',t[i]-t[a],'+' if a==0 else '',r[i],dt[f&o].sum(),t0-lip,ups,dt[aft&o].sum(),np.abs(st[(t>=t0)&(r<5540)]).max()))
