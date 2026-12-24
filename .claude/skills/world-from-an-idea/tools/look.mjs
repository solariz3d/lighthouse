// a page as a picture: node look.mjs <page.html> <out.png> : opens the page in a headless browser and saves the whole page. Not run in the check of 2026-12-24.
// From the librarian's map tools of 2026-12-24 (rough, made for one world). It reads only: nothing in the builder is changed; it writes only the output file named on its command line.
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url'; import fs from 'node:fs';
if (!process.env.PUPPETEER_FROM || !process.env.BROWSER || !process.argv[3]) { console.error("usage: PUPPETEER_FROM=<a folder where puppeteer-core is installed> BROWSER=<chrome or edge program> node look.mjs <page.html> <out.png>"); process.exit(1); }
const puppeteer = createRequire(process.env.PUPPETEER_FROM.replace(/[\\/]*$/, '/'))('puppeteer-core');
const exe = process.env.BROWSER;
const b = await puppeteer.launch({ executablePath: exe, headless: true, args: ['--mute-audio', '--window-name=zz-headless-test', '--allow-file-access-from-files'] });
try { const p = await b.newPage(); await p.setViewport({ width: 1500, height: 900 }); await p.goto(pathToFileURL(process.argv[2]).href, { waitUntil: 'load', timeout: 30000 }); await p.screenshot({ path: process.argv[3], fullPage: true }); } finally { await b.close(); }
