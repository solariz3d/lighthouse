# bridge.py : row 5,380 to 6,080 in parts: seconds, least speed, widest nose, flat gas, brake
import pickle,numpy as np
R=[p for p in pickle.load(open('Z:/consonance/c-d1012/his/passes.pkl','rb')) if p['row'].max()>6100 and (p['who']=='he' or p['name'][:2]=='dr')]
cuts=[5380,5480,5580,5680,5800,5900,5960,6020,6080]
for p in R:
    he=p['who']=='he';r,t=p['row'],p['t'];no=p['nose'] if he else np.degrees(p['nose']);g=p['gas'] if he else p['p_gas'];b=p['brake'] if he else p['p_brake'];T=lambda x:float(np.interp(x,r,t))
    print('%-6s'%p['name'],' | '.join('%.2f %3.0f %3.0f'%(T(y)-T(x),p['kmh'][m].min(),no[m][np.abs(no[m]).argmax()]) for x,y in zip(cuts,cuts[1:]) for m in[(r>=x)&(r<y)]))
    i=np.where((r>5820)&(b>.5))[0];m=(r>5580)&(r<6080);d=np.gradient(t)
    ge=p['gear'];print('       2nd brake row %.0f to %.0f, %.2f s, %.0f to %.0f km/h, gears %s | 5580-6080: gas flat %.0f%% | sideways over 30: %.2f s, gas then %.2f | d at 5580 5680 5800 5900 5960 6020 6080: %s'%(r[i[0]],r[i[-1]],d[i].sum(),p['kmh'][i[0]],p['kmh'][i[-1]],sorted(set(ge[(r>5900)&(r<6080)].astype(int))),100*d[m&(g>.95)].sum()/d[m].sum(),d[m&(abs(no)>30)].sum(),g[m&(abs(no)>30)].mean(),' '.join('%.1f'%np.interp(x,r,p['d']) for x in(5580,5680,5800,5900,5960,6020,6080))))
