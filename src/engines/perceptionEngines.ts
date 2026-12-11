import { COLOR_KEYS, finalizeOptions, PALETTE, SeededRNG } from '../core/constants';
import type { ColorKey, DifficultyTier, GeoShape, GlyphSpec, MosaicSpec, Question, ShadowPartSpec, VisualSpec } from '../types/bilsem';

const SHADOW_SHAPES: GeoShape[] = ['triangle', 'arrow', 'flag', 'Lshape', 'halfCircle', 'crescent', 'pentagon', 'star', 'trapezoid'];
const MEM_SHAPES: GeoShape[] = ['circle', 'square', 'triangle', 'star', 'diamond', 'hexagon', 'arrow', 'cross'];

// ==========================================
// 10. EKSİK PARÇA / DESEN TAMAMLAMA
// ==========================================
export function generateMissingPieceQuestion(difficulty: DifficultyTier, seed: number, optionCount: 4 | 5): Question {
  const rng = new SeededRNG(seed);
  const patterns: Array<MosaicSpec['pattern']> = ['stripes', 'checker', 'rings', 'triangles', 'diamonds', 'labyrinth'];
  const pattern = rng.pick(patterns);
  const cols = rng.sample(COLOR_KEYS, 3) as [ColorKey, ColorKey, ColorKey];
  const size = difficulty === 1 ? 3 : 4;
  const missingRow = rng.int(1, size - 2);
  const missingCol = rng.int(1, size - 2);

  const baseSpec: MosaicSpec = {
    size,
    pattern,
    colors: cols,
    missingRow,
    missingCol,
    patchRow: missingRow,
    patchCol: missingCol,
    patchRotation: 0,
    flipColors: false,
  };

  // Yakın çeldiriciler: 90°/180°/270° dönük doğru parça, renkleri ters parça, komşu hücre parçası!
  const near: VisualSpec[] = [
    { kind: 'mosaicPatch', spec: { ...baseSpec, patchRotation: 90 } },
    { kind: 'mosaicPatch', spec: { ...baseSpec, patchRotation: 180 } },
    { kind: 'mosaicPatch', spec: { ...baseSpec, flipColors: true } },
    { kind: 'mosaicPatch', spec: { ...baseSpec, patchRotation: 270 } },
    { kind: 'mosaicPatch', spec: { ...baseSpec, patchRow: (missingRow + 1) % size, patchCol: missingCol } },
    { kind: 'mosaicPatch', spec: { ...baseSpec, patchRow: missingRow, patchCol: (missingCol + 1) % size, flipColors: true } },
  ];

  // Not: Bazı desenlerde 180° dönüş görsel olarak aynı görünebilir; `triangles` / `stripes` / `labyrinth` / `checker` asimetriktir,
  // ancak her durumda görsel tutarlılık için `patchRotation` 90 ve `flipColors` önceliklidir.
  const orderedNear =
    pattern === 'diamonds' || pattern === 'rings'
      ? [near[2], near[0], near[4], near[5], near[3]]
      : near;

  const { options, correctIndex, optionKeys } = finalizeOptions<VisualSpec>(
    rng,
    { kind: 'mosaicPatch', spec: baseSpec },
    orderedNear,
    (k) => ({
      kind: 'mosaicPatch',
      spec: {
        ...baseSpec,
        patchRow: (missingRow + k + 1) % size,
        patchCol: (missingCol + Math.floor(k / 2)) % size,
        flipColors: k % 2 === 1,
        patchRotation: ((k + 1) * 90) % 360,
      },
    }),
    optionCount
  );

  return {
    id: `missing_${seed}`,
    signature: `mp_${pattern}_${size}_${missingRow}_${missingCol}_${cols.join('')}`,
    category: 'missingPiece',
    difficulty,
    prompt: 'Büyük desendeki soru işaretli (?) boşluğu kesintisiz tamamlayan eksik parça hangisidir?',
    stem: { kind: 'mosaicBoard', spec: baseSpec },
    options,
    correctIndex,
    optionKeys,
    explanation: 'Boşluğun üst, alt, sol ve sağ komşularındaki çizgi ve renk devamlılığına uyan tek parça doğru cevaptır.',
    steps: [
      { title: '1. Kenar sürekliliğini takip et', detail: 'Boş karenin solundaki ve üstündeki renk/çizginin içeri nasıl girdiğine bak.' },
      { title: '2. Dönük ve ters renk tuzaklarını ele', detail: 'Aynı desenin 90° dönmüş veya renkleri yer değiştirmiş hâllerine dikkat et.' },
    ],
  };
}

