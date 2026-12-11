import { COLOR_KEYS, finalizeOptions, PALETTE, SeededRNG } from '../core/constants';
import type { ColorKey, DifficultyTier, FillStyle, GeoShape, GlyphSpec, IconId, Question, VisualSpec } from '../types/bilsem';

const BASE_SHAPES: GeoShape[] = ['circle', 'square', 'triangle', 'diamond', 'pentagon', 'hexagon', 'star', 'cross'];
const DIR_SHAPES: GeoShape[] = ['arrow', 'triangle', 'halfCircle', 'crescent', 'Lshape', 'flag'];
const FILLS: FillStyle[] = ['solid', 'outline', 'striped', 'dotted'];
const ROTATIONS = [0, 90, 180, 270] as const;

const SHAPE_NAMES: Record<GeoShape, string> = {
  circle: 'daire',
  square: 'kare',
  triangle: 'üçgen',
  diamond: 'eşkenar dörtgen',
  pentagon: 'beşgen',
  hexagon: 'altıgen',
  star: 'yıldız',
  arrow: 'ok',
  halfCircle: 'yarım daire',
  crescent: 'hilal',
  cross: 'artı',
  trapezoid: 'yamuk',
  Lshape: 'L şekli',
  flag: 'bayrak',
};

const FILL_NAMES: Record<FillStyle, string> = {
  solid: 'dolu',
  outline: 'boş (çerçeveli)',
  striped: 'çizgili',
  dotted: 'noktalı',
};

