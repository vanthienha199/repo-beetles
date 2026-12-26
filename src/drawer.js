// Puts the beetles of one account into a museum drawer and returns the picture as SVG text.
import { Beetle, pose, mix, taper, flip, clamp, curve, r1 } from './draw.js';
import { familyOf, pick } from './facts.js';
import { write, fit, widthOf } from './font.js';
import { dice } from './colour.js';
import { FAMILIES } from './families/index.js';

const kit = { pose, mix, taper, flip, clamp, curve, r1 };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const INK = '#33261a';

/** 1234 -> 1.2k */
export const short = n => n < 1000 ? String(n) : n < 99950 ? (n / 1000).toFixed(n < 9950 ? 1 : 0).replace(/\.0$/, '') + 'k' : n < 999500 ? Math.round(n / 1000) + 'k' : (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';

/** Joke Latin: the family and the language. */
const LATIN = { C: 'cis', 'C++': 'plusplusia', 'C#': 'cis acuta', 'F#': 'fis acuta', 'Jupyter Notebook': 'jupyteri', 'Objective-C': 'objectiva', HTML: 'hypertextis', CSS: 'cascadens', Go: 'goensis', Rust: 'rustica', Shell: 'concharum', Python: 'pythonica', JavaScript: 'javascripta', TypeScript: 'typographa', Java: 'javanica', Ruby: 'rubina', Swift: 'velox', R: 'erensis', PHP: 'phpensis' };
export const latin = (family, language) => `${family.latin} ${!language ? 'incognita' : LATIN[language] || language.toLowerCase().replace(/[^a-z]/g, '').slice(0, 12).replace(/[aeiou]$/, '') + 'ensis'}`;

/** A long number would be drawn a hair differently by each browser, so none may stay. */
const tidy = s => s.replace(/-?\d+\.\d{4,}/g, v => r1(+v));

/** One grown beetle: its picture, its size in the drawer and what each part means. */
export function grow(facts, asOf, id) {
  const { id: fid, why } = familyOf(facts, asOf), family = FAMILIES[fid], b = new Beetle(facts, asOf, id);
  b.box = [...family.box];
  const wing = family.draw(b, kit), scale = 0.66 + 0.5 * clamp(Math.log10(facts.kb + 1) / 5), stout = 0.89 + 0.22 * b.rnd();
  const x = r1(wing.w * 0.42), y = r1(wing.y0 + wing.h * 0.2), pin = facts.stars >= 10000 ? ['#ffb3a8', '#b3171c', '#5b070b'] : facts.stars >= 1000 ? ['#fff3b8', '#d9a51c', '#7a5406'] : facts.stars >= 100 ? ['#ffffff', '#b9bec4', '#5c6268'] : ['#8b8580', '#2c2927', '#0c0b0a'];
  b.glow(family.tail || wing.y1);
  b.add(`<ellipse cx="${r1(+x + 2)}" cy="${r1(+y + 2.4)}" rx="3.4" ry="2.4" fill="#000" fill-opacity=".38"/><circle cx="${x}" cy="${y}" r="3.3" fill="${b.radial([[0, pin[0]], [0.45, pin[1]], [1, pin[2]]], x - 1, y - 1.1, 3.8)}"/>`);
  return { facts, family, why, scale, stout, box: b.box, defs: tidy(b.defs), body: tidy(b.out), t: b.t, shown: b.shown };
}

/** One beetle alone, without a drawer. */
export function portrait(g, size = 160) {
  const [side, up, down] = g.box, h = up + down + 12, w = 2 * side + 12, s = size / Math.max(w, h);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-w / 2} ${-up - 6} ${w} ${h}" width="${Math.round(w * s)}" height="${Math.round(h * s)}" role="img" aria-label="${esc(g.family.name)}" stroke-linecap="round" stroke-linejoin="round"><defs>${g.defs}</defs>${g.body}</svg>`;
}

