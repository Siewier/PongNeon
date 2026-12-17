// Paletka: neonowy prostokąt + addytywna poświata za nią.

import { Container, Graphics, Sprite } from 'pixi.js';
import { VIEW, PADDLE, COLORS } from './config.js';
import { glowTexture, glowScale } from './textures.js';

export class Paddle extends Container {
  /** @param {'left'|'right'} side */
  constructor(side) {
    super();
    this.side = side;
    this.color = side === 'left' ? COLORS.leftPaddle : COLORS.rightPaddle;
    this.x = side === 'left' ? PADDLE.marginX + PADDLE.width / 2
                             : VIEW.width - PADDLE.marginX - PADDLE.width / 2;

    // Poświata (addytywna) pod ciałem paletki — miękka elipsa ~96×300 px.
    this.halo = new Sprite(glowTexture);
    this.halo.anchor.set(0.5);
    this.halo.tint = this.color;
    this.halo.blendMode = 'add';
    this.halo.scale.set(glowScale(PADDLE.width * 6), glowScale(PADDLE.height * 2.5));
    this.addChild(this.halo);

    // Ciało paletki — zaokrąglony neonowy prostokąt.
    const body = new Graphics()
      .roundRect(-PADDLE.width / 2, -PADDLE.height / 2, PADDLE.width, PADDLE.height, PADDLE.width / 2)
      .fill(this.color);
    this.body = body;
    this.addChild(body);

    // Pozycjonowanie: x ustawiony raz, y sterowane w update().
    this.y = VIEW.height / 2;
    this.position.set(this.x, this.y);
  }

  /** Ruch w pionie z clampem do boiska. */
  move(dy) {
    const half = PADDLE.height / 2;
    this.y = Math.min(VIEW.height - half, Math.max(half, this.y + dy));
    this.position.set(this.x, this.y);
  }

  /** Góra/dół frontu paletki (do kolizji i predykcji AI). */
  get top() { return this.y - PADDLE.height / 2; }
  get bottom() { return this.y + PADDLE.height / 2; }

  /** Który bok piłki jest "frontem" paletki (strona boiska). */
  get frontX() {
    return this.side === 'left' ? this.x + PADDLE.width / 2 : this.x - PADDLE.width / 2;
  }
}