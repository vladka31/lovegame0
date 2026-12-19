'use strict';
const input = {
  held: new Set(),
  pressed: new Set(),
  mouse: { x: -1, y: -1, moved: false, click: false },
  down(...keys) {
    return keys.some(k => this.held.has(k) || this.pressed.has(k));
  },
  hit(...keys) {
    return keys.some(k => this.pressed.has(k));
  },
  action() {
    return this.hit('KeyE', 'Space', 'Enter');
  },
  axis() {
    return [
      +this.down('KeyD', 'ArrowRight') - this.down('KeyA', 'ArrowLeft'),
      +this.down('KeyS', 'ArrowDown') - this.down('KeyW', 'ArrowUp'),
    ];
  },
  clear() {
    this.pressed.clear();
    this.mouse.moved = this.mouse.click = false;
  },
  init() {
    window.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (
        ['Space', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Escape'].includes(e.code)
      )
        e.preventDefault();
      if (!e.repeat) {
        this.pressed.add(e.code);
        music.unlock();
      }
      this.held.add(e.code);
    });
    window.addEventListener('keyup', e => this.held.delete(e.code));
    window.addEventListener('blur', () => {
      this.held.clear();
      this.clear();
      if (game.playing() && !game.modal && !game.dialog) game.pause();
    });
    const locate = e => {
      const b = screenCanvas.getBoundingClientRect();
      Object.assign(this.mouse, {
        x: ((e.clientX - b.left) * W) / b.width,
        y: ((e.clientY - b.top) * H) / b.height,
        moved: true,
      });
    };
    screenCanvas.addEventListener('pointermove', locate);
    screenCanvas.addEventListener('pointerdown', e => {
      if (e.button) return;
      screenCanvas.focus();
      music.unlock();
      locate(e);
      this.mouse.click = true;
    });
  },
};