// ==========================================
// 1. 3x3 MATRİS TAMAMLAMA (Çift Kural + Izgara Birleştirme)
// ==========================================
export function generateMatrixQuestion(difficulty: DifficultyTier, seed: number, optionCount: 4 | 5): Question {
  const rng = new SeededRNG(seed);

  // Tier 2 ve 3'te %35 olasılıkla 3x3 Izgara Birleştirme (OR / XOR) matrisi
  if (difficulty >= 2 && rng.next() < 0.35) {
    const isXor = difficulty === 3;
    const color = rng.pick(COLOR_KEYS);
    const makeGrid = () => {
      const g = Array.from({ length: 3 }, () => [0, 0, 0]);
      const count = rng.int(2, 4);
      const idxs = rng.sample([0, 1, 2, 3, 4, 5, 6, 7, 8], count);
      for (const i of idxs) g[Math.floor(i / 3)][i % 3] = 1;
      return g;
    };
    const combine = (a: number[][], b: number[][]) =>
      a.map((row, r) => row.map((v, c) => (isXor ? (v ^ b[r][c]) : (v | b[r][c]))));

    const rows: Array<[number[][], number[][], number[][] | null]> = [];
    let answerGrid: number[][] = [];
    for (let r = 0; r < 3; r++) {
      const a = makeGrid();
      const b = makeGrid();
      const res = combine(a, b);
      if (r === 2) {
        answerGrid = res;
        rows.push([a, b, null]);
      } else {
        rows.push([a, b, res]);
      }
    }

    const toMini = (g: number[][]): VisualSpec => ({
      kind: 'miniGrid',
      size: 3,
      cells: g.map((row) => row.map((v) => (v ? color : null))),
    });

    const flipCell = (g: number[][], r: number, c: number) =>
      g.map((row, ri) => row.map((v, ci) => (ri === r && ci === c ? (v ? 0 : 1) : v)));

    const wrongOp = isXor
      ? rows[2][0].map((row, r) => row.map((v, c) => v | rows[2][1][r][c])) // OR yerine XOR karıştırma tuzağı!
      : rows[2][0].map((row, r) => row.map((v, c) => v ^ rows[2][1][r][c]));

    const near: VisualSpec[] = [
      toMini(wrongOp),
      toMini(flipCell(answerGrid, rng.int(0, 2), rng.int(0, 2))),
      toMini(flipCell(answerGrid, 1, 1)),
      toMini(answerGrid.map((row) => [...row].reverse())),
      toMini(flipCell(flipCell(answerGrid, 0, 0), 2, 2)),
    ];

    const { options, correctIndex, optionKeys } = finalizeOptions(
      rng,
      toMini(answerGrid),
      near,
      (k) => toMini(flipCell(answerGrid, k % 3, Math.floor(k / 3) % 3)),
      optionCount
    );

    return {
      id: `matrix_merge_${seed}`,
      signature: `matrix_merge_${isXor ? 'xor' : 'or'}_${JSON.stringify(answerGrid)}`,
      category: 'matrix',
      difficulty,
      prompt: 'Her satırda ilk iki kare birleşerek üçüncü kareyi oluşturuyor. Soru işareti yerine hangisi gelmelidir?',
      stem: { kind: 'gridMerge', size: 3, rows, color },
      options,
      correctIndex,
      optionKeys,
      explanation: isXor
        ? 'İlk iki kare üst üste konduğunda yalnızca birinde dolu olan kareler kalır, ikisinde de ortak dolu olanlar silinir.'
        : 'İlk iki kare üst üste konduğunda dolu olan tüm kutular üçüncü karede birleşir.',
      steps: [
        { title: '1. Kuralı üst satırlardan çöz', detail: isXor ? 'Üst satırlarda ortak dolu kutuların birbirini sildiğini (farklı olanların kaldığını) gör.' : 'Üst satırlarda iki karedeki tüm dolu kutuların birleştiğini gör.' },
        { title: '2. Son satıra uygula', detail: '3. satırdaki sol ve orta kareyi üst üste hayal ederek tek tek kutuları kontrol et.' },
      ],
    };
  }

  // Klasik 3x3 Çift Kural Latin Matrisi
  const shapePool: GeoShape[] = difficulty === 3 ? [...DIR_SHAPES, 'square', 'pentagon'] : BASE_SHAPES;
  const shapes = rng.sample<GeoShape>(shapePool, 3);
  const colors = rng.sample(COLOR_KEYS, 3);
  const fills = rng.sample(FILLS, 3);
  const rots = rng.shuffle([0, 90, 180, 270]).slice(0, 3);
  const counts = [1, 2, 3];

  const variant = difficulty === 1 ? rng.int(0, 1) : difficulty === 2 ? rng.int(0, 2) : rng.int(1, 3);
  // variant 0: row=shape, col=color (latin shift for tier 2+)
  // variant 1: latin shape + latin color
  // variant 2: latin shape + latin color + fill by row
  // variant 3: directional shape + latin color + progressive rotation by col
  const cells: Array<GlyphSpec | null> = [];
  let correctGlyph!: GlyphSpec;
  let ruleDesc = '';

  const shiftA = rng.int(1, 2);
  const shiftB = shiftA === 1 ? 2 : 1;

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      let g: GlyphSpec;
      if (variant === 0) {
        g = { shape: shapes[r], color: colors[c], fill: 'solid' };
        ruleDesc = 'Her satırda aynı şekil, her sütunda aynı renk bulunur.';
      } else if (variant === 1) {
        g = { shape: shapes[(r + c) % 3], color: colors[(r + c * shiftB) % 3], fill: 'solid' };
        ruleDesc = 'Her satır ve sütunda 3 farklı şekil ile 3 farklı renk birer kez yer alır.';
      } else if (variant === 2) {
        g = { shape: shapes[(r + c) % 3], color: colors[(r + c * shiftB) % 3], fill: fills[r] };
        ruleDesc = 'Her satırda dolgu deseni sabit; şekil ve renk ise her satır/sütunda birer kez geçer.';
      } else {
        const dShapes = rng.sample(DIR_SHAPES, 3);
        const s = (shapes[0] && DIR_SHAPES.includes(shapes[0])) ? shapes[(r + c) % 3] : dShapes[(r + c) % 3];
        g = { shape: s, color: colors[(r + c * 2) % 3], rotation: (rots[0] + c * 90) % 360, fill: 'solid', count: difficulty === 3 ? counts[r] : 1 };
        ruleDesc = difficulty === 3
          ? 'Soldan sağa her adımda şekil 90° saat yönünde döner; her satırda şekil adedi sabit, şekil ve renk ise eksiksiz dağılır.'
          : 'Soldan sağa her adımda şekil 90° döner; her satır ve sütunda tüm şekil ve renkler birer kez bulunur.';
      }
      if (r === 2 && c === 2) {
        correctGlyph = g;
        cells.push(null);
      } else {
        cells.push(g);
      }
    }
  }

  // YAKIN ÇELDİRİCİLER: Sadece 1 kuralı bozan gerçek tuzaklar!
  const otherColors = colors.filter((x) => x !== correctGlyph.color);
  const otherShapes = shapes.filter((x) => x !== correctGlyph.shape);
  const near: VisualSpec[] = [
    // 1) Şekil doğru, renk yanlış (yarım kural!)
    { kind: 'glyph', glyph: { ...correctGlyph, color: otherColors[0] } },
    // 2) Renk doğru, şekil yanlış (yarım kural!)
    { kind: 'glyph', glyph: { ...correctGlyph, shape: otherShapes[0] } },
    // 3) Şekil+renk doğru, dolgu veya dönüş veya adet yanlış!
    {
      kind: 'glyph',
      glyph:
        variant === 2
          ? { ...correctGlyph, fill: fills.find((f) => f !== correctGlyph.fill) ?? 'outline' }
          : variant === 3
          ? { ...correctGlyph, rotation: ((correctGlyph.rotation ?? 0) + 90) % 360 }
          : { ...correctGlyph, fill: 'outline' },
    },
    // 4) Diğer renk + diğer şekil (aynı matris havuzundan, alakasız değil)
    { kind: 'glyph', glyph: { ...correctGlyph, shape: otherShapes[1] ?? otherShapes[0], color: otherColors[1] ?? otherColors[0] } },
    // 5) 180° dönüş veya farklı adet
    { kind: 'glyph', glyph: { ...correctGlyph, rotation: ((correctGlyph.rotation ?? 0) + 180) % 360, count: correctGlyph.count === 3 ? 2 : correctGlyph.count } },
  ];

  const { options, correctIndex, optionKeys } = finalizeOptions<VisualSpec>(
    rng,
    { kind: 'glyph', glyph: correctGlyph },
    near,
    (k) => ({ kind: 'glyph', glyph: { ...correctGlyph, shape: shapes[k % 3], color: colors[Math.floor(k / 3) % 3], fill: FILLS[k % 4] } }),
    optionCount
  );

  return {
    id: `matrix_${seed}`,
    signature: `matrix_v${variant}_${JSON.stringify(correctGlyph)}`,
    category: 'matrix',
    difficulty,
    prompt: 'Tablodaki kuralı bularak soru işareti (?) yerine gelmesi gereken şekli seçin.',
    stem: { kind: 'matrix', size: 3, cells },
    options,
    correctIndex,
    optionKeys,
    explanation: `${ruleDesc} Bu yüzden boş kareye ${PALETTE[correctGlyph.color].name.toLowerCase()} ${SHAPE_NAMES[correctGlyph.shape]} gelmelidir.`,
    steps: [
      { title: '1. Eksik şekli bul', detail: `3. satır ve 3. sütuna baktığında eksik olan şeklin "${SHAPE_NAMES[correctGlyph.shape]}" olduğu görülür.` },
      { title: '2. Eksik rengi ve detayı doğrula', detail: `Renk kuralına göre "${PALETTE[correctGlyph.color].name}" olmalı${variant === 2 ? ` ve dolgu "${FILL_NAMES[correctGlyph.fill ?? 'solid']}" kalmalı` : ''}.` },
    ],
  };
}

