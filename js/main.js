import { C, AD_CONFIG } from './config.js';
import { Run } from './run.js';
import { scenery } from './river.js';
import { read, save } from './save.js';
import { platform } from './platform.js';
import { audio } from './audio.js';
import { ads } from './ads.js';
import { LANGUAGES } from './languages.js';
import { t, lang, rtl, select } from './i18n.js';
const native = platform.isNativeApp();
platform.applyBodyClass();
const hands = new Map(),
  keys = new Set(),
  zones = [];
let mode = 'home',
  back = 'home',
  run,
  canvas,
  g,
  draw,
  cover,
  best = +read('best', 0),
  drag = +read('drag', 0),
  busy = false,
  failed = false,
  low = false,
  slow = 0,
  acc = 0;
function screen(name) {
  mode = name;
  hands.clear();
  keys.clear();
  zones.length = 0;
  failed = false;
  audio.engine(false);
  if (run && Math.floor(run.score) > best) {
    best = Math.floor(run.score);
    save('best', best);
  }
}
function play() {
  run = new Run((k) => audio.play(k));
  screen('game');
}
function pause() {
  if (mode === 'game' && run.status === 'play') screen('paused');
  else if (mode === 'paused') screen('game');
}
window.riverBack = () => {
  if (mode === 'home') return false;
  if (busy) return true;
  if (mode === 'game') pause();
  else if (mode === 'languages' || mode === 'settings') screen(back);
  else screen('home');
  return true;
};
async function fullscreen() {
  try {
    if (document.fullscreenElement) return await document.exitFullscreen();
    await document.documentElement.requestFullscreen();
    await screenOrientation();
  } catch {}
}
async function screenOrientation() {
  await window.screen.orientation?.lock?.('portrait');
}
function input() {
  const held = (id, ...buttons) =>
    buttons.some((k) => keys.has(k)) ||
    Array.from(hands.values()).some((h) => h.id === id);
  let dir =
    +held('right', 'ArrowRight', 'KeyD') - held('left', 'ArrowLeft', 'KeyA');
  for (const h of hands.values())
    if (h.id === 'drag') dir = Phaser.Math.Clamp((h.x - run.x) / 20, -1, 1);
  return {
    dir,
    speed: +held('up', 'ArrowUp', 'KeyW') - held('down', 'ArrowDown', 'KeyS'),
    fire: held('fire', 'Space'),
  };
}
function bind() {
  function coords(e) {
    const b = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - b.left) * 720) / b.width,
      y: ((e.clientY - b.top) * 1280) / b.height,
    };
  }
  canvas.onpointerdown = (e) => {
    if (busy) return;
    audio.init();
    const { x, y } = coords(e);
    canvas.setPointerCapture(e.pointerId);
    for (let i = zones.length - 1; i >= 0; i--) {
      const z = zones[i];
      if (Math.abs(x - z.x) > z.w / 2 || Math.abs(y - z.y) > z.h / 2) continue;
      if (typeof z.action === 'string')
        hands.set(e.pointerId, { id: z.action, x });
      else {
        audio.play('click');
        z.action();
      }
      return;
    }
    if (drag && mode === 'game') hands.set(e.pointerId, { id: 'drag', x });
  };
  canvas.onpointermove = (e) => {
    const h = hands.get(e.pointerId);
    if (h) h.x = coords(e).x;
  };
  canvas.onpointerup =
    canvas.onpointercancel =
    canvas.onlostpointercapture =
      (e) => hands.delete(e.pointerId);
  canvas.oncontextmenu = (e) => e.preventDefault();
  if (!native) {
    window.onkeydown = (e) => {
      if (busy || e.repeat) return;
      audio.init();
      keys.add(e.code);
      if (e.code === 'KeyP') pause();
      if (e.code === 'KeyO') fullscreen();
    };
    window.onkeyup = (e) => keys.delete(e.code);
  }
  window.onblur = () => {
    if (mode === 'game') pause();
    keys.clear();
    hands.clear();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.onblur();
      audio.ctx?.suspend();
    } else if (!busy) audio.ctx?.resume();
  });
}
async function clear() {
  screen('clear');
  audio.play('clear');
  if (run.n % AD_CONFIG.every === 0) {
    busy = true;
    await ads.maybeInterstitial();
    busy = false;
  }
}
async function reward(life) {
  busy = true;
  const success = await (life
    ? ads.showRewarded()
    : ads.showRewardedInterstitial());
  busy = false;
  if (!success) {
    failed = true;
    return;
  }
  if (life) {
    run.used = true;
    run.lives = 1;
    run.start(run.n, 100, true);
  } else run.start(run.n + 1, 100);
  screen('game');
}
const navy = '#092743',
  yellow = '#ffda54',
  white = '#fff8df';
