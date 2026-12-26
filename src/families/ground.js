export default {
  id: 'ground', name: 'Ground beetle', latin: 'Currens', gear: 'feelers', box: [66, 76, 70],
  draw(b, { pose, mix, taper, flip }) {
    const back = [[0, -9], [13, -11], [25, 0], [29, 20], [24, 43], [11, 58], [0, 62]], T = b.tone, g = mix(0.8, 1.15, b.gear);
    b.legs(pose(22, [-22, 4, 24], 30), { w: 4.2, spines: 5 });
    b.feelers([[9, -51], [22 * g, -62], [36 * g, -60], [50 * g, -45]], { w: 1.7, beads: '4 2' });
    b.path([p => p, flip].map(f => taper(f([[5, -55], [8, -62], [2, -68]]), [6, 4, 0.8])).join(''), `fill="${b.dark}"`);
    const v = b.variant(3), wing = b.wings(back, { beads: true, dl: v === 1 ? -0.12 : 0, k: 1.1, inside: (X, m) => { if (v) b.path(v === 1 ? [[6, 20], [25, 21], [43, 14]].map(([y, w]) => [1, -1].map(s => `M${s * 5},${y - 3}L${s * w},${y - 6}L${s * w},${y + 1}L${s * 7},${y + 4}Z`).join('')).join('') : [1, -1].map(s => `M${s * 6},-9L${s * 12},-9Q${s * 18},18 ${s * 10},52L${s * 5},52Q${s * 11},18 ${s * 6},-9Z`).join(''), `fill="${T(0.28, 0.8, 0.1)}"`); const e = 'M' + [0, .15, .3, .45, .6, .75, .9, 1].map(q => `${X(m.y0 + m.h * q).toFixed(1)},${(m.y0 + m.h * q).toFixed(1)}`).join('L'); b.add(`<g fill="none" stroke="${T(0.2, 1.3, 1.6)}" stroke-width="6" stroke-opacity=".7"><path d="${e}"/><path d="${e}" transform="scale(-1 1)"/></g>`); } });
    b.plate([[0, -36], [14, -37], [22, -28], [18, -17], [14, -9], [0, -8]], { k: 1.1, step: 0.6 });
    b.plate([[0, -58], [8, -57], [12, -48], [9, -38], [0, -35]], { dl: -0.08, step: 0.5 });
    b.eyes(11, -48.5, 2.8, 3.2);
    b.dust(back); return wing;
  },
};
