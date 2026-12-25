// the browser's worker, as far as made_worker.js asks for it: self, fetch of a file, and the storage's folder on this disk
import fs from 'fs'; import path from 'path'; import { parentPort, workerData } from 'worker_threads'; import { fileURLToPath } from 'url';
const { url, dir } = workerData, none = () => Object.assign(new Error('none'), { name: 'NotFoundError' });
const folder = (d) => ({ getDirectoryHandle: async (n) => { fs.mkdirSync(path.join(d, n), { recursive: true }); return folder(path.join(d, n)); }, removeEntry: async (n) => fs.rmSync(path.join(d, n)), getFileHandle: async (n, { create } = {}) => { const f = path.join(d, n); if (!fs.existsSync(f)) { if (!create) throw none(); fs.writeFileSync(f, ''); }
  return { getFile: async () => fs.openAsBlob(f), createWritable: async () => { const h = fs.openSync(`${f}.part`, 'w'); return { write: async (b) => { fs.writeSync(h, b); }, close: async () => { fs.closeSync(h); fs.renameSync(`${f}.part`, f); }, abort: async () => { fs.closeSync(h); fs.rmSync(`${f}.part`); } }; } }; } });
Object.defineProperty(globalThis, 'navigator', { value: { storage: { getDirectory: async () => folder(dir) } }, configurable: true });
globalThis.fetch = async (u) => { const f = fileURLToPath(String(u)); return fs.existsSync(f) ? new Response(fs.readFileSync(f)) : new Response(null, { status: 404 }); };
const early = []; globalThis.self = { postMessage: (m, l) => parentPort.postMessage(m, l), set onmessage(f) { this.f = f; for (const data of early.splice(0)) f({ data }); } }; parentPort.on('message', (data) => (self.f ? self.f({ data }) : early.push(data)));
await import(url);
