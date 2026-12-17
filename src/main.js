// Punkt wejścia: init PixiJS, CSS fit canvasa, ticker z clampem dt.

import { Application } from 'pixi.js';
import { VIEW } from './config.js';
import { GameScene } from './GameScene.js';

async function loadFont() {
  try {
    await Promise.race([
      document.fonts.load('900 120px Orbitron'),
      new Promise((res) => setTimeout(res, 2500)), // timeout — nie blokujemy gry na fonti
    ]);
  } catch { /* font niedostępny → fallback systemowy */ }
}

async function boot() {
  const app = new Application();
  await app.init({
    width: VIEW.width,
    height: VIEW.height,
    background: '#04060f',
    antialias: true,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    preference: 'webgl',
  });

  document.getElementById('app').appendChild(app.canvas);
  fitCanvas(app.canvas);
  window.addEventListener('resize', () => fitCanvas(app.canvas));

  await loadFont();

  const scene = new GameScene(app);
  window.__pong = { app, scene }; // handle do debugowania w konsoli

  app.ticker.add((ticker) => {
    // Clamp dt ~50 ms — po powrocie z tła / alty-tabu nie teleportujemy piłki.
    const dt = Math.min(ticker.deltaMS / 1000, 0.05);
    scene.update(dt);
  });
}

/** Skalowanie canvasa przez CSS z zachowaniem proporcji 16:9. */
function fitCanvas(canvas) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const scale = Math.min(vw / VIEW.width, vh / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

boot();