// Piłka: białe koło z addytywnym halo, smugą "duchów" i stanem lotu.
// Kolizje ze ścianami/paletkami obsługuje GameScene (swept check).

import { Container, Sprite, Graphics } from 'pixi.js';
import { VIEW, BALL, COLORS } from './config.js';
import { glowTexture, glowScale } from './textures.js';

const TRAIL_COUNT = 10;
const TRAIL_SPACING = 0.028; // s — odstęp próbek smugi

export class Ball extends Container {
  constructor() {
    super();

    this.vx = 0;
    this.vy = 0;
    this.speed = BALL.startSpeed;
    this.flying = false;   // true gdy piłka w locie (play)
    this.pulseT = 0;       // czas dla pulsu serwisu

    // Smuga — sprite'y próbkowane co TRAIL_SPACING sekund.
    this.trail = [];
    const trailScale = glowScale(BALL.radius * 5);
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const s = new Sprite(glowTexture);
      s.anchor.set(0.5);
      s.tint = COLORS.trail;
      s.blendMode = 'add';
      const ts = trailScale * (1 - i / TRAIL_COUNT) * 0.8;
      s.scale.set(ts, ts);
      s.alpha = 0;
      this.trail.push(s);
      this.addChild(s);
    }

    // Halo piłki (addytywne).
    this.halo = new Sprite(glowTexture);
    this.halo.anchor.set(0.5);
    this.halo.tint = COLORS.ballHalo;
    this.halo.blendMode = 'add';
    this.baseHaloScale = glowScale(BALL.radius * 7);
    this.halo.scale.set(this.baseHaloScale, this.baseHaloScale);
    this.addChild(this.halo);

    // Ciało piłki.
    const body = new Graphics()
      .circle(0, 0, BALL.radius)
      .fill(0xffffff);
    this.body = body;
    this.addChild(body);

    this.samples = [];     // historia pozycji do smugi (co klatkę)
    this.sampleAcc = 0;
  }

  /** Ustaw piłkę na środku i ukryj smugę. */
  resetToCenter() {
    this.position.set(VIEW.width / 2, VIEW.height / 2);
    this.vx = this.vy = 0;
    this.speed = BALL.startSpeed;
    this.flying = false;
    this.pulseT = 0;
    this.samples.length = 0;
    for (const s of this.trail) s.alpha = 0;
  }

  /** Start lotu pod zadanym kątem (rad, od osi X). */
  launch(angleRad, dirX) {
    this.speed = BALL.startSpeed;
    this.vx = Math.cos(angleRad) * this.speed * dirX;
    this.vy = Math.sin(angleRad) * this.speed;
    this.flying = true;
  }

  /** Ruch + próbkowanie smugi. */
  update(dt, t) {
    if (this.flying) {
      this.position.x += this.vx * dt;
      this.position.y += this.vy * dt;

      this.sampleAcc += dt;
      while (this.sampleAcc >= TRAIL_SPACING) {
        this.sampleAcc -= TRAIL_SPACING;
        this.samples.unshift({ x: this.position.x, y: this.position.y });
        if (this.samples.length > TRAIL_COUNT) this.samples.pop();
      }
    } else {
      // Puls serwisu.
      this.pulseT += dt;
      const pulse = 1 + 0.25 * Math.sin(this.pulseT * 8);
      this.halo.scale.set(
        this.baseHaloScale * pulse,
        this.baseHaloScale * pulse,
      );
    }

    for (let i = 0; i < TRAIL_COUNT; i++) {
      const s = this.trail[i];
      const p = this.samples[i];
      if (p) {
        s.position.set(p.x - this.position.x, p.y - this.position.y);
        s.alpha = (1 - i / TRAIL_COUNT) * 0.5;
      } else {
        s.alpha = 0;
      }
    }
  }

  /** Odbicie od paletki: kąt zależny od trafienia + przyspieszenie. */
  bounceOffPaddle(paddle, hitY) {
    const rel = (hitY - paddle.y) / (paddle.body.height / 2); // -1..1
    const clamped = Math.max(-1, Math.min(1, rel));
    const angle = clamped * BALL.maxBounceAngle;
    this.speed = Math.min(BALL.maxSpeed, this.speed * BALL.speedUp);
    const dirX = paddle.side === 'left' ? 1 : -1;
    this.vx = Math.cos(angle) * this.speed * dirX;
    this.vy = Math.sin(angle) * this.speed;

    // Snap x tuż za front paletki.
    this.position.x = paddle.frontX + dirX * (BALL.radius + 0.5);
  }

  /** Odbicie od góry/dółu. */
  bounceWall() {
    this.vy = -this.vy;
  }
}