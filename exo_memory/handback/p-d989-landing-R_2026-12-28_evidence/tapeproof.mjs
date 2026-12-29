// what the tape hands the disk when the maker empties its value before the end, as areas/dam does
import { pathToFileURL } from 'node:url';
const { openTapes } = await import(pathToFileURL(process.argv[2] + '/app/home/world/kept/tape.js').href);
for (const empties of [false, true]) { const wrote = [], port = { postMessage(o) { if (o.q) wrote.push(structuredClone(o.q)); if (o.id !== undefined) queueMicrotask(() => port.onmessage({ data: { id: o.id, ok: true, key: 'k', parts: null } })); } };
  const t = await openTapes({ ask: port }).open('dam', []), { marks } = await t.value(async () => ({ marks: { data: new Uint8Array(16), w: 2, h: 2 }, dice: 0 })); if (empties) marks.data = null; await t.end();
  const kept = wrote.flatMap((q) => q.values)[0].value.marks.data; console.log(empties ? 'emptied before the end:' : 'left alone:', kept === null ? 'NULL goes to the disk' : `${kept.length} bytes go to the disk`); }
