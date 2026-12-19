'use strict';
const ink = '#4c2431',
  cream = '#fff1bf',
  glint = '#fff8dc';
const glyphIndex = Object.fromEntries([...glyphs].map((s, i) => [s, i]));
const fontCache = new Map();
function alphabet(color) {
  if (fontCache.has(color)) return fontCache.get(color);
  const c = document.createElement('canvas'),
    p = c.getContext('2d');
  c.width = art.alphabet.width;
  c.height = art.alphabet.height;
  p.drawImage(art.alphabet, 0, 0);
  p.globalCompositeOperation = 'source-in';
  p.fillStyle = color;
  p.fillRect(0, 0, c.width, c.height);
  fontCache.set(color, c);
  return c;
}
function measure(str, size = 1, space = 1) {
  let w = 0;
  for (const s of str) w += advances[glyphIndex[s] ?? glyphIndex['?']] + space;
  return (w - space) * size;
}
function text(str, x, y, size = 2, color = ink, align = 'center', space = 1) {
  const atlas = alphabet(color);
  if (align !== 'left') x -= measure(str, size, space) / (align === 'right' ? 1 : 2);
  // y — верхняя граница прописной буквы.
  for (const s of str) {
    const i = glyphIndex[s] ?? glyphIndex['?'],
      w = advances[i];
    ctx.drawImage(
      atlas,
      (i % 16) * 8,
      floor(i / 16) * 11,
      w,
      11,
      round(x),
      round(y - 2 * size),
      w * size,
      11 * size
    );
    x += (w + space) * size;
  }
}
function lines(str, width, size = 2) {
  const result = [];
  for (const paragraph of str.split('\n')) {
    let row = '';
    for (const word of paragraph.split(' ')) {
      if (row && measure(row + ' ' + word, size) > width) {
        result.push(row);
        row = '';
      }
      row += (row ? ' ' : '') + word;
    }
    result.push(row);
  }
  return result;
}
function label(str, x, y, maxWidth, size = 2, color = ink) {
  const width = measure(str, size);
  ctx.save();
  ctx.translate(round(x), round(y));
  ctx.scale(Math.min(1, maxWidth / width), 1);
  text(str, 0, 0, size, color);
  ctx.restore();
}
function icon(id, x, y, scale = 1) {
  sprite(
    'icons',
    x - 8 * scale,
    y - 8 * scale,
    16 * scale,
    16 * scale,
    (id % 8) * 16,
    floor(id / 8) * 16,
    16,
    16
  );
}
function heart(x, y, size = 1) {
  sprite('heart', x - 5 * size, y - 5 * size, 11 * size, 10 * size, 0, 0, 11, 10);
}
function cut(x, y, w, h, r, c) {
  box(x + r, y, w - 2 * r, h, c);
  box(x, y + r, w, h - 2 * r, c);
  if (r > 1) box(x + 1, y + 1, w - 2, h - 2, c);
}
// Общая деревянная рама для писем, меню и панелей.
function frame(x, y, w, h, mode = 'paper') {
  const active = mode === 'focus',
    dark = mode === 'dark',
    wood = mode === 'wood';
  cut(x, y + 3, w, h, 4, '#29132c99');
  cut(x, y, w, h, 4, '#38182b');
  cut(x + 2, y + 2, w - 4, h - 4, 3, active ? '#fff5b0' : '#a4492b');
  cut(x + 3, y + 3, w - 6, h - 7, 2, active ? '#ffcd55' : '#f0a449');
  box(x + 5, y + 2, w - 10, 1, active ? '#ffffdd' : '#ffce70');
  cut(x + 4, y + 4, w - 8, h - 9, 2, active ? '#a34a24' : '#723023');
  const bg = dark ? '#38243d' : active ? '#ffda79' : wood ? '#efa859' : '#ffdf9a';
  cut(x + 5, y + 5, w - 10, h - 11, 1, bg);
  box(x + 6, y + 5, w - 12, 1, dark ? '#181634' : active ? '#fffccd' : wood ? '#ffd27a' : '#d48e53');
  box(x + 6, y + h - 7, w - 12, 1, dark ? '#57313f' : active ? '#f69238' : '#cd6e38');
  if (wood || active) {
    for (let i = 0; i < 32; i++) {
      const len = 2 + floor(noise(i, h) * 14);
      box(
        x + 7 + noise(i, 5) * (w - 14 - len),
        y + 7 + noise(i, 9) * (h - 16),
        len,
        1,
        i % 2 ? '#a83f221e' : '#fffdaf3d'
      );
    }
    box(x + 6, y + h - 8, w - 12, 1, active ? '#ffb438' : '#e18a43');
    for (const a of [x + 8, x + w - 10])
      for (const b of [y + 8, y + h - 11]) {
        box(a, b, 2, 2, '#9b482e');
        box(a, b, 1, 1, '#ffe294');
      }
  }
}
function pill(str, x, y, size = 1) {
  const w = measure(str, size) + 18,
    h = 7 * size + 12;
  cut(x - w / 2, y, w, h, 3, '#341d36ea');
  text(str, x, y + 5, size, glint);
}
function pointer(x, y, sign = 1) {
  for (let i = 0; i < 8; i++) box(x + sign * i, y - 7 + i, 1, 15 - i * 2, ink);
  for (let i = 1; i < 6; i++) box(x + sign * i, y - 5 + i, 1, 11 - i * 2, '#fff291');
}
function button(str, x, y, w, h, selected, id = -1, disabled = false) {
  frame(x, y, w, h, selected ? 'focus' : 'wood');
  if (id >= 0) icon(id, x + 20, y + h / 2 - 1);
  if (str) {
    label(
      str,
      x + w / 2 + (id >= 0 ? 7 : 0),
      y + h / 2 - 7,
      w - (id >= 0 ? 46 : 26),
      2,
      disabled ? '#895438' : '#54232a'
    );
  }
  if (selected) {
    const dx = floor(sin(game.t * 5) * 2);
    pointer(x - 13 + dx, y + h / 2);
    pointer(x + w + 12 - dx, y + h / 2, -1);
  }
}
function inside(x, y, w, h) {
  const m = input.mouse,
    yes = m.x >= x && m.x < x + w && m.y >= y && m.y < y + h;
  if (yes) screenCanvas.style.cursor = 'pointer';
  return yes;
}
function choose(panel, count, bounds, select) {
  const was = panel.index;
  const move = +input.hit('ArrowDown', 'KeyS') - input.hit('ArrowUp', 'KeyW');
  panel.index = (panel.index + move + count) % count;
  let click = false;
  for (let i = 0; i < count; i++)
    if (inside(...bounds(i)) && input.mouse.moved) {
      panel.index = i;
      click = input.mouse.click;
    }
  if (was !== panel.index) music.sfx('tick');
  if (input.action() || click) {
    music.sfx('select');
    select(panel.index);
  }
}
function heading(title, y = 45) {
  const half = Math.min(466, measure(title, 2));
  label(title, 320, y, 466, 2, ink);
  for (const s of [-1, 1]) sparkle(320 + s * (half / 2 + 12), y + 6, '#a54435', 3);
}
