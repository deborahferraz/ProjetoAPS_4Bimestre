// Coordenadas no tamanho ORIGINAL das spritesheets (1536 px de largura).
// Regiões corrigidas para não incluir títulos e bordas dos painéis.
export const SHEET_BASE_WIDTH = 1536;

const r = (cx, cy, w, h) => ({
  x: cx - w / 2,
  y: cy - h / 2,
  w,
  h
});

const row = (xs, cy, w, h) =>
  xs.map((cx) => r(cx, cy, w, h));

const MOVE_X = [610, 672, 730, 790, 848];

export const PLAYER = {
  idle: row([45, 98, 150, 200, 248, 297, 350, 423], 128, 50, 66),
  up: row(MOVE_X, 80, 48, 54),
  down: row(MOVE_X, 135, 48, 54),
  left: row(MOVE_X, 200, 48, 54),
  right: row(MOVE_X, 262, 48, 54),
  hurtLight: row([185, 282, 380, 480], 572, 64, 72),
  hurtHeavy: row([185, 282, 380, 480], 665, 64, 72),
  death: row([662, 770, 882, 990], 605, 104, 104),
  regen: row([1130, 1235, 1340, 1460], 605, 84, 130),
  area: row([70, 172, 272, 378, 484], 408, 100, 110),
  shotNormal: r(57, 835, 22, 60),
  shotStrong: r(127, 832, 32, 72),
  shotAlt: r(214, 835, 44, 70),
  explosion: r(316, 840, 74, 74),
  wave: r(405, 840, 66, 84),
  heart: r(637, 843, 36, 34),
  fairyItem: r(692, 838, 52, 54),
};

export const ENEMY = {
  beetle: row([65, 155, 245, 340, 430, 520, 610, 700], 95, 78, 72),

  bee: row([838, 912, 985, 1060, 1130, 1200, 1270], 95, 66, 66),

  // Borboletas Guardiãs
  butterfly: row([88, 210, 338, 210], 285, 118, 100),

  dragonfly: row([845, 950, 1060, 1165, 1270, 1375, 1470], 270, 95, 80),

  nectar: row([72, 330, 435, 520, 600], 465, 80, 70),

  // Cogumelos Voadores
  mushroom: row([864, 990, 1120, 1261], 472, 122, 88),

  plant: row([75, 170, 290, 410], 650, 70, 72),

  dryad: row([860, 1000, 1140, 1280], 675, 124, 118),

  // Comandante da Floresta
  boss: row([113, 293, 480], 886, 164, 164),
};
