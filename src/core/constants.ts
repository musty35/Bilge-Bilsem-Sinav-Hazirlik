import type { CategoryId, CategoryMeta, ColorKey } from '../types/bilsem';

// Okabe-Ito esinli, yüksek kontrastlı ve renk körlüğü dostu palet
export const PALETTE: Record<ColorKey, { fill: string; stroke: string; light: string; name: string }> = {
  blue:    { fill: '#2563eb', stroke: '#1e3a8a', light: '#dbeafe', name: 'Mavi' },
  coral:   { fill: '#e11d48', stroke: '#881337', light: '#ffe4e6', name: 'Kırmızı' },
  emerald: { fill: '#059669', stroke: '#064e3b', light: '#d1fae5', name: 'Yeşil' },
  amber:   { fill: '#d97706', stroke: '#78350f', light: '#fef3c7', name: 'Sarı' },
  violet:  { fill: '#7c3aed', stroke: '#4c1d95', light: '#ede9fe', name: 'Mor' },
  slate:   { fill: '#334155', stroke: '#0f172a', light: '#e2e8f0', name: 'Lacivert' },
};

export const COLOR_KEYS: ColorKey[] = ['blue', 'coral', 'emerald', 'amber', 'violet', 'slate'];

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'matrix',
    name: '3×3 Matris Tamamlama',
    shortName: 'Matris',
    group: 'Akıl Yürütme',
    description: 'Satır ve sütunlardaki çift kuralı (şekil, renk, dönüş, birleştirme) çözerek boş kareyi tamamla.',
    howToSolve: [
      'Önce sadece üstten alta veya soldan sağa ŞEKİL değişimine bak.',
      'Sonra RENK, SAYI veya DÖNÜŞ kuralını ayrı kontrol et.',
      'Sadece tek kuralı sağlayan yakın tuzak şıkları ele!',
    ],
  },
  {
    id: 'visualAnalogy',
    name: 'Görsel Analoji (Benzeşim)',
    shortName: 'Görsel Analoji',
    group: 'Akıl Yürütme',
    description: 'Üstteki iki şekil arasındaki dönüşüm kuralını çöz, alttaki şekle eksiksiz uygula.',
    howToSolve: [
      'İlk şekilden ikinciye nelerin değiştiğini listele (renk, şekil, yön, dolgu).',
      'Aynı değişikliklerin TAMAMINI alttaki şekle uygula.',
      'Yarım kural uygulayan yakın çeldiricilere dikkat et.',
    ],
  },
  {
    id: 'semanticAnalogy',
    name: 'Kavramsal İlişki (Analoji)',
    shortName: 'Kavram İlişkisi',
    group: 'Akıl Yürütme',
    description: 'İki kavram arasındaki mantıksal bağı (ürün, araç, yaşam alanı, parça-bütün) bul ve eşleştir.',
    howToSolve: [
      'Üstteki ikiliyi cümle kurarak anlat (ör. "Tavuk yumurta verir").',
      'Aynı cümleyi alttaki kavrama uygula.',
      'Aynı dünyadan olan ama ilişkiyi tutmayan tuzak şıkları ele.',
    ],
  },
  {
    id: 'pattern',
    name: 'Şekil & Kural Örüntüsü',
    shortName: 'Örüntü',
    group: 'Akıl Yürütme',
    description: 'Çift değişkenli şekil dizilerini, dönüş sırasını ve sayı kurallarını keşfet.',
    howToSolve: [
      'Sıradaki şekillerin kaç adımda bir tekrar ettiğini veya döndüğünü say.',
      'Renk ve şekil farklı ritimlerle ilerliyor olabilir, ayrı takip et.',
    ],
  },
  {
    id: 'cubeCount',
    name: '3B İzometrik Küp Sayma',
    shortName: 'Küp Sayma',
    group: 'Uzamsal & 3B',
    description: 'Üç boyutlu yapıdaki görünen ve altta destek olan tüm birim küpleri eksiksiz say.',
    howToSolve: [
      'Yapıyı katman katman (alt kat, orta kat, üst kat) veya sütun sütun say.',
      'Havada duran küp olmaz; üstteki her küpün altında mutlaka destek küp vardır.',
    ],
  },
  {
    id: 'cubeView',
    name: '3B Küp Üstten / Yandan Bakış',
    shortName: 'Küp Görünüm',
    group: 'Uzamsal & 3B',
    description: 'Renkli 3B küp grubuna ok yönünden (üstten veya yandan) bakınca hangi 2B düzen görünür?',
    howToSolve: [
      'Ok yönünden baktığında en öndeki veya en üstteki küpün rengini görürsün.',
      'Sağ-sol ve ön-arka yönlerini karıştırmamak için köşe rengini sabitle.',
    ],
  },
  {
    id: 'cubeNet',
    name: 'Küp Döndürme & Açınım',
    shortName: 'Küp Açınım',
    group: 'Uzamsal & 3B',
    description: 'Açık bir küp katlandığında karşı karşıya gelen yüzü veya dönen küpün yeni halini bul.',
    howToSolve: [
      'Düz bir sırada arada 1 kare bırakarak atlanan iki yüz her zaman KARŞI yüzdür.',
      'Dönen küpte bir yüz sabit kalırken diğer yüzler 90° yer değiştirir.',
    ],
  },
  {
    id: 'symmetry',
    name: 'Ayna & Su Yansıması',
    shortName: 'Simetri',
    group: 'Uzamsal & 3B',
    description: 'Dikey, yatay veya çapraz ayna çizgisine göre şeklin gerçek yansımasını bul.',
    howToSolve: [
      'Ayna çizgisine yakın olan kareler yansımada da çizgiye yakın kalır.',
      'Yansıma ile 180° döndürmeyi karıştırma!',
    ],
  },
  {
    id: 'paperFold',
    name: 'Kağıt Katlama & Delik',
    shortName: 'Kağıt Katlama',
    group: 'Uzamsal & 3B',
    description: 'Katlanıp delik açılan kağıt tamamen açıldığında deliklerin nasıl görüneceğini tahmin et.',
    howToSolve: [
      'Her katlama açıldığında delikler kat çizgisine göre AYNA görüntüsü gibi çoğalır.',
      '1 katlamada delik sayısı 2 katına, 2 katlamada 4 katına çıkar.',
    ],
  },
  {
    id: 'missingPiece',
    name: 'Eksik Parça / Desen',
    shortName: 'Eksik Parça',
    group: 'Görsel Algı & Hafıza',
    description: 'Kesintisiz geometrik desenden çıkarılan eksik karenin tam devamını bul.',
    howToSolve: [
      'Boşluğun üst, alt, sol ve sağ kenarlarındaki renk ve çizgi devamlılığını takip et.',
      '90° dönük veya renkleri ters dönmüş yakın şıkları dikkatlice ele.',
    ],
  },
  {
    id: 'shadow',
    name: 'Gölge & Silüet Eşleştirme',
    shortName: 'Gölge',
    group: 'Görsel Algı & Hafıza',
    description: 'Çok parçalı şekil kompozisyonunun birebir siyah silüet gölgesini ayırt et.',
    howToSolve: [
      'Dış kenar çıkıntılarına, ok yönlerine ve küçük parçaların konumuna bak.',
      'Sadece tek bir parçanın yönü değişmiş tuzak gölgelere dikkat et.',
    ],
  },
  {
    id: 'partWhole',
    name: 'Parça-Bütün & Birleştirme',
    shortName: 'Parça-Bütün',
    group: 'Görsel Algı & Hafıza',
    description: 'Verilen parçaları zihninde birleştirerek (veya eksilterek) doğru tam şekli oluştur.',
    howToSolve: [
      'İki parçadaki toplam kare sayısını sayarak eksik/fazla şıkları hızla daralt.',
      'Köşe çıkıntılarının birbirine nasıl oturduğunu kontrol et.',
    ],
  },
  {
    id: 'cipher',
    name: 'Şifreleme & Kodlama',
    shortName: 'Şifreleme',
    group: 'Sayısal & Şifre',
    description: 'Sembol-rakam eşleştirmelerini çözerek gizli kodun karşılığını bul.',
    howToSolve: [
      'İki satırda ORTAK olan sembolü ve iki şifrede ORTAK olan rakamı bul.',
      'Konum sırasına (1., 2., 3. sıra) dikkat ederek her sembolü kesinleştir.',
    ],
  },
  {
    id: 'balance',
    name: 'Terazi & Figürsel Eşitlik',
    shortName: 'Terazi & Denklem',
    group: 'Sayısal & Şifre',
    description: 'Denge terazileri ve şekil denklemleriyle bilinmeyen şeklin değerini veya dengesini bul.',
    howToSolve: [
      'Aynı şekillerin toplamından önce 1 şeklin değerini bul.',
      'Terazide her iki kefeden aynı şekli çıkardığında denge bozulmaz.',
    ],
  },
  {
    id: 'memory',
    name: 'Görsel Hafıza',
    shortName: 'Görsel Hafıza',
    group: 'Görsel Algı & Hafıza',
    description: 'Kısa süre gösterilen 3×3 tablodaki şekillerin yerini ve rengini aklında tut.',
    howToSolve: [
      'Şekilleri tek tek değil, bir desen veya hikâye gibi gruplayarak kodla (ör. "Üst sol mavi kare").',
      'Süre dolduktan sonra hem konum hem renk doğruluğunu kontrol et.',
    ],
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
) as Record<CategoryId, CategoryMeta>;

