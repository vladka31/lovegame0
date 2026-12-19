'use strict';
// Общий жизненный цикл воспоминаний. Часы идут только при управлении героем.
class MemoryScene {
  constructor(id, map, x, y, limit = 0) {
    this.id = id;
    this.map = map;
    this.hero = new Player(x, y);
    this.map.focus(this.hero);
    this.fx = new Particles();
    this.t = 0;
    this.limit = limit;
    this.time = limit;
    this.phase = 0;
    this.msg = '';
    this.msgTime = 0;
    this.won = false;
    music.play(['morning', 'cafe', 'morning', 'sunset', 'night'][id]);
  }
  start() {
    game.say(this.opening, () => {
      const go = () => game.close();
      game.panel(chapters[this.id], this.rules, [['Начать', go]], go);
    });
  }
  notify(s, d = 1.6) {
    this.msg = s;
    this.msgTime = d;
  }
  fail(message) {
    music.sfx('fail');
    const retry = () => game.set(new stages[this.id]()),
      leave = () => (game.replay ? game.gallery() : game.world());
    game.panel(
      'Ещё раз?',
      message,
      [
        ['Повторить', retry],
        [game.replay ? 'К воспоминаниям' : 'В деревню', leave],
      ],
      leave
    );
  }
  win(delay = 1) {
    if (this.won) return;
    this.won = true;
    this.delay = delay;
    this.hero.moving = false;
    music.sfx('win');
    this.fx.burst(this.hero.x, this.hero.y - 21, '#ffd472', 24, 52);
  }
  update(dt) {
    this.t += dt;
    this.msgTime -= dt;
    this.fx.step(dt);
    if (this.won) {
      this.delay -= dt;
      if (this.delay <= 0) {
        if (this.ending) game.say(this.ending, () => game.finish(this.id));
        else game.finish(this.id);
      }
      return;
    }
    this.tick(dt);
    if (!this.won && this.limit && (this.time -= dt) <= 0) this.fail('Время вышло. Попробуем ещё раз?');
  }
  draw() {
    const m = this.map;
    m.begin(this.t);
    this.ground?.();
    m.actors([...(this.actors?.() || []), this.hero], this.t);
    m.lights(this.phase);
    this.details?.();
    this.fx.draw();
    uiLayer();
    this.overlay?.();
    if (game.dialog || game.modal || this.won) return;
    this.hud();
    if (this.msgTime > 0) pill(this.msg, 320, 49);
  }
  counter(id, value, hint) {
    const title = chapters[this.id],
      w = measure(title, 2) + 29;
    frame(9, 8, w, 31, 'wood');
    text(title, 24, 16, 2, ink, 'left');
    const right = this.limit ? 523 : 629,
      a = measure(value, 2) + 47;
    frame(right - a, 8, a, 31);
    icon(id, right - a + 17, 23);
    text(value, right - 12, 16, 2, ink, 'right');
    if (this.limit) {
      frame(528, 8, 102, 31, 'dark');
      icon(16, 546, 23);
      const n = Math.max(0, Math.ceil(this.time));
      text(
        floor(n / 60) + ':' + String(n % 60).padStart(2, '0'),
        614,
        16,
        2,
        n < 11 ? '#ff8b6a' : glint,
        'right'
      );
    }
    if (hint) pill(hint, 320, 333);
  }
  // Низкие препятствия требуют прыжка. После приземления на препятствие
  // герой возвращается на последний надёжный участок дороги.
  obstacles(dt, items, speed = 88) {
    const p = this.hero;
    this.bump = Math.max(0, (this.bump || 0) - dt);
    const prev = { x: p.x, y: p.y };
    p.update(dt, this.map, speed, true);
    const touching = items.find(a => abs(a.x - p.x) < a.w && abs(a.y - p.y) < a.h);
    if (!touching) this.safe = { x: p.x, y: p.y };
    else if (p.air < 2) {
      Object.assign(p, this.safe || prev);
      if (!this.bump) {
        this.bump = 0.6;
        music.sfx('splash');
        this.notify('Пробел — перепрыгнуть', 1);
        this.fx.burst(p.x, p.y, '#a8feff', 8);
      }
    }
  }
  drawObstacle(o) {
    const { x, y, kind } = o;
    if (kind === 'goose') object('goose', x, y + 3);
    if (kind === 'branch') {
      line(x - 11, y + 2, x + 10, y - 4, '#602f2f', 4);
      line(x - 11, y + 2, x + 10, y - 4, '#ba6638', 2);
      line(x + 3, y, x + 7, y - 8, '#502837', 2);
      oval(x + 7, y - 8, 3, 2, '#609131');
    }
    if (kind === 'water') {
      oval(x, y, 15, 7, '#ad7144');
      oval(x, y, 14, 6, '#4499ba');
      oval(x, y + 1, 13, 5, '#76d4dd');
      box(x - 8, y, 7, 1, glint);
      box(x + 6, y - 2, 3, 1, glint);
    }
  }
}
