import sys,numpy as np; from n import *
D2=np.degrees
for p in (NEW[0],[x for x in OLD if 't3grid.tsv' in x][0],[x for x in OLD if 'p53' in x][0]):
    d=rd(p); q=np.where((d['row']>2995)&(d['row']<3110)&(d['t']>5))[0][::3]; print(d['name']); print(' row  kmh nose  rate want | stick lagged keep  out home sure | w  loads front% slipF slipR rods | gear rpm burner')
    for i in q: print('%5.0f %4.0f %4.0f %5.0f %5.0f | %+.2f %+.2f %.2f %5.0f %5.0f %.2f | %3.0f %.2f  %+5.1f %+5.1f %+.2f %+.2f | %d %5.0f %.1f'%(d['row'][i],d['v'][i]*3.6,D2(d['nose'][i]),D2(d['r'][i]),D2(d['want'][i]),d['p_stick'][i],d['u'][i],d['h_keep'][i],D2(d['h_out'][i]),D2(d['h_home'][i]),d['h_sure'][i],d['w'][i],(d['load0'][i]+d['load1'][i])/max(1,d['w'][i]*850),D2(d['slip0'][i]+d['slip1'][i])/2,D2(d['slip2'][i]+d['slip3'][i])/2,d['rod_front'][i],d['rod_rear'][i],d['gear'][i],d['rpm'][i],d['burner'][i]))
