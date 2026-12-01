import * as assets from '../assets.js';
import { Layer } from '../layer.js';
import { Sprite, createSurface, getRect } from '../sprite.js';

const HEIGHT = 20;

export class CoinCounter extends Sprite {
  constructor(...groups) {
    super();
    this._layer = Layer.UI;
    this.value = 0;
    this.strValue = null;

    this.create();

    this.add(...groups);
  }

  create() {
    const strValue = String(this.value);
    if (strValue === this.strValue) return;
    this.strValue = strValue;

    const icon = assets.getSprite('coin-0');
    const digits = [...strValue].map((char) => assets.getSprite(char));
    const digitWidths = digits.map((img) => Math.round((img.width * HEIGHT) / img.height));
    const width = icon.width + 4 + digitWidths.reduce((sum, w) => sum + w, 0);

    this.image = createSurface(width, HEIGHT);
    this.rect = getRect(this.image, { topleft: [8, 8] });

    const ctx = this.image.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(icon, 0, 0);
    let x = icon.width + 4;
    digits.forEach((img, i) => {
      ctx.drawImage(img, x, 0, digitWidths[i], HEIGHT);
      x += digitWidths[i];
    });
  }

  update() {
    this.create();
  }
}