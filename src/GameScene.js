// Serce gry: maszyna stanów (menu/serve/play/point/gameover + pauza),
// input, kolizje swept, AI, shake i flash. Buduje warstwy:
//   stage → [world (bloom), ui, flashRect]

import { Container, Graphics, Text, Rectangle } from 'pixi.js';
import { BloomFilter } from 'pixi-filters';

import { VIEW, COLORS, PADDLE, BALL, AI, SERVE, WIN_SCORE, SHAKE, FLASH, BLOOM } from './config.js';
import { Background } from './Background.js';
import { Scoreboard } from './Scoreboard.js';
import { Paddle } from './Paddle.js';
import { Ball } from './Ball.js';
import { Particles } from './Particles.js';
import { Menu } from './ui/Menu.js';
import { GameOver } from './ui/GameOver.js';

const POINT_DELAY = 0.9; // s — chwila na wstrzymanie oddechu po punkcie

export class GameScene {
  /** @param {import('pixi.js').Application} app */
  constructor(app) {
    this.app = app;
    this.time = 0;

    // --- Świat (pod bloomem) ---
    this.world = new Container();
    this.background = new Background();
    this.scoreboard = new Scoreboard();
    this.paddleL = new Paddle('left');
    this.paddleR = new Paddle('right');
    this.ball = new Ball();
    this.particles = new Particles();
    this.world.addChild(
      this.background, this.scoreboard,
      this.paddleL, this.paddleR,
      this.ball, this.particles,
    );

    const bloom = new BloomFilter({
      strength: BLOOM.strength, quality: BLOOM.quality, kernelSize: BLOOM.kernelSize,
    });
    this.world.filters = [bloom];
    // Zapas na wstrząs ekranu, żeby glow nie ucinał się na krawędzi.
    this.world.filterArea = new Rectangle(-24, -24, VIEW.width + 48, VIEW.height + 48);

    // --- UI (bez filtra) ---
    this.ui = new Container();
    this.menu = new Menu((mode) => this.startGame(mode));
    this.gameOver = new GameOver();
    this.pauseLayer = this.buildPauseLayer();
    this.ui.addChild(this.menu, this.gameOver, this.pauseLayer);

    // --- Flash na wierzchu ---
    this.flashRect = new Graphics().rect(0, 0, VIEW.width, VIEW.height).fill(0xffffff);
    this.flashRect.alpha = 0;

    app.stage.addChild(this.world, this.ui, this.flashRect);

    // --- Stan ---
    this.state = 'menu';   // menu | serve | play | point | gameover
    this.mode = '1p';      // 1p | 2p
    this.paused = false;
    this.scores = [0, 0];
    this.keys = new Set();
    this.stateTimer = 0;
    this.serveDirX = 1;
    this.shakeT = 0;
    this.shakeDur = 1;
    this.shakeMag = 0;
    this.aiError = 0;
    this.lastVxSign = 0;

    this.bindInput();
    this.enterMenu();
  }

  // ---------------------------------------------------------------- UI pause

  buildPauseLayer() {
    const layer = new Container();
    const dim = new Graphics().rect(0, 0, VIEW.width, VIEW.height).fill(0x02040a);
    dim.alpha = 0.6;

    const title = new Text({
      text: 'PAUZA',
      style: { fontFamily: 'Orbitron', fontSize: 84, fontWeight: '900', fill: COLORS.text, letterSpacing: 12 },
    });
    title.anchor.set(0.5);
    title.position.set(VIEW.width / 2, VIEW.height / 2 - 20);

    const hint = new Text({
      text: 'P / ESC — WZNÓW',
      style: { fontFamily: 'Orbitron', fontSize: 18, fontWeight: '500', fill: COLORS.centerLine, letterSpacing: 4 },
    });
    hint.anchor.set(0.5);
    hint.position.set(VIEW.width / 2, VIEW.height / 2 + 56);

    layer.addChild(dim, title, hint);
    layer.visible = false;
    return layer;
  }

