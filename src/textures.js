// Proceduralne tekstury (canvas → Texture). Jedna miękka "poświata" radialna
// używana jest przez halo piłki/palet, duchy smugi oraz cząsteczki —
// kolor nadaje tint, więc wystarczy jedna tekstura.

import { Texture } from 'pixi.js';

const GLOW_SIZE = 128;

function makeGlowCanvas() {
  const c = document.createElement('canvas');
  c.width = c.height = GLOW_SIZE;
  const ctx = c.getContext('2d');
  const half = GLOW_SIZE / 2;
  const g = ctx.createRadialGradient(half, half, 0, half, half, half);
  g.addColorStop(0.0, 'rgba(255,255,255,1)');
  g.addColorStop(0.3, 'rgba(255,255,255,0.5)');
  g.addColorStop(0.65, 'rgba(255,255,255,0.14)');
  g.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, GLOW_SIZE, GLOW_SIZE);
  return c;
}

/** Tekstura poświaty: biały środek → przezroczysta krawędź. */
export const glowTexture = Texture.from(makeGlowCanvas());

/** Skala sprite'a poświaty na zadany średnicę w px (tekstura ma GLOW_SIZE px). */
export function glowScale(diameterPx) {
  return diameterPx / GLOW_SIZE;
}