function label(str, x, y, size = 36, color = white, w = 620) {
  g.direction = rtl ? 'rtl' : 'ltr';
  g.font = size + 'px Lilita, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.strokeStyle = navy;
  g.lineWidth = Math.max(3, size * 0.115);
  g.lineJoin = 'round';
  g.strokeText(str, x, y, w);
  g.fillStyle = color;
  g.fillText(str, x, y, w);
}
function box(x, y, w, h, fill, edge = '#65d1e2', radius = 24) {
  g.beginPath();
  g.roundRect(x - w / 2, y - h / 2, w, h, radius);
  g.fillStyle = fill;
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = edge;
  g.stroke();
}
function btn(str, x, y, w, h, action, hot = false, size = 36) {
  const held =
    typeof action === 'string' &&
    Array.from(hands.values()).some((v) => v.id === action);
  zones.push({ x, y, w, h, action });
  if (held) y += 5;
  const a = g.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  a.addColorStop(0, held ? '#fff792' : hot ? '#ffab2e' : '#167da7');
  a.addColorStop(1, hot ? '#e6421b' : '#073058');
  box(x, y + 5, w + 4, h + 4, navy, navy, h * 0.39);
  box(x, y, w, h, a, hot ? '#ffe486' : '#85e6ff', h * 0.39);
  if (str === 'Ⅱ') {
    g.fillStyle = white;
    g.fillRect(x - 13, y - 15, 9, 30);
    g.fillRect(x + 4, y - 15, 9, 30);
  } else if (action === 'left' || action === 'right') {
    const sign = action === 'left' ? -1 : 1;
    g.fillStyle = white;
    g.beginPath();
    g.moveTo(x + sign * 24, y);
    g.lineTo(x - sign * 18, y - 26);
    g.lineTo(x - sign * 18, y + 26);
    g.fill();
  } else label(str, x, y + 2, size, white, w - 20);
}
function prefs(y) {
  btn(
    lang.name,
    205,
    y,
    235,
    82,
    () => {
      back = mode;
      screen('languages');
    },
    false,
    31,
  );
  btn(
    t.settings,
    510,
    y,
    235,
    82,
    () => {
      back = mode;
      screen('settings');
    },
    false,
    31,
  );
}
function utility() {
  const y = mode === 'home' ? 57 : 157;
  btn(
    ['♫', '♪×', '×'][audio.mode],
    55,
    y,
    79,
    71,
    () => audio.cycle(),
    false,
    32,
  );
  if (!native) btn('⛶', 663, y, 79, 71, fullscreen);
  if (mode === 'game') btn('Ⅱ', native ? 665 : 567, 157, 78, 71, pause);
}
function hud() {
  box(360, 61, 694, 93, '#05233bed', '#70e4ef');
  const score = Math.floor(run.score);
  label(
    t.stage + ' ' + (run.n > 30 ? '∞ ' : '') + run.n,
    114,
    44,
    29,
    yellow,
    178,
  );
  label('♥ '.repeat(run.lives), 117, 83, 30, '#ff6151');
  label(t.best + ' ' + Math.max(best, score), 346, 43, 25, white, 244);
  label(t.score + ' ' + score, 575, 61, 35, yellow, 225);
  const flash = run.fuel < 23 && Math.sin(run.t * 12) > 0;
  box(360, 84, 248, 26, '#031f30', white, 12);
  g.fillStyle = flash ? 'red' : run.fuel < 23 ? '#ff942d' : '#60e966';
  g.fillRect(240, 74, (240 * Math.max(0, run.fuel)) / 100, 20);
  label(
    t.fuel + ' ' + Math.ceil(Math.max(0, run.fuel)) + '%',
    360,
    85,
    21,
    white,
    220,
  );
  if (mode !== 'game') return;
  utility();
  if (run.status !== 'play') return;
  if (run.map.length - run.d < 850) label(t.bridge, 360, 235, 37, yellow);
  else if (run.t < 2.2)
    label(
      t.stage + ' ' + (run.n > 30 ? '∞ ' : '') + run.n,
      360,
      330,
      56,
      yellow,
    );
  if (!drag) {
    btn('◀', 104, 1172, 150, 136, 'left', false, 57);
    btn('▶', 279, 1172, 150, 136, 'right', false, 57);
  } else label('↔  ' + t.drag, 188, 1170, 39, white, 290);
  btn('−', 104, 1031, 150, 98, 'down', false, 59);
  btn('+', 279, 1031, 150, 98, 'up', false, 59);
  btn(t.fire, 565, 1123, 232, 212, 'fire', true, 56);
}
function render() {
  zones.length = 0;
  if (mode === 'home' || mode === 'settings' || mode === 'languages')
    g.drawImage(cover, 0, 0, 720, 1280);
  else {
    draw(g, run, low);
    hud();
  }
  if (mode === 'game') return;
  if (mode === 'home') {
    label(t.best + '   ' + best, 360, 791, 42, yellow);
    btn(t.play, 360, 906, 456, 127, play, true, 65);
    prefs(1060);
    utility();
    if (!native)
      label('← →  A D     ↑ ↓  W S     SPACE     P ❚❚     O ⛶', 360, 1166, 26);
    label('JAWK   •   v' + C.surum, 360, 1235, 27, '#adefff');
    return;
  }
  g.fillStyle = '#03192999';
  g.fillRect(0, 0, 720, 1280);
  if (mode === 'languages') {
    box(360, 640, 664, 1070, '#092945f5');
    label(t.language, 360, 181, 52, yellow);
    LANGUAGES.forEach((l, i) =>
      btn(
        l.name,
        360 + (rtl ? -1 : 1) * (i % 2 ? 152 : -152),
        291 + Math.floor(i / 2) * 99,
        278,
        78,
        () => {
          select(l.code);
          screen(back);
        },
        l === lang,
        30,
      ),
    );
    btn('×', 360, 1090, 130, 82, () => screen(back));
    return;
  }
  box(360, 643, 618, 724, '#082b49f5');
  label(
    {
      settings: t.settings,
      paused: t.pause,
      over: t.over,
      clear: t.stage + ' ' + run?.n + ' ✓',
    }[mode],
    360,
    380,
    56,
    yellow,
    540,
  );
  const row = (str, y, fn, hot = false) =>
    btn(str, 360, y, 490, 90, fn, hot, 38);
  if (mode === 'settings') {
    for (const [i, str] of [t.buttons, t.drag].entries())
      row(
        str,
        550 + i * 125,
        () => {
          drag = i;
          save('drag', i);
        },
        drag === i,
      );
    row('×', 866, () => screen(back));
    return;
  }
  label(t.score + '  ' + Math.floor(run.score), 360, 475, 38);
  if (busy) {
    label('•••', 360, 660);
    return;
  }
  if (failed) label(t.error, 360, 536, 26, '#ffb48a');
  if (mode === 'paused') {
    row(t.resume, 620, pause, true);
    prefs(754);
  }
  if (mode === 'over') {
    if (!run.used)
      row((native ? t.ad + '  ' : '') + t.life, 620, () => reward(true), true);
    row(t.retry, 750, play, run.used);
  }
  if (mode === 'clear') {
    if (run.n % 5 === 0)
      row((native ? t.ad + '  ' : '') + t.tank, 620, () => reward(false), true);
    row(
      t.next,
      750,
      () => {
        run.start(run.n + 1, Math.max(65, run.fuel));
        screen('game');
      },
      run.n % 5 !== 0,
    );
  }
  row(t.menu, 888, () => screen('home'));
}
class River extends Phaser.Scene {
  preload() {
    this.load.on(
      'progress',
      (v) =>
        (document.getElementById('color').style.clipPath =
          'inset(0 ' + (100 - v * 100) + '% 0 0)'),
    );
    this.load.image('cover', 'assets/cover.webp');
    this.load.image('atlas', 'assets/atlas.webp');
  }
  create() {
    canvas = this.game.canvas;
    g = canvas.getContext('2d');
    cover = this.textures.get('cover').getSourceImage();
    draw = scenery(this.textures.get('atlas').getSourceImage());
    this.game.events.on('postrender', render);
    bind();
    ads.init(audio);
    document.fonts
      .load('36px Lilita')
      .finally(() =>
        setTimeout(() => document.getElementById('load').remove(), 260),
      );
  }
  update(time, ms) {
    if (mode !== 'game') return;
    if (ms > 1000 / C.lowFPS) slow++;
    else slow = Math.max(0, slow - 1);
    if (slow > 70) low = true;
    acc += Math.min(0.1, ms / 1000);
    const controls = input();
    while (acc >= C.step && mode === 'game') {
      acc -= C.step;
      run.step(controls);
      if (run.status === 'over') screen('over');
      if (run.status === 'clear') clear();
    }
    audio.engine(mode === 'game' && run.status === 'play');
  }
}
new Phaser.Game({
  type: Phaser.CANVAS,
  width: C.width,
  height: C.height,
  scene: River,
  audio: { noAudio: true },
  fps: { target: C.fps },
  banner: false,
});
