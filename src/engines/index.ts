import { CATEGORIES, SeededRNG } from '../core/constants';
import type { CategoryId, DifficultyTier, Question } from '../types/bilsem';
import { generateBalanceQuestion, generateCipherQuestion } from './numericEngines';
import {
  generateMemoryQuestion,
  generateMissingPieceQuestion,
  generatePartWholeQuestion,
  generateShadowQuestion,
} from './perceptionEngines';
import {
  generateMatrixQuestion,
  generatePatternQuestion,
  generateSemanticAnalogyQuestion,
  generateVisualAnalogyQuestion,
} from './reasoningEngines';
import {
  generateCubeCountQuestion,
  generateCubeNetQuestion,
  generateCubeViewQuestion,
  generatePaperFoldQuestion,
  generateSymmetryQuestion,
} from './spatialEngines';

export function generateQuestion(
  category: CategoryId,
  difficulty: DifficultyTier,
  seed: number,
  optionCount: 4 | 5 = 4
): Question {
  switch (category) {
    case 'matrix':
      return generateMatrixQuestion(difficulty, seed, optionCount);
    case 'visualAnalogy':
      return generateVisualAnalogyQuestion(difficulty, seed, optionCount);
    case 'semanticAnalogy':
      return generateSemanticAnalogyQuestion(difficulty, seed, optionCount);
    case 'pattern':
      return generatePatternQuestion(difficulty, seed, optionCount);
    case 'cubeCount':
      return generateCubeCountQuestion(difficulty, seed, optionCount);
    case 'cubeView':
      return generateCubeViewQuestion(difficulty, seed, optionCount);
    case 'cubeNet':
      return generateCubeNetQuestion(difficulty, seed, optionCount);
    case 'symmetry':
      return generateSymmetryQuestion(difficulty, seed, optionCount);
    case 'paperFold':
      return generatePaperFoldQuestion(difficulty, seed, optionCount);
    case 'missingPiece':
      return generateMissingPieceQuestion(difficulty, seed, optionCount);
    case 'shadow':
      return generateShadowQuestion(difficulty, seed, optionCount);
    case 'partWhole':
      return generatePartWholeQuestion(difficulty, seed, optionCount);
    case 'cipher':
      return generateCipherQuestion(difficulty, seed, optionCount);
    case 'balance':
      return generateBalanceQuestion(difficulty, seed, optionCount);
    case 'memory':
      return generateMemoryQuestion(difficulty, seed, optionCount);
  }
}

/**
 * Oturum içinde tekrar döngüsüne girmeyi önleyen (signature deduplication) toplu soru üretici.
 */
export function generateUniqueQuestion(
  category: CategoryId,
  difficulty: DifficultyTier,
  usedSignatures: Set<string>,
  optionCount: 4 | 5 = 4,
  baseSeed?: number
): Question {
  const startSeed = baseSeed ?? Math.floor(Math.random() * 1_000_000_000);
  let last!: Question;
  for (let attempt = 0; attempt < 24; attempt++) {
    const q = generateQuestion(category, difficulty, startSeed + attempt * 7919, optionCount);
    last = q;
    if (!usedSignatures.has(q.signature)) {
      usedSignatures.add(q.signature);
      return q;
    }
  }
  usedSignatures.add(last.signature);
  return last;
}

/**
 * Gerçekçi MEB 3. Sınıf Tablet Deneme Sınavı oluşturucu (30 / 50 / 70 soru).
 * Tüm 15 kategoriyi dengeli dağıtır ve zorluk basamaklarını (Kolay %25, Sınav Düzeyi %50, İleri %25) dengeler.
 */
export function generateExamQuestions(totalCount: 30 | 50 | 70, optionCount: 4 | 5 = 4, seed = Date.now()): Question[] {
  const rng = new SeededRNG(seed);
  const cats = CATEGORIES.map((c) => c.id);
  const used = new Set<string>();
  const plan: Array<{ category: CategoryId; difficulty: DifficultyTier }> = [];

  for (let i = 0; i < totalCount; i++) {
    const category = cats[i % cats.length];
    const ratio = i / totalCount;
    const difficulty: DifficultyTier = ratio < 0.25 ? 1 : ratio < 0.75 ? 2 : 3;
    plan.push({ category, difficulty });
  }

  // Soruları hafifçe karıştır ama genel akış basitten zora doğru kalsın (blok içi karıştırma)
  const blockSize = Math.max(5, Math.floor(totalCount / 3));
  const ordered: typeof plan = [];
  for (let i = 0; i < plan.length; i += blockSize) {
    ordered.push(...rng.shuffle(plan.slice(i, i + blockSize)));
  }

  return ordered.map((item, idx) =>
    generateUniqueQuestion(item.category, item.difficulty, used, optionCount, seed + idx * 104729)
  );
}