/** What each part of this beetle means, as [part, fact] lines. Only parts that were really drawn are named. */
export function explain(g) {
  const { facts: f, t, shown } = g, n = (v, one, many = one + 's') => `${v.toLocaleString('en-US')} ${v === 1 ? one : many}`;
  const size = f.kb >= 1e6 ? `${(f.kb / 1e6).toFixed(1)} GB` : f.kb >= 1000 ? `${(f.kb / 1000).toFixed(f.kb < 10000 ? 1 : 0)} MB` : `${f.kb} KB`, years = Math.floor(t.idle), age = Math.floor(t.age);
  const out = [['Family', `${g.family.name}: ${g.why}`], ['Colour', f.language ? `the tone of ${f.language}` : 'GitHub names no language, so bark, bronze or straw'], ['Body size', `${size} on GitHub`], [{ horns: 'Horns', jaws: 'Jaws', snout: 'Snout', feelers: 'Feelers' }[g.family.gear], `${n(f.forks, 'fork')}, more forks make them longer`], ['Pin', `${f.stars >= 10000 ? 'ruby' : f.stars >= 1000 ? 'gold' : f.stars >= 100 ? 'silver' : 'black'}, for ${n(f.stars, 'star')}`]];
  if (shown.spots) out.push(['Spots', `${n(f.issues, 'open issue')}${f.issues > 19 ? ', drawn as 19' : ''}`]);
  if (shown.glow) out.push(['Glow', 'made less than a year ago']);
  if (shown.grooves) out.push(['Grooves', `${shown.grooves} on each wing case, for ${n(age, 'year')} on GitHub${age > 9 ? ' (9 is the most)' : ''}`]);
  out.push(['Wear', years ? `${n(years, 'year')} without a push${shown.dust ? ', so it is faded and dusty' : ''}` : 'pushed in the last year, so it is fresh']);
  return out;
}

/** A long name goes on two lines, broken after a - or _ or . or before a capital if there is one, so that the names of one drawer stay apart. */
export function lines(name, size, room) {
  if (name.length < 8 || widthOf(name, size) <= room) return [name];
  let best = null;
  for (let i = 3; i <= name.length - 3; i++) {
    const two = [name.slice(0, i), name.slice(i)], cost = Math.max(...two.map(t => widthOf(t, size))) + (/[-_.]/.test(name[i - 1]) || /[a-z][A-Z]/.test(name.slice(i - 1, i + 1)) ? 0 : room * 0.35);
    if (!best || cost < best[0]) best = [cost, two];
  }
  return best[1];
}

/** The label under a beetle. Returns its picture for a middle at x and a top edge at y. */
function label(g, text, x, y, w, k, seed) {
  const rnd = dice(seed), more = (text.length - 1) * 13 * k, h = 35 * k + more, turn = (rnd() - 0.5) * 3, f = g.facts, wob = () => (rnd() - 0.5) * 0.9;
  const stars = f.stars ? `${short(f.stars)} ★` : '', year = f.created.slice(0, 4), sub = 5.1 * k, wide = widthOf(stars, sub);
  // Kind and year if there is room, else only the kind.
  const room = w - 10 * k - (stars ? wide + 4 * k : 0), both = `${g.family.latin} ${year}`, kind = widthOf(both, sub) <= room ? { text: both, size: sub } : fit(g.family.latin, sub, room, 0.6);
  return `<g transform="rotate(${r1(turn)} ${r1(x)} ${r1(y)})"><rect x="${r1(x - w / 2 + 1.4)}" y="${r1(y + 2)}" width="${r1(w)}" height="${r1(h)}" fill="#2a1a0c" fill-opacity=".22"/><rect x="${r1(x - w / 2)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="#fbf5e4" stroke="#b9a57f" stroke-width=".7"/>`
    + `<path d="${text.map((t, i) => { const q = fit(t, (more ? 7.6 : 8.6) * k, w - 12 * k); return write(q.text, x, y + (more ? 14 + i * 14.2 : 15.4) * k, q.size, { wobble: wob }); }).join('')}" fill="none" stroke="${INK}" stroke-width="${r1((more ? 1.15 : 1.25) * k)}"/>`
    + `<path d="${write(kind.text, stars ? x - w / 2 + 5 * k : x, y + 28.8 * k + more, kind.size, { align: stars ? 0 : 0.5, slant: 0.22 })}${stars ? write(stars, x + w / 2 - 5 * k, y + 28.8 * k + more, sub, { align: 1, slant: 0.05 }) : ''}" fill="none" stroke="#6d5637" stroke-width="${r1(0.85 * k)}"/></g>`;
}

