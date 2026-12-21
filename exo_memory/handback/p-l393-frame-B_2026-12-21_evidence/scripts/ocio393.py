# ocio393.py: blender -b --factory-startup --python-exit-code 1 --python ocio393.py -- <out.json>
# (B, L393 frame node) scene-linear Rec.709 values through Blender 5.3.1's own OCIO config (display sRGB, each view), against three r187's
# acesFilmicToneMapping (three.tsl.js:32527-32570, transcribed below) then the sRGB OETF. Exposure offsets in stops are applied before the view,
# as Blender's Film > Exposure does. Prints the worst and mean difference in 8-bit display code values per view and offset.
import sys, os, json, math, bpy
import PyOpenColorIO as OCIO
out = sys.argv[sys.argv.index('--') + 1]
cm = os.path.join(os.path.dirname(bpy.app.binary_path), bpy.app.version_string[:3], 'datafiles', 'colormanagement', 'config.ocio')
cfg = OCIO.Config.CreateFromFile(cm)
def three_aces(c, exposure=1.0):
    c = [x * exposure / 0.6 for x in c]
    M1 = [[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]]
    M2 = [[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]]
    mul = lambda M, v: [sum(M[r][k] * v[k] for k in range(3)) for r in range(3)]
    c = mul(M1, c)
    c = [(x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081) for x in c]
    c = mul(M2, c)
    c = [min(1.0, max(0.0, x)) for x in c]
    return [12.92 * x if x <= 0.0031308 else 1.055 * x ** (1 / 2.4) - 0.055 for x in c]
greys = [0.0, 0.005, 0.01, 0.02, 0.045, 0.09, 0.18, 0.36, 0.72, 1.0, 1.5, 2.5, 4.0, 8.0, 16.0]
cols = [[0.8, 0.1, 0.05], [0.05, 0.4, 0.1], [0.05, 0.1, 0.8], [0.9, 0.7, 0.4], [0.3, 0.3, 0.32], [2.0, 1.2, 0.5], [0.12, 0.25, 0.6]]
samples = [[g, g, g] for g in greys] + cols
rep = {'config': cm, 'blender': bpy.app.version_string, 'samples': samples, 'views': {}}
for view in ['ACES 1.3', 'ACES 2.0', 'Filmic', 'AgX', 'Khronos PBR Neutral', 'Standard']:
    rep['views'][view] = {}
    for stops in [0.0, math.log2(1 / 0.6)]:
        t = OCIO.DisplayViewTransform(src=OCIO.ROLE_SCENE_LINEAR, display='sRGB', view=view)
        p = cfg.getProcessor(t).getDefaultCPUProcessor()
        diffs, rows = [], []
        for s in samples:
            v = [x * 2 ** stops for x in s]
            b = list(p.applyRGB(v))
            h = three_aces(s)
            d = max(abs(b[k] - h[k]) for k in range(3)) * 255
            diffs.append(d); rows.append({'in': s, 'blender': [round(x, 4) for x in b], 'three': [round(x, 4) for x in h], 'max_8bit': round(d, 2)})
        rep['views'][view]['%+.3f' % stops] = {'worst_8bit': round(max(diffs), 2), 'mean_8bit': round(sum(diffs) / len(diffs), 2),
                                               'grey_018': rows[greys.index(0.18)], 'rows': rows}
json.dump(rep, open(out, 'w', encoding='utf-8'), indent=1)
for v, d in rep['views'].items():
    print('OCIO393', v, ' | '.join('%s stops: worst %.2f mean %.2f (0.18 -> blender %.4f, three %.4f)' % (k, x['worst_8bit'], x['mean_8bit'], x['grey_018']['blender'][0], x['grey_018']['three'][0]) for k, x in d.items()))
