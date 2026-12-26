export default {
  id: 'weevil', name: 'Weevil', latin: 'Querulus', gear: 'snout', box: [54, 88, 66],
  draw(b, { pose, mix, taper }) {
    const back = [[0, -10], [15, -12], [28, 1], [33, 21], [27, 43], [11, 57], [0, 60]], L = mix(26, 44, b.gear), T = b.tone;
    b.legs(pose(24, [-18, 8, 28], 21), { w: 5.2, spines: 0 });
    const ny = -40, tip = ny - L;
    b.feelers([[3, ny - L * 0.55], [17, ny - L * 0.72], [22, ny - L * 0.8], [27, ny - L * 1.12]], { w: 1.6, club: 2.6 });
    b.path(taper([[0, ny + 4], [0, ny - L * 0.3], [0.6, ny - L * 0.75], [0, tip]], [13, 7.4, 6.4, 8.6]), `fill="${b.linear([[0, T(0.06, 0.8, 0.2)], [1, T(-0.32, 0.7, 0.7)]], -5, 0, 6, 0)}" stroke="${b.ink}" stroke-width=".9"`);
    const pale = T(0.25, 0.75, 0.15);
    const wing = b.wings(back, { beads: true, gloss: 0.55, sheen: 0.7, inside: () => {
      if (b.rnd() < 0.6) { b.path('M-36,14Q-20,8 0,20Q20,8 36,14L36,26Q18,21 0,34Q-18,21 -36,26Z', `fill="${pale}" fill-opacity=".55"`); b.path('M-14,48Q0,40 14,48L14,64L-14,64Z', `fill="${pale}" fill-opacity=".45"`); }
      else { b.path('M-40,-14L-22,-14Q-29,20 -14,60L-40,60ZM40,-14L22,-14Q29,20 14,60L40,60Z', `fill="${pale}" fill-opacity=".55"`); }
    } });
    b.plate([[0, -36], [9, -36], [18, -26], [18, -14], [0, -9]], { dl: -0.05, step: 0.3, gloss: 0.6, inside: X => { let d = ''; for (let i = 0; i < 26; i++) { const y = -34 + 24 * b.rnd(); d += `M${(X(y) * (b.rnd() * 2 - 1)).toFixed(1)},${y.toFixed(1)}h.1`; } b.path(d, 'stroke="#0a0503" stroke-opacity=".45" stroke-width="1.5" stroke-linecap="round"'); } });
    b.plate([[0, -47], [7, -46], [10.5, -40], [8, -34], [0, -32]], { dl: -0.1, step: 0.4, gloss: 0.6 });
    b.eyes(8.6, -41, 2.6, 3);
    b.dust(back); return wing;
  },
};
