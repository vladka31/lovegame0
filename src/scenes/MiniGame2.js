'use strict';
class MiniGame2 extends MemoryScene {
  constructor() {
    const m = new TileMap(27, 15, 'b');
    super(1, m, 212, 129, 90);
    m.block(0, 0, 432, 82);
    m.block(0, 166, 432, 74);
    this.stations = [62, 144, 230, 352];
    this.order = 0;
    this.orders = [[8], [8, 9], [9, 10], [8, 10], [8, 9, 10]];
    this.clients = [113, 265, 185, 320, 144];
    this.tray = [];
    this.cup = false;
    this.spill = 0;
    this.nextClient();
    for (let i = 0; i < 3; i++) m.prop('shelf', this.stations[i], 82);
    m.prop('machine', 352, 83);
    for (let i = 0; i < 27; i++) m.prop('counter', i * 16 + 8, 188);
    for (const x of [18, 395]) {
      m.prop('plant', x, 88);
      m.prop('table', x + 6, 234);
    }
    m.prop('plant', 299, 86);
    this.opening = [
      ['Артём', 'Я позвал тебя в кофейню тёти Веры. Думал, в этом переулке будет тихо…'],
      [
        'Соня',
        'А там очередь до двери! Ты надел фартук поверх белой рубашки. Я вызвалась подсказывать заказы.',
      ],
    ];
    this.rules =
      'Пять заказов за 90 секунд. В пузыре над гостем — нужные продукты.\n\nWASD — идти. Нажми E у каждой нужной полки, затем у кофемашины и у гостя через стойку. Не перепутай заказ!';
    this.ending = [
      ['Соня', 'Знаешь, что я запомнила? Ты выудил из моего рукава пакетик сахара.'],
      ['Артём', 'Я его потом дома нашёл. На обороте твой номер.'],
      ['Соня', 'А ты думал, я случайно уронила?'],
    ];
  }
  nextClient() {
    this.client = new NPC(this.clients[this.order], 244);
    this.client.skin = 'npc';
    this.client.offset = (this.order % 3) * 128;
    this.client.dir = 1;
  }
  tick(dt) {
    const c = this.client;
    if (this.spill) {
      c.y += dt * 47;
      c.walk += dt * 9;
      if ((this.spill -= dt) <= 0)
        this.fail('Гость ушёл с пустыми руками. Сверяй продукты с иконками над гостем.');
      return;
    }
    const p = this.hero;
    p.update(dt, this.map, 107);
    c.moving = c.y > 216;
    if (c.moving) {
      c.y = Math.max(216, c.y - 48 * dt);
      c.walk += dt * 7;
    }
    this.station = this.stations.findIndex(x => abs(x - p.x) < 30 && p.y < 117);
    this.atCounter = p.y > 138 && abs(c.x - p.x) < 28;
    if (!input.action()) return;
    p.act = 0.25;
    if (this.station >= 0 && this.station < 3) {
      if (this.cup) return this.notify('Отнеси готовую чашку гостю');
      const id = this.station + 8;
      if (this.tray.includes(id)) this.tray.splice(this.tray.indexOf(id), 1);
      else this.tray.push(id);
      music.sfx('pick');
      this.fx.burst(p.x, p.y - 22, '#fff0bd', 5);
    } else if (this.station === 3) {
      if (this.cup) return this.notify('Напиток уже готов');
      if (!this.tray.length) return this.notify('Сначала возьми продукты с полок');
      const recipe = this.orders[this.order];
      if (this.tray.length !== recipe.length || this.tray.some(id => !recipe.includes(id))) {
        this.spill = 1;
        c.dir = 0;
        c.moving = true;
        music.sfx('splash');
        this.notify('Ой, другой рецепт!', 1);
      } else {
        this.cup = true;
        music.sfx('brew');
        this.fx.burst(351, 61, cream, 12);
        this.notify('Готово! К гостю у стойки');
      }
    } else if (this.atCounter) {
      if (!this.cup) return this.notify('Приготовь напиток у кофемашины');
      music.sfx('serve');
      this.fx.burst(c.x, c.y - 25, '#ffb763', 14);
      this.tray = [];
      this.cup = false;
      this.msgTime = 0;
      if (++this.order === 5) this.win();
      else this.nextClient();
    } else this.notify('Подойди ближе к полке, машине или гостю');
  }
  ground() {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 27; i++) tile(7, 16 * i, j * 16);
    // Потёртая ковровая дорожка с ромбами между стойкой и полками.
    const rug = ['#773439', '#b44239', '#ec9354', '#aa3934'];
    for (let i = 0; i < 4; i++) box(24 + 2 * i, 103 + i * 2, 380 - i * 4, 45 - i * 4, rug[i]);
    for (let i = 0; i < 18; i++) {
      const x = 44 + i * 20;
      for (let j = -7; j <= 7; j++) {
        box(x + j, 125 + abs(j), 1, 2, '#d2653b');
        box(x + j, 125 - abs(j), 1, 2, '#d2653b');
      }
      box(x - 1, 125, 3, 2, '#e28a50');
    }
    for (const x of [19, 404]) for (let i = 0; i < 14; i++) box(x, 105 + i * 3, 5, 1, '#ffb476');
    box(0, 82, 428, 3, '#55203370');
    box(0, 85, 428, 4, '#55203324');
    for (const x of [104, 188, 292, 403]) object('window', x, 63);
    for (let i = 0; i < 12; i++) {
      const x = 22 + i * 33,
        y = 29 + sin(i * 1.6) * 5;
      if (i < 11) line(x, y, x + 33, 29 + sin((i + 1) * 1.6) * 5, '#542332');
      oval(x, y + 2, 2, 3, cream);
      glow(x, y + 2, 13);
    }
    for (const x of [15, 412]) object('lamp', x, 67);
    for (let i = 0; i < 3; i++) {
      const x = this.stations[i];
      box(x - 22, 84, 44, 9, '#803731');
      box(x - 20, 86, 40, 5, '#bd4932');
    }
  }
  actors() {
    return [this.client];
  }
  details() {
    const p = this.hero,
      c = this.client;
    for (const x of [38, 390]) {
      icon(11, x, 162);
      steam(x, 155, this.t, 0.46);
    }
    box(0, 0, 432, 240, '#ff7b191a');
    for (let i = 0; i < 4; i++) {
      const x = this.stations[i],
        sel = this.station === i;
      oval(x, 62, 13, 13, ink);
      oval(x, 62, 12, 12, sel ? '#ffcd42' : cream);
      icon(8 + i, x, 62);
      if (sel) sparkle(x + 12, 51, glint, 2);
      glow(x, 92, 42, '#ffb44d44');
    }
    steam(361, 59, this.t, 0.68);
    steam(342, 59, this.t, 0.6);
    if (this.won) return;
    const order = this.orders[this.order],
      w = order.length * 18 + 7;
    const y = clamp(c.y - 57, 152, 163);
    cut(c.x - w / 2 - 1, y - 1, w + 2, 25, 3, ink);
    cut(c.x - w / 2, y, w, 23, 2, glint);
    for (let i = 0; i < order.length; i++) {
      const u = c.x - (order.length - 1) * 9 + i * 18;
      icon(order[i], u, y + 11);
      if (this.tray.includes(order[i])) icon(18, u + 4, y + 16, 0.55);
    }
    box(c.x - 2, y + 22, 5, 4, glint);
    if (this.cup) {
      icon(11, p.x, p.y - 39);
      steam(p.x, p.y - 46, this.t, 0.45);
    } else
      this.tray.forEach((v, i) => icon(v, p.x + (i - (this.tray.length - 1) / 2) * 13, p.y - 38, 0.85));
    if (this.atCounter && this.cup) heart(c.x, c.y - 73);
  }
  hud() {
    const hint =
      this.station === 3
        ? 'E  Сварить'
        : this.station >= 0
          ? 'E  Взять или вернуть продукт'
          : this.atCounter && this.cup
            ? 'E  Подать напиток'
            : 'Собери заказ   ·   Свари напиток   ·   Отдай гостю у стойки';
    this.counter(11, this.order + '/5', hint);
  }
}
