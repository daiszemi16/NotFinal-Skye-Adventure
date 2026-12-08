import * as assets from './assets.js';
import * as configs from './configs.js';
import { LayeredUpdates } from './sprite.js';
import { Background } from './objects/background.js';
import { Bird } from './objects/bird.js';
import { Coin } from './objects/coin.js';
import { CoinCounter } from './objects/coin_counter.js';
import { Column } from './objects/column.js';
import { Floor } from './objects/floor.js';
import { GameOverMessage } from './objects/gameover_message.js';
import { GameStartMessage } from './objects/gamestart_message.js';
import { RetryButton } from './objects/retry_button.js';
import { Score } from './objects/score.js';
import { SkinPicker } from './objects/skin_picker.js'; // NEW
import { cycleSkin } from './bird_skins.js'; // NEW


const COLUMN_INTERVAL_MS = 1500;
const STEP_MS = 1000 / configs.FPS;
const TAP_RESTART_DELAY_MS = 500;

function getBgName(value) {
  if (value >= 31) return 'galaxy_background';
  if (value >= 21) return 'night_background';
  if (value >= 11) return 'sunset_background';
  return 'day_background';
}

// Port of main.py. Returns a `destroy` function so hot reloads can swap the game cleanly.
async function startGame(canvas) {
  const screen = canvas.getContext('2d');
  screen.imageSmoothingEnabled = false;

  await Promise.all([assets.loadSprites(), assets.loadAudios()]);

  let running = true;
  let gameover = false;
  let gamestarted = false;
  let gameoverAt = 0;
  let currentBg = 'day_background';

  let columnTimer = null; // ms accumulated since the timer started, null = stopped
  const events = []; // like pygame's event queue

  const sprites = new LayeredUpdates();

  function createSprites() {
    new Background(0, sprites);
    new Background(1, sprites);
    new Floor(0, sprites);
    new Floor(1, sprites);

      return [new Bird(sprites), new GameStartMessage(sprites), new Score(sprites), new CoinCounter(sprites), new SkinPicker(sprites)]; // CHANGED (added SkinPicker)
  }

     let [bird, gameStartMessage, score, coinCounter, skinPicker] = createSprites(); // CHANGED (added skinPicker)
     let retryButton = null;

  // ---- input -------------------------------------------------------------
  function onKeyDown(e) {
    if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault();
      if (e.repeat) return;
      if (helpModal.classList.contains('open')) return;
      assets.unlockAudio();
      events.push({ type: 'keydown', key: 'space' });
    } else if (e.code === 'Escape' || e.key === 'Escape') {
      if (e.repeat) return;
      events.push({ type: 'keydown', key: 'escape' });
    } else if (e.code === 'ArrowLeft') { // NEW
      e.preventDefault();
      if (!e.repeat) changeSkin(-1);
    } else if (e.code === 'ArrowRight' || e.code === 'KeyC') { // NEW
      e.preventDefault();
      if (!e.repeat) changeSkin(1);
    }
  }

  // NEW: pick another bird color. Works on the start screen and while playing.
  function changeSkin(delta) {
    bird.setSkin(cycleSkin(delta));
    skinPicker.refresh();
  }

    // Converts a mouse/touch position to the game's 288x512 canvas coordinates.
  function toCanvasPoint(e) {
    const box = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - box.left) * configs.SCREEN_WIDTH) / box.width,
      y: ((e.clientY - box.top) * configs.SCREEN_HEIGHT) / box.height,
    };
  }

  // Touch / mouse support so the deployed game also works on phones.
  function onPointerDown(e) {
    e.preventDefault();
    assets.unlockAudio();
    if (gameover) {
      // After game over, only a click/tap on the Retry button restarts the game.
      if (
        retryButton &&
        performance.now() - gameoverAt > TAP_RESTART_DELAY_MS &&
        retryButton.contains(toCanvasPoint(e))
      ) {
        events.push({ type: 'keydown', key: 'escape' });
      }
    } else {
      // NEW: on the start screen, tapping the < > arrows changes the color instead of starting the game.
      const arrow = !gamestarted ? skinPicker.hitArrow(toCanvasPoint(e)) : 0;
      if (arrow !== 0) {
        changeSkin(arrow);
        return;
      }
      events.push({ type: 'keydown', key: 'space' });
    }
  }

  // Show a pointer cursor while hovering the Retry button.
  function onPointerMove(e) {
    const overButton = gameover && retryButton && retryButton.contains(toCanvasPoint(e));
    canvas.style.cursor = overButton ? 'pointer' : 'default';
  }

    // ---- "How to play" button ---------------------------------------------------
  const helpBtn = document.getElementById('help-btn');
  const helpModal = document.getElementById('help-modal');
  const helpClose = document.getElementById('help-close');

  // Keep the button in the top-right corner of the canvas, whatever the window size.
  function positionHelpBtn() {
    const box = canvas.getBoundingClientRect();
    helpBtn.style.left = `${box.right - 70}px`;
    helpBtn.style.top = `${box.top + 10}px`;
  }
  function openHelp() {
    helpModal.classList.add('open');
  }
  function closeHelp() {
    helpModal.classList.remove('open');
    helpBtn.blur();
  }
  function onModalClick(e) {
    if (e.target === helpModal) closeHelp();
  }

  helpBtn.addEventListener('click', openHelp);
  helpClose.addEventListener('click', closeHelp);
  helpModal.addEventListener('click', onModalClick);
  window.addEventListener('resize', positionHelpBtn);
  positionHelpBtn();

  window.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);

  // ---- one frame of the original `while running:` loop ---------------------
  function step() {
    if (columnTimer !== null) {
      columnTimer += STEP_MS;
      if (columnTimer >= COLUMN_INTERVAL_MS) {
        columnTimer -= COLUMN_INTERVAL_MS;
        events.push({ type: 'column_create' });
      }
    }

    for (const event of events.splice(0)) {
      if (event.type === 'column_create') {
        const column = new Column(currentBg, sprites);
        new Coin(column, sprites);
      }
      if (event.type === 'keydown') {
        if (event.key === 'space' && !gamestarted && !gameover) {
          gamestarted = true;
          gameStartMessage.kill();
          skinPicker.kill(); // NEW: hide the picker once the game starts
          columnTimer = 0;
        }
        if (event.key === 'escape' && gameover) {
          gameover = false;
          gamestarted = false;
          sprites.empty();
          currentBg = 'day_background';
          retryButton = null;
          canvas.style.cursor = 'default';
          [bird, gameStartMessage, score, coinCounter, skinPicker] = createSprites(); // CHANGED (added skinPicker)
        }
      }

      if (!gameover) {
        bird.handleEvent(event);
      }
    }

    if (gamestarted && !gameover) {
      sprites.update();
    }

    if (bird.checkCollision(sprites.sprites()) && !gameover) {
      gameover = true;
      gamestarted = false;
      gameoverAt = performance.now();
      new GameOverMessage(sprites);
      retryButton = new RetryButton(sprites);
      columnTimer = null;
      assets.playAudio('hit');
    }

    for (const sprite of sprites.sprites()) {
      if (sprite instanceof Coin && !gameover && sprite.overlaps(bird)) {
        sprite.kill();
        coinCounter.value += 1;
        coinCounter.create();
        assets.playAudio('coin');
      }
    }

    for (const sprite of sprites.sprites()) {
      if (sprite instanceof Column && sprite.isPassed()) {
        score.value += 1;
        assets.playAudio('point');

        const newBg = getBgName(score.value);
        if (newBg !== currentBg) {
          currentBg = newBg;
          for (const s of sprites.sprites()) {
            if (s instanceof Background) {
              s.image = assets.getSprite(newBg);
            }
            if (s instanceof Column) {
              s.setTheme(newBg); // pipes change together with the background
            }
          }
        }
      }
    }
  }

  function render() {
    screen.fillStyle = '#000';
    screen.fillRect(0, 0, configs.SCREEN_WIDTH, configs.SCREEN_HEIGHT);
    sprites.draw(screen);
    helpBtn.style.display = !gamestarted && !gameover ? 'flex' : 'none';
  }

  // ---- fixed 60 FPS timestep, independent of the monitor's refresh rate ------
  let rafId = 0;
  let last = performance.now();
  let accumulator = 0;

  function frame(now) {
    if (!running) return;
    accumulator += Math.min(now - last, 250);
    last = now;

    while (accumulator >= STEP_MS) {
      step();
      accumulator -= STEP_MS;
    }
    render();
    rafId = requestAnimationFrame(frame);
  }
  rafId = requestAnimationFrame(frame);

  if (import.meta.env?.DEV) {
    // Handy for debugging in the browser console while live-previewing.
    window.__game = {
      get state() {
        return { gameover, gamestarted, score: score.value, birdY: bird.rect.y, sprites: sprites.list.length,
          columns: sprites.list.filter((s) => s instanceof Column).map((c) => ({ x: c.rect.x, gapY: c.rect.y + 320 + 50 })) };
      },
    };
  }

  return function destroy() {
    running = false;
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', positionHelpBtn);
    helpBtn.removeEventListener('click', openHelp);
    helpClose.removeEventListener('click', closeHelp);
    helpModal.removeEventListener('click', onModalClick);
    helpBtn.style.display = 'none';
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
  };
}

const canvas = document.getElementById('game');
const gamePromise = startGame(canvas);
gamePromise.then(() => {
  document.body.dataset.ready = '1';
});

// Hot reload: editing any file under src/ (or style.css) updates the preview instantly.
// The old game loop is torn down and a fresh one starts on the same canvas - no page refresh.
if (import.meta.hot) {
  import.meta.hot.accept();
  import.meta.hot.dispose(() => gamePromise.then((destroy) => destroy()));
}