# The dam and its canyon, today's and three larger ones, rendered with Cycles in the dam's own metres (x across, y away from the hub).
#   blender -b --factory-startup -P canyon.py -- E out OUTBASE SAMPLES RES now|S|A|H view,view [old]
import bpy, math, random, sys, struct
import numpy as np
from mathutils import Vector, Matrix, noise
HERE='C:/consonance-scratch/lib-drive/'
HUB='C:/Consonance/lighthouse/exo_memory/loop/hub_round_concept_2026-12-22/hub.py'
exec(open(HUB,encoding='utf-8').read().split('# ---------- shared inside')[0].split('# ---------- shared')[0])
VER=args[5]; VIEWS=args[6].split(','); rng=np.random.default_rng(11); G9=9.81; NEW=VER!='now' and 'old' not in args; FY=0; BR=34.0
d2=open(HERE+'drive2.py',encoding='utf-8').read(); exec(d2[d2.index('# ---------- materials'):d2.index('# ---------- the ground')])

# ---------- the land: a fine sheet round the dam, a coarse one beyond
def load(n):
    raw=open(HERE+f't/{n}_{VER}.bin','rb').read(); x0,y0,st=struct.unpack('<3f',raw[:12]); nx,ny=struct.unpack('<2i',raw[12:20]); h=np.frombuffer(raw,np.float32,nx*ny,24).reshape(ny,nx).copy(); return x0,y0,st,nx,ny,h
nr,fa=load('near'),load('far')
if NEW:      # the river's bed, cut into the canyon floor
    x0,y0,st,nx,ny,h=nr; X,Y=np.meshgrid(x0+st*np.arange(nx),y0+st*np.arange(ny)); hw=np.where(Y>-290,54,54-24*np.clip((-290-Y)/160,0,1)); d=np.abs(X-14*np.sin(Y/210))-hw; mid=np.array([h[j,int(round((14*math.sin((y0+st*j)/210)-x0)/st))] for j in range(ny)]); lvl=np.minimum(23.0,mid+.5)[:,None]; k=np.clip((9-d)/11,0,1)*(Y<-58); h[:]=np.where(k>0,h*(1-k)+np.minimum(h,lvl-3.2)*k,h)
def sheet(L,sink=None):
    x0,y0,st,nx,ny,h=L; X,Y=np.meshgrid(x0+st*np.arange(nx),y0+st*np.arange(ny)); Z=h.copy()
    if sink: a,b,c,d=sink; Z[(X>a)&(X<b)&(Y>c)&(Y<d)]-=60
    return np.stack([X,Y,Z],-1)
