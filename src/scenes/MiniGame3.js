'use strict';
class MiniGame3 extends MemoryScene {
  constructor() {
    const m = new TileMap(49, 27, 'h');
    const route = [
      [53, 338],
      [161, 338],
      [161, 199],
      [294, 199],
      [294, 340],
      [429, 340],
      [429, 103],
      [566, 103],
      [566, 159],
      [613, 159],
      [613, 238],
      [566, 238],
    ];
    const paths = [
      route,
      [
        [161, 270],
        [62, 270],
        [62, 97],
        [208, 97],
        [208, 43],
      ],
      [
        [294, 199],
        [294, 70],
        [351, 70],
        [351, 245],
      ],
      [
        [429, 270],
        [507, 270],
        [507, 366],
        [614, 366],
      ],
      [
        [427, 179],
        [477, 179],
      ],
      [
        [566, 104],
        [623, 104],
        [623, 237],
      ],
      [
        [566, 238],
        [566, 296],
        [622, 296],
      ],
    ];
    for (const points of paths) m.road(points, 35, 'g');
    for (const points of paths) m.road(points, 19);
    super(2, m, 53, 338);
    this.route = route.slice(1);
    this.sonya = new NPC(88, 338);
    this.flowers = [
      [125, 337],
      [166, 227],
      [277, 202],
      [356, 340],
      [428, 139],
      [563, 159],
    ].map(a => new Collectible(...a, 12));
    this.water = [
      [158, 285],
      [294, 263],
      [423, 235],
      [495, 100],
    ].map(([x, y]) => ({ x, y, w: 14, h: 7, kind: 'water' }));
    this.swing = { x: 212, y: 321 };
    this.bonus = false;
    m.paint(11, 18, 5, 4, 'g');
    m.prop('swing', 212, 326, 31, 9);
    m.paint(32, 10, 7, 5, 'g');
    m.prop('fountain', 565, 216, 62, 20);
    for (let i = 0; i < 5; i++) {
      m.prop('tree' + (i % 3), 690 + (i % 2) * 34, 96 + i * 65);
      m.prop('bush' + (i % 2), 661, 93 + i * 56);
    }
    for (const [x, y] of [
      [85, 240],
      [254, 174],
      [392, 308],
      [520, 78],
      [599, 327],
      [235, 91],
    ])
      m.prop('bench', x, y, 30, 9);
    for (const [x, y] of [
      [29, 289],
      [205, 187],
      [266, 313],
      [449, 346],
      [452, 91],
      [532, 232],
      [595, 232],
    ])
      m.prop('lamp', x, y);
    for (let i = 0; i < 100; i++) {
      const x = noise(i, 14) * m.width,
        y = noise(i, 135) * m.height;
      if (m.at(x, y) === 'h' && m.at(x, y - 38) === 'h')
        m.prop(i % 5 ? 'bush' + (i % 3) : 'tree2', x, y);
      if (m.at(x, y) === 'g' && x < 511) m.prop('flowers' + (i % 4), x, y);
    }
    this.opening = [
      ['Соня', 'Пойдём к фонтану через лабиринт. Я помню дорогу! По крайней мере, до качелей.'],
      ['Артём', 'А я помню, как мы три раза прошли мимо одной и той же скамейки.'],
    ];
    this.rules =
      'Иди за Соней и собери 6 цветов. Если отстанешь, она подождёт.\n\nWASD — идти, пробел — прыгать. Загляни к качелям за бонусом. В конце — фото у фонтана.';
    this.ending = [
      ['Артём', 'Готово. Я ведь поставил таймер, чтобы мы оба успели посмотреть в камеру.'],
      ['Соня', 'А я смотрела на тебя. Ты с таким серьёзным видом прятал за спиной этот букет!'],
    ];
  }
  tick(dt) {
    if (this.photo) {
      this.photo += dt;
      if (this.photo > 0.76 && !this.flash) {
        music.sfx('photo');
        this.flash = true;
      }
      if (this.photo > 3.1) this.win(0.3);
      return;
    }
    this.obstacles(dt, this.water, this.bonus ? 105 : 82);
    const p = this.hero,
      s = this.sonya;
    if (!this.bonus && near(this.swing, p, 27)) {
      this.bonus = true;
      this.fx.burst(212, 300, '#ffd57a', 18);
      music.sfx('star');
      this.notify('Ветер с качелей! Теперь ты бежишь быстрее.', 2.6);
    }
    for (const f of this.flowers) if (near(f, p, 18)) f.take(this.fx);
    // Сравниваем пройденный путь по коридорам. Через изгородь
    // прямое расстояние может быть мало даже на разных участках.
    const gap = dist(p, s),
      lead = this.along(p) - this.along(s);
    this.wait = gap > 100 && lead < 0;
    const arrived = s.follow(this.route, dt, this.wait ? 0 : lead > 58 ? 110 : 44);
    if (this.wait || arrived) s.face(p.x - s.x, p.y - s.y);
    this.map.focus(p);
    if (arrived && near(p, s, 26)) {
      if (this.flowers.some(f => !f.taken)) this.notify('Остались цветы. Соня подождёт у фонтана.');
      else {
        this.photo = 0.01;
        p.x = 553;
        p.y = s.y;
        s.x = 574;
        s.dir = p.dir = 0;
        s.moving = p.moving = false;
        this.map.focus(p);
      }
    }
  }
  along(p) {
    let px = 53,
      py = 338,
      len = 0,
      best = Infinity,
      result = 0;
    for (const [x, y] of this.route) {
      const dx = x - px,
        dy = y - py,
        size = hypot(dx, dy);
      const u = clamp(((p.x - px) * dx + (p.y - py) * dy) / (size * size), 0, 1);
      const d = hypot(p.x - px - u * dx, p.y - py - u * dy);
      if (d < best) {
        best = d;
        result = len + u * size;
      }
      px = x;
      py = y;
      len += size;
    }
    return result;
  }
  ground() {
    for (const o of this.water) this.drawObstacle(o);
  }
  actors() {
    return [this.sonya, ...this.flowers];
  }
  details() {
    const s = this.sonya,
      t = this.t;
    if (!this.photo) {
      heart(s.x, s.y - 39 + sin(3 * t));
      if (this.wait) pill('Я здесь!', s.x, s.y - 62);
      if (!this.bonus) {
        glow(212, 305, 20);
        icon(15, 212, 303 + sin(t * 3) * 2);
      }
      const flower = this.flowers.find(f => !f.taken),
        end = s.node >= this.route.length;
      guide(this.map, end && flower ? flower : s, end && flower ? 12 : 17);
      if (end && flower && this.map.visible(flower, 0)) sparkle(flower.x, flower.y - 20, glint, 3);
    } else {
      if (this.photo > 0.7) {
        s.dir = 2;
        this.hero.dir = 3;
      }
      heart(564, 195 + sin(t * 4));
      icon(12, 561, 223);
    }
  }
  overlay() {
    petals(this.t, W, H, 26);
    if (this.photo) {
      const x = round((564 - this.map.x) * 1.5),
        y = round((217 - this.map.y) * 1.5);
      const w = 143,
        h = 105;
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          line(x + a * w, y + b * h, x + a * (w - 20), y + b * h, glint, 3);
          line(x + a * w, y + b * h, x + a * w, y + b * (h - 20), glint, 3);
        }
      if (this.flash) alpha(1 - (this.photo - 0.76) * 2, () => box(0, 0, W, H, 'white'));
      if (this.photo > 1.3) pill('Наше первое фото', x, y + 69, 2);
    }
  }
  hud() {
    if (!this.photo)
      this.counter(
        12,
        this.flowers.filter(f => f.taken).length + '/6',
        this.wait
          ? 'Соня ждёт тебя   ·   Иди к сердцу'
          : 'Иди за Соней   ·   Собирай цветы   ·   Пробел — прыжок'
      );
  }
}
