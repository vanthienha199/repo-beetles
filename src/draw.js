// The drawing tools every family uses. One beetle is about 100 units long, its middle is at 0,0 and its head points up.
import { dice, toneOf } from './colour.js';
import { times } from './facts.js';

/** One digit after the point. The tiny push keeps exact halves from falling differently in Chrome, Safari and Node. */
export const r1 = v => String(Math.round(v * 10 + 1e-5) / 10);
const pt = p => r1(p[0]) + ',' + r1(p[1]);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;

/** A soft curve through all points. */
export function curve(p, move = true) {
  let d = move ? 'M' + pt(p[0]) : '';
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += 'C' + pt([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6]) + ' ' + pt([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6]) + ' ' + pt(c);
  }
  return d;
}
export const flip = p => p.map(([x, y]) => [-x, y]);
/** A body part is given by its right half, from top to bottom. This closes it with the mirrored left half. */
export const whole = half => curve([...half, ...flip(half).reverse().slice(half[half.length - 1][0] === 0 ? 1 : 0)]) + 'Z';
/** A shape along a line that is as thick as `thick` says at each point: horns, legs, jaws. */
export function taper(points, thick) {
  const L = [], R = [];
  points.forEach(([x, y], i) => {
    const a = points[i - 1] || points[i], b = points[i + 1] || points[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = thick[i] / 2;
    L.push([x - (b[1] - a[1]) / l * w, y + (b[0] - a[0]) / l * w]); R.push([x + (b[1] - a[1]) / l * w, y - (b[0] - a[0]) / l * w]);
  });
  return curve(L) + 'L' + pt(R[R.length - 1]) + curve(R.reverse(), false) + 'Z';
}
/** Width of a half shape at a height y. */
export function widthAt(half) {
  const s = [];
  for (let i = 0; i < half.length - 1; i++) {
    const a = half[i - 1] || half[i], b = half[i], c = half[i + 1], e = half[i + 2] || c;
    for (let k = 0; k <= 8; k++) { const t = k / 8, q = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t * t * t); s.push([q(0), q(1)]); }
  }
  return y => { for (let i = s.length - 1; i > 0; i--) { const [x1, y1] = s[i - 1], [x2, y2] = s[i]; if (y1 <= y && y <= y2) return y2 === y1 ? x2 : x1 + (x2 - x1) * (y - y1) / (y2 - y1); } return 0; };
}

/** Everything one beetle needs. `id` keeps the names of its colours apart from those of other beetles. */
export class Beetle {
  constructor(facts, asOf, id) {
    const t = times(facts, asOf);
    this.f = facts; this.t = t; this.id = id; this.n = 0; this.defs = ''; this.out = '';
    this.rnd = dice(facts.name);
    // Rounded, so that a drawer drawn again next week only changes when something really changed.
    this.shine = Math.round(clamp(Math.log10(facts.stars + 1) / 4.3) * 25) / 25;
    this.fade = Math.round(clamp((t.idle - 0.5) / 11) * 25) / 25;
    this.shown = { grooves: 0, spots: 0, dust: 0, glow: false };   // what was really drawn, for the explanation
    this.gear = clamp(Math.log10(facts.forks + 1) / 3.6);
    this.tone = toneOf(facts.language, this.rnd, this.shine, this.fade);
    this.dark = this.tone(-0.62, 0.35, 0.4); this.ink = '#140d08';
  }
  /** One of n patterns, drawn by lot from the repo name. */
  variant(n) { return Math.floor(this.rnd() * n); }
  jig(a) { return (this.rnd() - 0.5) * 2 * a; }
  add(s) { this.out += s; }
  /** Several pieces that should look like one: the outline goes behind the fill. */
  solid(d, fill, line = 1.8) { this.path(d, `fill="${this.ink}" stroke="${this.ink}" stroke-width="${line}"`); this.path(d, `fill="${fill}"`); }
  path(d, a) { this.add(`<path d="${d}" ${a}/>`); }
  grad(kind, stops, a) {
    const id = `${this.id}${(this.n++).toString(36)}`;
    this.defs += `<${kind}Gradient id="${id}" gradientUnits="userSpaceOnUse" ${a}>` + stops.map(([o, c, k]) => `<stop offset="${o}" stop-color="${c}"${k === undefined ? '' : ` stop-opacity="${Math.round(k * 100) / 100}"`}/>`).join('') + `</${kind}Gradient>`;
    return `url(#${id})`;
  }
  linear(stops, x1, y1, x2, y2) { return this.grad('linear', stops, `x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}"`); }
  radial(stops, x, y, rx, ry = rx) { return this.grad('radial', stops, `cx="0" cy="0" r="1" gradientTransform="matrix(${r1(rx)} 0 0 ${r1(ry)} ${r1(x)} ${r1(y)})"`); }
  clip(d) { const id = `${this.id}${(this.n++).toString(36)}`; this.defs += `<clipPath id="${id}"><path d="${d}"/></clipPath>`; return `clip-path="url(#${id})"`; }