  // ------------------------------------------------------------------- Input

  bindInput() {
    window.addEventListener('keydown', (e) => this.onKeyDown(e));
    window.addEventListener('keyup', (e) => this.keys.delete(e.key));
    window.addEventListener('blur', () => {
      if ((this.state === 'play' || this.state === 'serve') && !this.paused) this.setPaused(true);
    });
  }

  onKeyDown(e) {
    const key = e.key;
    const discrete = !e.repeat; // akcje jednorazowe (bez auto-repeat)

    if (key === 'ArrowUp' || key === 'ArrowDown' || key === ' ') e.preventDefault();

    // Menu — nawigacja i wybór.
    if (this.state === 'menu') {
      this.menu.handleKey(key);
      return;
    }

    // Game over — rewanż / menu.
    if (this.state === 'gameover' && discrete) {
      if (key === ' ' || key === 'r' || key === 'R') { this.rematch(); return; }
      if (key === 'Enter') { this.enterMenu(); return; }
    }

    // Pauza — tylko P/Esc wznawia.
    if (discrete && (key === 'p' || key === 'P' || key === 'Escape')) {
      if (this.state === 'play' || this.state === 'serve') this.setPaused(!this.paused);
      return;
    }

    this.keys.add(key);
  }

  setPaused(v) {
    this.paused = v;
    this.pauseLayer.visible = v;
  }

  // ------------------------------------------------------- Przejścia stanów

  enterMenu() {
    this.state = 'menu';
    this.scores = [0, 0];
    this.scoreboard.set(this.scores);
    this.particles.clear();
    this.gameOver.hide();
    this.menu.visible = true;
    this.ball.resetToCenter();
    this.ball.visible = false;
    this.centerPaddles();
    this.setPaused(false);
  }

  startGame(mode) {
    this.mode = mode;
    this.scores = [0, 0];
    this.scoreboard.set(this.scores);
    this.particles.clear();
    this.menu.visible = false;
    this.gameOver.hide();
    this.centerPaddles();
    this.startServe(Math.random() < 0.5 ? -1 : 1);
  }

  rematch() {
    this.gameOver.hide();
    this.particles.clear();
    this.scores = [0, 0];
    this.scoreboard.set(this.scores);
    this.centerPaddles();
    this.startServe(Math.random() < 0.5 ? -1 : 1);
  }

  centerPaddles() {
    this.paddleL.y = VIEW.height / 2;
    this.paddleR.y = VIEW.height / 2;
    this.paddleL.position.set(this.paddleL.x, this.paddleL.y);
    this.paddleR.position.set(this.paddleR.x, this.paddleR.y);
  }

  /** @param {number} dirX kierunek serwisu (kto ma iść po piłkę). */
  startServe(dirX) {
    this.state = 'serve';
    this.stateTimer = SERVE.minDelay + Math.random() * (SERVE.maxDelay - SERVE.minDelay);
    this.serveDirX = dirX;
    this.ball.resetToCenter();
    this.ball.visible = true;
  }

  scorePoint(scorer) { // 0 = lewa, 1 = prawa
    this.scores[scorer]++;
    this.scoreboard.set(this.scores);
    this.state = 'point';
    this.stateTimer = POINT_DELAY;
    this.ball.flying = false;
    this.ball.visible = false;

    // Burst w kolorze strzelca przy krawędzi, przez którą wyleciała.
    const color = scorer === 0 ? COLORS.leftPaddle : COLORS.rightPaddle;
    const gx = scorer === 0 ? VIEW.width - 6 : 6;
    this.particles.emit(gx, this.ball.position.y, {
      count: 26, color, speed: [120, 480], life: [0.4, 0.9], size: [12, 30],
    });

    this.flash(FLASH.goal);
    this.shake(SHAKE.goal, 0.35);
    this.concededSide = scorer === 0 ? 'right' : 'left'; // podaj do niego
  }

