// Tablica wyników — dwie liczby Orbitron u góry boiska.

import { Container, Text } from 'pixi.js';
import { VIEW, COLORS } from './config.js';

export class Scoreboard extends Container {
  constructor() {
    super();

    const style = {
      fontFamily: 'Orbitron',
      fontSize: 64,
      fontWeight: '900',
      fill: COLORS.text,
      letterSpacing: 2,
    };

    this.left = new Text({ text: '0', style });
    this.right = new Text({ text: '0', style });

    this.left.anchor.set(0.5);
    this.right.anchor.set(0.5);
    this.left.position.set(VIEW.width / 2 - 90, 78);
    this.right.position.set(VIEW.width / 2 + 90, 78);

    // Delikatny kolor cyfr (tint pasuje do paletki).
    this.left.tint = COLORS.leftPaddle;
    this.right.tint = COLORS.rightPaddle;

    this.addChild(this.left, this.right);
  }

  set(scores) {
    const l = String(scores[0]);
    const r = String(scores[1]);
    if (this.left.text !== l) this.left.text = l;
    if (this.right.text !== r) this.right.text = r;
  }
}