// ==========================================
// 2. GÖRSEL ANALOJİ (Kuralı Yarım Uygulayan Yakın Tuzaklar!)
// ==========================================
export function generateVisualAnalogyQuestion(difficulty: DifficultyTier, seed: number, optionCount: 4 | 5): Question {
  const rng = new SeededRNG(seed);
  const shapes = rng.sample(BASE_SHAPES, 4);
  const dirShapes = rng.sample(DIR_SHAPES, 3);
  const colors = rng.sample(COLOR_KEYS, 4);
  const fills = rng.sample(FILLS, 3);

  let a: GlyphSpec;
  let b: GlyphSpec;
  let c: GlyphSpec;
  let answer: GlyphSpec;
  let steps: Array<{ title: string; detail: string }> = [];
  let explanation = '';

  const mode = difficulty === 1 ? rng.int(0, 1) : difficulty === 2 ? rng.int(0, 2) : rng.int(1, 3);

  if (mode === 0) {
    // Çift kural: Renk değişir + Şekil değişir (tam kullanıcının verdiği Yeşil Üçgen -> Mavi Kare örneği!)
    const [s1, s2] = shapes;
    const [col1, col2, col3] = colors;
    a = { shape: s1, color: col1, fill: 'solid' };
    b = { shape: s2, color: col2, fill: 'solid' };
    c = { shape: s2, color: col1, fill: 'solid' }; // Altta s2 + col1 var -> s1 + col2 olmalı (şekiller yer değişiyor + renk col2 oluyor)
    answer = { shape: s1, color: col2, fill: 'solid' };
    explanation = `Üstte ${SHAPE_NAMES[s1]} → ${SHAPE_NAMES[s2]} ve ${PALETTE[col1].name} → ${PALETTE[col2].name} olmuş. Altta ise iki kural birlikte uygulanınca ${PALETTE[col2].name.toLowerCase()} ${SHAPE_NAMES[s1]} elde edilir.`;
    steps = [
      { title: '1. Renk kuralı', detail: `Üstte renk ${PALETTE[col1].name} iken ${PALETTE[col2].name} olmuş; altta da ${PALETTE[col2].name} olmalı.` },
      { title: '2. Şekil kuralı', detail: `Üstte ${SHAPE_NAMES[s1]} ile ${SHAPE_NAMES[s2]} karşılıklı değişiyor; alttaki ${SHAPE_NAMES[s2]} bu kez ${SHAPE_NAMES[s1]} olur.` },
    ];
    const near: VisualSpec[] = [
      // Yarım kural 1: Şekli değiştirdi, rengi unuttu!
      { kind: 'glyph', glyph: { shape: s1, color: col1, fill: 'solid' } },
      // Yarım kural 2: Rengi değiştirdi, şekli unuttu!
      { kind: 'glyph', glyph: { shape: s2, color: col2, fill: 'solid' } },
      // Yakın tuzak 3: Doğru renk ama farklı dolgu/dönüş
      { kind: 'glyph', glyph: { shape: s1, color: col2, fill: 'outline' } },
      // Yakın tuzak 4: Doğru şekil ama 3. yakın renk
      { kind: 'glyph', glyph: { shape: s1, color: col3, fill: 'solid' } },
    ];
    const { options, correctIndex, optionKeys } = finalizeOptions<VisualSpec>(
      rng,
      { kind: 'glyph', glyph: answer },
      near,
      (k) => ({ kind: 'glyph', glyph: { shape: shapes[k % 4], color: colors[k % 4], fill: FILLS[k % 3] } }),
      optionCount
    );
    return {
      id: `vanalogy_${seed}`,
      signature: `va_m0_${s1}_${s2}_${col1}_${col2}`,
      category: 'visualAnalogy',
      difficulty,
      prompt: 'Üstteki iki şekil arasındaki ilişkiyi bulup alttaki şekle aynı kuralı uygulayın.',
      stem: { kind: 'visualAnalogy', a, b, c },
      options,
      correctIndex,
      optionKeys,
      explanation,
      steps,
    };
  }

  if (mode === 1) {
    // Döndürme (+90 veya +180) + Dolgu değişimi
    const [s1, s2] = dirShapes;
    const [col1, col2] = colors;
    const rotDelta = rng.pick([90, 180, 270]);
    const rA = rng.pick(ROTATIONS);
    const rC = rng.pick(ROTATIONS);
    const f1 = fills[0];
    const f2 = fills[1];
    a = { shape: s1, color: col1, rotation: rA, fill: f1 };
    b = { shape: s1, color: col1, rotation: (rA + rotDelta) % 360, fill: f2 };
    c = { shape: s2, color: col2, rotation: rC, fill: f1 };
    answer = { shape: s2, color: col2, rotation: (rC + rotDelta) % 360, fill: f2 };
    explanation = `Şekil saat yönünde ${rotDelta}° dönmüş ve dolgusu ${FILL_NAMES[f1]} halden ${FILL_NAMES[f2]} hale geçmiş.`;
    steps = [
      { title: '1. Dönüş açısını bul', detail: `Üstteki şekil saat yönünde ${rotDelta}° dönmüş. Alttaki şekli de aynı açıyla döndür.` },
      { title: '2. Dolguyu değiştir', detail: `Dolgu "${FILL_NAMES[f1]}" → "${FILL_NAMES[f2]}" olmuş; bu kuralı unutma.` },
    ];
    const near: VisualSpec[] = [
      // Dönüş doğru, dolgu unutulmuş!
      { kind: 'glyph', glyph: { ...answer, fill: f1 } },
      // Dolgu doğru, dönüş unutulmuş!
      { kind: 'glyph', glyph: { ...answer, rotation: rC } },
      // Dolgu doğru, ters yöne dönmüş!
      { kind: 'glyph', glyph: { ...answer, rotation: (rC + 360 - rotDelta) % 360 } },
      // Dolgu doğru, 90° fazla dönmüş!
      { kind: 'glyph', glyph: { ...answer, rotation: (rC + rotDelta + 90) % 360 } },
      // Doğru dönüş, üstteki renk sızmış!
      { kind: 'glyph', glyph: { ...answer, color: col1 } },
    ];
    const { options, correctIndex, optionKeys } = finalizeOptions<VisualSpec>(
      rng,
      { kind: 'glyph', glyph: answer },
      near,
      (k) => ({ kind: 'glyph', glyph: { ...answer, rotation: (k * 90) % 360, fill: FILLS[k % 4] } }),
      optionCount
    );
    return {
      id: `vanalogy_${seed}`,
      signature: `va_m1_${s1}_${s2}_${rotDelta}_${f1}_${f2}`,
      category: 'visualAnalogy',
      difficulty,
      prompt: 'Üstteki iki şekil arasındaki dönüşümü bulup alttaki şekle aynı şekilde uygulayın.',
      stem: { kind: 'visualAnalogy', a, b, c },
      options,
      correctIndex,
      optionKeys,
      explanation,
      steps,
    };
  }

  // mode 2 & 3: İç-Dış Şekil & Renk Takası (3. sınıf favori BİLSEM tipi!)
  const [s1, s2, s3, s4] = shapes;
  const [col1, col2, col3, col4] = colors;
  const swapColors = mode === 3;
  a = { shape: s1, color: col1, innerShape: s2, innerColor: col2 };
  b = { shape: s2, color: swapColors ? col2 : col1, innerShape: s1, innerColor: swapColors ? col1 : col2 };
  c = { shape: s3, color: col3, innerShape: s4, innerColor: col4 };
  answer = { shape: s4, color: swapColors ? col4 : col3, innerShape: s3, innerColor: swapColors ? col3 : col4 };
  explanation = swapColors
    ? 'İçteki şekil rengiyle birlikte dışa, dıştaki şekil rengiyle birlikte içe geçmiş.'
    : 'İçteki ve dıştaki şekiller yer değiştirmiş ancak renklerin yeri (dış renk / iç renk) sabit kalmış.';
  steps = [
    { title: '1. Şekillerin yer değişimi', detail: `Dıştaki "${SHAPE_NAMES[s3]}" içe, içteki "${SHAPE_NAMES[s4]}" dışa geçer.` },
    { title: '2. Renklerin davranışına bak', detail: swapColors ? 'Renkler şekillerle birlikte yer değiştirir.' : 'Dış renk dışta, iç renk içte sabit kalır!' },
  ];

  const near: VisualSpec[] = [
    // En büyük tuzak: Renk kuralını ters uygula!
    { kind: 'glyph', glyph: { shape: s4, color: swapColors ? col3 : col4, innerShape: s3, innerColor: swapColors ? col4 : col3 } },
    // Şekilleri takas etmeyi unut, sadece renk takas et!
    { kind: 'glyph', glyph: { shape: s3, color: col4, innerShape: s4, innerColor: col3 } },
    // Dış doğru, iç şekil farklı!
    { kind: 'glyph', glyph: { ...answer, innerShape: s1 } },
    // İç doğru, dış şekil farklı!
    { kind: 'glyph', glyph: { ...answer, shape: s2 } },
    // Dış ve iç aynı şekil
    { kind: 'glyph', glyph: { ...answer, innerShape: s4 } },
  ];

  const { options, correctIndex, optionKeys } = finalizeOptions<VisualSpec>(
    rng,
    { kind: 'glyph', glyph: answer },
    near,
    (k) => ({ kind: 'glyph', glyph: { shape: shapes[k % 4], color: colors[k % 4], innerShape: shapes[(k + 1) % 4], innerColor: colors[(k + 2) % 4] } }),
    optionCount
  );

  return {
    id: `vanalogy_${seed}`,
    signature: `va_m${mode}_${s3}_${s4}_${col3}_${col4}`,
    category: 'visualAnalogy',
    difficulty,
    prompt: 'Üstteki iki şekil arasındaki iç-dış kuralını bulup alttaki şekle uygulayın.',
    stem: { kind: 'visualAnalogy', a, b, c },
    options,
    correctIndex,
    optionKeys,
    explanation,
    steps,
  };
}

