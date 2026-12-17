// Prosty pul cząsteczek (additive glow sprites) — iskry przy odbiciach,
// point burst i duży burst na ekranie końcowym.

import { Container, Sprite } from 'pixi.js';
import { VIEW } from './config.js';
import { glowTexture, glowScale } from './textures.js';

const POOL_SIZE = 220;

export class Particles extends Container {
  constructor() {
    super();
    this.pool = [];
    for (let i = 0; i < POOL_SIZE; i++) {
      const s = new Sprite(glowTexture);
      s.anchor.set(0.5);
      s.blendMode = 'add';
      s.visible = false;
      this.addChild(s);
      this.pool.push({ sprite: s, life: 0, maxLife: 1, vx: 0, vy: 0, drag: 2, size: 1 });
    }
  }

  /**
   * Emisja cząsteczek.
   * @param {number} x @param {number} y
   * @param {{count?: number, color?: number, speed?: [number,number], life?: [number,number], size?: [number,number]}} opts
   */
  emit(x, y, opts = {}) {
    const count = opts.count ?? 14;
    const color = opts.color ?? 0xffffff;
    const [spMin, spMax] = opts.speed ?? [60, 320];
    const [lMin, lMax] = opts.life ?? [0.35, 0.8];
    const [szMin, szMax] = opts.size ?? [10, 26];

    let emitted = 0;
    for (const p of this.pool) {
      if (p.life > 0) continue;
      const a = Math.random() * Math.PI * 2;
      const sp = spMin + Math.random() * (spMax - spMin);
      p.vx = Math.cos(a) * sp;
      p.vy = Math.sin(a) * sp;
      p.maxLife = lMin + Math.random() * (lMax - lMin);
      p.life = p.maxLife;
      p.drag = 2.2;
      const size = szMin + Math.random() * (szMax - szMin);
      p.size = size;
      p.sprite.tint = color;
      const ps = glowScale(size);
      p.sprite.scale.set(ps, ps);
      p.sprite.position.set(x, y);
      p.sprite.alpha = 1;
      p.sprite.visible = true;
      if (++emitted >= count) break;
    }
  }

  update(dt) {
    for (const p of this.pool) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.sprite.visible = false;
        continue;
      }
      const damp = Math.max(0, 1 - p.drag * dt);
      p.vx *= damp;
      p.vy *= damp;
      p.sprite.x += p.vx * dt;
      p.sprite.y += p.vy * dt;
      const k = p.life / p.maxLife;
      p.sprite.alpha = k;
      const ps = glowScale(p.size) * (0.5 + 0.5 * k);
      p.sprite.scale.set(ps, ps);
    }
  }

  /** Wyczyszczenie wszystkich cząsteczek (np. powrót do menu). */
  clear() {
    for (const p of this.pool) {
      p.life = 0;
      p.sprite.visible = false;
    }
  }
}