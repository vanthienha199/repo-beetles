export default {
  id: 'may', name: 'May beetle', latin: 'Brevis', gear: 'feelers', box: [56, 74, 76], tail: 64,
  draw(b, { pose, mix, flip, r1 }) {
    const back = [[0, -16], [21, -18], [29, -6], [30, 18], [25, 40], [14, 50], [0, 47]], T = b.tone, tail = [[0, 38], [17, 40], [11, 54], [3, 66], [0, 72]];
    b.legs(pose(24, [-22, 4, 22], 22), { w: 4.4, spines: 2 });
    for (const side of [1, -1]) {   // the big fan
      b.path(`M${side * 10},-49L${side * 20},-57`, `stroke="${b.dark}" stroke-width="2"`);
      let s = ''; const l = mix(8, 12, b.gear);
      for (let i = 0; i < 6; i++) s += `<ellipse cx="${r1(l)}" cy="0" rx="${r1(l)}" ry="2" transform="translate(${side * 20} -57) rotate(${side > 0 ? -88 + i * 17 : -92 - i * 17})"/>`;
      b.add(`<g fill="${T(0.12, 0.9, 0.1)}" stroke="${b.ink}" stroke-width=".6">${s}</g>`);
    }
    b.plate(tail, { dl: -0.14, step: 0.4, gloss: 0.4, inside: () => b.path('M-24,48Q0,52 24,48', `stroke="${b.ink}" stroke-width="1" fill="none"`) });
    const v = b.variant(4), pale = T(0.28, 0.5, 0);
    b.path([p => p, flip].map(f => 'M' + f([[27, 8], [35, 13], [28, 19]]).map(p => p.join()).join('L') + 'ZM' + f([[26, 24], [33, 29], [25, 35]]).map(p => p.join()).join('L') + 'Z').join(''), `fill="#f6eeda" stroke="${b.ink}" stroke-width=".7"`);
    const wing = b.wings(back, { dl: 0.04, gloss: 0.8, inside: (X, m) => {
      if (v === 2) b.path('M-19,-20Q-23,14 -14,50M19,-20Q23,14 14,50M-8,-20Q-10,16 -6,50M8,-20Q10,16 6,50', `fill="none" stroke="${pale}" stroke-width="4" stroke-opacity=".85"`);
      if (v === 3) b.path('M-34,-2Q-16,6 0,0Q16,6 34,-2L34,10Q16,18 0,11Q-16,18 -34,10ZM-34,24Q-16,31 0,25Q16,31 34,24L34,33Q16,40 0,34Q-16,40 -34,33Z', `fill="${pale}" fill-opacity=".8"`);
      if (v === 1) { let d = ''; for (let i = 0; i < 46; i++) { const y = m.y0 + m.h * b.rnd(); d += `M${r1(X(y) * (b.rnd() * 2 - 1))},${r1(y)}l${r1(b.jig(1.6))},${r1(2 + 3 * b.rnd())}`; } b.path(d, `stroke="${pale}" stroke-width="2" stroke-opacity=".85"`); }
    } });
    b.plate([[0, -43], [14, -43], [25, -33], [28, -20], [13, -15], [0, -13]], { dl: -0.16, step: 0.4 });
    b.path('M-8,-16L8,-16Q3,-7 0,-5Q-3,-7 -8,-16Z', `fill="${T(-0.2, 0.9, 0.5)}" stroke="${b.ink}" stroke-width=".8"`);
    b.plate([[0, -57], [9, -57], [14, -50], [13, -43], [0, -41]], { dl: -0.18, step: 0.4 });
    b.eyes(13, -48, 2.8, 3.2);
    b.dust(back); return wing;
  },
};