// ==========================================
// 3. KAVRAMSAL İLİŞKİ (Aynı Dünyadan Yakın Çeldiriciler!)
// ==========================================
interface SemanticPair {
  a: { icon: IconId; label: string };
  b: { icon: IconId; label: string };
  c: { icon: IconId; label: string };
  answer: { icon: IconId; label: string };
  // Aynı dünyadan ama ilişkiyi bozan 4 yakın çeldirici!
  sameWorldDistractors: Array<{ icon: IconId; label: string }>;
  relation: string;
  tier: DifficultyTier;
}

const SEMANTIC_BANK: SemanticPair[] = [
  {
    a: { icon: 'chicken', label: 'Tavuk' }, b: { icon: 'egg', label: 'Yumurta' },
    c: { icon: 'sheep', label: 'Koyun' }, answer: { icon: 'wool', label: 'Yün' },
    sameWorldDistractors: [
      { icon: 'grass', label: 'Ot' },
      { icon: 'cow', label: 'İnek' },
      { icon: 'barn', label: 'Ahır' },
      { icon: 'milk', label: 'Süt' },
    ],
    relation: 'Tavuk yumurta verir, koyun ise yün verir (çiftlik ürünü ilişkisi).',
    tier: 1,
  },
  {
    a: { icon: 'bee', label: 'Arı' }, b: { icon: 'honey', label: 'Bal' },
    c: { icon: 'cow', label: 'İnek' }, answer: { icon: 'milk', label: 'Süt' },
    sameWorldDistractors: [
      { icon: 'grass', label: 'Ot' },
      { icon: 'barn', label: 'Ahır' },
      { icon: 'sheep', label: 'Koyun' },
      { icon: 'egg', label: 'Yumurta' },
    ],
    relation: 'Arı bal üretir, inek süt verir (hayvan → verdiği ürün).',
    tier: 1,
  },
  {
    a: { icon: 'fish', label: 'Balık' }, b: { icon: 'sea', label: 'Deniz' },
    c: { icon: 'camel', label: 'Deve' }, answer: { icon: 'desert', label: 'Çöl' },
    sameWorldDistractors: [
      { icon: 'sun', label: 'Güneş' },
      { icon: 'forest', label: 'Orman' },
      { icon: 'ice', label: 'Buzul' },
      { icon: 'nest', label: 'Yuva' },
    ],
    relation: 'Balığın yaşam alanı denizdir; devenin yaşam alanı çöldür.',
    tier: 1,
  },
  {
    a: { icon: 'bird', label: 'Kuş' }, b: { icon: 'nest', label: 'Yuva' },
    c: { icon: 'penguin', label: 'Penguen' }, answer: { icon: 'ice', label: 'Buzul' },
    sameWorldDistractors: [
      { icon: 'fish', label: 'Balık' },
      { icon: 'snow', label: 'Kar' },
      { icon: 'sea', label: 'Deniz' },
      { icon: 'desert', label: 'Çöl' },
    ],
    relation: 'Kuş yuvada, penguen ise buzullarda yaşar.',
    tier: 2,
  },
  {
    a: { icon: 'rain', label: 'Yağmur' }, b: { icon: 'umbrella', label: 'Şemsiye' },
    c: { icon: 'snow', label: 'Kar' }, answer: { icon: 'coat', label: 'Mont' },
    sameWorldDistractors: [
      { icon: 'ice', label: 'Buz' },
      { icon: 'sun', label: 'Güneş' },
      { icon: 'thermometer', label: 'Termometre' },
      { icon: 'helmet', label: 'Kask' },
    ],
    relation: 'Yağmurdan korunmak için şemsiye, kardan/soğuktan korunmak için mont kullanırız.',
    tier: 1,
  },
  {
    a: { icon: 'pencil', label: 'Kalem' }, b: { icon: 'notebook', label: 'Defter' },
    c: { icon: 'brush', label: 'Fırça' }, answer: { icon: 'palette', label: 'Palet' },
    sameWorldDistractors: [
      { icon: 'paper', label: 'Kağıt' },
      { icon: 'scissors', label: 'Makas' },
      { icon: 'book', label: 'Kitap' },
      { icon: 'flower', label: 'Çiçek' },
    ],
    relation: 'Kalemle defter birlikte kullanılır; boya fırçası ile palet birlikte kullanılır.',
    tier: 1,
  },
  {
    a: { icon: 'scissors', label: 'Makas' }, b: { icon: 'paper', label: 'Kağıt' },
    c: { icon: 'hammer', label: 'Çekiç' }, answer: { icon: 'nail', label: 'Çivi' },
    sameWorldDistractors: [
      { icon: 'lock', label: 'Kilit' },
      { icon: 'key', label: 'Anahtar' },
      { icon: 'magnet', label: 'Mıknatıs' },
      { icon: 'pencil', label: 'Kalem' },
    ],
    relation: 'Makas kağıdı keser, çekiç çiviyi çakar (alet → etki ettiği nesne).',
    tier: 2,
  },
  {
    a: { icon: 'key', label: 'Anahtar' }, b: { icon: 'lock', label: 'Kilit' },
    c: { icon: 'battery', label: 'Pil' }, answer: { icon: 'bulb', label: 'Ampul' },
    sameWorldDistractors: [
      { icon: 'magnet', label: 'Mıknatıs' },
      { icon: 'clock', label: 'Saat' },
      { icon: 'compass', label: 'Pusula' },
      { icon: 'sun', label: 'Güneş' },
    ],
    relation: 'Anahtar kilidi açar/çalıştırır; pil ampulü yakar/çalıştırır.',
    tier: 3,
  },
  {
    a: { icon: 'car', label: 'Araba' }, b: { icon: 'wheel', label: 'Tekerlek' },
    c: { icon: 'plane', label: 'Uçak' }, answer: { icon: 'wing', label: 'Kanat' },
    sameWorldDistractors: [
      { icon: 'rocket', label: 'Roket' },
      { icon: 'rail', label: 'Ray' },
      { icon: 'anchor', label: 'Çapa' },
      { icon: 'bird', label: 'Kuş' },
    ],
    relation: 'Arabanın hareket parçası tekerlek, uçağın uçuş parçası kanattır (bütün → parça).',
    tier: 2,
  },
  {
    a: { icon: 'train', label: 'Tren' }, b: { icon: 'rail', label: 'Ray' },
    c: { icon: 'ship', label: 'Gemi' }, answer: { icon: 'sea', label: 'Deniz' },
    sameWorldDistractors: [
      { icon: 'anchor', label: 'Çapa' },
      { icon: 'fish', label: 'Balık' },
      { icon: 'wheel', label: 'Tekerlek' },
      { icon: 'plane', label: 'Uçak' },
    ],
    relation: 'Tren ray üzerinde gider; gemi deniz üzerinde gider (taşıt → gittiği yol).',
    tier: 2,
  },
  {
    a: { icon: 'doctor', label: 'Doktor' }, b: { icon: 'stethoscope', label: 'Stetoskop' },
    c: { icon: 'chef', label: 'Aşçı' }, answer: { icon: 'pot', label: 'Tencere' },
    sameWorldDistractors: [
      { icon: 'apple', label: 'Elma' },
      { icon: 'milk', label: 'Süt' },
      { icon: 'honey', label: 'Bal' },
      { icon: 'thermometer', label: 'Termometre' },
    ],
    relation: 'Doktorun meslek aracı stetoskop, aşçının temel mutfak aracı tenceredir.',
    tier: 1,
  },
  {
    a: { icon: 'firefighter', label: 'İtfaiyeci' }, b: { icon: 'truck', label: 'İtfaiye Aracı' },
    c: { icon: 'astronaut', label: 'Astronot' }, answer: { icon: 'rocket', label: 'Roket' },
    sameWorldDistractors: [
      { icon: 'moon', label: 'Ay' },
      { icon: 'helmet', label: 'Kask' },
      { icon: 'plane', label: 'Uçak' },
      { icon: 'compass', label: 'Pusula' },
    ],
    relation: 'İtfaiyeci itfaiye aracıyla, astronot roketle görevine gider (meslek → görev aracı).',
    tier: 2,
  },
  {
    a: { icon: 'seed', label: 'Tohum' }, b: { icon: 'tree', label: 'Ağaç' },
    c: { icon: 'egg', label: 'Yumurta' }, answer: { icon: 'chicken', label: 'Tavuk' },
    sameWorldDistractors: [
      { icon: 'nest', label: 'Yuva' },
      { icon: 'bird', label: 'Kuş' },
      { icon: 'leaf', label: 'Yaprak' },
      { icon: 'flower', label: 'Çiçek' },
    ],
    relation: 'Tohum büyüyünce ağaç olur; yumurtadan çıkıp büyüyünce tavuk olur (başlangıç → yetişkin hali).',
    tier: 3,
  },
  {
    a: { icon: 'clock', label: 'Saat' }, b: { icon: 'sun', label: 'Gündüz/Zaman' },
    c: { icon: 'compass', label: 'Pusula' }, answer: { icon: 'ship', label: 'Yön/Denizci' },
    sameWorldDistractors: [
      { icon: 'anchor', label: 'Çapa' },
      { icon: 'magnet', label: 'Mıknatıs' },
      { icon: 'thermometer', label: 'Termometre' },
      { icon: 'moon', label: 'Ay' },
    ],
    relation: 'Saat zamanı takip eder; pusula denizde/yolculukta yön bulmayı sağlar.',
    tier: 3,
  },
  {
    a: { icon: 'bike', label: 'Bisiklet' }, b: { icon: 'helmet', label: 'Kask' },
    c: { icon: 'book', label: 'Kitap' }, answer: { icon: 'glasses', label: 'Gözlük' },
    sameWorldDistractors: [
      { icon: 'pencil', label: 'Kalem' },
      { icon: 'notebook', label: 'Defter' },
      { icon: 'bulb', label: 'Ampul' },
      { icon: 'paper', label: 'Kağıt' },
    ],
    relation: 'Bisiklet sürerken kask, kitap okurken gözlük takılır (etkinlik → takılan yardımcı eşya).',
    tier: 3,
  },
  {
    a: { icon: 'tree', label: 'Ağaç' }, b: { icon: 'leaf', label: 'Yaprak' },
    c: { icon: 'flower', label: 'Çiçek' }, answer: { icon: 'seed', label: 'Tohum' },
    sameWorldDistractors: [
      { icon: 'bee', label: 'Arı' },
      { icon: 'grass', label: 'Ot' },
      { icon: 'apple', label: 'Elma' },
      { icon: 'sun', label: 'Güneş' },
    ],
    relation: 'Yaprak ağacın parçasıdır; tohum çiçeğin üreme parçasıdır.',
    tier: 3,
  },
];

