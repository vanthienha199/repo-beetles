export default {
  id: 'ladybird', name: 'Ladybird', latin: 'Issuella', gear: 'feelers', box: [56, 62, 64],
  draw(b, { pose, mix }) {
    const back = [[0, -27], [17, -26.5], [33, -15], [40.5, 7], [35, 31], [19, 48], [0, 53]];
    b.legs(pose(33, [-16, 6, 26], 15), { w: 4.4, spines: 0 });
    b.feelers([[6, -49], [13, -56], [mix(17, 25, b.gear), mix(-58, -64, b.gear)]], { w: 1.6, club: 2 });
    const wing = b.wings(back, { grooves: false, k: 1.12, inside: (X, m) => b.spots({ X, ...m }, '#15100d') });
    b.plate([[0, -45], [15, -44], [27, -34], [30, -24], [18, -23], [0, -21]], { fill: '#1b1512', gloss: 0.7, inside: () => {
      for (const s of [1, -1]) b.path(`M${s * 17},-46Q${s * 15},-33 ${s * 22},-27L${s * 36},-24L${s * 34},-46Z`, 'fill="#f3e7cf"');
      b.path('M-4,-22Q0,-31 4,-22Z', 'fill="#f3e7cf"');
    } });
    b.plate([[0, -54], [9, -53], [13, -46], [0, -42]], { fill: '#1b1512', gloss: 0.5 });
    b.eyes(9.5, -48.5, 2.4, 2.8, '#f3e7cf');
    b.dust(back); return wing;
  },
};
