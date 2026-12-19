'use strict';
class Particles {
  items = [];
  burst(x, y, c = '#ffe470', n = 10, power = 35) {
    if (!options.effects) return;
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n;
      this.items.push({
        x,
        y,
        vx: cos(a) * power,
        vy: sin(a) * power - 25,
        c,
        life: 0.45 + Math.random() * 0.3,
      });
    }
  }
  step(dt) {
    for (const p of this.items) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 85 * dt;
      p.life -= dt;
    }
    this.items = this.items.filter(p => p.life > 0);
  }
  draw() {
    for (const p of this.items)
      if (p.life > 0.38) sparkle(p.x, p.y, p.c, 1);
      else box(p.x, p.y, 2, 1, p.c);
  }
}
function petals(t, w, h, n, leaf = false) {
  if (!options.effects) return;
  for (let i = 0; i < n; i++) {
    const d = noise(i, 5);
    const x = (noise(i, 60) * w + w * 4 - ((t * (7 + d * 9)) % w) + 10 * sin(t * 1.6 + i)) % w;
    const y = (noise(i, 61) * h + t * (9 + d * 10)) % h;
    const c = leaf ? '#e7eb6b' : i % 2 ? '#ff9baf' : '#ffc4c5';
    box(x, y, 2, 1, c);
    if (sin(i + 3 * t) > 0.1) {
      box(x + 1, y - 1, 2, 1, c);
      box(x, y + 1, 1, 1, leaf ? '#8fbd40' : '#ed628e');
    }
  }
}
function steam(x, y, t, k = 1) {
  for (let i = 0; i < 4; i++) {
    const p = (t * 0.35 + i / 4) % 1;
    alpha(0.5 * (1 - p), () =>
      oval(
        x + sin(i + 5 * p) * k * 2 - p * 6 * k,
        y - p * 20 * k,
        round((1 + p * 2) * k),
        round((1 + p) * k),
        '#fff7dd'
      )
    );
  }
}