  /** A rounded, shiny plate: neck shield, head, or the whole back. */
  plate(half, { fill, dl = 0, k = 1, step = 0.2, gloss = 1, deep = 0.62, inside, line = 1 } = {}) {
    const y0 = half[0][1], y1 = half[half.length - 1][1], w = Math.max(...half.map(p => p[0])), h = y1 - y0, d = whole(half), T = this.tone;
    this.path(d, `fill="${fill || this.linear([[0, T(dl + 0.17, k, step * 0.2)], [0.45, T(dl + 0.02, k, step)], [1, T(dl - 0.17, k, step * 2.4)]], -w * 0.7, y0, w * 0.55, y1)}"`);
    if (inside) { this.add(`<g ${this.clip(d)}>`); inside(widthAt(half)); this.add('</g>'); }
    this.path(d, `fill="${this.radial([[0.45, '#0a0503', 0], [0.8, '#0a0503', deep * 0.34], [1, '#0a0503', deep]], -w * 0.16, y0 + h * 0.42, w * 1.3, h * 0.72)}"`);
    if (gloss) this.add(`<ellipse cx="${r1(-w * 0.34)}" cy="${r1(y0 + h * 0.34)}" rx="${r1(w * 0.34)}" ry="${r1(h * 0.2)}" transform="rotate(-14 ${r1(-w * 0.34)} ${r1(y0 + h * 0.34)})" fill="${this.radial([[0, '#fff', (0.42 + 0.4 * this.shine) * gloss * (1 - 0.5 * this.fade)], [1, '#fff', 0]], -w * 0.34, y0 + h * 0.34, w * 0.34, h * 0.2)}"/>`);
    this.path(d, `fill="none" stroke="${this.ink}" stroke-width="${line}"`);
    return d;
  }

  /** The two wing cases, with the seam, the grooves (one for each year of age, 9 at most) and the long lights. */
  wings(half, { fill, dl = 0, k = 1, grooves = true, beads = false, sheen = 1, gloss = 1, deep = 0.7, inside, seam = true } = {}) {
    const y0 = half[0][1], y1 = half[half.length - 1][1], w = Math.max(...half.map(p => p[0])), h = y1 - y0, X = widthAt(half), T = this.tone;
    const band = this.linear([[0, T(0.12, 1.1, 1), 0], [0.5, T(0.14, 1.15, 1), (0.3 + 0.6 * this.shine) * sheen], [1, T(0.12, 1.1, 1), 0]], w * 0.12, 0, w * 0.86, h * 0.1);
    const d = this.plate(half, { fill, dl, k, gloss: 0, deep, inside: () => {
      if (sheen) { const s = [[0, y0], [w * 1.1, y0], [w * 1.1, y1], [0, y1]]; const b = 'M' + s.map(pt).join('L') + 'Z'; this.path(b, `fill="${band}"`); this.add(`<path d="${b}" fill="${band}" transform="scale(-1 1)"/>`); }
      const n = grooves ? clamp(Math.floor(this.t.age), 0, 9) : 0;
      if (n) {
        this.shown.grooves = n;
        let g = '';
        for (let j = 1; j <= n; j++) { const line = [0.05, 0.2, 0.4, 0.6, 0.78, 0.92].map(q => [X(y0 + h * q) * j / (n + 1), y0 + h * q]); g += curve(line) + curve(flip(line)); }
        this.path(g, `fill="none" stroke="#fff" stroke-opacity=".2" stroke-width=".8" transform="translate(-.8 0)"`);
        this.path(g, `fill="none" stroke="#0a0503" stroke-opacity=".5" stroke-width="${beads ? 1.7 : 0.9}"${beads ? ' stroke-dasharray="0 3.1" stroke-linecap="round"' : ''}`);
      }
      if (inside) inside(X, { y0, y1, w, h });
    } });
    if (seam) { this.path(`M0,${r1(y0)}L0,${r1(y1)}`, `stroke="${this.ink}" stroke-width="1.3"`); this.path(`M.9,${r1(y0 + 2)}L.9,${r1(y1 - 3)}`, `stroke="#fff" stroke-opacity=".28" stroke-width=".7"`); }
    if (gloss) for (const [side, power] of [[-1, 1], [1, 0.42]]) {
      const c = side < 0 ? 0.76 : 0.34, a = [], b = [];
      for (let i = 0; i <= 5; i++) { const q = 0.07 + i * 0.105, y = y0 + h * q, x = X(y); a.push([side * x * c, y]); b.push([side * (x * c - w * 0.2 * Math.sin(Math.PI * (i + 0.3) / 5.6)), y]); }
      this.path(curve(a) + 'L' + pt(b[5]) + curve(b.reverse(), false) + 'Z', `fill="${this.linear([[0, '#fff', (0.4 + 0.45 * this.shine) * power * gloss * (1 - 0.6 * this.fade)], [1, '#fff', 0.02]], 0, y0 + h * 0.05, 0, y0 + h * 0.62)}"`);
    }
    return { d, X, y0, y1, w, h };
  }

