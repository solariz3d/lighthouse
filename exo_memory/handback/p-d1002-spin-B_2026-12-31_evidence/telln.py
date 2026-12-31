import sys;from whole import *
for f in sys.argv[1:]: z=np.load(f);print('==',f);tell(z['P'],z['T'])
