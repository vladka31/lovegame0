'use strict';
class TileMap {
  constructor(w, h, fill = 'g') {
    this.w = w;
    this.h = h;
    this.width = w * 16;
    this.height = h * 16;
    this.rows = Array.from({ length: h }, () => Array(w).fill(fill));
    this.props = [];
    this.blocks = [];
    this.x = 0;
    this.y = 0;
    this.ocean = false;
  }
  get(x, y) {
    return this.rows[y]?.[x] ?? '#';
  }
  at(x, y) {
    return this.get(floor(x / 16), floor(y / 16));
  }
  paint(x, y, w, h, k) {
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++)
      for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) this.rows[j][i] = k;
  }
  // Для тропинок задаём осевую линию в пикселях и полуширину.
  road(points, r = 20, k = 'd') {
    for (let a = 1; a < points.length; a++) {
      const [x, y] = points[a - 1],
        dx = points[a][0] - x,
        dy = points[a][1] - y;
      const n = Math.ceil(hypot(dx, dy) / 6);
      for (let l = 0; l <= n; l++) {
        const u = x + (dx * l) / n,
          v = y + (dy * l) / n;
        for (let j = floor((v - r) / 16); j <= (v + r) / 16; j++)
          for (let i = floor((u - r) / 16); i <= (u + r) / 16; i++)
            if (this.get(i, j) !== '#' && hypot(i * 16 + 8 - u, j * 16 + 8 - v) < r) this.rows[j][i] = k;
      }
    }
  }
  block(x, y, w, h) {
    this.blocks.push({ x, y, w, h });
  }
  prop(name, x, y, w = 0, h = 8) {
    const p = { name, x, y };
    this.props.push(p);
    if (w) this.block(x - w / 2, y - h, w, h);
    return p;
  }
  grove(count, seed = 1, avoid = () => false) {
    for (let i = 0; i < count; i++) {
      const x = floor(noise(i, seed) * this.width),
        y = floor(noise(i + 123, seed + 21) * this.height);
      const m = noise(i, seed + 2);
      if (!['g', 'n'].includes(this.at(x, y)) || avoid(x, y)) continue;
      if (m < 0.35) {
        if (!['g', 'n'].includes(this.at(x, y + 26)) || !['g', 'n'].includes(this.at(x, y + 12)))
          continue;
        if (this.props.some(p => hypot(p.x - x, p.y - y) < 28)) continue;
        this.prop(['tree1', 'tree0', 'tree2', 'tree1', 'pine'][i % 5], x, y, 13, 9);
      } else if (m < 0.54) this.prop('bush' + (i % 3), x, y);
      else this.prop('flowers' + (i % 4), x, y);
    }
  }
  free(x, y) {
    if (x < 6 || y < 17 || x > this.width - 6 || y > this.height - 4) return false;
    for (const a of [-4, 4])
      for (const b of [-2, 1]) if ('#h~='.includes(this.at(x + a, y + b))) return false;
    return !this.blocks.some(b => x + 4 > b.x && x - 4 < b.x + b.w && y + 1 > b.y && y - 2 < b.y + b.h);
  }
  focus(p) {
    this.x = clamp(round(p.x - VW / 2), 0, Math.max(0, this.width - VW));
    this.y = clamp(round(p.y - VH / 2 - 12), 0, Math.max(0, this.height - VH));
  }
  visible(p, r = 48) {
    return p.x >= this.x - r && p.x < this.x + VW + r && p.y >= this.y - r && p.y < this.y + VH + r;
  }
  begin(t) {
    worldLayer(this.x, this.y);
    for (let j = floor(this.y / 16); j < Math.min(this.h, (this.y + VH) / 16); j++)
      for (let i = floor(this.x / 16); i < Math.min(this.w, (this.x + VW) / 16); i++)
        terrainTile(this, i, j, t);
    for (const p of this.props) {
      if (!this.visible(p, 108)) continue;
      const { name, x, y } = p;
      if (name.startsWith('flowers')) {
        const growth = clamp(1 + (t - (p.bloom ?? 0)) * 3, 0, 1);
        if (growth === 1) object(name, x, y);
        else if (growth > 0) {
          const [sx, sy, w, h] = objects[name];
          sprite('objects', x - 8, y - round(h * growth), w, round(h * growth), sx, sy, w, h);
        }
      } else if (name.startsWith('tree') || name === 'pine' || name.startsWith('bush'))
        oval(x, y - 3, name[0] === 'b' ? 12 : 20, 6, '#17444847');
      else if (['cafe', 'house', 'bench', 'fountain'].includes(name))
        oval(x, y - 3, objects[name][2] / 2, 7, '#65364040');
    }
  }
  actors(actors, t) {
    const items = this.props
      .filter(p => !p.name.startsWith('flowers') && this.visible(p, 105))
      .concat(actors);
    items.sort((a, b) => a.y - b.y);
    for (const p of items) {
      if (p.draw) {
        p.draw(t);
        continue;
      }
      const { name, x, y } = p;
      // Когда персонаж заходит за крону, она становится полупрозрачной.
      const [, , w, h] = objects[name];
      const covered =
        h >= 39 &&
        actors.some(a => a instanceof Player && a.y <= y && a.y > y - h && abs(a.x - x) < w / 2 + 4);
      const render = () => (name === 'fountain' ? fountain(x, y, t) : object(name, x, y));
      if (covered) alpha(0.47, render);
      else render();
      if (name === 'lamp' && p.lit !== false) {
        glow(x, y - 30, 20);
        box(x - 1, y - 32, 2, 4, '#fff7b2');
      }
      if (name === 'house' || name === 'cafe') steam(x + 29, y - 100, t, 1.1);
      if (name === 'table') steam(x - 6, y - 29, t, 0.45);
      if (p.after) p.after(t);
    }
  }
  lights(phase) {
    tint(phase, this.x, this.y);
    for (const { x, y, name, lit } of this.props) {
      if (!this.visible({ x, y }, 110)) continue;
      if (name === 'lamp' && lit !== false) {
        glow(x, y - 30, phase ? 39 : 19);
        box(x - 1, y - 33, 2, 6, '#ffef87');
      }
      if (phase && ['cafe', 'house'].includes(name)) {
        for (const a of [-32, 29]) glow(x + a, y - 30, 31, '#ffbc45bc');
      }
    }
  }
}
function guide(map, target, token = 17) {
  // За границей камеры цель превращается в компас на краю экрана.
  const dx = target.x - map.x - VW / 2,
    dy = target.y - map.y - VH / 2;
  const f = Math.min(1, 186 / abs(dx), 73 / abs(dy));
  if (f >= 1) return;
  const x = VW / 2 + dx * f + map.x,
    y = VH / 2 + dy * f + map.y;
  ctx.save();
  ctx.translate(round(x), round(y));
  ctx.rotate(Math.atan2(dy, dx) + Math.PI / 2);
  icon(21, 0, -13);
  ctx.restore();
  oval(x, y, 10, 10, ink);
  oval(x, y, 9, 9, '#ffda88');
  icon(token, x, y);
}
