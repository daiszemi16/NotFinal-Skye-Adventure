import * as assets from '../assets.js';
import * as configs from '../configs.js';
import { Layer } from '../layer.js';
import { Sprite, getRect } from '../sprite.js';

export class Background extends Sprite {
  constructor(index, ...groups) {
    super();
    this._layer = Layer.BACKGROUND;
    this.image = assets.getSprite('day_background')
    this.rect = getRect(this.image, { topleft: [configs.SCREEN_WIDTH * index, 0] });

    this.add(...groups);
  }

  update() {
    this.rect.x -= 1;

    if (this.rect.right <= 0) {
      this.rect.x = configs.SCREEN_WIDTH;
    }
  }
}
