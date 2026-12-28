# L412: why the whole write ended at 06:18, and the one line (librarian, 06:2x)

`worldshapes.js`:178 `shiftOf`: `from` is undefined (T-180 ce5d4448, `r-l412-out/whole.log`, end). All the parts are written and kept; only the join is left.

**Cause, read in the code, not run:** a shape's own paint is that of its first group (`paint: g.of[0].paint`). The picture places (`s.cells`, in `scene`, :165) are asked only for the paints its COPIES wear. When every copy of that first group stands in the soft dark (`open < W.sky`, left written out), no copy wears the shape's own paint, so its place is never asked, and the first copy with another paint falls on it. f5500900 made it likelier: more groups now share one shape. A test on a small world does not meet it.

**The line, in `scene` (:165):** ask for the shape's own paint as well: go over `[s.paint, ...s.copies.map((c) => c[11])]` in place of the copies' paints alone. The mesh wears `s.paint`, so the shift is then from what it wears to what the copy wears, which is what the row means.
**Its test, red first:** one shape, two groups of two paints, the first group all in the soft dark: `lists()` stands and the shift is not nought.
Then the same command again; it carries on from the parts. Watch the ground: whether it is written a third time.

FILES: `src/export/worldshapes.js` · `test/export_worldshapes.test.js`
Wrong if: it falls at the same line with that paint asked for.
