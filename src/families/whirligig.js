export default {
  id: 'whirligig', name: 'Whirligig beetle', latin: 'Gyrinulus', gear: 'feelers', box: [50, 74, 56],
  draw(b, { mix, taper, flip, r1 }) {
    const T = b.tone, back = [[0, -22], [20, -23], [32, -8], [33, 12], [24, 34], [9, 45], [0, 46]];
    b.legs([[[16, -28], [31, -44], [27, -60], [17, -70]]], { w: 4.4, spines: 0 });   // long arms, held in front
    for (const f of [p => p, flip]) {   // short paddles
      b.solid(taper(f([[24, 4], [37, 8], [45, 16]]), [7, 10, 3]) + taper(f([[20, 24], [32, 32], [37, 43]]), [7, 10, 3]), T(-0.02, 0.9, 0.2), 1.6);
    }
    b.feelers([[8, -50], [13, -55], [mix(17, 23, b.gear), mix(-57, -61, b.gear)]], { w: 2.6, club: 1.8 });
    const v = b.variant(3), pale = T(0.27, 0.8, 0.1);
    const wing = b.wings(back, { grooves: false, k: 1.15, gloss: 1.25, sheen: 1.1, inside: (X, m) => {
      if (v === 0) { let d = ''; for (let i = 0; i < 4; i++) for (const s of [1, -1]) d += `M${r1(s * 4)},${r1(-12 + i * 13)}Q${r1(s * 20)},${r1(-16 + i * 13)} ${r1(s * 40)},${r1(-6 + i * 13)}`; b.path(d, `fill="none" stroke="${pale}" stroke-width="2.4" stroke-opacity=".75"`); }
      if (v === 1) b.path('M-23,10a7,11 0 1 0 14,0a7,11 0 1 0 -14,0M9,10a7,11 0 1 0 14,0a7,11 0 1 0 -14,0', `fill="none" stroke="${pale}" stroke-width="3.4"`);
      if (v === 2) { b.path('M-40,20Q-20,14 0,24Q20,14 40,20L40,60L-40,60Z', `fill="${T(-0.2, 1.1, 0.9)}"`); b.path('M-40,20Q-20,14 0,24Q20,14 40,20', `fill="none" stroke="${pale}" stroke-width="2.6"`); }
    } });
    b.plate([[0, -40], [15, -39], [25, -30], [28, -21], [12, -20], [0, -18]], { step: 0.5, k: 1.1 });
    b.plate([[0, -55], [10, -54], [17, -46], [16, -39], [0, -36]], { dl: -0.06, step: 0.6, k: 1.1 });
    for (const s of [1, -1]) b.add(`<ellipse cx="${s * 12.6}" cy="-47" rx="3.6" ry="4.4" fill="#17120e" stroke="${b.ink}" stroke-width=".5"/><circle cx="${s * 12.6 - 1}" cy="-48.8" r="1.2" fill="#fff" fill-opacity=".85"/>`);
    b.dust(back); return wing;
  },
};
