// Tło boiska: neonowa siatka, linia środkowa i obramowanie.
// Rysowane raz (Graphics), statyczne — bez kosztu per klatka.

import { Container, Graphics } from 'pixi.js';
import { VIEW, COLORS } from './config.js';

export class Background extends Container {
  constructor() {
    super();

    const g = new Graphics();

    // Siatka neonowa — pionowe i poziome linie.
    const step = 64;
    for (let x = step; x < VIEW.width; x += step) {
      g.moveTo(x, 0).lineTo(x, VIEW.height);
    }
    for (let y = step; y < VIEW.height; y += step) {
      g.moveTo(0, y).lineTo(VIEW.width, y);
    }
    g.stroke({ width: 1, color: COLORS.grid, alpha: 0.35 });

    // Przerywana linia środkowa.
    const dash = 26;
    const gap = 20;
    for (let y = 8; y < VIEW.height - 8; y += dash + gap) {
      g.moveTo(VIEW.width / 2, y).lineTo(VIEW.width / 2, Math.min(y + dash, VIEW.height - 8));
    }
    g.stroke({ width: 3, color: COLORS.centerLine, alpha: 0.5 });

    // Obramowanie boiska.
    g.rect(6, 6, VIEW.width - 12, VIEW.height - 12)
      .stroke({ width: 2, color: COLORS.grid, alpha: 0.8 });

    this.addChild(g);
  }
}