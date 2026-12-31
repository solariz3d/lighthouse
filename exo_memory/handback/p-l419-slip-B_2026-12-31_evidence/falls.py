# falls.py <folder>: the three falls of the hands, step by step: which feeling leaves its everyday range first (the 1st to 99th in 100 of the same drive up to 1.5 s before), and when
import sys,re
src=open('foretell.py').read(); sys.argv=[sys.argv[0],sys.argv[1],'th']; exec(src[:src.index("SGN=1   # looked at")]); SGN=1
for d,a,b in (('drive0',300,440),('drive1',1600,1790),('drive5',300,455)):
    c=load(d); q=(c['row']>=a)&(c['row']<=b); i0=np.where(q)[0]; print('\n'+d,'rows',a,b); print('   s   row  off  nose  turning told | unsent |  slip along x100, fl fr rl rr | slip across, deg    | springs mm        | stick gas brake')
    for i in i0[::6]: print(f"{c['t'][i]-c['t'][i0[-1]]:6.2f} {c['row'][i]:5.0f} {c['off'][i]:5.1f} {c['slide'][i]*57.3:5.0f} {c['yaw'][i]:6.1f} {c['told0'][i]:6.1f} | {c['unsent'][i]:5.1f} | "+' '.join(f"{c[f'sr{k}'][i]*100:5.0f}" for k in range(4))+' | '+' '.join(f"{c[f'sa{k}'][i]:5.0f}" for k in range(4))+' | '+' '.join(f"{c[f'st{k}'][i]*1000:4.0f}" for k in range(4))+f" | {c['steer'][i]:5.2f} {c['gas'][i]:.1f} {c['brake'][i]:.1f}")
c=load('drive2')
for d in ('drive2','drive3','drive4'):
    c=load(d); g=~c['air']&(c['v']>35); print(d,'a wheel standing or nearly (slip along under -0.5), share of the time on the ground',round(float((np.min([c[f'sr{i}'] for i in range(4)],0)[g]<-.5).mean()),4),'; spinning (over 0.15)',round(float((np.max([c[f'sr{i}'] for i in range(4)],0)[g]>.15).mean()),4))
