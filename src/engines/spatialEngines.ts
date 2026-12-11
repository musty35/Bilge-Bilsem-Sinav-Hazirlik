import { COLOR_KEYS, finalizeOptions, PALETTE, SeededRNG } from '../core/constants';
import type { ColorKey, CubeNetCell, DifficultyTier, GeoShape, PaperHoleSpec, Question, VisualSpec } from '../types/bilsem';

const NET_SHAPES: GeoShape[] = ['circle', 'square', 'triangle', 'star', 'diamond', 'cross'];

// ==========================================
// 5. 3B İZOMETRİK KÜP SAYMA (Monoton / Gizli Boşluksuz)
// ==========================================
export function generateCubeCountQuestion(difficulty: DifficultyTier, seed: number, optionCount: 4 | 5): Question {
  const rng = new SeededRNG(seed);
  const n = 3;
  const maxH = difficulty === 1 ? 2 : difficulty === 2 ? 3 : 4;
  const color = rng.pick(COLOR_KEYS);

  // Monoton yükseklik matrisi: arkadan öne ve soldan sağa azalmayan değil, arkadakiler >= öndekiler
  // Böylece hiçbir küp arkadaki yüksek bir kule tarafından gizlenmez!
  const heights: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const limR = r > 0 ? heights[r - 1][c] : maxH;
      const limC = c > 0 ? heights[r][c - 1] : maxH;
      const upper = Math.min(limR, limC);
      heights[r][c] = r === 0 && c === 0 ? rng.int(Math.max(2, maxH - 1), maxH) : rng.int(0, upper);
    }
  }
  // En az 4 küp olsun
  if (heights.flat().reduce((a, b) => a + b, 0) < 5) {
    heights[0][0] = 2;
    heights[0][1] = 2;
    heights[1][0] = 1;
  }

  const total = heights.flat().reduce((a, b) => a + b, 0);
  const nonZeroCols = heights.flat().filter((h) => h > 0).length;
  const layerCounts = Array.from({ length: maxH }, (_, z) =>
    heights.flat().filter((h) => h > z).length
  ).filter((c) => c > 0);

  // Yakın çeldiriciler: ±1, ±2 ve "sadece taban/görünen sütun" tuzağı
  const candNums = [total - 1, total + 1, total - 2, total + 2, nonZeroCols, total - 3].filter(
    (x) => x > 1 && x !== total
  );

  const { options, correctIndex, optionKeys } = finalizeOptions<VisualSpec>(
    rng,
    { kind: 'text', text: `${total} Küp`, accent: color },
    candNums.map((nVal) => ({ kind: 'text', text: `${nVal} Küp`, accent: color })),
    (k) => ({ kind: 'text', text: `${total + k + 3} Küp`, accent: color }),
    optionCount
  );

  return {
    id: `cubecount_${seed}`,
    signature: `cc_${heights.flat().join('')}`,
    category: 'cubeCount',
    difficulty,
    prompt: 'Şekildeki üç boyutlu yapı toplam kaç birim küpten oluşmaktadır? (Altta kalan destek küpleri unutmayın.)',
    stem: { kind: 'isoCubes', heights, color },
    options,
    correctIndex,
    optionKeys,
    explanation: `Yapıyı katman katman saydığımızda (alttan üste: ${layerCounts.join(' + ')}) toplam ${total} birim küp vardır.`,
    steps: [
      { title: '1. Katman katman say', detail: `Alttan üste katmanlardaki küp sayıları: ${layerCounts.map((c, i) => `${i + 1}. kat = ${c}`).join(', ')}.` },
      { title: '2. Hepsini topla', detail: `${layerCounts.join(' + ')} = ${total} küp.` },
    ],
  };
}

