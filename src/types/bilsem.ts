export type CategoryId =
  | 'matrix'
  | 'visualAnalogy'
  | 'semanticAnalogy'
  | 'pattern'
  | 'cubeCount'
  | 'cubeView'
  | 'cubeNet'
  | 'symmetry'
  | 'paperFold'
  | 'missingPiece'
  | 'shadow'
  | 'partWhole'
  | 'cipher'
  | 'balance'
  | 'memory';

export type DifficultyTier = 1 | 2 | 3; // 1: Başlangıç, 2: 3. Sınıf Sınav Düzeyi, 3: İleri

export type ColorKey = 'blue' | 'coral' | 'emerald' | 'amber' | 'violet' | 'slate';

export type GeoShape =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'diamond'
  | 'pentagon'
  | 'hexagon'
  | 'star'
  | 'arrow'
  | 'halfCircle'
  | 'crescent'
  | 'cross'
  | 'trapezoid'
  | 'Lshape'
  | 'flag';

export type FillStyle = 'solid' | 'outline' | 'striped' | 'dotted';

export type IconId =
  | 'chicken' | 'egg' | 'sheep' | 'wool' | 'cow' | 'milk' | 'bee' | 'honey' | 'grass' | 'barn'
  | 'fish' | 'sea' | 'bird' | 'nest' | 'camel' | 'desert' | 'penguin' | 'ice' | 'forest' | 'tree'
  | 'leaf' | 'apple' | 'seed' | 'flower' | 'sun' | 'moon' | 'rain' | 'umbrella' | 'snow' | 'coat'
  | 'pencil' | 'notebook' | 'brush' | 'palette' | 'scissors' | 'paper' | 'key' | 'lock' | 'hammer' | 'nail'
  | 'car' | 'wheel' | 'ship' | 'anchor' | 'plane' | 'wing' | 'train' | 'rail' | 'bike' | 'helmet'
  | 'book' | 'glasses' | 'clock' | 'thermometer' | 'compass' | 'magnet' | 'bulb' | 'battery'
  | 'doctor' | 'stethoscope' | 'chef' | 'pot' | 'firefighter' | 'truck' | 'astronaut' | 'rocket';

export interface GlyphSpec {
  shape: GeoShape;
  color: ColorKey;
  fill?: FillStyle;
  rotation?: number; // 0, 90, 180, 270
  scale?: number;    // 0.65 - 1.15
  count?: number;    // 1 - 4 arranged cleanly
  innerShape?: GeoShape;
  innerColor?: ColorKey;
  mirrorX?: boolean;
  dotCorner?: 0 | 1 | 2 | 3; // 0:TL 1:TR 2:BR 3:BL
}

export interface GridCellSpec {
  filled?: boolean;
  color?: ColorKey;
  glyph?: GlyphSpec;
  symbol?: string;
}

export interface MosaicSpec {
  size: number; // e.g. 4 or 6
  pattern: 'stripes' | 'checker' | 'rings' | 'triangles' | 'diamonds' | 'labyrinth';
  colors: [ColorKey, ColorKey, ColorKey];
  missingRow?: number;
  missingCol?: number;
  patchRow?: number;
  patchCol?: number;
  patchRotation?: number;
  flipColors?: boolean;
}

export interface ShadowPartSpec {
  shape: GeoShape;
  x: number; // 0..100
  y: number; // 0..100
  size: number;
  rotation: number;
  color?: ColorKey;
}

export interface CubeNetCell {
  r: number;
  c: number;
  symbol: GeoShape;
  color: ColorKey;
}

export interface ScalePanSpec {
  left: Array<{ shape: GeoShape; color: ColorKey }>;
  right: Array<{ shape: GeoShape; color: ColorKey }>;
}

export interface PaperHoleSpec {
  x: number; // 0..1 normalized
  y: number; // 0..1 normalized
  shape: 'circle' | 'square' | 'triangle' | 'diamond';
}

