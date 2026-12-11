import { CATEGORIES, todayKey } from './constants';
import type { CategoryId, ChildProfile, DifficultyTier, SkillRating } from '../types/bilsem';

export function createInitialRatings(): Record<CategoryId, SkillRating> {
  const out = {} as Record<CategoryId, SkillRating>;
  for (const c of CATEGORIES) {
    out[c.id] = {
      elo: 1.6, // 3. sınıf başlangıç noktası (1.0 - 3.5)
      attempts: 0,
      correct: 0,
      totalSec: 0,
      fastWrong: 0,
      slowCorrect: 0,
      streak: 0,
    };
  }
  return out;
}

/**
 * IRT / Elo lojistik modeli (~%70 ideal öğrenme başarısı hedefi).
 * Hızlı yanlış (<8 sn) ve yavaş doğru (>35 sn) davranışlarını da kaydeder.
 */
export function updateSkillRating(
  prev: SkillRating,
  difficulty: DifficultyTier,
  correct: boolean,
  elapsedSec: number
): SkillRating {
  const expected = 1 / (1 + Math.exp(-(prev.elo - difficulty)));
  const kFactor = prev.attempts < 5 ? 0.55 : 0.35;
  const rawNext = prev.elo + kFactor * ((correct ? 1 : 0) - expected);
  const elo = Math.max(1.0, Math.min(3.5, Number(rawNext.toFixed(2))));

  const nextStreak = correct ? prev.streak + 1 : 0;
  let nextReviewDay = prev.nextReviewDay;
  if (!correct) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    nextReviewDay = todayKey(tomorrow);
  } else if (nextStreak >= 3) {
    nextReviewDay = undefined;
  }

  return {
    elo,
    attempts: prev.attempts + 1,
    correct: prev.correct + (correct ? 1 : 0),
    totalSec: Number((prev.totalSec + Math.min(elapsedSec, 180)).toFixed(1)),
    fastWrong: prev.fastWrong + (!correct && elapsedSec < 8 ? 1 : 0),
    slowCorrect: prev.slowCorrect + (correct && elapsedSec > 35 ? 1 : 0),
    streak: nextStreak,
    nextReviewDay,
  };
}

export function difficultyForRating(rating: SkillRating): DifficultyTier {
  if (rating.elo < 1.55) return 1;
  if (rating.elo < 2.55) return 2;
  return 3;
}

/**
 * Zayıf alanlara ve henüz denenmemiş kategorilere ağırlık vererek sıradaki kategoriyi seçer.
 */
export function pickAdaptiveCategory(
  ratings: Record<CategoryId, SkillRating>,
  excludeRecent: CategoryId[] = []
): CategoryId {
  const today = todayKey();
  const candidates = CATEGORIES.map((c) => {
    const r = ratings[c.id];
    const acc = r.attempts > 0 ? r.correct / r.attempts : 0.5;
    let weight = 1.0;
    if (r.attempts < 2) weight += 2.2; // Keşif önceliği
    if (r.attempts >= 2 && acc < 0.7) weight += (0.75 - acc) * 5.0; // Zayıf alan güçlendirme
    if (r.nextReviewDay && r.nextReviewDay <= today) weight += 1.8; // Aralıklı tekrar
    if (excludeRecent.includes(c.id)) weight *= 0.25; // Art arda tekrarı azalt
    return { id: c.id, weight };
  });

  const totalW = candidates.reduce((s, x) => s + x.weight, 0);
  let pick = Math.random() * totalW;
  for (const item of candidates) {
    pick -= item.weight;
    if (pick <= 0) return item.id;
  }
  return candidates[0].id;
}

export function getWeakestCategories(ratings: Record<CategoryId, SkillRating>, count = 3): CategoryId[] {
  return [...CATEGORIES]
    .sort((a, b) => {
      const ra = ratings[a.id];
      const rb = ratings[b.id];
      const scoreA = ra.attempts === 0 ? 0.55 : ra.correct / ra.attempts;
      const scoreB = rb.attempts === 0 ? 0.55 : rb.correct / rb.attempts;
      return scoreA - scoreB || ra.elo - rb.elo;
    })
    .slice(0, count)
    .map((c) => c.id);
}

export interface RankInfo {
  title: string;
  minXp: number;
  nextXp: number | null;
}

export const RANKS: RankInfo[] = [
  { title: 'Genç Kâşif', minXp: 0, nextXp: 120 },
  { title: 'Dikkat Avcısı', minXp: 120, nextXp: 300 },
  { title: 'Kural Çözücü', minXp: 300, nextXp: 600 },
  { title: 'Uzay Mimarı', minXp: 600, nextXp: 1000 },
  { title: 'Usta Stratejist', minXp: 1000, nextXp: 1600 },
  { title: 'Büyük Bilge', minXp: 1600, nextXp: null },
];

export function getRankForXp(xp: number): RankInfo {
  let cur = RANKS[0];
  for (const r of RANKS) {
    if (xp >= r.minXp) cur = r;
  }
  return cur;
}

export interface DailyMissionSpec {
  id: string;
  title: string;
  subtitle: string;
  questionCount: number;
  rewardStars: number;
  categories: CategoryId[];
}

/**
 * 11 Günlük Sınava Hazırlık Planı: Her gün dengeli ve kilit olmadan erişilebilir 3 odaklı görev!
 */
export function buildDailyMissions(profile: ChildProfile): DailyMissionSpec[] {
  const weak = getWeakestCategories(profile.ratings, 3);
  return [
    {
      id: 'weak_boost',
      title: 'Zayıf Alan Güçlendirme',
      subtitle: 'En çok gelişime açık 3 konuda 9 hedefli soru',
      questionCount: 9,
      rewardStars: 12,
      categories: weak,
    },
    {
      id: 'spatial_sprint',
      title: '3B & Uzamsal Zekâ Turu',
      subtitle: 'Küp sayma, üstten görünüm, açınım, simetri ve kağıt katlama',
      questionCount: 10,
      rewardStars: 14,
      categories: ['cubeCount', 'cubeView', 'cubeNet', 'symmetry', 'paperFold'],
    },
    {
      id: 'logic_mix',
      title: 'Matris, Analoji & Şifre Karması',
      subtitle: 'Çift kurallı matris, görsel/kavramsal analoji, şifre ve terazi',
      questionCount: 10,
      rewardStars: 14,
      categories: ['matrix', 'visualAnalogy', 'semanticAnalogy', 'cipher', 'balance'],
    },
  ];
}