export function generateSemanticAnalogyQuestion(difficulty: DifficultyTier, seed: number, optionCount: 4 | 5): Question {
  const rng = new SeededRNG(seed);
  const pool = SEMANTIC_BANK.filter((x) => (difficulty === 1 ? x.tier <= 2 : difficulty === 2 ? true : x.tier >= 2));
  const item = rng.pick(pool.length ? pool : SEMANTIC_BANK);

  const toCard = (x: { icon: IconId; label: string }): VisualSpec => ({ kind: 'iconCard', icon: x.icon, label: x.label });
  const near = item.sameWorldDistractors.map(toCard);

  const { options, correctIndex, optionKeys } = finalizeOptions(
    rng,
    toCard(item.answer),
    near,
    (k) => toCard(SEMANTIC_BANK[k % SEMANTIC_BANK.length].answer),
    optionCount
  );

  return {
    id: `semantic_${seed}`,
    signature: `sem_${item.a.icon}_${item.c.icon}_${item.answer.icon}`,
    category: 'semanticAnalogy',
    difficulty,
    prompt: 'Üstteki ikili arasındaki mantıksal ilişkiyi bulun ve alttaki kavramı aynı ilişkiyle tamamlayın.',
    stem: { kind: 'semanticAnalogy', a: item.a, b: item.b, c: item.c },
    options,
    correctIndex,
    optionKeys,
    explanation: item.relation,
    steps: [
      { title: '1. Üstteki ilişkiyi cümleye dök', detail: `"${item.a.label}" ile "${item.b.label}" arasındaki net bağı belirle.` },
      { title: '2. Yakın tuzakları ele', detail: `Şıkların hepsi "${item.c.label}" ile ilgili görünebilir ama yalnızca "${item.answer.label}" aynı ilişkiyi kurar.` },
    ],
  };
}

