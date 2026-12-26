// Opens index.html in WebKit (the engine of Safari, macOS only) and in Chrome (if it is there), and compares its pictures with those of Node.
//   node scripts/check_page.mjs [NAME]     NAME is also asked live from GitHub, in WebKit, without a token
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { drawer } from '../src/drawer.js';
import { NAMES } from './build_gallery_names.mjs';
import { chrome, webkit } from './browsers.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)), hash = s => createHash('sha256').update(s).digest('hex');
const right = NAMES.map(n => hash(drawer(JSON.parse(readFileSync(`${root}gallery/${n}.json`)), {}).svg));
const CODE = `
  const hashes = [], say = () => document.getElementById('say').textContent, real = window.fetch; let calls = 0;
  for (const n of ${JSON.stringify(NAMES)}) { await beetles.open(n, { move: false }); const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(beetles.svg())); hashes.push([...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('')); }
  document.querySelectorAll('.beetle')[2].dispatchEvent(new MouseEvent('mouseenter'));
  const card = document.querySelector('#card h3').textContent, third = document.querySelectorAll('.beetle')[2].getAttribute('aria-label'), png = await beetles.png(2), tabs = document.querySelectorAll('.beetle[tabindex]').length;
  // A typed name must ask GitHub, also when it is in the gallery. Here GitHub is played by the test: first it fails, then it answers.
  window.fetch = async () => { calls++; throw new TypeError('offline'); };
  await beetles.open('${NAMES[0]}', { typed: true, move: false }); const failed = say(), old = document.querySelectorAll('.beetle').length;
  window.fetch = async () => { calls++; return new Response(JSON.stringify({ total_count: 1, items: [{ name: 'fresh', stargazers_count: 1, created_at: '2026-01-01T00:00:00Z', owner: { login: '${NAMES[0]}' } }] })); };
  await beetles.open('${NAMES[0]}', { typed: true, move: false }); const fresh = say(), now = document.querySelectorAll('.beetle').length;
  window.fetch = real; sessionStorage.clear();
  return JSON.stringify({ hashes, card, third, png: [png.type, png.size], tabs, calls, failed, old, fresh, now });`;

function judge(engine, text) {
  if (text === null) return;
  let a; try { a = JSON.parse(text); } catch { console.log(`${engine}: ${text.slice(0, 300)}`); process.exitCode = 1; return; }
  const same = right.filter((h, i) => h === a.hashes[i]).length, point = (ok, words) => { console.log(`${engine}: ${ok ? 'ok ' : 'NOT ok '} ${words}`); if (!ok) process.exitCode = 1; };
  point(same === NAMES.length, `${same} of ${NAMES.length} drawers are the same as in Node, byte for byte`);
  point(a.third.startsWith(a.card + ','), `pointing at a beetle changes the card (${a.card})`);
  point(a.png[0] === 'image/png' && a.png[1] > 1e5, `the PNG has ${a.png[1]} bytes`);
  point(a.tabs > 0, `${a.tabs} beetles can be reached with the tab key`);
  point(a.calls === 2 && a.old > 1 && /saved copy/.test(a.failed), `no answer from GitHub for a typed gallery name: "${a.failed}"`);
  point(a.now === 1, `an answer from GitHub for a typed gallery name replaces the saved copy: "${a.fresh}"`);
}

const shot = webkit(), run = js => execFileSync(shot, ['1280', '900', '1', root + 'index.html', root + 'build/check.png', '--js', js], { encoding: 'utf8', maxBuffer: 1e9 }).trim();
if (shot) judge('WebKit', run(CODE));
judge('Chrome', chrome(readFileSync(root + 'index.html', 'utf8'), CODE));
if (shot && process.argv[2]) console.log(run(`const t = performance.now(); await beetles.open(${JSON.stringify(process.argv[2])}, { typed: true, move: false }); return document.getElementById('say').textContent + ' ' + Math.round(performance.now() - t) + ' ms';`));
