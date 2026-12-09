// =====================================================
//  SPACE SLICER — Космический Срез   (c) 2026
//  Xonix-like area-cutting game in pure JS + Canvas
// =====================================================
"use strict";

// ─── Config ──────────────────────────────────────────
let COLS = 40;
let ROWS = 28;
const EMPTY = 0;
const SAFE  = 1;
const TRAIL = 2;
const BLOCK = 3;
const MAX_LIVES   = 3;
const BASE_BALLS  = 2;
const BALL_SPEED  = 52;
const BALL_RADIUS = 5;

// Тяжёлый шар-разрушитель (с 10-го уровня)
const DESTROYER_LEVEL      = 10;   // с какого уровня начинает появляться
const DESTROYER_COUNT_LVL2 = 20;   // с этого уровня — 2 Destroyer-а одновременно
const DESTROYER_RADIUS_MULT = 1.4; // радиус в 1.4 раза больше обычного красного шара
const DESTROYER_SPEED_MULT  = 0.85; // на 15% медленнее обычных шаров
const DESTROYER_COOLDOWN    = 0.8;  // сек перезарядки между "укусами" клеток
const FREEZE_DURATION = 4.0; // сек заморозки шаров при бонусе freeze

// ─── Искра по периметру (начиная с 15-го уровня) ────────────────────────
const PERIMETER_SPARK_LEVEL  = 15;   // уровень первого появления искры
const PERIMETER_SPARK_LEVEL2 = 25;   // с этого уровня — 2 искры в разные стороны
const PERIMETER_SPARK_SPEED  = 1.5;  // скорость движения, клеток в секунду

// Прогрессия сложности
const BALL_COUNT_MAX      = 8;    // жёсткий максимум шаров
const BALL_SPEED_BASE_MULT = 0.85; // базовая скорость на старте (−15%)
const BALL_SPEED_GROWTH    = 1.03; // +3% за уровень
const BALL_SPEED_MAX_MULT  = 1.8;  // максимум 1.8x от базовой
const SILHOUETTE_SCALE_MIN = 0.75; // масштаб силуэта на 1-м уровне
const SILHOUETTE_SCALE_MAX = 1.35; // потолок масштаба силуэта
const SILHOUETTE_REST_BONUS = 1.08; // доп. увеличение на уровнях-передышках

// ─── State ───────────────────────────────────────────
let grid   = [];
let px, py;
let trail  = [];
let drawing= false;
let lives  = MAX_LIVES;
let score  = 0;
let level  = 1;
let maxUnlockedLevel = 1; // самый высокий открытый уровень
let currentLevel   = 1;   // уровень, на котором сейчас находится игрок
let balls  = [];
let soundOn= true;
let state  = 'start';

let cs = 24;
let ox = 0, oy = 0;
let playerAngle = 0;
let cvs, ctx;
let ac = null;
let stars = [];
let animT  = 0;
let lastT  = 0;
let levelTime = 0; // секунды прохождения текущего уровня
let levelStars = {}; // лучшие звёзды по уровням: { [level]: stars }

// ─── Силуэт уровня ─────────────────────────────────────────
let shadowCanvas, shadowCtx;        // скрытый холст для растеризации фигуры
let silhouetteMask = [];            // boolean [ROWS][COLS]
let totalSilhouetteCells = 0;       // total cells in silhouette
let prevSilhouetteCells = 0;        // площадь силуэта на прошлом уровне (сброс = 0 только при новой игре)
let openedSilhouetteCells = 0;      // opened silhouette cells
let currentShape = null;            // { name, draw } из shapes.js
let levelFlash = 0;                 // таймер вспышки неоном (секунды)
const FLASH_DURATION = 1.2;         // длительность вспышки

// ─── Bonus crystal & floating texts ──────────────
let bonusCrystal    = null;      // { x, y, spawnTime, type } or null
let freezeTimer     = 0;         // сек до разморозки шаров (бонус freeze)
let destroyerSparks = [];        // частицы оранжевых искр от Destroyer-а
let perimeterSparks = [];        // искры по внешней рамке поля (с 15-го уровня)
let perimeterPath = [];          // упорядоченный список клеток периметра
let perimeterFarIdx = 0;         // индекс дальнего угла (COLS-1, ROWS-1) в пути
let crystalTimer    = 0;         // accumulated seconds since last spawn
const CRYSTAL_INTERVAL = 12;     // seconds between spawns
const CRYSTAL_LIFETIME  = 10;    // seconds before crystal despawns
let floatingTexts   = [];        // { text, x, y, startTime, duration, color, size, centered }
let newRecordShown  = false;     // one notification per run
const FLOAT_TEXT_STACK = 38;     // вертикальный сдвиг (px) между активными уведомлениями
let levelCompleteBanner = null;  // { name, startTime, duration } — отдельная баннер-зона при прохождении уровня
// ─── Coord helpers ─────────────────────────────────
function gx(x) { return ox + x * cs; }
function gy(y) { return oy + y * cs; }
function pxi(v) { return Math.floor((v - ox) / cs); }
function pyi(v) { return Math.floor((v - oy) / cs); }

// ─── Trail helpers ──────────────────────────────
function isShipTrail(x, y) {
  for (let t of trail) if (t.x === x && t.y === y) return true;
  return false;
}

// ─── VK Bridge & Best Score ─────────────────────────
let bestScore = 0;
let vkBridgeAvailable = false;
let adRewardUsed = false;     // 1 раз за игру
let lastAdTime = -Infinity;   // для кулдауна interstitial
let isPaused = false;         // пауза при сворачивании / рекламе
let x2AdUsed = false;         // x2 реклама — 1 раз за забег

// ─── Layout ─────────────────────────────────────────
function calcLayout() {
  // Адаптация под вертикальный экран смартфона
  if (window.innerWidth >= window.innerHeight) {
    COLS = 40; ROWS = 28;
  } else {
    COLS = 22; ROWS = 38;
  }
  const w = cvs.width, h = cvs.height;
  // Определяем реальную высоту верхней шапки, чтобы поле начиналось строго ПОД ней
  const hudEl = document.getElementById('hud');
  const topOffset = hudEl ? hudEl.offsetHeight + 8 : 50;
  // Снизу остаётся только запас под рекламный баннер ВК (55px)
  const bottomOffset = 55;
  cs = Math.floor(Math.min((w - 20) / COLS, (h - topOffset - bottomOffset) / ROWS));
  if (cs < 8) cs = 8;
  ox = Math.floor((w - cs * COLS) / 2);
  oy = Math.floor(topOffset + Math.max(0, (h - topOffset - bottomOffset - cs * ROWS) / 2));
  // Выровнять ширину полосы прогресса по ширине бирюзовой рамки игрового поля (COLS × cellSize)
  const progressRow = document.getElementById('hud-row2') || document.querySelector('.hud-progress');
  if (progressRow) {
    progressRow.style.width = (COLS * cs) + 'px';
    progressRow.style.margin = '6px auto 0 auto';
  }
}

// ─── Grid ───────────────────────────────────────────
function buildGrid() {
  grid = [];
  for (let y = 0; y < ROWS; y++) {
    grid[y] = [];
    for (let x = 0; x < COLS; x++)
      grid[y][x] = (x===0||x===COLS-1||y===0||y===ROWS-1) ? SAFE : EMPTY;
  }
  // Перестраиваем путь по внешней рамке при изменении размеров поля
  perimeterPath = buildPerimeterPath();
}

// ─── Построение маски силуэта уровня ─────────────────────────
function buildSilhouetteMask() {
  silhouetteMask = [];
  for (let y = 0; y < ROWS; y++) {
    silhouetteMask[y] = [];
    for (let x = 0; x < COLS; x++)
      silhouetteMask[y][x] = false;
  }

  if (typeof shapes === 'undefined' || !shapes || shapes.length === 0) {
    totalSilhouetteCells = 0;
    openedSilhouetteCells = 0;
    currentShape = null;
    return;
  }

  const shapeIdx = (level - 1) % shapes.length;
  currentShape = shapes[shapeIdx];

  // Скрытый холст под размер сетки
  shadowCanvas.width = COLS * cs;
  shadowCanvas.height = ROWS * cs;

  const pad = 0.18;
  const availableW = COLS * cs * (1 - pad * 2);
  const availableH = ROWS * cs * (1 - pad * 2);

  // Внутренние клетки поля (вне внешней рамки). Силуэт не должен занимать больше 65% из них,
  // оставляя минимум 2 пустые клетки отступа от краёв рамки.
  const totalInternal = (COLS - 2) * (ROWS - 2);
  const maxSilhouetteCells = Math.floor(totalInternal * 0.65);
  const MARGIN = 2;
  const insideMargin = (x, y) =>
    x >= MARGIN && x <= COLS - 1 - MARGIN && y >= MARGIN && y <= ROWS - 1 - MARGIN;

  // Растеризация фигуры при заданном масштабе → возвращает число клеток маски
  function rasterizeMask(scale) {
    shadowCtx.clearRect(0, 0, shadowCanvas.width, shadowCanvas.height);

    const size = Math.min(availableW, availableH) * scale;
    const cx = shadowCanvas.width / 2;
    const cy = shadowCanvas.height / 2;

    shadowCtx.save();
    shadowCtx.translate(cx, cy);
    shadowCtx.fillStyle = '#fff';
    currentShape.draw(shadowCtx, 0, 0, size);
    shadowCtx.fill(); // заполняем контур для маски
    shadowCtx.restore();

    // Считываем пиксели и заполняем маску по непрозрачным пикселям
    const imgData = shadowCtx.getImageData(0, 0, shadowCanvas.width, shadowCanvas.height);
    const data = imgData.data;
    let count = 0;
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (!insideMargin(x, y)) continue;
        const px = Math.floor((x + 0.5) * cs);
        const py = Math.floor((y + 0.5) * cs);
        const i = (py * shadowCanvas.width + px) * 4;
        if (data[i + 3] > 128) {
          silhouetteMask[y][x] = true;
          count++;
        }
      }
    }
    return count;
  }

  // Базовый масштаб: 1-й уровень — компактный 0.65 (легкая фигура),
  // дальше плавный рост +2% за уровень, на передышках (кратных 3) — ещё крупнее.
  let silhouetteScale;
  if (level === 1) {
    silhouetteScale = 0.65;
  } else {
    silhouetteScale = SILHOUETTE_SCALE_MIN + (level - 1) * 0.02;
    silhouetteScale = Math.min(SILHOUETTE_SCALE_MAX, silhouetteScale);
    if (level % 3 === 0) silhouetteScale = Math.min(SILHOUETTE_SCALE_MAX * 1.1, silhouetteScale * SILHOUETTE_REST_BONUS);
  }
  silhouetteScale = Math.max(0.1, Math.min(SILHOUETTE_SCALE_MAX * 1.1, silhouetteScale));

  let count = rasterizeMask(silhouetteScale);

  // Авто-калибровка на уровнях > 1: площадь силуэта должна расти минимум на 3–5 клеток
  // от прошлого уровня (строго больше prevSilhouetteCells + 3), но не выше 65% внутренних клеток.
  if (level > 1 && prevSilhouetteCells > 0 && count < prevSilhouetteCells + 4) {
    for (let it = 0; it < 30; it++) {
      if (count > prevSilhouetteCells + 3) break;
      if (count >= maxSilhouetteCells) break;
      silhouetteScale += 0.03;
      count = rasterizeMask(silhouetteScale);
    }
  }

  const oldCells = prevSilhouetteCells;
  totalSilhouetteCells = count;
  openedSilhouetteCells = 0;
  prevSilhouetteCells = totalSilhouetteCells;

  // Лог для проверки роста площади уровня от уровня (смотрите консоль браузера)
  console.log(
    `[Silhouette] Уровень ${level}: ${totalSilhouetteCells} клеток` +
    (level > 1 ? ` (было ${oldCells}, +${totalSilhouetteCells - oldCells})` : '') +
    `, масштаб ${silhouetteScale.toFixed(2)}, лимит ${maxSilhouetteCells}`
  );

  // Статичные энергетические блоки-препятствия (с 5-го уровня)
  if (level >= 5) spawnBlocks();
}

