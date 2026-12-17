// Menu startowe: tytuł + dwa przyciski trybu (1P vs AI, 2P).
// Nawigacja: klawiatura (góra/dół/W/S + Enter/Spacja) i mysz (hover/tap).

import { Container, Text, Graphics } from 'pixi.js';
import { VIEW, COLORS } from '../config.js';

const BTN_W = 420;
const BTN_H = 76;

export class Menu extends Container {
  /** @param {(mode: '1p'|'2p') => void} onStart */
  constructor(onStart) {
    super();
    this.onStart = onStart;
    this.selected = 0; // 0 → 1P, 1 → 2P

    const titleStyle = {
      fontFamily: 'Orbitron', fontSize: 96, fontWeight: '900',
      fill: COLORS.text, letterSpacing: 14,
    };
    const subStyle = {
      fontFamily: 'Orbitron', fontSize: 22, fontWeight: '500',
      fill: COLORS.centerLine, letterSpacing: 6,
    };

    this.title = new Text({ text: 'PONG', style: titleStyle });
    this.title.anchor.set(0.5);
    this.title.position.set(VIEW.width / 2, VIEW.height * 0.3);
    this.title.tint = COLORS.leftPaddle;

    const sub = new Text({ text: 'NEONOWA ARENA', style: subStyle });
    sub.anchor.set(0.5);
    sub.position.set(VIEW.width / 2, VIEW.height * 0.3 + 78);

    this.buttons = [];
    const labels = ['1 GRACZ vs AI', '2 GRACZY'];
    for (let i = 0; i < 2; i++) {
      const btn = new Container();
      btn.eventMode = 'static';
      btn.cursor = 'pointer';

      const bg = new Graphics()
        .roundRect(-BTN_W / 2, -BTN_H / 2, BTN_W, BTN_H, 14)
        .fill(0x0a1626)
        .stroke({ width: 2, color: COLORS.grid, alpha: 1 });

      const label = new Text({
        text: labels[i],
        style: {
          fontFamily: 'Orbitron', fontSize: 30, fontWeight: '700',
          fill: COLORS.text, letterSpacing: 4,
        },
      });
      label.anchor.set(0.5);

      btn.addChild(bg, label);
      btn.position.set(VIEW.width / 2, VIEW.height * 0.58 + i * (BTN_H + 26));
      btn.bg = bg;
      btn.label = label;
      this.buttons.push(btn);

      btn.on('pointertap', () => {
        this.selected = i;
        this.refresh();
        this.onStart(i === 0 ? '1p' : '2p');
      });
      btn.on('pointerover', () => {
        if (this.selected !== i) { this.selected = i; this.refresh(); }
      });

      this.addChild(btn);
    }

    const hint = new Text({
      text: 'W/S — LEWA PALETKA   •   STRZAŁKI — PRAWA PALETKA',
      style: {
        fontFamily: 'Orbitron', fontSize: 16, fontWeight: '500',
        fill: COLORS.text, letterSpacing: 2, alpha: 0.7,
      },
    });
    hint.anchor.set(0.5);
    hint.position.set(VIEW.width / 2, VIEW.height * 0.88);
    this.hint = hint;

    this.addChild(this.title, sub, hint);
    this.refresh();
  }

  /** Podświetlenie wybranego przycisku. */
  refresh() {
    for (let i = 0; i < this.buttons.length; i++) {
      const btn = this.buttons[i];
      const active = i === this.selected;
      const color = i === 0 ? COLORS.leftPaddle : COLORS.rightPaddle;
      btn.bg.clear()
        .roundRect(-BTN_W / 2, -BTN_H / 2, BTN_W, BTN_H, 14)
        .fill(active ? 0x10233c : 0x0a1626)
        .stroke({ width: active ? 3 : 2, color: active ? color : COLORS.grid, alpha: 1 });
      btn.label.tint = active ? color : COLORS.text;
    }
  }

  /** Nawigacja klawiaturą. Zwraca true jeśli zużyła zdarzenie. */
  handleKey(key) {
    if (key === 'ArrowUp' || key === 'w' || key === 'W') {
      this.selected = 0;
    } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
      this.selected = 1;
    } else if (key === 'Enter' || key === ' ') {
      this.onStart(this.selected === 0 ? '1p' : '2p');
      return true;
    } else {
      return false;
    }
    this.refresh();
    return true;
  }

  /** Delikatna animacja tytułu (puls tintu). */
  update(t) {
    const pulse = 0.75 + 0.25 * Math.sin(t * 2);
    this.title.alpha = pulse;
  }
}