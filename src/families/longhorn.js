export default {
  id: 'longhorn', name: 'Longhorn', latin: 'Longaevus', gear: 'feelers', box: [72, 92, 74],
  draw(b, { pose, mix, r1 }) {
    const back = [[0, -14], [14, -16], [19, -8], [17.5, 18], [14.5, 46], [8, 64], [0, 68]], g = mix(0.72, 1, b.gear), T = b.tone;
    b.legs(pose(14, [-20, 4, 16], 25), { w: 4 });
    b.feelers([[7, -47], [20, -76 * mix(0.88, 1, b.gear)], [46 * g, -84 * g], [66 * g, -54 * g], [69 * g, -8], [58 * g, 46 * g]], { w: 1.8, beads: '7 3.4', colour: b.tone(-0.4, 0.5, 0.4) });
    const kind = Math.floor(b.rnd() * 3), pale = T(0.27, 0.6, 0);
    const wing = b.wings(back, { grooves: kind === 2, inside: () => {
      if (kind === 0) for (const [y, h] of [[-3, 7], [17, 8], [39, 7]]) b.path(`M-22,${y}Q-10,${y + 5} 0,${y - 1}Q10,${y + 5} 22,${y}L22,${y + h}Q10,${y + h + 4} 0,${y + h - 3}Q-10,${y + h + 4} -22,${y + h}Z`, `fill="${pale}" fill-opacity=".92"`);
      if (kind === 1) { let d = ''; for (let i = 0; i < 9; i++) { const y = -10 + i * 8 + b.jig(1.4), x = 4 + (i % 2) * 6; for (const s of [1, -1]) d += `M${r1(s * x)},${r1(y)}l${r1(s * 3)},${r1(6 - i * 0.3)}`; } b.path(d, `fill="none" stroke="${pale}" stroke-width="3.4" stroke-opacity=".95"`); }
    } });
    b.plate([[0, -37], [9, -37], [11, -31], [17, -26], [11, -21], [10, -15], [0, -14]], { dl: -0.08, step: 0.3 });
    b.plate([[0, -54], [7, -53], [11, -46], [9, -38], [0, -36]], { dl: -0.12, step: 0.4 });
    b.eyes(9.5, -46, 2.4, 3.6);
    b.dust(back); return wing;
  },
};