// ─── Статичные энергетические блоки ────────────────────────────────
// Размещает 1–3 непроходимых барьера 2×2 клетки в свободной зоне
// (silhouetteMask[y][x] === false) с отступом ≥3 клетки от внешней рамки.
function spawnBlocks() {
  const BW = 2, BH = 2;          // размер блока в клетках
  const MARGIN = 3;              // отступ от внешней рамки поля
  const MIN_BLOCKS = 1, MAX_BLOCKS = 3;
  const count = MIN_BLOCKS + Math.floor(Math.random() * (MAX_BLOCKS - MIN_BLOCKS + 1));
  let placed = 0;
  const maxTries = 500;
  const maxX = COLS - 2 - MARGIN; // правая граница для левого верхнего угла 2×2 блока
  const maxY = ROWS - 2 - MARGIN;
  for (let t = 0; t < maxTries && placed < count; t++) {
    const x = MARGIN + Math.floor(Math.random() * (maxX - MARGIN + 1));
    const y = MARGIN + Math.floor(Math.random() * (maxY - MARGIN + 1));
    // Все 4 клетки 2×2 должны быть свободны и не входить в силуэт
    let ok = true;
    for (let dy = 0; dy < BH && ok; dy++) {
      for (let dx = 0; dx < BW; dx++) {
        const nx = x + dx, ny = y + dy;
        if (silhouetteMask[ny][nx] || grid[ny][nx] !== EMPTY) { ok = false; break; }
      }
    }
    if (!ok) continue;
    for (let dy = 0; dy < BH; dy++)
      for (let dx = 0; dx < BW; dx++)
        grid[y + dy][x + dx] = BLOCK;
    placed++;
  }
}

// ─── Enemies ────────────────────────────────────────
function spawnBalls() {
  // Волнообразная прогрессия количества шаров: 2 на 1–2 уровнях, +1 каждые 3 уровня, максимум 8
  const n = Math.min(BALL_COUNT_MAX, BASE_BALLS + Math.floor((level - 1) / 3));

  // Скорость: базовая −15% при старте, прирост +3% за уровень, лимит 1.8x
  let spd = BALL_SPEED * BALL_SPEED_BASE_MULT * Math.pow(BALL_SPEED_GROWTH, level - 1);
  spd = Math.min(spd, BALL_SPEED * BALL_SPEED_MAX_MULT);
  // На уровнях, кратных 3 — уровень-передышка: слегка снижаем скорость шаров
  if (level % 3 === 0) spd *= 0.92;
  // Destroyer-ы: 1 шар с 10-го уровня, 2 шара с 20-го
  let destroyerCount = 0;
  if (level >= DESTROYER_COUNT_LVL2) destroyerCount = 2;
  else if (level >= DESTROYER_LEVEL) destroyerCount = 1;

  balls = [];
  for (let i = 0; i < n; i++) {
    let ex, ey, tries = 0;
    do {
      ex = 1 + Math.floor(Math.random() * (COLS - 2));
      ey = 1 + Math.floor(Math.random() * (ROWS - 2));
    } while ((grid[ey][ex] !== EMPTY) && ++tries < 200);
    const ang = Math.random() * Math.PI * 2;
    const isDestroyer = i < destroyerCount;
    const s = spd * (isDestroyer ? DESTROYER_SPEED_MULT : (0.8 + Math.random() * 0.4));
    balls.push({
      x: gx(ex) + cs / 2,  y: gy(ey) + cs / 2,
      vx: Math.cos(ang) * s,  vy: Math.sin(ang) * s,
      spd: s,
      r: isDestroyer ? BALL_RADIUS * DESTROYER_RADIUS_MULT : BALL_RADIUS,
      type: isDestroyer ? 'destroyer' : 'normal',
      biteCooldown: 0
    });
  }
  destroyerSparks = []; // чистим искры на начале уровня
  spawnPerimeterSparks(); // искра по периметру, если уровень >= 15
}

// ─── Путь по периметру поля и создание искры (с 15-го уровня) ─────────────
function buildPerimeterPath() {
  const path = [];
  // верхняя грань: слева направо
  for (let x = 0; x < COLS; x++) path.push({ x, y: 0 });
  // правая грань: сверху вниз (угловые клетки уже добавлены)
  for (let y = 1; y < ROWS; y++) path.push({ x: COLS - 1, y });
  // нижняя грань: справа налево
  for (let x = COLS - 2; x >= 0; x--) path.push({ x, y: ROWS - 1 });
  // левая грань: снизу вверх (угловые клетки уже добавлены)
  for (let y = ROWS - 2; y >= 1; y--) path.push({ x: 0, y });
  return path;
}

// Создание искр периметра при старте уровня:
// с 15-го уровня — 1 искра, с 25-го — 2 искры, движущиеся в противоположные стороны.
// Размещаются в дальнем углу от кораблика игрока (COLS-1, ROWS-1).
function spawnPerimeterSparks() {
  perimeterSparks = [];
  if (level < PERIMETER_SPARK_LEVEL) return;
  const count = level >= PERIMETER_SPARK_LEVEL2 ? 2 : 1;
  const path = perimeterPath;
  if (path.length === 0) return;
  perimeterFarIdx = path.findIndex(c => c.x === COLS - 1 && c.y === ROWS - 1);
  if (perimeterFarIdx < 0) perimeterFarIdx = 0;
  for (let i = 0; i < count; i++) {
    perimeterSparks.push({
      pathPos: perimeterFarIdx, // дробная позиция по пути (в клетках)
      dir: i === 0 ? 1 : -1,    // вторая искра бежит в обратную сторону
    });
  }
}

function tickBalls(dt) {
  if (isPaused) return;
  const L = ox, R = ox + COLS * cs, T = oy, B = oy + ROWS * cs;
  for (let e of balls) {
    // Перезарядка "укуса" Destroyer-а
    if (e.biteCooldown > 0) e.biteCooldown = Math.max(0, e.biteCooldown - dt);
    // Заморозка: шары стоят на месте, столкновения при этом работают как раньше
    if (freezeTimer > 0) continue;
    e.x += e.vx * dt;  e.y += e.vy * dt;
    if (e.x - e.r < L) { e.x = L + e.r; e.vx =  Math.abs(e.vx); }
    if (e.x + e.r > R) { e.x = R - e.r; e.vx = -Math.abs(e.vx); }
    if (e.y - e.r < T) { e.y = T + e.r; e.vy =  Math.abs(e.vy); }
    if (e.y + e.r > B) { e.y = B - e.r; e.vy = -Math.abs(e.vy); }
    // bounce off safe cells
    const gx = pxi(e.x), gy = pyi(e.y);
    if (gx < 0 || gx >= COLS || gy < 0 || gy >= ROWS) continue;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const nx = gx + dx, ny = gy + dy;
        if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) continue;
        if (grid[ny][nx] !== SAFE) continue;
        const cx = ox + nx * cs + cs / 2;
        const cy = oy + ny * cs + cs / 2;
        if (Math.hypot(e.x - cx, e.y - cy) < cs * 0.65) {
          // Destroyer: «откусывает» пустую закрашенную зону (фон, не силуэт)
          if (e.type === 'destroyer' && e.biteCooldown <= 0 &&
              nx !== 0 && nx !== COLS - 1 && ny !== 0 && ny !== ROWS - 1 &&
              !(nx === px && ny === py)) {
            if (!silhouetteMask[ny][nx]) {
              grid[ny][nx] = EMPTY;
              addDestroyerSparks(cx, cy);
              // До 1 соседней пустой SAFE-клетки
              const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]].sort(() => Math.random() - 0.5);
              for (const [dx2, dy2] of dirs) {
                const ax = nx + dx2, ay = ny + dy2;
                if (ax <= 0 || ax >= COLS - 1 || ay <= 0 || ay >= ROWS - 1) continue;
                if (ax === px && ay === py) continue;
                if (grid[ay][ax] !== SAFE) continue;
                if (silhouetteMask[ay][ax]) continue; // только пустой фон
                grid[ay][ax] = EMPTY;
                addDestroyerSparks(ox + ax * cs + cs / 2, oy + ay * cs + cs / 2);
                break;
              }
              e.biteCooldown = DESTROYER_COOLDOWN;
            }
            // silhouetteMask[y][x] === true — отскакивает как от стены, рисунок не разрушается
          }
          const ang = Math.atan2(e.y - cy, e.x - cx);
          const spd = Math.hypot(e.vx, e.vy);
          e.vx = Math.cos(ang) * spd;
          e.vy = Math.sin(ang) * spd;
          e.x = cx + Math.cos(ang) * cs * 0.7;
          e.y = cy + Math.sin(ang) * cs * 0.7;
        }
      }
    // bounce off BLOCK-барьеры (2×2 кристаллические препятствия)
    const bx = pxi(e.x), by = pyi(e.y);
    if (bx >= 0 && bx < COLS && by >= 0 && by < ROWS) {
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const nx = bx + dx, ny = by + dy;
          if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) continue;
          if (grid[ny][nx] !== BLOCK) continue;
          const cx = ox + nx * cs + cs / 2;
          const cy = oy + ny * cs + cs / 2;
          if (Math.hypot(e.x - cx, e.y - cy) < cs * 0.65) {
            const ang = Math.atan2(e.y - cy, e.x - cx);
            const spd = Math.hypot(e.vx, e.vy);
            e.vx = Math.cos(ang) * spd;
            e.vy = Math.sin(ang) * spd;
            e.x = cx + Math.cos(ang) * cs * 0.7;
            e.y = cy + Math.sin(ang) * cs * 0.7;
          }
        }
    }
  }
}

