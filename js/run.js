import { banks, level } from './levels.js';
import { C } from './config.js';
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const pool = (n) => Array.from({ length: n }, () => ({ active: false }));
export class Run {
  constructor(sound) {
    this.sound = sound;
    this.lives = C.lives;
    this.score = 0;
    this.used = false;
    this.shots = pool(48);
    this.fx = pool(20);
    this.bank = {};
    this.start(1, 100);
  }
  start(n, fuel, retry = false) {
    if (!retry) this.map = level(n);
    this.n = n;
    this.d = 0;
    this.fuel = fuel;
    this.x = 360;
    this.t = 0;
    this.power = 0;
    this.cool = 0;
    this.warn = 0;
    this.tilt = 0;
    this.speed = 155;
    this.broken = false;
    this.delay = 0;
    this.status = 'play';
    for (const o of this.map.objects) {
      o.dead = false;
      o.fired = false;
      o.x = o.home;
    }
    for (const p of [...this.shots, ...this.fx]) p.active = false;
  }
  spawn(arr, x, d, vx, vy, enemy = false) {
    const p = arr.find((i) => !i.active);
    if (p) Object.assign(p, { x, d, vx, vy, enemy, active: true, age: 0 });
  }
  blast(x, d, id = 'boom') {
    this.spawn(this.fx, x, d, 0, 0);
    this.sound(id);
  }
  crash() {
    this.lives--;
    this.status = 'crash';
    this.delay = 1;
    this.blast(this.x, this.d, 'crash');
  }
  step(input, dt = C.step) {
    for (const p of this.fx)
      if (p.active && (p.age += dt) > 0.52) p.active = false;
    if (this.status !== 'play') {
      if (this.delay > 0 && (this.delay -= dt) <= 0) {
        if (this.status === 'crash') {
          if (this.lives) this.start(this.n, 100, true);
          else this.status = 'over';
        } else this.status = 'clear';
      }
      return;
    }
    this.t += dt;
    this.power = Math.max(0, this.power - dt);
    const base = 153 + Math.min(108, (this.n - 1) * 4);
    const target = base * (1 + input.speed * 0.37) + (this.power ? 53 : 0);
    this.speed += clamp(target - this.speed, -280 * dt, 280 * dt);
    this.d += this.speed * dt;
    this.score += this.speed * dt * (0.06 + (0.05 * this.speed) / base);
    this.x += input.dir * 355 * dt;
    this.tilt += (input.dir - this.tilt) * 0.18;
    this.fuel -= dt * (this.n < 4 ? 2.3 : 3.45);
    if (this.fuel < 23 && (this.warn -= dt) <= 0) {
      this.warn = 1.2;
      this.sound('die');
    }
    const { l, r, c, isle } = banks(this.map, this.d, this.bank);
    if (
      this.fuel <= 0 ||
      this.x < l + 32 ||
      this.x > r - 32 ||
      (isle && Math.abs(this.x - c) < isle + 28)
    )
      return this.crash();
    const gap = this.map.length - this.d;
    if (gap < 75 && (this.x < l + 70 || this.x > r - 70 || gap < 49))
      return this.crash();
    this.cool -= dt;
    if (input.fire && this.cool <= 0) {
      this.cool = this.power ? 0.115 : 0.18;
      this.sound('shot');
      this.spawn(this.shots, this.x, this.d + 38, 0, 860);
      if (this.power)
        for (const sign of [-1, 1])
          this.spawn(
            this.shots,
            this.x + sign * 25,
            this.d + 27,
            sign * 146,
            830,
          );
    }
    for (const o of this.map.objects) {
      const dy = o.d - this.d;
      if (o.dead || dy > 975 || dy < -160) continue;
      if (o.type === 'boat' || o.type === 'air') {
        const b = banks(this.map, o.d, this.bank);
        o.x = clamp(
          o.home + Math.sin(this.t * 1.6 + o.d) * 76,
          b.l + 30,
          b.r - 30,
        );
      }
      if (o.type === 'plane')
        o.x = 360 + (dy - 190) * 0.86 * (this.n % 2 ? 1 : -1);
      if (o.type === 'gun' && this.n >= 12 && !o.fired && dy < 530 && dy > 0) {
        o.fired = true;
        this.spawn(
          this.shots,
          o.x,
          o.d,
          ((this.x - o.x) * (this.speed + 165)) / dy,
          -165,
          true,
        );
      }
      if (
        Math.abs(dy) < 49 &&
        Math.abs(o.x - this.x) < (o.type === 'plane' ? 68 : 55)
      ) {
        if (o.type === 'fuel') {
          this.fuel = 100;
          this.sound('pop');
        } else if (o.type === 'can') {
          this.power = 5;
          this.sound('pickup');
        } else return this.crash();
        o.dead = true;
      }
    }
    for (const p of this.shots) {
      if (!p.active) continue;
      p.x += p.vx * dt;
      p.d += p.vy * dt;
      const dy = p.d - this.d;
      if (
        dy > 865 ||
        (!p.enemy && p.d > this.map.length + 10) ||
        dy < -88 ||
        p.x < 0 ||
        p.x > 720
      ) {
        p.active = false;
        continue;
      }
      if (p.enemy) {
        if (Math.abs(dy) < 40 && Math.abs(p.x - this.x) < 38)
          return this.crash();
        continue;
      }
      if (gap < 570 && p.d >= this.map.length - 35 && p.x > 152 && p.x < 568) {
        this.status = 'break';
        this.delay = 0.92;
        this.broken = true;
        this.score += 500;
        this.blast(360, this.map.length, 'bridge');
        for (let i = 0; i < 6; i++)
          this.spawn(
            this.fx,
            175 + i * 74,
            this.map.length + Math.sin(i) * 20,
            0,
            0,
          );
        return;
      }
      for (const o of this.map.objects) {
        if (
          o.dead ||
          o.type === 'can' ||
          Math.abs(p.d - o.d) > 38 ||
          Math.abs(p.x - o.x) > (o.type === 'plane' ? 55 : 34)
        )
          continue;
        o.dead = true;
        p.active = false;
        this.blast(o.x, o.d);
        this.score += o.type === 'fuel' ? 50 : o.type === 'mine' ? 80 : 150;
        break;
      }
    }
  }
}
