# brake.py <twist:car> : what is left over of the yaw's push (game less car, + further out), by how hard the brake is on and how far the nose is out; ours and his apart
import sys;from whole import *
import axles
k,f=sys.argv[1].split(':',1);axles.KT=float(k);z=np.load(f+'.npz')
for w,g in(('ours','../ours/*'),('his','../set/his*'),('kept-out ours','../test/e_*')):
    Z=points(drives(sorted(glob.glob(g))));c=np.arange(len(Z['a']));e=(Z['a']-press(z['P'],z['T'],Z,c,False))*np.sign(Z['n']);n=abs(Z['n'])/RAD;b=Z['brake'][0];print('==',w,'rows: by brake',' '.join('%8s'%x for x in('0','0-.2','.2-.4','.4-.6','.6-.8','.8-1')))
    for lo,hi in((5,10),(10,15),(15,20),(20,30),(30,45),(45,80)):
        o=[]
        for p,q in((-1,.01),(.01,.2),(.2,.4),(.4,.6),(.6,.8),(.8,1.1)):
            m=(n>=lo)&(n<hi)&(b>p)&(b<=q);o.append('%+.1f/%d'%(np.median(e[m]),m.sum()) if m.sum()>15 else '-')
        print('  nose %2d-%2d        '%(lo,hi),' '.join('%9s'%x for x in o))
