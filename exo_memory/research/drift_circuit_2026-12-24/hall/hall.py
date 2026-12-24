import bpy, json, math, sys
from mathutils import Vector, noise
D='C:/consonance-scratch/lib-bowl-2026-12-24/'
argv=sys.argv[sys.argv.index('--')+1:]; SAMPLES=int(argv[0]); PCT=int(argv[1]); WHICH=argv[2].split(',')
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
G=json.load(open(D+'ground.json')); RO=json.load(open(D+'hall/roads.json')); CAR=json.load(open(D+'hall/car.json'))
NX,NY=G['NX'],G['NY']; CX,CY,R=1238/1.5,-755/1.5,215/1.5; FL=6.0
IN,OUT=12.0,12.0; A0,A1=-68,38      # the hall, degrees on the map (down is +), metres either side of the road's middle
TOP=29.0; PITCH=17.0; PIER=4.2; DEEP=4.5
def P(a,r,z): a=math.radians(a); return (CX+r*math.cos(a), CY-r*math.sin(a), z)
def gh(x,y):
    i=(x*1.5-G['X0'])/3; j=(-y*1.5-G['Y0'])/3; i=max(0,min(NX-2,i)); j=max(0,min(NY-2,j)); a,b=int(i),int(j); u,v=i-a,j-b; h=G['h']
    return (h[b*NX+a]*(1-u)+h[b*NX+a+1]*u)*(1-v)+(h[(b+1)*NX+a]*(1-u)+h[(b+1)*NX+a+1]*u)*v
def mesh(n,v,f,m,smooth=False):
    me=bpy.data.meshes.new(n); me.from_pydata(v,[],f); me.update(); o=bpy.data.objects.new(n,me); S.collection.objects.link(o); me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
