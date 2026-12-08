import * as assets from '../assets.js';
import * as configs from '../configs.js';
import { Layer } from '../layer.js';
import { Sprite, createSurface, getRect } from '../sprite.js';
import { SKINS, getSelectedSkin, getSkinFrames } from '../bird_skins.js';

const W = 200;
const H = 80;
const TOP = 422; // sits below the coin/score counters and above the title
const ARROW_ZONE = 70; // clickable width on each side

// Start-screen panel: shows the bird in the chosen color with  < >  arrows.
export class SkinPicker extends Sprite {
  constructor(...groups) {
    super();
    this._layer = Layer.UI;
    this.image = createSurface(W, H);
    this.rect = getRect(this.image, { topleft: [(configs.SCREEN_WIDTH - W) / 2, TOP] });
    this.refresh();
    this.add(...groups);
  }

  // Redraws the panel for the currently selected skin.
  refresh() {
    const index = getSelectedSkin();
    const ctx = this.image.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    // panel
    ctx.fillStyle = 'rgba(22, 40, 68, 0.88)';
    ctx.beginPath();
    ctx.roundRect(0, 0, W, H, 12);
    ctx.fill();

    // arrows
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#543847';
    ctx.lineWidth = 3;
    for (const dir of [-1, 1]) {
      const cx = dir === -1 ? 30 : W - 30;
      ctx.beginPath();
      ctx.moveTo(cx + 9 * dir, 28); // tip points outwards
      ctx.lineTo(cx - 9 * dir, 16);
      ctx.lineTo(cx - 9 * dir, 40);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
    }

    // bird preview (2x, crisp pixels)
    const bird = getSkinFrames(index)[1];
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bird, W / 2 - bird.width, 4, bird.width * 2, bird.height * 2);

    // name + counter
    ctx.textAlign = 'center';
    ctx.font = 'bold 15px "Trebuchet MS", Arial, sans-serif';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#543847';
    ctx.strokeText(SKINS[index].name, W / 2, 64);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(SKINS[index].name, W / 2, 64);

    // position dots
    const gap = 14;
    const startX = W / 2 - ((SKINS.length - 1) * gap) / 2;
    for (let i = 0; i < SKINS.length; i++) {
      ctx.beginPath();
      ctx.arc(startX + i * gap, 74, i === index ? 4 : 2.5, 0, Math.PI * 2);
      ctx.fillStyle = i === index ? '#ffffff' : 'rgba(255, 255, 255, 0.4)';
      ctx.fill();
    }
  }

  // `point` is in canvas coordinates. Returns -1 (left arrow), 1 (right arrow) or 0 (not an arrow).
  hitArrow(point) {
    const { x, y } = this.rect;
    if (point.y < y || point.y > y + H) return 0;
    if (point.x >= x && point.x <= x + ARROW_ZONE) return -1;
    if (point.x <= x + W && point.x >= x + W - ARROW_ZONE) return 1;
    return 0;
  }
}