// ─── Искры Destroyer-а ─────────────────────────────────────
function addDestroyerSparks(x, y, count = 6) {
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const sp = Math.random() * 50 + 25;
    destroyerSparks.push({
      x, y,
      vx: Math.cos(ang) * sp,  vy: Math.sin(ang) * sp,
      life: 0,  maxLife: 0.3 + Math.random() * 0.3
    });
  }
  if (destroyerSparks.length > 200) destroyerSparks.length = 200;
}

function updateDestroyerSparks(dt) {
  for (let i = destroyerSparks.length - 1; i >= 0; i--) {
    const s = destroyerSparks[i];
    s.x += s.vx * dt;  s.y += s.vy * dt;
    s.vx *= 0.8;  s.vy *= 0.8;
    s.life += dt;
    if (s.life >= s.maxLife) destroyerSparks.splice(i, 1);
  }
}

// ─── Движение искры по периметру (с 15-го уровня) ─────────────────────────
function tickPerimeterSparks(dt) {
  if (perimeterSparks.length === 0) return;
  const plen = perimeterPath.length;
  for (const s of perimeterSparks) {
    if (freezeTimer > 0) continue; // полностью останавливается при заморозке
    s.pathPos += s.dir * PERIMETER_SPARK_SPEED * dt;
    while (s.pathPos < 0) s.pathPos += plen;
    while (s.pathPos >= plen) s.pathPos -= plen;
  }
}

// ─── Отрисовка искры периметра: неоновая звезда прямо на рамке ────────────
function renderPerimeterSparks() {
  if (perimeterSparks.length === 0) return;
  const frozen = freezeTimer > 0;
  const pulse = 1 + Math.sin(animT * 5) * 0.25;
  const color = frozen ? '#4fc3f7' : '#ffd700'; // голубой при заморозке, неоново-жёлтый — иначе
  const core = frozen ? '#bfe7ff' : '#fff5b0';
  const plen = perimeterPath.length;
  for (const s of perimeterSparks) {
    const cell = perimeterPath[Math.floor(s.pathPos) % plen];
    const cx = gx(cell.x) + cs / 2;
    const cy = gy(cell.y) + cs / 2;
    // Направление движения — к следующей клетке по пути (нужно для следа)
    const next = perimeterPath[(Math.floor(s.pathPos) + s.dir + plen) % plen];
    const dx = next.x - cell.x;
    const dy = next.y - cell.y;
    const r = cs * 0.3 * pulse;
    ctx.save();
    ctx.translate(cx, cy);
    // Короткий светящийся след позади направления движения
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-dx * cs * 0.5, -dy * cs * 0.5);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.globalAlpha = 0.5;
    ctx.stroke();
    // Яркая пульсирующая электрическая звезда
    ctx.globalAlpha = 1;
    ctx.beginPath();
    const spikes = 4;
    const outer = r;
    const inner = r * 0.4;
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i * Math.PI / spikes) - Math.PI / 2;
      const rad = (i % 2 === 0) ? outer : inner;
      const sx = Math.cos(ang) * rad;
      const sy = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.shadowBlur = 14;
    ctx.fillStyle = color;
    ctx.fill();
    // Светящееся ядро звезды
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
    ctx.shadowBlur = 0;
    ctx.fillStyle = core;
    ctx.fill();
    ctx.restore();
  }
}

// ─── Collisions ─────────────────────────────────────
function checkHit() {
  if (!drawing || state !== 'play') return;
  const r2 = (BALL_RADIUS + cs * 0.28) * (BALL_RADIUS + cs * 0.28);
  for (let e of balls) {
    for (let t of trail) {
      const cx = gx(t.x) + cs / 2, cy = gy(t.y) + cs / 2;
      if ((cx - e.x) * (cx - e.x) + (cy - e.y) * (cy - e.y) < r2) { loseLife(); return; }
    }
    const cx = gx(px) + cs / 2, cy = gy(py) + cs / 2;
    if ((cx - e.x) * (cx - e.x) + (cy - e.y) * (cy - e.y) < r2) { loseLife(); return; }
  }
}

// ─── Искра периметра: столкновение с игроком на внешней рамке ──────────────
function checkPerimeterSparksHit() {
  if (perimeterSparks.length === 0) return;
  // Игрок должен находиться на внешней рамке поля
  if (px !== 0 && px !== COLS - 1 && py !== 0 && py !== ROWS - 1) return;
  const spx = gx(px) + cs / 2, spy = gy(py) + cs / 2;
  const limit = cs * 0.65;
  const path = perimeterPath;
  const plen = path.length;
  for (const s of perimeterSparks) {
    const cell = path[Math.floor(s.pathPos) % plen];
    const ccx = gx(cell.x) + cs / 2, ccy = gy(cell.y) + cs / 2;
    if (Math.hypot(spx - ccx, spy - ccy) < limit) {
      loseLife(); // потеря жизни, как при попадании шара в хвост
      s.pathPos = perimeterFarIdx; // сброс искры в дальний угол
      return; // игрок перемещён в (0, 0) — дальнейшие проверки не нужны
    }
  }
}

// ─── Player movement ────────────────────────────────
function move(dx, dy) {
  if (state !== 'play' || isPaused) return;
  const nx = px + dx, ny = py + dy;
  if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) return;
  // ── Защита от самозапирания: свой хвост — непроходимая стена ──
  if (drawing && isShipTrail(nx, ny)) return;
  if (grid[ny][nx] === TRAIL) return;
  if (grid[ny][nx] === BLOCK) return; // энергетический барьер — сквозь него не пройти
  // update angle
  if      (dx > 0) playerAngle = 0;
  else if (dx < 0) playerAngle = Math.PI;
  else if (dy > 0) playerAngle = Math.PI / 2;
  else if (dy < 0) playerAngle = -Math.PI / 2;
  if (grid[ny][nx] === SAFE) {
    if (drawing) { const lv = level; cut(); if (level !== lv) return; }
    px = nx; py = ny;
    return;
  }
  if (!drawing) { drawing = true; trail = []; }
  if (grid[ny][nx] === EMPTY) {
    grid[ny][nx] = TRAIL;
    trail.push({ x: nx, y: ny });
  }
  px = nx; py = ny;
}

