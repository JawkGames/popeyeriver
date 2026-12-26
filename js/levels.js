// One station every 420 px. Capitals describe the centre, digits the width.
// m mine, b boat, f fuel, s spinach, z zeppelin, p plane, g gun, i island.
// Suffix 1..5 selects a channel from left to right.
const charts = [
  'C9 C9 D8 C9 B9 C9 C9|. m1 f3 b5 s3 .',
  'C9 B8 B7 C9 D8 D7 C8 C9|m5 s3 b1 f3 m5 b2 .',
  'C9 D8 D7 C8 B8 B7 C8 C9|b1 f4 m2 s3 z5 m1 .',
  'C9 C7 B7 C9 D7 C6 C8 C9|m2 b4 i f3 z2 s4 .',
  'C9 D7 C8 B6 C9 D8 D7 C7 C9|b4 f2 m3 i s2 b4 m1 .',
  'C9 B7 C6 D8 D6 C8 B7 C7 C9|z1 m4 f2 b3 i m4 s2 .',
  'C9 D7 D6 C8 B7 B6 C8 C6 C9|p b1 i f4 m3 z2 s3 .',
  'C9 C6 B7 B8 C6 D7 C8 B6 C8 C9|m3 z4 i b2 f3 p i s3 .',
  'C9 D6 E5 D7 C8 B6 C7 D7 C6 C9|b4 s2 p i f2 m4 b3 z2 .',
  'C9 B6 A5 B8 C7 D6 D8 C7 B6 C9|g1 m4 i f3 z4 b2 i s3 .',
  'C9 C7 D6 C8 B6 A5 B7 C8 D6 C9|b2 p i g5 f2 m4 z3 b1 .',
  'C9 D6 E5 D7 C8 C6 B7 A5 B6 C7 C9|g5 z2 b4 i s4 m2 f4 p m3 .',
  'C9 B6 C8 D5 E5 D7 C8 B5 C7 D6 C9|m1+b5 i f3 p z3 i g1 s3 b4 .',
  'C9 D5 C7 B6 C8 D6 E5 D6 C8 B6 C9|p b2 m4 i f4 g5 s2 i z2 .',
  'C9 B5 A4 B6 C8 D5 C6 B8 C5 D7 C9|b3 g1 f2 i z2 m4 i p b3 .',
  'C9 C6 D5 E4 D6 C8 B5 A4 B7 C8 D5 C9|z4 m2 p b2 i f2 b4 s3 i b2 .',
  'C9 B5 C8 D6 C5 B7 C8 D5 C5 B7 C6 C9|m2+m4 i s3 b3 g1 i f3 p z4 m2 .',
  'C9 D5 E4 D7 C8 B5 C6 D8 E4 D5 C6 C9|z2 g5 m4 i f2 p i b3 m2 s4 .',
  'C9 C5 B6 A4 B7 C8 D5 E4 D7 C8 B5 C9|p b3 g1 f3 i m2 z3 b4 i m3 .',
  'C9 D5 C8 B5 A4 B6 C8 D5 C6 B8 A4 B6 C9|g5 i b3 m2 s4 i f2 p i z3 b4 .',
  'C9 B5 A4 B7 C8 D4 E4 D6 C8 B5 C6 D5 C9|m3 z3 g1 i f3 b2 m4 i p b3 s2 .',
  'C9 C5 D4 C8 B5 A4 B6 C8 D5 E4 D6 C5 C9|b2+m5 p i f2 g1 z4 i m3 b3 p m2 .',
  'C9 D4 C6 B8 C5 D6 E4 D8 C5 B5 A4 B6 C9|z3 g5 i m2 f4 b3 i p s2 m3 g1 .',
  'C9 B5 C8 D5 E4 D6 C8 C4 B6 A4 B7 C8 D5 C9|g1 i b2 z4 m3 i f4 p g1 m2 i b4 .',
  'C9 D4 E3 D7 C8 B5 A4 B6 C8 D4 C6 B8 C5 C9|b3 m3 p i f3 g1 s4 i z2 m4 i b2 .',
  'C9 B4 A3 B7 C8 D4 C6 B8 A4 B6 C8 D5 E4 D6 C9|m3 g1 z2 i f2 b4 i p m2 i g5 s3 b3 .',
  'C9 D5 C8 B4 C6 D8 E3 D5 C8 B4 A3 B6 C8 D4 C9|p i m3 b2 i f3 g5 i z3 b3 m2 i p .',
  'C9 C4 B5 A3 B7 C8 D4 E3 D6 C8 B4 C6 D8 C4 C9|g5 b2 m3 p i f3 z3 m2 i s4 b2 i g1 .',
  'C9 D4 E3 D6 C8 B4 C6 D8 C4 B5 A3 B7 C8 D4 C5 C9|z2 g5 b3 i m3 f2 i p g1 m3 s4 i b3 p .',
  'C9 B4 C8 D4 E3 D6 C8 B4 A3 B6 C8 D4 C6 B8 C4 C9|b2+m4 i p z3 g5 i f3 m3 b4 i g1 s3 i z3 .',
];
export function level(n) {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const [shape, items] = (charts[n - 1] || pick(charts.slice(-6))).split('|');
  const points = shape
    .split(' ')
    .map(([x, w]) => [360 + (x.charCodeAt(0) - 67) * 80, 170 + 35 * Number(w)]);
  const objects = [],
    islands = [];
  items.split(' ').forEach((entry, j) => {
    const d = (j + 1) * 420;
    if (entry === 'i') {
      islands.push(d);
      return;
    }
    if (entry === '.') return;
    for (let code of entry.split('+')) {
      if (n > 30 && !['f', 's'].includes(code[0]))
        code = pick(['g1', 'g5', 'p', 'b2', 'b4', 'z3', 'm3']);
      const type = {
        m: 'mine',
        g: 'gun',
        b: 'boat',
        z: 'air',
        s: 'can',
        f: 'fuel',
        p: 'plane',
      }[code[0]];
      const [c, w] = points[j + 1],
        side = (Number(code[1] || 3) - 3) / 2;
      const x = c + side * (w / 2 - (type === 'gun' ? 7 : 55));
      objects.push({ type, x, d, home: x, side, dead: false });
    }
  });
  return { points, objects, islands, length: (points.length - 1) * 420 };
}
// Reuse output during strip rasterization and collision checks.
export function banks(map, d, out = {}) {
  const t = Math.max(0, Math.min(map.points.length - 1.000001, d / 420)),
    k = Math.floor(t),
    u = t - k,
    v = u * u * (3 - 2 * u);
  const a = map.points[k],
    b = map.points[k + 1];
  out.c = a[0] + (b[0] - a[0]) * v;
  const r = (a[1] + (b[1] - a[1]) * v) / 2;
  out.l = out.c - r;
  out.r = out.c + r;
  out.isle = 0;
  for (const pos of map.islands)
    if (Math.abs(d - pos) < 265)
      out.isle = 66 * Math.sqrt(1 - ((d - pos) / 265) ** 2);
  return out;
}
