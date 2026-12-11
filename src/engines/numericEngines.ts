import { COLOR_KEYS, finalizeOptions, SeededRNG } from '../core/constants';
import type { DifficultyTier, GeoShape, GlyphSpec, Question, ScalePanSpec, VisualSpec } from '../types/bilsem';

const CIPHER_SHAPES: GeoShape[] = ['circle', 'square', 'triangle', 'star', 'diamond', 'hexagon', 'cross', 'pentagon'];

// ==========================================
// 13. ŞİFRELEME & KODLAMA (Kesin Tek Çözümlü!)
// ==========================================
export function generateCipherQuestion(difficulty: DifficultyTier, seed: number, optionCount: 4 | 5): Question {
  const rng = new SeededRNG(seed);
  const len = difficulty === 1 ? 3 : 4;
  const symbolPoolCount = len + 1; // 4 sembol (len=3) veya 5 sembol (len=4)

  const shapes = rng.sample(CIPHER_SHAPES, symbolPoolCount);
  const colors = rng.sample(COLOR_KEYS, symbolPoolCount);
  const digits = rng.sample(['1', '2', '3', '4', '5', '6', '7', '8', '9'], symbolPoolCount);

  const symbols: GlyphSpec[] = shapes.map((s, i) => ({ shape: s, color: colors[i], fill: 'solid' }));
  const codeOf = (idxs: number[]) => idxs.map((i) => digits[i]).join(' ');

  // Kesin çözülebilirlik garantisi:
  // Her satır farklı ama semboller arasında kesişim (ortak konum/sembol) olacak şekilde belirlenir.
  // Sembol sırası: 0..symbolPoolCount-1
  let rowIdxs: number[][];
  let askIdxs: number[];

  if (len === 3) {
    // 4 sembol (0,1,2,3) -> 3 ipucu satırı her sembolü benzersiz çözer
    rowIdxs = [
      [0, 1, 2],
      [1, 2, 3],
      [2, 0, 3],
    ];
    askIdxs = rng.shuffle([0, 1, 2, 3]).slice(0, 3);
    // Sorulan dizi ipucu satırlarından biriyle birebir aynı olmasın
    if (rowIdxs.some((r) => r.join(',') === askIdxs.join(','))) {
      askIdxs = [3, 1, 0];
    }
  } else {
    // 5 sembol (0,1,2,3,4) -> 3 ipucu satırı (her sembolün rakamı benzersiz tespit edilir)
    rowIdxs = [
      [0, 1, 2, 3],
      [1, 2, 3, 4],
      [4, 0, 2, 1],
    ];
    askIdxs = [3, 0, 4, 2];
    if (difficulty === 3) {
      askIdxs = rng.shuffle([0, 1, 2, 3, 4]).slice(0, 4);
      if (rowIdxs.some((r) => r.join(',') === askIdxs.join(','))) {
        askIdxs = [4, 3, 1, 0];
      }
    }
  }

  const rows = rng.shuffle(rowIdxs).map((idxs) => ({
    glyphs: idxs.map((i) => symbols[i]),
    code: codeOf(idxs),
  }));
  const askGlyphs = askIdxs.map((i) => symbols[i]);
  const correctCode = codeOf(askIdxs);

  // Yakın çeldiriciler: AYNI rakam havuzundan 2 rakam yer değişmiş, ters çevrilmiş veya 1 rakam başka sembolle karışmış!
  const swapCode = (a: number, b: number) => {
    const arr = [...askIdxs];
    [arr[a], arr[b]] = [arr[b], arr[a]];
    return codeOf(arr);
  };
  const unusedIdx = Array.from({ length: symbolPoolCount }, (_, i) => i).find((i) => !askIdxs.includes(i)) ?? 0;
  const replacePos = (pos: number) => {
    const arr = [...askIdxs];
    arr[pos] = unusedIdx;
    return codeOf(arr);
  };

  const nearCodes = [
    swapCode(0, 1),
    swapCode(len - 2, len - 1),
    replacePos(0),
    replacePos(len - 1),
    codeOf([...askIdxs].reverse()),
  ];

  const { options, correctIndex, optionKeys } = finalizeOptions<VisualSpec>(
    rng,
    { kind: 'text', text: correctCode, accent: 'slate' },
    nearCodes.map((c) => ({ kind: 'text', text: c, accent: 'slate' })),
    (k) => ({ kind: 'text', text: codeOf(rng.shuffle(askIdxs)), accent: 'slate' }),
    optionCount
  );

  return {
    id: `cipher_${seed}`,
    signature: `cip_${len}_${askIdxs.join('')}_${digits.join('')}`,
    category: 'cipher',
    difficulty,
    prompt: 'Üstteki şifre satırlarını inceleyerek her şeklin rakamını bulun ve alttaki dizinin şifresini seçin.',
    stem: { kind: 'cipherBoard', rows, askGlyphs },
    options,
    correctIndex,
    optionKeys,
    explanation: `Her sembol kendi sırasındaki rakama karşılık gelir. İstenen şekiller sırasıyla ${correctCode} şifresini oluşturur.`,
    steps: [
      { title: '1. Konuma göre rakamları eşleştir', detail: 'Her satırda 1. şekil 1. rakama, 2. şekil 2. rakama karşılık gelir.' },
      { title: '2. Ortak şekillerden doğrula', detail: `İki farklı satırda görünen aynı şeklin aynı rakamı aldığını doğrula → Cevap: ${correctCode}.` },
    ],
  };
}