  /** Spots, one for each open issue, 19 at most. They sit in pairs, and an odd one sits on the seam. */
  spots(wing, colour, size = 1) {
    const n = Math.min(this.f.issues, 19);
    if (!n) return;
    this.shown.spots = n;
    const pairs = n >> 1, { X, y0, h, w } = wing, rad = clamp(w * 0.23 * Math.sqrt(4 / (pairs + 1)), w * 0.085, w * 0.2) * size;
    let d = '';
    const dot = (x, y, r) => { d += `M${r1(x - r)},${r1(y)}a${r1(r)},${r1(r)} 0 1 0 ${r1(2 * r)},0a${r1(r)},${r1(r)} 0 1 0 ${r1(-2 * r)},0`; };
    if (n % 2) dot(0, y0 + h * 0.13, rad * 0.9);
    const rows = pairs > 5 ? 3 : pairs > 2 ? 2 : 1;
    for (let i = 0; i < pairs; i++) {
      const row = i % rows, per = Math.ceil((pairs - row) / rows), at = (Math.floor(i / rows) + 0.5 + (row % 2) * 0.22) / (per + (rows > 1 ? 0.3 : 0)), y = y0 + h * (0.14 + 0.66 * at), x = X(y) * (rows === 1 ? 0.52 : rows === 2 ? [0.34, 0.7][row] : [0.26, 0.54, 0.8][row]), r = rad * (0.88 + 0.24 * this.rnd());
      dot(x, y, r); dot(-x, y, r);
    }
    this.path(d, `fill="${colour}"`);
  }

  /** Six legs. Each is hip, knee, ankle, toe for the right side. A long sleeper has lost some feet, as old specimens do. */
  legs(list, { w = 4, colour = this.dark, light = this.tone(-0.1, 0.5, 0.5), spines = 3 } = {}) {
    let fat = '', thin = '', shine = '', claws = '';
    const lost = clamp((Math.floor(this.t.idle) - 5) * 0.06, 0, 0.35);
    for (const side of [1, -1]) for (const leg of list) {
      const [hip, knee, ankle, toe] = leg.map(([x, y], i) => [side * (x + (i ? this.jig(1.1) : 0)), y + (i ? this.jig(1.4) : 0)]), m = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
      fat += taper([hip, m(hip, knee, 0.55), knee], [w * 0.9, w * 1.3, w * 0.75]) + taper([knee, m(knee, ankle, 0.6), ankle], [w * 0.6, w * 0.8, w * 0.95]);
      const dx = ankle[0] - knee[0], dy = ankle[1] - knee[1], l = Math.hypot(dx, dy) || 1;
      for (let i = 1; i <= spines; i++) { const s = m(knee, ankle, 0.3 + 0.7 * i / spines); thin += `M${pt(s)}l${r1(side * dy / l * -w * 0.8 + dx / l * 1.4)},${r1(side * dx / l * w * 0.8 + dy / l * 1.4)}`; }
      shine += `M${pt(m(hip, knee, 0.25))}L${pt(m(hip, knee, 0.85))}M${pt(m(knee, ankle, 0.15))}L${pt(m(knee, ankle, 0.8))}`;
      if (this.rnd() >= lost) {
        const bend = m(ankle, toe, 0.5); bend[0] += side * 1.2;
        claws += curve([ankle, bend, toe]);
        const ax = toe[0] - bend[0], ay = toe[1] - bend[1], q = 2.6 / (Math.hypot(ax, ay) || 1);
        thin += `M${pt(toe)}l${r1((ax - ay * 0.8) * q)},${r1((ay + ax * 0.8) * q)}M${pt(toe)}l${r1((ax + ay * 0.8) * q)},${r1((ay - ax * 0.8) * q)}`;
      }
    }
    this.path(fat, `fill="${colour}"`);
    this.path(claws, `fill="none" stroke="${colour}" stroke-width="${r1(w * 0.42)}"`);
    this.path(claws, `fill="none" stroke="${colour}" stroke-width="${r1(w * 0.66)}" stroke-dasharray="2.2 1.3" stroke-linecap="butt"`);
    this.path(thin, `fill="none" stroke="${colour}" stroke-width=".9"`);
    this.path(shine, `fill="none" stroke="${light}" stroke-opacity=".75" stroke-width="${r1(w * 0.24)}"`);
  }

