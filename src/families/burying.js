export default {
  id: 'burying', name: 'Burying beetle', latin: 'Sepultor', gear: 'feelers', box: [56, 68, 68], tail: 58,
  draw(b, { mix, pose }) {
    const T = b.tone, back = [[0, -11], [20, -13], [28, 0], [29, 24], [25, 40], [12, 43], [0, 42]], body = [[0, 34], [22, 34], [18, 52], [8, 63], [0, 65]], black = b.linear([[0, '#4a423c'], [0.5, '#241d19'], [1, '#0f0b09']], -24, -14, 20, 44);
    b.legs(pose(23, [-20, 4, 24], 22), { w: 5, colour: '#1c1512', light: '#7a6a5c', spines: 4 });
    b.feelers([[8, -49], [17, -58], [mix(22, 32, b.gear), mix(-63, -68, b.gear)]], { w: 1.8, colour: '#1c1512', club: 3.8, clubColour: T(0.12, 1.2, 0) });
    b.plate(body, { fill: '#2a211c', gloss: 0.3, inside: () => b.path('M-26,46Q0,50 26,46M-26,55Q0,59 26,55', `fill="none" stroke="${T(0.08, 0.9, 0)}" stroke-opacity=".9" stroke-width="2"`) });
    const v = b.variant(5), c = b.linear([[0, T(0.14, 1.25, 0)], [1, T(-0.02, 1.25, 0.5)]], -28, 0, 28, 0), j = () => b.jig(1.6), zig = (y, h) => { const p = [-34, -25, -17, -9, 0, 9, 17, 25, 34], up = p.map((x, i) => [x, y + (i % 2 ? -3.4 : 2.4) + j()]), low = p.map((x, i) => [x, y + h + (i % 2 ? 3.6 : -2.6) + j()]).reverse(); return 'M' + [...up, ...low].map(q => q.map(n => n.toFixed(1)).join()).join('L') + 'Z'; };
    const wing = b.wings(back, { fill: black, grooves: false, sheen: 0, gloss: 0.7, inside: () => {
      if (v === 0) b.path(zig(-1, 10) + zig(24, 9), `fill="${c}"`);
      else if (v === 1) { b.path(zig(3, 15), `fill="${c}"`); b.path('M-22,33L-9,31L-12,40L-20,40ZM22,33L9,31L12,40L20,40Z', `fill="${c}"`); }
      else if (v === 3) { b.path('M-34,-16L34,-16L34,28L18,33L8,27L0,32L-8,27L-18,33L-34,28Z', `fill="${c}"`); b.path('M-24,6L-9,4L-12,14L-22,14ZM24,6L9,4L12,14L22,14Z', 'fill="#1c1512"'); }
      else if (v === 4) b.path('M-31,-16L-10,-14L-16,-2L-10,8L-20,18L-31,14ZM31,-16L10,-14L16,-2L10,8L20,18L31,14ZM-22,44L-10,30L0,38L10,30L22,44Z', `fill="${c}"`);
      else b.path('M-31,-6L-12,-8L-6,3L-14,13L-31,12ZM31,-6L12,-8L6,3L14,13L31,12ZM-31,22L-9,20L-5,29L-13,37L-31,36ZM31,22L9,20L5,29L13,37L31,36Z', `fill="${c}"`);
    } });
    b.plate([[0, -40], [15, -39], [27, -28], [25, -15], [0, -10]], { fill: black, gloss: 0.8, inside: () => b.path('M-20,-30Q0,-22 20,-30M0,-38L0,-12', 'fill="none" stroke="#000" stroke-opacity=".6" stroke-width="1.4"') });
    b.plate([[0, -55], [10, -54], [14, -46], [11, -39], [0, -37]], { fill: black, gloss: 0.6, inside: () => b.path('M-5,-57L5,-57L3,-50L-3,-50Z', `fill="${T(0.12, 1.2, 0)}"`) });
    b.eyes(12.6, -46, 2.4, 3.2);
    b.dust(back); return wing;
  },
};
