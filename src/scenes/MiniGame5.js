'use strict';
class MiniGame5 extends MemoryScene {
  constructor() {
    const m = new TileMap(27, 30, 'n');
    super(4, m, 214, 190);
    this.phase = 3;
    this.stars = 0;
    this.drops = [];
    this.serial = 0;
    this.next = 0.36;
    this.travel = 0;
    this.recoil = 0;
    this.hero.dir = 1;
    this.opening = [
      ['Соня', 'На нашем холме до неба рукой подать. Лови звёзды, Тём!'],
      ['Артём', 'Пятнадцать штук. Как пятнадцать ступенек от твоего подъезда до нашей скамейки.'],
    ];
    this.rules =
      'Артём поднимается сам. Собери 15 падающих звёзд. Тучка отнимет звезду и отбросит назад.\n\nA и D или ← → — в стороны. Пробел — прыгнуть за звездой.';
    // Полоса из 15 рядов повторяется, сохраняя целый шаг тайла при скролле.
    for (let i = 0; i < 15; i++) {
      const left = 10 + round(2 * sin((i * TAU) / 15));
      m.paint(left, i, 7, 1, 'd');
      m.paint(left, i + 15, 7, 1, 'd');
    }
    for (let i = 0; i < 16; i++) {
      const x = i % 2 ? 25 : 402,
        y = i * 15,
        k = i % 7 === 0 ? 'lamp' : i % 3 ? 'pine' : 'bush1';
      for (const delta of [0, 240, 480]) m.prop(k, x, y + delta);
    }
    this.fx = new Particles();
  }
  spawn() {
    const i = this.serial++,
      cloud = i % 4 === 2 || i % 9 === 5;
    let x = 68 + noise(i, 32) * 292;
    if (!cloud && i % 3 === 0) x = clamp(this.hero.x + sin(i) * 51, 60, 366);
    this.drops.push({
      x,
      y: -14,
      v: cloud ? 79 : 68 + 12 * noise(i, 41),
      cloud,
      high: !cloud && i % 4 === 3,
      i,
    });
  }
  tick(dt) {
    const p = this.hero;
    this.recoil = Math.max(0, this.recoil - dt);
    this.travel += dt * (this.recoil > 0.54 ? -62 : 34);
    this.map.y = round(240 - (((this.travel % 240) + 240) % 240));
    p.animate(dt);
    p.walk += dt * 8;
    p.moving = true;
    p.dir = 1;
    p.x = clamp(p.x + input.axis()[0] * 146 * dt, 52, 376);
    p.y = 188 + 30 * sin((Math.PI * this.recoil) / 0.95);
    if (input.hit('Space', 'KeyE') && !p.jump) {
      p.jump = 0.56;
      music.sfx('jump');
    }
    if ((this.next -= dt) <= 0) {
      this.next = 0.67;
      this.spawn();
    }
    for (const d of this.drops) {
      d.y += d.v * dt;
      d.x += sin(this.t * 3 + d.i) * dt * 13;
      const dx = abs(p.x - d.x);
      if (d.cloud) {
        if (!this.recoil && dx < 24 && abs(d.y - (p.y - 12 - p.air)) < 14) {
          this.stars = Math.max(0, this.stars - 1);
          this.recoil = 0.95;
          d.gone = true;
          this.fx.burst(d.x, d.y, '#a5c8ff');
          music.sfx('fail');
          this.notify('Тучка! Шаг назад', 0.9);
        }
      } else if (dx < 18 && abs(d.y - (p.y - 17 - p.air)) < 18 && (!d.high || p.air > 4)) {
        this.stars++;
        d.gone = true;
        music.sfx('star');
        this.fx.burst(d.x, d.y);
        if (this.stars >= 15) {
          this.win(0.9);
          break;
        }
      }
    }
    this.drops = this.drops.filter(d => !d.gone && d.y < 246);
  }
  draw() {
    const m = this.map,
      t = this.t;
    m.begin(t);
    m.actors([], t);
    m.lights(3);
    worldLayer();
    fireflies(t, VW, VH, 77);
    glow(this.hero.x, this.hero.y - 15, 44, '#ffd4766e');
    for (const d of this.drops) {
      const x = d.x,
        y = d.y;
      if (d.cloud) {
        for (const [a, b, r] of [
          [-11, 1, 7],
          [0, -3, 10],
          [11, 2, 7],
        ]) {
          oval(x + a, y + b, r + 1, r, '#201934');
          oval(x + a, y + b, r, r - 1, '#655887');
          oval(x + a, y + b - 2, r - 2, r - 3, '#998cc0');
        }
        box(x - 12, y + 1, 25, 6, '#665481');
        for (let i = 0; i < 3; i++) line(x - 9 + i * 9, y + 10, x - 11 + i * 9, y + 14, '#bcdcff');
      } else {
        glow(x, y, 20, d.high ? '#bff8ffb5' : '#ffd248ba');
        icon(15, x, y, d.high ? 1.25 : 1);
        sparkle(x + 6, y - 7, glint, 1);
        if (d.high) pill('↑', x, y - 28);
      }
    }
    if (this.recoil === 0 || floor(t * 14) % 2 === 0) this.hero.draw(t);
    this.fx.draw();
    uiLayer();
    if (game.dialog || game.modal || this.won) return;
    this.counter(
      15,
      this.stars + '/15',
      'A / D   В стороны    ·    Пробел   Прыжок к звёздам со стрелкой'
    );
    if (this.msgTime > 0) pill(this.msg, 320, 49);
  }
}
