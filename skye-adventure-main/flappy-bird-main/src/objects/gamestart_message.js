import * as assets from '../assets.js';
import * as configs from '../configs.js';
import { Layer } from '../layer.js';
import { Sprite, getRect } from '../sprite.js';

export class GameStartMessage extends Sprite {
  constructor(...groups) {
    super();
    this._layer = Layer.UI;
    this.image = assets.getSprite('message');
    this.rect = getRect(this.image, {
      center: [configs.SCREEN_WIDTH / 2, configs.SCREEN_HEIGHT / 2],
    });
    this.add(...groups);
  }
}