// ==========================================
// 11. GÖLGE & SİLÜET EŞLEŞTİRME (Çok Parçalı Kompozisyon)
// ==========================================
export function generateShadowQuestion(difficulty: DifficultyTier, seed: number, optionCount: 4 | 5): Question {
  const rng = new SeededRNG(seed);
  const partCount = difficulty === 1 ? 3 : 4;
  const shapes = rng.sample(SHADOW_SHAPES, partCount);
  const cols = rng.sample(COLOR_KEYS, partCount);

  const slots: Array<[number, number]> =
    partCount === 3
      ? [[60, 32], [34, 76], [86, 76]]
      : [[36, 36], [84, 36], [36, 84], [84, 84]];

  const parts: ShadowPartSpec[] = shapes.map((s, i) => ({
    shape: s,
    x: slots[i][0],
    y: slots[i][1],
    size: partCount === 3 ? 42 : 36,
    rotation: rng.pick([0, 90, 180, 270]),
    color: cols[i],
  }));

  const cloneMutate = (fn: (arr: ShadowPartSpec[]) => void): VisualSpec => {
    const copy = parts.map((p) => ({ ...p }));
    fn(copy);
    return { kind: 'shadowScene', parts: copy, silhouette: true };
  };

  // Yakın çeldiriciler: Sadece TEK bir parçanın yönü/yeri/şekli değişmiş çok yakın gölgeler!
  const near: VisualSpec[] = [
    cloneMutate((a) => { a[0].rotation = (a[0].rotation + 90) % 360; }),
    cloneMutate((a) => { a[1].rotation = (a[1].rotation + 180) % 360; }),
    cloneMutate((a) => { a[a.length - 1].rotation = (a[a.length - 1].rotation + 270) % 360; }),
    cloneMutate((a) => {
      const tmpX = a[0].x;
      const tmpY = a[0].y;
      a[0].x = a[1].x;
      a[0].y = a[1].y;
      a[1].x = tmpX;
      a[1].y = tmpY;
    }),
    cloneMutate((a) => {
      a[a.length - 1].shape = SHADOW_SHAPES.find((s) => !shapes.includes(s)) ?? 'circle';
    }),
  ];

  const { options, correctIndex, optionKeys } = finalizeOptions<VisualSpec>(
    rng,
    { kind: 'shadowScene', parts, silhouette: true },
    near,
    (k) => cloneMutate((a) => { a[k % a.length].rotation = (a[k % a.length].rotation + 90 * ((k % 3) + 1)) % 360; }),
    optionCount
  );

  return {
    id: `shadow_${seed}`,
    signature: `sh_${JSON.stringify(parts.map((p) => [p.shape, p.rotation]))}`,
    category: 'shadow',
    difficulty,
    prompt: 'Üstteki renkli şekil grubunun BİREBİR siyah gölgesi (silüeti) hangisidir?',
    stem: { kind: 'shadowScene', parts, silhouette: false },
    options,
    correctIndex,
    optionKeys,
    explanation: 'Doğru gölgede tüm parçaların hem yerleri hem de baktıkları yönler üstteki şekille birebir aynıdır.',
    steps: [
      { title: '1. Her köşedeki şeklin yönünü tek tek kontrol et', detail: 'Önce sol üstteki, sonra sağ üstteki ve alttaki şekillerin sivri/çıkıntılı uçlarına bak.' },
      { title: '2. Tek parçası dönük tuzakları ele', detail: 'Gölge şıkları birbirine çok benzer; yalnızca 1 parçası 90° veya 180° dönük olan şıkları yakala.' },
    ],
  };
}

// ==========================================
// 12. PARÇA-BÜTÜN & EKSİK POLİOMİNO TAMAMLAMA
// ==========================================
// 4x4 hedef kare içinde eksik (v=2) bırakılan bağlantılı poliomino parçasını bulma
const POLY_SHAPES: Array<Array<[number, number]>> = [
  [[0, 0], [0, 1], [1, 1], [1, 2]],       // Z-tetromino
  [[0, 0], [1, 0], [2, 0], [2, 1]],       // L-tetromino
  [[0, 1], [1, 0], [1, 1], [1, 2]],       // T-tetromino
  [[0, 0], [0, 1], [1, 0], [2, 0], [2, 1]], // U-pentomino
  [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]], // Z-pentomino
  [[0, 1], [1, 0], [1, 1], [2, 1], [2, 2]], // F-pentomino
  [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]], // S-pentomino
  [[0, 0], [0, 1], [0, 2], [1, 1], [2, 1]], // T-pentomino
];

