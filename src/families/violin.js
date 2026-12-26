export default {
  id: 'violin', name: 'Violin beetle', latin: 'Spectator', gear: 'feelers', box: [64, 96, 66],
  draw(b, { mix, pose, r1 }) {
    const leaf = [[0, -8], [12, -15], [30, -12], [44, 6], [48, 28], [38, 49], [21, 58], [12, 49], [0, 52]], T = b.tone, g = mix(0.8, 1.15, b.gear), v = b.variant(4), pale = T(0.27, 0.8, 0.1);
    b.legs(pose(18, [-26, -4, 20], 32), { w: 3.6, spines: 2 });
    b.feelers([[5, -72], [17 * g, -90], [36 * g, -88], [52 * g, -66], [57 * g, -40]], { w: 1.4, beads: '5 2.2' });
    b.plate(leaf, { dl: 0.1, k: 0.85, deep: 0.42, gloss: 0, inside: () => {
      if (v === 1) b.path('M16,-20Q42,-6 45,24Q44,46 22,62M-16,-20Q-42,-6 -45,24Q-44,46 -22,62', `fill="none" stroke="${pale}" stroke-width="9"`);
      if (v === 2) b.path('M10,8Q30,2 52,10L52,22Q30,14 10,18ZM10,30Q28,28 50,38L46,50Q26,38 10,38ZM-10,8Q-30,2 -52,10L-52,22Q-30,14 -10,18ZM-10,30Q-28,28 -50,38L-46,50Q-26,38 -10,38Z', `fill="${pale}" fill-opacity=".9"`);
      if (v === 3) b.path('M22,-18L52,-18L52,20Q30,14 22,-18ZM-22,-18L-52,-18L-52,20Q-30,14 -22,-18Z', `fill="${T(-0.2, 1, 0.8)}" fill-opacity=".85"`);
      let d = ''; for (let i = 0; i < 13; i++) { const a = -0.95 + i * 0.2; for (const s of [1, -1]) d += `M${s * 9},${r1(4 + i * 2.6)}Q${r1(s * 24)},${r1(6 + 26 * Math.sin(a) + i)} ${r1(s * (10 + 46 * Math.cos(a)))},${r1(18 + 48 * Math.sin(a))}`; }
      b.path(d, `fill="none" stroke="${T(-0.28, 0.8, 0.5)}" stroke-opacity=".55" stroke-width=".9"`);
      b.path('M-36,-4Q-45,14 -38,40', 'fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"');
    } });
    const back = [[0, -9], [10, -10], [15, 4], [15, 28], [9, 46], [0, 50]], wing = b.wings(back, { dl: -0.1, k: 1.05, gloss: 0.9 });
    b.plate([[0, -47], [6, -46], [12, -38], [19, -28], [10, -15], [5, -9], [0, -8]], { dl: -0.02, step: 0.35 });
    b.plate([[0, -78], [6, -77], [9, -69], [6, -56], [4, -46], [0, -44]], { dl: -0.1, step: 0.4 });
    b.eyes(8, -69, 2.4, 3);
    b.dust(back); return wing;
  },
};
