export default {
  id: 'diver', name: 'Diving beetle', latin: 'Submersus', gear: 'feelers', box: [66, 60, 70],
  draw(b, { mix, taper, flip, r1, curve }) {
    const back = [[0, -20], [23, -22], [33, -6], [34, 17], [25, 42], [10, 58], [0, 61]], T = b.tone, rim = T(0.26, 0.9, 0.1);
    b.legs([[[16, -26], [28, -36], [34, -47], [31, -54]], [[22, -2], [40, -8], [49, 2], [55, 10]]], { w: 3.6 });
    let hair = '';
    for (const f of [p => p, flip]) {
      const oar = f([[20, 20], [42, 18], [57, 34], [62, 58]]);
      b.path(taper(oar, [8, 6.5, 5, 1.6]), `fill="${b.dark}"`);
      const s = Math.sign(oar[0][0]);
      for (let i = 0; i < 15; i++) { const q = i / 14, x = mix(46, 62, q), y = mix(21, 58, q ** 0.9); hair += `M${r1(s * x)},${r1(y)}l${r1(-s * (12 - 6 * q))},${r1(7 + 3 * q)}`; }
    }
    b.path(hair, `stroke="${b.dark}" stroke-width=".9" stroke-opacity=".8"`);
    b.feelers([[9, -49], [20, -56], [mix(28, 40, b.gear), -54]], { w: 1.4 });
    const v = b.variant(3);
    const wing = b.wings(back, { dl: -0.06, grooves: false, sheen: 0.8, gloss: 1.15, inside: (X, m) => {
      if (v === 1) { let d = ''; for (const q of [0.24, 0.46, 0.68]) { const l = [0.1, 0.35, 0.6, 0.86].map(t => [X(m.y0 + m.h * t) * q, m.y0 + m.h * t]); d += curve(l) + curve(flip(l)); } b.path(d, `fill="none" stroke="${rim}" stroke-width="2.6" stroke-opacity=".8"`); }
      if (v === 2) b.path('M-36,2Q-26,-6 -17,3Q-8,-5 0,3Q8,-5 17,3Q26,-6 36,2L36,11Q26,4 17,13Q8,5 0,13Q-8,5 -17,13Q-26,4 -36,11ZM-30,33Q-14,26 0,33Q14,26 30,33L30,39Q14,33 0,40Q-14,33 -30,39Z', `fill="${rim}" fill-opacity=".85"`);
      const e = curve([0, .12, .3, .5, .7, .88, 1].map(q => [X(m.y0 + m.h * q), m.y0 + m.h * q])); b.add(`<g fill="none" stroke="${rim}" stroke-width="9"><path d="${e}"/><path d="${e}" transform="scale(-1 1)"/></g>`); b.spots({ X, ...m }, rim, 0.7); } });
    b.plate([[0, -40], [16, -40], [25, -32], [29, -20], [14, -18], [0, -17]], { dl: -0.1, inside: () => b.path('M22,-42L32,-18M-22,-42L-32,-18', `stroke="${rim}" stroke-width="7"`) });
    b.plate([[0, -53], [10, -52], [17, -44], [15, -39], [0, -37]], { dl: -0.12, step: 0.4 });
    b.eyes(14, -44, 3, 3.6);
    b.dust(back); return wing;
  },
};
