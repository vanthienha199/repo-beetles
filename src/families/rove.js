export default {
  id: 'rove', name: 'Rove beetle', latin: 'Minutula', gear: 'feelers', box: [44, 72, 76], tail: 64,
  draw(b, { pose, mix }) {
    const T = b.tone, v = b.variant(3), hot = T(0.1, 1.3, 1.5);
    b.legs(pose(13, [-26, -10, 4], 20), { w: 3.8 });
    b.feelers([[6, -58], [15, -68], [mix(20, 30, b.gear), mix(-74, -80, b.gear)]], { w: 1.8, beads: '2.6 1.2' });
    b.path('M5,66Q7,74 5,80M-5,66Q-7,74 -5,80', `stroke="${b.dark}" stroke-width="1.6" fill="none"`);
    const body = [[0, 2], [15, 2], [18, 22], [16, 46], [9, 66], [0, 71]];
    b.plate(body, { dl: -0.2, k: 0.7, step: 0.6, gloss: 0.8, inside: X => {
      for (let i = 0; i < 6; i++) { const y = 12 + i * 9.4, w = X(y) + 2; if (v === 0 ? i % 2 : v === 1 ? i > 3 : i < 2) b.path(`M${-w},${y}Q0,${y + 4} ${w},${y}L${w},${y + 9.4}Q0,${y + 13.4} ${-w},${y + 9.4}Z`, `fill="${v ? hot : T(0.06, 1.1, 0)}"`); b.path(`M${-w},${y}Q0,${y + 4} ${w},${y}`, `stroke="${b.ink}" stroke-width="1.3" fill="none"`); b.path(`M${-w},${y + 1.4}Q0,${y + 5.4} ${w},${y + 1.4}`, 'stroke="#fff" stroke-opacity=".2" stroke-width=".9" fill="none"'); }
    } });
    const back = [[0, -18], [14, -20], [19, -12], [20, 5], [15, 11], [0, 9]], wing = b.wings(back, { k: 1.15, dl: 0.05, fill: v === 2 ? b.linear([[0, T(0.2, 1.3, 1.5)], [1, T(-0.1, 1.2, 1.8)]], -14, -20, 12, 10) : undefined, sheen: v === 2 ? 0 : 1 });
    b.plate([[0, -41], [12, -41], [18, -34], [17, -22], [10, -17], [0, -16]], { dl: -0.1, step: 0.4 });
    b.plate([[0, -61], [9, -60], [15, -52], [12, -43], [0, -40]], { dl: -0.2, k: 0.8, step: 0.6 });
    b.eyes(12.6, -53, 2.6, 3.2);
    b.dust(body); return wing;
  },
};
