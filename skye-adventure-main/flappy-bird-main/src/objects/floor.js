import * as assets from '../assets.js';
import * as configs from '../configs.js';
import { Layer } from '../layer.js';
import { Sprite, getRect, maskFromSurface } from '../sprite.js';

export class Floor extends Sprite {
  constructor(index, ...groups) {
    super();
    this._layer = Layer.FLOOR;
    this.image = assets.getSprite('floor');
    this.rect = getRect(this.image, {
      bottomleft: [configs.SCREEN_WIDTH * index, configs.SCREEN_HEIGHT],
    });
    this.mask = maskFromSurface(this.image);
    this.add(...groups);
  }

  update() {
    this.rect.x -= 2;

    if (this.rect.right <= 0) {
      this.rect.x = configs.SCREEN_WIDTH;
    }
  }
}
