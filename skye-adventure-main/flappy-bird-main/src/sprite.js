// Minimal JS equivalents of the pygame pieces the game relies on:
// Rect, Mask (pixel-perfect collision), Sprite and LayeredUpdates.

export class Rect {
  constructor(x, y, w, h) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
  }
  get right() {
    return this.x + this.w;
  }
  get bottom() {
    return this.y + this.h;
  }
}

// Mirrors `image.get_rect(<anchor>=(x, y))`. pygame stores rects as integers,
// so values are truncated the same way.
export function getRect(image, anchor = {}) {
  const w = image.width;
  const h = image.height;
  const rect = new Rect(0, 0, w, h);
  if (anchor.topleft) {
    rect.x = Math.trunc(anchor.topleft[0]);
    rect.y = Math.trunc(anchor.topleft[1]);
  } else if (anchor.bottomleft) {
    rect.x = Math.trunc(anchor.bottomleft[0]);
    rect.y = Math.trunc(anchor.bottomleft[1]) - h;
  } else if (anchor.midleft) {
    rect.x = Math.trunc(anchor.midleft[0]);
    rect.y = Math.trunc(anchor.midleft[1]) - Math.floor(h / 2);
  } else if (anchor.center) {
    rect.x = Math.trunc(anchor.center[0]) - Math.floor(w / 2);
    rect.y = Math.trunc(anchor.center[1]) - Math.floor(h / 2);
  }
  return rect;
}

export function createSurface(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  return canvas;
}

// pygame.mask.from_surface (alpha threshold 127)
export function maskFromSurface(surface) {
  const w = surface.width;
  const h = surface.height;
  const canvas = createSurface(w, h);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(surface, 0, 0);
  const { data } = ctx.getImageData(0, 0, w, h);
  const bits = new Uint8Array(w * h);
  for (let i = 0; i < bits.length; i++) {
    bits[i] = data[i * 4 + 3] > 127 ? 1 : 0;
  }
  return { w, h, bits };
}

// pygame Mask.overlap: `other` is positioned at (ox, oy) relative to `a`.
export function maskOverlap(a, b, ox, oy) {
  const x0 = Math.max(0, ox);
  const y0 = Math.max(0, oy);
  const x1 = Math.min(a.w, ox + b.w);
  const y1 = Math.min(a.h, oy + b.h);
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      if (a.bits[y * a.w + x] && b.bits[(y - oy) * b.w + (x - ox)]) return true;
    }
  }
  return false;
}

export class Sprite {
  constructor() {
    this._layer = 0;
    this.image = null;
    this.rect = null;
    this.mask = null;
    this.groups = [];
  }
  add(...groups) {
    for (const group of groups) group.add(this);
  }
  kill() {
    for (const group of [...this.groups]) group.remove(this);
  }
  update() {}
}

// pygame.sprite.LayeredUpdates: sprites are drawn by layer, then by insertion order.
export class LayeredUpdates {
  constructor() {
    this.list = [];
  }
  add(sprite) {
    if (this.list.includes(sprite)) return;
    let i = this.list.length;
    while (i > 0 && this.list[i - 1]._layer > sprite._layer) i--;
    this.list.splice(i, 0, sprite);
    sprite.groups.push(this);
  }
  remove(sprite) {
    const i = this.list.indexOf(sprite);
    if (i !== -1) this.list.splice(i, 1);
    const g = sprite.groups.indexOf(this);
    if (g !== -1) sprite.groups.splice(g, 1);
  }
  empty() {
    for (const sprite of [...this.list]) this.remove(sprite);
  }
  sprites() {
    return [...this.list];
  }
  update() {
    for (const sprite of this.sprites()) sprite.update();
  }
  draw(ctx) {
    for (const sprite of this.list) {
      ctx.drawImage(sprite.image, sprite.rect.x, sprite.rect.y);
    }
  }
}
