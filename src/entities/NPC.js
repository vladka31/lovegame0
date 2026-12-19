'use strict';
class NPC extends Player {
  constructor(x, y, ghost = false) {
    super(x, y, 'player_f');
    this.ghost = ghost;
  }
  follow(points, dt, speed) {
    this.animate(dt);
    const point = points[(this.node ??= 0)];
    this.moving = !!point && speed > 0;
    if (!this.moving) return !point;
    const dx = point[0] - this.x,
      dy = point[1] - this.y,
      d = hypot(dx, dy);
    this.face(dx, dy);
    const step = Math.min(d, dt * speed);
    if (d) {
      this.x += (step * dx) / d;
      this.y += (step * dy) / d;
      this.walk += step / 7;
    }
    if (step >= d) this.node++;
    return this.node >= points.length;
  }
  draw(t) {
    if (!this.ghost) return super.draw(t);
    glow(this.x, this.y - 15, 25, '#ffe9b27f');
    alpha(0.71 + 0.1 * sin(t * 3), () => super.draw(t));
    for (let i = 0; i < 5; i++) {
      const a = (t * 0.5 + i * 0.2) % 1;
      alpha(sin(a * Math.PI), () => sparkle(this.x + cos(i * 13 + t) * 12, this.y - a * 38, glint, 1));
    }
  }
}
