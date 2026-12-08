import * as assets from '../assets.js';
import * as configs from '../configs.js';
import { Layer } from '../layer.js';
import { Sprite, getRect, maskFromSurface, maskOverlap } from '../sprite.js';
import { getSelectedSkin, getSkinFrames } from '../bird_skins.js';
import { Column } from './column.js';
import { Floor } from './floor.js';

export class Bird extends Sprite {
  constructor(...groups) {
    super();
    this._layer = Layer.PLAYER;

    // [up, mid, down] frames of the color the player picked
    this._frames = getSkinFrames(getSelectedSkin());
    this.images = [...this._frames];

    this.image = this.images[0];
    this.rect = getRect(this.image, { topleft: [-50, 50] });

    this.mask = maskFromSurface(this.image);

    this.flap = 0;

    this.add(...groups);
  }

  // Switch color on the fly (works before and during play). The wing animation
  // keeps its place, and the collision mask stays the same because the shape is identical.
  setSkin(index) {
    const newFrames = getSkinFrames(index);
    this.images = this.images.map((img) => newFrames[this._frames.indexOf(img)]);
    this._frames = newFrames;
    this.image = this.images[0];
  }

  update() {
    this.images.unshift(this.images.pop());
    this.image = this.images[0];

    this.flap += configs.GRAVITY;
    this.rect.y = Math.trunc(this.rect.y + this.flap);

    if (this.rect.x < 50) {
      this.rect.x += 3;
    }
  }

  handleEvent(event) {
    if (event.type === 'keydown' && event.key === 'space') {
      this.flap = 0;
      this.flap -= 6;
      assets.playAudio('wing');
    }
  }

  checkCollision(sprites) {
    for (const sprite of sprites) {
      if (
        ((sprite instanceof Column || sprite instanceof Floor) &&
          maskOverlap(sprite.mask, this.mask, this.rect.x - sprite.rect.x, this.rect.y - sprite.rect.y)) ||
        this.rect.bottom < 0
      ) {
        return true;
      }
    }
    return false;
  }
}