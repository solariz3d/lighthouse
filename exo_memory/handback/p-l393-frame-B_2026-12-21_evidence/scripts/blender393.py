# blender393.py: blender -b --factory-startup --python blender393.py -- <world_frame.json> <out_dir>
# (B, L393 frame node) 1) lists the colour management this Blender offers; 2) places the JSON's Blender-frame points as empties and its poses
# as cameras, exports one Y-up glb, so a reader can check the glb against the hub's own frame (check393.mjs). Writes nothing else.
import bpy, sys, json, os, math
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
src, outd = argv[0], argv[1]
W = json.load(open(src, encoding='utf-8'))
sc = bpy.context.scene
vs = sc.view_settings
cm = os.path.join(os.path.dirname(bpy.app.binary_path), bpy.app.version_string[:3], 'datafiles', 'colormanagement', 'config.ocio')
cfg = open(cm, encoding='utf-8').read().splitlines()
ocio_displays, inside = [], False
for ln in cfg:
    if ln.startswith('displays:'):
        inside = True; continue
    if inside:
        if ln and not ln.startswith(' '):
            break
        if ln.startswith('  ') and not ln.startswith('   ') and ln.strip().endswith(':'):
            ocio_displays.append(ln.strip()[:-1])
rep = {'blender': bpy.app.version_string,
       'unit_system': sc.unit_settings.system, 'scale_length': sc.unit_settings.scale_length,
       'displays_enum_headless': [i.identifier for i in sc.display_settings.bl_rna.properties['display_device'].enum_items],
       'config_ocio': cm, 'displays': ocio_displays,
       'display_now': sc.display_settings.display_device}
per = {}
for d in rep['displays']:
    try:
        sc.display_settings.display_device = d
    except TypeError as e:
        per[d] = 'cannot be set: %s' % e
        continue
    per[d] = {'views': [i.identifier for i in vs.bl_rna.properties['view_transform'].enum_items],
              'looks_by_view': {}}
    for v in per[d]['views']:
        try:
            vs.view_transform = v
            per[d]['looks_by_view'][v] = [i.identifier for i in vs.bl_rna.properties['look'].enum_items]
        except Exception as e:
            per[d]['looks_by_view'][v] = 'error: %s' % e
rep['per_display'] = per
sc.display_settings.display_device = rep['display_now']
rep['ocio_config_dir'] = os.path.join(os.path.dirname(bpy.app.binary_path), bpy.app.version_string[:3], 'datafiles', 'colormanagement')

# clear the factory scene
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
made = []
ringL = [r for r in W['ring']['by_N'] if r['N'] == W['ring']['N_on_L']][0]
for s in ringL['slots'][:2]:
    e = bpy.data.objects.new('slot%02d' % s['i'], None)
    e.location = Vector(s['centre']['blender'])
    e.rotation_euler = (0.0, 0.0, math.radians(s['heading_deg_blender_Z']))
    sc.collection.objects.link(e)
    made.append(e.name)
def cam(name, pose, vfov):
    cd = bpy.data.cameras.new(name)
    cd.sensor_fit = 'VERTICAL'
    cd.angle_y = math.radians(vfov)
    o = bpy.data.objects.new(name, cd)
    o.location = Vector(pose['pos']['blender'])
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Vector(pose['dir']['blender']).to_track_quat('-Z', 'Y')
    sc.collection.objects.link(o)
    o.rotation_mode = 'XYZ'
    made.append(name)
    return {'name': name, 'location': list(o.location), 'rotation_euler_deg': [math.degrees(a) for a in o.rotation_euler], 'angle_y_deg': vfov, 'sensor_fit': 'VERTICAL'}
cams = []
for sh in W['idle']['base_b7b840924']:
    if sh['shot'] in (1, 5, 9):
        cams.append(cam('idle%02d_u0' % sh['shot'], sh['ends'][0], sh['ends'][0]['vfov_deg']))
gp = W['ground_pose']
cams.append(cam('ground', gp, gp['vfov_deg']))
rep['cameras'] = cams
rep['objects'] = made
glb = os.path.join(outd, 'frame393.glb')
bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_yup=True, export_cameras=True, use_selection=False)
rep['glb'] = glb
json.dump(rep, open(os.path.join(outd, 'blender393.json'), 'w', encoding='utf-8'), indent=1)
print('BLENDER393 OK', glb)
