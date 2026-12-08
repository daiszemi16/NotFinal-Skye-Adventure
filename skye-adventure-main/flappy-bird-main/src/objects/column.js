import * as assets from '../assets.js';
import * as configs from '../configs.js';
import { Layer } from '../layer.js';
import { Sprite, createSurface, getRect, maskFromSurface } from '../sprite.js';

const GAP = 100;

// Pipe colors for each background theme: [outline, body, highlight].
// 'day_background' is null so it keeps the original green sprite untouched.
const PIPE_PALETTES = {
  day_background: null,
  sunset_background: ['#3b2a46', '#4f8f7c', '#b4dcc3'], // muted teal against the pink/orange sky
  night_background: ['#14243a', '#3d7b8c', '#a3d4da'],  // soft steel-teal on the navy night
  galaxy_background: ['#1b1238', '#2f8f9b', '#93e4e0'], // cool cyan that echoes the nebula glow
};

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// Recolors the pipe with a luminance "gradient map" so the original shading
// (dark outline, flat body, bright highlight) is kept, only the hues change.
function tintPipe(pipe, palette) {
  if (!palette) return pipe;

  const [dark, mid, light] = palette.map(hexToRgb);
  const out = createSurface(pipe.width, pipe.height);
  const ctx = out.getContext('2d');
  ctx.drawImage(pipe, 0, 0);

  const img = ctx.getImageData(0, 0, out.width, out.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue; // leave transparent pixels alone
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const t = Math.min(1, Math.max(0, (lum - 55) / (235 - 55)));
    // 0 -> outline, 0.27 -> body, 1 -> highlight
    const [a, b, k] = t < 0.27 ? [dark, mid, t / 0.27] : [mid, light, (t - 0.27) / 0.73];
    d[i] = a[0] + (b[0] - a[0]) * k;
    d[i + 1] = a[1] + (b[1] - a[1]) * k;
    d[i + 2] = a[2] + (b[2] - a[2]) * k;
  }
  ctx.putImageData(img, 0, 0);
  return out;
}

// One image + mask per theme, built once and reused.
const cache = {};
function buildColumnImage(theme) {
  const source = assets.getSprite('pipe-green');
  if (cache[theme] && cache[theme].source === source) return cache[theme];

  const pipe = tintPipe(source, PIPE_PALETTES[theme] ?? null);
  const image = createSurface(pipe.width, pipe.height * 2 + GAP);
  const ctx = image.getContext('2d');

  // bottom pipe
  ctx.drawImage(pipe, 0, pipe.height + GAP);
  // top pipe (flipped vertically)
  ctx.save();
  ctx.translate(0, pipe.height);
  ctx.scale(1, -1);
  ctx.drawImage(pipe, 0, 0);
  ctx.restore();

  cache[theme] = { image, mask: maskFromSurface(image), source };
  return cache[theme];
}

export class Column extends Sprite {
  constructor(theme, ...groups) {
    super();
    this._layer = Layer.OBSTACLE;
    this.gap = GAP;

    const built = buildColumnImage(theme);
    this.image = built.image;
    this.mask = built.mask;

    const spriteFloorHeight = assets.getSprite('floor').height;
    const minY = 100;
    const maxY = configs.SCREEN_HEIGHT - spriteFloorHeight - 100;

    this.rect = getRect(this.image, {
      midleft: [configs.SCREEN_WIDTH, minY + Math.random() * (maxY - minY)],
    });

    this.passed = false;

    this.add(...groups);
  }

  // Swap the colors of a pipe that is already on screen.
  // Only colors change (transparent areas are identical), so the old mask stays valid.
  setTheme(theme) {
    this.image = buildColumnImage(theme).image;
  }

  update() {
    this.rect.x -= 2;

    if (this.rect.right <= 0) {
      this.kill();
    }
  }

  isPassed() {
    if (this.rect.x < 50 && !this.passed) {
      this.passed = true;
      return true;
    }
    return false;
  }
}