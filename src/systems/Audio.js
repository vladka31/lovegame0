'use strict';
// Музыка запускается после первого жеста. Пулы эффектов позволяют звукам перекрываться.
const music = {
  tracks: {},
  sounds: {},
  current: null,
  started: false,
  init() {
    for (const name of ['morning', 'sunset', 'night', 'cafe']) {
      const a = new Audio(assetPath('audio/bgm_' + name + '.mp3'));
      a.loop = true;
      a.preload = 'auto';
      this.tracks[name] = a;
    }
    for (const name of [
      'tick',
      'select',
      'jump',
      'step',
      'wood',
      'sand',
      'pick',
      'splash',
      'brew',
      'serve',
      'star',
      'fail',
      'win',
      'photo',
    ]) {
      this.sounds[name] = new Audio(assetPath('audio/sfx_' + name + '.wav'));
    }
    this.apply();
  },
  unlock() {
    if (!this.started) {
      this.started = true;
      this.apply();
    }
  },
  apply() {
    for (const [name, a] of Object.entries(this.tracks)) {
      a.volume = options.music * 0.063;
      if (name === this.current && this.started && !options.muted && options.music && !document.hidden) {
        if (a.paused) a.play().catch(() => (this.started = false));
      } else a.pause();
    }
  },
  play(name) {
    this.current = name;
    this.apply();
  },
  sfx(name) {
    if (!this.started || options.muted || !options.sound) return;
    const source = this.sounds[name];
    const a = source.paused ? source : source.cloneNode();
    a.volume = options.sound * 0.07;
    a.currentTime = 0;
    a.play().catch(() => {});
  },
};
document.addEventListener('visibilitychange', () => music.apply());
