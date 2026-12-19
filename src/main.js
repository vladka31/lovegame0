'use strict';
const chapters = [
  'Первая встреча',
  'Первое свидание',
  'Прогулка в парке',
  'Пляжный день',
  'Звёздная ночь',
];
const places = ['Дом у озера', 'Кофейня', 'Парк с фонтаном', 'Пляж', 'Холм со звёздами'];
const date = '14 сентября 2025';
const stages = [MiniGame1, MiniGame2, MiniGame3, MiniGame4, MiniGame5];
const game = {
  t: 0,
  scene: null,
  modal: null,
  dialog: null,
  progress: Save.load(),
  replay: false,
  fade: 0,
  set(scene) {
    this.scene = scene;
    this.modal = this.dialog = null;
    this.fade = 0.35;
    input.clear();
    scene.start?.();
  },
  playing() {
    return this.scene instanceof WorldScene || this.scene instanceof MemoryScene;
  },
  say(script, next) {
    this.dialog = new Dialogue(script, next);
  },
  close() {
    this.modal = null;
  },
  panel(title, body, items, back = () => this.close(), index = 0) {
    this.modal = new Panel(title, body, items, back, index);
  },
  note(title, body, then = () => this.close()) {
    this.panel(title, body, [['Хорошо', then]], then);
  },
  ask(title, body, yes) {
    const prev = this.modal,
      back = () => (this.modal = prev);
    this.panel(
      title,
      body,
      [
        ['Да, начать', yes],
        ['Назад', back],
      ],
      back,
      1
    );
  },
  settings() {
    const prev = this.modal,
      back = () => {
        Save.settings();
        this.modal = prev;
      };
    function volume(label, key) {
      const change = step => {
        options[key] = (options[key] + step + 11) % 11;
        options.muted = false;
        music.apply();
        Save.settings();
      };
      return [() => label + '  ← ' + options[key] + ' →', () => change(1), change];
    }
    this.panel(
      'Настройки',
      '← →   Громкость     Enter   Выбор',
      [
        volume('Музыка', 'music'),
        volume('Звуки', 'sound'),
        [
          () => (options.muted ? 'Звук выключен' : 'Звук включён'),
          () => {
            options.muted = !options.muted;
            music.apply();
            Save.settings();
          },
        ],
        [
          () => (options.effects ? 'Частицы включены' : 'Частицы выключены'),
          () => {
            options.effects = !options.effects;
            Save.settings();
          },
        ],
        ['Назад', back],
      ],
      back
    );
  },
  credits() {
    this.note(
      'Наши тропинки',
      'Артём & Соня\n' +
        date +
        '\n\nПять воспоминаний на двоих.\nРисунки и музыка созданы для игры.\n\nСоне, которая читает с конца.'
    );
  },
  newStory() {
    this.progress = { count: 0, x: 160, y: 184 };
    Save.commit();
    this.world(true);
  },
  resumeStory() {
    if (this.progress.count === 5) this.final(!this.progress.ending);
    else this.world();
  },
  world(intro = false, bloom = false) {
    this.replay = false;
    this.set(new WorldScene(this.progress, intro, bloom));
  },
  enter(id, replay = false) {
    this.replay = replay;
    this.set(new stages[id]());
  },
  finish(id) {
    if (!this.replay && this.progress.count === id) {
      this.progress.count = id + 1;
      Save.commit();
    }
    if (id === 4) this.final(true);
    else if (this.replay) this.gallery();
    else this.world(false, true);
  },
  final(animate) {
    this.set(new FinalScene(animate));
  },
  gallery() {
    this.final(false);
    const back = () => this.close();
    this.panel(
      'Переиграть воспоминание',
      '',
      [...chapters.map((s, i) => [s, () => this.enter(i, true)]), ['Назад', back]],
      back
    );
  },
  menu() {
    this.replay = false;
    this.set(new MenuScene());
  },
  pause() {
    const s = this.scene,
      mini = s instanceof MemoryScene;
    if (!mini) s.remember();
    const back = () => this.close(),
      items = [['Продолжить', back]];
    if (mini) {
      items.push(['Начать заново', () => this.enter(s.id, this.replay)]);
      items.push([
        this.replay ? 'К воспоминаниям' : 'В деревню',
        () => (this.replay ? this.gallery() : this.world()),
      ]);
    } else
      items.push([
        'Управление',
        () => {
          const prev = this.modal;
          this.note(
            'Управление',
            'WASD или стрелки — идти\nE или пробел — позвать эхо\nEnter — читать дальше\nEsc — пауза\n\nИди за сердечком к Соне.',
            () => (this.modal = prev)
          );
        },
      ]);
    items.push(['Настройки', () => this.settings()], ['Главное меню', () => this.menu()]);
    this.panel('Пауза', Save.available ? '' : 'Браузер запретил запись на диск.', items, back);
  },
  update(dt) {
    this.t += dt;
    this.fade = Math.max(0, this.fade - dt);
    if (this.modal) this.modal.update();
    else if (this.playing() && input.hit('Escape')) this.pause();
    else if (this.dialog) this.dialog.update();
    else this.scene.update(dt);
    input.clear();
  },
  draw() {
    uiLayer();
    box(0, 0, W, H, '#211537');
    this.scene.draw();
    uiLayer();
    this.dialog?.draw();
    this.modal?.draw();
    if (this.fade) box(0, 0, W, H, 'rgba(29,13,44,' + this.fade / 0.35 + ')');
  },
};
let prev = 0;
function frameLoop(ms) {
  const dt = prev ? Math.min(0.066, (ms - prev) / 1000) : 0;
  prev = ms;
  screenCanvas.style.cursor = 'default';
  game.update(dt);
  game.draw();
  requestAnimationFrame(frameLoop);
}
loadArt()
  .then(() => {
    document.querySelector('#status').remove();
    music.init();
    input.init();
    game.menu();
    screenCanvas.focus();
    window.ready = true;
    requestAnimationFrame(frameLoop);
  })
  .catch(error => {
    document.querySelector('#status').textContent = 'Не удалось загрузить ' + error;
    console.error(error);
  });