// ─── Area cutting (BFS flood-fill) ──────────────────
function cut() {
  // 1. Переводим trail в SAFE — замыкаем контур
  for (let t of trail) grid[t.y][t.x] = SAFE;
  trail = []; drawing = false;

  // 2. Находим все связные группы EMPTY (по 4 соседям) по всей сетке
  const visited = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
  const groups = []; // каждая группа: { cells: [[y,x],...], hasBall: bool }

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      // Интересуют только EMPTY и ещё не посещённые
      if (grid[y][x] !== EMPTY || visited[y][x]) continue;

      // BFS для одной связной группы
      const cells = [];
      const queue = [[y, x]];
      visited[y][x] = true;

      for (let i = 0; i < queue.length; i++) {
        const [cy, cx] = queue[i];
        cells.push([cy, cx]);
        for (const [ny, nx] of [[cy - 1, cx], [cy + 1, cx], [cy, cx - 1], [cy, cx + 1]]) {
          if (ny < 0 || ny >= ROWS || nx < 0 || nx >= COLS) continue;
          if (grid[ny][nx] === EMPTY && !visited[ny][nx]) {
            visited[ny][nx] = true;
            queue.push([ny, nx]);
          }
        }
      }

      groups.push({ cells: cells, hasBall: false });
    }
  }

  // 3. Проверяем каждую группу: есть ли внутри неё хотя бы один шар
  for (const e of balls) {
    const gx = pxi(e.x), gy = pyi(e.y);
    if (gx < 0 || gx >= COLS || gy < 0 || gy >= ROWS) continue;
    if (grid[gy][gx] !== EMPTY) continue; // шар не в EMPTY — неважно
    // Принадлежит ли эта клетка какой-то группе?
    // visited[gy][gx] должна быть true, если это EMPTY.
    // Пойдём по группам — найдём ту, где есть эта клетка.
    for (let g = 0; g < groups.length; g++) {
      // Быстрая проверка: если hasBall уже true — пропускаем
      if (groups[g].hasBall) continue;
      for (const [cy, cx] of groups[g].cells) {
        if (cy === gy && cx === gx) {
          groups[g].hasBall = true;
          break;
        }
      }
    }
  }

  // 4. Закрашиваем те группы, в которых НЕТ шаров
  let filled = 0;
  for (const g of groups) {
    if (g.hasBall) continue;
    for (const [cy, cx] of g.cells) {
      // Не трогаем внешние SAFE-границы (они и так SAFE)
      if (grid[cy][cx] === EMPTY) {
        grid[cy][cx] = SAFE;
        filled++;
      }
    }
  }

  // 5. Бонусный кристалл: проверяем, закрасили ли клетку с кристаллом
  if (filled > 0 && bonusCrystal !== null) {
    const cx = bonusCrystal.x, cy = bonusCrystal.y;
    // Проверяем, стала ли клетка кристалла SAFE (значит, попала в закрашенную группу)
    if (cx >= 0 && cx < COLS && cy >= 0 && cy < ROWS && grid[cy][cx] === SAFE) {
      const type = bonusCrystal.type;
      if (type === 'freeze') {
        freezeTimer = FREEZE_DURATION;
        soundPlay('win');
        addFloatingText('ЗАМОРОЗКА 4 СЕК!', gx(cx) + cs / 2, gy(cy) + cs / 2 - 10, '#0ff', 28, false);
      } else if (type === 'life') {
        lives++;
        addFloatingText('+1❤', gx(cx) + cs / 2, gy(cy) + cs / 2 - 10, '#ff6', 24, false);
      } else {
        // score
        score += 500;
        addFloatingText('+500!', gx(cx) + cs / 2, gy(cy) + cs / 2 - 10, '#ff0', 28, false);
      }
      bonusCrystal = null;
      crystalTimer = 0; // перезапускаем таймер для следующего кристалла
    }
  }

  // 6. Бонус за крупный срез (>= 15% поля)
  const totalInternal = (COLS - 2) * (ROWS - 2);
  let scoreMultiplier = 1;
  if (filled > 0 && (filled / totalInternal) >= 0.15) {
    scoreMultiplier = 2;
    addFloatingText('СУПЕР СРЕЗ! x2', cvs.width / 2, cvs.height / 2 - 40, '#0ff', 44, true);
    soundPlay('win');
  }

  // 7. Очки и звук
  if (filled > 0) {
    score += filled * 10 * level * scoreMultiplier;
    // Проверка нового рекорда
    checkNewRecord();
  }
  soundPlay('cut');
  updateHUD();

  // Пересчитать открытые клетки силуэта (только они идут в процент)
  openedSilhouetteCells = 0;
  for (let y = 1; y < ROWS - 1; y++)
    for (let x = 1; x < COLS - 1; x++)
      if (silhouetteMask[y][x] && grid[y][x] === SAFE) openedSilhouetteCells++;

  // Победа только при полном открытии силуэта: на поле не осталось ни одной клетки
  // EMPTY внутри silhouetteMask (открыта каждая последняя клетка без исключений).
  if (totalSilhouetteCells > 0 && openedSilhouetteCells >= totalSilhouetteCells) triggerLevelComplete();
}

// ─── Lives & Game Over ─────────────────────────────
function loseLife() {
  if (state !== 'play') return;
  levelTime = 0; // сброс таймера при рестарте попытки уровня
  lives--; soundPlay('hit');
  for (let t of trail) grid[t.y][t.x] = EMPTY;
  trail = []; drawing = false;
  px = 0; py = 0;
  updateHUD();
  if (lives <= 0) gameOver();
}

function gameOver() {
  state = 'over';
  document.getElementById('pause-screen').style.display = 'none';
  // Сохраняем лучший рекорд
  if (score > bestScore) {
    bestScore = score;
    saveBestScore();
  }
  document.getElementById('go-score').textContent = score;
  document.getElementById('go-screen').style.display = 'flex';
  // Сбрасываем флаг рекламной награды на новую игру
  adRewardUsed = false;
  soundPlay('hit');
}
// ─── Bonus Crystal ──────────────────────────────
function spawnBonusCrystal() {
  if (state !== 'play' || bonusCrystal !== null) return;
  // Ищем случайную пустую клетку (EMPTY, не граница)
  let candidates = [];
  for (let y = 1; y < ROWS - 1; y++)
    for (let x = 1; x < COLS - 1; x++)
      if (grid[y][x] === EMPTY) candidates.push({ x, y });
  if (candidates.length === 0) return;
  const cell = candidates[Math.floor(Math.random() * candidates.length)];
  // Тип кристалла: score / life / freeze. Жизни даём только, если их меньше максимума.
  const types = ['score', 'freeze'];
  if (lives < MAX_LIVES) types.push('life');
  const type = types[Math.floor(Math.random() * types.length)];
  bonusCrystal = { x: cell.x, y: cell.y, spawnTime: animT, type };
}

// ─── Floating text system ─────────────────────
function addFloatingText(text, x, y, color, size, centered) {
  const activeCount = floatingTexts.filter(ft => animT - ft.startTime <= ft.duration).length;
  floatingTexts.push({
    text, x,
    y: y + activeCount * FLOAT_TEXT_STACK,
    startTime: animT,
    duration: 1.8,
    color: color || '#0fc',
    size: size || 28,
    centered: centered || false,
    baseX: x
  });
}

function updateFloatingTexts() {
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    const elapsed = animT - ft.startTime;
    if (elapsed > ft.duration) {
      floatingTexts.splice(i, 1);
    }
  }
}

// ─── New Record check ────────────────────────
function checkNewRecord() {
  if (state !== 'play' || newRecordShown) return;
  if (score > bestScore && bestScore > 0) {
    newRecordShown = true;
    addFloatingText('НОВЫЙ РЕКОРД!', cvs.width / 2, 60, '#ff8', 34, true);
    soundPlay('win');
  }
}

// ─── Invite Friend (VK) ─────────────────────
function inviteFriend() {
  try {
    if (typeof vkBridge !== 'undefined' && vkBridge.send) {
      vkBridge.send('VKWebAppShowInviteBox').catch(() => {});
    }
  } catch (e) { /* VK Bridge недоступен */ }
}

// ─── VK Bridge helpers ─────────────────────────────
function initVK() {
  try {
    if (typeof vkBridge !== 'undefined' && vkBridge.send) {
      vkBridge.send('VKWebAppInit').then(() => {
        vkBridgeAvailable = true;
        // Загружаем лучший рекорд и прогресс уровней из VK Storage
        loadVKBestScore();
        loadProgress();
        // Показываем нижний рекламный баннер VK
        try {
          vkBridge.send('VKWebAppShowBannerAd', { banner_location: 'bottom' }).catch(() => {});
        } catch (e) {}
      }).catch(() => { /* не в VK */ });
    }
  } catch (e) { /* VK Bridge недоступен */ }
  // В любом случае загружаем из localStorage
  const saved = localStorage.getItem('spaceSlicer_bestScore');
  if (saved) bestScore = parseInt(saved, 10) || 0;
  // Загружаем лучшие звёзды уровней
  const savedStars = localStorage.getItem('space_slicer_stars');
  if (savedStars) {
    try { levelStars = JSON.parse(savedStars); } catch (e) { levelStars = {}; }
  }
}

function saveBestScore() {
  // localStorage
  try { localStorage.setItem('spaceSlicer_bestScore', String(bestScore)); } catch (e) {}
  // VK Storage
  if (vkBridgeAvailable) {
    try {
      vkBridge.send('VKWebAppStorageSet', {
        key: 'best_score',
        value: String(bestScore)
      }).catch(() => {});
    } catch (e) {}
  }
}

function saveStars() {
  // localStorage
  try { localStorage.setItem('space_slicer_stars', JSON.stringify(levelStars)); } catch (e) {}
  // VK Storage (облако, по аналогии с bestScore)
  if (vkBridgeAvailable) {
    try {
      vkBridge.send('VKWebAppStorageSet', {
        key: 'space_slicer_stars',
        value: JSON.stringify(levelStars)
      }).catch(() => {});
    } catch (e) {}
  }
}

function loadVKBestScore() {
  if (!vkBridgeAvailable) return;
  try {
    vkBridge.send('VKWebAppStorageGet', { keys: ['best_score'] })
      .then(data => {
        if (data && data.keys && data.keys.length > 0) {
          const vkScore = parseInt(data.keys[0].value, 10);
          if (vkScore > bestScore) {
            bestScore = vkScore;
            // Сохраняем в localStorage для офлайн-доступа
            try { localStorage.setItem('spaceSlicer_bestScore', String(bestScore)); } catch (e) {}
          }
        }
      }).catch(() => {});
  } catch (e) {}
}

// ─── Прогресс уровней (localStorage + облако ВК) ────────────────────────
function loadProgress() {
  // localStorage — быстрый старт в офлайне
  try {
    const savedMax = localStorage.getItem('spaceSlicer_maxUnlockedLevel');
    const savedCur = localStorage.getItem('spaceSlicer_currentLevel');
    if (savedMax) maxUnlockedLevel = Math.max(1, parseInt(savedMax, 10) || 1);
    if (savedCur) currentLevel = Math.max(1, parseInt(savedCur, 10) || 1);
  } catch (e) {}
  // VK Storage — облако, приоритетнее локальной копии
  if (vkBridgeAvailable) {
    try {
      vkBridge.send('VKWebAppStorageGet', {
        keys: ['spaceSlicer_maxUnlockedLevel', 'spaceSlicer_currentLevel']
      }).then(data => {
        if (data && data.keys) {
          for (const entry of data.keys) {
            const val = parseInt(entry.value, 10);
            if (entry.key === 'spaceSlicer_maxUnlockedLevel' && !isNaN(val)) maxUnlockedLevel = Math.max(1, val);
            if (entry.key === 'spaceSlicer_currentLevel' && !isNaN(val)) currentLevel = Math.max(1, val);
          }
        }
      }).catch(() => {});
    } catch (e) {}
  }
}

