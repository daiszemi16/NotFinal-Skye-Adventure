import * as assets from './assets.js';
import { createSurface } from './sprite.js';

// The 10 bird colors. `colors` is [shadow, body, highlight] for the red parts of the sprite.
// The outline, eye, wing and beak are left alone so every bird keeps the same look.
export const SKINS = [
  { name: 'Classic Red', colors: null }, // the original sprite, untouched
  { name: 'Sunset Orange', colors: ['#c24a00', '#ff7a00', '#ffb347'] },
  { name: 'Lime Zest', colors: ['#5b9a12', '#9be31f', '#d3f56a'] },
  { name: 'Emerald', colors: ['#177a4c', '#2fbf71', '#80e3aa'] },
  { name: 'Lagoon Teal', colors: ['#12727a', '#1fb5b8', '#7fe6e3'] },
  { name: 'Ocean Blue', colors: ['#1f4fb0', '#2f7bf0', '#7db7ff'] },
  { name: 'Royal Purple', colors: ['#5a2a9a', '#8a4be0', '#c19cff'] },
  { name: 'Bubblegum Pink', colors: ['#c2357a', '#ff5fa8', '#ffa8d0'] },
  { name: 'Cocoa Brown', colors: ['#5a3218', '#8b5a2b', '#c18a4f'] },
  { name: 'Midnight', colors: ['#1c1c2e', '#3b3b57', '#7a7a9e'] },
];

const STORAGE_KEY = 'skye-adventure-bird-skin';
const FRAME_NAMES = ['redbird-upflap', 'redbird-midflap', 'redbird-downflap'];

// The three reds used by the original sprite.
const SOURCE = [
  [211, 47, 0], // shadow
  [252, 56, 0], // body
  [252, 115, 15], // highlight
];

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function recolor(image, colors) {
  const target = colors.map(hexToRgb);
  const out = createSurface(image.width, image.height);
  const ctx = out.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);
  const img = ctx.getImageData(0, 0, out.width, out.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    let best = -1;
    let bestDist = 40 * 40; // only pixels that are really one of the 3 reds are changed
    for (let k = 0; k < 3; k++) {
      const dr = d[i] - SOURCE[k][0];
      const dg = d[i + 1] - SOURCE[k][1];
      const db = d[i + 2] - SOURCE[k][2];
      const dist = dr * dr + dg * dg + db * db;
      if (dist < bestDist) {
        bestDist = dist;
        best = k;
      }
    }
    if (best !== -1) {
      d[i] = target[best][0];
      d[i + 1] = target[best][1];
      d[i + 2] = target[best][2];
    }
  }
  ctx.putImageData(img, 0, 0);
  return out;
}

// Returns [up, mid, down] flap frames for a skin (built once, then cached).
const cache = {};
export function getSkinFrames(index) {
  const originals = FRAME_NAMES.map((n) => assets.getSprite(n));
  const entry = cache[index];
  if (entry && entry.source === originals[0]) return [...entry.frames];

  const { colors } = SKINS[index];
  const frames = colors ? originals.map((img) => recolor(img, colors)) : originals;
  cache[index] = { frames, source: originals[0] };
  return [...frames];
}

// ---- the player's choice (remembered between visits) -------------------------
let selected = 0;
try {
  const saved = parseInt(localStorage.getItem(STORAGE_KEY), 10);
  if (saved >= 0 && saved < SKINS.length) selected = saved;
} catch (e) {
  /* storage can be blocked, the game still works */
}

export function getSelectedSkin() {
  return selected;
}

export function cycleSkin(delta) {
  selected = (selected + delta + SKINS.length) % SKINS.length;
  try {
    localStorage.setItem(STORAGE_KEY, String(selected));
  } catch (e) {
    /* ignore */
  }
  return selected;
}