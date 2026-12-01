import { ENEMY_DEFS } from './enemies.js';

export const W = 920;
export const H = 720;
export const BOSS_LEVEL = 8;
const LEVEL_TIME = 25;

const DIFFS = {
  facil: { mult: 0.8, lives: 5 },
  normal: { mult: 1, lives: 3 },
  dificil: { mult: 1.25, lives: 2 },
};

const BULLET_STYLE = {
  pollen: ['#ffb330', 4],
  petal: ['#ff8fc8', 5],
  leaf: ['#8fe36a', 5],
  seed: ['#9a6b3a', 7],
  spark: ['#ffe680', 3],
};

const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hit = (a, b) =>
  (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < (a.r + b.r) ** 2;

const ANIM_FIX = {
  bee: { frames: [0, 1], flip: true, facesRight: true, blend: false },
  dryad: { frames: [0, 1] },
};

function normalizeAnim(img, list) {
  const cv = document.createElement('canvas');
  const c = cv.getContext('2d', { willReadFrequently: true });

  const info = list.map((rc) => {
    const w = Math.round(rc.w);
    const h = Math.round(rc.h);

    cv.width = w;
    cv.height = h;
    c.clearRect(0, 0, w, h);
    c.drawImage(img, rc.x, rc.y, rc.w, rc.h, 0, 0, w, h);

    const d = c.getImageData(0, 0, w, h).data;

    let minX = w, minY = h, maxX = -1, maxY = -1;
    let sx = 0, sy = 0, n = 0;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const a = d[(y * w + x) * 4 + 3];

        if (a < 40) continue;

        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;

        sx += x * a;
        sy += y * a;
        n += a;
      }
    }

    return maxX < 0
      ? null
      : { rc, cx: sx / n, cy: sy / n, minX, minY, maxX, maxY };
  }).filter(Boolean);

  if (!info.length) return list;

  const hw = Math.max(
    ...info.map((i) => Math.max(i.cx - i.minX, i.maxX - i.cx))
  ) + 2;

  const hh = Math.max(
    ...info.map((i) => Math.max(i.cy - i.minY, i.maxY - i.cy))
  ) + 2;

  return info.map((i) => ({
    x: i.rc.x + i.cx - hw,
    y: i.rc.y + i.cy - hh,
    w: hw * 2,
    h: hh * 2,
  }));
}

const BG_TILE_CACHE = new WeakMap();

function getSeamlessBackground(img) {
  if (!img || !img.width || !img.height) return img;

  const cached = BG_TILE_CACHE.get(img);
  if (cached) return cached;

  const blend = Math.min(
    Math.max(1, Math.round(img.height * 0.07)),
    Math.floor(img.height / 4)
  );

  if (blend <= 0 || img.height <= blend * 2) return img;

  const tile = document.createElement('canvas');
  tile.width = img.width;
  tile.height = img.height - blend;

  const tileCtx = tile.getContext('2d');
  if (!tileCtx) return img;

  const bodyHeight = img.height - blend * 2;

  tileCtx.drawImage(
    img,
    0, blend, img.width, bodyHeight,
    0, 0, img.width, bodyHeight
  );

  tileCtx.drawImage(
    img,
    0, img.height - blend, img.width, blend,
    0, bodyHeight, img.width, blend
  );

  const overlay = document.createElement('canvas');
  overlay.width = img.width;
  overlay.height = blend;

  const overlayCtx = overlay.getContext('2d');
  if (!overlayCtx) return img;

  overlayCtx.drawImage(
    img,
    0, 0, img.width, blend,
    0, 0, img.width, blend
  );

  const mask = overlayCtx.createLinearGradient(0, 0, 0, blend);
  mask.addColorStop(0, 'rgba(255,255,255,0)');
  mask.addColorStop(1, 'rgba(255,255,255,1)');

  overlayCtx.globalCompositeOperation = 'destination-in';
  overlayCtx.fillStyle = mask;
  overlayCtx.fillRect(0, 0, img.width, blend);
  overlayCtx.globalCompositeOperation = 'source-over';

  tileCtx.drawImage(overlay, 0, bodyHeight);

  BG_TILE_CACHE.set(img, tile);
  return tile;
}

export default class Engine {
  constructor(
    canvas,
    assets,
    {
      difficulty = 'normal',
      onHud = () => {},
      onEvent = () => {},
    } = {}
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingQuality = 'high';
    this.a = assets;

    this.anims = Object.fromEntries(
      Object.entries(assets.sprites.ENEMY).map(([k, l]) => {
        const fix = ANIM_FIX[k];
        const src = fix?.frames
          ? fix.frames.map((i) => l[i]).filter(Boolean)
          : l;

        return [
          k,
          normalizeAnim(assets.enemies, src.length ? src : l),
        ];
      })
    );

    this.cfg = DIFFS[difficulty] ?? DIFFS.normal;
    this.onHud = onHud;
    this.onEvent = onEvent;
    this.keys = new Set();
    this.pointer = null;

    this.vignette = this.ctx.createRadialGradient(
      W / 2,
      H / 2,
      H * 0.3,
      W / 2,
      H / 2,
      Math.max(W, H) * 0.75
    );

    this.vignette.addColorStop(0, 'rgba(0,0,0,0)');
    this.vignette.addColorStop(1, 'rgba(0,15,5,0.55)');

    this.loop = this.loop.bind(this);
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
    this.onBlur = this.onBlur.bind(this);
    this.onPointer = this.onPointer.bind(this);

    this.reset();
  }