grid(sheet(nr),ROCK,'near'); grid(sheet(fa,(-672,672,-1032,462)),ROCK,'far')
def gz(x,y): x0,y0,st,nx,ny,h=nr; i=min(nx-1,max(0,int(round((x-x0)/st)))); j=min(ny-1,max(0,int(round((y-y0)/st)))); return float(h[j,i])
F0=22.0
def concf(nt,b):     # poured concrete: lifts and joints, streaks down the face
    g=N(nt,'ShaderNodeNewGeometry'); se=N(nt,'ShaderNodeSeparateXYZ'); lk(nt,g.outputs['Position'],se.inputs[0])
    n=N(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1; n.inputs['Detail'].default_value=8; mp=N(nt,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.16,.16,.012); lk(nt,g.outputs['Position'],mp.inputs['Vector']); lk(nt,mp.outputs[0],n.inputs['Vector'])
    r=N(nt,'ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.33; r.color_ramp.elements[0].color=(.25,.215,.175,1); r.color_ramp.elements[1].position=.62; r.color_ramp.elements[1].color=(.56,.505,.43,1); lk(nt,n.outputs[0],r.inputs[0])
    last=r.outputs[0]
    for out,per,w in((2,7.6,.035),(0,15.0,.02)):
        m=N(nt,'ShaderNodeMath',operation='FRACT'); q=N(nt,'ShaderNodeMath',operation='DIVIDE'); q.inputs[1].default_value=per; lk(nt,se.outputs[out],q.inputs[0]); lk(nt,q.outputs[0],m.inputs[0]); c=N(nt,'ShaderNodeMath',operation='LESS_THAN'); c.inputs[1].default_value=w; lk(nt,m.outputs[0],c.inputs[0])
        mx=N(nt,'ShaderNodeMix',data_type='RGBA'); s=N(nt,'ShaderNodeMath',operation='MULTIPLY'); s.inputs[1].default_value=.45; lk(nt,c.outputs[0],s.inputs[0]); lk(nt,s.outputs[0],mx.inputs[0]); lk(nt,last,mx.inputs[6]); mx.inputs[7].default_value=(.16,.13,.105,1); last=mx.outputs[2]
    lk(nt,last,b.inputs['Base Color']); b.inputs['Roughness'].default_value=.86
DAM=mat('dam',concf); GLZ=mat('glz',flat((.02,.035,.04),.08,.0)); WARM=mat('warm',flat((1,.72,.38),.4,0,1.6)); STEEL=mat('steel2',flat((.30,.31,.32),.4,.8)); RED=mat('gate',flat((.34,.075,.03),.6)); TAR=mat('tar',flat((.055,.054,.055),.85))
def lakef(nt,b): poolf(nt,b); b.inputs['Base Color'].default_value=(.012,.075,.085,1); [n.inputs['Scale'].__setattr__('default_value',.05) for n in nt.nodes if n.type=='TEX_NOISE']; [n.inputs['Distance'].__setattr__('default_value',.7) for n in nt.nodes if n.type=='BUMP']
LAKEM=mat('lake',lakef)
wet=np.frombuffer(open(HERE+f't/wet_{VER}.bin','rb').read(),np.uint8).reshape(fa[4],fa[3])

def water(level):       # the lake's cells, a little larger than the wet ones, so its edge runs into the rock
    x0,y0,st,nx,ny,h=fa; w=wet.astype(bool); w2=w.copy()
    for a,b in((1,0),(-1,0),(0,1),(0,-1)): w2|=np.roll(w,(a,b),(0,1))
    j,i=np.nonzero(w2); k=(y0+st*j>22); j,i=j[k],i[k]; n=len(j); V=np.empty((4*n,3)); V[:,2]=level
    for q,(a,b) in enumerate(((0,0),(1,0),(1,1),(0,1))): V[q::4,0]=x0+st*(i+a-.5); V[q::4,1]=y0+st*(j+b-.5)
    big('lake',V,np.arange(4*n).reshape(n,4),LAKEM)

def arch(H,Ru,zc,thick,half,m,ny=60,nx=160,top=0):       # curved across; y=-z in the dam's own metres
    ys=np.linspace(0,H,ny); amax=math.asin(half/Ru); an=np.linspace(-amax,amax,nx)
    d=np.array([[((Ru-thick(y))*math.sin(a),-(zc-(Ru-thick(y))*math.cos(a)),F0+y) for a in an] for y in ys]); u=np.array([[(Ru*math.sin(a),-(zc-Ru*math.cos(a)),F0+y) for a in an] for y in ys])
    grid(d,m,'face'); grid(u[:,::-1],m,'back'); grid(np.stack([d[-1],u[-1]]),TAR,'crest road',False)
    for q,r0,r1,h0,h1 in((0,Ru-thick(H)-1.6,Ru-thick(H)-.6,-3.2,1.3),(1,Ru+.1,Ru+1.1,-1,1.3)):      # parapets
        pr=[(r0,h0),(r1,h0),(r1,h1),(r0,h1),(r0,h0)]; grid(np.array([[(r*math.sin(a),-(zc-r*math.cos(a)),F0+H+h) for r,h in pr] for a in an]),m,'parapet',False)
    return lambda a,r,z:(r*math.sin(a),-(zc-r*math.cos(a)),F0+z)
def bx(x0,x1,y0,y1,z0,z1,m): slab(min(x0,x1),max(x0,x1),min(y0,y1),max(y0,y1),z0,z1,m)
def tower(x,y,z0,z1,r,m=DAM,flutes=12):
    k=flutes*4; th=np.linspace(0,T,k+1); rr=r*(1-.10*(np.sin(th*flutes)>0)); zs=[z0,z1-10,z1-10,z1-7.5,z1-7.5,z1-1,z1-1,z1+3]; sc_=[1,1,1.16,1.16,.92,.92,.70,.62]
    grid(np.stack([np.stack([x+rr*s*np.cos(th),y+rr*s*np.sin(th),np.full(k+1,z)],-1) for z,s in zip(zs,sc_)]),m,'tower',False); disc_=np.stack([np.stack([x+rr*s*np.cos(th),y+rr*s*np.sin(th),np.full(k+1,z1+3)],-1) for s in(.62,.0)]); grid(disc_,m,'cap',False)
    for q in range(flutes): a=T*(q+.25)/flutes; bx(x+r*.93*math.cos(a)-.9,x+r*.93*math.cos(a)+.9,y+r*.93*math.sin(a)-.9,y+r*.93*math.sin(a)+.9,z1-6.6,z1-2.4,WARM)

if not NEW:      # as it stands: 108 m from foot to crest, 496 m across
    H=108; at_=arch(H,429,367,lambda y:8.5+17*((H-y)/H)**1.3,248,DAM); water(122)
    for x in(-74,74): tower(x,108,60,F0+H+16,9)
    for x in(-34,-17,0,17,34): bx(x-2.2,x+2.2,20,50,F0+H-46,F0+H+.5,DAM)
    for x in(-25.5,-8.5,8.5,25.5): bx(x-6.3,x+6.3,44,47,F0+H-15,F0+H-2.2,RED)
    bx(74.5,99.5,-188,-92,F0,F0+17,DAM); [bx(74.2,74.6,-186+q*6,-182+q*6,F0+3,F0+14,GLZ) for q in range(16)]
else:            # 221 m from foot to crest, thick at the foot, and the power station along both walls below it
    H=221; Ru=252; zc=190; th_=lambda y:14+74*((H-y)/H)**1.55; at_=arch(H,Ru,zc,th_,222,DAM); water(min(208,F0+H-11))
    lv=min(208,F0+H-11)
    for s in(-1,1):
        for x,y in((s*62,96),(s*112,58)): tower(x,y,60,F0+H+30,12.5); a=math.atan2(x,zc+y); bx(x-2.2,x+2.2,y-math.hypot(1,1)*30,y-10,F0+H-1.5,F0+H+.6,DAM)
    for i in range(-9,10):      # ribs up the crest, as piers under the road
        a=i*.082; e=[at_(a+q,Ru-th_(H)-o,z) for q in(-.007,.007) for o,z in((0,H-34),(4.6,H-9),(4.6,H+2.4),(0,H+2.4))]; obj('rib',e,[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3)],DAM)
    # the power station: a hall across the foot and two long wings down the walls, a U open to the river
    def hall(x0,x1,y0,y1,z,face,n):      # face: +-1 the side toward the river (x) or 0 the end across the foot
        bx(x0,x1,y0,y1,8,z,DAM); bx(x0-1.6,x1+1.6,y0-1.6,y1+1.6,z,z+2.4,DAM); L_=(y0,y1) if face else (x0,x1); st=(L_[1]-L_[0])/n
        for k in range(n):
            c=L_[0]+(k+.5)*st
            if face: X=x1 if face>0 else x0; bx(X-.2*face,X+.35*face,c-st*.30,c+st*.30,F0+9,z-4,GLZ); bx(X,X+2.6*face,c+st*.5-1.3,c+st*.5+1.3,8,z+4.2,DAM); bx(X+.1*face,X+.5*face,c-st*.30,c+st*.30,F0+4.2,F0+5.6,WARM)
            else: bx(c-st*.30,c+st*.30,y0-.35,y0+.2,F0+9,z-4,GLZ); bx(c+st*.5-1.3,c+st*.5+1.3,y0-2.6,y0,8,z+4.2,DAM); bx(c-st*.30,c+st*.30,y0-.5,y0-.1,F0+4.2,F0+5.6,WARM)
        for _ in range(int((x1-x0)*(y1-y0)*.045)): put(random.choice(CL),(random.uniform(x0+2,x1-2),random.uniform(y0+2,y1-2),z+2.6),random.uniform(1.0,2.4))
        for _ in range(int((x1-x0)*(y1-y0)/520)): tree((random.uniform(x0+4,x1-4),random.uniform(y0+4,y1-4),z+2.3),random.uniform(5,8))
    hall(-58,58,-62,-34,F0+44,0,10); hall(-86,-58,-268,-34,F0+38,1,19); hall(58,86,-268,-34,F0+38,-1,19)
    for s in(-1,1):
        bx(s*54.5,s*58,-285,-62,F0+.6,F0+3.2,DAM)
        for k in range(9): yy=-80-k*22; bx(s*72-5,s*72+5,yy-4,yy+4,F0+40.4,F0+46,STEEL); [bx(s*72+q-.5,s*72+q+.5,yy-.5,yy+.5,F0+46,F0+50.5,DAM) for q in(-3,0,3)]
        for k in range(26): put(random.choice(VI),(s*(57.4),-70-k*7.6,F0+39.6),random.uniform(3.2,5.2))
    # the river out of it, and the jets that leave the walls
    RV=F0+1.0; rx=lambda y:54 if y>-290 else 54-24*min(1,(-290-y)/160); ys=np.linspace(-62,-1040,90); rz=lambda y:float(lvl[min(ny-1,max(0,int(round((y-y0)/st)))),0]); grid(np.array([[(-rx(y)+14*math.sin(y/210),y,rz(y)),(rx(y)+14*math.sin(y/210),y,rz(y))] for y in ys]),LAKEM,'river',False)
    for s in(-1,1):
        for k,(yy,zz) in enumerate(((-292,72),(-306,70),(-320,68))):
            x=s*(92+k*2); bx(x-s*1,x+s*16,yy-4.2,yy+4.2,zz-4.2,zz+4.2,DAM)
            jet((x-s*2,yy,zz),(-s*(22+2*k),-6-3*k,7.5),26000,5.2,.42,RV,1.7)
    for s in(-1,1):
        for q in range(150):
            y=-300-q*4.6; x=s*(66+random.random()**1.4*70)+14*math.sin(y/210); z=gz(x,y)
            if z<F0+30: put(random.choice(CL),(x,y,z),random.uniform(1.2,2.8)); palm(x+random.uniform(-6,6),y,random.uniform(10,15),z-.3) if q%3==0 else None
for i in range(5200):
    x=random.uniform(-520,520); y=-330-random.random()*720; z=gz(x,y)
    if z<60 and abs(x)>78 and abs(gz(x+5,y)-z)<2.5: s=random.uniform(.6,1.7); put(random.choice(CL),(x,y,z+s*.15),s)
flush()

# ---------- light and cameras: the sun in the south, where it stands at midday in these parts
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; sk=N(nt,'ShaderNodeTexSky'); types=[e.identifier for e in sk.bl_rna.properties['sky_type'].enum_items]
sk.sky_type='MULTIPLE_SCATTERING' if 'MULTIPLE_SCATTERING' in types else 'NISHITA'; el=38; sd=Vector((-.71*math.cos(math.radians(el)),-.71*math.cos(math.radians(el)),math.sin(math.radians(el))))
sk.sun_disc=False; sk.sun_elevation=math.radians(el); sk.sun_rotation=math.atan2(sd.x,sd.y); lk(nt,sk.outputs[0],nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value=.13
sl=bpy.data.lights.new('sun','SUN'); sl.energy=4.4; sl.angle=.009; sl.color=(1,.90,.76); so=bpy.data.objects.new('sun',sl); so.rotation_euler=sd.to_track_quat('Z','Y').to_euler(); col.objects.link(so)
# thin air between the eye and the far rock, or nothing says how far it is
hz=bpy.data.materials.new('air'); hz.use_nodes=True; hn=hz.node_tree; [hn.nodes.remove(n) for n in list(hn.nodes) if n.type!='OUTPUT_MATERIAL']; vs=hn.nodes.new('ShaderNodeVolumeScatter'); vs.inputs['Density'].default_value=.000055; vs.inputs['Color'].default_value=(.72,.82,1,1); hn.links.new(vs.outputs[0],hn.nodes['Material Output'].inputs['Volume'])
bx(-3600,3600,-4200,3600,-60,1100,hz)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); col.objects.link(co); sc.camera=co; cam.clip_end=14000
VW={'far':((30,-1960,26),(0,0,150),33),'air':((-215,-1010,330),(10,-40,110),30),'foot':((26,-560,31),(-4,-40,122),20),'crest':((-150,-20,F0+(H if NEW else 108)+34),(60,-420,60),20)}
sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=SAMP; cy.use_denoising=True; cy.max_bounces=8; cy.transparent_max_bounces=24; cy.sample_clamp_indirect=6
pf=bpy.context.preferences.addons['cycles'].preferences
for t in('OPTIX','CUDA'):
    try:
        pf.compute_device_type=t; pf.get_devices(); [setattr(dv,'use',dv.type==t) for dv in pf.devices]; cy.device='GPU'; print('dev',t); break
    except Exception as e: print(e)
sc.render.use_persistent_data=True
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.15
sc.render.resolution_x=int(1920*RES); sc.render.resolution_y=int(1080*RES); sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=90
import time
for v in VIEWS:
    t=time.time(); p,q,l=VW[v]; co.location=p; co.rotation_euler=(Vector(q)-Vector(p)).to_track_quat('-Z','Y').to_euler(); cam.lens=l; sc.render.filepath=OUT+f'dam_{VER}{"" if NEW or VER=="now" else "o"}_{v}.jpg'; bpy.ops.render.render(write_still=True); print('DONE',VER,v,round(time.time()-t,1),'s',flush=True)