# ---- stone, road
def mat(n,col,rough=.9):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; return m
def rock(n,k=1.0,bump=.55):
    m=mat(n,(.5,.2,.1)); t=m.node_tree; N=t.nodes.new; b=t.nodes['Principled BSDF']; g=N('ShaderNodeNewGeometry')
    big=N('ShaderNodeTexNoise'); big.inputs['Scale'].default_value=.035; big.inputs['Detail'].default_value=6; t.links.new(g.outputs['Position'],big.inputs['Vector'])
    s=N('ShaderNodeSeparateXYZ'); t.links.new(g.outputs['Position'],s.inputs[0]); a=N('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=9; t.links.new(big.outputs[0],a.inputs[0]); t.links.new(s.outputs[2],a.inputs[2])
    c=N('ShaderNodeCombineXYZ'); t.links.new(a.outputs[0],c.inputs[2]); st=N('ShaderNodeTexNoise'); st.inputs['Scale'].default_value=.33; st.inputs['Detail'].default_value=9; st.inputs['Roughness'].default_value=.68; t.links.new(c.outputs[0],st.inputs['Vector'])
    r=N('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.3; e[0].color=(.20*k,.055*k,.028*k,1); e[1].position=.72; e[1].color=(.66*k,.33*k,.17*k,1); q=e.new(.5); q.color=(.45*k,.155*k,.07*k,1); t.links.new(st.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],b.inputs['Base Color'])
    f=N('ShaderNodeTexNoise'); f.inputs['Scale'].default_value=.55; f.inputs['Detail'].default_value=12; f.inputs['Roughness'].default_value=.7; t.links.new(g.outputs['Position'],f.inputs['Vector'])
    add=N('ShaderNodeMath'); t.links.new(f.outputs[0],add.inputs[0]); t.links.new(st.outputs[0],add.inputs[1]); u=N('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.8; t.links.new(add.outputs[0],u.inputs['Height']); t.links.new(u.outputs[0],b.inputs['Normal']); return m
ROCK=rock('rock'); CUT=rock('cut',1.12,.22); SAND=mat('sand',(.50,.27,.145)); TAR=mat('tar',(.045,.045,.05),.62); WHITE=mat('white',(.8,.78,.74),.6); RED=mat('red',(.62,.03,.03),.55); RUB=mat('rubber',(.026,.026,.028),.55)
t=TAR.node_tree; n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=9; n.inputs['Detail'].default_value=8; g=t.nodes.new('ShaderNodeNewGeometry'); t.links.new(g.outputs['Position'],n.inputs['Vector']); u=t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.25; u.inputs['Distance'].default_value=.03; t.links.new(n.outputs[0],u.inputs['Height']); t.links.new(u.outputs[0],t.nodes['Principled BSDF'].inputs['Normal'])
# ---- the ground: his own bowl, with the cliff's foot dressed back to the hall's face
def rz(x,y): return max(FL, min(9.0, gh(x,y)))
pts=[(p[0],p[1],p[2]) for w in RO.values() for p in w[::2]]
cell={}
for p in pts: cell.setdefault((int(p[0]//16),int(p[1]//16)),[]).append(p)
v=[];keep=[]
for j in range(NY):
    for i in range(NX):
        x=(G['X0']+i*3)/1.5; y=-(G['Y0']+j*3)/1.5; z=G['h'][j*NX+i]; r=math.hypot(x-CX,y-CY); a=math.degrees(math.atan2(-(y-CY),x-CX)); k='g'
        if A0<=a<=A1 and r>=R-IN-2 and r<=R+60: k='top'; z=max(z,TOP+17+4*noise.noise((x*.05,y*.05,0)))
        elif A0-3<=a<=A1+34 and r<(R-IN-2 if a<=A1 else R-IN+3) and r>R-75: k='front'; z=min(z,FL)
        else:
            d=1e9; pz=0
            for ci in (-2,-1,0,1,2):
                for cj in (-2,-1,0,1,2):
                    for p in cell.get((int(x//16)+ci,int(y//16)+cj),()):
                        q=math.hypot(p[0]-x,p[1]-y)
                        if q<d: d=q; pz=rz(p[0],p[1])
            if d<27:
                t=max(0,(d-12)/15); t=t*t*(3-2*t); z=(pz-.12)*(1-t)+z*t
        v.append((x,y,z)); keep.append(k)
f=[]
for j in range(NY-1):
    for i in range(NX-1):
        q=(j*NX+i,(j+1)*NX+i,(j+1)*NX+i+1,j*NX+i+1); ks={keep[m] for m in q}
        if 'top' in ks and len(ks)>1 and any(R-IN-4<=math.hypot(v[m][0]-CX,v[m][1]-CY)<=R+OUT+2 for m in q): continue
        f.append(q)
gnd=mesh('ground',v,f,ROCK); gnd.data.materials.append(SAND)
for p in gnd.data.polygons:
    if p.normal.z>.93 and p.center.z<16: p.material_index=1
# ---- the hall: an arcade on the bowl's side, a vault, a back wall
LEN=math.radians(A1-A0)*(R-IN); N=round(LEN/PITCH); STEP=(A1-A0)/N; SUB=26
def opening(u):   # u across one bay 0..1: height of the opening there, nought in a pier
    m=(u-.5)*PITCH; h=(PITCH-PIER)/2
    return 0 if abs(m)>=h else 15.5+math.sqrt(h*h-m*m)*1.35
face_v=[];ff=[];
def quad(a,b,c,d): k=len(face_v); face_v.extend((a,b,c,d)); ff.append((k,k+1,k+2,k+3))
ri,ro=R-IN-DEEP,R-IN
for b in range(N):
    us=[0,PIER/2/PITCH-1e-4]+[PIER/2/PITCH+(1-PIER/PITCH)*(.5-.5*math.cos(math.pi*k/SUB)) for k in range(SUB+1)]+[1-PIER/2/PITCH+1e-4,1]
    for u0,u1 in zip(us,us[1:]):
        a0,a1=A0+(b+u0)*STEP,A0+(b+u1)*STEP; pier=(u0+u1)/2<PIER/2/PITCH or (u0+u1)/2>1-PIER/2/PITCH
        h0,h1=(0,0) if pier else (opening(u0) or 15.5,opening(u1) or 15.5); z0,z1=FL-.3+h0,FL-.3+h1
        def crown(a): x,y,_=P(a,ro+3,0); return max(TOP+18,gh(x,y))+2
        prev0,prev1=z0,z1; c0,c1=crown(a0),crown(a1); M=14
        for m in range(1,M+1):
            q0,q1=z0+(c0-z0)*m/M,z1+(c1-z1)*m/M; lean=lambda z:max(0,z-FL-TOP)*.10
            quad(P(a0,ri+lean(prev0),prev0),P(a1,ri+lean(prev1),prev1),P(a1,ri+lean(q1),q1),P(a0,ri+lean(q0),q0)); prev0,prev1=q0,q1
        quad(P(a0,ri+lean(c0),c0),P(a1,ri+lean(c1),c1),P(a1,ro+16,c1-1),P(a0,ro+16,c0-1))
        quad(P(a0,ro,z0),P(a1,ro,z1),P(a1,ro,FL+TOP),P(a0,ro,FL+TOP))
        if not pier: quad(P(a0,ri,z0),P(a1,ri,z1),P(a1,ro,z1),P(a0,ro,z0))
    for u in (PIER/2/PITCH,1-PIER/2/PITCH):
        a=A0+(b+u)*STEP; quad(P(a,ri,FL-.3),P(a,ro,FL-.3),P(a,ro,FL+15.2),P(a,ri,FL+15.2))
for a in (A0,A1): quad(P(a,ri,FL-.3),P(a,ro,FL-.3),P(a,ro,FL+TOP),P(a,ri,FL+TOP))
for a in (A0,A1):   # the rock over each mouth
    pr=[(ri-.5,FL+TOP-3),(ro,FL+TOP-4)]+[(ro+(IN+OUT)*k/20,FL+TOP-4+6*math.sin(math.acos(1-k/10))) for k in range(1,21)]
    top=lambda q:max(TOP+18,gh(*P(a,q,0)[:2]))+3
    for (r0,z0),(r1,z1) in zip(pr,pr[1:]): quad(P(a,r0,z0),P(a,r1,z1),P(a,r1,top(r1)),P(a,r0,top(r0)))
    for k in range(8): r0,r1=R+OUT-.2+k*3,R+OUT+3+k*3; quad(P(a,r0,0),P(a,r1,0),P(a,r1,top(r1)),P(a,r0,top(r0)))
mesh('arcade',face_v,ff,CUT)
for a0,a1 in ((A0-9,A0+4),(A1-4,A1+7)):   # rock behind the seams at the two mouths
    q=[P(a0+(a1-a0)*k/12,R+30,z) for k in range(13) for z in (0,150)]; mesh('back',q,[(2*k,2*k+2,2*k+3,2*k+1) for k in range(12)],ROCK)
vv=[];vf=[];prof=[(ro,TOP-4)]+[(ro+(IN+OUT)*(.5-.5*math.cos(math.pi*k/20)),TOP-4+math.sin(math.pi*k/20)*6) for k in range(1,20)]+[(R+OUT,TOP-4),(R+OUT+.4,6),(R+OUT+.6,-.4)]
M=N*12
for i in range(M+1):
    a=A0+(A1-A0)*i/M; rib=.55 if (i%12) in (0,11,1) else 0
    for r,z in prof: d=rib if z>5 else rib*.8; c=R; vv.append(P(a,r-(d if r>c else -d),FL+z-(d if z>TOP-4 else 0)))
W=len(prof)
for i in range(M):
    for k in range(W-1): vf.append((i*W+k,i*W+k+1,(i+1)*W+k+1,(i+1)*W+k))
mesh('vault',vv,vf,CUT)
mesh('floor',[P(A0-1+(A1-A0+2)*i/80,r,FL-.06) for i in range(81) for r in (ri-1,R+OUT+1)],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(80)],CUT)
# ---- roads, kerbs, marks
def ribbon(n,p,off0,off1,z,m,on=lambda i:True,loop=False):
    v=[];f=[]
    for i,q in enumerate(p):
        a,b=p[max(0,i-1)],p[min(len(p)-1,i+1)]; dx,dy=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dy) or 1; nx,ny=-dy/l,dx/l
        o0,o1=(o(i) if callable(o) else o for o in (off0,off1)); h=z+rz(q[0],q[1])
        ang=math.degrees(math.atan2(-(q[1]-CY),q[0]-CX)); rr=math.hypot(q[0]-CX,q[1]-CY)
        if A0-14<ang<A1+14 and abs(rr-R)<14: h=z+FL
        v+= [(q[0]+nx*o0,q[1]+ny*o0,h),(q[0]+nx*o1,q[1]+ny*o1,h)]
        if i and on(i): f.append((2*i-2,2*i,2*i+1,2*i-1))
    mesh(n,v,f,m)
for k,(n,p) in enumerate(RO.items()):
    e=.012*k; ribbon(n,p,lambda i:-p[i][2]/2,lambda i:p[i][2]/2,.05+e,TAR)
    if n=='lap':
        for s in (-1,1): ribbon('line',p,lambda i:s*(p[i][2]/2-.5),lambda i:s*(p[i][2]/2-.28),.16,WHITE)
L=RO['lap']; hall=[i for i,q in enumerate(L) if abs(math.hypot(q[0]-CX,q[1]-CY)-R)<6 and A0-4<math.degrees(math.atan2(-(q[1]-CY),q[0]-CX))<A1+4]
arc=[(*P(A1+4-(A1-A0+8)*i/700,R,0)[:2],13.0) for i in range(701)]
for c,m in ((0,RED),(1,WHITE)): ribbon('kerb',arc,6.4,7.6,.2,m,lambda i:(i//3)%2==c)
for w,o,ph in ((.13,1.2,0),(.11,2.9,.1),(.12,-.8,.4),(.10,.9,.5),(.13,3.6,.9),(.10,-2.2,1.3)):
    g_=lambda i:o+1.5*math.sin(i/700*5+ph)+.25*math.sin(i/19+ph*7); ribbon('mark',arc,lambda i:g_(i)-w/2,lambda i:g_(i)+w/2,.14+ph*.004,RUB)
# ---- the needle in the skid circle
nx,ny=1125/1.5,-705/1.5; v=[];f=[]; NR,NZ=48,60
for k in range(NZ+1):
    t=k/NZ; z=FL-1+t*58
    for i in range(NR):
        a=2*math.pi*i/NR; r=(21*(1-t)**1.7+6.0*(1-t**6))*(1+.22*noise.noise((math.cos(a)*1.3,math.sin(a)*1.3,z*.05))+.10*noise.noise((math.cos(a)*3,math.sin(a)*3,z*.35)))+.5*noise.noise((0,0,z*.8)); v.append((nx+r*math.cos(a),ny+r*math.sin(a),z))
for k in range(NZ):
    for i in range(NR): f.append((k*NR+i,k*NR+(i+1)%NR,(k+1)*NR+(i+1)%NR,(k+1)*NR+i))
f.append(tuple(NZ*NR+i for i in range(NR))); mesh('needle',v,f,ROCK,False)
# ---- the car, ours, in a slide
PA=mat('paint',(.62,.05,.015),.28); PA.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=1; BL=mat('black',(.012,.012,.014),.22)
cp=CAR['p']; ci=CAR['i']; cv=[(cp[i],-cp[i+2],cp[i+1]) for i in range(0,len(cp),3)]; cf=[tuple(ci[i:i+3]) for i in range(0,len(ci),3)]
def car(a,off,slide,m=PA):
    o=mesh('car',cv,cf,m); o.data.materials.append(BL)
    for p in o.data.polygons: p.material_index=1 if CAR['e'][2*p.vertices[0]]>1 else 0
    o.location=P(a,R+off,FL+.12); # forward is -y in this mesh; travel runs toward smaller angles
    t=Vector(P(a-1,R,0))-Vector(P(a,R,0)); o.rotation_euler=(0,0,math.atan2(t.y,t.x)+math.pi/2+math.radians(slide)); return o
SM=bpy.data.materials.new('smoke'); SM.use_nodes=True; t=SM.node_tree; t.nodes.remove(t.nodes['Principled BSDF']); vo=t.nodes.new('ShaderNodeVolumePrincipled'); vo.inputs['Color'].default_value=(.95,.93,.9,1); t.links.new(vo.outputs[0],t.nodes['Material Output'].inputs['Volume'])
co=t.nodes.new('ShaderNodeTexCoord'); gr=t.nodes.new('ShaderNodeTexGradient'); gr.gradient_type='SPHERICAL'; t.links.new(co.outputs['Object'],gr.inputs[0]); ns=t.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=.9; ns.inputs['Detail'].default_value=6; ge=t.nodes.new('ShaderNodeNewGeometry'); t.links.new(ge.outputs['Position'],ns.inputs[0]); mr=t.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.42; mr.inputs[2].default_value=.75; t.links.new(ns.outputs[0],mr.inputs[0]); mu=t.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; t.links.new(gr.outputs[1],mu.inputs[0]); t.links.new(mr.outputs[0],mu.inputs[1]); m2=t.nodes.new('ShaderNodeMath'); m2.operation='MULTIPLY'; m2.inputs[1].default_value=.8; t.links.new(mu.outputs[0],m2.inputs[0]); t.links.new(m2.outputs[0],vo.inputs['Density'])
def smoke(a,off,s):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=P(a,R+off,FL+s[2]*.55)); o=bpy.context.object; o.scale=s; o.data.materials.append(SM); o.rotation_euler[2]=math.radians(90-a)
car(-3,-.5,-34)
for a,off,s in ((-1.6,1.0,(2.0,2.4,1.3)),(0.0,1.6,(3.2,3.0,1.9)),(2.0,1.9,(4.2,3.4,2.5))): smoke(a,off,s)
# ---- light and air
sun=bpy.data.lights.new('sun','SUN'); sun.energy=5.2; sun.angle=.0093; sun.color=(1,.80,.58); so=bpy.data.objects.new('sun',sun); S.collection.objects.link(so)
az=math.radians(222); el=math.radians(23); so.rotation_euler=Vector((-math.cos(az)*math.cos(el),-math.sin(az)*math.cos(el),-math.sin(el))).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; tc=w.node_tree.nodes.new('ShaderNodeTexCoord'); sx=w.node_tree.nodes.new('ShaderNodeSeparateXYZ'); rp=w.node_tree.nodes.new('ShaderNodeValToRGB'); w.node_tree.links.new(tc.outputs['Generated'],sx.inputs[0]); w.node_tree.links.new(sx.outputs[2],rp.inputs[0]); e=rp.color_ramp.elements; e[0].color=(.95,.62,.40,1); e[1].color=(.10,.24,.56,1); e[1].position=.75; q=e.new(.18); q.color=(.45,.52,.66,1); w.node_tree.links.new(rp.outputs[0],b.inputs[0]); b.inputs[1].default_value=.75
def cam(n,pos,at,lens):
    c=bpy.data.cameras.new(n); c.lens=lens; c.clip_end=4000; o=bpy.data.objects.new(n,c); S.collection.objects.link(o); o.location=pos; o.rotation_euler=(Vector(at)-Vector(pos)).to_track_quat('-Z','Y').to_euler(); return o
CAMS={'inside':cam('inside',P(4.2,R-3.4,FL+1.5),P(-14,R+1.5,FL+8.2),19),'outside':cam('outside',(nx-62,ny-118,FL+26),(CX+R*.70,CY+R*.30,FL+38),23)}
S.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences
for ty in ('OPTIX','CUDA'):
    try:
        pr.compute_device_type=ty; pr.get_devices(); [setattr(d,'use',d.type==ty) for d in pr.devices]; S.cycles.device='GPU'; break
    except Exception as x: print('no',ty,x)
S.cycles.samples=SAMPLES; S.cycles.use_denoising=True; S.cycles.max_bounces=8; S.cycles.diffuse_bounces=5; S.cycles.volume_step_rate=2
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=(-.25 if WHICH==['outside'] else .7)
S.render.resolution_x=1920; S.render.resolution_y=1080; S.render.resolution_percentage=PCT; S.render.image_settings.file_format='JPEG'; S.render.image_settings.quality=90
for n in WHICH: S.camera=CAMS[n]; S.render.filepath=D+'hall/'+n+'.jpg'; bpy.ops.render.render(write_still=True)