// ==========================================
// 14. TERAZİ DENGE & FİGÜRSEL EŞİTLİK (Cebirsel Mantık)
// ==========================================
export function generateBalanceQuestion(difficulty: DifficultyTier, seed: number, optionCount: 4 | 5): Question {
  const rng = new SeededRNG(seed);
  const shapes = rng.sample(CIPHER_SHAPES, 3);
  const colors = rng.sample(COLOR_KEYS, 3);
  const A = { shape: shapes[0], color: colors[0] };
  const B = { shape: shapes[1], color: colors[1] };
  const C = { shape: shapes[2], color: colors[2] };

  // %50 Terazili Denge, %50 Sayısal Şekil Denklemi
  if (rng.next() < 0.5) {
    // Terazi Denge:
    // Tier 1: A = 2B, B = 2C -> A = 4C
    // Tier 2: A + C = B + B + C (sadeleştirme!) ve B = 2C -> A = 4C  veya  A = B + C, B = 2C -> A = 3C
    // Tier 3: A = B + C, B = 2C -> A + B = 5C!
    let scales: ScalePanSpec[];
    let askLeft: Array<{ shape: GeoShape; color: typeof colors[0] }>;
    let ansCount: number;
    let explain: string;
    let steps: Array<{ title: string; detail: string }>;

    if (difficulty === 1) {
      scales = [
        { left: [A], right: [B, B] },
        { left: [B], right: [C, C] },
      ];
      askLeft = [A];
      ansCount = 4;
      explain = '1 tane ilk şekil 2 orta şekle, her orta şekil de 2 küçük şekle eşitse: 2 × 2 = 4 küçük şekil eder.';
      steps = [
        { title: '1. İkinci teraziyi kullan', detail: '1 orta şekil = 2 küçük şekil.' },
        { title: '2. Yerine koy', detail: '1 büyük şekil = 2 orta şekil = 2 + 2 = 4 küçük şekil.' },
      ];
    } else if (difficulty === 2) {
      scales = [
        { left: [A, C], right: [B, B, C] },
        { left: [B], right: [C, C] },
      ];
      askLeft = [A];
      ansCount = 4;
      explain = 'İlk terazide her iki kefeden ortak küçük şekli çıkarınca 1 büyük = 2 orta kalır. Her orta 2 küçük olduğundan cevap 4 küçük şekildir.';
      steps = [
        { title: '1. Ortak şekli iki kefeden sil', detail: 'İlk teraziden birer tane 3. şekli çıkarınca denge bozulmaz: 1. şekil = 2 tane 2. şekil.' },
        { title: '2. Dönüştür', detail: 'Her 2. şekil yerine 2 tane 3. şekil koy → toplam 4 tane!' },
      ];
    } else {
      scales = [
        { left: [A], right: [B, C] },
        { left: [B], right: [C, C] },
      ];
      askLeft = [A, B];
      ansCount = 5;
      explain = '2. şekil = 2 küçük, 1. şekil = 2. şekil + 1 küçük = 3 küçük eder. İkisinin toplamı 3 + 2 = 5 küçük şekildir.';
      steps = [
        { title: '1. Her şekli en küçük cinsinden yaz', detail: '2. şekil = 2 birim, 1. şekil = 2 + 1 = 3 birim.' },
        { title: '2. İstenen kefeyi topla', detail: '3 birim + 2 birim = 5 birim!' },
      ];
    }

    const mkGroup = (arr: Array<{ shape: GeoShape; color: typeof colors[0] }>): VisualSpec => ({ kind: 'shapeGroup', items: arr });
    const correctOpt = mkGroup(Array.from({ length: ansCount }, () => C));
    const near: VisualSpec[] = [
      mkGroup(Array.from({ length: ansCount - 1 }, () => C)),
      mkGroup(Array.from({ length: ansCount + 1 }, () => C)),
      mkGroup(Array.from({ length: Math.max(2, ansCount - 2) }, () => C)),
      mkGroup([B, C, C]),
      mkGroup([B, B, B]),
    ];

    const { options, correctIndex, optionKeys } = finalizeOptions<VisualSpec>(
      rng,
      correctOpt,
      near,
      (k) => mkGroup(Array.from({ length: k + 2 }, () => C)),
      optionCount
    );

    return {
      id: `balance_scale_${seed}`,
      signature: `bal_sc_${difficulty}_${shapes.join('')}`,
      category: 'balance',
      difficulty,
      prompt: 'Üstteki eşitliklere göre son terazinin dengede kalması için soru işareti (?) yerine hangisi konmalıdır?',
      stem: { kind: 'balanceBoard', scales, askLeft },
      options,
      correctIndex,
      optionKeys,
      explanation: explain,
      steps,
    };
  }

  // Sayısal Şekil Denklemi (3. sınıf favori figürsel cebir!)
  const valA = rng.int(3, 9);
  const valB = rng.int(2, 8);
  const valC = rng.int(2, 9);

  const rows =
    difficulty === 1
      ? [
          { terms: [A, A], result: valA * 2 },
          { terms: [A, B], result: valA + valB },
        ]
      : [
          { terms: [A, A], result: valA * 2 },
          { terms: [A, B], result: valA + valB },
          { terms: [B, C], result: valB + valC },
        ];

  const askTerms = difficulty === 1 ? [B, B] : difficulty === 2 ? [A, C] : [A, B, C];
  const ans = difficulty === 1 ? valB * 2 : difficulty === 2 ? valA + valC : valA + valB + valC;

  const nearNums = [ans - 1, ans + 1, ans - 2, ans + 2, valA + valB, valB + valC].filter((x) => x > 0 && x !== ans);

  const { options, correctIndex, optionKeys } = finalizeOptions<VisualSpec>(
    rng,
    { kind: 'text', text: String(ans), accent: 'emerald' },
    nearNums.map((n) => ({ kind: 'text', text: String(n), accent: 'emerald' })),
    (k) => ({ kind: 'text', text: String(ans + k + 3), accent: 'emerald' }),
    optionCount
  );

  return {
    id: `balance_eq_${seed}`,
    signature: `bal_eq_${difficulty}_${valA}_${valB}_${valC}`,
    category: 'balance',
    difficulty,
    prompt: 'Her şekil bir sayıyı temsil etmektedir. Verilen eşitliklere göre soru işareti (?) kaçtır?',
    stem: { kind: 'equationBoard', rows, askTerms },
    options,
    correctIndex,
    optionKeys,
    explanation: `İlk satırdan 1. şekil = ${valA}, ikinci satırdan 2. şekil = ${valB}${difficulty > 1 ? `, üçüncü satırdan 3. şekil = ${valC}` : ''} bulunur. İstenen toplam = ${ans}.`,
    steps: [
      { title: '1. Aynı iki şeklin toplamını ikiye böl', detail: `${valA * 2} ÷ 2 = ${valA} (1. şeklin değeri).` },
      { title: '2. Diğer şekilleri sırayla bul', detail: `2. şekil = ${valA + valB} - ${valA} = ${valB}${difficulty > 1 ? `, 3. şekil = ${valB + valC} - ${valB} = ${valC}` : ''}. Sonuç: ${ans}.` },
    ],
  };
}
