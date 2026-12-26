import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url),
  sharp = require('sharp'),
  { chromium } = require('playwright');
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
const page = await browser.newPage();
const uri = (p) =>
  'data:image/png;base64,' +
  readFileSync('assets/src/' + p + '.png').toString('base64');
const font =
  'data:font/woff2;base64,' +
  readFileSync('assets/lilita-one-latin-400-normal.woff2').toString('base64');
const { cover, tiles } = await page.evaluate(
  async ([font, plane]) => {
    const face = await new FontFace('Lilita', 'url(' + font + ')').load();
    document.fonts.add(face);
    const c = document.createElement('canvas'),
      g = c.getContext('2d');
    c.width = 384;
    c.height = 128;
    let seed = 19;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 3; i++) {
      g.fillStyle = ['#0a9bb5', '#74b842', '#ffcf77'][i];
      g.fillRect(i * 128, 0, 128, 128);
      for (let j = 0; j < [15, 90, 60][i]; j++) {
        g.fillStyle = j % 2 ? '#ffffff30' : '#00294219';
        g.fillRect(
          128 * i + rnd() * 110,
          rnd() * 125,
          i ? 2 + rnd() * 4 : 5 + rnd() * 12,
          2 + rnd() * 2,
        );
      }
    }
    const tiles = c.toDataURL();
    c.width = 720;
    c.height = 1280;
    function grad(y, h, ...cols) {
      let a = g.createLinearGradient(0, y, 0, y + h);
      cols.forEach((v, i) => a.addColorStop(i / (cols.length - 1), v));
      return a;
    }
    g.fillStyle = grad(0, 720, '#0571c7', '#55ddff', '#fff0b9');
    g.fillRect(0, 0, 720, 720);
    g.fillStyle = '#fff9cf';
    g.beginPath();
    g.arc(525, 516, 155, 0, 7);
    g.fill();
    for (let j = 0; j < 45; j++) {
      g.fillStyle = '#ffffff70';
      g.beginPath();
      g.ellipse(
        rnd() * 720,
        380 + rnd() * 220,
        30 + rnd() * 98,
        10 + rnd() * 26,
        0,
        0,
        7,
      );
      g.fill();
    }
    g.fillStyle = grad(675, 605, '#31deec', '#0079ac', '#012244');
    g.fillRect(0, 675, 720, 605);
    for (let j = 0; j < 240; j++) {
      g.fillStyle = '#afffff55';
      g.fillRect(
        rnd() * 720,
        685 + rnd() * 600,
        10 + rnd() * 60,
        2 + rnd() * 4,
      );
    }
    for (let i = 0; i < 2; i++) {
      g.save();
      if (i) {
        g.translate(720, 0);
        g.scale(-1, 1);
      }
      for (let j = 0; j < 3; j++) {
        g.fillStyle = ['#248b98', '#09616d', '#043f51'][j];
        g.beginPath();
        g.moveTo(-5, 440 + j * 70);
        for (let x = 0; x <= 300 - j * 65; x += 10)
          g.lineTo(x, 445 + j * 83 + x * 0.81 + rnd() * 34);
        g.lineTo(300 - j * 65, 680 + j * 74);
        g.lineTo(0, 950 + j * 140);
        g.fill();
      }
      g.restore();
    }
    const img = new Image();
    img.src = plane;
    await img.decode();
    g.save();
    g.translate(361, 555);
    g.rotate(-0.16);
    g.drawImage(img, -352, -134, 704, 268);
    g.restore();
    g.lineJoin = 'round';
    g.textAlign = 'center';
    g.translate(360, 233);
    g.rotate(-0.055);
    const title = 'POPEYE RIVER';
    for (const [i, line] of title.split(' ').entries()) {
      const y = i ? 135 : 0;
      g.font = (i ? 176 : 148) + 'px Lilita';
      for (const [color, width, dy] of [
        ['#08243a', 32, 13],
        ['#fff5c1', 25, 0],
        ['#081e39', 17, 0],
        ['#bb3620', 7, 6],
      ]) {
        g.lineWidth = width;
        g.strokeStyle = color;
        g.strokeText(line, 0, y);
      }
      g.fillStyle = grad(y - 110, 110, '#ffffe0', '#ffdc38', '#ff9212');
      g.fillText(line, 0, y);
    }
    return { cover: c.toDataURL(), tiles };
  },
  [font, uri('cover')],
);
await browser.close();
const decode = (s) => Buffer.from(s.split(',')[1], 'base64');
await sharp(decode(cover)).webp({ quality: 94 }).toFile('assets/cover.webp');
writeFileSync('assets/src/tiles.png', decode(tiles));
await sharp('assets/src/hero.png')
  .trim()
  .resize(512, 512, { fit: 'contain', background: '#00000000' })
  .png()
  .toFile('assets/icon.png');
const frames = {},
  cells = [];
for (const [
  i,
  name,
] of 'hero boat air plane mine gun fuel can tree rock hut dock bridge ruins boom bullet water grass sand'
  .split(' ')
  .entries()) {
  const tile = i >= 16,
    size = 1254 / 4;
  const box = tile
    ? { left: (i - 16) * 128, top: 0, width: 128, height: 128 }
    : {
        left: Math.round((i % 4) * size),
        top: Math.floor(Math.floor(i / 4) * size),
        width: 313,
        height: 313,
      };
  const src = await sharp('assets/src/' + (tile ? 'tiles' : 'river') + '.png')
    .extract(box)
    .png()
    .toBuffer();
  const sprite = sharp(src);
  if (!tile) sprite.trim({ threshold: 24 }).resize(192, 192, { fit: 'inside' });
  const { data, info } = await sprite
    .png()
    .toBuffer({ resolveWithObject: true });
  const left = (i % 5) * 200 + 4,
    top = Math.floor(i / 5) * 200 + 4;
  frames[name] = [left, top, info.width, info.height];
  cells.push({ left, top, input: data });
}
await sharp({
  create: { width: 1000, height: 800, channels: 4, background: '#00000000' },
})
  .composite(cells)
  .webp({ quality: 94 })
  .toFile('assets/atlas.webp');
writeFileSync(
  'js/frames.js',
  'export const frames=' + JSON.stringify(frames) + ';\n',
);
