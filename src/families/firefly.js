export default {
  id: 'firefly', name: 'Firefly', latin: 'Novissima', gear: 'feelers', box: [50, 62, 82],
  tail: 64,
  draw(b, { mix, pose }) {
    const back = [[0, -18], [16, -20], [21, -4], [20, 26], [13, 47], [0, 52]], T = b.tone, lit = b.t.age < 1, v = b.variant(4), pale = T(0.27, 0.8, 0.1);
    b.legs(pose(16, [-20, 0, 16], 17), { w: 3.6, spines: 0 });
    b.feelers([[6, -46], [16, -56], [mix(22, 36, b.gear), mix(-62, -68, b.gear)]], { w: 2, beads: '3.4 1.2' });
    b.plate([[0, 40], [14, 40], [14, 56], [8, 68], [0, 72]], { fill: b.linear(lit ? [[0, '#b9b43a'], [0.4, '#f3ff9a'], [1, '#d9ee4c']] : [[0, '#b8a468'], [0.4, '#efe3b4'], [1, '#cdb978']], 0, 40, 0, 72), gloss: 0, deep: 0.22, inside: () => b.path('M-20,55Q0,59 20,55M-20,63Q0,67 20,63', 'fill="none" stroke="#6f7420" stroke-opacity=".7" stroke-width="1"') });
    const edge = T(0.24, 0.9, 0.1);
    const wing = b.wings(back, { dl: -0.2, k: 0.9, sheen: 0.6, grooves: false, gloss: 0.8, inside: (X, m) => {
      if (v === 1) b.path('M-30,8Q0,14 30,8L30,18Q0,24 -30,18Z', `fill="${pale}"`);
      if (v === 2) b.path('M-9,-20Q-12,10 -6,48M9,-20Q12,10 6,48', `fill="none" stroke="${pale}" stroke-width="3.6"`);
      if (v === 3) b.path('M-30,24Q0,16 30,24L30,60L-30,60Z', `fill="${T(0.14, 1.1, 0.8)}"`);
      const e = 'M' + [0, .1, .25, .45, .65, .85, 1].map(q => `${X(m.y0 + m.h * q).toFixed(1)},${(m.y0 + m.h * q).toFixed(1)}`).join('L'); b.add(`<g fill="none" stroke="${edge}" stroke-width="7"><path d="${e}"/><path d="${e}" transform="scale(-1 1)"/><path d="M0,-20L0,54" stroke-width="4"/></g>`); } });
    b.plate([[0, -47], [14, -44], [24, -31], [23, -19], [0, -16]], { dl: 0.12, k: 1, step: 0.1, inside: () => b.path(v % 2 ? 'M-5,-50L5,-50L8,-12L-8,-12Z' : 'M0,-42Q12,-38 9,-26Q6,-18 0,-18Q-6,-18 -9,-26Q-12,-38 0,-42Z', `fill="${T(-0.35, 0.8, 0.5)}"`) });
    b.eyes(7, -47, 3, 3);
    b.dust(back); return wing;
  },
};
