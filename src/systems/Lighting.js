'use strict';
function glow(x, y, r, color = '#ffb23e88') {
  const light = ctx.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, color);
  light.addColorStop(1, '#ff994400');
  box(x - r, y - r, 2 * r, 2 * r, light);
}
function tint(phase, x, y) {
  const shades = ['#ffdc6208', '#ff852f34', '#3c204358', '#15134b84'];
  box(x, y, VW, VH, shades[phase]);
}
function fireflies(t, width, height, count) {
  if (!options.effects) return;
  for (let i = 0; i < count; i++) {
    const x = round(width * noise(i, 120) + sin(t / 2 + i) * 10),
      y = round(height * noise(700, i) + cos(t + i * 8) * 5);
    const a = sin(t * 1.6 + i * 7);
    if (a > 0.15)
      alpha(a, () => {
        glow(x, y, 7);
        box(x, y, 1, 1, '#fffb94');
      });
  }
}