function saveProgress() {
  try {
    localStorage.setItem('spaceSlicer_maxUnlockedLevel', String(maxUnlockedLevel));
    localStorage.setItem('spaceSlicer_currentLevel', String(currentLevel));
  } catch (e) {}
  if (vkBridgeAvailable) {
    try {
      vkBridge.send('VKWebAppStorageSet', {
        key: 'spaceSlicer_maxUnlockedLevel',
        value: String(maxUnlockedLevel)
      }).catch(() => {});
      vkBridge.send('VKWebAppStorageSet', {
        key: 'spaceSlicer_currentLevel',
        value: String(currentLevel)
      }).catch(() => {});
    } catch (e) {}
  }
}

// ─── Home / Menu ────────────────────────────────────
function showHome() {
  document.getElementById('pause-screen').style.display = 'none';
  if (state === 'play' || state === 'over') {
    if (state === 'play') {
      isPaused = true;
      // Стираем след, если игрок его тянул
      if (drawing) {
        for (let t of trail) grid[t.y][t.x] = EMPTY;
        trail = []; drawing = false;
      }
    }
    state = 'start';
    document.getElementById('go-screen').style.display = 'none';
    document.getElementById('start-screen').style.display = 'flex';
  }
}

// ─── X2 Score Ad ────────────────────────────────────
function showX2ScoreAd() {
  if (x2AdUsed || state !== 'over') return;
  try {
    if (vkBridgeAvailable) {
      isPaused = true;
      vkBridge.send('VKWebAppShowNativeAds', { ad_format: 'reward' })
        .then(data => {
          if (data && data.result) {
            x2AdUsed = true;
            // Удваиваем итоговые очки
            score *= 2;
            document.getElementById('go-score').textContent = score;
            // Обновляем рекорд, если нужно
            if (score > bestScore) {
              bestScore = score;
              saveBestScore();
            }
            // Скрываем кнопку x2
            document.getElementById('x2-btn').style.display = 'none';
            // Визуальный фидбек
            addFloatingText('ОЧКИ УДВОЕНЫ! x2', cvs.width / 2, cvs.height / 2 - 80, '#ff8', 40, true);
          }
          isPaused = false;
        })
        .catch(() => { isPaused = false; });
    }
  } catch (e) { isPaused = false; }
}

// ─── VK Ads ─────────────────────────────────────────
function showLeaderboard() {
  try {
    if (vkBridgeAvailable) {
      vkBridge.send('VKWebAppShowLeaderboardBox', { user_result: bestScore })
        .catch(() => {});
    }
  } catch (e) {}
}

function showShare() {
  try {
    if (vkBridgeAvailable) {
      vkBridge.send('VKWebAppShare')
        .catch(() => {});
    }
  } catch (e) {}
}

function showRewardedAd() {
  // Можно использовать только 1 раз за игру
  if (adRewardUsed || state !== 'over') return;
  try {
    if (vkBridgeAvailable) {
      // Ставим игру на паузу перед рекламой
      isPaused = true;
      vkBridge.send('VKWebAppShowNativeAds', { ad_format: 'reward' })
        .then(data => {
          // Реклама просмотрена — восстанавливаем жизни
          if (data && data.result) {
            lives = MAX_LIVES;
            adRewardUsed = true;
            // Скрываем Game Over, возвращаемся в игру
            state = 'play';
            px = 0; py = 0;
            for (let t of trail) grid[t.y][t.x] = EMPTY;
            trail = []; drawing = false;
            document.getElementById('go-screen').style.display = 'none';
            updateHUD();
            soundPlay('win');
          }
          isPaused = false;
        })
        .catch(() => { isPaused = false; });
    }
  } catch (e) { isPaused = false; }
}

function showInterstitialAd() {
  const now = Date.now();
  // Не чаще 1 раза в 2 минуты
  if (now - lastAdTime < 120000) return;
  lastAdTime = now;
  try {
    if (vkBridgeAvailable) {
      isPaused = true;
      vkBridge.send('VKWebAppShowNativeAds', { ad_format: 'interstitial' })
        .then(() => { isPaused = false; })
        .catch(() => { isPaused = false; });
    }
  } catch (e) { isPaused = false; }
}

// ─── Visibility change (пауза при сворачивании) ────
function onVisibilityChange() {
  if (document.hidden || document.webkitHidden) {
    if (state === 'play') isPaused = true;
  } else {
    isPaused = false;
  }
}

// ─── Return to edge (анти-тупик) ────────────────
function returnToEdge() {
  if (state !== 'play') return;
  // Если тянем след — стираем его
  if (drawing) {
    for (let t of trail) grid[t.y][t.x] = EMPTY;
    trail = []; drawing = false;
  }
  // Ищем ближайшую безопасную клетку на краю карты
  let bestD2 = Infinity, bx = 0, by = 0;
  const cx = px, cy = py;
  for (let x = 0; x < COLS; x++) {
    [0, ROWS - 1].forEach(y => {
      const d2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (d2 < bestD2) { bestD2 = d2; bx = x; by = y; }
    });
  }
  for (let y = 1; y < ROWS - 1; y++) {
    [0, COLS - 1].forEach(x => {
      const d2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (d2 < bestD2) { bestD2 = d2; bx = x; by = y; }
    });
  }
  px = bx; py = by;
  playerAngle = 0;
  soundPlay('cut');
}

// ─── Уровень пройден — вспышка неоном ────────────────────────
function triggerLevelComplete() {
  if (levelFlash > 0) return;
  // Очищаем боевые уведомления, чтобы итоги уровня не накладывались на "СУПЕР СРЕЗ! x2" и др.
  floatingTexts = [];
  levelFlash = FLASH_DURATION;
  // Бонус за скорость прохождения уровня (менее 45 сек)
  let speedBonus = 0;
  if (levelTime < 45) {
    speedBonus = Math.floor((45 - levelTime) * 10);
    score += speedBonus;
  }
  score += 1000; // бонусные очки за открытие силуэта
  checkNewRecord();
  if (score > bestScore) {
    bestScore = score;
    saveBestScore();
  }
  soundPlay('win');
  // Если пройден максимально открытый уровень — открываем следующий и сохраняем прогресс
  if (level >= maxUnlockedLevel) {
    maxUnlockedLevel = level + 1;
    saveProgress();
  }
  // ── Подсчёт звёзд за уровень ──
  let earnedStars = 0;
  if (lives === MAX_LIVES && levelTime <= 40) earnedStars = 3;       // ★★★ все жизни и ≤40 сек
  else if (lives === 2) earnedStars = 2;                             // ★★☆ потеряна 1 жизнь
  else if (lives === 3 && levelTime > 40) earnedStars = 2;           // ★★☆ >40 сек с полными жизнями
  else if (lives === 1) earnedStars = 1;                             // ★☆☆ осталась 1 жизнь
  // Сохраняем лучшие звёзды уровня
  if (earnedStars > (levelStars[currentLevel] || 0)) {
    levelStars[currentLevel] = earnedStars;
    saveStars();
  }
  // Уведомление о времени прохождения и бонусе через очередь плавающих текстов (адаптивный шрифт)
  const timeMsg = `Время: ${levelTime.toFixed(1)} сек | Бонус скорости: +${speedBonus}`;
  addFloatingText(timeMsg, cvs.width / 2, oy + 87, '#0f0', 28, true);
  // Звёзды выводятся крупным золотым шрифтом третьей строкой в баннере прохождения (см. render())
  levelCompleteBanner = { name: currentShape.name, stars: earnedStars, startTime: animT, duration: 3.0 };
}

function levelUp() {
  levelCompleteBanner = null;
  level++; currentLevel = level; score += 500; soundPlay('win');
  buildGrid(); px = 0; py = 0; trail = []; drawing = false;
  buildSilhouetteMask(); // маска силуэта нового уровня
  bonusCrystal = null; crystalTimer = 0; // сброс кристалла на новом уровне
  freezeTimer = 0; // сброс заморозки на новом уровне
  levelTime = 0; // сброс таймера на новый уровень
  spawnBalls(); state = 'play'; updateHUD();
  document.getElementById('start-screen').style.display = 'none';
  document.getElementById('go-screen').style.display  = 'none';
}

// ─── HUD ───────────────────────────────────────────
function updateBottomProgress() {
  // Округление вниз: полоса достигает 100% строго в момент открытия самой последней клетки силуэта.
  const pct = totalSilhouetteCells > 0 ? Math.floor((openedSilhouetteCells / totalSilhouetteCells) * 100) : 0;
  const cur = document.getElementById('bp-cur-lvl');
  const nxt = document.getElementById('bp-next-lvl');
  const fill = document.getElementById('bp-bar-fill');
  if (cur) cur.textContent = level;
  if (nxt) nxt.textContent = level + 1;
  if (fill) fill.style.width = pct + '%';
}

function updateHUD() {
  document.getElementById('hud-scr').textContent = score;
  let hs = '';
  for (let i = 0; i < lives; i++) hs += '❤';
  document.getElementById('hud-lives').textContent = hs || '💔';
  updateBottomProgress();
}

// ─── Audio ──────────────────────────────────────────
function initAudio() {
  try {
    const w = window;
    ac = new (w.AudioContext || w.webkitAudioContext || w.audioContext)();
  } catch (e) { ac = null; }
}