// ==========================================
// 6. 3B KÜP ÜSTTEN GÖRÜNÜM (2B Projeksiyon)
// ==========================================
export function generateCubeViewQuestion(difficulty: DifficultyTier, seed: number, optionCount: 4 | 5): Question {
  const rng = new SeededRNG(seed);
  const n = 3;
  const palette = rng.sample(COLOR_KEYS, difficulty === 1 ? 3 : 4);

  // 3x3 izometrik renkli küpler; üstten bakınca her (r,c) hücresinde en üstteki küpün rengi görünür!
  const heights: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  const topGrid: Array<Array<ColorKey | null>> = Array.from({ length: n }, () => Array(n).fill(null));
  const colored: Array<{ r: number; c: number; z: number; color: ColorKey }> = [];

  const filledCells = rng.sample([0, 1, 2, 3, 4, 5, 6, 7, 8], difficulty === 1 ? 5 : difficulty === 2 ? 6 : 7);
  for (const idx of filledCells) {
    const r = Math.floor(idx / 3);
    const c = idx % 3;
    const h = rng.int(1, difficulty === 1 ? 1 : 2);
    heights[r][c] = h;
    for (let z = 0; z < h; z++) {
      const col = rng.pick(palette);
      colored.push({ r, c, z, color: col });
      if (z === h - 1) topGrid[r][c] = col;
    }
  }

  const mirrorH = (g: Array<Array<ColorKey | null>>) => g.map((row) => [...row].reverse());
  const mirrorV = (g: Array<Array<ColorKey | null>>) => [...g].reverse().map((row) => [...row]);
  const rotate90 = (g: Array<Array<ColorKey | null>>) =>
    Array.from({ length: n }, (_, r) => Array.from({ length: n }, (__, c) => g[n - 1 - c][r]));
  const swapTwo = (g: Array<Array<ColorKey | null>>) => {
    const copy = g.map((r) => [...r]);
    const nonNull: Array<[number, number]> = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (copy[r][c]) nonNull.push([r, c]);
    if (nonNull.length >= 2) {
      const [[r1, c1], [r2, c2]] = rng.sample(nonNull, 2);
      if (copy[r1][c1] !== copy[r2][c2]) {
        const tmp = copy[r1][c1];
        copy[r1][c1] = copy[r2][c2];
        copy[r2][c2] = tmp;
      } else {
        copy[r1][c1] = palette.find((p) => p !== copy[r1][c1]) ?? palette[0];
      }
    }
    return copy;
  };

  const near: VisualSpec[] = [
    { kind: 'projGrid', grid: mirrorH(topGrid) },
    { kind: 'projGrid', grid: rotate90(topGrid) },
    { kind: 'projGrid', grid: mirrorV(topGrid) },
    { kind: 'projGrid', grid: swapTwo(topGrid) },
    { kind: 'projGrid', grid: rotate90(rotate90(topGrid)) },
  ];

  const { options, correctIndex, optionKeys } = finalizeOptions<VisualSpec>(
    rng,
    { kind: 'projGrid', grid: topGrid },
    near,
    () => ({ kind: 'projGrid', grid: swapTwo(topGrid) }),
    optionCount
  );

  return {
    id: `cubeview_${seed}`,
    signature: `cv_${JSON.stringify(topGrid)}`,
    category: 'cubeView',
    difficulty,
    prompt: 'Renkli 3B küplere kırmızı ok yönünden (TAM ÜSTTEN) bakıldığında hangi görünüm elde edilir?',
    stem: { kind: 'isoCubes', heights, colored, arrow: 'top' },
    options,
    correctIndex,
    optionKeys,
    explanation: 'Üstten bakıldığında her sütunun yalnızca en üstündeki küpün rengi görünür; boş yerler beyaz kalır.',
    steps: [
      { title: '1. Köşe renklerini sabitle', detail: 'En arka-sol ve en ön-sağ köşedeki küplerin üst rengini kontrol ederek dönük şıkları ele.' },
      { title: '2. Boş karelerin yerini doğrula', detail: 'Küp olmayan hücreler tabloda beyaz görünür.' },
    ],
  };
}

// ==========================================
// 7. KÜP AÇINIMI & KARŞI YÜZ (Gerçek Küp Topolojileri)
// ==========================================
// Her açınımda 6 hücre (r,c) ve kesin karşı yüz çiftleri [i, j]
const CUBE_NETS: Array<{ coords: Array<[number, number]>; opposites: Array<[number, number]> }> = [
  // Klasik Haç (1-4-1)
  { coords: [[0, 1], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1]], opposites: [[0, 5], [1, 3], [2, 4]] },
  // T tipi (1-4-1 kayık)
  { coords: [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [2, 2]], opposites: [[0, 5], [1, 3], [2, 4]] },
  // Z tipi (2-2-2 merdiven)
  { coords: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]], opposites: [[0, 3], [1, 4], [2, 5]] },
  // 2-3-1 tipi
  { coords: [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 2]], opposites: [[0, 3], [1, 5], [2, 4]] },
];