/** Find rows for a beetle size `u`. Big ones first, like in a real collection. The breaks are chosen so that all rows are about equally full. */
function rows(list, u, inner, k, wide) {
  const c = list.map(g => { const s = g.scale * u, text = lines(g.facts.name, 8.2 * k, (wide - 12) * k), name = clamp(Math.max(...text.map(t => widthOf(t, (text[1] ? 7.6 : 8.6) * k))) + 14 * k, 100 * k, wide * k); return { g, s, text, name, w: Math.max(2 * g.box[0] * s + 8, name + 8) }; });
  let need = 1, used = 0;
  for (const { w } of c) { if (used + w > inner) { need++; used = 0; } used += w; }
  // table[r].get(i) = [cost, where the last row starts] when the first i beetles stand in r rows
  const table = [new Map([[0, [0, 0]]])];
  for (let r = 1; r <= need; r++) {
    const now = new Map();
    for (let i = 1; i <= c.length; i++) {
      let w = 0;
      for (let j = i - 1; j >= 0; j--) { w += c[j].w; if (w > inner && j < i - 1) break; const old = table[r - 1].get(j); if (!old) continue; const cost = old[0] + (inner - w) ** 2; if (!now.has(i) || cost < now.get(i)[0]) now.set(i, [cost, j]); }
    }
    table.push(now);
  }
  const out = []; let i = c.length;
  for (let r = need; r > 0 && i > 0; r--) { const j = table[r].get(i)[1]; out.unshift(c.slice(j, i)); i = j; }
  return out.map(cells => { const top = Math.max(...cells.map(q => q.g.box[1] * q.s)), low = Math.max(...cells.map(q => q.g.box[2] * q.s)); return { cells, top, low, h: top + low + (cells.some(q => q.text[1]) ? 48 : 35) * k + 30, used: cells.reduce((t, q) => t + q.w, 0) }; });
}

/**
 * The drawer. `account` = { login, total, asOf, repos: [facts] }.
 * Options: max = most beetles in the drawer, id = a short text that keeps colour names of two drawers on one page apart.
 */
export function drawer(account, { max = 40, id = 'b', width = 1200 } = {}) {
  const chosen = pick(account.repos, max), grown = chosen.map((f, i) => grow(f, account.asOf, `${id}${i.toString(36)}_`));
  const order = [...grown].sort((a, b) => b.scale * (b.box[1] + b.box[2]) - a.scale * (a.box[1] + a.box[2]));
  const W = width, edge = 46, pad = 26, inner = W - 2 * (edge + pad), n = order.length, k = n <= 6 ? 1.35 : n <= 14 ? 1.2 : n <= 26 ? 1.04 : 0.94;
  const wide = n > 26 ? 126 : 140;
  let u = 2.1, plan = rows(order, u, inner, k, wide);
  const high = p => p.reduce((a, r) => a + r.h, 0), limit = inner * (n <= 4 ? 0.5 : n <= 14 ? 0.62 : 0.9);
  while (u > 0.62 && (high(plan) > limit || (n < 5 && plan.length > 1))) { u -= 0.02; plan = rows(order, u, inner, k, wide); }
  const plateH = 92, paperH = Math.round(Math.max(high(plan) + 30, 250)), H = paperH + 2 * edge + plateH;
  let y = edge + 15 + Math.max(0, (paperH - 30 - high(plan)) / 2), specimens = '', labels = '', defs = '';
  for (const r of plan) {
    const gap = (inner - r.used) / (r.cells.length + (r.cells.length < 3 ? 1 : 0)); let x = edge + pad + (r.cells.length < 3 ? gap / 2 : 0);
    for (const c of r.cells) {
      const cx = x + (c.w + gap) / 2, cy = y + 14 + r.top, f = c.g.facts;
      const lw = Math.min(c.name, c.w + gap - 8);
      defs += c.g.defs;
      specimens += `<g class="beetle" data-i="${grown.indexOf(c.g)}" transform="translate(${r1(cx)} ${r1(cy)}) scale(${Math.round(c.s * c.g.stout * 1000 + 1e-5) / 1000} ${Math.round(c.s * 1000 + 1e-5) / 1000})"><title>${esc(`${f.name}: ${c.g.family.name}, ${c.g.why}`)}</title><g class="in">${c.g.body}</g></g>`;
      labels += label(c.g, c.text, cx, y + 20 + r.top + r.low, lw, k, f.name);
      x += c.w + gap;
    }
    y += r.h;
  }
  return { svg: frame({ W, H, edge, paperH, account, n, id, defs, specimens, labels }), beetles: grown };
}

