"""The three-piece deck case (Blender batch): two road tiles side by side in X and one wall that touches both.
Names the way A's measure.js reads them (src/export/markers.js isDrivable; measure.js:38 classOf):
  1ROAD_tile_a, 1ROAD_tile_b  road surfaces;  1WALL_*  a wall.
Shapes (--shape):
  sheet  tiles are flat top sheets (A's convention: a road is the surface driven on). Tile A x 0..4, tile B x 4+gap..8, y 0..4, z 0.
         The wall is one mesh, 1WALL_rim: a 1 m sheet standing on the deck's whole outline, so the welded deck has no unwalled edge.
         The crack is planted by tile B's near edge starting `gap` further on (in plan).
  step   as sheet, with tile B whole (x 4..8) and raised by `gap` in Z: the crack planted as a step, not in plan.
  line   as sheet, but the wall is one straight 8 m sheet on the +Y edge only (the tools case's one wall), the other sides open.
  box    the tools node's literal case (c-l393-tools-ev/build_pair.py 'deck'): closed 4 x 4 x 0.5 m boxes, tile B moved out by `gap`
         in X, one 8 x 0.5 x 3 m box wall beside both at y = 4.
Saves --blend and exports --glb with A's own export call (build_testpiece.py:286-289). Prints one @@JSON@@ line.
The gap here is only the parameter; the figures are read back from the saved .blend (measure.py) and the .glb (judge.cjs).
"""
import argparse
import json
import sys

import bmesh
import bpy

MARK = "@@JSON@@"


def mesh_obj(name, verts, faces, mat):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def sheet(name, x0, x1, y0, y1, z, mat):
    return mesh_obj(name, [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2), (0, 2, 3)], mat)


def wall_strip(name, pts, h, mat):
    """Vertical sheets from z 0 to h along the polyline pts (closed when the last point is the first)."""
    closed = pts[0] == pts[-1]
    ring = pts[:-1] if closed else pts
    n = len(ring)
    verts = [(x, y, 0.0) for x, y in ring] + [(x, y, h) for x, y in ring]
    faces = []
    for i in range(n if closed else n - 1):
        j = (i + 1) % n
        faces += [(i, j, n + j), (i, n + j, n + i)]
    return mesh_obj(name, verts, faces, mat)


def box(name, size, loc, mat):
    sx, sy, sz = size
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:  # corner pivot, as build_pair.py
        v.co.x = (v.co.x + 0.5) * sx
        v.co.y = (v.co.y + 0.5) * sy
        v.co.z = (v.co.z + 0.5) * sz
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    ob.location = loc
    bpy.context.scene.collection.objects.link(ob)
    return ob


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--shape", required=True, choices=["sheet", "step", "line", "box"])
    p.add_argument("--gap", type=float, required=True)
    p.add_argument("--blend", required=True)
    p.add_argument("--glb", required=True)
    a = p.parse_args(argv)
    if not (0 <= a.gap < 1):
        raise SystemExit("gap must be in [0, 1) m")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mat = bpy.data.materials.new("M_Grey")
    g = a.gap
    if a.shape == "box":
        obs = [box("1ROAD_tile_a", (4, 4, 0.5), (0, 0, 0), mat),
               box("1ROAD_tile_b", (4, 4, 0.5), (4 + g, 0, 0), mat),
               box("1WALL_side", (8, 0.5, 3), (0, 4, 0), mat)]
    else:
        bx0, bz = (4.0, g) if a.shape == "step" else (4.0 + g, 0.0)
        obs = [sheet("1ROAD_tile_a", 0, 4, 0, 4, 0, mat), sheet("1ROAD_tile_b", bx0, 8, 0, 4, bz, mat)]
        if a.shape == "line":
            obs.append(wall_strip("1WALL_side", [(0.0, 4.0), (8.0, 4.0)], 1.0, mat))
        else:
            obs.append(wall_strip("1WALL_rim", [(0.0, 0.0), (8.0, 0.0), (8.0, 4.0), (0.0, 4.0), (0.0, 0.0)], 1.0, mat))
    bpy.context.view_layer.update()
    saved = bpy.ops.wm.save_as_mainfile(filepath=a.blend)
    out = bpy.ops.export_scene.gltf(
        filepath=a.glb, export_format='GLB', export_yup=True, use_selection=False, export_apply=False,
        export_texcoords=True, export_normals=True, export_materials='EXPORT',
        export_animations=False, export_cameras=False, export_lights=False, export_extras=False)
    print(MARK + json.dumps({"ok": saved == {"FINISHED"} and out == {"FINISHED"}, "shape": a.shape, "gap_param_m": g,
                             "blend": a.blend, "glb": a.glb, "objects": [o.name for o in obs]}, separators=(",", ":")), flush=True)


main()
