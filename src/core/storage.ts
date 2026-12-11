import { createInitialRatings } from './adaptive';
import { CATEGORIES, todayKey } from './constants';
import type { AnswerRecord, AppSettings, AppStore, ChildProfile, RewardCoupon, SavedReviewItem } from '../types/bilsem';

const STORAGE_KEY = 'bilge_bilsem_store_v1';

export const DEFAULT_COUPONS: RewardCoupon[] = [
  { id: 'c_movie', title: 'Evde Ailece Sinema Kuşağı 🎬', starsRequired: 40, redeemedCount: 0 },
  { id: 'c_treat', title: 'Sevdiğin Tatlı veya Dondurma 🍨', starsRequired: 60, redeemedCount: 0 },
  { id: 'c_cinema', title: 'Hafta Sonu Vizyondaki Film / Etkinlik 🎟️', starsRequired: 120, redeemedCount: 0 },
];

export const DEFAULT_SETTINGS: AppSettings = {
  optionCount: 4,
  examSecPerQ: 45,
  speechEnabled: false, // Öğretmen uyarısı: soru sırasında varsayılan sessiz
  celebrationSound: true, // Yalnızca oturum sonu kutlama
  examDate: '2026-12-21',
  parentPin: '1234',
};

export function createUuid(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    // HTTP LAN fallback
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const h = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function createChildProfile(name: string, avatarId = 0): ChildProfile {
  const cleanName = name.trim().slice(0, 24) || 'Kâşif';
  return {
    id: createUuid(),
    name: cleanName,
    avatarId,
    createdAt: Date.now(),
    stars: 0,
    xp: 0,
    ratings: createInitialRatings(),
    history: [],
    dailyDays: {},
    reviewNotebook: [],
    coupons: DEFAULT_COUPONS.map((c) => ({ ...c })),
  };
}

export function createEmptyStore(): AppStore {
  return {
    version: 1,
    activeProfileId: null,
    profiles: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

function normalizeProfile(p: ChildProfile): ChildProfile {
  const baseRatings = createInitialRatings();
  for (const c of CATEGORIES) {
    if (p.ratings?.[c.id]) {
      baseRatings[c.id] = { ...baseRatings[c.id], ...p.ratings[c.id] };
    }
  }
  return {
    ...p,
    ratings: baseRatings,
    history: Array.isArray(p.history) ? p.history.slice(-1500) : [],
    dailyDays: p.dailyDays ?? {},
    reviewNotebook: Array.isArray(p.reviewNotebook) ? p.reviewNotebook.slice(-100) : [],
    coupons: Array.isArray(p.coupons) && p.coupons.length ? p.coupons : DEFAULT_COUPONS.map((c) => ({ ...c })),
  };
}

export function loadStore(): AppStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyStore();
    const parsed = JSON.parse(raw) as Partial<AppStore>;
    const profiles = Array.isArray(parsed.profiles) ? parsed.profiles.map(normalizeProfile) : [];
    const activeId =
      parsed.activeProfileId && profiles.some((p) => p.id === parsed.activeProfileId)
        ? parsed.activeProfileId
        : profiles[0]?.id ?? null;
    return {
      version: 1,
      activeProfileId: activeId,
      profiles,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
    };
  } catch {
    return createEmptyStore();
  }
}

export function saveStore(store: AppStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Depolama doluysa eski history kırp
    try {
      const trimmed: AppStore = {
        ...store,
        profiles: store.profiles.map((p) => ({
          ...p,
          history: p.history.slice(-600),
          reviewNotebook: p.reviewNotebook.slice(-60),
        })),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // ignore
    }
  }
}

export function recordSessionToProfile(
  profile: ChildProfile,
  answers: AnswerRecord[],
  savedItems: SavedReviewItem[],
  bonusStars = 0,
  missionDone = false
): ChildProfile {
  const day = todayKey();
  const prevDay = profile.dailyDays[day] ?? { answered: 0, correct: 0, minutes: 0, missionDone: false };
  const totalSec = answers.reduce((s, a) => s + a.elapsedSec, 0);
  const correctCount = answers.filter((a) => a.correct).length;
  const earnedStars = correctCount * 2 + bonusStars;
  const earnedXp = correctCount * 15 + (answers.length - correctCount) * 4;

  // Notebook deduplication by question signature
  const existingSigs = new Set(profile.reviewNotebook.map((x) => x.question.signature));
  const mergedNotebook = [...profile.reviewNotebook];
  for (const item of savedItems) {
    if (!existingSigs.has(item.question.signature)) {
      existingSigs.add(item.question.signature);
      mergedNotebook.unshift(item);
    }
  }

  return {
    ...profile,
    stars: profile.stars + earnedStars,
    xp: profile.xp + earnedXp,
    history: [...profile.history, ...answers].slice(-1500),
    dailyDays: {
      ...profile.dailyDays,
      [day]: {
        answered: prevDay.answered + answers.length,
        correct: prevDay.correct + correctCount,
        minutes: Number((prevDay.minutes + totalSec / 60).toFixed(1)),
        missionDone: prevDay.missionDone || missionDone,
      },
    },
    reviewNotebook: mergedNotebook.slice(0, 100),
  };
}
