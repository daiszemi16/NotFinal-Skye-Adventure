import * as configs from './configs.js';

// Loads the same files from ./assets that the Pygame version uses.
// Plain `new URL(..., import.meta.url)` works in the browser directly (Live Preview / Live Server)
// and Vite also understands it for hashing/bundling on `npm run build` (Vercel).
const spriteUrls = {
  '0': new URL('../assets/sprites/0.png', import.meta.url).href,
  '1': new URL('../assets/sprites/1.png', import.meta.url).href,
  '2': new URL('../assets/sprites/2.png', import.meta.url).href,
  '3': new URL('../assets/sprites/3.png', import.meta.url).href,
  '4': new URL('../assets/sprites/4.png', import.meta.url).href,
  '5': new URL('../assets/sprites/5.png', import.meta.url).href,
  '6': new URL('../assets/sprites/6.png', import.meta.url).href,
  '7': new URL('../assets/sprites/7.png', import.meta.url).href,
  '8': new URL('../assets/sprites/8.png', import.meta.url).href,
  '9': new URL('../assets/sprites/9.png', import.meta.url).href,
  'coin-0': new URL('../assets/sprites/coin-0.png', import.meta.url).href,
  'coin-1': new URL('../assets/sprites/coin-1.png', import.meta.url).href,
  'coin-2': new URL('../assets/sprites/coin-2.png', import.meta.url).href,
  'coin-3': new URL('../assets/sprites/coin-3.png', import.meta.url).href,
  'day_background': new URL('../assets/sprites/day_background.png', import.meta.url).href,
  'sunset_background': new URL('../assets/sprites/sunset_background.png', import.meta.url).href,
  'night_background': new URL('../assets/sprites/night_background.png', import.meta.url).href,
  'galaxy_background': new URL('../assets/sprites/galaxy_background.png', import.meta.url).href,
  'floor': new URL('../assets/sprites/floor.png', import.meta.url).href,
  'gameover': new URL('../assets/sprites/gameover.png', import.meta.url).href,
  'message': new URL('../assets/sprites/message.png', import.meta.url).href,
  'pipe-green': new URL('../assets/sprites/pipe-green.png', import.meta.url).href,
  'retry': new URL('../assets/sprites/retry.png', import.meta.url).href,
  'redbird-downflap': new URL('../assets/sprites/redbird-downflap.png', import.meta.url).href,
  'redbird-midflap': new URL('../assets/sprites/redbird-midflap.png', import.meta.url).href,
  'redbird-upflap': new URL('../assets/sprites/redbird-upflap.png', import.meta.url).href,
};
const audioUrls = {
  'coin': new URL('../assets/audios/coin.wav', import.meta.url).href,
  'hit': new URL('../assets/audios/hit.wav', import.meta.url).href,
  'point': new URL('../assets/audios/point.wav', import.meta.url).href,
  'wing': new URL('../assets/audios/wing.wav', import.meta.url).href,
  'coin': new URL('../assets/audios/coin.wav', import.meta.url).href,
};

export const sprites = {};
export const audios = {};

// Keep a single AudioContext alive across hot reloads.
let audioCtx = import.meta.hot?.data.audioCtx ?? null;

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load sprite: ${url}`));
    img.src = url;
  });
}

export async function loadSprites() {
  await Promise.all(
    Object.entries(spriteUrls).map(async ([name, url]) => {
      const img = await loadImage(url);
      if (name.endsWith('_background')) {
        // Scale the full background down to the game size so the whole picture is visible.
        const c = document.createElement('canvas');
        c.width = configs.SCREEN_WIDTH;
        c.height = configs.SCREEN_HEIGHT;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        sprites[name] = await loadImage(c.toDataURL());
      } else {
        sprites[name] = img;
      }
    }),
  );
}

export function getSprite(name) {
  return sprites[name];
}

function getAudioContext() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  return audioCtx;
}

export async function loadAudios() {
  const ctx = getAudioContext();
  if (!ctx) return;
  await Promise.all(
    Object.entries(audioUrls).map(async ([name, url]) => {
      try {
        const response = await fetch(url);
        const data = await response.arrayBuffer();
        audios[name] = await ctx.decodeAudioData(data);
      } catch (err) {
        console.warn(`Could not load audio "${name}":`, err);
      }
    }),
  );
}

// Browsers only allow audio after a user gesture; call this from input handlers.
export function unlockAudio() {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function playAudio(name) {
  const ctx = getAudioContext();
  const buffer = audios[name];
  if (!ctx || !buffer) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start(0);
}

if (import.meta.hot) {
  import.meta.hot.dispose((data) => {
    data.audioCtx = audioCtx;
  });
}
