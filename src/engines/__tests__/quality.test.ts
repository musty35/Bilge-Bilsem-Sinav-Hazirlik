import { describe, expect, it } from 'vitest';
import { createInitialRatings, difficultyForRating, pickAdaptiveCategory, updateSkillRating } from '../../core/adaptive';
import { CATEGORIES } from '../../core/constants';
import { generateExamQuestions, generateQuestion } from '../index';
import type { DifficultyTier } from '../../types/bilsem';

describe('Bilge — 15 Prosedürel Soru Motoru Kalite & Yakın Çeldirici Doğrulaması', () => {
  const tiers: DifficultyTier[] = [1, 2, 3];
  const optionCounts: Array<4 | 5> = [4, 5];

  for (const cat of CATEGORIES) {
    it(`${cat.id} (${cat.shortName}): 3 zorluk × 4/5 şık × 40 tohumda tek doğru, 0 kopya şık ve adım adım çözüm`, () => {
      const posCounts4 = [0, 0, 0, 0];
      const uniqueSignatures = new Set<string>();

      for (const tier of tiers) {
        for (const optCount of optionCounts) {
          for (let i = 0; i < 40; i++) {
            const seed = 10000 + tier * 1000 + optCount * 100 + i * 37;
            const q = generateQuestion(cat.id, tier, seed, optCount);

            expect(q.category).toBe(cat.id);
            expect(q.prompt.trim().length).toBeGreaterThan(10);
            expect(q.explanation.trim().length).toBeGreaterThan(10);
            expect(q.steps.length).toBeGreaterThanOrEqual(2);
            expect(q.options.length).toBe(optCount);
            expect(q.correctIndex).toBeGreaterThanOrEqual(0);
            expect(q.correctIndex).toBeLessThan(optCount);

            // Kesinlikle kopya şık olmamalı
            const uniqueKeys = new Set(q.optionKeys);
            expect(uniqueKeys.size).toBe(optCount);

            if (optCount === 4) posCounts4[q.correctIndex]++;
            uniqueSignatures.add(q.signature);
          }
        }
      }

      // Doğru cevap konum dağılımında bariz sızıntı olmamalı (her pozisyon en az 10 kez gelmeli, 120 soruda)
      for (const c of posCounts4) {
        expect(c).toBeGreaterThanOrEqual(10);
      }

      // Tekrar döngüsüne girmeme: en az 8 farklı soru imzası (kavramsal bankada 16 çift, prosedürellerde çok daha fazla)
      expect(uniqueSignatures.size).toBeGreaterThanOrEqual(8);
    });
  }

  it('MEB 3. Sınıf Deneme Sınavı (50 soru) tüm 15 kategoriyi dengeli içerir ve tekrarsızdır', () => {
    const exam = generateExamQuestions(50, 4, 20261221);
    expect(exam.length).toBe(50);
    const catsSeen = new Set(exam.map((q) => q.category));
    expect(catsSeen.size).toBe(15);
    const sigs = new Set(exam.map((q) => q.signature));
    expect(sigs.size).toBeGreaterThanOrEqual(45);
  });

  it('Elo adaptif motoru doğru/yanlış, aceleci yanlış (<8sn) ve yavaş doğru (>35sn) istatistiklerini doğru işler', () => {
    const ratings = createInitialRatings();
    let r = ratings.matrix;
    const startElo = r.elo;

    // 3 zor soruyu doğru çöz → Elo yükselir
    r = updateSkillRating(r, 3, true, 18);
    r = updateSkillRating(r, 3, true, 42); // >35sn -> slowCorrect
    r = updateSkillRating(r, 3, true, 22);
    expect(r.elo).toBeGreaterThan(startElo);
    expect(r.slowCorrect).toBe(1);
    expect(r.streak).toBe(3);

    // Aceleci yanlış (<8sn) → Elo düşer, fastWrong artar, streak sıfırlanır
    const beforeFail = r.elo;
    r = updateSkillRating(r, 2, false, 4);
    expect(r.elo).toBeLessThan(beforeFail);
    expect(r.fastWrong).toBe(1);
    expect(r.streak).toBe(0);
    expect(r.nextReviewDay).toBeTruthy();

    expect([1, 2, 3]).toContain(difficultyForRating(r));
    const nextCat = pickAdaptiveCategory({ ...ratings, matrix: r });
    expect(CATEGORIES.some((c) => c.id === nextCat)).toBe(true);
  });
});
