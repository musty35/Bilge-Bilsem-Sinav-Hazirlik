import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  Compass,
  Gift,
  Lock,
  Play,
  Sparkles,
  Star,
  Target,
  Timer,
  Users,
  Zap,
} from 'lucide-react';
import { buildDailyMissions, getRankForXp } from '../core/adaptive';
import { CATEGORIES, daysUntil } from '../core/constants';
import type { AppSettings, CategoryId, CategoryMeta, ChildProfile, DifficultyTier } from '../types/bilsem';
import { AvatarBadge } from './Avatars';

interface Props {
  profile: ChildProfile;
  profilesCount: number;
  settings: AppSettings;
  onStartAdaptive: (count: number, fixedDifficulty?: DifficultyTier) => void;
  onStartCategory: (category: CategoryId, count: number, fixedDifficulty?: DifficultyTier) => void;
  onStartMission: (missionId: string, title: string, categories: CategoryId[], count: number, rewardStars: number) => void;
  onStartExam: (count: 30 | 50 | 70) => void;
  onRedeemCoupon: (couponId: string) => void;
  onOpenParent: () => void;
  onSwitchProfile: () => void;
}

type HomeTemplate = 'choose' | 'focused' | 'mission';

export const HomeView: React.FC<Props> = ({
  profile,
  profilesCount,
  settings,
  onStartAdaptive,
  onStartCategory,
  onStartMission,
  onStartExam,
  onRedeemCoupon,
  onOpenParent,
  onSwitchProfile,
}) => {
  const [template, setTemplate] = useState<HomeTemplate>('choose');
  const [diffFilter, setDiffFilter] = useState<'auto' | DifficultyTier>('auto');
  const [guideCat, setGuideCat] = useState<CategoryMeta | null>(null);

  const rank = getRankForXp(profile.xp);
  const daysLeft = daysUntil(settings.examDate);
  const missions = buildDailyMissions(profile);
  const groups: Array<CategoryMeta['group']> = ['Akıl Yürütme', 'Uzamsal & 3B', 'Görsel Algı & Hafıza', 'Sayısal & Şifre'];

  const fixedDiff = diffFilter === 'auto' ? undefined : diffFilter;

  return (
    <div className="min-h-screen bg-slate-50 pb-10">
      {/* Dinamik Üst Başlık: Bilge {Ad} */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => setTemplate('choose')}
            className="flex items-center gap-3 text-left group"
          >
            <AvatarBadge avatarId={profile.avatarId} size={44} />
            <div>
              <div className="text-lg sm:text-xl font-black text-slate-900 leading-tight group-hover:text-indigo-700 transition">
                Bilge {profile.name}
              </div>
              <div className="text-xs font-bold text-indigo-600 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                {rank.title} · 3. Sınıf
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2 flex-wrap">
            {daysLeft >= 0 && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-extrabold">
                <Calendar className="w-3.5 h-3.5" />
                Sınava {daysLeft} gün
              </div>
            )}

            <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-extrabold">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              {profile.stars} Yıldız
            </div>

            {profilesCount > 1 && (
              <button
                type="button"
                onClick={onSwitchProfile}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
              >
                <Users className="w-3.5 h-3.5" />
                Değiştir
              </button>
            )}

            <button
              type="button"
              onClick={onOpenParent}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
            >
              <Lock className="w-3.5 h-3.5" />
              Veli Paneli
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {/* Karşılama & İki Şablon Seçimi */}
        <section className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-lg space-y-5">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-300">
                <Sparkles className="w-3.5 h-3.5" />
                BİLSEM 3. Sınıf Genel Zihinsel Yetenek
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                Hoş geldin Bilge {profile.name}!
              </h1>
              <p className="text-slate-300 text-sm sm:text-base">
                Bugün ne yapmak istersin? İki çalışma alanından birini seç — soru ekranı her ikisinde de tertemiz ve dikkat dağıtıcısız açılır.
              </p>
            </div>
          </div>

          {/* İki Büyük Şablon Butonu */}
          <div className="grid md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setTemplate('focused')}
              className={`text-left rounded-2xl p-5 border-2 transition flex items-start gap-4 ${
                template === 'focused'
                  ? 'bg-white text-slate-900 border-sky-400 shadow-lg'
                  : 'bg-white/10 hover:bg-white/15 text-white border-white/15'
              }`}
            >
              <div className={`p-3 rounded-2xl shrink-0 ${template === 'focused' ? 'bg-indigo-600 text-white' : 'bg-sky-400/20 text-sky-300'}`}>
                <Zap className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <div className="font-black text-lg">Vakit Kaybetmeden Odaklı Çalış</div>
                <p className={`text-xs sm:text-sm ${template === 'focused' ? 'text-slate-600' : 'text-slate-300'}`}>
                  Sade ve ciddi çalışma alanı: Basitten zora uyarlanan akıllı sorular veya 15 konudan kilitsiz anında seçim.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTemplate('mission')}
              className={`text-left rounded-2xl p-5 border-2 transition flex items-start gap-4 ${
                template === 'mission'
                  ? 'bg-white text-slate-900 border-amber-400 shadow-lg'
                  : 'bg-white/10 hover:bg-white/15 text-white border-white/15'
              }`}
            >
              <div className={`p-3 rounded-2xl shrink-0 ${template === 'mission' ? 'bg-amber-500 text-white' : 'bg-amber-400/20 text-amber-300'}`}>
                <Compass className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <div className="font-black text-lg">Günlük Görevler & Ödül Alanı</div>
                <p className={`text-xs sm:text-sm ${template === 'mission' ? 'text-slate-600' : 'text-slate-300'}`}>
                  11 günlük sınav planındaki görevleri tamamla, ünvanını yükselt ve somut aile ödül kuponlarına ulaş!
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* Gerçekçi MEB 3. Sınıf Tablet Deneme Sınavı Şeridi */}
        <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600">
              <Timer className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 text-base">Gerçekçi BİLSEM 3. Sınıf Tablet Deneme Sınavı</h2>
              <p className="text-xs text-slate-500">
                15 kategoriden karma · Soru başı {settings.examSecPerQ} sn · {settings.optionCount} şıklı · Sınav esnasında sıfır uyarı
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => onStartExam(30)}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-slate-900 hover:bg-slate-800 text-white"
            >
              30 Soru (Hızlı Prova)
            </button>
            <button
              type="button"
              onClick={() => onStartExam(50)}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              50 Soru (Tam Sınav)
            </button>
            <button
              type="button"
              onClick={() => onStartExam(70)}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-slate-100 hover:bg-slate-200 text-slate-800"
            >
              70 Soru (Maraton)
            </button>
          </div>
        </section>

        {/* ŞABLON 1: ODAKLI SADE ÇALIŞMA */}
        {(template === 'focused' || template === 'choose') && (
          <section className="space-y-5">
            <div className="bg-white rounded-2xl border border-indigo-200 p-5 shadow-sm flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-700">
                  <Target className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-lg">Akıllı Uyarlanan Çalışma (Basitten Zora)</h3>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Zayıf olduğun ve tekrar etmen gereken konuları otomatik seçer, performansına göre zorluğu ayarlar.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={diffFilter}
                  onChange={(e) => setDiffFilter(e.target.value === 'auto' ? 'auto' : (Number(e.target.value) as DifficultyTier))}
                  className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 bg-slate-50"
                >
                  <option value="auto">Zorluk: Otomatik (Elo)</option>
                  <option value="1">Seviye 1: Başlangıç</option>
                  <option value="2">Seviye 2: 3. Sınıf Sınav</option>
                  <option value="3">Seviye 3: İleri Zor</option>
                </select>
                <button
                  type="button"
                  onClick={() => onStartAdaptive(10, fixedDiff)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-extrabold text-white bg-indigo-600 hover:bg-indigo-700 text-sm"
                >
                  <Play className="w-4 h-4 fill-current" />
                  10 Soru Başlat
                </button>
              </div>
            </div>

            {/* Tüm 15 Kategori — Sıfır Kilit! */}
            <div className="space-y-5">
              {groups.map((grp) => {
                const cats = CATEGORIES.filter((c) => c.group === grp);
                return (
                  <div key={grp} className="space-y-2.5">
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 px-1">{grp}</h3>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {cats.map((cat) => {
                        const r = profile.ratings[cat.id];
                        const acc = r.attempts > 0 ? Math.round((r.correct / r.attempts) * 100) : null;
                        const avgSec = r.attempts > 0 ? Math.round(r.totalSec / r.attempts) : null;
                        return (
                          <div
                            key={cat.id}
                            className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:border-indigo-300 transition flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-extrabold text-slate-900 text-sm">{cat.name}</h4>
                                <button
                                  type="button"
                                  onClick={() => setGuideCat(cat)}
                                  className="text-slate-400 hover:text-indigo-600 p-1"
                                  title="Nasıl çözülür?"
                                >
                                  <BookOpen className="w-4 h-4" />
                                </button>
                              </div>
                              <p className="text-xs text-slate-500 leading-relaxed">{cat.description}</p>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                              <div className="text-[11px] font-bold text-slate-500">
                                {acc !== null ? (
                                  <span>
                                    Başarı <strong className={acc >= 75 ? 'text-emerald-700' : acc >= 50 ? 'text-amber-700' : 'text-rose-700'}>%{acc}</strong> · {avgSec} sn
                                  </span>
                                ) : (
                                  <span>Henüz denenmedi</span>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => onStartCategory(cat.id, 8, fixedDiff)}
                                className="px-3.5 py-1.5 rounded-xl text-xs font-extrabold bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white transition"
                              >
                                8 Soru Çöz →
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ŞABLON 2: GÜNLÜK GÖREVLER & SOMUT ÖDÜL ALANI */}
        {template === 'mission' && (
          <section className="space-y-6">
            {/* Günün 3 Görevi */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-slate-900">Günün Görevleri (Sınava {Math.max(0, daysLeft)} Gün Kaldı)</h2>
                <span className="text-xs font-bold text-slate-500">Görevler açıldığında soru ekranı tamamen sadedir</span>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                {missions.map((m) => (
                  <div key={m.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 font-extrabold text-xs">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />+{m.rewardStars} Bonus Yıldız
                      </div>
                      <h3 className="font-extrabold text-slate-900 text-base">{m.title}</h3>
                      <p className="text-xs text-slate-600">{m.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartMission(m.id, m.title, m.categories, m.questionCount, m.rewardStars)}
                      className="w-full py-2.5 rounded-xl font-extrabold text-white bg-indigo-600 hover:bg-indigo-700 text-sm"
                    >
                      Görevi Başlat ({m.questionCount} Soru)
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Somut Aile Ödül Kuponları Cüzdanı */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700">
                    <Gift className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-black text-slate-900 text-lg">Somut Aile Ödül Kuponlarım</h2>
                    <p className="text-xs text-slate-500">Anne/baba Veli Panelinden yeni gerçek ödüller ekleyebilir.</p>
                  </div>
                </div>
                <div className="text-sm font-black text-amber-700 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
                  Mevcut: ⭐ {profile.stars}
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                {profile.coupons.map((cp) => {
                  const pct = Math.min(100, Math.round((profile.stars / cp.starsRequired) * 100));
                  const canRedeem = profile.stars >= cp.starsRequired;
                  return (
                    <div key={cp.id} className="rounded-2xl border border-slate-200 p-4 bg-slate-50 flex flex-col justify-between gap-3">
                      <div>
                        <div className="font-extrabold text-slate-900 text-sm">{cp.title}</div>
                        <div className="text-xs text-slate-500 mt-1">
                          Hedef: <strong>{cp.starsRequired} Yıldız</strong>
                          {cp.redeemedCount > 0 && ` · ${cp.redeemedCount} kez kazanıldı`}
                        </div>
                        <div className="h-2 bg-slate-200 rounded-full overflow-hidden mt-2.5">
                          <div className="h-full bg-amber-500 transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canRedeem}
                        onClick={() => onRedeemCoupon(cp.id)}
                        className={`w-full py-2 rounded-xl text-xs font-extrabold transition ${
                          canRedeem
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {canRedeem ? 'Ödülü Kullan 🎉' : `${cp.starsRequired - profile.stars} Yıldız Kaldı`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="max-w-6xl mx-auto px-4 pt-8 pb-2">
        <p className="text-[11px] leading-relaxed text-slate-400 text-center border-t border-slate-200 pt-4">
          Yasal Bilgilendirme: Bu uygulama tamamen bağımsız, ücretsiz ve açık kaynak (GNU GPLv3) bir eğitim çalışmasıdır.
          T.C. Millî Eğitim Bakanlığı (MEB) veya Bilim ve Sanat Merkezleri (BİLSEM) ile doğrudan ya da dolaylı herhangi bir
          resmî bağı bulunmamaktadır. İçerikler resmî sınav sorusu olmayıp tamamen özgün olarak üretilen zihinsel beceri alıştırmalarıdır.
        </p>
      </footer>

      {/* Kısa "Nasıl Çözülür?" Rehber Modalı */}
      {guideCat && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4" onClick={() => setGuideCat(null)}>
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-black text-lg text-slate-900">{guideCat.name}</h3>
              <button type="button" onClick={() => setGuideCat(null)} className="text-slate-400 hover:text-slate-700 font-bold text-lg">
                ×
              </button>
            </div>
            <p className="text-sm text-slate-600">{guideCat.description}</p>
            <div className="bg-indigo-50 rounded-2xl p-4 space-y-2 border border-indigo-100">
              <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">Nasıl Çözülür?</div>
              <ul className="list-disc pl-4 space-y-1.5 text-sm text-slate-700">
                {guideCat.howToSolve.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => {
                const id = guideCat.id;
                setGuideCat(null);
                onStartCategory(id, 8, fixedDiff);
              }}
              className="w-full py-3 rounded-xl font-extrabold text-white bg-indigo-600 hover:bg-indigo-700"
            >
              Bu Konuda 8 Soru Çöz →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
