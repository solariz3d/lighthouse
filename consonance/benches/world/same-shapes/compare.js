'use strict';
/** two lists of [name, corners, digest]: many meshes may go by one name, in any order, so each name's digests are matched as a heap. -> { same, other: [text], only: [text] } */
function compare(a, b) {
  const heap = (l) => { const m = new Map(); for (const [n, c, d] of l) { if (!m.has(n)) m.set(n, []); m.get(n).push(`${c} corners ${d}`); } return m; }, A = heap(a), B = heap(b), other = [], only = []; let same = 0;
  for (const n of new Set([...A.keys(), ...B.keys()])) { const x = [...(A.get(n) || [])], y = [...(B.get(n) || [])], rest = []; for (const d of x) { const i = y.indexOf(d); if (i < 0) rest.push(d); else { y.splice(i, 1); same++; } }
    const both = Math.min(rest.length, y.length); for (let i = 0; i < both; i++) other.push(`differs: ${n} (${rest[i]} / ${y[i]})`); for (const d of rest.slice(both)) only.push(`only in the first: ${n} (${d})`); for (const d of y.slice(both)) only.push(`only in the later: ${n} (${d})`); }
  return { same, other, only };
}
module.exports = { compare };
