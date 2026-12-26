// Draws assets/hero.png, assets/social-preview.png and the film assets/demo.gif from the saved facts in gallery/.
//   node scripts/art.mjs [hero|social|film]      macOS only (WebKit takes the pictures); the film needs ffmpeg
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { drawer, explain } from '../src/drawer.js';
import { write, widthOf } from '../src/font.js';
import { SAMPLES, SAMPLE_DAY } from '../src/samples.js';
import { webkit } from './browsers.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)), tmp = mkdtempSync(join(tmpdir(), 'beetles-')), shot = webkit(), want = process.argv[2];
if (!shot) process.exit(1);
// The accounts in the pictures are groups, not people. Change them here.
const HERO = 'nasa', FILM = 'nasa', ZOOM = 'openmct', THREE = ['rust-lang', 'nasa', 'Homebrew'];
const facts = n => JSON.parse(readFileSync(join(root, `gallery/${n}.json`), 'utf8')), size = svg => svg.match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number);
const photo = (w, h, scale, list, wait = 0.4) => { for (let i = 0; i < list.length; i += 40) execFileSync(shot, [w, h, scale, ...list.slice(i, i + 40).flat(), '--wait', String(wait)].map(String), { stdio: 'inherit' }); };
const place = (svg, x, y, w) => svg.replace(/^<svg /, `<svg x="${x}" y="${y}" `).replace(/ width="\d+" height="\d+" role/, ` width="${w}" height="${w * size(svg)[1] / size(svg)[0]}" role`);
const ink = (t, x, y, s, { colour = '#33261a', w = s * 0.15, align = 0 } = {}) => `<path d="${write(t, x, y, s, { align, slant: 0.06 })}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const sheet = (w, h, body, view = `0 0 ${w} ${h}`) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" width="${w}" height="${h}">${body}</svg>`;
const paper = (x, y, w, h, turn = 0) => `<g transform="rotate(${turn} ${x} ${y})"><rect x="${x + 5}" y="${y + 8}" width="${w}" height="${h}" fill="#08110d" fill-opacity=".45"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fbf5e4"/></g>`;
const WALL = '<defs><radialGradient id="wall" cx=".25" cy="0" r="1.1"><stop offset="0" stop-color="#2f4639"/><stop offset="1" stop-color="#17251e"/></radialGradient></defs>';

if (!want || want === 'hero') {
  const { svg } = drawer(facts(HERO), { max: 24 }), [w, h] = size(svg), f = join(tmp, 'hero.svg'); writeFileSync(f, svg);
  photo(w, h, 1, [[f, join(root, 'assets/hero.png')]]);
}
if (!want || want === 'social') {
  const left = drawer(facts(HERO), { max: 24, id: 'l' }).svg, body = `${WALL}<rect width="1280" height="640" fill="url(#wall)"/>${place(left, 590, 40, 860)}${paper(56, 150, 560, 330, -1.2)}`
    + `<g transform="rotate(-1.2 56 150)">${ink('repo-beetles', 92, 240, 40, { w: 6 })}${ink('Every repo you own is a beetle,', 94, 312, 16)}${ink('pinned in a museum drawer.', 94, 352, 16)}${ink('Type a GitHub name. Free, MIT.', 94, 432, 13, { colour: '#6d5637' })}</g>`;
  const f = join(tmp, 'social.svg'); writeFileSync(f, sheet(1280, 640, body)); photo(1280, 640, 1, [[f, join(root, 'assets/social-preview.png')]]);
}
if (!want || want === 'film') film();

