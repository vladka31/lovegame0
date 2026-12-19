'use strict';
const Save = {
  key: 'nashiTropinki.1',
  available: true,
  read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(this.key + key)) ?? fallback;
    } catch {
      this.available = false;
      return fallback;
    }
  },
  write(key, data) {
    try {
      localStorage.setItem(this.key + key, JSON.stringify(data));
    } catch {
      this.available = false;
    }
  },
  load() {
    const s = this.read('.story', null);
    if (!s || !Number.isInteger(s.count) || s.count < 0 || s.count > 5) return null;
    return s;
  },
  commit() {
    this.write('.story', game.progress);
  },
  settings() {
    this.write('.options', options);
  },
};
const options = Object.assign(
  { music: 6, sound: 7, effects: true, muted: false },
  Save.read('.options', {})
);
