import { banks } from './levels.js';
import { frames } from './frames.js';
export const Y = 890;
export function scenery(atlas) {
  const bank = {},
    strips = Array.from({ length: 5 }, () => {
      const c = document.createElement('canvas');
      c.width = 720;
      c.height = 384;
      return { c, g: c.getContext('2d') };
    });
  function sprite(g, key, x, y, w, h = w) {
    const f = frames[key];
    g.drawImage(atlas, f[0], f[1], f[2], f[3], x - w / 2, y - h / 2, w, h);
  }
  const patterns = {};
  for (const key of ['grass', 'water', 'sand']) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 128;
    const ctx = tile.getContext('2d');
    sprite(ctx, key, 64, 64, 128);
    patterns[key] = ctx.createPattern(tile, 'repeat');
  }
  function paint(s, map, k) {
    const g = s.g;
    s.map = map;
    s.k = k;
    g.fillStyle = patterns.water;
    g.fillRect(0, 0, 720, 384);
    const top = (k + 1) * 384;
    function land(x, w, edge) {
      g.fillStyle = '#086a84';
      g.fillRect(x - 5, edge, w + 10, 3);
      g.fillStyle = '#a3f9ea';
      g.fillRect(x - 3, edge, w + 6, 3);
      g.fillStyle = patterns.sand;
      g.fillRect(x, edge, w, 3);
      if (w > 34) {
        g.fillStyle = '#518831';
        g.fillRect(x + 14, edge, w - 28, 3);
        g.fillStyle = patterns.grass;
        g.fillRect(x + 17, edge, w - 34, 3);
      }
    }
    for (let y = 0; y < 384; y += 3) {
      const b = banks(map, top - y, bank);
      land(-20, b.l + 20, y);
      land(b.r, 740 - b.r, y);
      if (b.isle) land(b.c - b.isle, b.isle * 2, y);
    }
    for (let j = k * 3 + 3; j >= k * 3; j--) {
      const d = j * 128 + 40,
        b = banks(map, d, bank);
      for (let side of [-1, 1]) {
        let i = Math.abs(j * 17 + side * 7),
          w = side < 0 ? b.l : 720 - b.r;
        let key = [
          'tree',
          'rock',
          'tree',
          'hut',
          'tree',
          'rock',
          'dock',
          'tree',
          'hut',
        ][i % 9];
        sprite(g, key, side < 0 ? w - 65 : 785 - w, top - d, Math.min(w, 98));
        if (w > 160) sprite(g, 'tree', side < 0 ? 20 : 700, top - d + 34, 96);
      }
      if (b.isle > 50) sprite(g, 'tree', b.c, top - d, 72);
    }
  }
  return function draw(g, r, low) {
    const origin = Y + Math.round(r.d);
    for (
      let k = Math.floor(origin / 384);
      k >= Math.floor((origin - 1280) / 384);
      k--
    ) {
      const s = strips[((k % 5) + 5) % 5];
      if (s.k !== k || s.map !== r.map) paint(s, r.map, k);
      g.drawImage(s.c, 0, origin - (k + 1) * 384);
    }
    if (!low) {
      g.fillStyle = '#ffffff75';
      for (let i = 0; i < 27; i++) {
        const y = (r.t * 105 + i * 139) % 1280,
          b = banks(r.map, origin - y, bank);
        const x = b.l + 20 + ((i * 53) % (b.r - b.l - 40));
        if (!b.isle || Math.abs(x - b.c) > b.isle) g.fillRect(x, y, 15, 2);
      }
    }
    const bridgeY = origin - r.map.length;
    if (bridgeY > -100) {
      sprite(g, r.broken ? 'ruins' : 'bridge', 360, bridgeY, 540, 100);
      for (let x of [132, 588]) sprite(g, 'rock', x, bridgeY, 112, 130);
    }
    for (const o of r.map.objects) {
      const y = origin - o.d;
      if (o.dead || y < -70 || y > 1350) continue;
      const w = {
        gun: 86,
        plane: 106,
        mine: 62,
        boat: 64,
        air: 68,
        can: 57,
        fuel: 76,
      }[o.type];
      if (o.type === 'fuel' || o.type === 'can') {
        g.strokeStyle = '#ffffa5';
        g.lineWidth = 4;
        g.beginPath();
        g.arc(o.x, y, 46 + 4 * Math.sin(r.t * 6), 0, 7);
        g.stroke();
      }
      g.save();
      g.translate(o.x, y);
      if (o.type === 'plane' && r.n % 2) g.scale(-1, 1);
      sprite(
        g,
        o.type,
        0,
        0,
        w,
        o.type === 'plane'
          ? 76
          : o.type === 'boat' || o.type === 'air'
            ? 90
            : w,
      );
      g.restore();
    }
    for (const p of r.shots)
      if (p.active) {
        if (p.enemy) {
          g.fillStyle = '#e62512';
          g.strokeStyle = '#fff';
          g.lineWidth = 3;
          g.beginPath();
          g.arc(p.x, origin - p.d, 12, 0, 7);
          g.fill();
          g.stroke();
        } else sprite(g, 'bullet', p.x, origin - p.d, 14, 31);
      }
    if (r.status !== 'crash' && r.status !== 'over') {
      g.save();
      g.translate(r.x, Y);
      g.rotate(0.23 * r.tilt);
      if (!low) {
        g.fillStyle = '#eaffff99';
        for (let i = 0; i < 10; i++) {
          const v = (r.t * 235 + i * 11) % 110;
          g.globalAlpha = 1 - v / 110;
          g.fillRect((i % 2 ? 1 : -1) * (22 + v * 0.25), 31 + v, 8, 18);
        }
        g.globalAlpha = 1;
      }
      if (r.power) {
        g.shadowColor = '#bcff1a';
        g.shadowBlur = 24;
      }
      sprite(g, 'hero', 0, 0, 111 - Math.abs(r.tilt) * 22, 104);
      g.restore();
    }
    for (const p of r.fx)
      if (p.active) {
        g.globalAlpha = Math.min(1, 3 - p.age * 5.7);
        sprite(g, 'boom', p.x, origin - p.d, 66 + p.age * 178);
        g.globalAlpha = 1;
      }
  };
}
