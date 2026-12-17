# 🏓 Pong — Neonowa Arena

Klasyczny Pong w przeglądarce z neonowym stylingiem: bloom, poświaty, smuga piłki, cząsteczki i screen shake. Rozgrywka **1 gracz vs AI** lub **2 graczy lokalnie**, do 7 punktów.

## Stack

- **[PixiJS v8](https://pixijs.com/)** — renderer 2D (WebGL)
- **[pixi-filters](https://github.com/pixijs/pixi-filters)** — bloom na kontenerze świata
- **[Vite](https://vitejs.dev/)** — dev server i build produkcyjny

## Uruchomienie

```powershell
npm install       # jednorazowo
npm run dev       # → http://localhost:5173
```

Build produkcyjny (wynik w `dist/`):

```powershell
npx vite build
```

Wymagania: Node.js ≥ 20. Rozdzielczość logiczna 1280×720, skalowana CSS-em z zachowaniem proporcji; render w `devicePixelRatio` (max 2).

## Sterowanie

| Klawisz | Akcja |
|---|---|
| **W / S** | lewa paletka (góra/dół) |
| **↑ / ↓** | prawa paletka — w trybie 1P obie pary sterują lewą |
| **P / Esc** | pauza / wznowienie (+ auto-pauza przy zmianie okna) |
| **Spacja / R** | rewanż z ekranu końcowego |
| **Enter** | powrót do menu |

W menu: **↑/↓ (lub W/S)** wybór trybu, **Enter/Spacja** start.

## Zasady gry

- Mecz do **7 punktów**; serwis w stronę gracza, który stracił punkt (losowy kąt ±25°).
- Piłka przyspiesza **×1,045** przy każdym odbiciu od paletki (start ~430 px/s, max ~980 px/s).
- Kąt odbicia zależy od trafienia w paletkę (max 60°) — swept collision check bez „przelatania" przy dużych prędkościach.
- **AI** predykcyjnie podąża za piłką (triangle-wave fold + losowy błąd celowo, żeby dało się wygrać).

## Struktura projektu

```
src/
├── config.js       # wszystkie stałe strojenia (prędkości, kolory, bloom…)
├── main.js         # entry point: init Pixi, font Orbitron, resize, debug handle
├── GameScene.js    # maszyna stanów (menu/serve/play/point/gameover), input, kolizje, AI, FX
├── Ball.js         # ruch piłki, odbicia, trail, pulsujący glow przy serwisie
├── Paddle.js       # paletka: ciało roundRect + additive halo
├── Particles.js    # cząsteczki przy odbiciach i golach
├── Scoreboard.js   # wynik 0:0 u góry
├── Background.js   # neonowa siatka + linia środkowa
├── textures.js     # proceduralne tekstury (glow, halo)
└── ui/
    ├── Menu.js     # ekran startowy z wyborem trybu
    └── GameOver.js # ekran końcowy („TY WYGRYWASZ!" / „AI WYGRYWA!" itd.)
```

## Strojenie

Wszystko w jednym miejscu — [`src/config.js`](src/config.js): prędkości paletki i piłki, wymiary, kolory (cyan `#00eaff` vs magenta `#ff3d9a`), parametry bloomu (`strength 1.4`, `kernelSize 7`), `WIN_SCORE = 7`, decay flasha ekranu.

## Debug

W devtools dostępny handle:

```js
window.__pong.scene   // instancja GameScene (stan, paused, paddleL/R, ball…)
window.__pong.app     // Application PixiJS
```