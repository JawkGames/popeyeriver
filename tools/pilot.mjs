import { Run } from '../js/run.js';
import { banks } from '../js/levels.js';
for (let n = 1; n <= 30; n++) {
  let r = new Run(() => {}),
    ok = false;
  for (let side of [1, -1])
    for (let sp of [1, 0, -0.2, 0.66, 0.85, 0.36, -0.5, 0.15, 0.5, 0.95, -0.7])
      for (let aim of [
        0, 25, -25, 46, -46, 72, -72, 90, -90, 35, -35, 60, -60, 15, -15,
      ]) {
        if (ok) break;
        r.start(n, 100);
        for (let i = 0; i < 3000 && r.status === 'play'; i++) {
          let b = banks(r.map, r.d + 15);
          let v = Math.min(...r.map.islands.map((d) => Math.abs(d - r.d)));
          let target =
            b.c +
            aim +
            (side * 132 - aim) * Math.max(0, Math.min(1, (440 - v) / 215));
          r.step({
            dir: Math.max(-1, Math.min(1, (target - r.x) / 6)),
            speed: sp,
            fire: true,
          });
        }
        if (r.status === 'break') ok = true;
      }
  if (!ok) throw new Error('No route found: ' + n);
}
console.log('Pilot cleared all 30 maps from start to bridge');
