import * as assets from '../assets.js';
import * as configs from '../configs.js';
import { Layer } from '../layer.js';
import { Sprite, createSurface, getRect, maskFromSurface } from '../sprite.js';

const GAP = 100;

// The pipe pair never changes, so build its image + mask once.
let cached = null;
function buildColumnImage() {
  if (cached) return cached;

  const pipe = assets.getSprite('pipe-green');
  const image = createSurface(pipe.width, pipe.height * 2 + GAP);
  const ctx = image.getContext('2d');

  // bottom pipe
  ctx.drawImage(pipe, 0, pipe.height + GAP);
  // top pipe (flipped vertically)
  ctx.save();
  ctx.translate(0, pipe.height);
  ctx.scale(1, -1);
  ctx.drawImage(pipe, 0, 0);
  ctx.restore();

  cached = { image, mask: maskFromSurface(image), source: pipe };
  return cached;
}

export class Column extends Sprite {
  constructor(...groups) {
    super();
    this._layer = Layer.OBSTACLE;
    this.gap = GAP;

    let built = buildColumnImage();
    if (built.source !== assets.getSprite('pipe-green')) {
      cached = null; // sprites were reloaded (HMR)
      built = buildColumnImage();
    }
    this.image = built.image;
    this.mask = built.mask;

    const spriteFloorHeight = assets.getSprite('floor').height;
    const minY = 100;
    const maxY = configs.SCREEN_HEIGHT - spriteFloorHeight - 100;

    this.rect = getRect(this.image, {
      midleft: [configs.SCREEN_WIDTH, minY + Math.random() * (maxY - minY)],
    });

    this.passed = false;

    this.add(...groups);
  }

  update() {
    this.rect.x -= 2;

    if (this.rect.right <= 0) {
      this.kill();
    }
  }

  isPassed() {
    if (this.rect.x < 50 && !this.passed) {
      this.passed = true;
      return true;
    }
    return false;
  }
}