function coordsToMatrix(coords: Array<[number, number]>): number[][] {
  const minR = Math.min(...coords.map(([r]) => r));
  const minC = Math.min(...coords.map(([, c]) => c));
  const norm = coords.map(([r, c]) => [r - minR, c - minC] as [number, number]);
  const h = Math.max(...norm.map(([r]) => r)) + 1;
  const w = Math.max(...norm.map(([, c]) => c)) + 1;
  const m = Array.from({ length: h }, () => Array(w).fill(0));
  for (const [r, c] of norm) m[r][c] = 1;
  return m;
}

function mirrorMat(m: number[][]): number[][] {
  return m.map((r) => [...r].reverse());
}

function rot90Mat(m: number[][]): number[][] {
  const h = m.length;
  const w = m[0].length;
  return Array.from({ length: w }, (_, c) => Array.from({ length: h }, (__, r) => m[h - 1 - r][c]));
}

export function generatePartWholeQuestion(difficulty: DifficultyTier, seed: number, optionCount: 4 | 5): Question {
  const rng = new SeededRNG(seed);
  const color = rng.pick(COLOR_KEYS);
  const pool = difficulty === 1 ? POLY_SHAPES.slice(0, 3) : POLY_SHAPES;
  const baseCoords = rng.pick(pool);
  const pieceMat = coordsToMatrix(baseCoords);

  // 4x4 tam kareden bu parçayı oy (v=2 eksik alan, v=1 dolu alan)
  const target = Array.from({ length: 4 }, () => Array(4).fill(1));
  const offR = rng.int(0, Math.max(0, 4 - pieceMat.length));
  const offC = rng.int(0, Math.max(0, 4 - pieceMat[0].length));
  for (let r = 0; r < pieceMat.length; r++) {
    for (let c = 0; c < pieceMat[0].length; c++) {
      if (pieceMat[r][c]) target[offR + r][offC + c] = 2;
    }
  }

  const empty: number[][] = [[0]];
  const mkOpt = (mat: number[][]): VisualSpec => ({ kind: 'piecePair', a: mat, b: empty, colorA: color, colorB: color });

  // Tier 3'te doğru parçayı 90° döndürülmüş sorabiliriz, Tier 1-2'de doğrudan oturan yön!
  const rotatedCorrect = difficulty === 3 ? rot90Mat(pieceMat) : pieceMat;
  const flipMutate = (mat: number[][], toggleR: number, toggleC: number) =>
    mat.map((row, r) => row.map((v, c) => (r === toggleR && c === toggleC ? (v ? 0 : 1) : v)));

  const near: VisualSpec[] = [
    mkOpt(mirrorMat(rotatedCorrect)),
    mkOpt(rot90Mat(rot90Mat(mirrorMat(rotatedCorrect)))),
    mkOpt(flipMutate(rotatedCorrect, 0, rotatedCorrect[0].length - 1)),
    mkOpt(flipMutate(rotatedCorrect, rotatedCorrect.length - 1, 0)),
    mkOpt(coordsToMatrix(rng.pick(POLY_SHAPES.filter((p) => p !== baseCoords)))),
  ];

  const { options, correctIndex, optionKeys } = finalizeOptions<VisualSpec>(
    rng,
    mkOpt(rotatedCorrect),
    near,
    (k) => mkOpt(coordsToMatrix(POLY_SHAPES[k % POLY_SHAPES.length])),
    optionCount
  );

  const cellCount = pieceMat.flat().filter(Boolean).length;
  return {
    id: `partwhole_${seed}`,
    signature: `pw_${difficulty}_${offR}_${offC}_${JSON.stringify(rotatedCorrect)}`,
    category: 'partWhole',
    difficulty,
    prompt:
      difficulty === 3
        ? 'Sarı kesikli boşluğu tam dolduran parça (döndürülerek yerleştirilebilir) hangisidir?'
        : 'Büyük karedeki sarı kesikli boşluğa tam olarak oturan eksik parça hangisidir?',
    stem: { kind: 'pieceSplit', target, color },
    options,
    correctIndex,
    optionKeys,
    explanation: `Boş alan toplam ${cellCount} birim kareden oluşur${difficulty === 3 ? ' ve doğru parça zihinde 90° döndürüldüğünde boşluğa tam oturur' : ' ve çıkıntıları boşluğa birebir uyar'}.`,
    steps: [
      { title: '1. Eksik kareleri say', detail: `Sarı boşlukta tam ${cellCount} kare var; farklı kare sayısındaki şıkları hemen ele.` },
      { title: '2. Ayna görüntüsü tuzağını ele', detail: 'Ters çevrilmiş (ayna) parçalar döndürülse bile boşluğa oturmaz!' },
    ],
  };
}

