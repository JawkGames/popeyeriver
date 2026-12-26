const { chromium } = require('playwright');
const assert = require('node:assert/strict'),
  http = require('node:http'),
  fs = require('node:fs'),
  path = require('node:path');
const root = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
  const file = path.resolve(
    root,
    '.' + (req.url === '/' ? '/index.html' : req.url),
  );
  if (
    !file.startsWith(root + path.sep) ||
    !fs.statSync(file, { throwIfNoEntry: false })?.isFile()
  ) {
    res.writeHead(404);
    return res.end();
  }
  res.setHeader(
    'Content-Type',
    {
      '.js': 'text/javascript',
      '.html': 'text/html',
      '.ogg': 'audio/ogg',
      '.webp': 'image/webp',
      '.woff2': 'font/woff2',
      '.png': 'image/png',
    }[path.extname(file)] || 'application/octet-stream',
  );
  if (req.url === '/js/main.js')
    return res.end(
      fs.readFileSync(file, 'utf8') +
        '\nwindow.inspectGame=()=>({mode,run,hands:hands.size,sound:audio.mode,lang:lang.code,drag})',
    );
  fs.createReadStream(file).pipe(res);
});
async function test() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
  });
  try {
    const errors = [];
    const p = await browser.newPage({
      viewport: { width: 360, height: 640 },
      locale: 'tr-TR',
      hasTouch: true,
    });
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto('http://127.0.0.1:' + server.address().port);
    await p.waitForFunction(
      () => window.inspectGame && !document.querySelector('#load'),
    );
    const check = (expr) =>
      p.waitForFunction('window.inspectGame().' + expr, null, {
        timeout: 4000,
      });
    const tap = async (x, y) => {
      await p.touchscreen.tap(x, y);
      await p.waitForTimeout(95);
    };
    for (const i of [1, 2, 0]) {
      await tap(26, 30);
      await check('sound===' + i);
    }
    await tap(100, 530);
    await check('mode==="languages"');
    await tap(255, 443);
    await check('lang==="ar"');
    await tap(100, 530);
    await tap(105, 145);
    await check('lang==="tr"');
    await tap(253, 530);
    await tap(180, 337);
    await check('drag===1');
    await tap(180, 433);
    await tap(180, 452);
    await check('run.d>10');
    const session = await p.context().newCDPSession(p);
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [
        { x: 205, y: 400 },
        { x: 281, y: 555 },
        { x: 136, y: 510 },
      ],
    });
    await check('hands===3');
    await check('run.x>390');
    await check('run.shots.some(s=>s.active)');
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
    await p.keyboard.press('p');
    await check('mode==="paused"');
    await p.keyboard.press('p');
    await check('mode==="game"');
    await p.evaluate(() => {
      const r = inspectGame().run;
      r.lives = 1;
      r.fuel = 0;
    });
    await check('mode==="over"');
    await tap(180, 310);
    await check('run.used && inspectGame().run.lives===1');
    await p.evaluate(() => {
      const r = inspectGame().run;
      r.start(5, 55);
      r.d = r.map.length - 320;
    });
    await p.keyboard.down('Space');
    await check('mode==="clear"');
    await p.keyboard.up('Space');
    await tap(180, 310);
    await check('run.n===6 && inspectGame().run.fuel>97');
    assert.deepEqual(errors, []);
    console.log(
      'Chromium: load, language/RTL, sound, drag + speed + fire, pause, continue, full tank OK',
    );
  } finally {
    await browser.close();
  }
}
server.listen(0, '127.0.0.1', () =>
  test()
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    })
    .finally(() => server.close()),
);
