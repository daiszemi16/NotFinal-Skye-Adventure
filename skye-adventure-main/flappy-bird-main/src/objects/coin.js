import * as assets from '../assets.js';
import { Layer } from '../layer.js';
import { Sprite, getRect, maskFromSurface, maskOverlap } from '../sprite.js';

const FRAME_TICKS = 6; // game steps per animation frame

export class Coin extends Sprite {
  // `column` is the pipe pair this coin belongs to; the coin sits in the middle of its gap.
  constructor(column, ...groups) {
    super();
    this._layer = Layer.COIN;

    this.images = [0, 1, 2, 3].map((i) => assets.getSprite(`coin-${i}`));
    this.masks = this.images.map((img) => maskFromSurface(img));
    this.frame = 0;
    this.tick = 0;

    this.image = this.images[0];
    this.mask = this.masks[0];
    this.rect = getRect(this.image, {
      center: [column.rect.x + Math.floor(column.rect.w / 2), column.rect.y + Math.floor(column.rect.h / 2)],
    });

    this.add(...groups);
  }

  update() {
    this.rect.x -= 2; // same speed as the pipes

    this.tick += 1;
    this.frame = Math.floor(this.tick / FRAME_TICKS) % this.images.length;
    this.image = this.images[this.frame];
    this.mask = this.masks[this.frame];

    if (this.rect.right <= 0) {
      this.kill();
    }
  }

  overlaps(bird) {
    return maskOverlap(this.mask, bird.mask, bird.rect.x - this.rect.x, bird.rect.y - this.rect.y);
  }
}