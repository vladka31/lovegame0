'use strict';
function sunset(t) {
  sprite('sunset', 0, 0, W, H, 0, 0, art.sunset.width, art.sunset.height);
  if (!options.effects) return;
  for (let i = 0; i < 52; i++) {
    const a = sin(t * 2.7 + i * 83);
    if (a > 0) alpha(a, () => sparkle(noise(i, 43) * 488, noise(i, 11) * 85, glint, i % 4 ? 1 : 2));
  }
  steam(588, 64, t * 0.66, 2);
  // На дальнем плане видны только кончики травы.
  for (let i = 0; i < 72; i++) {
    const x = noise(i, 14) * W,
      y = 356 - noise(i, 73) * 19 - (x > 340 ? 28 : 0);
    line(x, y, x + sin(t * 1.7 + x) * 2 + 1, y - 3 - noise(i, 0) * 5, i % 3 ? '#36736b' : '#65884d');
  }
  for (let j = 0; j < 3; j++) {
    const a = (t * 0.13 + j / 3) % 1;
    alpha(sin(a * Math.PI) * 0.94, () =>
      heart(446 + sin(a * 6 + j) * 13, 200 - 67 * a, j === 1 ? 1.5 : 1)
    );
  }
  petals(t, W, H, 34);
  ctx.save();
  ctx.translate(0, 280);
  fireflies(t, W, 74, 56);
  ctx.restore();
}
function titleArt(x, y) {
  for (const flip of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const u = x + flip * (18 + i * 8),
        v = y - 15 - i * i * 0.6;
      line(u - flip * 8, v - 1 + i, u, v, '#672039', 3);
      line(u - flip * 8, v + i, u, v, '#ffd678');
      line(u, v, u + 4 * flip, v - 5, '#733142', 3);
      line(u, v, u + 4 * flip, v - 5, '#fed377', 2);
      line(u + 3 * flip, v, u + 7 * flip, v + 2, '#ffcf6e', 2);
    }
    sparkle(x + flip * 57, y - 18, '#ffeb98', 3);
  }
  glow(x, y - 20, 32);
  heart(x - 1, y - 18, 2);
  const logo = art.logo;
  sprite('logo', x - logo.width / 2, y - 6, logo.width, logo.height);
  for (const sign of [-1, 1]) {
    const a = x + sign * 99;
    box(a - 14, y + 54, 29, 2, '#80343a');
    box(a - 14, y + 53, 29, 1, '#ffe18d');
    sparkle(a + sign * 17, y + 53, '#ffebae', 3);
  }
  for (const [a, b] of [
    [0, 2],
    [1, 1],
    [-1, 1],
    [0, -1],
  ])
    text('Наша история', x + a, y + 46 + b, 2, '#642239');
  text('Наша история', x, y + 46, 2, '#fff1c1');
}
const mainButtons = ['Начать игру', 'Продолжить', 'Настройки', 'Титры'];
class MenuScene {
  constructor() {
    this.index = game.progress ? 1 : 0;
    music.play('sunset');
  }
  bounds(i) {
    return [79, 144 + i * 42, 186, 35];
  }
  update() {
    choose(
      this,
      4,
      i => this.bounds(i),
      i => {
        if (i === 0) {
          if (game.progress)
            game.ask('Начать историю заново?', 'Старая запись будет заменена.', () => game.newStory());
          else game.newStory();
        } else if (i === 1) {
          if (game.progress) game.resumeStory();
          else game.note('Воспоминания ждут', 'Начни игру, и здесь появится твоя запись.');
        } else if (i === 2) game.settings();
        else game.credits();
      }
    );
    for (let i = 0; i < 2; i++)
      if (inside(558 + i * 37, 314, 32, 32) && input.mouse.click) {
        if (i === 0) {
          options.muted = !options.muted;
          music.apply();
          Save.settings();
        } else if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen?.().catch(() => {});
      }
  }
  draw() {
    sunset(game.t);
    titleArt(172, 61);
    mainButtons.forEach((s, i) =>
      button(s, ...this.bounds(i), i === this.index, i, i === 1 && !game.progress)
    );
    for (let i = 0; i < 2; i++) {
      const x = 558 + i * 37;
      frame(x, 314, 32, 32, inside(x, 314, 32, 32) ? 'focus' : 'wood');
      icon(i ? 6 : options.muted ? 5 : 4, x + 16, 329);
    }
  }
}
