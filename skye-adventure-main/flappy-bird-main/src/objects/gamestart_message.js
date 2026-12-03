import * as assets from '../assets.js';
import * as configs from '../configs.js';
import { Layer } from '../layer.js';
import { Sprite, getRect, createSurface } from '../sprite.js';

export class GameStartMessage extends Sprite {
  constructor(...groups) {
    super();
    this._layer = Layer.UI;

    // Scale the big message image down so it fits the 288x512 screen.
    const original = assets.getSprite('message');
    const scale = (configs.SCREEN_WIDTH - 90) / original.width;
    const w = Math.round(original.width * scale);
    const h = Math.round(original.height * scale);

    const scaled = createSurface(w, h);
    const ctx = scaled.getContext('2d');
    ctx.imageSmoothingEnabled = false; // keeps the pixel art crisp
    ctx.drawImage(original, 0, 0, w, h);

    this.image = scaled;
    this.rect = getRect(this.image, {
      center: [configs.SCREEN_WIDTH / 2, configs.SCREEN_HEIGHT / 2],
    });
    this.add(...groups);
  }
}