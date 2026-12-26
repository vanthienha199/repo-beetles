export default {
  id: 'dung', name: 'Dung beetle', latin: 'Megabytus', gear: 'horns', box: [62, 66, 88],
  draw(b, { mix, taper, flip, clamp, r1 }) {
    const v = b.variant(2), back = [[0, -6], [25, -8], [36, 5], [35, 25], [23, 42], [0, 48]], T = b.tone;
    const q = 13 + 10 * clamp((Math.log10(b.f.kb + 1) - 4.4) / 2.2), cy = 58 + q * 0.75, ball = b.radial([[0, '#c49a63'], [0.55, '#8b6237'], [1, '#3f2815']], -q * 0.3, cy - q * 0.35, q * 1.25);
    b.box[2] = Math.max(88, Math.ceil(cy + q) + 2);   // room for a big ball
    b.add(`<circle cx="0" cy="${r1(cy)}" r="${r1(q)}" fill="${ball}" stroke="#2c1a0c" stroke-width=".9"/>`);
    let d = ''; for (let i = 0; i < 26; i++) { const a = 6.28 * b.rnd(), l = q * 0.86 * Math.sqrt(b.rnd()); d += `M${r1(l * Math.cos(a))},${r1(cy + l * Math.sin(a))}l${r1(b.jig(2.4))},${r1(b.jig(2.4))}`; }
    b.path(d, 'stroke="#2c1a0c" stroke-opacity=".55" stroke-width="1.3" stroke-linecap="round"');
    b.legs([[[22, -20], [38, -30], [47, -46], [52, -54]], [[26, 8], [45, 6], [53, 24], [57, 36]], [[20, 28], [34, 42], [24, 58], [q * 0.8, cy + 2]]], { w: 6, spines: 4 });
    b.feelers([[14, -48], [23, -53], [28, -58]], { fan: 3.6 });
    const wing = b.wings(back, { dl: -0.06, inside: (X, m) => { if (!v) return; let d = ''; for (let i = 0; i < 11; i++) { const y = m.y0 + m.h * (0.08 + 0.8 * b.rnd()), x = X(y) * (0.2 + 0.7 * b.rnd()), q = 2 + 2.6 * b.rnd(); for (const s of [1, -1]) d += `M${r1(s * x - q)},${r1(y)}l${r1(q)},${r1(-q * 0.8)}l${r1(q)},${r1(q * 0.8)}l${r1(-q)},${r1(q * 0.9)}Z`; } b.path(d, `fill="${T(0.25, 0.8, 0.1)}" fill-opacity=".85"`); } });
    b.plate([[0, -40], [21, -39], [36, -24], [37, -9], [24, -5], [0, -3]], { dl: -0.08, step: 0.35, inside: () => { if (v) b.path('M-30,-20L-22,-25L-14,-20L-22,-15ZM30,-20L22,-25L14,-20L22,-15Z', `fill="${T(0.25, 0.8, 0.1)}"`); } });
    let s = 'M-20,-37'; for (let i = 0; i <= 6; i++) { const a = Math.PI * (1 - i / 6), a2 = Math.PI * (1 - (i + 0.5) / 6); s += `L${r1(24 * Math.cos(a))},${r1(-41 - 20 * Math.sin(a))}`; if (i < 6) s += `L${r1(20 * Math.cos(a2))},${r1(-41 - 16.5 * Math.sin(a2))}`; }
    b.path(s + 'L20,-37Q0,-32 -20,-37Z', `fill="${b.linear([[0, T(0.02, 0.9, 0.3)], [1, T(-0.25, 0.8, 0.7)]], -20, -60, 16, -36)}" stroke="${b.ink}" stroke-width=".9" stroke-linejoin="round"`);
    b.path([p => p, flip].map(f => taper(f([[8, -44], [11, -54], [9, -52 - mix(4, 14, b.gear)]]), [6, 4.4, 1])).join(''), `fill="${T(-0.2, 0.8, 0.6)}" stroke="${b.ink}" stroke-width=".7"`);
    b.eyes(16, -42, 2.4, 2.4);
    b.dust(back); return wing;
  },
};