  reset() {
    this.pauseLocked = false;
    this.keys.clear();
    this.pointer = null;

    Object.assign(this, {
      state: 'playing',
      time: 0,
      playTime: 0,
      score: 0,
      level: 1,
      kills: 0,
      lives: this.cfg.lives,
      energy: 0,
      power: 1,
      bullets: [],
      ebullets: [],
      enemies: [],
      items: [],
      fx: [],
      texts: [],
      spawnT: 1,
      fireT: 0,
      altT: 0,
      boss: null,
      endT: 0,
      hudT: 0,
      last: null,
    });

    this.p = {
      x: W / 2,
      y: H - 90,
      r: 12,
      speed: 260,
      dir: 'idle',
      anim: 0,
      inv: 1.5,
      hurtT: 0,
      regenT: 0,
      deathT: 0,
    };

    this.initParallax();
  }

  start() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);

    ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach((t) =>
      this.canvas.addEventListener(t, this.onPointer)
    );

    this.raf = requestAnimationFrame(this.loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);

    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);

    ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach((t) =>
      this.canvas.removeEventListener(t, this.onPointer)
    );
  }

  pause({ locked = false } = {}) {
    if (this.state !== 'playing') return;

    this.state = 'paused';
    this.pauseLocked = locked;
    this.keys.clear();
    this.pointer = null;
    this.onEvent('pause', true);
  }

  resume() {
    if (this.state !== 'paused') return;

    this.state = 'playing';
    this.pauseLocked = false;
    this.keys.clear();
    this.pointer = null;
    this.onEvent('pause', false);
  }

  togglePause() {
    if (this.state === 'playing') this.pause();
    else if (this.state === 'paused' && !this.pauseLocked) this.resume();
  }

  onKeyDown(e) {
    const k = e.key.toLowerCase();

    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      e.preventDefault();
    }

    if (k === 'p' || k === 'escape') {
      if (!e.repeat) this.togglePause();
      return;
    }

    if (this.state !== 'playing') return;
    this.keys.add(k);
  }

  onKeyUp(e) {
    this.keys.delete(e.key.toLowerCase());
  }

  onBlur() {
    this.keys.clear();
    if (this.state === 'playing') this.togglePause();
  }

  onPointer(e) {
    if (e.type === 'pointerup' || e.type === 'pointercancel') {
      this.pointer = null;
      return;
    }

    if (this.state !== 'playing') return;
    if (e.type === 'pointermove' && !this.pointer) return;

    const b = this.canvas.getBoundingClientRect();
    const offset = e.pointerType === 'touch' ? 70 : 0;

    this.pointer = {
      x: ((e.clientX - b.left) * W) / b.width,
      y: ((e.clientY - b.top) * H) / b.height - offset,
    };
  }

  loop(now) {
    const dt = Math.min(0.033, (now - (this.last ?? now)) / 1000);
    this.last = now;

    if (this.state !== 'paused') this.update(dt);

    this.draw();
    this.raf = requestAnimationFrame(this.loop);
  }
    update(dt) {
    this.time += dt;
    this.updateParallax(dt);

    if (this.state === 'ended') return;

    const playing = this.state === 'playing';

    if (playing) {
      this.playTime += dt;
      this.updatePlayer(dt);
      this.updateLevel();
      this.spawn(dt);
    } else {
      if (this.state === 'dying') this.p.deathT += dt;

      this.endT -= dt;
      if (this.endT <= 0) this.finish();
    }

    this.updateEntities(dt, playing);

    this.hudT -= dt;
    if (this.hudT <= 0) {
      this.hudT = 0.1;
      this.emitHud();
    }
  }

  emitHud() {
    this.onHud({
      score: Math.floor(this.score),
      lives: this.lives,
      level: this.level,
      energy: Math.floor(this.energy),
      power: this.power,
    });
  }

  finish() {
    const victory = this.state === 'winning';

    this.state = 'ended';
    this.emitHud();

    this.onEvent('end', {
      score: Math.floor(this.score),
      level: this.level,
      victory,
      kills: this.kills,
      time: Math.floor(this.playTime),
    });
  }

  updatePlayer(dt) {
    const p = this.p;
    const k = this.keys;

    let dx = 0;
    let dy = 0;

    if (k.has('arrowleft') || k.has('a')) dx--;
    if (k.has('arrowright') || k.has('d')) dx++;
    if (k.has('arrowup') || k.has('w')) dy--;
    if (k.has('arrowdown') || k.has('s')) dy++;

    if (this.pointer) {
      const tx = this.pointer.x - p.x;
      const ty = this.pointer.y - p.y;
      const d = Math.hypot(tx, ty);

      dx = 0;
      dy = 0;

      if (d > 4) {
        const f = Math.min(1, d / 40);
        dx = (tx / d) * f;
        dy = (ty / d) * f;
      }
    } else if (dx && dy) {
      dx *= 0.7071;
      dy *= 0.7071;
    }

    p.x = clamp(p.x + dx * p.speed * dt, 20, W - 20);
    p.y = clamp(p.y + dy * p.speed * dt, 40, H - 30);

    p.dir =
      dy < -0.3 ? 'up' :
      dy > 0.3 ? 'down' :
      dx < -0.3 ? 'left' :
      dx > 0.3 ? 'right' : 'idle';

    p.anim += dt;
    p.inv = Math.max(0, p.inv - dt);
    p.hurtT -= dt;
    p.regenT -= dt;

    this.fireT -= dt;
    this.altT -= dt;

    if ((k.has(' ') || this.pointer) && this.fireT <= 0) {
      this.fireNormal();
      this.fireT = 0.17;
    }

    if (k.has('shift')) this.fireAlt();
    if (k.has('e')) this.special();
  }

  fireNormal() {
    const p = this.p;

    const mk = (x, kind, vx = 0) =>
      this.bullets.push({
        x,
        y: p.y - 24,
        vx,
        vy: -560,
        kind,
        r: kind === 'strong' ? 8 : 5,
        dmg: kind === 'strong' ? 2 : 1,
      });

    if (this.power === 1) {
      mk(p.x, 'normal');
    } else if (this.power === 2) {
      mk(p.x - 8, 'normal');
      mk(p.x + 8, 'normal');
    } else {
      mk(p.x, 'strong');
      mk(p.x - 14, 'normal', -40);
      mk(p.x + 14, 'normal', 40);
    }
  }

  fireAlt() {
    if (this.state !== 'playing' || this.altT > 0) return;

    this.altT = 0.7;

    for (const a of [-0.35, -0.17, 0, 0.17, 0.35]) {
      this.bullets.push({
        x: this.p.x,
        y: this.p.y - 20,
        vx: Math.sin(a) * 480,
        vy: -Math.cos(a) * 480,
        kind: 'alt',
        r: 6,
        dmg: 1,
      });
    }
  }

  special() {
    if (this.state !== 'playing' || this.energy < 100) return;

    const p = this.p;
    this.energy = 0;

    this.bullets.push({
      x: p.x,
      y: p.y - 30,
      vx: 0,
      vy: -360,
      kind: 'wave',
      r: 40,
      pierce: true,
      dmg: 0,
    });

    this.fx.push({
      kind: 'area',
      x: p.x,
      y: p.y,
      t: 0,
      dur: 0.5,
    });

    for (const b of this.ebullets) {
      if ((b.x - p.x) ** 2 + (b.y - p.y) ** 2 < 160 ** 2) {
        b.dead = true;
      }
    }

    this.onEvent('message', '✨ Onda de Luz!');
  }

  damage() {
    const p = this.p;

    if (p.inv > 0 || this.state !== 'playing') return;

    this.lives--;
    p.inv = 2;
    p.hurtT = 0.5;
    p.heavy = this.lives <= 1;

    this.power = Math.max(1, this.power - 1);

    if (this.lives <= 0) {
      this.state = 'dying';
      this.endT = 1.4;
      p.deathT = 0;

      this.onEvent('message', 'Fim de jogo!');
    } else {
      this.onEvent(
        'message',
        p.heavy ? 'Cuidado! Última vida!' : 'Você foi atingida!'
      );
    }
  }

  updateLevel() {
    if (this.boss || this.level >= BOSS_LEVEL) return;

    const lvl = Math.min(
      BOSS_LEVEL,
      1 + Math.floor(this.playTime / LEVEL_TIME)
    );

    if (lvl <= this.level) return;

    this.level = lvl;

    if (lvl === BOSS_LEVEL) {
      this.boss = this.makeEnemy('boss', W / 2, -90, {
        phase: 0,
        phaseT: 3,
        ang: 0,
        spinT: 0,
      });

      this.enemies.push(this.boss);
      this.onEvent('message', '⚠ A Comandante da Floresta chegou!');
    } else {
      const novos = Object.values(ENEMY_DEFS)
        .filter((d) => d.unlock === lvl)
        .map((d) => d.name);

      this.onEvent(
        'message',
        `Nível ${lvl}!${novos.length ? ` Novo: ${novos.join(', ')}` : ''}`
      );
    }
  }

  spawn(dt) {
    if (this.boss) return;

    this.spawnT -= dt;
    if (this.spawnT > 0) return;

    this.spawnT =
      (Math.max(0.4, 1.6 - 0.15 * this.level) / this.cfg.mult) *
      rnd(0.8, 1.2);

    const pool = Object.entries(ENEMY_DEFS)
      .filter(([, d]) => d.unlock && d.unlock <= this.level);

    let pick = Math.random() * pool.reduce((s, [, d]) => s + d.weight, 0);
    let type = pool[0][0];

    for (const [t, d] of pool) {
      pick -= d.weight;
      if (pick <= 0) {
        type = t;
        break;
      }
    }

    if (type === 'butterfly') {
      const y = rnd(110, 220);
      const startX = rnd(60, W - 420);

      for (let i = 0; i < 5; i++) {
        this.enemies.push(
          this.makeEnemy('butterfly', startX + i * 90, -40 - i * 25, {
            targetY: y,
          })
        );
      }

      this.spawnT += 1.5;
    } else if (type === 'nectar') {
      const x = rnd(80, W - 80);

      [[0, 0], [-40, -40], [40, -40]].forEach(([dx, dy]) =>
        this.enemies.push(this.makeEnemy('nectar', x + dx, -40 + dy))
      );
    } else {
      this.enemies.push(
        this.makeEnemy(
          type,
          rnd(
            type === 'dryad' ? 120 : 40,
            type === 'dryad' ? W - 120 : W - 40
          ),
          -40
        )
      );
    }
  }

  makeEnemy(type, x, y, extra = {}) {
    const d = ENEMY_DEFS[type];

    const hp =
      d.hp *
      (type === 'boss'
        ? this.cfg.mult
        : 1 + (this.level - 1) * 0.08);

    return {
      type,
      x,
      y,
      baseX: x,
      t: type === 'boss' ? 0 : Math.random() * 2,
      hp,
      maxHp: hp,
      size: d.size,
      r: d.size * 0.36,
      speed: d.speed * (0.9 + this.level * 0.04) * this.cfg.mult,
      shootT: rnd(1, 2.2),
      flash: 0,
      targetY: rnd(90, 240),
      ...extra,
    };
  }

  eshot(x, y, vx, vy, kind, extra = {}) {
    this.ebullets.push({
      x,
      y,
      vx,
      vy,
      kind,
      r: BULLET_STYLE[kind][1],
      ...extra,
    });
  }

  aim(e, speed, spread = 0) {
    const a =
      Math.atan2(this.p.y - e.y, this.p.x - e.x) + spread;

    return [
      Math.cos(a) * speed,
      Math.sin(a) * speed,
    ];
  }

  updateEnemy(e, dt) {
    e.t += dt;
    e.flash = Math.max(0, e.flash - dt);
    e.shootT -= dt;

    const fire =
      e.shootT <= 0 &&
      e.y > 0 &&
      e.y < H * 0.75 &&
      this.state === 'playing';

    switch (e.type) {
      case 'beetle':
        e.y += e.speed * dt;
        e.x = e.baseX + Math.sin(e.t * 2) * 22;
        break;

      case 'bee':
        e.y += e.speed * dt;
        e.x = e.baseX + Math.sin(e.t * 5) * 70;

        if (fire) {
          e.shootT = rnd(1.6, 2.4);
          const [vx, vy] = this.aim(e, 190);
          this.eshot(e.x, e.y + 10, vx, vy, 'pollen');
        }
        break;

      case 'butterfly':
        if (e.t < 9) {
          e.y +=
            (e.targetY - e.y) * Math.min(1, dt * 1.5);

          e.x = e.baseX + Math.sin(e.t * 1.2) * 40;
        } else {
          e.y += e.speed * 1.4 * dt;
        }

        if (fire) {
          e.shootT = rnd(2, 3.2);
          this.eshot(e.x, e.y + 14, 0, 170, 'petal');
        }
        break;

      case 'dragonfly':
        e.moveT = (e.moveT ?? 0) - dt;

        if (e.moveT <= 0) {
          e.moveT = rnd(0.4, 0.9);
          e.vx = rnd(-1, 1) * e.speed;
          e.vy = rnd(0.2, 1) * e.speed;
        }

        e.x += e.vx * dt;
        e.y += e.vy * dt;

        if (e.x < 30 || e.x > W - 30) {
          e.vx *= -1;
          e.x = clamp(e.x, 30, W - 30);
        }

        if (fire) {
          e.shootT = rnd(1.3, 2);
          this.eshot(e.x - 10, e.y, -120, 150, 'leaf');
          this.eshot(e.x + 10, e.y, 120, 150, 'leaf');
        }
        break;

      case 'nectar':
        e.y += e.speed * dt;

        if (e.vx) {
          e.x = clamp(e.x + e.vx * dt, 20, W - 20);
          e.vx *= 0.98;
        } else {
          e.x = e.baseX + Math.sin(e.t * 1.5) * 15;
        }
        break;

      case 'plant':
        if (e.t < 8) {
          e.y +=
            (e.targetY - e.y) * Math.min(1, dt * 1.2);
        } else {
          e.y += e.speed * dt;
        }

        if (fire) {
          e.shootT = rnd(2, 3);
          this.eshot(
            e.x,
            e.y + 16,
            0,
            40,
            'seed',
            { grav: 260 }
          );
        }
        break;

      case 'mushroom':
        e.y += e.speed * dt;

        if (fire) {
          e.shootT = rnd(1.8, 2.6);
          const [vx, vy] = this.aim(e, 200);

          for (let i = 0; i < 3; i++) {
            this.eshot(
              e.x - vx * 0.06 * i,
              e.y + 20 - vy * 0.06 * i,
              vx,
              vy,
              'leaf'
            );
          }
        }
        break;

      case 'dryad':
        e.cy = (e.cy ?? e.y) + e.speed * dt;
        e.rad = Math.min(110, (e.rad ?? 10) + 20 * dt);

        e.x = clamp(
          e.baseX + Math.cos(e.t * 2) * e.rad,
          30,
          W - 30
        );

        e.y = e.cy + Math.sin(e.t * 2) * e.rad * 0.4;

        if (fire) {
          e.shootT = rnd(1.6, 2.2);

          for (let i = -2; i <= 2; i++) {
            const [vx, vy] = this.aim(e, 180, i * 0.18);
            this.eshot(e.x, e.y, vx, vy, 'leaf');
          }
        }
        break;

      case 'boss':
        this.updateBoss(e, dt);
        break;
    }

    if (e.type !== 'boss' && e.y > H + 80) {
      e.gone = true;
    }
  }

  updateBoss(e, dt) {
    const rage = e.hp < e.maxHp / 2;

    if (e.y < 150) {
      e.y += 95 * dt;
      return;
    }

    // Movimento lateral mais ágil e suave.
    e.x = W / 2 + Math.sin(e.t * 0.75) * 150;

    if (this.state !== 'playing') return;

    e.phaseT -= dt;

    if (e.phaseT <= 0) {
      e.phase = (e.phase + 1) % 3;
      e.phaseT = rage ? 2.4 : 3.2;

      if (e.phase === 0) {
        const n = rage ? 24 : 16;

        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + e.t;

          this.eshot(
            e.x,
            e.y,
            Math.cos(a) * 150,
            Math.sin(a) * 150,
            'petal'
          );
        }
      }

      if (e.phase === 2) {
        this.enemies.push(
          this.makeEnemy('beetle', e.x - 80, e.y),
          this.makeEnemy('beetle', e.x + 80, e.y),
          this.makeEnemy('butterfly', e.x - 40, e.y + 20, {
            targetY: 260,
          }),
          this.makeEnemy('butterfly', e.x + 40, e.y + 20, {
            targetY: 260,
          })
        );

        this.onEvent('message', 'A Comandante invocou lacaios!');
      }
    }

    if (e.phase === 1) {
      e.spinT -= dt;

      if (e.spinT <= 0) {
        e.spinT = rage ? 0.05 : 0.08;
        e.ang += 0.4;

        for (const off of [0, Math.PI]) {
          this.eshot(
            e.x,
            e.y,
            Math.cos(e.ang + off) * 160,
            Math.sin(e.ang + off) * 160,
            'leaf'
          );
        }
      }
    }
  }

  seedBurst(b) {
    this.fx.push({
      kind: 'boom',
      x: b.x,
      y: b.y,
      t: 0,
      dur: 0.3,
      size: 40,
    });

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;

      this.eshot(
        b.x,
        b.y,
        Math.cos(a) * 140,
        Math.sin(a) * 140,
        'spark'
      );
    }
  }

  updateEntities(dt, playing) {
    for (const b of this.bullets) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (
        b.y < -60 ||
        b.x < -40 ||
        b.x > W + 40
      ) {
        b.dead = true;
      }
    }

    for (const e of this.enemies) {
      this.updateEnemy(e, dt);
    }

    for (const b of this.ebullets) {
      if (b.grav) b.vy += b.grav * dt;

      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (b.kind === 'seed' && b.y > H - 30 && !b.dead) {
        b.dead = true;
        this.seedBurst(b);
      }

      if (
        b.y > H + 20 ||
        b.y < -40 ||
        b.x < -40 ||
        b.x > W + 40
      ) {
        b.dead = true;
      }
    }

    for (const it of this.items) {
      it.y += 80 * dt;
      it.t += dt;

      if (it.y > H + 30) it.dead = true;
    }

    for (const f of this.fx) f.t += dt;

    for (const t of this.texts) {
      t.t += dt;
      t.y -= 30 * dt;
    }

    if (playing) this.collide(dt);

    this.bullets = this.bullets.filter((b) => !b.dead);
    this.ebullets = this.ebullets.filter((b) => !b.dead);
    this.enemies = this.enemies.filter((e) => !e.dead && !e.gone);
    this.items = this.items.filter((i) => !i.dead);
    this.fx = this.fx.filter((f) => f.t < f.dur);
    this.texts = this.texts.filter((t) => t.t < 1);
  }

  collide(dt) {
    const p = this.p;

    for (const b of this.bullets) {
      if (b.dead) continue;

      if (b.pierce) {
        for (const eb of this.ebullets) {
          if (hit(b, eb)) eb.dead = true;
        }
      }

      for (const e of this.enemies) {
        if (e.dead || e.y < -20 || !hit(b, e)) continue;

        if (b.pierce) {
          e.hp -= 14 * dt;
          e.flash = e.type === 'boss' ? 0.16 : 0.05;
        } else {
          e.hp -= b.dmg;
          e.flash = e.type === 'boss' ? 0.16 : 0.08;
          b.dead = true;
        }

        if (e.hp <= 0) this.kill(e);
        if (b.dead) break;
      }
    }

    for (const b of this.ebullets) {
      if (p.inv > 0) break;

      if (!b.dead && hit(b, p)) {
        b.dead = true;

        if (b.kind === 'seed') this.seedBurst(b);

        this.damage();
      }
    }

    for (const e of this.enemies) {
      if (p.inv > 0) break;

      if (!e.dead && hit(e, p)) {
        if (e.type !== 'boss') {
          e.hp -= 3;
          if (e.hp <= 0) this.kill(e);
        }

        this.damage();
      }
    }

    const reach = { x: p.x, y: p.y, r: 22 };

    for (const it of this.items) {
      if (!it.dead && hit(it, reach)) {
        it.dead = true;
        this.collect(it);
      }
    }
  }
    kill(e) {
    if (e.dead) return;

    e.dead = true;
    this.kills++;

    const d = ENEMY_DEFS[e.type];

    const pts = Math.round(
      d.score *
      (e.small ? 0.5 : 1) *
      (1 + (this.level - 1) * 0.1) *
      this.cfg.mult
    );

    this.score += pts;

    this.texts.push({
      x: e.x,
      y: e.y,
      txt: `+${pts}`,
      t: 0,
    });

    this.fx.push({
      kind: 'boom',
      x: e.x,
      y: e.y,
      t: 0,
      dur: 0.4,
      size: e.size * 1.2,
    });

    if (e.type === 'boss') {
      this.state = 'winning';
      this.endT = 2;
      this.ebullets = [];

      for (const o of this.enemies) o.dead = true;

      for (let i = 0; i < 8; i++) {
        this.fx.push({
          kind: 'boom',
          x: e.x + rnd(-70, 70),
          y: e.y + rnd(-70, 70),
          t: -i * 0.15,
          dur: 0.6,
          size: 120,
        });
      }

      this.onEvent('message', '🌸 Vitória! A floresta está salva!');
      return;
    }

    this.energy = Math.min(100, this.energy + 4);

    if (e.type === 'nectar' && !e.small) {
      for (const s of [-1, 1]) {
        this.enemies.push(
          this.makeEnemy('nectar', e.x + s * 12, e.y, {
            small: true,
            vx: s * 90,
            size: e.size * 0.7,
            r: e.size * 0.25,
            hp: 1,
            maxHp: 1,
          })
        );
      }
    }

    const roll = Math.random();

    if (roll < 0.05 && this.lives < 5) {
      this.items.push({
        kind: 'heart',
        x: e.x,
        y: e.y,
        r: 12,
        t: 0,
      });
    } else if (roll < 0.1 && this.power < 3) {
      this.items.push({
        kind: 'fairy',
        x: e.x,
        y: e.y,
        r: 14,
        t: 0,
      });
    }
  }

  collect(it) {
    this.score += 50;

    if (it.kind === 'heart') {
      this.lives++;
      this.p.regenT = 0.8;
      this.onEvent('message', '💚 Cura! +1 vida');
    } else {
      this.power = Math.min(3, this.power + 1);
      this.onEvent('message', '🧚 Poder da fada! Tiro mais forte');
    }
  }

  initParallax() {
    this.bgY = 0;
    this.bgIndex = 0;
    this.bgPrev = null;
    this.bgFade = 1;

    this.mist = Array.from({ length: 10 }, () => ({
      x: rnd(0, W),
      y: rnd(0, H),
      r: rnd(60, 140),
      a: rnd(0.04, 0.1),
    }));

    this.leaves = Array.from(
      { length: 32 },
      () => this.newLeaf(true)
    );

    this.fronds = Array.from({ length: 5 }, (_, i) => ({
      x: i % 2
        ? rnd(W - 40, W + 30)
        : rnd(-30, 40),
      y: rnd(-H, H),
      s: rnd(70, 130),
    }));
  }

  newLeaf(anyY) {
    const cols = [
      '#4f8f2f',
      '#78b83c',
      '#a3d65c',
      '#2f6b2a',
    ];

    return {
      x: rnd(0, W),
      y: anyY ? rnd(0, H) : -20,
      s: rnd(4, 9),
      v: rnd(110, 200),
      rot: rnd(0, 6),
      vr: rnd(-2, 2),
      sw: rnd(0, 6),
      col: cols[Math.floor(Math.random() * 4)],
    };
  }

  updateParallax(dt) {
    const sp = 1 + (this.level - 1) * 0.06;

    this.bgY += 22 * sp * dt;

    const target =
      this.level >= 6 ? 2 :
      this.level >= 3 ? 1 : 0;

    if (target !== this.bgIndex) {
      this.bgPrev = this.bgIndex;
      this.bgIndex = target;
      this.bgFade = 0;
    }

    this.bgFade = Math.min(1, this.bgFade + dt / 1.5);

    for (const m of this.mist) {
      m.y += 55 * sp * dt;

      if (m.y - m.r > H) {
        m.y = -m.r;
        m.x = rnd(0, W);
      }
    }

    for (const l of this.leaves) {
      l.y += l.v * sp * dt;
      l.sw += dt * 2;
      l.x += Math.sin(l.sw) * 20 * dt;
      l.rot += l.vr * dt;

      if (l.y > H + 20) {
        Object.assign(l, this.newLeaf(false));
      }
    }

    for (const f of this.fronds) {
      f.y += 330 * sp * dt;

      if (f.y - f.s > H) {
        f.y = -f.s - rnd(0, H);

        f.x = Math.random() < 0.5
          ? rnd(-30, 40)
          : rnd(W - 40, W + 30);

        f.s = rnd(70, 130);
      }
    }
  }

  drawBg(c, img, alpha = 1, ox = 0) {
    if (!img || !img.width || !img.height) return;

    const tile = getSeamlessBackground(img);
    const drawWidth = W + 40;
    const drawHeight = tile.height * (drawWidth / tile.width);
    const period = drawHeight;

    let y = (this.bgY % period) - period;

    c.save();
    c.globalAlpha = alpha;

    while (y < H) {
      c.drawImage(tile, -20 - ox, y, drawWidth, drawHeight);
      y += period;
    }

    c.restore();
  }

  sprite(c, img, rect, x, y, h, rot = 0, flip = false) {
    const w = (h * rect.w) / rect.h;

    if (rot || flip) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);

      if (flip) c.scale(-1, 1);

      c.drawImage(
        img,
        rect.x,
        rect.y,
        rect.w,
        rect.h,
        -w / 2,
        -h / 2,
        w,
        h
      );

      c.restore();
    } else {
      c.drawImage(
        img,
        rect.x,
        rect.y,
        rect.w,
        rect.h,
        x - w / 2,
        y - h / 2,
        w,
        h
      );
    }
  }

  frame(list, t, fps) {
    return list[Math.floor(t * fps) % list.length];
  }

  draw() {
    const c = this.ctx;
    const ox = (this.p.x - W / 2) / (W / 2);

    c.clearRect(0, 0, W, H);

    if (this.bgFade < 1 && this.bgPrev != null) {
      this.drawBg(c, this.a.bgs[this.bgPrev], 1, ox * 8);
    }

    this.drawBg(c, this.a.bgs[this.bgIndex], this.bgFade, ox * 8);

    c.fillStyle = 'rgba(0,20,8,0.22)';
    c.fillRect(0, 0, W, H);

    for (const m of this.mist) {
      const x = m.x - ox * 16;

      const g = c.createRadialGradient(
        x, m.y, 0,
        x, m.y, m.r
      );

      g.addColorStop(0, `rgba(220,255,180,${m.a})`);
      g.addColorStop(1, 'rgba(220,255,180,0)');

      c.fillStyle = g;
      c.fillRect(
        x - m.r,
        m.y - m.r,
        m.r * 2,
        m.r * 2
      );
    }

    const S = this.a.sprites.PLAYER;

    for (const it of this.items) {
      this.sprite(
        c,
        this.a.fairy,
        it.kind === 'heart' ? S.heart : S.fairyItem,
        it.x,
        it.y + Math.sin(it.t * 4) * 3,
        it.kind === 'heart' ? 26 : 36
      );
    }

    for (const e of this.enemies) {
      this.drawEnemy(c, e);
    }

    c.globalCompositeOperation = 'lighter';

    for (const b of this.bullets) {
      this.drawBullet(c, b);
    }

    c.globalCompositeOperation = 'source-over';

    for (const b of this.ebullets) {
      this.drawEnemyBullet(c, b);
    }

    this.drawPlayer(c);

    c.globalCompositeOperation = 'lighter';

    for (const f of this.fx) {
      this.drawFx(c, f);
    }

    c.globalCompositeOperation = 'source-over';

    for (const l of this.leaves) {
      c.save();
      c.translate(l.x - ox * 28, l.y);
      c.rotate(l.rot);
      c.fillStyle = l.col;

      c.beginPath();
      c.ellipse(0, 0, l.s, l.s * 0.45, 0, 0, Math.PI * 2);
      c.fill();

      c.restore();
    }

    c.save();
    c.filter = 'blur(4px)';
    c.fillStyle = 'rgba(5,25,10,0.55)';

    for (const f of this.fronds) {
      const x = f.x - ox * 45;

      for (let i = 0; i < 5; i++) {
        c.beginPath();

        c.arc(
          x + Math.cos(i * 1.3) * f.s * 0.4,
          f.y + Math.sin(i * 1.3) * f.s * 0.4,
          f.s * 0.45,
          0,
          Math.PI * 2
        );

        c.fill();
      }
    }

    c.restore();

    c.font = 'bold 16px system-ui, sans-serif';
    c.textAlign = 'center';

    for (const t of this.texts) {
      c.globalAlpha = 1 - t.t;
      c.fillStyle = '#ffe680';
      c.fillText(t.txt, t.x, t.y);
    }

    c.globalAlpha = 1;

    if (this.boss && !this.boss.dead && this.boss.y > 0) {
      c.fillStyle = 'rgba(0,0,0,.5)';
      c.fillRect(40, 14, W - 80, 12);

      c.fillStyle = '#ff7fbf';
      c.fillRect(
        40,
        14,
        (W - 80) * Math.max(0, this.boss.hp / this.boss.maxHp),
        12
      );

      c.fillStyle = '#fff';
      c.font = 'bold 12px system-ui, sans-serif';
      c.fillText(ENEMY_DEFS.boss.name, W / 2, 42);
    }

    c.fillStyle = this.vignette;
    c.fillRect(0, 0, W, H);
  }

  drawEnemy(c, e) {
    const list = this.anims[e.type];

    if (!list || !list.length) return;

    const isBoss = e.type === 'boss';

    // Animação mais rápida e contínua da Comandante.
    if (isBoss) {
      const fps = 7.5;
      const framePosition = e.t * fps;
      const frameIndex = Math.floor(framePosition) % list.length;
      const nextIndex = (frameIndex + 1) % list.length;
      const blend = framePosition - Math.floor(framePosition);
      const y = e.y + Math.sin(e.t * 2.3) * 3;

      // Mistura suave entre os quadros para evitar trocas bruscas.
      c.save();
      c.globalAlpha = 1 - blend;
      this.sprite(c, this.a.enemies, list[frameIndex], e.x, y, e.size, 0);
      c.globalAlpha = blend;
      this.sprite(c, this.a.enemies, list[nextIndex], e.x, y, e.size, 0);
      c.restore();

      // Brilho breve sempre que a chefona recebe dano.
      if (e.flash > 0) {
        c.save();
        c.globalAlpha = Math.min(1, e.flash / 0.16) * 0.9;
        c.globalCompositeOperation = 'screen';
        c.filter = 'brightness(2.4) saturate(0.35)';
        c.shadowColor = '#fff4c2';
        c.shadowBlur = 22;
        this.sprite(c, this.a.enemies, list[frameIndex], e.x, y, e.size, 0);
        c.restore();
      }

      return;
    }

    const f = e.t * ENEMY_DEFS[e.type].fps;
    const i = Math.floor(f) % list.length;
    const j = (i + 1) % list.length;
    const k = f - Math.floor(f);

    const vx = e.x - (e.px ?? e.x);

    e.px = e.x;

    e.tilt =
      (e.tilt ?? 0) +
      (clamp(vx * 0.08, -0.35, 0.35) - (e.tilt ?? 0)) * 0.15;

    const y = e.y + Math.sin(e.t * 6 + e.baseX) * 2.5;

    c.save();

    if (e.flash > 0) {
      c.filter = 'brightness(1.35)';
    }

    this.sprite(
      c,
      this.a.enemies,
      list[i],
      e.x,
      y,
      e.size,
      e.tilt
    );

    c.globalAlpha = k;

    this.sprite(
      c,
      this.a.enemies,
      list[j],
      e.x,
      y,
      e.size,
      e.tilt
    );

    c.restore();

    if (e.maxHp > 3 && e.hp < e.maxHp) {
      c.fillStyle = 'rgba(0,0,0,.5)';
      c.fillRect(e.x - 18, e.y - e.size / 2 - 8, 36, 4);

      c.fillStyle = '#9dff6a';
      c.fillRect(
        e.x - 18,
        e.y - e.size / 2 - 8,
        36 * (e.hp / e.maxHp),
        4
      );
    }
  }

  drawBullet(c, b) {
    const S = this.a.sprites.PLAYER;
    const A = this.a.fairy;

    if (b.kind === 'wave') {
      this.sprite(c, A, S.wave, b.x, b.y, 96, -Math.PI / 2);
      return;
    }

    const rect =
      b.kind === 'strong' ? S.shotStrong :
      b.kind === 'alt' ? S.shotAlt :
      S.shotNormal;

    const h =
      b.kind === 'strong' ? 34 :
      b.kind === 'alt' ? 30 : 24;

    this.sprite(
      c,
      A,
      rect,
      b.x,
      b.y,
      h,
      Math.atan2(b.vx, -b.vy)
    );
  }

  drawEnemyBullet(c, b) {
    const [col, r] = BULLET_STYLE[b.kind];

    c.save();
    c.translate(b.x, b.y);

    if (b.kind === 'leaf' || b.kind === 'petal') {
      c.rotate(Math.atan2(b.vy, b.vx));
      c.fillStyle = col;

      c.beginPath();
      c.ellipse(0, 0, r * 1.8, r, 0, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = 'rgba(255,255,255,.6)';

      c.beginPath();
      c.ellipse(0, 0, r * 0.9, r * 0.35, 0, 0, Math.PI * 2);
      c.fill();
    } else {
      for (const [rad, fill] of [
        [r * 1.8, `${col}55`],
        [r, col],
        [r * 0.4, '#fff'],
      ]) {
        c.fillStyle = fill;

        c.beginPath();
        c.arc(0, 0, rad, 0, Math.PI * 2);
        c.fill();
      }
    }

    c.restore();
  }

  drawPlayer(c) {
    const p = this.p;
    const S = this.a.sprites.PLAYER;
    const A = this.a.fairy;

    if (this.state === 'ended' && this.lives <= 0) return;

    if (this.state === 'dying') {
      const i = Math.min(
        S.death.length - 1,
        Math.floor(p.deathT / 0.3)
      );

      this.sprite(c, A, S.death[i], p.x, p.y, 100);
      return;
    }

    let list = S[p.dir];
    let h = 54;

    if (p.hurtT > 0) {
      list = p.heavy ? S.hurtHeavy : S.hurtLight;
      h = 64;
    } else if (p.regenT > 0) {
      list = S.regen;
      h = 110;
    }

    if (
      p.inv > 0 &&
      p.hurtT <= 0 &&
      Math.floor(p.inv * 12) % 2 === 0
    ) {
      c.globalAlpha = 0.45;
    }

    this.sprite(
      c,
      A,
      this.frame(list, p.anim, 10),
      p.x,
      p.y,
      h
    );

    c.globalAlpha = 1;
  }

  drawFx(c, f) {
    if (f.t < 0) return;

    const k = f.t / f.dur;
    const S = this.a.sprites.PLAYER;

    c.globalAlpha = Math.max(0, 1 - k);

    if (f.kind === 'boom') {
      this.sprite(
        c,
        this.a.fairy,
        S.explosion,
        f.x,
        f.y,
        f.size * (0.6 + k * 0.6)
      );
    } else {
      this.sprite(
        c,
        this.a.fairy,
        S.area[
          Math.min(
            S.area.length - 1,
            Math.floor(k * S.area.length)
          )
        ],
        this.p.x,
        this.p.y,
        140
      );
    }

    c.globalAlpha = 1;
  }
}