function soundPlay(type) {
  if (!soundOn || !ac || isPaused) return;
  try {
    const c = ac.currentTime;
    if (type === 'cut') {
      const o = new OscillatorNode(ac, { frequency: 300, type: 'sine' });
      const g = new GainNode(ac, { gain: 0.18 });
      o.frequency.linearRampToValueAtTime(900, c + 0.15);
      g.gain.linearRampToValueAtTime(0, c + 0.2);
      o.connect(g); g.connect(ac.destination);
      o.start(c); o.stop(c + 0.22);
    } else if (type === 'hit') {
      const o1 = new OscillatorNode(ac, { frequency: 100, type: 'sawtooth' });
      const g1 = new GainNode(ac, { gain: 0.18 });
      const o2 = new OscillatorNode(ac, { frequency: 72, type: 'square' });
      const g2 = new GainNode(ac, { gain: 0.12 });
      g1.gain.linearRampToValueAtTime(0, c + 0.22);
      g2.gain.linearRampToValueAtTime(0, c + 0.18);
      o1.connect(g1); g1.connect(ac.destination);
      o2.connect(g2); g2.connect(ac.destination);
      o1.start(c); o1.stop(c + 0.25);
      o2.start(c); o2.stop(c + 0.25);
    } else if (type === 'win') {
      [400, 500, 660].forEach((f, i) => {
        const t0 = c + i * 0.12;
        const o = new OscillatorNode(ac, { frequency: f, type: 'sine' });
        const g = new GainNode(ac, { gain: 0.16 - i * 0.04 });
        g.gain.linearRampToValueAtTime(0, t0 + 0.25);
        o.connect(g); g.connect(ac.destination);
        o.start(t0); o.stop(t0 + 0.28);
      });
    }
  } catch (e) { /* audio not supported */ }
}

// ─── Rendering ─────────────────────────────────────
function render() {
  const W = cvs.width, H = cvs.height;
  ctx.fillStyle = '#08071a';
  ctx.fillRect(0, 0, W, H);
  for (const s of stars) {
    ctx.globalAlpha = 0.35 + Math.sin(animT * 0.8 + s.p) * 0.3;
    ctx.fillRect(s.x * W, s.y * H, s.z, s.z);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#0b0b22';
  ctx.fillRect(ox, oy, COLS * cs, ROWS * cs);
  // ─── Силуэт уровня: неоткрытые клетки — тёмно-серый с пунктиром ───
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (!silhouetteMask[y][x]) continue;
      if (grid[y][x] === SAFE) continue; // будет нарисовано неоном ниже
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(gx(x), gy(y), cs, cs);
      ctx.strokeStyle = '#666';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(gx(x), gy(y), cs, cs);
      ctx.setLineDash([]);
    }
  }

  // ─── SAFE-клетки ───────────────────────────────────────────
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (grid[y][x] !== SAFE) continue;
      if (x === 0 || x === COLS - 1 || y === 0 || y === ROWS - 1) continue; // границы поля
      if (silhouetteMask[y][x]) {
        // Клетка внутри силуэта — яркий неоновый градиент + светящаяся обводка
        const pal = getNeonPalette(level);
        const grad = ctx.createLinearGradient(gx(x), gy(y), gx(x), gy(y) + cs);
        grad.addColorStop(0, pal[0]);
        grad.addColorStop(0.5, pal[1]);
        grad.addColorStop(1, pal[0]);
        ctx.fillStyle = grad;
        ctx.fillRect(gx(x), gy(y), cs, cs);
        ctx.save();
        ctx.shadowColor = pal[0];
        ctx.shadowBlur = 12;
        ctx.strokeStyle = pal[2];
        ctx.lineWidth = 2;
        ctx.strokeRect(gx(x), gy(y), cs, cs);
        ctx.restore();
      } else {
        // Фон вокруг силуэта — тёмно-синий (без начисления процентов)
        ctx.fillStyle = '#1a1a3a';
        ctx.fillRect(gx(x), gy(y), cs, cs);
      }
    }
  }
  ctx.strokeStyle = 'rgba(0,255,204,0.035)';
  ctx.lineWidth = 0.5;
  for (let i = 0; i <= COLS; i++) {
    ctx.beginPath(); ctx.moveTo(ox + i * cs, oy);
    ctx.lineTo(ox + i * cs, oy + ROWS * cs); ctx.stroke();
  }
  for (let i = 0; i <= ROWS; i++) {
    ctx.beginPath(); ctx.moveTo(ox, oy + i * cs);
    ctx.lineTo(ox + COLS * cs, oy + i * cs); ctx.stroke();
  }
  for (let i = 4; i >= 0; i--) {
    ctx.strokeStyle = `rgba(0,255,204,${0.06 + i * 0.06})`;
    ctx.lineWidth = 1 + i * 2;
    ctx.strokeRect(ox, oy, COLS * cs, ROWS * cs);
  }
  // ─── BLOCK-барьеры: тёмно-фиолетовые кристаллы с неоновой обводкой ───
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (grid[y][x] !== BLOCK) continue;
      const bx = gx(x), by = gy(y);
      // Тело кристалла — тёмно-фиолетовый градиент
      const grad = ctx.createLinearGradient(bx, by, bx, by + cs);
      grad.addColorStop(0, '#6a1b9a');
      grad.addColorStop(0.5, '#9b30ff');
      grad.addColorStop(1, '#3a0a6b');
      ctx.fillStyle = grad;
      ctx.fillRect(bx, by, cs, cs);
      // Яркая неоновая обводка со свечением
      ctx.save();
      ctx.shadowColor = '#a64cff';
      ctx.shadowBlur = 16;
      ctx.strokeStyle = '#e0aaff';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx + 2, by + 2, cs - 4, cs - 4);
      ctx.restore();
      // Грани фасетированного кристалла
      ctx.beginPath();
      ctx.moveTo(bx + cs * 0.22, by + cs * 0.22);
      ctx.lineTo(bx + cs * 0.78, by + cs * 0.78);
      ctx.moveTo(bx + cs * 0.78, by + cs * 0.22);
      ctx.lineTo(bx + cs * 0.22, by + cs * 0.78);
      ctx.strokeStyle = 'rgba(166, 76, 255, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Центральный неоновый блик
      ctx.fillStyle = 'rgba(224, 170, 255, 0.35)';
      ctx.beginPath();
      ctx.arc(bx + cs / 2, by + cs / 2, cs * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Легкая ледяная рамка поля — видно, когда шары заморожены
  const frozen = freezeTimer > 0;
  if (frozen) {
    const pulse = 1 + Math.sin(animT * 6) * 0.1;
    ctx.save();
    ctx.strokeStyle = '#4fc3f7';
    ctx.shadowColor = '#00b8e6';
    ctx.shadowBlur = 12 + Math.sin(animT * 8) * 6;
    ctx.lineWidth = 3 * pulse;
    ctx.strokeRect(ox, oy, COLS * cs, ROWS * cs);
    ctx.restore();
  }
  if (trail.length > 1) {
    for (let i = 3; i >= 0; i--) {
      ctx.strokeStyle = `rgba(0,255,204,${0.04 + i * 0.07})`;
      ctx.lineWidth = 1 + i * 2.2;
      ctx.beginPath();
      ctx.moveTo(gx(trail[0].x) + cs / 2, gy(trail[0].y) + cs / 2);
      for (let j = 1; j < trail.length; j++)
        ctx.lineTo(gx(trail[j].x) + cs / 2, gy(trail[j].y) + cs / 2);
      ctx.stroke();
    }
  }
  for (const e of balls) {
    if (e.type === 'destroyer' && !frozen) {
      // Destroyer: ярко-оранжевый / янтарный, неоновый ореол, пульсирующее тёмное ядро
      const pulse = 1 + Math.sin(animT * 4) * 0.15;
      for (let i = 6; i >= 0; i--) {
        ctx.beginPath();
        ctx.arc(e.x, e.y, (e.r + i * 3) * pulse, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,140,0,${0.025 + i * 0.03})`;
        ctx.fill();
      }
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r * pulse, 0, Math.PI * 2);
      ctx.fillStyle = '#ff8c00'; ctx.fill();
      ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 2; ctx.stroke();
      // Тёмное ядро с пульсацией
      const core = 1 + Math.sin(animT * 7) * 0.25;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 0.38 * core, 0, Math.PI * 2);
      ctx.fillStyle = '#7a3b00'; ctx.fill();
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 0.16, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd700'; ctx.fill();
    } else {
      // Обычный красный шар (Destroyer во время заморозки рендерится ледяным, как остальные)
      for (let i = 3; i >= 0; i--) {
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r + i * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = frozen
          ? `rgba(90,180,255,${0.035 + i * 0.045})`
          : `rgba(255,60,60,${0.035 + i * 0.045})`;
        ctx.fill();
      }
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fillStyle = frozen ? '#bfe7ff' : '#f44'; ctx.fill();
      if (frozen) {
        ctx.strokeStyle = '#4fc3f7'; ctx.lineWidth = 1.5; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 0.45, 0, Math.PI * 2);
      ctx.fillStyle = frozen ? '#e9faff' : '#fca'; ctx.fill();
    }
  }
  // Искры Destroyer-а (оранжевая вспышка при разрушении клеток)
  for (const s of destroyerSparks) {
    const alpha = 1 - s.life / s.maxLife;
    ctx.fillStyle = `rgba(255,140,0,${alpha * 0.9})`;
    ctx.fillRect(s.x - 1.5, s.y - 1.5, 3, 3);
    ctx.fillStyle = `rgba(255,215,0,${alpha * 0.6})`;
    ctx.fillRect(s.x - 0.5, s.y - 0.5, 1, 1);
  }
  // Искра по периметру (с 15-го уровня)
  renderPerimeterSparks();
  const spx = gx(px) + cs / 2, spy = gy(py) + cs / 2;

  // ─── Пульсирующее кольцо-ореол вокруг игрока ───
  const now = performance.now() * 0.001; // секунды
  const pulse = 0.6 + Math.sin(now * 4) * 0.4; // плавная пульсация 0.2..1.0
  const haloR = cs * 1.15;
  ctx.save();
  ctx.globalAlpha = 0.30 * pulse;
  ctx.beginPath();
  ctx.arc(spx, spy, haloR, 0, Math.PI * 2);
  ctx.strokeStyle = '#00ffff';
  ctx.lineWidth = 2;
  ctx.shadowColor = '#00ffff';
  ctx.shadowBlur = 12;
  ctx.stroke();
  ctx.restore();

  // ─── Корабль игрока — крупный, белый, с неоновой обводкой и свечением ───
  ctx.save();
  ctx.translate(spx, spy);
  ctx.rotate(playerAngle);
  const sz = cs * 0.85; // радиус отрисовки чуть крупнее

  // Неоновое свечение корпуса
  ctx.shadowColor = '#00ffff';
  ctx.shadowBlur = 16;

  // Бирюзово-золотая градиентная обводка
  const grad = ctx.createLinearGradient(-sz, 0, sz, 0);
  grad.addColorStop(0, '#00ffff');   // бирюзовый
  grad.addColorStop(0.5, '#ffd700'); // золотой
  grad.addColorStop(1, '#00ffff');
  ctx.strokeStyle = grad;
  ctx.lineWidth = 2.5;

  // Ярко-белый корпус
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(sz, 0);
  ctx.lineTo(Math.cos(2.4) * sz * 0.65, Math.sin(2.4) * sz * 0.65);
  ctx.lineTo(Math.cos(-2.4) * sz * 0.65, Math.sin(-2.4) * sz * 0.65);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Яркое ядро в центре корабля
  ctx.beginPath();
  ctx.arc(sz * 0.35, 0, sz * 0.16, 0, Math.PI * 2);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff5b0';
  ctx.fill();

  ctx.restore();
  // ── Bonus Crystal ──
  if (bonusCrystal !== null && state === 'play') {
    const cx = gx(bonusCrystal.x) + cs / 2;
    const cy = gy(bonusCrystal.y) + cs / 2;
    const pulse = 1 + Math.sin(animT * 4) * 0.15;
    const r = cs * 0.35 * pulse;
    // Цвет/символ кристалла по типу: score — золото, life — розовый с сердечком, freeze — голубой со снежинкой
    let cR = 255, cG = 215, cB = 0;
    let crystalColor = '#ffd700';
    let crystalStroke = '#fff5b0';
    let crystalInner = 'rgba(255,255,200,0.8)';
    let crystalEmoji = '✦';
    if (bonusCrystal.type === 'life') {
      cR = 255; cG = 77; cB = 109;
      crystalColor = '#ff4d6d'; crystalStroke = '#ffb3c1'; crystalInner = 'rgba(255,200,215,0.9)';
      crystalEmoji = '❤';
    } else if (bonusCrystal.type === 'freeze') {
      cR = 79; cG = 195; cB = 247;
      crystalColor = '#4fc3f7'; crystalStroke = '#bfe7ff'; crystalInner = 'rgba(200,240,255,0.9)';
      crystalEmoji = '❄';
    }
    // Outer glow
    for (let i = 4; i >= 0; i--) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r - i * 3);
      ctx.lineTo(cx + r + i * 3, cy);
      ctx.lineTo(cx, cy + r + i * 3);
      ctx.lineTo(cx - r - i * 3, cy);
      ctx.closePath();
      ctx.fillStyle = `rgba(${cR},${cG},${cB},${0.04 + i * 0.04})`;
      ctx.fill();
    }
    // Diamond body
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r, cy);
    ctx.closePath();
    ctx.fillStyle = crystalColor;
    ctx.fill();
    ctx.strokeStyle = crystalStroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Inner sign (сердечко / снежинка)
    ctx.save();
    ctx.globalAlpha = 0.95;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `bold ${r * 0.95}px 'Segoe UI Emoji', 'Segoe UI', Arial, sans-serif`;
    ctx.fillStyle = crystalInner;
    ctx.fillText(crystalEmoji, cx, cy);
    ctx.restore();
  }
  // ── Floating texts ──
  for (const ft of floatingTexts) {
    const elapsed = animT - ft.startTime;
    if (elapsed > ft.duration) continue;
    const progress = elapsed / ft.duration; // 0 → 1
    const alpha = 1 - progress; // fade out
    const floatY = ft.y - 40 * progress; // float up
    const scale = ft.centered ? 1 + Math.sin(progress * Math.PI) * 0.15 : 1;
    // 1. Адаптивный базовый размер шрифта от ширины холста
    let fontSize = Math.max(14, Math.min(24, Math.floor(W * 0.055)));
    fontSize = Math.max(11, Math.min(24, Math.floor(fontSize * scale)));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `bold ${fontSize}px 'Segoe UI',Arial,sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // 2. Авто-подгонка ширины текста под экран (ctx.measureText)
    const maxTextWidth = W * 0.86;
    while (ctx.measureText(ft.text).width > maxTextWidth && fontSize > 11) {
      fontSize--;
      ctx.font = `bold ${fontSize}px 'Segoe UI',Arial,sans-serif`;
    }
    const textWidth = ctx.measureText(ft.text).width;
    // 3. Адаптивная тёмная подложка (textWidth + 24, fontSize + 16)
    ctx.fillStyle = 'rgba(10, 10, 10, 0.72)';
    ctx.fillRect(ft.x - textWidth / 2 - 12, floatY - fontSize / 2 - 8, textWidth + 24, fontSize + 16);
    if (ft.centered) {
      // Glow effect for centered texts (только текст, подложка без тени)
      ctx.shadowColor = ft.color;
      ctx.shadowBlur = 20;
    }
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, floatY);
    ctx.restore();
  }

  // ─── Баннер названия открытой фигуры (отдельная верхняя зона) ───
  if (levelCompleteBanner) {
    const elapsed = animT - levelCompleteBanner.startTime;
    if (elapsed < levelCompleteBanner.duration) {
      const alpha = 1 - elapsed / levelCompleteBanner.duration;
      const text = `ОТКРЫТО: ${levelCompleteBanner.name}!`;
      const bx = W / 2;
      const by = oy + 45; // верхняя зона игрового поля
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      // 1. Адаптивный базовый размер шрифта от ширины холста
      let fontSize = Math.max(14, Math.min(24, Math.floor(W * 0.055)));
      ctx.font = `bold ${fontSize}px 'Segoe UI', Arial, sans-serif`;
      // 2. Авто-подгонка ширины текста под экран (ctx.measureText)
      const maxTextWidth = W * 0.86;
      while (ctx.measureText(text).width > maxTextWidth && fontSize > 11) {
        fontSize--;
        ctx.font = `bold ${fontSize}px 'Segoe UI', Arial, sans-serif`;
      }
      const m = ctx.measureText(text);
      // 3. Адаптивная тёмная подложка (textWidth + 24, fontSize + 16)
      const padX = 12, padY = 8;
      ctx.fillStyle = 'rgba(10, 10, 10, 0.72)';
      ctx.fillRect(bx - m.width / 2 - padX, by - fontSize / 2 - padY, m.width + padX * 2, fontSize + padY * 2);
      ctx.shadowColor = '#0f0';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#0f0';
      ctx.fillText(text, bx, by);
      ctx.restore();
      // Третья строка — звёзды уровня: крупный золотой шрифт, шаг 42px от верхней плашки
      const earned = levelCompleteBanner.stars || 0;
      const starsMsg = '★'.repeat(earned) + '☆'.repeat(3 - earned);
      const sSize = Math.max(20, Math.min(44, Math.floor(W * 0.10)));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `bold ${sSize}px 'Segoe UI Emoji','Segoe UI',Arial,sans-serif`;
      ctx.fillStyle = '#ffd700';
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 14;
      ctx.fillText(starsMsg, bx, oy + 129);
      ctx.restore();
    }
  }

  // ── Вспышка неоном при открытии силуэта ──
  if (levelFlash > 0) {
    const pulse = Math.abs(Math.sin(animT * 18));
    const pal = getNeonPalette(level);
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (!silhouetteMask[y][x]) continue;
        ctx.save();
        ctx.shadowColor = pal[0];
        ctx.shadowBlur = 15 + pulse * 25;
        ctx.strokeStyle = pal[2];
        ctx.lineWidth = 3;
        ctx.strokeRect(gx(x) + 1, gy(y) + 1, cs - 2, cs - 2);
        ctx.restore();
      }
    }
  }
}
// ─── Pause / Resume ────────────────────────────────
function togglePause() {
  if (state !== 'play') return;
  isPaused = !isPaused;
  document.getElementById('pause-screen').style.display = isPaused ? 'flex' : 'none';
}