export function generateCubeNetQuestion(difficulty: DifficultyTier, seed: number, optionCount: 4 | 5): Question {
  const rng = new SeededRNG(seed);
  const netPool = difficulty === 1 ? CUBE_NETS.slice(0, 2) : CUBE_NETS;
  const net = rng.pick(netPool);
  const shapes = rng.shuffle(NET_SHAPES);
  const colors = rng.shuffle(COLOR_KEYS);

  const cells: CubeNetCell[] = net.coords.map(([r, c], i) => ({
    r,
    c,
    symbol: shapes[i],
    color: colors[i],
  }));

  const pair = rng.pick(net.opposites);
  const flip = rng.next() < 0.5;
  const askIdx = flip ? pair[0] : pair[1];
  const oppIdx = flip ? pair[1] : pair[0];
  const answerCell = cells[oppIdx];

  // Yakın çeldiriciler: AYNI küp açınımındaki komşu yüzler! (Alakasız şekil yok!)
  const otherFaceIndices = [0, 1, 2, 3, 4, 5].filter((i) => i !== askIdx && i !== oppIdx);
  const near: VisualSpec[] = rng.shuffle(otherFaceIndices).map((i) => ({
    kind: 'glyph',
    glyph: { shape: cells[i].symbol, color: cells[i].color, fill: 'solid' },
  }));

  const { options, correctIndex, optionKeys } = finalizeOptions<VisualSpec>(
    rng,
    { kind: 'glyph', glyph: { shape: answerCell.symbol, color: answerCell.color, fill: 'solid' } },
    near,
    (k) => ({ kind: 'glyph', glyph: { shape: NET_SHAPES[k % 6], color: COLOR_KEYS[k % 6], fill: 'solid' } }),
    optionCount
  );

  return {
    id: `cubenet_${seed}`,
    signature: `cn_${net.coords.length}_${askIdx}_${answerCell.symbol}_${answerCell.color}`,
    category: 'cubeNet',
    difficulty,
    prompt: 'Açık hâli verilen bu küp katlandığında, sarı çerçeveli yüzün TAM KARŞISINA hangi şekil gelir?',
    stem: { kind: 'cubeNet', cells, highlightIdx: askIdx, askOpposite: true },
    options,
    correctIndex,
    optionKeys,
    explanation: `Bu açınım katlandığında işaretli yüzün komşuları yan duvarları oluşturur; tam karşısına ${PALETTE[answerCell.color].name.toLowerCase()} şekil gelir.`,
    steps: [
      { title: '1. Komşu yüzleri ele', detail: 'İşaretli kareye kenardan doğrudan değen tüm yüzler yan yüz olur, karşıya gelemez.' },
      { title: '2. Bir kare atlama kuralı', detail: 'Düz sırada arada 1 kare bırakılarak atlanan yüz (veya Z-katlamasındaki zıt uç) karşı yüzdür.' },
    ],
  };
}

