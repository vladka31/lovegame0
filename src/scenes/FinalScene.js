'use strict';
// Сердце образовано ровно пятнадцатью звёздами с холма.
const constellation = [
  [0, 21],
  [-16, 9],
  [-33, 8],
  [-46, 16],
  [-50, 29],
  [-43, 43],
  [-25, 58],
  [-12, 68],
  [0, 77],
  [19, 63],
  [37, 49],
  [49, 34],
  [48, 19],
  [36, 9],
  [18, 8],
];
function nightSky(t, progress, shift) {
  for (let i = 0; i < 52; i++) {
    const a = i / 52;
    box(
      0,
      i * 4,
      428,
      4,
      'rgb(' + round(16 + 112 * a * a) + ',' + round(15 + 67 * a) + ',' + round(55 + 93 * a) + ')'
    );
  }
  for (let i = 0; i < 232; i++) {
    const x = noise(i, 1) * 428,
      y = noise(i, 3) * 144 + shift * 0.16;
    alpha(0.67 + sin(i + t * 2) * 0.31, () => {
      if (i % 13 === 0) sparkle(x, y, '#b4d5ff', 1);
      else box(x, y, 1, 1, i % 4 ? '#dce4ff' : '#ffb989');
    });
  }
  glow(347, 43 + shift * 0.25, 39, '#ffe9be50');
  oval(347, 43 + shift * 0.25, 13, 13, '#fff5b9');
  oval(342, 39 + shift * 0.25, 12, 12, '#201e50');
  const ox = 214,
    oy = 21 + Math.min(0, shift + 44) * 0.55;
  glow(ox, oy + 43, 84, '#ff778b34');
  for (let i = 0; i < 15; i++) {
    if (progress * 15 < i) break;
    const [x, y] = constellation[i],
      [u, v] = constellation[(i + 1) % 15],
      k = clamp(progress * 15 - i, 0, 1);
    line(ox + x, oy + y, ox + x + (u - x) * k, oy + y + (v - y) * k, '#ffb6ae');
    glow(ox + x, oy + y, 11, '#ffb061ad');
    sparkle(ox + x, oy + y, '#ffe7a9', sin(t * 3 + i) > 0.1 ? 3 : 2);
  }
  if (progress >= 1) heart(ox, oy + 38 + sin(t * 2), 1.25);
  for (let depth = 0; depth < 3; depth++) {
    for (let x = 0; x < VW; x += 2) {
      const ridge =
        135 +
        depth * 14 +
        shift +
        sin(x * 0.034 + depth) * 11 +
        sin(x * 0.097 + depth) * 4 +
        noise(x, depth) * 3;
      box(x, ridge, 2, 50, ['#574589', '#372d6b', '#292553'][depth]);
      if (depth === 2 && x < 400 && x % 6 === 0) box(x, ridge + 2, 2, 1, '#fdb673');
    }
  }
  const sea = 169 + shift;
  box(0, sea, 428, 82, '#34316a');
  for (let i = 0; i < 120; i++) {
    const x = noise(i, 1) * 428;
    box(
      x,
      sea + noise(i, 5) * 48,
      round(3 + sin(t * 1.6 + i) * 2),
      1,
      x > 310 && x < 375 ? '#ffd796' : '#605b97'
    );
  }
  for (let x = 0; x < 428; x += 2) {
    const y = 188 + shift + (x - 214) ** 2 * 0.0004 + sin(x / 20) * 2;
    box(x, y, 2, 130, '#172540');
    box(x, y, 2, 3, '#42625e');
    box(x, y + 3, 2, 4, '#254359');
  }
  for (let i = 0; i < 130; i++) {
    const x = noise(i, 96) * 428,
      y = 191 + shift + (x - 214) ** 2 * 0.0004 + noise(i, 1) * 48;
    line(x, y, x + sin(t + i) * 2, y - 3, i % 2 ? '#307156' : '#264e57');
    if (i % 5 === 0) box(x, y - 4, 2, 2, i % 3 ? '#ffc886' : '#fa8896');
  }
  for (let i = 0; i < 4; i++) {
    const x = i % 2 ? 422 - i * 12 : 12 + i * 14;
    object('pine', x, 226 + shift);
  }
  fireflies(t, 428, 240, 85);
}
class FinalScene {
  constructor(animate) {
    this.animate = animate;
    this.elapsed = animate ? 0 : 8;
    this.index = 0;
    this.man = new Player(204, 200);
    this.sonya = new NPC(223, 200);
    this.man.dir = this.sonya.dir = 1;
    music.play('night');
  }
  bounds(i) {
    return [171, 259 + i * 39, 298, 33];
  }
  update(dt) {
    this.elapsed += dt;
    if (this.credits) {
      this.credits += dt;
      if (this.credits > 4.5 || input.action() || input.mouse.click) {
        this.credits = 0;
        this.animate = false;
      }
      return;
    }
    if (this.animate) {
      const n = floor(clamp((this.elapsed - 1.6) / 3.3, 0, 1) * 15);
      if (n > 0 && n !== this.before) {
        this.before = n;
        music.sfx('star');
      }
      if (this.elapsed > 5.6 && !this.spoken) {
        this.spoken = true;
        this.man.dir = 3;
        this.sonya.dir = 2;
        game.say(
          [
            ['Артём', 'Сонь, я всё думал, почему в тот день ты предложила длинную дорогу.'],
            ['Соня', 'Просто до дома было пять минут. А мне хотелось идти с тобой ещё.'],
            [
              'Артём',
              'И мне. Я хочу носить твои книги, путать повороты в парке и чинить наши замки после каждой волны.',
            ],
            ['Артём', 'Соня, ты выйдешь за меня?'],
            ['Соня', 'Да, Тём. А домой давай опять длинной дорогой.'],
          ],
          () => {
            this.credits = 0.01;
            this.elapsed = 8;
            music.sfx('win');
            if (game.progress) {
              game.progress.ending = true;
              Save.commit();
            }
          }
        );
      }
      return;
    }
    if (input.hit('Escape')) return game.menu();
    choose(
      this,
      2,
      i => this.bounds(i),
      i => (i === 0 ? game.gallery() : game.menu())
    );
  }
  draw() {
    const t = game.t;
    // Уводим камеру вверх по склону, затем оставляем место под реплики.
    const pan = 1 - clamp(this.elapsed / 2.5, 0, 1);
    const lift = this.credits
      ? 1 - clamp(this.credits / 0.85, 0, 1)
      : clamp((this.elapsed - 4.9) / 0.7, 0, 1);
    const shift = this.animate ? -round(pan * 62 + lift * 46) : 0;
    worldLayer();
    nightSky(t, clamp((this.elapsed - 1.6) / 3.3, 0, 1), shift);
    if (this.animate) {
      this.man.y = this.sonya.y = 199 + shift;
      if (this.credits) {
        this.man.dir = this.sonya.dir = 1;
        this.man.x = 207;
        this.sonya.x = 221;
      } else if (this.spoken) {
        icon(23, 214, 115);
        glow(214, 115, 24);
      }
      this.man.draw(t);
      this.sonya.draw(t);
      if (this.credits) {
        uiLayer();
        alpha(clamp(this.credits * 1.6 - 0.4, 0, 1), () => {
          pill('Артём & Соня', 320, 160, 2);
          pill(date, 320, 192, 2);
        });
      }
    } else {
      uiLayer();
      frame(58, 161, 524, 88);
      text('Спасибо, что ты есть.', 320, 175, 2, ink);
      text('С любовью, Артём', 320, 198, 2, '#9b3542');
      text('Артём & Соня  ·  ' + date, 320, 224, 1, ink);
      icon(3, 95, 199, 2);
      icon(12, 546, 199, 2);
      button('Переиграть мини-игру', ...this.bounds(0), this.index === 0, 17);
      button('Главное меню', ...this.bounds(1), this.index === 1, 3);
    }
    uiLayer();
  }
}
