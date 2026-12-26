import assert from 'node:assert/strict';
import { Run } from '../js/run.js';
import { level, banks } from '../js/levels.js';
import { LANGUAGES } from '../js/languages.js';
import { select, t } from '../js/i18n.js';
import { C } from '../js/config.js';
const idle = { dir: 0, speed: 0, fire: false };
const r = new Run(() => {});
const maps = new Set();
for (let n = 1; n <= 46; n++) {
  const m = level(n);
  if (n <= 30) maps.add(JSON.stringify(m.points));
  assert(m.objects.some((o) => o.type === 'fuel'));
  for (let d = 0; d < m.length; d += 2) {
    const b = banks(m, d);
    assert(b.l >= 0 && b.r <= 720);
    assert(b.r - b.c - b.isle > 108);
  }
  r.start(n, 100);
  r.d = r.map.length - 300;
  for (let i = 0; i < 160; i++) r.step({ ...idle, fire: true });
  assert.equal(r.status, 'clear');
  assert(r.broken);
}
assert.equal(maps.size, 30);
for (const l of LANGUAGES) {
  select(l.code);
  assert(Object.values(t).every(Boolean));
}
for (let n = 1; n <= 3; n++) {
  r.start(n, 100);
  for (let i = 0; i < 1500 && r.status === 'play'; i++)
    r.step({ ...idle, fire: true });
  assert.equal(r.status, 'break');
}
r.start(16, 100);
const old = r.map;
r.x = 0;
r.step(idle);
assert.equal(r.lives, C.lives - 1);
for (let i = 0; i < 61; i++) r.step(idle);
assert.equal(old, r.map);
assert.equal(r.n, 16);
r.start(4, 100);
r.d = r.map.islands[0];
r.x = banks(r.map, r.d).c;
r.step(idle);
assert.equal(r.status, 'crash');
r.start(1, 0.001);
r.step(idle);
assert.equal(r.lives, 0);
for (let i = 0; i < 64; i++) r.step(idle);
assert.equal(r.status, 'over');
for (const fire of [true, false]) {
  r.start(1, 25);
  const fuel = r.map.objects.find((o) => o.type === 'fuel');
  r.d = fuel.d - 180;
  r.x = fuel.x;
  for (let i = 0; i < 80; i++) r.step({ ...idle, fire });
  assert(fuel.dead);
  assert.equal(r.fuel > 90, !fire);
}
r.start(1, 90);
r.d = 2090;
r.step(idle);
assert(r.power > 4);
r.step({ ...idle, fire: true });
assert.equal(r.shots.filter((p) => p.active).length, 3);
console.log(
  '30 routes + 16 endless, bridges, tutorial, lives, islands, fuel, spread, translations OK',
);