// ─── Сетка уровней ──────────────────────────────────
function renderLevels() {
  const gridEl = document.getElementById('levels-grid');
  if (!gridEl) return;
  gridEl.innerHTML = '';
  const count = Math.max(shapes.length, maxUnlockedLevel);
  for (let l = 1; l <= count; l++) {
    const btn = document.createElement('button');
    btn.className = 'level-btn';
    btn.type = 'button';
    const unlocked = l <= maxUnlockedLevel;
    const completed = l < maxUnlockedLevel;
    const name = shapes && shapes.length ? shapes[(l - 1) % shapes.length].name : 'Уровень ' + l;
    if (!unlocked) {
      btn.classList.add('locked');
      btn.disabled = true;
      btn.innerHTML = '<span class="level-lock">🔒</span><span class="level-name">Ур. ' + l + '</span>';
    } else {
      if (completed) btn.classList.add('done');
      if (l === maxUnlockedLevel) btn.classList.add('current');
      const earned = levelStars[l] || 0;
      let starsHtml = '';
      for (let s = 1; s <= 3; s++) {
        starsHtml += s <= earned
          ? '<span class="star-full">★</span>'
          : '<span class="star-empty">☆</span>';
      }
      btn.innerHTML = '<span class="level-num">' + l + '</span><span class="level-name">' + name + '</span><span class="level-stars">' + starsHtml + '</span>';
      btn.addEventListener('click', (function(lv) {
        return function() {
          closeLevels();
          currentLevel = lv;
          startGame(lv);
        };
      })(l));
    }
    gridEl.appendChild(btn);
  }
  const hint = document.getElementById('levels-hint');
  if (hint) hint.textContent = 'Открыто уровней: ' + maxUnlockedLevel;
}

function openLevels() {
  renderLevels();
  document.getElementById('start-screen').style.display = 'none';
  document.getElementById('levels-screen').style.display = 'flex';
}

function closeLevels() {
  document.getElementById('levels-screen').style.display = 'none';
  document.getElementById('start-screen').style.display = 'flex';
}

