'use strict';
// UI — 640×360. Мир выводится в собственных пикселях с целым масштабом ×3.
const screenCanvas = document.querySelector('#screen');
const ctx = screenCanvas.getContext('2d', { alpha: false });
const W = 640,
  H = 360,
  VW = 428,
  VH = 240,
  TAU = Math.PI * 2;
const art = {};
// В автономном подарочном HTML ресурсы встроены как data URI.
const assetPath = file => window.embeddedAssets?.[file] ?? 'assets/' + file;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const { sin, cos, round, floor, abs, hypot } = Math;
const dist = (a, b) => hypot(a.x - b.x, a.y - b.y);
const near = (a, b, r) => dist(a, b) <= r;
const noise = (x, y = 0, z = 0) => {
  let n = Math.imul(x + 1051, 3253) ^ Math.imul(y + 312, 45691) ^ Math.imul(z + 27, 5387);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
async function loadArt() {
  const files = { sunset: 'art/sunset', man: 'portraits/hero_m', woman: 'portraits/hero_f' };
  for (const name of [
    'player_m',
    'player_f',
    'npc',
    'tiles',
    'heart',
    'objects',
    'icons',
    'alphabet',
    'logo',
  ])
    files[name] = 'sprites/' + name;
  await Promise.all(
    Object.entries(files).map(
      ([key, path]) =>
        new Promise((ok, fail) => {
          const im = (art[key] = new Image());
          im.onload = ok;
          im.onerror = () => fail(path);
          im.src = assetPath(path + '.png');
        })
    )
  );
}
function uiLayer() {
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.imageSmoothingEnabled = false;
}
function worldLayer(x = 0, y = 0) {
  ctx.setTransform(3, 0, 0, 3, -2 - round(x) * 3, -round(y) * 3);
}
function box(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(round(x), round(y), round(w), round(h));
}
function oval(x, y, rx, ry, c) {
  // Строки с целыми координатами сохраняют резкий контур эллипса.
  for (let i = -ry; i <= ry; i++) {
    const half = round(rx * Math.sqrt(1 - (i * i) / (ry + 0.35) ** 2));
    box(x - half, y + i, half * 2 + 1, 1, c);
  }
}
function line(x, y, x2, y2, c, w = 1) {
  const n = Math.max(1, abs(round(x2 - x)), abs(round(y2 - y)));
  for (let i = 0; i <= n; i++) box(x + ((x2 - x) * i) / n, y + ((y2 - y) * i) / n, w, w, c);
}
function sprite(key, x, y, w, h, sx = 0, sy = 0, sw = w, sh = h) {
  ctx.drawImage(art[key], sx, sy, sw, sh, round(x), round(y), w, h);
}
function alpha(a, fn) {
  ctx.save();
  ctx.globalAlpha *= clamp(a, 0, 1);
  fn();
  ctx.restore();
}
function sparkle(x, y, c = '#fff6ad', s = 2) {
  box(x - s, y, 1 + 2 * s, 1, c);
  box(x, y - s, 1, 1 + 2 * s, c);
  box(x, y, 1, 1, '#fffdee');
}