  endGame(winner) { // 0 = lewa, 1 = prawa
    this.state = 'gameover';
    const color = winner === 0 ? COLORS.leftPaddle : COLORS.rightPaddle;
    let name;
    if (this.mode === '1p') name = winner === 0 ? 'TY WYGRYWASZ!' : 'AI WYGRYWA!';
    else name = winner === 0 ? 'CYJAN WYGRYWA!' : 'MAGENTA WYGRYWA!';

    this.gameOver.show(name, this.scores, color);
    this.particles.emit(VIEW.width / 2, VIEW.height / 2, {
      count: 64, color, speed: [140, 560], life: [0.6, 1.5], size: [14, 38],
    });
    this.flash(FLASH.gameover);
    this.shake(SHAKE.gameover, 0.5);
  }

  // ------------------------------------------------------------- Efekty FX

  flash(alpha) { this.flashRect.alpha = Math.max(this.flashRect.alpha, alpha); }

  shake(mag, dur) {
    if (mag * (this.shakeT / this.shakeDur || 0) >= this.shakeMag && this.shakeT > 0) return;
    this.shakeMag = mag;
    this.shakeDur = dur;
    this.shakeT = dur;
  }

  // --------------------------------------------------------------------- AI

  /** Predykcja Y piłki w punkcie x (triangle-wave fold po ścianach). */
  predictY(targetX) {
    const b = this.ball;
    if (Math.abs(b.vx) < 1) return b.position.y;
    const t = (targetX - b.position.x) / b.vx;
    if (t < 0) return b.position.y;

    const r = BALL.radius;
    const min = r, max = VIEW.height - r;
    const span = max - min;
    let y = b.position.y + b.vy * t;
    const m = (((y - min) % (2 * span)) + 2 * span) % (2 * span);
    return m > span ? max - (m - span) : min + m;
  }

  updateAI(dt) {
    const p = this.paddleR;
    const b = this.ball;
    let target;

    if (b.flying && b.vx > 0) {
      // Nowy lot w stronę AI → przerysuj błąd predykcji.
      if (this.lastVxSign !== 1) this.aiError = (Math.random() * 2 - 1) * AI.errorRange;
      target = this.predictY(p.frontX - BALL.radius) + this.aiError;
    } else {
      target = VIEW.height / 2; // powrót do środka
    }
    this.lastVxSign = b.flying ? Math.sign(b.vx) : 0;

    const maxStep = AI.maxSpeed * dt;
    const diff = target - p.y;
    if (Math.abs(diff) > AI.deadZone) {
      p.move(Math.max(-maxStep, Math.min(maxStep, diff)));
    }
  }

  // --------------------------------------------------------------- Kolizje

  /** Swept check piłki z paletkami + ścianami. */
  collide(prevX, prevY) {
    const b = this.ball;
    if (!b.flying) return;
    const r = BALL.radius;
    const halfH = PADDLE.height / 2;

    // Lewa paletka (piłka jedzie w lewo).
    const pl = this.paddleL;
    if (b.vx < 0 && prevX - r >= pl.frontX && b.position.x - r <= pl.frontX) {
      const t = (prevX - r - pl.frontX) / ((prevX - r) - (b.position.x - r));
      const yc = prevY + (b.position.y - prevY) * t;
      if (Math.abs(yc - pl.y) <= halfH + r) {
        b.bounceOffPaddle(pl, yc);
        this.particles.emit(b.position.x, b.position.y, {
          count: 10, color: COLORS.leftPaddle, speed: [70, 280], life: [0.25, 0.55], size: [8, 20],
        });
      }
    }

    // Prawa paletka (piłka jedzie w prawo).
    const pr = this.paddleR;
    if (b.vx > 0 && prevX + r <= pr.frontX && b.position.x + r >= pr.frontX) {
      const t = (pr.frontX - (prevX + r)) / ((b.position.x + r) - (prevX + r));
      const yc = prevY + (b.position.y - prevY) * t;
      if (Math.abs(yc - pr.y) <= halfH + r) {
        b.bounceOffPaddle(pr, yc);
        this.particles.emit(b.position.x, b.position.y, {
          count: 10, color: COLORS.rightPaddle, speed: [70, 280], life: [0.25, 0.55], size: [8, 20],
        });
      }
    }

    // Ściany góra/dół.
    if (b.position.y - r < 0 && b.vy < 0) {
      b.position.y = r;
      b.bounceWall();
      this.particles.emit(b.position.x, r, { count: 6, color: COLORS.ballHalo, speed: [50, 200], life: [0.2, 0.45], size: [7, 16] });
    } else if (b.position.y + r > VIEW.height && b.vy > 0) {
      b.position.y = VIEW.height - r;
      b.bounceWall();
      this.particles.emit(b.position.x, VIEW.height - r, { count: 6, color: COLORS.ballHalo, speed: [50, 200], life: [0.2, 0.45], size: [7, 16] });
    }

    // Gol.
    if (b.position.x < -r * 2) this.scorePoint(1);
    else if (b.position.x > VIEW.width + r * 2) this.scorePoint(0);
  }

