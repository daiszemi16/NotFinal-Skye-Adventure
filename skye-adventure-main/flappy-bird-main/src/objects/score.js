import * as assets from '../assets.js';
import * as configs from '../configs.js';
import { Layer } from '../layer.js';
import { Sprite, createSurface, getRect } from '../sprite.js';

export class Score extends Sprite {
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
    if (strValue === this.strValue) return; // nothing changed, keep the current image
    this.strValue = strValue;

    const images = [...strValue].map((char) => assets.getSprite(char));
    const width = images.reduce((sum, img) => sum + img.width, 0);
    const height = images[0].height;

    this.image = createSurface(width, height);
    this.rect = getRect(this.image, { center: [configs.SCREEN_WIDTH / 2, 50] });

    const ctx = this.image.getContext('2d');
    let x = 0;
    for (const img of images) {
      ctx.drawImage(img, x, 0);
      x += img.width;
    }
  }

  update() {
    this.create();
  }
}