export class SeededRNG {
  private s: number;
  constructor(seed: number) {
    this.s = (seed >>> 0) || 123456789;
  }
  next(): number {
    let t = (this.s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }
  pick<T>(arr: readonly T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }
  shuffle<T>(arr: readonly T[]): T[] {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  sample<T>(arr: readonly T[], k: number): T[] {
    return this.shuffle(arr).slice(0, k);
  }
}

export function stableKey(v: unknown): string {
  return JSON.stringify(v);
}

/**
 * Doğru cevabı ve yakın çeldiricileri alır, kopyaları kesinlikle eler,
 * istenen şık sayısına (4 veya 5) tamamlar ve deterministik olarak karıştırır.
 */
export function finalizeOptions<T>(
  rng: SeededRNG,
  correct: T,
  nearDistractors: T[],
  fallbackFactory: (attempt: number) => T,
  optionCount: 4 | 5
): { options: T[]; correctIndex: number; optionKeys: string[] } {
  const seen = new Set<string>();
  const cKey = stableKey(correct);
  seen.add(cKey);
  const uniqueDistractors: Array<{ item: T; key: string }> = [];

  for (const d of nearDistractors) {
    const k = stableKey(d);
    if (!seen.has(k)) {
      seen.add(k);
      uniqueDistractors.push({ item: d, key: k });
    }
    if (uniqueDistractors.length >= optionCount - 1) break;
  }

  let guard = 0;
  while (uniqueDistractors.length < optionCount - 1 && guard < 120) {
    const cand = fallbackFactory(guard++);
    const k = stableKey(cand);
    if (!seen.has(k)) {
      seen.add(k);
      uniqueDistractors.push({ item: cand, key: k });
    }
  }

  const packed = [
    { item: correct, key: cKey, isCorrect: true },
    ...uniqueDistractors.slice(0, optionCount - 1).map((d) => ({ ...d, isCorrect: false })),
  ];
  const shuffled = rng.shuffle(packed);
  return {
    options: shuffled.map((p) => p.item),
    correctIndex: shuffled.findIndex((p) => p.isCorrect),
    optionKeys: shuffled.map((p) => p.key),
  };
}

export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function daysUntil(dateStr: string): number {
  const target = new Date(`${dateStr}T00:00:00`);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}
