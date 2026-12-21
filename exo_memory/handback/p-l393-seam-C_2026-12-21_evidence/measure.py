"""Read the planted gap back from a saved .blend (Blender batch, open with the file).
For every pair of mesh objects: the smallest distance from any vertex of one to the other's
surface (both directions, world space, evaluated meshes), and whether the two overlap.
This is the measurement; the build script's --gap is only its parameter.
Prints one @@JSON@@ line.
"""
import itertools
import json

import bpy
from mathutils.bvhtree import BVHTree

MARK = "@@JSON@@"


def world(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    eo = ob.evaluated_get(dg)
    me = eo.to_mesh()
    vs = [ob.matrix_world @ v.co for v in me.vertices]
    polys = [tuple(p.vertices) for p in me.polygons]
    eo.to_mesh_clear()
    return vs, polys


def main():
    obs = sorted((o for o in bpy.context.scene.objects if o.type == "MESH"), key=lambda o: o.name)
    data = {o.name: world(o) for o in obs}
    trees = {n: BVHTree.FromPolygons(vs, ps, epsilon=0.0) for n, (vs, ps) in data.items()}
    pairs = []
    for a, b in itertools.combinations(data, 2):
        d = min(min(trees[b].find_nearest(v)[3] for v in data[a][0]),
                min(trees[a].find_nearest(v)[3] for v in data[b][0]))
        pairs.append({"a": a, "b": b, "min_gap_m": round(d, 6), "overlap_tris": len(trees[a].overlap(trees[b]))})
    bbox = {}
    for n, (vs, _) in data.items():
        bbox[n] = {"min": [round(min(v[i] for v in vs), 6) for i in range(3)],
                   "max": [round(max(v[i] for v in vs), 6) for i in range(3)]}
    print(MARK + json.dumps({"ok": True, "file": bpy.data.filepath, "pairs": pairs, "bbox": bbox},
                            separators=(",", ":")), flush=True)


main()
