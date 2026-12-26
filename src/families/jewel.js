export default {
  id: 'jewel', name: 'Jewel beetle', latin: 'Politissima', gear: 'feelers', box: [46, 66, 76],
  draw(b, { pose, mix }) {
    const back = [[0, -21], [19, -23], [26, -12], [24.5, 12], [16, 44], [6, 66], [0, 71]], T = b.tone;
    b.legs(pose(20, [-24, 2, 18], 17), { w: 3.8, colour: T(-0.3, 0.8, 0.6), light: T(0.1, 1, 0.3) });
    b.feelers([[7, -53], [15, -61], [mix(18, 29, b.gear), mix(-68, -74, b.gear)]], { w: 1.8, beads: '2.4 1.4' });
    const v = b.variant(3), wing = b.wings(back, { k: 1.25, sheen: v ? 1 : 0.4, inside: X => {
      if (v === 1) { b.path('M-30,-6Q0,2 30,-6L30,4Q0,12 -30,4ZM-28,20Q0,28 28,20L28,29Q0,37 -28,29ZM-20,44Q0,51 20,44L20,51Q0,58 -20,51Z', `fill="${T(0.2, 1.2, 1.7)}" fill-opacity=".9"`); return; }
      if (v === 2) { b.path([-12, 6, 24, 42].map(y => `M-30,${y - 9}L0,${y + 5}L30,${y - 9}L30,${y - 1}L0,${y + 12}L-30,${y - 1}Z`).join(''), `fill="${T(0.26, 1.1, 1.6)}"`); return; }
      const s = [-0.02, 0.2, 0.45, 0.7, 0.98].map(q => { const y = -22 + 92 * q; return [X(y), y]; }), e = b.linear([[0, T(0.2, 1.3, 1.6)], [0.5, T(0.06, 1.3, 1.9)], [1, T(-0.05, 1.2, 1.4)]], 0, -22, 0, 70);
      let d = ''; for (const k of [1, -1]) d += 'M' + s.map(([x, y]) => `${(k * x * 0.36).toFixed(1)},${y.toFixed(1)}`).join('L') + 'L' + [...s].reverse().map(([x, y]) => `${(k * x * 0.68).toFixed(1)},${y.toFixed(1)}`).join('L') + 'Z';
      b.path(d, `fill="${e}" fill-opacity=".85"`);
    } });
    b.plate([[0, -44], [16, -44], [22, -35], [23, -22], [12, -20], [0, -18]], { k: 1.25, step: 0.7 });
    b.plate([[0, -55], [10, -55], [15, -48], [14, -43], [0, -42]], { k: 1.2, step: 0.9 });
    b.eyes(13, -49.5, 3, 4);
    b.dust(back); return wing;
  },
};
