import { read, save } from './save.js';
export const audio = {
  mode: +read('sound', 0),
  clips: {},
  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const c = (this.ctx = new AudioContext());
    for (const id of [
      'pop',
      'shot',
      'boom',
      'bridge',
      'pickup',
      'motor',
      'click',
      'clear',
      'die',
      'crash',
    ])
      fetch('assets/sounds/' + id + '.ogg')
        .then((r) => r.arrayBuffer())
        .then((b) => c.decodeAudioData(b))
        .then((b) => (this.clips[id] = b))
        .catch(() => {});
    this.music = c.createGain();
    this.music.connect(c.destination);
    this.music.gain.value = this.mode ? 0 : 0.25;
    fetch('assets/sounds/orbit.ogg')
      .then((r) => r.arrayBuffer())
      .then((b) => c.decodeAudioData(b))
      .then((buffer) => {
        const loop = c.createBufferSource();
        loop.buffer = buffer;
        loop.loop = true;
        loop.connect(this.music);
        loop.start();
      })
      .catch(console.warn);
  },
  cycle() {
    this.engine(false);
    this.mode = (this.mode + 1) % 3;
    save('sound', this.mode);
    this.music.gain.value = this.mode ? 0 : 0.25;
  },
  engine(on) {
    if (!on || this.mode === 2) {
      this.loop?.stop();
      this.loop = null;
      return;
    }
    if (this.loop || !this.clips.motor) return;
    let a = (this.loop = this.ctx.createBufferSource()),
      g = this.ctx.createGain();
    a.buffer = this.clips.motor;
    a.loop = true;
    g.gain.value = 0.36;
    a.connect(g);
    g.connect(this.ctx.destination);
    a.start();
  },
  play(k) {
    if (this.mode === 2 || !this.clips[k]) return;
    const a = this.ctx.createBufferSource();
    a.buffer = this.clips[k];
    a.connect(this.ctx.destination);
    a.start();
  },
};