function film() {
  const FPS = 12, account = facts(FILM), { svg, beetles } = drawer(account, { max: 12 }), [W, H] = size(svg), n = beetles.length, star = beetles.findIndex(b => b.facts.name === ZOOM), frames = [];
  const wood = svg.match(/<defs>(.*?)<\/defs>/s)[0], ease = t => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3, fmt = v => v.toLocaleString('en-US');
  const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''), order = [...svg.matchAll(/class="beetle" data-i="(\d+)" transform="translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+) ([\d.]+)\)"/g)].map(m => m.slice(1).map(Number));
  const add = (body, seconds = 1 / FPS, view) => frames.push([sheet(W, H, body, view), seconds]);
  const at = H - 46;   // middle of the plate in the drawer
  // The front of the closed drawer. It covers everything, then slides down.
  const front = (text, down) => {
    let grain = ''; for (let i = 0; i < H / 9; i++) grain += `M0,${i * 9 + 3}C${W * 0.3},${i * 9 + Math.sin(i * 7) * 6} ${W * 0.6},${i * 9 + 6 + Math.cos(i * 5) * 6} ${W},${i * 9 + 3}`;
    const pw = Math.max(620, widthOf(text, 44) + 160), y = H * 0.44, knob = x => `<circle cx="${x + 6}" cy="${H * 0.8 + 10}" r="44" fill="#000" fill-opacity=".4"/><circle cx="${x}" cy="${H * 0.8}" r="42" fill="url(#b_knob)" stroke="#4a3208" stroke-width="2"/>`;
    return `<g transform="translate(0 ${down})"><rect y="-30" width="${W}" height="30" fill="#000" fill-opacity=".25"/><rect width="${W}" height="${H + 60}" fill="url(#b_wood)"/><path d="${grain}" fill="none" stroke="#2a1306" stroke-opacity=".34" stroke-width="2"/><rect x="34" y="34" width="${W - 68}" height="${H - 68}" fill="none" stroke="#1f0d04" stroke-opacity=".7" stroke-width="4"/><rect x="38" y="38" width="${W - 76}" height="${H - 76}" fill="none" stroke="#e0a870" stroke-opacity=".3" stroke-width="2"/>`
      + `<rect x="${W / 2 - pw / 2 + 6}" y="${y - 84}" width="${pw}" height="160" rx="14" fill="#000" fill-opacity=".45"/><rect x="${W / 2 - pw / 2}" y="${y - 92}" width="${pw}" height="160" rx="14" fill="url(#b_brass)" stroke="#4a3208" stroke-width="2"/><rect x="${W / 2 - pw / 2 + 11}" y="${y - 81}" width="${pw - 22}" height="138" rx="8" fill="none" stroke="#5f430f" stroke-opacity=".6" stroke-width="2"/>${ink(text, W / 2, y + 12, 44, { colour: '#3a2605', w: 6.4, align: 0.5 })}${knob(W * 0.32)}${knob(W * 0.68)}</g>`;
  };
  add(wood + front('repo-beetles', 0), 1.3);
  for (let i = 0; i <= FILM.length; i++) add(wood + front(FILM.slice(0, i) + (i < FILM.length ? '_' : ''), 0), i === FILM.length ? 0.6 : 0.2);
  const landing = t => inner.replace(/(<g class="beetle" data-i="\d+" transform="[^"]+">)(<title>.*?<\/title>)<g class="in">/g, (all, g, title) => { const k = landing.i++, q = ease((t - k * 0.2) / 0.34); return `${g}<g class="in" opacity="${Math.min(1, q * 1.6).toFixed(2)}" transform="translate(0 ${(-90 * (1 - q)).toFixed(1)}) scale(${(1 + 0.25 * (1 - q)).toFixed(3)})">`; });
  for (let i = 1; i <= 9; i++) { landing.i = 0; add(landing(-1) + front(FILM, H * ease(i / 9) * 1.06)); }
  for (let t = 0; t <= n * 0.2 + 0.3; t += 1 / FPS) { landing.i = 0; add(landing(t)); }
  add(inner, 0.7);
  // Look closely at one beetle.
  const [, x, y, sx, sy] = order.find(o => o[0] === star), g = beetles[star], zw = 520, zh = zw * H / W, to = [x - 175, y - 205], f = g.facts;
  const line = (px, py, ty, big, small) => { const ax = x + px * sx, ay = y + py * sy, tx = x + 150; return `<path d="M${ax},${ay}L${tx - 12},${ty - 6}" stroke="#b3171c" stroke-width="1.6"/><circle cx="${ax}" cy="${ay}" r="3" fill="none" stroke="#b3171c" stroke-width="1.6"/><rect x="${tx - 12}" y="${ty - 25}" width="190" height="42" fill="#fbf5e4" stroke="#b9a57f"/>${ink(big, tx - 2, ty - 6, 9, { w: 1.5 })}${ink(small, tx - 2, ty + 10, 7, { w: 1, colour: '#6d5637' })}`; };
  const side = `<rect x="${x + 128}" y="${y - 400}" width="700" height="1000" fill="#f1e6cb"/><path d="M${x + 128},${y - 400}v1000" stroke="#b9a57f" stroke-width="1.4"/>`;
  const notes = [line(4, -95, y - 150, 'horns = forks', fmt(f.forks)), line(15.5, 6, y - 62, 'pin = stars', `${fmt(f.stars)}, ${explain(g).find(e => e[0] === 'Pin')[1].split(',')[0]}`), line(30, 34, y + 26, 'size = repo size', explain(g).find(e => e[0] === 'Body size')[1].replace(' on GitHub', '')), line(-14, 52, y + 114, 'grooves = years', `since ${f.created.slice(0, 4)}, 9 at most`)];
  for (let i = 1; i <= 10; i++) { const q = ease(i / 10), w = W + (zw - W) * q; add(inner, 1 / FPS, `${to[0] * q} ${to[1] * q} ${w} ${w * H / W}`); }
  for (let i = 1; i <= 4; i++) add(inner + side + notes.slice(0, i).join(''), i === 4 ? 1.4 : 0.5, `${to[0]} ${to[1]} ${zw} ${zh}`);
  // Where it goes: a profile page. It is made up, and so is the drawer in it.
  const yours = drawer({ login: 'your-name', total: SAMPLES.length, asOf: SAMPLE_DAY, repos: SAMPLES }, { id: 'y' }).svg;
  add(`<rect width="${W}" height="${H}" fill="#eef0f2"/><rect x="130" y="60" width="${W - 260}" height="${H + 40}" rx="12" fill="#fff" stroke="#cfd4d9" stroke-width="2"/><path d="M130,132H${W - 130}" stroke="#cfd4d9" stroke-width="2"/>${ink('your-name / README.md', 168, 108, 17, { colour: '#3c444d', w: 2.2 })}${ink('Hi, these are my repos:', 176, 200, 21, { colour: '#3c444d', w: 2.8 })}${place(yours, 176, 236, W - 352)}`, 1.7);
  const three = THREE.map((k, i) => place(drawer(facts(k), { max: 24, id: 'e' + i }).svg, 30 + i * 386, 60, 368)).join('');
  add(`${WALL}<rect width="${W}" height="${H}" fill="url(#wall)"/>${three}${ink('repo-beetles', W / 2, 590, 52, { colour: '#e9c873', w: 7, align: 0.5 })}${ink('github.com/vanthienha199/repo-beetles', W / 2, 690, 24, { colour: '#f4ecd8', w: 3, align: 0.5 })}${ink('Every repo you own is a beetle.', W / 2, 770, 20, { colour: '#b9c4b4', w: 2.4, align: 0.5 })}${ink('Drawers of public accounts, not connected with this project.', W / 2, H - 24, 10, { colour: '#b9c4b4', w: 1.3, align: 0.5 })}`, 2.4);

  const list = frames.map(([s], i) => { const f = join(tmp, `f${String(i).padStart(4, '0')}.svg`); writeFileSync(f, s); return [f, f.replace('.svg', '.png')]; });
  photo(W, H, 0.75, list, 0.06);
  const names = join(tmp, 'list.txt'); writeFileSync(names, list.map(([, p], i) => `file '${p}'\nduration ${frames[i][1].toFixed(3)}`).join('\n') + '\n');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-threads', '2', '-f', 'concat', '-safe', '0', '-i', names, '-vf', `fps=${FPS},scale=860:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=200:stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`, '-t', frames.reduce((t, f) => t + f[1], 0).toFixed(2), join(root, 'assets/demo.gif')]);
  console.log(frames.length, 'pictures,', frames.reduce((t, f) => t + f[1], 0).toFixed(1), 'seconds');
}
