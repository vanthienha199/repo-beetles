export default {
  id: 'chafer', name: 'Flower chafer', latin: 'Crassus', gear: 'feelers', box: [62, 68, 64],
  draw(b, { pose, mix, r1 }) {
    const back = [[0, -18], [23, -21], [36, -11], [36, 12], [30, 36], [17, 51], [0, 55]], T = b.tone, pale = '#f4ead2';
    b.legs(pose(31, [-22, 4, 24], 20), { w: 5, spines: 4 });
    b.feelers([[10, -54], [18, -60], [mix(23, 28, b.gear), -66]], { fan: mix(4, 8, b.gear) });
    const v = b.variant(3), wing = b.wings(back, { k: 1.2, grooves: false, sheen: 1.1, inside: (X, m) => { if (v === 1) { b.path('M-22,-16Q-26,16 -14,48M22,-16Q26,16 14,48M-10,-6Q-12,20 -6,46M10,-6Q12,20 6,46', `stroke="${T(0.26, 0.9, 1.4)}" stroke-width="4" stroke-opacity=".8" fill="none"`); return; } if (v === 2) { b.path('M-40,2L-20,6L-24,13L-40,12ZM40,2L20,6L24,13L40,12ZM-38,24L-14,27L-18,33L-38,33ZM38,24L14,27L18,33L38,33Z', `fill="${pale}"`); return; } let d = ''; for (let i = 0; i < 9; i++) { const y = 4 + 44 * b.rnd(), x = X(y) * (0.35 + 0.6 * b.rnd()), l = 3 + 5 * b.rnd(), v = b.jig(2.4); for (const s of [1, -1]) d += `M${r1(s * x)},${r1(y)}q${r1(-s * l / 2)},${r1(v)} ${r1(-s * l)},${r1(v / 3)}`; } b.path(d, `stroke="${pale}" stroke-width="2" stroke-linecap="round" fill="none"`); } });
    b.plate([[0, -45], [13, -44], [26, -31], [32, -19], [14, -16], [0, -14]], { k: 1.2, step: 0.5, inside: () => b.path('M27,-34L35,-18M-27,-34L-35,-18', `stroke="${pale}" stroke-width="4.4"`) });
    b.path('M-9,-19L9,-19Q3,-4 0,-1Q-3,-4 -9,-19Z', `fill="${b.linear([[0, T(0.2, 1.2, 0.2)], [1, T(-0.15, 1.1, 0.9)]], -8, -20, 6, 0)}" stroke="${b.ink}" stroke-width=".9"`);
    b.plate([[0, -60], [9, -60], [12, -54], [12, -45], [0, -42]], { k: 1.1, step: 0.7 });
    b.eyes(12.6, -49, 2.4, 3.2);
    b.dust(back); return wing;
  },
};
