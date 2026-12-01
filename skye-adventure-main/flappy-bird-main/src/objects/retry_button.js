import * as assets from '../assets.js';
import * as configs from '../configs.js';
import { Layer } from '../layer.js';
import { Sprite, getRect } from '../sprite.js';

const HIT_PADDING = 12; // extra clickable margin around the text, easier to tap on phones

export class RetryButton extends Sprite {
  constructor(...groups) {
    super();
    this._layer = Layer.UI;
    this.image = assets.getSprite('retry');
    this.rect = getRect(this.image, { center: [configs.SCREEN_WIDTH / 2, 320] });

    this.add(...groups);
  }

  // `point` is in canvas coordinates (0..288, 0..512).
  contains(point) {
    return (
      point.x >= this.rect.x - HIT_PADDING &&
      point.x <= this.rect.right + HIT_PADDING &&
      point.y >= this.rect.y - HIT_PADDING &&
      point.y <= this.rect.bottom + HIT_PADDING
    );
  }
}