  /** Two feelers with joints. `club` adds a thick end, `fan` adds leaves. */
  feelers(points, { w = 1.7, colour = this.dark, beads = 0, club = 0, clubColour = colour, fan = 0 } = {}) {
    for (const side of [1, -1]) {
      const p = points.map(([x, y], i) => [side * (x + (i > 1 ? this.jig(1.6) : 0)), y + (i > 1 ? this.jig(1.6) : 0)]), d = curve(p), e = p[p.length - 1], q = p[p.length - 2];
      this.path(d, `fill="none" stroke="${colour}" stroke-width="${w}"`);
      if (beads) this.path(d, `fill="none" stroke="${colour}" stroke-width="${r1(w * 1.75)}" stroke-dasharray="${beads}"`);
      const ang = Math.atan2(e[1] - q[1], e[0] - q[0]) * 180 / Math.PI;
      if (club) this.add(`<ellipse cx="${r1(e[0])}" cy="${r1(e[1])}" rx="${r1(club * 1.5)}" ry="${club}" transform="rotate(${r1(ang)} ${pt(e)})" fill="${clubColour}" stroke="${this.ink}" stroke-width=".6"/>`);
      if (fan) { let s = ''; for (const a of [-34, -8, 18]) s += `<ellipse cx="${r1(fan * 0.8)}" cy="0" rx="${r1(fan)}" ry="${r1(fan * 0.26)}" transform="translate(${pt(e)}) rotate(${r1(ang + a * side)})"/>`; this.add(`<g fill="${clubColour}" stroke="${this.ink}" stroke-width=".5">${s}</g>`); }
    }
  }
  eyes(x, y, rx, ry = rx, colour = '#17120e') {
    for (const s of [-1, 1]) this.add(`<ellipse cx="${r1(s * x)}" cy="${r1(y)}" rx="${rx}" ry="${ry}" fill="${colour}" stroke="${this.ink}" stroke-width=".5"/><circle cx="${r1(s * x - rx * 0.3)}" cy="${r1(y - ry * 0.35)}" r="${r1(rx * 0.32)}" fill="#fff" fill-opacity=".8"/>`);
  }
  /** A light under the tail of a repo that is less than one year old. It goes behind everything else. `y` is the end of the body. */
  glow(y) {
    if (this.t.age >= 1) return;
    this.shown.glow = true;
    this.out = `<ellipse cx="0" cy="${r1(y - 3)}" rx="42" ry="33" fill="${this.radial([[0, '#f6ff8a', 0.95], [0.4, '#e2f75a', 0.6], [1, '#d7f04a', 0]], 0, y - 3, 42, 33)}"/>` + this.out;
  }
  /** Dust for the years without a push. */
  dust(half) {
    const n = Math.round(clamp(this.t.idle - 1, 0, 9)) * 4, X = widthAt(half), y0 = half[0][1], h = half[half.length - 1][1] - y0;
    this.shown.dust = n;
    let d = '';
    for (let i = 0; i < n; i++) { const y = y0 + h * (0.08 + 0.84 * this.rnd()); d += `M${r1(X(y) * 0.9 * (this.rnd() * 2 - 1))},${r1(y)}h.1`; }
    if (d) this.path(d, 'stroke="#e9dcc0" stroke-opacity=".6" stroke-width="1.3" stroke-linecap="round"');
  }
}

/** Legs that suit most families: w = half width of the body, y = the three hips, r = how far they reach. */
export const pose = (w, [a, b, c], r) => [
  [[w * 0.6, a], [w + 0.42 * r, a - 0.3 * r], [w + 0.6 * r, a - 0.92 * r], [w + 0.42 * r, a - 1.4 * r]],
  [[w * 0.7, b], [w + 0.55 * r, b - 0.1 * r], [w + 1.05 * r, b + 0.36 * r], [w + 1.42 * r, b + 0.72 * r]],
  [[w * 0.6, c], [w + 0.44 * r, c + 0.26 * r], [w + 0.72 * r, c + 0.98 * r], [w + 0.66 * r, c + 1.5 * r]],
];
