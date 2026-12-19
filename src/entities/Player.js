'use strict';
class Player {
  constructor(x, y, skin = 'player_m') {
    Object.assign(this, {
      x,
      y,
      skin,
      dir: 0,
      walk: 0,
      moving: false,
      act: 0,
      jump: 0,
      step: 0,
      bob: 0,
    });
  }
  get air() {
    return this.jump > 0 ? sin((Math.PI * this.jump) / 0.56) * 19 : 0;
  }
  animate(dt) {
    this.jump = Math.max(0, this.jump - dt);
    this.act = Math.max(0, this.act - dt);
    this.bob += dt;
  }
  face(dx, dy) {
    if (dx || dy) this.dir = abs(dx) > abs(dy) ? (dx < 0 ? 2 : 3) : dy < 0 ? 1 : 0;
  }
  update(dt, map, speed = 82, canJump = false) {
    this.animate(dt);
    if (input.hit('KeyE', 'Space')) this.act = 0.25;
    if (canJump && input.hit('Space') && !this.jump) {
      this.jump = 0.56;
      music.sfx('jump');
    }
    const [dx, dy] = input.axis(),
      d = hypot(dx, dy) || 1;
    this.face(dx, dy);
    const amount = ((speed * dt) / d) * (this.jump ? 1.12 : 1);
    const x = this.x + amount * dx,
      y = this.y + amount * dy;
    const prev = { x: this.x, y: this.y };
    if (map.free(x, this.y)) this.x = x;
    if (map.free(this.x, y)) this.y = y;
    const diff = dist(this, prev);
    this.moving = diff > 0.001;
    this.walk += diff / 7;
    this.step -= diff;
    if (this.step < 0 && diff > 0 && !this.jump) {
      this.step = 17;
      music.sfx({ b: 'wood', p: 'wood', s: 'sand' }[map.at(this.x, this.y)] || 'step');
    }
  }
  draw(t) {
    const breathe = !this.moving && sin(this.bob * 3) > 0.25 ? 1 : 0;
    const frame =
      this.act > 0
        ? 4
        : this.jump
          ? 2
          : this.moving
            ? floor(this.walk) % 4
            : this.bob % 4.5 > 4.33
              ? 5
              : 1;
    oval(this.x, this.y - 1, 7, 3, '#30173650');
    sprite(
      this.skin,
      this.x - 8,
      this.y - 32 - this.air + breathe,
      16,
      32 - breathe,
      frame * 16,
      this.dir * 32 + (this.offset || 0),
      16,
      32
    );
  }
}
