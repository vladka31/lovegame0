'use strict';
const spots = [
  [212, 180],
  [510, 184],
  [754, 331],
  [535, 495],
  [198, 425],
];
const memories = [
  'У озера ты собирал мои страницы. Пятую мы так и оставили закладкой.',
  'Мы просидели до закрытия. Даже мёд на дне чашки успел засахариться.',
  'На том снимке у фонтана мы оба смотрим друг на друга.',
  'От нашего замка осталась одна белая ракушка. Она всё ещё у меня в кармане.',
];
class WorldScene {
  constructor(save, intro, bloom = false) {
    this.bloom = bloom;
    this.opened = game.t;
    this.count = save.count;
    this.intro = intro;
    this.phase = [0, 0, 1, 1, 3][this.count];
    this.map = new TileMap(60, 39);
    this.makeVillage();
    this.hero = new Player(save.x, save.y);
    if (!this.map.free(save.x, save.y)) this.hero = new Player(160, 184);
    this.map.focus(this.hero);
    this.echoes = spots.map(([x, y]) => new NPC(x, y, true));
    this.target = this.echoes[this.count];
    this.fx = new Particles();
    this.timer = 0;
    if (bloom) {
      this.fx.burst(this.hero.x, this.hero.y - 15, '#ffb3bb', 24, 60);
    }
    music.play(['morning', 'sunset', 'sunset', 'night'][this.phase]);
  }
  start() {
    if (this.intro)
      game.say([
        ['Артём', 'Соня?.. Я же уснул дома. Откуда за окном озеро и наш старый пирс?'],
        ['Эхо Сони', 'Собери наши воспоминания — и я буду рядом.'],
        ['Артём', 'У перил что-то белеет. Листок из твоей книги! Я знаю, с чего начать.'],
      ]);
  }
  makeVillage() {
    const m = this.map;
    for (let j = 0; j < m.h; j++)
      for (let i = 0; i < m.w; i++) {
        const x = i * 16 + 8,
          y = j * 16 + 8;
        if (x < 55 + sin(y / 45) * 31 || ((x - 75) / 140) ** 2 + ((y - 292) / 75) ** 2 < 1)
          m.paint(i, j, 1, 1, '~');
        if (y > 537 + 14 * sin(x / 54)) m.paint(i, j, 1, 1, '=');
        else if (y > 440 + 17 * cos(x / 48) && x > 361 && x < 842) m.paint(i, j, 1, 1, 's');
      }
    m.road(
      [
        [192, 135],
        [192, 182],
        [152, 185],
        [152, 219],
      ],
      19
    );
    m.paint(8, 13, 3, 7, 'p');
    m.paint(6, 18, 7, 2, 'p');
    m.road(
      [
        [183, 180],
        [293, 180],
        [335, 147],
        [421, 147],
        [469, 183],
        [560, 183],
        [661, 216],
        [666, 276],
        [716, 324],
        [794, 324],
      ],
      21
    );
    m.road(
      [
        [515, 184],
        [515, 139],
      ],
      18
    );
    m.road(
      [
        [750, 322],
        [692, 355],
        [664, 421],
        [618, 457],
        [539, 465],
      ],
      19
    );
    m.road(
      [
        [528, 470],
        [434, 447],
        [358, 409],
        [315, 410],
        [264, 436],
        [192, 427],
        [193, 388],
      ],
      21
    );
    m.road(
      [
        [318, 166],
        [334, 240],
        [285, 296],
        [277, 368],
        [299, 419],
      ],
      17
    );
    m.road(
      [
        [285, 291],
        [371, 291],
        [466, 334],
        [615, 315],
        [673, 290],
      ],
      18
    );
    m.prop('house', 189, 144, 99, 53);
    m.prop('cafe', 514, 143, 98, 52);
    m.prop('fountain', 754, 292, 64, 28);
    m.prop('gate', 197, 387);
    m.prop('swing', 833, 281, 39, 13);
    m.prop('bench', 828, 340, 32, 12);
    m.prop('bench', 119, 432, 32, 12);
    m.prop('table', 591, 164, 34, 16);
    m.prop('table', 426, 202, 35, 14);
    m.prop('umbrella', 463, 510, 9, 10);
    m.prop('umbrella', 622, 518, 9, 10);
    m.prop('rock', 696, 481, 21, 10);
    for (const [x, y, len] of [
      [85, 145, 3],
      [253, 145, 4],
      [402, 114, 4],
      [569, 116, 6],
      [352, 389, 5],
      [667, 186, 7],
      [79, 222, 3],
      [209, 218, 3],
    ])
      for (let i = 0; i < len; i++) m.prop('fence', x + i * 16, y, 16, 6);
    for (const [x, y, i] of [
      [131, 156, 0],
      [250, 164, 0],
      [384, 130, 0],
      [478, 154, 1],
      [552, 156, 1],
      [647, 264, 1],
      [699, 307, 2],
      [804, 307, 2],
      [656, 456, 3],
      [395, 443, 3],
      [254, 401, 4],
      [149, 399, 4],
    ]) {
      const lamp = m.prop('lamp', x, y, 6, 6);
      lamp.lit = this.phase === 3 || this.count > i;
    }
    m.grove(
      760,
      119,
      (x, y) =>
        spots.some(([u, v]) => hypot(x - u, y - v) < 80) ||
        (y < 180 && x < 270) ||
        (x > 436 && x < 593 && y < 180)
    );
    for (const [x, y, n] of [
      [92, 112, 1],
      [115, 126, 0],
      [260, 116, 2],
      [293, 103, 1],
      [317, 116, 0],
      [362, 78, 2],
      [94, 203, 2],
      [284, 226, 1],
      [455, 116, 0],
      [564, 104, 2],
      [676, 320, 0],
      [800, 270, 2],
      [136, 388, 1],
      [262, 378, 2],
    ]) {
      m.prop('tree' + n, x, y, 12);
    }
    for (let i = 0; i < 60; i += 2) {
      m.prop('tree' + (i % 3), i * 16, 50 + noise(i, 5) * 24, 12);
      if (i < 21) m.prop('pine', i * 16, 531, 10);
    }
    for (let i = 0; i < 5; i++) {
      const [x, y] = spots[i];
      for (const a of [-1, 1]) m.prop('bush1', x + a * 64, y + 28);
      if (i < this.count)
        for (let b = 0; b < 22; b++) {
          const a = (b * TAU) / 22;
          const petal = m.prop(
            'flowers' + (b % 4),
            x + cos(a) * (45 + (b % 3) * 9),
            y + sin(a) * 21 + 8
          );
          if (this.bloom && i === this.count - 1) petal.bloom = game.t + 0.75 + b * 0.04;
        }
    }
  }
  remember() {
    Object.assign(game.progress, { x: round(this.hero.x), y: round(this.hero.y) });
    Save.commit();
  }
  update(dt) {
    const p = this.hero;
    this.timer += dt;
    this.fx.step(dt);
    p.update(dt, this.map);
    this.map.focus(p);
    for (const e of this.echoes) e.animate(dt);
    if (this.timer >= 2) {
      this.remember();
      this.timer = 0;
    }
    if (!input.action()) return;
    const i = this.echoes.findIndex(e => near(p, e, 38));
    if (i === -1) return;
    this.remember();
    if (i === this.count) game.enter(i);
    else
      game.say([
        [
          'Эхо Сони',
          i < this.count
            ? memories[i]
            : 'Ещё рано, Тём. Наше следующее место — ' + places[this.count] + '.',
        ],
      ]);
  }
  draw() {
    const t = game.t,
      m = this.map;
    m.begin(t);
    m.actors([...this.echoes, this.hero], t);
    m.lights(this.phase);
    for (let i = 0; i < 5; i++) {
      const p = this.echoes[i];
      if (!m.visible(p)) continue;
      if (i < this.count) {
        glow(p.x, p.y - 25, 37);
        icon(18, p.x, p.y - 39);
        if (i === 0 || i === 3)
          for (let j = 0; j < 20; j++) {
            const a = sin(t * 3 + j * 29);
            if (a > 0)
              alpha(a, () =>
                sparkle(p.x + noise(4, j) * 200 - 117, p.y + 65 + noise(12, j) * 85, glint, 2)
              );
          }
      } else if (i === this.count) {
        glow(p.x, p.y - 26, 33, '#ffdc729c');
        heart(p.x, p.y - 41 + sin(t * 4) * 2);
      }
      if (near(this.hero, p, 38) && (!this.bloom || t - this.opened > 2.3))
        pill(i === this.count ? 'E  ' + chapters[i] : 'E  Поговорить', p.x, p.y - 68);
    }
    this.fx.draw();
    uiLayer();
    petals(t, W, H, 16, this.phase === 0);
    if (this.phase > 0) fireflies(t, W, H, 44);
    worldLayer(m.x, m.y);
    guide(m, this.target);
    uiLayer();
    if (!game.dialog) {
      const place = places[this.count],
        w = measure(place, 2) + 51;
      frame(9, 8, w, 32, 'wood');
      icon([7, 11, 12, 13, 15][this.count], 26, 23);
      text(place, 42, 16, 2, ink, 'left');
      frame(510, 8, 121, 32, 'dark');
      for (let i = 0; i < 5; i++) alpha(i < this.count ? 1 : 0.27, () => heart(529 + i * 21, 24, 1.4));
      if (this.bloom && t - this.opened < 2.3) pill('Воспоминание ' + this.count + ' из 5', 320, 304, 2);
      if (this.intro) pill('WASD / стрелки   Идти      E   Позвать эхо      Esc   Пауза', 320, 331);
    }
  }
}