export type VisualSpec =
  | { kind: 'glyph'; glyph: GlyphSpec }
  | { kind: 'text'; text: string; subtext?: string; accent?: ColorKey }
  | { kind: 'iconCard'; icon: IconId; label: string }
  | { kind: 'matrix'; size: 2 | 3; cells: Array<GlyphSpec | null> }
  | { kind: 'gridMerge'; size: 3; rows: Array<[number[][], number[][], number[][] | null]>; color: ColorKey }
  | { kind: 'visualAnalogy'; a: GlyphSpec; b: GlyphSpec; c: GlyphSpec }
  | { kind: 'semanticAnalogy'; a: { icon: IconId; label: string }; b: { icon: IconId; label: string }; c: { icon: IconId; label: string } }
  | { kind: 'sequence'; items: Array<GlyphSpec | null> }
  | { kind: 'numberSeq'; values: Array<number | null> }
  | { kind: 'isoCubes'; heights: number[][]; color?: ColorKey; colored?: Array<{ r: number; c: number; z: number; color: ColorKey }>; arrow?: 'top' | 'front' | 'right' }
  | { kind: 'projGrid'; grid: Array<Array<ColorKey | null>> }
  | { kind: 'cubeNet'; cells: CubeNetCell[]; highlightIdx?: number; askOpposite?: boolean }
  | { kind: 'cube3d'; top: { shape: GeoShape; color: ColorKey }; front: { shape: GeoShape; color: ColorKey }; right: { shape: GeoShape; color: ColorKey } }
  | { kind: 'symBoard'; size: number; cells: Array<Array<ColorKey | null>>; axis: 'vertical' | 'horizontal' | 'diagonal' }
  | { kind: 'miniGrid'; size: number; cells: Array<Array<ColorKey | null>> }
  | { kind: 'paperFoldPrompt'; folds: Array<'horizontal' | 'vertical'>; holes: PaperHoleSpec[] }
  | { kind: 'paperUnfolded'; holes: PaperHoleSpec[]; creaseX?: boolean; creaseY?: boolean }
  | { kind: 'mosaicBoard'; spec: MosaicSpec }
  | { kind: 'mosaicPatch'; spec: MosaicSpec }
  | { kind: 'shadowScene'; parts: ShadowPartSpec[]; silhouette: boolean }
  | { kind: 'pieceSplit'; target: number[][]; color: ColorKey; pieces?: Array<{ cells: number[][]; color: ColorKey }> }
  | { kind: 'piecePair'; a: number[][]; b: number[][]; colorA: ColorKey; colorB: ColorKey }
  | { kind: 'cipherBoard'; rows: Array<{ glyphs: GlyphSpec[]; code: string }>; askGlyphs: GlyphSpec[] }
  | { kind: 'balanceBoard'; scales: ScalePanSpec[]; askLeft: Array<{ shape: GeoShape; color: ColorKey }> }
  | { kind: 'equationBoard'; rows: Array<{ terms: Array<{ shape: GeoShape; color: ColorKey }>; result: number }>; askTerms: Array<{ shape: GeoShape; color: ColorKey }> }
  | { kind: 'shapeGroup'; items: Array<{ shape: GeoShape; color: ColorKey }> }
  | { kind: 'memoryBoard'; size: 3; cells: Array<Array<GlyphSpec | null>>; showMs: number };

export interface SolutionStep {
  title: string;
  detail: string;
}

export interface Question {
  id: string;
  signature: string;
  category: CategoryId;
  difficulty: DifficultyTier;
  prompt: string;
  stem: VisualSpec;
  options: VisualSpec[]; // 4 or 5 options
  correctIndex: number;
  optionKeys: string[]; // Canonical unique keys for QA & dedupe
  explanation: string;
  steps: SolutionStep[];
  memoryMs?: number; // If set, stem is hidden after memoryMs ms
}

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortName: string;
  group: 'Akıl Yürütme' | 'Uzamsal & 3B' | 'Görsel Algı & Hafıza' | 'Sayısal & Şifre';
  description: string;
  howToSolve: string[];
}

export interface AnswerRecord {
  id: string;
  timestamp: number;
  category: CategoryId;
  difficulty: DifficultyTier;
  correct: boolean;
  elapsedSec: number;
  mode: 'focused' | 'mission' | 'exam';
}

export interface SavedReviewItem {
  id: string;
  savedAt: number;
  reason: 'wrong' | 'flagged';
  elapsedSec: number;
  chosenIndex: number | null;
  question: Question;
}

export interface RewardCoupon {
  id: string;
  title: string;
  starsRequired: number;
  redeemedCount: number;
}

export interface SkillRating {
  elo: number; // 1.0 .. 3.5 mapped to DifficultyTier 1..3
  attempts: number;
  correct: number;
  totalSec: number;
  fastWrong: number; // < 8s wrong (acelecilik)
  slowCorrect: number; // > 35s correct (zorlanma)
  streak: number;
  nextReviewDay?: string; // YYYY-MM-DD spaced repetition
}

export interface ChildProfile {
  id: string;
  name: string; // Dynamic "Bilge {name}"
  avatarId: number;
  createdAt: number;
  stars: number;
  xp: number;
  ratings: Record<CategoryId, SkillRating>;
  history: AnswerRecord[];
  dailyDays: Record<string, { answered: number; correct: number; minutes: number; missionDone?: boolean }>;
  reviewNotebook: SavedReviewItem[];
  coupons: RewardCoupon[];
}

export interface AppSettings {
  optionCount: 4 | 5;
  examSecPerQ: 40 | 45 | 50 | 60;
  speechEnabled: boolean; // Default false during questions per teacher guidance
  celebrationSound: boolean; // End-of-session only
  examDate: string; // Default '2026-12-21'
  parentPin: string; // Default '1234', editable by parent
}

export interface AppStore {
  version: number;
  activeProfileId: string | null;
  profiles: ChildProfile[];
  settings: AppSettings;
}
