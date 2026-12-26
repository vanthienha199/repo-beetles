export default {
  id: 'tortoise', name: 'Tortoise beetle', latin: 'Dormitor', gear: 'feelers', box: [58, 64, 62],
  draw(b, { mix, pose, r1 }) {
    const rim = [[0, -46], [20, -43], [41, -26], [50, 2], [44, 28], [25, 47], [0, 54]], T = b.tone, v = b.variant(3);
    b.legs(pose(40, [-12, 8, 24], 13), { w: 4.2, spines: 0 });
    b.feelers([[7, -44], [15, -54], [mix(20, 30, b.gear), mix(-58, -64, b.gear)]], { w: 1.8, beads: '2.6 1.2' });
    const glass = b.radial([[0.4, T(0.1, 1, 0), 0.95], [0.8, T(0.24, 0.8, 0.1), 0.86], [1, T(0.12, 0.9, 0.2), 0.95]], 0, 0, 51, 53);
    b.plate(rim, { fill: glass, gloss: 0, deep: 0.2, line: 1.1, inside: () => { let d = ''; for (let i = 0; i < 26; i++) { const a = -1.4 + 6.283 * i / 26; d += `M${r1(26 * Math.cos(a))},${r1(2 + 28 * Math.sin(a))}L${r1(56 * Math.cos(a + 0.07))},${r1(2 + 58 * Math.sin(a + 0.07))}`; } if (v === 1) b.path('M-52,-22Q-30,-22 -22,-34L-30,-60L-60,-50ZM52,-22Q30,-22 22,-34L30,-60L60,-50ZM-52,22Q-34,26 -26,44L-40,64L-64,44ZM52,22Q34,26 26,44L40,64L64,44Z', `fill="${T(-0.18, 1, 0.6)}" fill-opacity=".8"`); b.path(d, `stroke="${T(-0.2, 0.9, 0.3)}" stroke-opacity=".4" stroke-width="1"`); } });
    b.path('M-41,-26Q0,-9 41,-26', `fill="none" stroke="${b.ink}" stroke-opacity=".75" stroke-width="1"`);
    b.plate([[0, -40], [13, -37], [20, -28], [13, -20], [0, -17]], { dl: -0.14, step: 0.5, gloss: 0.8, line: 0.8 });
    const back = [[0, -18], [17, -19], [29, -5], [28, 16], [17, 34], [0, 42]];
    const wing = b.wings(back, { k: 1.15, dl: -0.08, beads: true, inside: (X, m) => { if (v === 2) b.path('M0,-14L8,-2L22,0L11,9L15,24L0,15L-15,24L-11,9L-22,0L-8,-2Z', `fill="${T(0.24, 0.9, 1)}" fill-opacity=".9"`); b.spots({ X, ...m }, T(0.27, 0.7, 0.2), 0.9); } });
    b.path('M-36,-14Q-46,2 -38,22', 'fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"');
    b.dust(rim); return wing;
  },
};
