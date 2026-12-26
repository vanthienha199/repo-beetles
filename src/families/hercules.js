export default {
  id: 'hercules', name: 'Hercules beetle', latin: 'Stellatops', gear: 'horns', box: [66, 118, 68],
  draw(b, { pose, mix, taper, flip, r1 }) {
    const back = [[0, -8], [24, -10], [36, 3], [37, 26], [28, 47], [12, 59], [0, 62]], L = mix(34, 66, b.gear), T = b.tone;
    b.legs(pose(33, [-20, 8, 28], 24), { w: 5.4, spines: 4 });
    b.feelers([[12, -47], [21, -52], [26, -60]], { fan: 4 });
    const y = -44, fill = b.linear([[0, T(0.05, 0.9, 0.2)], [0.5, T(-0.2, 0.8, 0.5)], [1, T(-0.36, 0.7, 0.8)]], -14, y - L, 14, y);
    const wing = b.wings(back, { inside: (X, m) => { let d = ''; for (let i = 0; i < 9; i++) { const yy = m.y0 + m.h * (0.12 + 0.66 * b.rnd()), x = X(yy) * (0.25 + 0.6 * b.rnd()), q = 3 + 6 * b.rnd(); for (const s of [1, -1]) d += `M${r1(s * x)},${r1(yy)}l${r1(s * -0.8)},${r1(q)}`; } b.path(d, 'fill="none" stroke="#0f0a07" stroke-opacity=".62" stroke-width="2.4"'); } });
    b.plate([[0, -55], [9, -55], [15, -46], [13, -38], [0, -36]], { dl: -0.2, step: 0.4 });
    b.eyes(13.5, -46, 2.6, 3);
    b.solid(taper([[0, y], [0, y - L * 0.45], [0, y - L * 0.74]], [13, 7, 6.4]) + [x => x, flip].map(f => taper(f([[0, y - L * 0.68], [6, y - L * 0.82], [15, y - L * 0.9], [17, y - L * 1.06]]), [6.4, 5.6, 4.6, 1.2])).join(''), fill);
    b.path(taper([[-1.6, y - 4], [-1.4, y - L * 0.4], [-1, y - L * 0.7]], [1, 2, 0.6]), 'fill="#fff" fill-opacity=".5"');
    b.plate([[0, -42], [14, -41], [30, -30], [36, -16], [27, -9], [0, -7]], { dl: -0.17, step: 0.4 });
    b.path([x => x, flip].map(f => taper(f([[7, -26], [10, -38], [7, -26 - L * 0.42]]), [10, 6, 1.2])).join(''), `fill="${fill}" stroke="${b.ink}" stroke-width=".8"`);
    b.dust(back); return wing;
  },
};