  // ---------------------------------------------------------------- Update

  update(dt) {
    this.time += dt;

    // Ruch paletek graczy.
    if (!this.paused && (this.state === 'play' || this.state === 'serve')) {
      const step = PADDLE.speed * dt;
      let up = false, down = false;
      if (this.keys.has('w') || this.keys.has('W') || this.mode === '1p' &&
          (this.keys.has('ArrowUp'))) up = true;
      if (this.keys.has('s') || this.keys.has('S') || this.mode === '1p' &&
          (this.keys.has('ArrowDown'))) down = true;

      if (up) this.paddleL.move(-step);
      if (down) this.paddleL.move(step);

      if (this.mode === '2p') {
        let rUp = false, rDown = false;
        if (this.keys.has('ArrowUp')) rUp = true;
        if (this.keys.has('ArrowDown')) rDown = true;
        if (rUp) this.paddleR.move(-step);
        if (rDown) this.paddleR.move(step);
      } else {
        this.updateAI(dt);
      }
    }

    // Piłka + kolizje.
    if (!this.paused && (this.state === 'play' || this.state === 'serve')) {
      const prevX = this.ball.position.x;
      const prevY = this.ball.position.y;
      this.ball.update(dt, this.time);
      if (this.state === 'play') this.collide(prevX, prevY);
    }

    // Timery stanów.
    if (!this.paused) {
      if (this.state === 'serve') {
        this.stateTimer -= dt;
        if (this.stateTimer <= 0) {
          const angle = (Math.random() * 2 - 1) * SERVE.angleRange;
          this.ball.launch(angle, this.serveDirX);
          this.state = 'play';
        }
      } else if (this.state === 'point') {
        this.stateTimer -= dt;
        if (this.stateTimer <= 0) {
          const winner = this.scores[0] >= WIN_SCORE ? 0 : this.scores[1] >= WIN_SCORE ? 1 : -1;
          if (winner >= 0) {
            this.endGame(winner);
          } else {
            this.startServe(this.concededSide === 'left' ? -1 : 1);
          }
        }
      }
    }

    // Cząsteczki i UI.
    this.particles.update(dt);
    if (this.menu.visible) this.menu.update(this.time);
    this.gameOver.update(dt);

    // Wstrząs ekranu.
    if (this.shakeT > 0) {
      this.shakeT -= dt;
      const k = Math.max(0, this.shakeT / this.shakeDur);
      const m = this.shakeMag * k;
      this.world.position.set((Math.random() * 2 - 1) * m, (Math.random() * 2 - 1) * m);
    } else if (this.world.x !== 0 || this.world.y !== 0) {
      this.world.position.set(0, 0);
    }

    // Flash.
    if (this.flashRect.alpha > 0) {
      this.flashRect.alpha = Math.max(0, this.flashRect.alpha - FLASH.decay * dt);
    }
  }
}