// ==========================================
// 4. ŞEKİL & KURAL ÖRÜNTÜSÜ (Çift Değişkenli + Sayı Dizisi)
// ==========================================
export function generatePatternQuestion(difficulty: DifficultyTier, seed: number, optionCount: 4 | 5): Question {
  const rng = new SeededRNG(seed);

  // %35 olasılıkla 3. sınıf sayı örüntüsü (artan fark / dönüşümlü kural)
  if (rng.next() < 0.35) {
    let vals: number[] = [];
    let ruleText = '';
    const sub = difficulty === 1 ? 0 : difficulty === 2 ? rng.int(0, 1) : rng.int(1, 2);
    if (sub === 0) {
      const start = rng.int(2, 15);
      const step = rng.int(3, 9);
      vals = [0, 1, 2, 3, 4].map((i) => start + i * step);
      ruleText = `Her adımda +${step} artıyor.`;
    } else if (sub === 1) {
      // Artan fark: +2, +4, +6, +8...
      const start = rng.int(2, 12);
      const d0 = rng.int(1, 3);
      const inc = rng.int(1, 3);
      vals = [start];
      for (let i = 0; i < 4; i++) vals.push(vals[vals.length - 1] + d0 + i * inc);
      ruleText = `Artış miktarı her adımda +${inc} büyüyor (+${d0}, +${d0 + inc}, +${d0 + 2 * inc}, +${d0 + 3 * inc}).`;
    } else {
      // Dönüşümlü: +a, -b
      const start = rng.int(6, 18);
      const a = rng.int(4, 9);
      const b = rng.int(1, a - 2);
      vals = [start];
      for (let i = 0; i < 4; i++) vals.push(vals[vals.length - 1] + (i % 2 === 0 ? a : -b));
      ruleText = `Sırayla +${a} ve -${b} uygulanıyor.`;
    }

    const askIdx = difficulty === 3 ? rng.pick([3, 4]) : 4;
    const ans = vals[askIdx];
    const display: Array<number | null> = vals.map((v, i) => (i === askIdx ? null : v));

    const nearNums = [ans + 1, ans - 1, ans + 2, ans - 2, ans + 3].filter((x) => x > 0 && x !== ans);
    const { options, correctIndex, optionKeys } = finalizeOptions<VisualSpec>(
      rng,
      { kind: 'text', text: String(ans), accent: 'blue' },
      nearNums.map((n) => ({ kind: 'text', text: String(n), accent: 'blue' })),
      (k) => ({ kind: 'text', text: String(ans + k + 4), accent: 'blue' }),
      optionCount
    );

    return {
      id: `pattern_num_${seed}`,
      signature: `pat_num_${vals.join('_')}_${askIdx}`,
      category: 'pattern',
      difficulty,
      prompt: 'Sayı dizisindeki kuralı bulun ve soru işareti (?) yerine gelmesi gereken sayıyı seçin.',
      stem: { kind: 'numberSeq', values: display },
      options,
      correctIndex,
      optionKeys,
      explanation: `${ruleText} Buna göre soru işareti yerine ${ans} gelmelidir.`,
      steps: [
        { title: '1. Komşu sayılar arasındaki farkı yaz', detail: 'Ardışık iki sayı arasındaki artış veya azalışı sırayla kontrol et.' },
        { title: '2. Kuralı uygula', detail: `${ruleText} Cevap: ${ans}.` },
      ],
    };
  }

  // Çift değişkenli görsel örüntü (dönüş + renk + köşe noktası)
  const shape = rng.pick(DIR_SHAPES);
  const cols = rng.sample(COLOR_KEYS, 3);
  const startRot = rng.pick(ROTATIONS);
  const rotStep = rng.pick([90, 270]);
  const colorPeriod = difficulty === 1 ? 2 : 3;
  const useCornerDot = difficulty >= 2;

  const items: GlyphSpec[] = [];
  for (let i = 0; i < 5; i++) {
    items.push({
      shape,
      color: cols[i % colorPeriod],
      rotation: (startRot + i * rotStep) % 360,
      fill: 'solid',
      dotCorner: useCornerDot ? ((i % 4) as 0 | 1 | 2 | 3) : undefined,
    });
  }

  const askIdx = difficulty === 3 ? 3 : 4;
  const answer = items[askIdx];
  const display = items.map((it, i) => (i === askIdx ? null : it));

  const otherCol = cols.find((c) => c !== answer.color) ?? cols[0];
  const near: VisualSpec[] = [
    // Renk doğru, dönüş 90° yanlış!
    { kind: 'glyph', glyph: { ...answer, rotation: ((answer.rotation ?? 0) + 90) % 360 } },
    // Dönüş doğru, renk yanlış!
    { kind: 'glyph', glyph: { ...answer, color: otherCol } },
    // Dönüş ve renk doğru, köşe noktası (veya 180° dönüş) yanlış!
    {
      kind: 'glyph',
      glyph: useCornerDot
        ? { ...answer, dotCorner: (((answer.dotCorner ?? 0) + 1) % 4) as 0 | 1 | 2 | 3 }
        : { ...answer, rotation: ((answer.rotation ?? 0) + 180) % 360 },
    },
    // Ters dönüş + diğer renk
    { kind: 'glyph', glyph: { ...answer, rotation: ((answer.rotation ?? 0) + 270) % 360, color: otherCol } },
  ];

  const { options, correctIndex, optionKeys } = finalizeOptions<VisualSpec>(
    rng,
    { kind: 'glyph', glyph: answer },
    near,
    (k) => ({ kind: 'glyph', glyph: { ...answer, rotation: (k * 90) % 360, color: cols[k % colorPeriod] } }),
    optionCount
  );

  return {
    id: `pattern_vis_${seed}`,
    signature: `pat_vis_${shape}_${rotStep}_${colorPeriod}_${askIdx}_${JSON.stringify(answer)}`,
    category: 'pattern',
    difficulty,
    prompt: 'Dizideki şekillerin dönüş ve renk kuralını bularak boş bırakılan yere hangisinin geleceğini seçin.',
    stem: { kind: 'sequence', items: display },
    options,
    correctIndex,
    optionKeys,
    explanation: `Şekil her adımda ${rotStep === 90 ? '90° saat yönünde' : '90° saat yönünün tersine'} döner ve renkler ${colorPeriod}'lü sırayla tekrar eder${useCornerDot ? '; siyah nokta da köşelerde saat yönünde ilerler' : ''}.`,
    steps: [
      { title: '1. Yön/dönüş kuralı', detail: `Her adımda ${rotStep === 90 ? 'saat yönünde 90°' : 'saat yönünün tersine 90°'} dönüyor.` },
      { title: '2. Renk sırası', detail: `Renkler ${colorPeriod} adımda bir başa dönüyor (${PALETTE[answer.color].name} sırası geldi).` },
    ],
  };
}
