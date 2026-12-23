# clay.py: a quick picture of nodes from a .glb. blender -b --factory-startup -P clay.py -- <glb> <out.png> <node,node,...> [azimuth deg] [elev deg] [gap m]
import bpy, sys, math
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:]; glb,out,names=a[0],a[1],a[2].split(','); az=float(a[3]) if len(a)>3 else -60; el=float(a[4]) if len(a)>4 else 18; gap=float(a[5]) if len(a)>5 else 1.5
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=glb); sc=bpy.context.scene
COL=dict(concrete=(.42,.34,.27),floor=(.35,.3,.25),glass=(.03,.05,.06),frame=(.06,.045,.035),timber=(.3,.19,.11),zinc=(.45,.45,.44),sail=(.02,.03,.06),hem=(.6,.52,.42),soil=(.1,.06,.035),leaf_a=(.13,.2,.07),leaf_b=(.28,.3,.14),warm=(.7,.42,.2),dark=(.02,.015,.012),masonry=(.5,.26,.15),plaster=(.52,.32,.2),rock=(.5,.23,.13),earth=(.45,.24,.14),hull=(.5,.5,.48),hullburnt=(.12,.1,.09),ribs=(.25,.24,.22),cells=(.35,.3,.25),core=(.04,.04,.045),glow=(.3,.9,1),paint=(.6,.33,.05),paint2=(.2,.3,.33),steel=(.25,.15,.1),canvas=(.5,.45,.35),rubber=(.03,.03,.03),lampglass=(1,.9,.7),mirror=(.7,.8,.9))
for m in bpy.data.materials:
    m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); p=t.nodes.new('ShaderNodeBsdfPrincipled'); v=t.nodes.new('ShaderNodeVertexColor'); v.layer_name='Color'; s=t.nodes.new('ShaderNodeSeparateColor'); mx=t.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1
    c=COL.get(m.name.split('.')[0],(1,0,1)); mx.inputs[6].default_value=(*c,1); t.links.new(v.outputs[0],s.inputs[0]); t.links.new(s.outputs[0],mx.inputs[7]); t.links.new(mx.outputs[2],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.15 if m.name.startswith(('glass','mirror')) else .8; t.links.new(p.outputs[0],o.inputs[0])
x=0; top=0; dep=0; keep=[]
for n in names:
    o=bpy.data.objects.get(n)
    if not o: print('CLAY no node',n); continue
    bb=[o.matrix_world@Vector(c) for c in o.bound_box]; lo=[min(p[i] for p in bb) for i in range(3)]; hi=[max(p[i] for p in bb) for i in range(3)]
    o.location.x+=x-lo[0]; x+=hi[0]-lo[0]+gap; top=max(top,hi[2]); dep=max(dep,hi[1]-lo[1]); keep.append(o)
for o in sc.objects: o.hide_render = o.type=='MESH' and o not in keep
w=x-gap; bpy.ops.mesh.primitive_plane_add(size=400,location=(w/2,0,-.02)); g=bpy.context.object; gm=bpy.data.materials.new('g'); gm.use_nodes=True; gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.42,.2,.11,1); g.data.materials.append(gm)
sc.render.engine='CYCLES'; pref=bpy.context.preferences.addons['cycles'].preferences
for k in ('OPTIX','CUDA'):
    pref.compute_device_type=k; pref.get_devices(); c=[d for d in pref.devices if d.type==k]
    for d in pref.devices: d.use=d.type==k
    if c: sc.cycles.device='GPU'; break
sc.cycles.samples=40; sc.cycles.use_denoising=True; sc.render.resolution_x,sc.render.resolution_y=1280,720; sc.view_settings.view_transform='AgX'
W=bpy.data.worlds.new('w'); sc.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.35,.45,.6,1); W.node_tree.nodes['Background'].inputs[1].default_value=.7
l=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')); l.data.energy=4; l.data.angle=.01; l.rotation_euler=(math.radians(62),0,math.radians(-35)); sc.collection.objects.link(l)
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.angle=math.radians(36); mid=Vector((w/2,0,top*.45)); r=max(w*.62/math.tan(math.radians(18)), top*1.0/math.tan(math.radians(11)))*.92+dep*.5
A,E=math.radians(az),math.radians(el); cam.location=mid+Vector((math.cos(A)*math.cos(E),math.sin(A)*math.cos(E),math.sin(E)))*r; cam.rotation_euler=(mid-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.clip_end=2000
sc.render.filepath=out; bpy.ops.render.render(write_still=True); print('CLAY',out)
