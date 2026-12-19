'use strict';
function tile(id, x, y) {
  sprite('tiles', x, y, 16, 16, (id % 8) * 16, floor(id / 8) * 16, 16, 16);
}
function object(name, x, y) {
  const [u, v, w, h] = objects[name];
  sprite('objects', x - floor(w / 2), y - h, w, h, u, v, w, h);
}
function terrainTile(map, i, j, t) {
  const x = i * 16,
    y = j * 16,
    k = map.get(i, j),
    v = noise(i, j),
    phase = floor(t * 3);
  const water = k === '~' || k === '=';
  const base = { g: 0, d: 4, p: 7, '~': 8, '=': 12, h: 16, c: 20, s: 24, n: 27, b: 29 }[k];
  const count = 'dsb'.includes(k) ? 3 : k === 'n' ? 2 : k === 'p' ? 1 : 4;
  tile(base + ((floor(count * v) + (water ? phase : 0)) % count), x, y);
  if (water) {
    if (v > 0.73 && sin(t * 2 + i * 41 + j) > 0.6) sparkle(x + 5, y + 7, '#fffcb2', 1);
    if (k === '~' && v < 0.081 && !map.ocean) {
      oval(x + 7, y + 9, 6, 3, '#1b7873');
      oval(x + 7, y + 8, 5, 3, '#78bb46');
      box(x + 7, y + 8, 6, 1, '#319884');
      if (v < 0.04) {
        box(x + 5, y + 5, 4, 2, '#ffb3cf');
        box(x + 6, y + 4, 2, 2, '#fff5b6');
      }
    }
  }
  if (k === 'h') {
    const below = map.get(i, j + 1) !== 'h';
    if (below) {
      box(x, y + 12, 16, 5, '#30553e');
      box(x, y + 12, 16, 2, '#407349');
      box(x, y + 17, 16, 3, '#19443244');
    }
    if (map.get(i, j - 1) !== 'h') box(x, y, 16, 1, '#afcf55');
    return;
  }
  if (k === 'g' || k === 'b' || k === 'c' || k === 'n') return;
  for (const [a, b] of [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ]) {
    const other = map.get(i + a, j + b);
    const edge = 'gn'.includes(other);
    if (k === 'p') {
      if (a && other !== 'p') {
        box(x + (a < 0 ? 0 : 14), y, 2, 16, '#63313c');
        box(x + (a < 0 ? 1 : 14), y, 1, 16, '#f1ae5e');
      }
      if (b === 1 && '~='.includes(other)) box(x, y + 13, 16, 3, '#492942');
    } else if (edge || (water && other === 's')) {
      for (let z = 0; z < 16; z += 2) {
        const depth = 1 + floor(noise(x + z, y + z) * 3);
        const u = x + (a === 1 ? 16 - depth : a === -1 ? 0 : z),
          v = y + (b === 1 ? 16 - depth : b === -1 ? 0 : z);
        const w = a ? depth : 2,
          h = b ? depth : 2;
        if (water) {
          box(u - a * 4, v - b * 4, w + 1, h + 1, '#a2ede1');
          box(u - a * 2, v - b * 2, w + 1, h + 1, edge ? '#99644a' : '#ffe6a4');
        } else box(u - a, v - b, w, h, '#cb964b');
        box(u, v, w, h, edge ? (other === 'g' ? '#86c64c' : '#447569') : '#f9d282');
      }
    }
  }
}
function fountain(x, y, t) {
  object('fountain', x, y);
  for (let i = 0; i < 30; i++) {
    const u = (noise(i, 7) + t * 0.78) % 1,
      a = i % 2 ? 1 : -1;
    const dx = u * (6 + noise(i, 8) * 21) * a,
      dy = 35 * u - 80 * u * (1 - u);
    box(x + dx, y - 54 + dy, 1, 2, i % 3 ? '#d7ffff' : '#8bdada');
    if (u > 0.84) box(x + dx, y - 19, 4, 1, '#d7ffff');
  }
}
