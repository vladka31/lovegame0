'use strict';
class MiniGame4 extends MemoryScene {
  constructor() {
    const m = new TileMap(27, 15, 's');
    m.ocean = true;
    m.paint(0, 0, 27, 3, 'g');
    m.paint(0, 13, 27, 2, '~');
    m.block(0, 0, 432, 51);
    super(3, m, 214, 124, 60);
    this.home = { x: 214, y: 106 };
    this.blocks = 0;
    this.carry = null;
    this.items = [
      [109, 109],
      [151, 181],
      [336, 95],
      [294, 166],
      [75, 174],
      [379, 150],
      [236, 185],
      [128, 76],
      [320, 67],
      [44, 129],
      [180, 156],
      [266, 114],
    ].map(([x, y], i) => new Collectible(x, y, 13 + (i % 2)));
    this.wave = 204;
    this.hit = false;
    for (let i = 0; i < 14; i++) {
      m.prop('bush' + (i % 2), i * 33, 47);
      if (i % 2 === 0) m.prop('tree' + (i % 3), i * 33, 36);
    }
    for (const x of [44, 386]) m.prop('umbrella', x, 92, 8, 7);
    this.opening = [
      ['Соня', 'Мы вышли из электрички и сразу сняли кеды. А до моря ещё целых две остановки!'],
      ['Артём', 'Зато на пляже мы были первыми. Помнишь наш уговор? Ты строишь башни, я таскаю камни.'],
    ];
    this.rules =
      'Построй замок из 8 ракушек и камней за 60 секунд.\n\nE — взять один предмет, E у флажка — отдать. При предупреждении о волне беги вверх, иначе потеряешь один блок.';
    this.ending = [
      ['Артём', 'Солнце уже село, а ты всё поправляла ракушку у входа.'],
      ['Соня', 'Это была ручка двери. Как ты иначе вернёшься ко мне домой?'],
    ];
  }
  tick(dt) {
    const p = this.hero;
    p.update(dt, this.map, 104);
    const a = this.t % 8;
    this.soon = a >= 4 && a < 6;
    this.wave = 204 - (a > 6 ? sin(((a - 6) * Math.PI) / 2) * 83 : 0);
    if (a < 5) this.hit = false;
    if (!this.hit && p.y > this.wave + 2) {
      this.hit = true;
      this.fx.burst(p.x, p.y, '#d7fffc', 15);
      music.sfx('splash');
      if (this.blocks) {
        this.blocks--;
        this.notify('Волна смыла один блок');
        const used = this.items.find(i => i.taken && i !== this.carry);
        if (used) used.taken = false;
      } else this.notify('Волна! Беги вверх по пляжу');
      p.y = 112;
    }
    this.atHome = near(p, this.home, 30);
    this.closest = this.items
      .filter(i => !i.taken && near(i, p, 22))
      .sort((a, b) => dist(p, a) - dist(p, b))[0];
    if (!input.action()) return;
    if (this.carry) {
      if (!this.atHome) return this.notify('Отнеси находку к флажку');
      this.blocks++;
      this.carry = null;
      music.sfx('serve');
      this.fx.burst(215, 92);
      if (this.blocks === 8) {
        this.phase = 1;
        this.win(2.2);
        this.sonya = new NPC(177, 113);
        this.sonya.dir = 3;
        p.dir = 2;
        p.x = 250;
        p.y = 113;
        this.soon = false;
      }
    } else if (this.closest) {
      this.closest.take(this.fx);
      this.carry = this.closest;
    } else this.notify('Подойди к ракушке или камню');
  }
  castle() {
    const { x, y } = this.home;
    oval(x, y, 29, 9, '#c48551');
    oval(x, y - 2, 28, 8, '#f9da8e');
    const masonry = [
      [0, 0],
      [-14, -3],
      [14, -3],
      [-14, -13],
      [14, -13],
      [0, -10],
      [0, -21],
      [0, -31],
    ];
    for (let i = 0; i < this.blocks; i++) {
      const u = x + masonry[i][0] - 8,
        v = y + masonry[i][1] - 11;
      box(u, v, 17, 13, '#935039');
      box(u + 1, v + 1, 15, 10, '#da914b');
      box(u + 2, v + 2, 11, 8, '#ffbd5b');
      for (let j = 0; j < 3; j++) box(u + 1 + j * 6, v - 1, 4, 4, '#fff2a1');
      box(u + 6, v + 5, 4, 5, '#934b36');
    }
    const a = y - (this.blocks < 4 ? 18 : this.blocks < 7 ? 34 : 49);
    box(x, a - 15, 2, 18, '#854033');
    for (let i = 0; i < 10; i++) box(x + 2 + i, a - 14 + sin(i + this.t * 4) * 1, 1, 9 - i, '#e23451');
    if (this.carry) heart(x, a - 23);
  }
  ground() {
    this.castle();
  }
  actors() {
    return this.won ? [this.sonya] : this.items;
  }
  details() {
    const p = this.hero;
    if (this.carry) icon(this.carry.id, p.x, p.y - 40);
    if (this.closest && !this.carry) sparkle(this.closest.x, this.closest.y - 19, glint, 3);
    const t = this.t;
    for (let i = 0; i < 428; i += 3) {
      const y = this.wave + sin(i * 0.1 + t * 4) * 2 + sin(t + i * 0.05) * 2;
      box(i, y, 3, 242 - y, '#40baccba');
      box(i, y, 3, 3 + noise(i, 5) * 4, '#d2fff5');
      box(i, y + 6, 3, 2, '#83eded');
      if (i % 4 === 0) {
        const d = (t + i / 7) % 1;
        box(i, y - 9 * sin(d * 3), 2, 2, glint);
        box(i + 5, y + 14 + sin(i + t) * 5, 6, 1, '#dafff4');
      }
    }
    if (this.soon) pill('↑  Волна через ' + Math.ceil(6 - (this.t % 8)) + ' с  ↑', 215, 55, 2);
    if (this.won) {
      const k = clamp(2.2 - this.delay, 0, 1);
      alpha(k, () => {
        for (let j = 0; j < 24; j++)
          box(0, j * 10, 428, 10, 'rgba(239,54,78,' + (0.35 - j * 0.01) + ')');
        glow(214, 57, 152, '#ffe17897');
        for (let j = 0; j < 9; j++)
          box(178 + noise(j, 6) * 70, 212 + noise(j, 13) * 28, 4 + sin(this.t * 4 + j) * 3, 1, glint);
        heart(214, 35, 1.5);
      });
    }
  }
  hud() {
    this.counter(
      13,
      this.blocks + '/8',
      this.carry
        ? this.atHome
          ? 'E  Положить блок'
          : 'К флажку в центре   ·   E — положить'
        : 'E  Взять ракушку или камень   ·   Отнеси к флажку'
    );
  }
}
