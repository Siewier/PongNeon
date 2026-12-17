// Ekran końcowy: nazwa zwycięzcy + wyniki + hint. Animacja fade/slide przy wejściu.

import { Container, Text } from 'pixi.js';
import { VIEW, COLORS } from '../config.js';

export class GameOver extends Container {
  constructor() {
    super();
    this.t = 0; // czas od pojawienia się (do animacji)

    const titleStyle = {
      fontFamily: 'Orbitron', fontSize: 72, fontWeight: '900',
      fill: COLORS.text, letterSpacing: 8, align: 'center',
    };
    const scoreStyle = {
      fontFamily: 'Orbitron', fontSize: 40, fontWeight: '700',
      fill: COLORS.text, letterSpacing: 6,
    };
    const hintStyle = {
      fontFamily: 'Orbitron', fontSize: 18, fontWeight: '500',
      fill: COLORS.centerLine, letterSpacing: 3,
    };

    this.title = new Text({ text: '', style: titleStyle });
    this.title.anchor.set(0.5);
    this.title.position.set(VIEW.width / 2, VIEW.height * 0.4);

    this.score = new Text({ text: '', style: scoreStyle });
    this.score.anchor.set(0.5);
    this.score.position.set(VIEW.width / 2, VIEW.height * 0.4 + 86);

    const hint = new Text({ text: 'SPACJA/R — REWANŻ     ENTER — MENU', style: hintStyle });
    hint.anchor.set(0.5);
    hint.position.set(VIEW.width / 2, VIEW.height * 0.4 + 150);

    this.addChild(this.title, this.score, hint);
    this.visible = false;
  }

  /**
   * @param {string} winnerName np. "TY WYGRYWASZ!"
   * @param {[number, number]} scores
   * @param {number} winnerColor tint zwycięzcy
   */
  show(winnerName, scores, winnerColor) {
    this.title.text = winnerName;
    this.title.tint = winnerColor;
    this.score.text = `${scores[0]} : ${scores[1]}`;
    this.t = 0;
    this.visible = true;
    this.alpha = 0;
    this.y = -30;
  }

  hide() {
    this.visible = false;
  }

  /** Animacja wejścia: fade + slide. */
  update(dt) {
    if (!this.visible) return;
    this.t += dt;
    const k = Math.min(1, this.t / 0.45);
    // ease-out cubic
    const e = 1 - Math.pow(1 - k, 3);
    this.alpha = e;
    this.y = -30 * (1 - e);
  }
}