import { PLAYER, ENEMY, SHEET_BASE_WIDTH } from './sprites.js';

const BGS = ['/assets/fundo-1.png', '/assets/fundo-2.png', '/assets/fundo-3.png'];
let cached = null;

const load = (src) =>
  new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error(`Não foi possível carregar ${src}`));
    img.src = src;
  });

/** Remove o fundo da prancha da fada usando as amostras de cor. */
function removeBackground(img, points, tol) {
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, c.width, c.height);
  const p = data.data;
  const s = img.width / SHEET_BASE_WIDTH;
  const keys = points.map(([x, y]) => {
    const px = Math.min(c.width - 1, Math.floor(x * s));
    const py = Math.min(c.height - 1, Math.floor(y * s));
    const i = (py * c.width + px) * 4;
    return [p[i], p[i + 1], p[i + 2]];
  });
  const soft = tol * 1.8;
  for (let i = 0; i < p.length; i += 4) {
    let d = Infinity;
    for (const k of keys) {
      const dd = Math.abs(p[i] - k[0]) + Math.abs(p[i + 1] - k[1]) + Math.abs(p[i + 2] - k[2]);
      if (dd < d) d = dd;
    }
    if (d < tol) p[i + 3] = 0;
    else if (d < soft) p[i + 3] = Math.round((p[i + 3] * (d - tol)) / (soft - tol));
  }
  g.putImageData(data, 0, 0);
  return c;
}

function scaleRects(obj, s) {
  if (Array.isArray(obj)) return obj.map((o) => scaleRects(o, s));
  if ('w' in obj) return { x: obj.x * s, y: obj.y * s, w: obj.w * s, h: obj.h * s };
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, scaleRects(v, s)]));
}

export async function loadAssets() {
  if (cached) return cached;

  const [b1, b2, b3, en, fa] = await Promise.all(
    [...BGS, '/assets/inimigos.png', '/assets/fada.png'].map(load)
  );

  cached = {
    bgs: [b1, b2, b3],
    // inimigos.png já vem com transparência processada; não aplicar chroma key novamente.
    enemies: en,
    fairy: removeBackground(fa, [[4, 4], [300, 250], [1530, 1020]], 40),
    sprites: {
      PLAYER: scaleRects(PLAYER, fa.width / SHEET_BASE_WIDTH),
      ENEMY: scaleRects(ENEMY, en.width / SHEET_BASE_WIDTH),
    },
  };

  return cached;
}