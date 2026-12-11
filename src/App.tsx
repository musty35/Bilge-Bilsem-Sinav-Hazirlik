import React, { useEffect, useState } from 'react';
import { HomeView } from './components/HomeView';
import { OnboardingModal } from './components/OnboardingModal';
import { ParentDashboard } from './components/ParentDashboard';
import { QuizScreen, type SessionResultPayload } from './components/QuizScreen';
import { ResultScreen } from './components/ResultScreen';
import { difficultyForRating, pickAdaptiveCategory, updateSkillRating } from './core/adaptive';
import { CATEGORY_MAP } from './core/constants';
import { createChildProfile, loadStore, recordSessionToProfile, saveStore } from './core/storage';
import { generateExamQuestions, generateUniqueQuestion } from './engines';
import type { AppSettings, AppStore, CategoryId, ChildProfile, DifficultyTier, Question } from './types/bilsem';

interface ActiveSession {
  title: string;
  mode: 'focused' | 'mission' | 'exam';
  questions: Question[];
  bonusStars: number;
  missionId?: string;
  restartFactory: () => ActiveSession;
}

export const App: React.FC = () => {
  const [store, setStore] = useState<AppStore>(() => loadStore());
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [lastResult, setLastResult] = useState<{ payload: SessionResultPayload; restartFactory: () => ActiveSession } | null>(null);
  const [showParent, setShowParent] = useState(false);
  const [showNewProfile, setShowNewProfile] = useState(false);

  useEffect(() => {
    saveStore(store);
  }, [store]);

  const activeProfile = store.profiles.find((p) => p.id === store.activeProfileId) ?? store.profiles[0] ?? null;

  const updateActiveProfile = (updater: (p: ChildProfile) => ChildProfile) => {
    setStore((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => (p.id === activeProfile?.id ? updater(p) : p)),
    }));
  };

  const handleCreateProfile = (name: string, avatarId: number) => {
    const p = createChildProfile(name, avatarId);
    setStore((prev) => ({
      ...prev,
      activeProfileId: p.id,
      profiles: [...prev.profiles, p],
    }));
    setShowNewProfile(false);
  };

  if (!activeProfile || showNewProfile) {
    return (
      <OnboardingModal
        isFirstSetup={!activeProfile}
        onCreate={handleCreateProfile}
        onCancel={activeProfile ? () => setShowNewProfile(false) : undefined}
      />
    );
  }

  const startAdaptive = (count: number, fixedDifficulty?: DifficultyTier) => {
    const build = (): ActiveSession => {
      const used = new Set<string>();
      const recent: CategoryId[] = [];
      const qs: Question[] = [];
      for (let i = 0; i < count; i++) {
        const cat = pickAdaptiveCategory(activeProfile.ratings, recent.slice(-2));
        recent.push(cat);
        const diff = fixedDifficulty ?? difficultyForRating(activeProfile.ratings[cat]);
        qs.push(generateUniqueQuestion(cat, diff, used, store.settings.optionCount));
      }
      return {
        title: 'Akıllı Uyarlanan Çalışma',
        mode: 'focused',
        questions: qs,
        bonusStars: 4,
        restartFactory: build,
      };
    };
    setLastResult(null);
    setSession(build());
  };

  const startCategory = (category: CategoryId, count: number, fixedDifficulty?: DifficultyTier) => {
    const build = (): ActiveSession => {
      const used = new Set<string>();
      const baseDiff = fixedDifficulty ?? difficultyForRating(activeProfile.ratings[category]);
      const qs: Question[] = [];
      for (let i = 0; i < count; i++) {
        // Otomatik modda basitten zora hafif kademe uygula
        const diff: DifficultyTier = fixedDifficulty
          ? fixedDifficulty
          : i < 2
          ? (Math.max(1, baseDiff - 1) as DifficultyTier)
          : i >= count - 2
          ? (Math.min(3, baseDiff + 1) as DifficultyTier)
          : baseDiff;
        qs.push(generateUniqueQuestion(category, diff, used, store.settings.optionCount));
      }
      return {
        title: CATEGORY_MAP[category].name,
        mode: 'focused',
        questions: qs,
        bonusStars: 3,
        restartFactory: build,
      };
    };
    setShowParent(false);
    setLastResult(null);
    setSession(build());
  };

  const startMission = (
    missionId: string,
    title: string,
    categories: CategoryId[],
    count: number,
    rewardStars: number
  ) => {
    const build = (): ActiveSession => {
      const used = new Set<string>();
      const qs: Question[] = [];
      for (let i = 0; i < count; i++) {
        const cat = categories[i % categories.length];
        const diff = difficultyForRating(activeProfile.ratings[cat]);
        qs.push(generateUniqueQuestion(cat, diff, used, store.settings.optionCount));
      }
      return {
        title,
        mode: 'mission',
        questions: qs,
        bonusStars: rewardStars,
        missionId,
        restartFactory: build,
      };
    };
    setLastResult(null);
    setSession(build());
  };

  const startExam = (count: 30 | 50 | 70) => {
    const build = (): ActiveSession => ({
      title: `BİLSEM 3. Sınıf Deneme Sınavı (${count} Soru)`,
      mode: 'exam',
      questions: generateExamQuestions(count, store.settings.optionCount, Date.now()),
      bonusStars: count === 30 ? 15 : count === 50 ? 25 : 35,
      restartFactory: build,
    });
    setLastResult(null);
    setSession(build());
  };

  const handleSessionFinish = (payload: SessionResultPayload) => {
    const restartFactory = session?.restartFactory ?? (() => startAdaptive(10) as unknown as ActiveSession);
    updateActiveProfile((prev) => {
      const nextRatings = { ...prev.ratings };
      for (const ans of payload.answers) {
        nextRatings[ans.category] = updateSkillRating(
          nextRatings[ans.category],
          ans.difficulty,
          ans.correct,
          ans.elapsedSec
        );
      }
      const updated = recordSessionToProfile(
        { ...prev, ratings: nextRatings },
        payload.answers,
        payload.savedReviewItems,
        payload.bonusStars,
        payload.mode === 'mission'
      );
      return updated;
    });
    setSession(null);
    setLastResult({ payload, restartFactory });
  };

  const handleRedeemCoupon = (couponId: string) => {
    updateActiveProfile((prev) => {
      const cp = prev.coupons.find((c) => c.id === couponId);
      if (!cp || prev.stars < cp.starsRequired) return prev;
      return {
        ...prev,
        stars: prev.stars - cp.starsRequired,
        coupons: prev.coupons.map((c) => (c.id === couponId ? { ...c, redeemedCount: c.redeemedCount + 1 } : c)),
      };
    });
  };

  if (session) {
    return (
      <QuizScreen
        title={session.title}
        mode={session.mode}
        questions={session.questions}
        examSecPerQ={store.settings.examSecPerQ}
        speechEnabled={store.settings.speechEnabled}
        bonusStars={session.bonusStars}
        missionId={session.missionId}
        onFinish={handleSessionFinish}
        onAbort={() => setSession(null)}
      />
    );
  }

  if (lastResult) {
    return (
      <ResultScreen
        profile={activeProfile}
        result={lastResult.payload}
        celebrationSound={store.settings.celebrationSound}
        onHome={() => setLastResult(null)}
        onRetry={() => {
          const next = lastResult.restartFactory();
          setLastResult(null);
          setSession(next);
        }}
      />
    );
  }

  return (
    <>
      <HomeView
        profile={activeProfile}
        profilesCount={store.profiles.length}
        settings={store.settings}
        onStartAdaptive={startAdaptive}
        onStartCategory={startCategory}
        onStartMission={startMission}
        onStartExam={startExam}
        onRedeemCoupon={handleRedeemCoupon}
        onOpenParent={() => setShowParent(true)}
        onSwitchProfile={() => {
          const idx = store.profiles.findIndex((p) => p.id === activeProfile.id);
          const next = store.profiles[(idx + 1) % store.profiles.length];
          if (next) setStore((prev) => ({ ...prev, activeProfileId: next.id }));
        }}
      />

      {showParent && (
        <ParentDashboard
          store={store}
          profile={activeProfile}
          onClose={() => setShowParent(false)}
          onUpdateSettings={(patch: Partial<AppSettings>) =>
            setStore((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
          }
          onUpdateProfile={(next) => updateActiveProfile(() => next)}
          onSelectProfile={(id) => setStore((prev) => ({ ...prev, activeProfileId: id }))}
          onOpenNewProfile={() => {
            setShowParent(false);
            setShowNewProfile(true);
          }}
          onDeleteProfile={(id) =>
            setStore((prev) => {
              const remaining = prev.profiles.filter((p) => p.id !== id);
              return {
                ...prev,
                profiles: remaining,
                activeProfileId: remaining[0]?.id ?? null,
              };
            })
          }
          onImportStore={(next) => setStore(next)}
          onLaunchCategory={(cat) => startCategory(cat, 8)}
        />
      )}
    </>
  );
};

export default App;
