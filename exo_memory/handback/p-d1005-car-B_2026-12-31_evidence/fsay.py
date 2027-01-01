# fsay.py <car> .. : what falls.sh found: lost of 64 a row, the game's word beside it
import sys,re,glob,os
W=[('pchcen.1395','held'),('pchcenb.1395','held'),('pchceng.1395','held'),('ufarcen.1395','held'),('lfree3c.1440','held'),('lfree3cg.1440','held'),('pchcenh.1395','LOST'),('ufarcenb.1395','LOST'),('lfree3ch.1440','LOST'),('lfree4c.1440','LOST'),('mmore2.8580','LOST'),('kmore1.8580','held'),('ufar.8580','held'),('lfree2.400','LOST'),('kmore1.445','held'),('pchth.4600','LOST'),('ufar.4600','held')]
cs=sys.argv[1:]; print('%-15s %-5s'%('','game')+''.join('%16s'%c for c in cs))
for k,g in W:
    o=[]
    for c in cs:
        t=open('falls/%s.%s'%(c,k)).read(); o.append('ERROR' if 'panicked' in t or 'lost' not in t else ' '.join(re.findall(r'lost (\d+)',t)))
    print('%-15s %-5s'%(k,g)+''.join('%16s'%x for x in o))