// ==========================================
// 8. AYNA & SU YANSIMASI (180° Dönüş Tuzaklı!)
// ==========================================
export function generateSymmetryQuestion(difficulty: DifficultyTier, seed: number, optionCount: 4 | 5): Question {
  const rng = new SeededRNG(seed);
  const size = difficulty === 3 ? 5 : 4;
  const axis: 'vertical' | 'horizontal' = rng.next() < 0.65 ? 'vertical' : 'horizontal';
  const cols = rng.sample(COLOR_KEYS, difficulty === 1 ? 2 : 3);

  const makeAsymmetricGrid = (): Array<Array<ColorKey | null>> => {
    for (let tries = 0; tries < 25; tries++) {
      const g: Array<Array<ColorKey | null>> = Array.from({ length: size }, () => Array(size).fill(null));
      const count = difficulty === 1 ? 5 : difficulty === 2 ? 7 : 9;
      const picks = rng.sample(Array.from({ length: size * size }, (_, i) => i), count);
      for (const idx of picks) {
        g[Math.floor(idx / size)][idx % size] = rng.pick(cols);
      }
      const ref = reflect(g, axis);
      const rot = rotate180(g);
      // Asimetrik olsun ki ayna yansıması != orijinal ve != 180° dönüş!
      if (JSON.stringify(ref) !== JSON.stringify(g) && JSON.stringify(ref) !== JSON.stringify(rot)) {
        return g;
      }
    }
    const fallback: Array<Array<ColorKey | null>> = Array.from({ length: size }, () => Array(size).fill(null));
    fallback[0][0] = cols[0];
    fallback[0][1] = cols[0];
    fallback[1][0] = cols[1];
    fallback[2][size - 1] = cols[1];
    return fallback;
  };

  const reflect = (g: Array<Array<ColorKey | null>>, ax: 'vertical' | 'horizontal') =>
    ax === 'vertical' ? g.map((row) => [...row].reverse()) : [...g].reverse().map((row) => [...row]);

  const rotate180 = (g: Array<Array<ColorKey | null>>) => [...g].reverse().map((row) => [...row].reverse());

  const mutateOne = (g: Array<Array<ColorKey | null>>) => {
    const copy = g.map((r) => [...r]);
    const filled: Array<[number, number]> = [];
    const empty: Array<[number, number]> = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (copy[r][c]) filled.push([r, c]);
        else empty.push([r, c]);
      }
    }
    if (filled.length && empty.length) {
      const [fr, fc] = rng.pick(filled);
      const [er, ec] = rng.pick(empty);
      copy[er][ec] = copy[fr][fc];
      copy[fr][fc] = null;
    }
    return copy;
  };

  const orig = makeAsymmetricGrid();
  const ans = reflect(orig, axis);

  // Yakın çeldiriciler: 180° dönük (en yaygın hata!), aynalanmamış kopya, ters eksen yansıma, 1 kare kayık!
  const near: VisualSpec[] = [
    { kind: 'miniGrid', size, cells: rotate180(orig) },
    { kind: 'miniGrid', size, cells: orig },
    { kind: 'miniGrid', size, cells: reflect(orig, axis === 'vertical' ? 'horizontal' : 'vertical') },
    { kind: 'miniGrid', size, cells: mutateOne(ans) },
    { kind: 'miniGrid', size, cells: mutateOne(ans) },
  ];

  const { options, correctIndex, optionKeys } = finalizeOptions<VisualSpec>(
    rng,
    { kind: 'miniGrid', size, cells: ans },
    near,
    () => ({ kind: 'miniGrid', size, cells: mutateOne(ans) }),
    optionCount
  );

  return {
    id: `symmetry_${seed}`,
    signature: `sym_${axis}_${JSON.stringify(ans)}`,
    category: 'symmetry',
    difficulty,
    prompt:
      axis === 'vertical'
        ? 'Kırmızı kesikli ayna çizgisine göre şeklin DOĞRU ayna yansıması hangisidir?'
        : 'Kırmızı kesikli su/ayna çizgisine göre şeklin DOĞRU yansıması hangisidir?',
    stem: { kind: 'symBoard', size, cells: orig, axis },
    options,
    correctIndex,
    optionKeys,
    explanation:
      axis === 'vertical'
        ? 'Dikey aynada sağdaki kareler sola, soldaki kareler sağa geçer; yukarı-aşağı sırası değişmez.'
        : 'Yatay aynada üstteki kareler alta, alttaki kareler üste geçer; sağ-sol sırası değişmez.',
    steps: [
      { title: '1. Çizgiye en yakın kareye bak', detail: 'Ayna çizgisine bitişik olan renkli kare, yansımada da çizgiye bitişik kalmalıdır.' },
      { title: '2. 180° dönük tuzağı ele', detail: 'Hem sağ-sol hem üst-alt ters dönmüş şık ayna değil, döndürmedir.' },
    ],
  };
}

