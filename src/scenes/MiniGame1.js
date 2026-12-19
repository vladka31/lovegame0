'use strict';
class MiniGame1 extends MemoryScene {
  constructor() {
    const m = new TileMap(48, 21, '~');
    m.paint(0, 0, 48, 4, 'g');
    m.paint(0, 3, 12, 16, 'g');
    m.paint(29, 0, 19, 18, 'g');
    m.paint(31, 18, 17, 2, 'g');
    const route = [
      [54, 230],
      [136, 230],
      [136, 155],
      [266, 155],
      [266, 231],
      [420, 231],
      [420, 137],
      [502, 137],
      [550, 90],
      [658, 90],
      [688, 137],
    ];
    m.road(route, 24);
    m.paint(10, 8, 8, 3, 'p');
    m.paint(15, 9, 3, 7, 'p');
    m.paint(15, 13, 13, 3, 'p');
    m.paint(25, 7, 3, 8, 'p');
    m.paint(25, 7, 6, 3, 'p');
    super(0, m, 54, 230, 60);
    this.route = route.slice(1);
    this.sonya = new NPC(101, 230);
    this.pages = [
      [135, 192],
      [228, 150],
      [306, 231],
      [423, 167],
      [572, 88],
    ].map(([x, y]) => new Collectible(x, y, 7));
    this.hazards = [
      { x: 94, y: 230, w: 13, h: 7, kind: 'water' },
      { x: 188, y: 153, w: 11, h: 8, kind: 'branch' },
      { x: 266, y: 190, w: 10, h: 8, kind: 'goose' },
      { x: 356, y: 230, w: 14, h: 8, kind: 'water' },
      { x: 454, y: 137, w: 10, h: 8, kind: 'goose' },
      { x: 625, y: 90, w: 11, h: 7, kind: 'branch' },
    ];
    m.grove(375, 63, (x, y) => (x < 153 && y > 118) || (x > 500 && y < 180));
    m.prop('house', 85, 113, 89, 40);
    for (const [x, y] of [
      [37, 170],
      [180, 124],
      [525, 216],
      [556, 178],
      [614, 205],
      [730, 114],
      [690, 237],
    ])
      m.prop('tree' + (x % 3), x, y, 12);
    for (const [x, y] of [
      [160, 142],
      [238, 143],
      [280, 248],
      [399, 247],
      [439, 120],
      [491, 126],
    ])
      m.prop('lamp', x, y);
    this.opening = [
      ['Соня', 'Ой! Я уронила книги… Смотрите, ветер уносит мои листочки!'],
      ['Артём', 'Девушка в розовом! Погодите! У вас тут прямо на полях нарисован гусь.'],
    ];
    this.rules =
      'Собери 5 страниц и догони Соню за 60 секунд.\n\nWASD или стрелки — бежать.\nПробел — прыгать через лужи, гусей и ветки. Страницы подбираются на ходу.';
    this.ending = [
      ['Соня', 'Спасибо! Я Соня. А гусь настоящий. Видишь, опять караулит пирс.'],
      ['Артём', 'Я Артём. Книги я тоже поднял. Можно понесу? Вдруг у него ещё и на них планы.'],
      ['Соня', 'Давай. Только пойдём длинной дорогой.'],
    ];
  }
  tick(dt) {
    this.hazards[2].x = 264 + 13 * sin(this.t * 2);
    this.hazards[4].y = 136 + 12 * cos(this.t * 2);
    this.obstacles(dt, this.hazards, 91);
    if (this.sonya.follow(this.route, dt, 51)) this.sonya.dir = 2;
    for (const p of this.pages) if (near(this.hero, p, 17)) p.take(this.fx);
    this.map.focus(this.hero);
    if (near(this.hero, this.sonya, 23)) {
      if (this.pages.every(p => p.taken)) this.win();
      else if (this.sonya.node >= this.route.length) this.notify('На тропинке остались страницы');
    }
  }
  actors() {
    return [this.sonya, ...this.pages];
  }
  ground() {
    if (this.hero.x < 82) {
      icon(1, 63, 224);
      icon(1, 69, 235);
    }
    for (const h of this.hazards) this.drawObstacle(h);
  }
  details() {
    const page = this.pages.find(p => !p.taken);
    guide(this.map, page || this.sonya, page ? 7 : 17);
    heart(this.sonya.x, this.sonya.y - 38 + sin(this.t * 4));
  }
  hud() {
    this.counter(
      7,
      this.pages.filter(p => p.taken).length + '/5',
      'Собери страницы и догони Соню    ·    Пробел — прыжок'
    );
  }
}