// ==========================================
// 15. GÖRSEL HAFIZA (3x3 Süreli Tablo + Yakın Konum Tuzakları)
// ==========================================
export function generateMemoryQuestion(difficulty: DifficultyTier, seed: number, optionCount: 4 | 5): Question {
  const rng = new SeededRNG(seed);
  const count = difficulty === 1 ? 3 : difficulty === 2 ? 4 : 5;
  const showMs = difficulty === 1 ? 4500 : difficulty === 2 ? 3800 : 3200;

  const idxs = rng.sample([0, 1, 2, 3, 4, 5, 6, 7, 8], count);
  const shapes = rng.sample(MEM_SHAPES, count);
  const cols = rng.sample(COLOR_KEYS, Math.min(count, COLOR_KEYS.length));

  const cells: Array<Array<GlyphSpec | null>> = Array.from({ length: 3 }, () => [null, null, null]);
  idxs.forEach((pos, i) => {
    cells[Math.floor(pos / 3)][pos % 3] = {
      shape: shapes[i],
      color: cols[i % cols.length],
      fill: 'solid',
    };
  });

  const clone = (g: Array<Array<GlyphSpec | null>>) => g.map((r) => r.map((c) => (c ? { ...c } : null)));
  const mkBoard = (g: Array<Array<GlyphSpec | null>>): VisualSpec => ({ kind: 'memoryBoard', size: 3, cells: g, showMs });

  // Yakın çeldiriciler:
  // 1) İki şeklin yerini değiştir
  const swapTwo = () => {
    const g = clone(cells);
    const p1 = idxs[0];
    const p2 = idxs[1];
    const t = g[Math.floor(p1 / 3)][p1 % 3];
    g[Math.floor(p1 / 3)][p1 % 3] = g[Math.floor(p2 / 3)][p2 % 3];
    g[Math.floor(p2 / 3)][p2 % 3] = t;
    return g;
  };
  // 2) Bir şekli boş komşu kareye kaydır
  const shiftOne = (which: number) => {
    const g = clone(cells);
    const empties = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((p) => !idxs.includes(p));
    const from = idxs[which % idxs.length];
    const to = empties[which % empties.length];
    if (to !== undefined) {
      g[Math.floor(to / 3)][to % 3] = g[Math.floor(from / 3)][from % 3];
      g[Math.floor(from / 3)][from % 3] = null;
    }
    return g;
  };
  // 3) Bir şeklin sadece rengini değiştir
  const recolorOne = () => {
    const g = clone(cells);
    const p = idxs[0];
    const item = g[Math.floor(p / 3)][p % 3]!;
    item.color = COLOR_KEYS.find((c) => c !== item.color) ?? 'slate';
    return g;
  };
  // 4) İki şeklin renklerini takas et (şekiller yerinde, renkler karışmış!)
  const swapColors = () => {
    const g = clone(cells);
    const a = g[Math.floor(idxs[0] / 3)][idxs[0] % 3]!;
    const b = g[Math.floor(idxs[1] / 3)][idxs[1] % 3]!;
    const tmp = a.color;
    a.color = b.color;
    b.color = tmp;
    return g;
  };

  const near: VisualSpec[] = [
    mkBoard(swapTwo()),
    mkBoard(shiftOne(0)),
    mkBoard(swapColors()),
    mkBoard(recolorOne()),
    mkBoard(shiftOne(1)),
  ];

  const { options, correctIndex, optionKeys } = finalizeOptions<VisualSpec>(
    rng,
    mkBoard(cells),
    near,
    (k) => mkBoard(shiftOne(k + 2)),
    optionCount
  );

  return {
    id: `memory_${seed}`,
    signature: `mem_${idxs.join('')}_${shapes.join('')}`,
    category: 'memory',
    difficulty,
    prompt: `Tablodaki ${count} şeklin yerini ve rengini aklında tut! Süre bitince aynısını seç.`,
    stem: mkBoard(cells),
    options,
    correctIndex,
    optionKeys,
    memoryMs: showMs,
    explanation: `Doğru tabloda tüm ${count} şekil hem ilk gördüğün karelerde hem de kendi renklerindedir.`,
    steps: [
      { title: '1. Köşe ve merkez şekilleri sabitle', detail: 'Önce en belirgin köşedeki şeklin rengini ve yerini şıklarda kontrol et.' },
      { title: '2. Renk takası tuzağına dikkat', detail: 'Bazı şıklarda şekiller doğru karede ama iki şeklin rengi yer değiştirmiş olur.' },
    ],
  };
}
