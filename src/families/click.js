export default {
  id: 'click', name: 'Click beetle', latin: 'Unaviceps', gear: 'feelers', box: [44, 72, 72],
  draw(b, { mix, pose, r1, curve, flip }) {
    const back = [[0, -11], [16, -13], [20, -2], [18, 24], [11, 52], [4, 65], [0, 68]], T = b.tone;
    b.legs(pose(15, [-20, 0, 14], 17), { w: 3.6 });
    let comb = ''; const G = mix(0.8, 1.1, b.gear), f = [[6, -51], [14 * G, -62], [25 * G, -66], [35 * G, -62]];
    for (const side of [p => p, flip]) { const p = side(f), s = Math.sign(p[0][0]); comb += curve(p); for (let i = 0; i < 7; i++) { const q = i / 6, x = mix(10, 34, q) * G, y = -56 - 10 * Math.sin(Math.PI * (0.12 + 0.62 * q)); comb += `M${r1(s * x)},${r1(y)}l${r1(s * 2.6)},${r1(8 - 3 * q)}`; } }
    b.path(comb, `fill="none" stroke="${b.dark}" stroke-width="1.5" stroke-linecap="round"`);
    const v = b.variant(3), pale = T(0.27, 0.8, 0);
    const wing = b.wings(back, { dl: v === 1 ? -0.12 : -0.02, inside: () => {
      if (v === 1) b.path('M-22,-14L-5,-14L-9,8L-22,12ZM22,-14L5,-14L9,8L22,12ZM-22,34Q0,26 22,34L20,42Q0,35 -20,42Z', `fill="${pale}" fill-opacity=".92"`);
      if (v === 2) b.path('M-12,-14Q-14,30 -4,66M12,-14Q14,30 4,66', `fill="none" stroke="${pale}" stroke-width="5" stroke-opacity=".9"`);
    } });
    b.plate([[0, -47], [11, -47], [18, -36], [19, -22], [24, -9], [16, -13], [0, -11]], { dl: v === 1 ? -0.12 : -0.02, step: 0.3, gloss: v ? 1 : 0.6, inside: () => { if (v === 2) b.path('M-13,-49L-15,-8M13,-49L15,-8', `stroke="${pale}" stroke-width="4.4"`); } });
    if (v === 0) for (const s of [1, -1]) b.add(`<ellipse cx="${s * 9.4}" cy="-32" rx="5.6" ry="7" fill="#120c09" stroke="${T(0.28, 0.6, 0)}" stroke-width="1.7"/><circle cx="${s * 9.4 - 1.6}" cy="-35" r="1.5" fill="#fff" fill-opacity=".85"/>`);
    b.plate([[0, -57], [7, -56], [10, -50], [0, -45]], { dl: -0.14, step: 0.4, gloss: 0.6 });
    b.eyes(8.6, -51, 1.9, 2.2);
    b.dust(back); return wing;
  },
};