// ==========================================
// 9. KAĞIT KATLAMA & DELİK AÇMA (Matematiksel Açılım)
// ==========================================
export function generatePaperFoldQuestion(difficulty: DifficultyTier, seed: number, optionCount: 4 | 5): Question {
  const rng = new SeededRNG(seed);
  const twoFolds = difficulty >= 2;
  const folds: Array<'horizontal' | 'vertical'> = twoFolds
    ? ['vertical', 'horizontal']
    : [rng.next() < 0.5 ? 'vertical' : 'horizontal'];

  const holeShapes: Array<PaperHoleSpec['shape']> = ['circle', 'square', 'triangle', 'diamond'];
  const hShape = rng.pick(holeShapes);
  const hShape2 = rng.pick(holeShapes.filter((s) => s !== hShape));

  // Delikler katlı bölge içinde (x in 0.12..0.38, y in 0.12..0.38 if twoFolds)
  const baseHoles: PaperHoleSpec[] = [];
  if (twoFolds) {
    const x1 = rng.pick([0.15, 0.28, 0.38]);
    const y1 = rng.pick([0.15, 0.28, 0.38]);
    baseHoles.push({ x: x1, y: y1, shape: hShape });
    if (difficulty === 3) {
      const x2 = x1 === 0.15 ? 0.36 : 0.16;
      const y2 = y1 === 0.15 ? 0.36 : 0.16;
      baseHoles.push({ x: x2, y: y2, shape: hShape2 });
    }
  } else if (folds[0] === 'vertical') {
    baseHoles.push({ x: rng.pick([0.16, 0.34]), y: rng.pick([0.22, 0.5, 0.78]), shape: hShape });
    baseHoles.push({ x: rng.pick([0.22, 0.38]), y: rng.pick([0.28, 0.72]), shape: hShape2 });
  } else {
    baseHoles.push({ x: rng.pick([0.22, 0.5, 0.78]), y: rng.pick([0.16, 0.34]), shape: hShape });
    baseHoles.push({ x: rng.pick([0.28, 0.72]), y: rng.pick([0.22, 0.38]), shape: hShape2 });
  }

  // Kesin matematiksel açılım (unfold)
  const unfold = (holes: PaperHoleSpec[], fList: Array<'horizontal' | 'vertical'>): PaperHoleSpec[] => {
    let cur = [...holes];
    for (const f of fList) {
      if (f === 'vertical') {
        cur = [...cur, ...cur.map((h) => ({ ...h, x: Number((1 - h.x).toFixed(2)) }))];
      } else {
        cur = [...cur, ...cur.map((h) => ({ ...h, y: Number((1 - h.y).toFixed(2)) }))];
      }
    }
    return cur;
  };

  // Klasik çocuk hatası: Aynalamak yerine ötelemek (translate)!
  const wrongTranslate = (holes: PaperHoleSpec[], fList: Array<'horizontal' | 'vertical'>): PaperHoleSpec[] => {
    let cur = [...holes];
    for (const f of fList) {
      if (f === 'vertical') {
        cur = [...cur, ...cur.map((h) => ({ ...h, x: Number((h.x + 0.5).toFixed(2)) }))];
      } else {
        cur = [...cur, ...cur.map((h) => ({ ...h, y: Number((h.y + 0.5).toFixed(2)) }))];
      }
    }
    return cur;
  };

  const correctHoles = unfold(baseHoles, folds);
  const creaseX = folds.includes('vertical');
  const creaseY = folds.includes('horizontal');

  const mk = (holes: PaperHoleSpec[]): VisualSpec => ({ kind: 'paperUnfolded', holes, creaseX, creaseY });

  const near: VisualSpec[] = [
    // Tuzak 1: Öteleme hatası (aynalama değil!)
    mk(wrongTranslate(baseHoles, folds)),
    // Tuzak 2: Sadece 1 kez açılmış (eksik simetri!)
    mk(unfold(baseHoles, [folds[0]])),
    // Tuzak 3: Yanlış eksene açılmış!
    mk(unfold(baseHoles, [folds[0] === 'vertical' ? 'horizontal' : 'vertical'])),
    // Tuzak 4: Delikler merkeze/köşeye kaymış!
    mk(unfold(baseHoles.map((h) => ({ ...h, x: Number((0.5 - h.x).toFixed(2)) })), folds)),
    // Tuzak 5: Bir delik eksik
    mk(correctHoles.slice(0, Math.max(1, correctHoles.length - 1))),
  ];

  const { options, correctIndex, optionKeys } = finalizeOptions<VisualSpec>(
    rng,
    mk(correctHoles),
    near,
    (k) => mk(unfold(baseHoles.map((h) => ({ ...h, x: Number(((h.x + 0.08 * (k + 1)) % 0.42 + 0.06).toFixed(2)) })), folds)),
    optionCount
  );

  return {
    id: `paperfold_${seed}`,
    signature: `pf_${folds.join('_')}_${JSON.stringify(baseHoles)}`,
    category: 'paperFold',
    difficulty,
    prompt: 'Kare kağıt gösterildiği gibi katlanıp delik açılıyor. Kağıt tamamen açıldığında hangisi görünür?',
    stem: { kind: 'paperFoldPrompt', folds, holes: baseHoles },
    options,
    correctIndex,
    optionKeys,
    explanation: `Kağıt ${twoFolds ? 'iki kez katlandığı için her delik 4 katına çıkar ve' : 'ortadan katlandığı için her delik 2 katına çıkar ve'} kat çizgilerine göre ayna görüntüsü oluşturur.`,
    steps: [
      { title: '1. Toplam delik sayısını bul', detail: `${baseHoles.length} delik açıldı; ${twoFolds ? '4 kat kağıt olduğu için toplam ' + correctHoles.length : '2 kat kağıt olduğu için toplam ' + correctHoles.length} delik olmalı.` },
      { title: '2. Kat çizgisine uzaklığı kontrol et', detail: 'Kat çizgisine yakın delikler açıldığında da orta çizgiye yakın, kenara yakın olanlar kenarda kalır.' },
    ],
  };
}
