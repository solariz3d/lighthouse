# Map: the trees get real bark and leaves (librarian, D, 2026-12-26 13:5x)

HIS, 13:48, in the hub on the build of 13:43: "the trees need a far better more resolute texture"
**What he will see:** walking or flying up to a tree in the hub, bark with its cracks and fibres and leaves with veins and an edge, sharp from an arm's length.
Read as: the trees in and round the hub first, the palms with them, then the ones outside by the same means. He named no tree; no picture came with it.

## READ FIRST
His words above. Photographs of real ones, opened before anything is drawn: the bark and leaf from near of the kinds that stand there. In the code: `app/home/world/hub/materials.js:50`, `hub/garden.js`, `hub/garden_leaf.js`, the palms under `areas/`. Research: none in `research/INDEX.md` on bark or leaves (searched "tree, palm, bark, foliage").

## Checked
- **There is no bark picture at all.** `barkMat` is one brown times one coarse noise (`mx_noise_float` at 9 waves a metre across, 3 along). It cannot be sharp at any resolution: nothing is in it. Every trunk and branch of the hub's garden wears it (`garden.js:153`).
- The leaves are cut to their outline in the shader (`garden_leaf.js:9`); no leaf picture found by name in the assets. How much is in them from near: not looked at.
- No limit of picture size is in the way, for there is no picture.

## The standard way
Bark: a tiling photograph-like picture with colour, relief and roughness, laid round the trunk along its length, at some 1,000 points a metre and more; the relief is what the eye reads. Leaves: a small sheet of whole leaves with veins, light coming through them. Pictures of our own making or with a licence that allows it, named in the changelog's own words.

## Minds
- The assets folder has a cap (`tools/hub-assets.cjs`); look how much is left first.
- Compressed (BC7) with its levels ready-made, sent in bands as the other pictures are: the opening must not get a stop from it. It may come in after the hub shows only if he cannot see it change.
- One material for all trunks, as now: no more draws.
- By night and in the far copies the same colour as before, or the far trees change as he comes near.

## Out first
One tree of the hub, near, old beside new beside a photograph, noon. To him, before the others are done.
**Wrong if** he comes up to a tree and it still looks painted; or the opening is longer for it.
SOURCES: exo_memory/research/INDEX.md
