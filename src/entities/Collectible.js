'use strict';
class Collectible {
  constructor(x, y, id) {
    Object.assign(this, { x, y, id, taken: false });
  }
  draw(t) {
    if (this.taken) return;
    const y = this.y - 8 + sin(t * 3 + this.x) * 2;
    oval(this.x, this.y, 6, 2, '#60364050');
    glow(this.x, y, 15, '#fff49caa');
    icon(this.id, this.x, y);
    if (sin(t * 4 + this.y) > 0.2) sparkle(this.x + 6, y - 7, glint, 2);
  }
  take(fx) {
    if (this.taken) return;
    this.taken = true;
    fx.burst(this.x, this.y - 8);
    music.sfx('pick');
  }
}