/** Wood, paper, brass. */
function frame({ W, H, edge, paperH, account, n, id, defs, specimens, labels }) {
  const rnd = dice('wood ' + account.login), P = s => `${id}_${s}`, x1 = W - edge, y1 = edge + paperH;
  let grain = '';
  for (let i = 0; i < Math.round(H / 7); i++) { const y = i * 7 + rnd() * 6, a = () => r1(y + (rnd() - 0.5) * 7); grain += `M0,${r1(y)}C${r1(W * 0.3)},${a()} ${r1(W * 0.6)},${a()} ${W},${a()}`; }
  let fox = ''; for (let i = 0; i < 46; i++) fox += `M${r1(edge + rnd() * (W - 2 * edge))},${r1(edge + rnd() * paperH)}h.1`;
  const by = y1 + edge + 1, mid = by + 40, title = account.login, ts = fit(title, 18, 520), tw = Math.max(widthOf(ts.text, ts.size) + 90, 330), more = account.total > n ? `${n} of ${account.total} repos` : `${n} ${n === 1 ? 'repo' : 'repos'}`;
  const bx = W / 2 - tw / 2, brass = `url(#${P('brass')})`;
  const carve = (d, w) => `<path d="${d}" fill="none" stroke="#fff3c4" stroke-opacity=".75" stroke-width="${w}" transform="translate(.8 1.1)"/><path d="${d}" fill="none" stroke="#3a2605" stroke-width="${w}"/>`;
  const knob = x => `<ellipse cx="${x + 4}" cy="${mid + 7}" rx="25" ry="22" fill="#000" fill-opacity=".4"/><circle cx="${x}" cy="${mid}" r="23" fill="url(#${P('knob')})" stroke="#4a3208" stroke-width="1"/><circle cx="${x}" cy="${mid}" r="14" fill="none" stroke="#5f430f" stroke-opacity=".6" stroke-width="1.4"/><ellipse cx="${x - 7}" cy="${mid - 9}" rx="7" ry="4.4" transform="rotate(-35 ${x - 7} ${mid - 9})" fill="#fff" fill-opacity=".7"/>`;
  const screw = x => `<circle cx="${r1(x)}" cy="${mid}" r="4.2" fill="#8d6a1f" stroke="#4a3208" stroke-width=".8"/><path d="M${r1(x - 2.6)},${mid - 1.6}l5.2,3.2" stroke="#3a2605" stroke-width="1.2"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(`A museum drawer with ${n} ${n === 1 ? 'beetle' : 'beetles'}, one for each repo, of ${account.login}`)}" stroke-linecap="round" stroke-linejoin="round"><title>${esc(`${account.login}: ${more} as beetles, drawn by repo-beetles`)}</title><defs>`
    + `<linearGradient id="${P('wood')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d4022"/><stop offset=".5" stop-color="#552f17"/><stop offset="1" stop-color="#43230f"/></linearGradient>`
    + `<radialGradient id="${P('paper')}" cx=".42" cy=".34" r=".85"><stop offset="0" stop-color="#f7efda"/><stop offset=".7" stop-color="#eee1c3"/><stop offset="1" stop-color="#dcc99f"/></radialGradient>`
    + `<linearGradient id="${P('brass')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0d88c"/><stop offset=".3" stop-color="#c79a3b"/><stop offset=".55" stop-color="#ecd181"/><stop offset="1" stop-color="#a5782a"/></linearGradient>`
    + `<radialGradient id="${P('knob')}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fbe9ae"/><stop offset=".45" stop-color="#c99b3a"/><stop offset="1" stop-color="#6b4a12"/></radialGradient>`
    + `<filter id="${P('shade')}" x="-2%" y="-2%" width="104%" height="104%"><feOffset in="SourceAlpha" dx="6" dy="9"/><feGaussianBlur stdDeviation="4.5"/><feColorMatrix values="0 0 0 0 .16  0 0 0 0 .09  0 0 0 0 .03  0 0 0 .5 0"/></filter>`
    + `<filter id="${P('in')}"><feGaussianBlur stdDeviation="9"/></filter><clipPath id="${P('box')}"><rect x="${edge}" y="${edge}" width="${W - 2 * edge}" height="${paperH}"/></clipPath>${defs}</defs>`
    + `<rect width="${W}" height="${H}" rx="10" fill="url(#${P('wood')})"/><path d="${grain}" fill="none" stroke="#2a1306" stroke-opacity=".34" stroke-width="1.6"/><path d="${grain}" fill="none" stroke="#c98a55" stroke-opacity=".13" stroke-width="1" transform="translate(0 2.6)"/>`
    + `<rect x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" rx="9" fill="none" stroke="#d59a63" stroke-opacity=".45" stroke-width="2"/><path d="M0,0L${edge},${edge}M${W},0L${x1},${edge}M0,${y1 + edge}L${edge},${y1}M${W},${y1 + edge}L${x1},${y1}" stroke="#1f0d04" stroke-opacity=".6" stroke-width="1.4"/><path d="M0,${y1 + edge}H${W}" stroke="#1f0d04" stroke-opacity=".75" stroke-width="3"/><path d="M0,${y1 + edge + 2.6}H${W}" stroke="#e0a870" stroke-opacity=".35" stroke-width="1.4"/>`
    + `<rect x="${edge}" y="${edge}" width="${W - 2 * edge}" height="${paperH}" fill="url(#${P('paper')})"/><path d="${fox}" stroke="#a7834c" stroke-opacity=".28" stroke-width="2.6"/>`
    + `<g clip-path="url(#${P('box')})"><path d="M${edge - 20},${y1 + 20}V${edge - 4}H${x1 + 20}" fill="none" stroke="#231104" stroke-opacity=".75" stroke-width="22" filter="url(#${P('in')})"/></g><rect x="${edge}" y="${edge}" width="${W - 2 * edge}" height="${paperH}" fill="none" stroke="#1f0d04" stroke-width="2.4"/><path d="M${edge},${y1 + 2}H${x1 + 2}V${edge}" fill="none" stroke="#dca068" stroke-opacity=".5" stroke-width="1.6"/>`
    + labels + `<use class="shade" href="#${P('all')}" filter="url(#${P('shade')})"/><g id="${P('all')}">${specimens}</g>`
    + `<rect x="${r1(bx + 3)}" y="${by + 9}" width="${r1(tw)}" height="66" rx="7" fill="#000" fill-opacity=".45"/><rect x="${r1(bx)}" y="${by + 5}" width="${r1(tw)}" height="66" rx="7" fill="${brass}" stroke="#4a3208" stroke-width="1.2"/><rect x="${r1(bx + 5)}" y="${by + 10}" width="${r1(tw - 10)}" height="56" rx="4" fill="none" stroke="#5f430f" stroke-opacity=".65" stroke-width="1"/>${screw(bx + 17)}${screw(bx + tw - 17)}`
    + carve(write(ts.text, W / 2, mid - 2.5, ts.size, { slant: 0.05 }), 3) + carve(write(`${more} · repo-beetles`.replace('·', '-'), W / 2, mid + 21.5, 7.2, { slant: 0.03 }), 1.2) + knob(150) + knob(W - 150) + '</svg>';
}
