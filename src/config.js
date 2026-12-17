// Centralne ustawienia gry — strojenie w jednym miejscu.
// Rozdzielczość logiczna 1280×720; canvas skaluje się przez CSS z zachowaniem proporcji.

export const VIEW = { width: 1280, height: 720 };

export const COLORS = {
  bg: 0x04060f,          // tło sceny (głęboki granat)
  grid: 0x123a5c,        // neonowa siatka w tle
  centerLine: 0x1b5d80,  // przerywana linia środkowa
  leftPaddle: 0x00eaff,  // cyan — lewa paletka / gracz 1
  rightPaddle: 0xff3d9a, // magenta — prawa paletka / gracz 2 (lub AI)
  ballHalo: 0xbfe9ff,    // chłodna poświata piłki
  trail: 0x8fd4ff,       // duchy smugi piłki
  text: 0xeaf6ff,        // biel UI / wyników
};

export const PADDLE = {
  width: 16,
  height: 120,
  marginX: 48,           // odległość krawędzi boiska od zewnętrznej strony paletki
  speed: 560,            // px/s — paletki gracza
};

export const BALL = {
  radius: 9,
  startSpeed: 430,       // px/s przy serwisie
  maxSpeed: 980,         // limit prędkości
  speedUp: 1.045,        // mnożnik po odbiciu od paletki
  maxBounceAngle: (60 * Math.PI) / 180, // maks. kąt odbicia (od osi X)
};

export const AI = {
  maxSpeed: 400,         // px/s — limit prędkości AI
  errorRange: 46,        // losowy błąd predykcji ±px
  deadZone: 14,          // martwa strefa wokół celu
};

export const SERVE = {
  minDelay: 0.95,        // s — czas serwisu
  maxDelay: 1.1,
  angleRange: (25 * Math.PI) / 180, // losowy kąt startu ±25°
};

export const WIN_SCORE = 7;

// Wstrząs ekranu i pełnoekranowy błysk.
export const SHAKE = { goal: 7, gameover: 10 };
export const FLASH = { goal: 0.32, gameover: 0.5, decay: 1.6 };

// Bloom na kontenerze świata (UI bez filtra).
export const BLOOM = { strength: 1.4, quality: 4, kernelSize: 7 };