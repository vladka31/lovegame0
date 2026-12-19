'use strict';
class Dialogue {
  constructor(script, next) {
    this.next = next;
    this.pages = [];
    for (const [speaker, line] of script) {
      const rows = lines(line, 432);
      while (rows.length) this.pages.push({ speaker, rows: rows.splice(0, 3) });
    }
  }
  update() {
    if (input.action() || input.mouse.click) {
      music.sfx('tick');
      this.pages.shift();
      if (!this.pages.length) {
        game.dialog = null;
        this.next?.();
      }
    }
  }
  draw() {
    const { speaker, rows } = this.pages[0];
    const girl = speaker !== 'Артём';
    frame(26, 230, 588, 117);
    frame(40, 245, 88, 88, 'wood');
    sprite(girl ? 'woman' : 'man', 52, 257, 64, 64, 0, 0, 32, 32);
    text(speaker, 144, 244, 2, girl ? '#9b3046' : '#215865', 'left');
    rows.forEach((s, i) => text(s, 144, 268 + i * 20, 2, ink, 'left'));
    text('Enter', 582, 326, 1, '#763c36', 'right');
    pointer(588, 329 + sin(game.t * 5), 1);
  }
}
// Окно останавливает игровое время сцены, включая волны и таймеры.
class Panel {
  constructor(title, body, items, back, index = 0) {
    Object.assign(this, { title, body, items, back, index });
    this.rows = body ? lines(body, 476) : [];
    this.h = 68 + this.rows.length * 20 + items.length * 37;
    this.y = round((360 - this.h) / 2);
  }
  bounds(i) {
    return [179, this.y + this.h - 13 - (this.items.length - i) * 37, 282, 32];
  }
  update() {
    if (input.hit('Escape')) {
      music.sfx('tick');
      this.back?.();
      return;
    }
    const step = +input.hit('ArrowRight', 'KeyD') - input.hit('ArrowLeft', 'KeyA');
    if (step && this.items[this.index][2]) {
      this.items[this.index][2](step);
      music.sfx('tick');
    }
    choose(
      this,
      this.items.length,
      i => this.bounds(i),
      i => this.items[i][1]()
    );
  }
  draw() {
    box(0, 0, W, H, '#21133492');
    frame(56, this.y, 528, this.h);
    heading(this.title, this.y + 17);
    this.rows.forEach((s, i) => text(s, 320, this.y + 45 + i * 20, 2, '#733634'));
    this.items.forEach(([s], i) =>
      button(typeof s === 'function' ? s() : s, ...this.bounds(i), i === this.index)
    );
  }
}