// ─── Пропуск уровня за рекламу ──────────────────────
function showSkipAd() {
  if (state !== 'over') return;
  try {
    if (typeof vkBridge !== 'undefined' && vkBridge.send) {
      isPaused = true;
      vkBridge.send('VKWebAppShowNativeAds', { ad_format: 'reward' })
        .then(data => {
          isPaused = false;
          if (data && data.result) applySkipLevel();
        })
        .catch(() => { isPaused = false; });
    } else {
      // Локальное тестовое срабатывание rewarded-рекламы
      isPaused = true;
      setTimeout(() => {
        isPaused = false;
        applySkipLevel();
      }, 800);
    }
  } catch (e) { isPaused = false; }
}

function applySkipLevel() {
  const next = currentLevel + 1;
  if (next > maxUnlockedLevel) maxUnlockedLevel = next;
  currentLevel = next;
  saveProgress();
  document.getElementById('go-screen').style.display = 'none';
  startGame(currentLevel);
}

// ─── Input ──────────────────────────────────────────
function bindUI() {
  document.addEventListener('keydown', e => {
    const k = e.key;
    if (k === 'ArrowUp' || k === 'Up')    { e.preventDefault(); if (state === 'play') move(0, -1); }
    else if (k === 'ArrowDown' || k === 'Down') { e.preventDefault(); if (state === 'play') move(0, 1); }
    else if (k === 'ArrowLeft' || k === 'Left') { e.preventDefault(); if (state === 'play') move(-1, 0); }
    else if (k === 'ArrowRight' || k === 'Right'){ e.preventDefault(); if (state === 'play') move(1, 0); }
    else if (k === 'Escape' || k === 'p' || k === 'P') { e.preventDefault(); togglePause(); }
    else if (k === ' ' && state === 'start') { e.preventDefault(); startGame(maxUnlockedLevel); }
  });
  document.getElementById('start-btn').addEventListener('click', () => startGame(maxUnlockedLevel));
  document.getElementById('levels-btn').addEventListener('click', openLevels);
  document.getElementById('levels-close').addEventListener('click', closeLevels);
  document.getElementById('restart-btn').addEventListener('click', () => {
    // Показываем interstitial рекламу, но не чаще 1 раза в 2 минуты
    showInterstitialAd();
    score = 0; // очки за уровень обнуляются, прогресс кампании сохраняется
    startGame(currentLevel);
  });
  document.getElementById('skip-btn').addEventListener('click', showSkipAd);
  const soundBtnEl = document.getElementById('sound-btn');
  if (soundBtnEl) {
    soundBtnEl.addEventListener('click', () => {
      soundOn = !soundOn;
      soundBtnEl.textContent = soundOn ? '🔊' : '🔇';
    });
  }
  const returnBtnEl = document.getElementById('return-btn');
  if (returnBtnEl) {
    returnBtnEl.addEventListener('click', returnToEdge);
  }
  // Кнопки VK
  document.getElementById('leaderboard-btn').addEventListener('click', showLeaderboard);
  document.getElementById('share-btn').addEventListener('click', showShare);
  document.getElementById('reward-btn').addEventListener('click', showRewardedAd);
  const homeBtnEl = document.getElementById('home-btn');
  if (homeBtnEl) {
    homeBtnEl.addEventListener('click', showHome);
  }
  const pauseBtnEl = document.getElementById('pause-btn');
  if (pauseBtnEl) {
    pauseBtnEl.addEventListener('click', togglePause);
  }
  document.getElementById('pause-resume-btn').addEventListener('click', togglePause);
  document.getElementById('pause-menu-btn').addEventListener('click', () => {
    showHome();
    document.getElementById('pause-screen').style.display = 'none';
  });
  document.getElementById('x2-btn').addEventListener('click', showX2ScoreAd);
document.getElementById('invite-btn').addEventListener('click', inviteFriend);

  // ── Новые кнопки верхней панели HUD ──
  // Первая кнопка слева: Рестарт текущего уровня (жёсткая привязка)
  document.getElementById('btn-level-restart').onclick = () => {
    score = 0; // очки за уровень обнуляются
    startGame(currentLevel); // реальная функция перезапуска текущего уровня в коде
    const btn = document.getElementById('btn-level-restart');
    if (btn) btn.blur(); // убрать фокус, чтобы клавиши не срабатывали повторно
  };
  document.getElementById('hud-pause').addEventListener('click', togglePause);
  document.getElementById('hud-home').addEventListener('click', showHome);
  document.getElementById('hud-sound').addEventListener('click', () => {
    soundOn = !soundOn;
    document.getElementById('hud-sound').textContent = soundOn ? '🔊' : '🔇';
  });

  // ── Улучшенное сенсорное управление (Touch Follow) ──
  let tx = 0, ty = 0, ta = false;

  cvs.addEventListener('touchstart', e => {
    if (state !== 'play') return;
    e.preventDefault();
    const t = e.touches[0];
    tx = t.clientX;
    ty = t.clientY;
    ta = true;
  }, { passive: false });

  cvs.addEventListener('touchmove', e => {
    e.preventDefault();
    if (!ta || state !== 'play') return;
    const t = e.touches[0];
    const dx = t.clientX - tx;
    const dy = t.clientY - ty;
    const dist = Math.hypot(dx, dy);
    // Минимальный порог сдвига — 15px
    if (dist >= 15) {
      // Определяем основное направление
      if (Math.abs(dx) > Math.abs(dy)) {
        move(dx > 0 ? 1 : -1, 0);
      } else {
        move(0, dy > 0 ? 1 : -1);
      }
      // Обновляем опорную точку, чтобы можно было поворачивать не отрывая палец
      tx = t.clientX;
      ty = t.clientY;
    }
  }, { passive: false });

  cvs.addEventListener('touchend', e => {
    e.preventDefault();
    ta = false;
  }, { passive: false });

  cvs.addEventListener('touchcancel', e => {
    ta = false;
  }, { passive: false });
}

function startGame(startLevel) {
  isPaused = false;
  document.getElementById('pause-screen').style.display = 'none';
  const lvl = Math.max(1, startLevel && Number.isFinite(startLevel) ? startLevel : (currentLevel || maxUnlockedLevel || 1));
  lives = MAX_LIVES; score = 0; level = lvl; currentLevel = lvl;
  // Сброс площади прошлого уровня только при новой игре с 1-го уровня
  if (lvl === 1) prevSilhouetteCells = 0;
  adRewardUsed = false; // сбрасываем флаг на новую игру
  x2AdUsed = false;     // сбрасываем флаг x2
  // Показываем кнопку x2 (она могла быть скрыта после использования)
  document.getElementById('x2-btn').style.display = '';
  buildGrid(); px = 0; py = 0; trail = []; drawing = false;
  buildSilhouetteMask(); // маска текущего уровня
  bonusCrystal = null; crystalTimer = 0; // сброс кристалла
  freezeTimer = 0; // сброс заморозки
  levelTime = 0; // сброс таймера уровня
  newRecordShown = false; floatingTexts = []; levelCompleteBanner = null;
  spawnBalls(); state = 'play'; updateHUD();
  document.getElementById('start-screen').style.display = 'none';
  document.getElementById('go-screen').style.display  = 'none';
}

// ─── Window resize ─────────────────────────────────
function onResize() {
  const oldCols = COLS, oldRows = ROWS;
  // Используем innerWidth/innerHeight для определения ориентации
  const isPortrait = window.innerHeight > window.innerWidth;
  if (isPortrait) {
    COLS = 22; ROWS = 38;
  } else {
    COLS = 40; ROWS = 28;
  }
  cvs.width = window.innerWidth;
  cvs.height = window.innerHeight;
  calcLayout();
  if (COLS !== oldCols || ROWS !== oldRows || grid.length === 0) {
    buildGrid(); px = 0; py = 0; trail = []; drawing = false;
    buildSilhouetteMask();
    spawnBalls(); updateHUD();
  }
}

// ─── Main loop ─────────────────────────────────────
function loop(now) {
  const dt = lastT ? Math.min((now - lastT) / 1000, 0.05) : 0.016;
  lastT = now; animT += dt;
  if (state === 'play' && !isPaused) {
    levelTime += dt; // таймер уровня: только во время игры и без паузы
    tickBalls(dt); checkHit();
    updateDestroyerSparks(dt);
    tickPerimeterSparks(dt);
    checkPerimeterSparksHit();
    // Обновление таймера кристалла
    crystalTimer += dt;
    if (crystalTimer >= CRYSTAL_INTERVAL) {
      crystalTimer = 0;
      spawnBonusCrystal();
    }
    // Кристалл живёт CRYSTAL_LIFETIME секунд
    if (bonusCrystal !== null && (animT - bonusCrystal.spawnTime) > CRYSTAL_LIFETIME) {
      bonusCrystal = null;
    }
    // Таймер заморозки шаров
    if (freezeTimer > 0) freezeTimer = Math.max(0, freezeTimer - dt);
    // Вспышка завершения уровня — отсчёт 1.2 сек, затем следующий уровень
    if (levelFlash > 0) {
      levelFlash -= dt;
      if (levelFlash <= 0) {
        levelFlash = 0;
        levelUp();
      }
    }
  }
  updateFloatingTexts();
  render();
  requestAnimationFrame(loop);
}

// ─── Init ──────────────────────────────────────────
(function init() {
  cvs = document.getElementById('gc');
  ctx = cvs.getContext('2d');
  shadowCanvas = document.createElement('canvas');
  shadowCtx = shadowCanvas.getContext('2d', { willReadFrequently: true });
  for (let i = 0; i < 120; i++)
    stars.push({ x: Math.random(), y: Math.random(), z: 0.5 + Math.random() * 2, p: Math.random() * 6.28 });
  initAudio(); initVK(); loadProgress(); onResize();
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);
  // Пауза при сворачивании вкладки
  document.addEventListener('visibilitychange', onVisibilityChange);
  document.addEventListener('webkitvisibilitychange', onVisibilityChange);
  buildGrid(); px = 0; py = 0;
  buildSilhouetteMask();
  spawnBalls(); updateHUD(); bindUI();
  requestAnimationFrame(loop);
})();

