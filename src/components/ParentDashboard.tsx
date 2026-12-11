import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bookmark,
  Clock,
  Download,
  Gift,
  Lock,
  Plus,
  Printer,
  Settings,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, todayKey } from '../core/constants';
import { createUuid } from '../core/storage';
import type { AppSettings, AppStore, CategoryId, ChildProfile, RewardCoupon } from '../types/bilsem';
import { AvatarBadge } from './Avatars';
import { PrintWorksheetModal } from './PrintWorksheetModal';
import { VisualRenderer } from './svg/VisualRenderer';

const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

interface Props {
  store: AppStore;
  profile: ChildProfile;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onUpdateProfile: (next: ChildProfile) => void;
  onSelectProfile: (id: string) => void;
  onOpenNewProfile: () => void;
  onDeleteProfile: (id: string) => void;
  onImportStore: (next: AppStore) => void;
  onLaunchCategory: (cat: CategoryId) => void;
}

type Tab = 'analytics' | 'notebook' | 'coupons' | 'settings';

export const ParentDashboard: React.FC<Props> = ({
  store,
  profile,
  onClose,
  onUpdateSettings,
  onUpdateProfile,
  onSelectProfile,
  onOpenNewProfile,
  onDeleteProfile,
  onImportStore,
  onLaunchCategory,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [tab, setTab] = useState<Tab>('analytics');
  const [showPrint, setShowPrint] = useState(false);
  const [openNoteId, setOpenNoteId] = useState<string | null>(null);

  // Coupon form
  const [newCouponTitle, setNewCouponTitle] = useState('');
  const [newCouponStars, setNewCouponStars] = useState(50);

  // PIN change form
  const [newPin, setNewPin] = useState('');
  const [pinSavedMsg, setPinSavedMsg] = useState('');

  React.useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === store.settings.parentPin) {
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError('Hatalı PIN. (Varsayılan PIN: 1234)');
      setPinInput('');
    }
  };

  if (!unlocked) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-4">
        <form onSubmit={handlePinSubmit} className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-black text-slate-900 text-lg">
              <Lock className="w-5 h-5 text-indigo-600" />
              Veli Paneli Girişi
            </div>
            <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
              <X className="w-5 h-5" />
            </button>
          </div>
          <p className="text-xs text-slate-500">
            Gelişim ve süre raporlarını görmek, ödül kuponlarını veya ayarları düzenlemek için 4 haneli Veli PIN kodunu girin.
          </p>
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            autoFocus
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
            placeholder="••••"
            className="w-full text-center tracking-[0.5em] text-2xl font-black py-3 rounded-xl border-2 border-slate-200 focus:border-indigo-600 focus:outline-none"
          />
          {pinError && <p className="text-xs font-bold text-rose-600 text-center">{pinError}</p>}
          <button type="submit" className="w-full py-3 rounded-xl font-extrabold text-white bg-indigo-600 hover:bg-indigo-700">
            Panele Gir
          </button>
        </form>
      </div>
    );
  }

  // Hesaplamalar
  const totalAttempts = CATEGORIES.reduce((s, c) => s + profile.ratings[c.id].attempts, 0);
  const totalCorrect = CATEGORIES.reduce((s, c) => s + profile.ratings[c.id].correct, 0);
  const totalSec = CATEGORIES.reduce((s, c) => s + profile.ratings[c.id].totalSec, 0);
  const totalFastWrong = CATEGORIES.reduce((s, c) => s + profile.ratings[c.id].fastWrong, 0);
  const totalSlowCorrect = CATEGORIES.reduce((s, c) => s + profile.ratings[c.id].slowCorrect, 0);
  const overallAcc = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
  const overallAvgSec = totalAttempts > 0 ? Math.round(totalSec / totalAttempts) : 0;
  const totalMinutes = (totalSec / 60).toFixed(1);

  // Son 7 gün
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = todayKey(d);
    const rec = profile.dailyDays[key] ?? { answered: 0, correct: 0, minutes: 0 };
    return {
      key,
      label: d.toLocaleDateString('tr-TR', { weekday: 'short' }),
      ...rec,
    };
  });
  const maxDayQ = Math.max(10, ...last7Days.map((d) => d.answered));

  const addCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponTitle.trim()) return;
    const item: RewardCoupon = {
      id: createUuid(),
      title: newCouponTitle.trim(),
      starsRequired: Math.max(10, Number(newCouponStars) || 40),
      redeemedCount: 0,
    };
    onUpdateProfile({ ...profile, coupons: [...profile.coupons, item] });
    setNewCouponTitle('');
  };

  const removeCoupon = (id: string) => {
    onUpdateProfile({ ...profile, coupons: profile.coupons.filter((c) => c.id !== id) });
  };

  const removeNotebookItem = (id: string) => {
    onUpdateProfile({ ...profile, reviewNotebook: profile.reviewNotebook.filter((x) => x.id !== id) });
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bilge-yedek-${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppStore;
        if (parsed && Array.isArray(parsed.profiles)) {
          onImportStore(parsed);
          alert('Yedek başarıyla yüklendi!');
        } else {
          alert('Geçersiz yedek dosyası.');
        }
      } catch {
        alert('JSON dosyası okunamadı.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-100 overflow-y-auto">
      <header className="sticky top-0 z-20 bg-slate-900 text-white px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <AvatarBadge avatarId={profile.avatarId} size={38} />
            <div>
              <div className="font-black text-base">Veli Paneli — Bilge {profile.name}</div>
              <div className="text-xs text-slate-300">Süre analizi, yanlış defteri, somut ödüller ve ayarlar</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-bold"
          >
            <X className="w-4 h-4" />
            Çocuk Ekranına Dön
          </button>
        </div>
      </header>

      {/* Sekmeler */}
      <div className="bg-white border-b border-slate-200 px-4">
        <div className="max-w-6xl mx-auto flex flex-wrap gap-1.5 py-2">
          {(
            [
              ['analytics', 'Süre & Performans', BarChart3],
              ['notebook', `Veliyle Bak Defteri (${profile.reviewNotebook.length})`, Bookmark],
              ['coupons', 'Somut Ödül Kuponları', Gift],
              ['settings', 'Ayarlar, Profiller & A4', Settings],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
                tab === id ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
        {/* TAB 1: ANALİTİK & SÜRE */}
        {tab === 'analytics' && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div className="bg-white rounded-2xl p-4 border border-slate-200">
                <div className="text-xs font-bold text-slate-500">Toplam Çözülen</div>
                <div className="text-2xl font-black text-slate-900 mt-1">{totalAttempts} Soru</div>
                <div className="text-xs text-emerald-700 font-bold">Doğruluk: %{overallAcc}</div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-200">
                <div className="text-xs font-bold text-slate-500">Toplam Çalışma</div>
                <div className="text-2xl font-black text-indigo-700 mt-1">{totalMinutes} dk</div>
                <div className="text-xs text-slate-500">Aktif soru süresi</div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-slate-200">
                <div className="text-xs font-bold text-slate-500">Ort. Soru Süresi</div>
                <div className="text-2xl font-black text-sky-700 mt-1 flex items-center gap-1">
                  <Clock className="w-5 h-5" />{overallAvgSec} sn
                </div>
                <div className="text-xs text-slate-500">Hedef: 15–35 sn</div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-amber-200">
                <div className="text-xs font-bold text-amber-700">⚡ Aceleci Yanlış (&lt;8sn)</div>
                <div className="text-2xl font-black text-amber-700 mt-1">{totalFastWrong}</div>
                <div className="text-xs text-slate-500">Hızlı işaretleyip kaçırılan</div>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-rose-200">
                <div className="text-xs font-bold text-rose-700">🐢 Takılma (&gt;35sn)</div>
                <div className="text-2xl font-black text-rose-700 mt-1">{totalSlowCorrect}</div>
                <div className="text-xs text-slate-500">Zorlanarak doğru yapılan</div>
              </div>
            </div>

            {/* Son 7 Gün Grafik */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h3 className="font-extrabold text-slate-900 mb-4">Son 7 Gün Çalışma Dağılımı (Soru & Dakika)</h3>
              <div className="grid grid-cols-7 gap-2 items-end h-36">
                {last7Days.map((d) => {
                  const hPct = Math.max(6, Math.round((d.answered / maxDayQ) * 100));
                  return (
                    <div key={d.key} className="flex flex-col items-center gap-1 h-full justify-end">
                      <span className="text-[11px] font-bold text-slate-600">{d.answered > 0 ? `${d.answered}s` : ''}</span>
                      <div
                        className={`w-full max-w-[44px] rounded-t-lg transition-all ${d.answered > 0 ? 'bg-indigo-600' : 'bg-slate-200'}`}
                        style={{ height: `${hPct}%` }}
                      />
                      <span className="text-[11px] font-bold text-slate-700">{d.label}</span>
                      <span className="text-[10px] text-slate-400">{d.minutes > 0 ? `${d.minutes}dk` : '—'}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 15 Kategori Detaylı Süre & Başarı Tablosu */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="font-extrabold text-slate-900">15 Kategori Bazında Süre, Doğruluk ve Takılma Analizi</h3>
                <span className="text-xs text-slate-500">Konuya tıklayıp doğrudan çalışma başlatabilirsiniz</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 text-slate-600 font-bold">
                    <tr>
                      <th className="px-4 py-3">Kategori</th>
                      <th className="px-3 py-3">Çözülen</th>
                      <th className="px-3 py-3">Doğruluk</th>
                      <th className="px-3 py-3">Ort. Süre</th>
                      <th className="px-3 py-3">Toplam Süre</th>
                      <th className="px-3 py-3">Davranış Teşhisi</th>
                      <th className="px-4 py-3 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {CATEGORIES.map((cat) => {
                      const r = profile.ratings[cat.id];
                      const acc = r.attempts > 0 ? Math.round((r.correct / r.attempts) * 100) : null;
                      const avg = r.attempts > 0 ? Math.round(r.totalSec / r.attempts) : null;
                      const mins = (r.totalSec / 60).toFixed(1);
                      return (
                        <tr key={cat.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-bold text-slate-900">{cat.name}</td>
                          <td className="px-3 py-3 text-slate-600">{r.attempts}</td>
                          <td className="px-3 py-3">
                            {acc !== null ? (
                              <span
                                className={`px-2 py-0.5 rounded-full text-xs font-extrabold ${
                                  acc >= 75 ? 'bg-emerald-100 text-emerald-800' : acc >= 50 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                                }`}
                              >
                                %{acc}
                              </span>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                          <td className="px-3 py-3 font-mono font-bold text-slate-700">{avg !== null ? `${avg} sn` : '—'}</td>
                          <td className="px-3 py-3 text-slate-600">{r.attempts > 0 ? `${mins} dk` : '—'}</td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-1 flex-wrap">
                              {r.fastWrong >= 2 && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                                  <AlertTriangle className="w-3 h-3" />Aceleci ({r.fastWrong})
                                </span>
                              )}
                              {r.slowCorrect >= 2 && (
                                <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-bold">
                                  Takılma ({r.slowCorrect})
                                </span>
                              )}
                              {r.fastWrong < 2 && r.slowCorrect < 2 && (
                                <span className="text-xs text-slate-400">{r.attempts > 0 ? 'Dengeli' : 'Veri yok'}</span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => onLaunchCategory(cat.id)}
                              className="px-3 py-1 rounded-lg text-xs font-bold bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white"
                            >
                              Çalıştır
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* TAB 2: VELİYLE BAK & YANLIŞ DEFTERİ */}
        {tab === 'notebook' && (
          <div className="space-y-3">
            {profile.reviewNotebook.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 font-semibold">
                Henüz kaydedilmiş yanlış veya "Veliyle Bak" sorusu yok.
              </div>
            ) : (
              profile.reviewNotebook.map((item) => {
                const isOpen = openNoteId === item.id;
                return (
                  <div key={item.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <div className="px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setOpenNoteId(isOpen ? null : item.id)}
                        className="flex-1 text-left flex items-center gap-3"
                      >
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                            item.reason === 'flagged' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {item.reason === 'flagged' ? '📌 Veliyle Bak' : 'Yanlış'}
                        </span>
                        <div>
                          <div className="font-bold text-slate-900 text-sm">{CATEGORY_MAP[item.question.category].name}</div>
                          <div className="text-xs text-slate-500">
                            Seçilen: {item.chosenIndex !== null ? LETTERS[item.chosenIndex] : 'Boş'} · Doğru: {LETTERS[item.question.correctIndex]} · Süre: {item.elapsedSec} sn
                          </div>
                        </div>
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setOpenNoteId(isOpen ? null : item.id)}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-50 text-indigo-700"
                        >
                          {isOpen ? 'Kapat' : 'Soruyu & Çözümü Aç'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeNotebookItem(item.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          title="Çözüldü, defterden sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {isOpen && (
                      <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-4">
                        <p className="font-bold text-slate-900 text-sm">{item.question.prompt}</p>
                        <div className="bg-white rounded-xl p-4 border border-slate-200">
                          <VisualRenderer spec={item.question.stem} />
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {item.question.options.map((opt, oi) => (
                            <div
                              key={oi}
                              className={`p-2 rounded-xl border relative ${
                                oi === item.question.correctIndex
                                  ? 'bg-emerald-50 border-emerald-500'
                                  : oi === item.chosenIndex
                                  ? 'bg-rose-50 border-rose-400'
                                  : 'bg-white border-slate-200'
                              }`}
                            >
                              <span className="absolute top-1 left-2 text-xs font-black text-slate-600">{LETTERS[oi]}</span>
                              <VisualRenderer spec={opt} compact />
                            </div>
                          ))}
                        </div>
                        <div className="bg-white rounded-xl p-4 border border-indigo-200 space-y-1.5 text-sm">
                          <div className="font-extrabold text-indigo-800">Adım Adım Çözüm:</div>
                          <p className="text-slate-800">{item.question.explanation}</p>
                          {item.question.steps.map((s, si) => (
                            <p key={si} className="text-xs text-slate-600">
                              <strong>{s.title}:</strong> {s.detail}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 3: SOMUT ÖDÜL KUPONLARI */}
        {tab === 'coupons' && (
          <div className="grid md:grid-cols-2 gap-6">
            <form onSubmit={addCoupon} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 h-fit">
              <h3 className="font-extrabold text-slate-900">Yeni Somut Aile Ödülü Ekle</h3>
              <p className="text-xs text-slate-500">
                Çocuğun gerçekten motive olacağı somut hedefler koyun (ör. "Evde Sinema Gecesi", "Vizyondaki Film", "Sevdiği Yemek").
              </p>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Ödül Adı</label>
                <input
                  type="text"
                  value={newCouponTitle}
                  onChange={(e) => setNewCouponTitle(e.target.value)}
                  placeholder="Örn: Hafta sonu ailece sinema 🎬"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Gereken Yıldız (Her doğru = 2 ⭐ + Görev bonusu)</label>
                <input
                  type="number"
                  min={10}
                  max={1000}
                  step={5}
                  value={newCouponStars}
                  onChange={(e) => setNewCouponStars(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
                />
              </div>
              <button type="submit" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-extrabold text-white bg-indigo-600 hover:bg-indigo-700 text-sm">
                <Plus className="w-4 h-4" />
                Ödülü Listeye Ekle
              </button>
            </form>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h3 className="font-extrabold text-slate-900">Aktif Ödül Kuponları ({profile.coupons.length})</h3>
              {profile.coupons.map((cp) => (
                <div key={cp.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <div className="font-bold text-sm text-slate-900">{cp.title}</div>
                    <div className="text-xs text-slate-500">
                      Hedef: <strong>{cp.starsRequired} ⭐</strong> · Kullanılan: {cp.redeemedCount} kez
                    </div>
                  </div>
                  <button type="button" onClick={() => removeCoupon(cp.id)} className="p-2 text-slate-400 hover:text-rose-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: AYARLAR, PROFİLLER & A4 BASKI */}
        {tab === 'settings' && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <h3 className="font-extrabold text-slate-900">Sınav ve Dikkat Ayarları</h3>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-slate-800">Seçenek (Şık) Sayısı</div>
                  <div className="text-xs text-slate-500">3. sınıf zorluk tercihi (4 şık veya 5 şık)</div>
                </div>
                <div className="flex gap-1.5">
                  {([4, 5] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => onUpdateSettings({ optionCount: n })}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold ${
                        store.settings.optionCount === n ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {n} Şık
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-slate-800">Deneme Sınavı Soru Süresi</div>
                  <div className="text-xs text-slate-500">Süre bitince sonraki soruya otomatik geçer</div>
                </div>
                <select
                  value={store.settings.examSecPerQ}
                  onChange={(e) => onUpdateSettings({ examSecPerQ: Number(e.target.value) as AppSettings['examSecPerQ'] })}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                >
                  <option value={40}>40 saniye</option>
                  <option value={45}>45 saniye</option>
                  <option value={50}>50 saniye</option>
                  <option value={60}>60 saniye</option>
                </select>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-slate-800">Sınav Tarihi (Geri Sayım)</div>
                  <div className="text-xs text-slate-500">Ana ekrandaki kalan gün sayacı</div>
                </div>
                <input
                  type="date"
                  value={store.settings.examDate}
                  onChange={(e) => onUpdateSettings({ examDate: e.target.value })}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                />
              </div>

              <label className="flex items-center justify-between cursor-pointer pt-1">
                <div>
                  <div className="font-bold text-sm text-slate-800">Otomatik Soru Okuma (TTS)</div>
                  <div className="text-xs text-slate-500">Öğretmen önerisi: 3. sınıfta kapalı kalması tavsiye edilir</div>
                </div>
                <input
                  type="checkbox"
                  checked={store.settings.speechEnabled}
                  onChange={(e) => onUpdateSettings({ speechEnabled: e.target.checked })}
                  className="w-5 h-5 accent-indigo-600"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <div className="font-bold text-sm text-slate-800">Oturum Sonu Kutlama Sesi</div>
                  <div className="text-xs text-slate-500">Yalnızca test bittiğinde çalar, soru sırasında sessizdir</div>
                </div>
                <input
                  type="checkbox"
                  checked={store.settings.celebrationSound}
                  onChange={(e) => onUpdateSettings({ celebrationSound: e.target.checked })}
                  className="w-5 h-5 accent-indigo-600"
                />
              </label>

              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="Yeni 4 haneli PIN"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newPin.length >= 4) {
                      onUpdateSettings({ parentPin: newPin });
                      setNewPin('');
                      setPinSavedMsg('PIN güncellendi!');
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white"
                >
                  PIN Değiştir
                </button>
              </div>
              {pinSavedMsg && <p className="text-xs font-bold text-emerald-700">{pinSavedMsg}</p>}
            </div>

            <div className="space-y-4">
              {/* Profiller */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-slate-900">Öğrenci Profilleri</h3>
                  <button
                    type="button"
                    onClick={onOpenNewProfile}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-extrabold bg-indigo-600 text-white"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Yeni Profil
                  </button>
                </div>
                {store.profiles.map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2.5">
                      <AvatarBadge avatarId={p.avatarId} size={34} />
                      <div>
                        <div className="font-bold text-sm text-slate-900">Bilge {p.name}</div>
                        <div className="text-xs text-slate-500">⭐ {p.stars} · {p.xp} XP</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {p.id !== profile.id ? (
                        <button
                          type="button"
                          onClick={() => onSelectProfile(p.id)}
                          className="px-3 py-1 rounded-lg text-xs font-bold bg-indigo-50 text-indigo-700"
                        >
                          Seç
                        </button>
                      ) : (
                        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-800">Aktif</span>
                      )}
                      {store.profiles.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteProfile(p.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600"
                          title="Profili sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* A4 Yazdırılabilir Test + JSON Yedek */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <h3 className="font-extrabold text-slate-900">Çıktı ve Yedekleme</h3>
                <button
                  type="button"
                  onClick={() => setShowPrint(true)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 text-sm"
                >
                  <Printer className="w-4 h-4" />
                  A4 Yazdırılabilir 16 Soruluk Test Oluştur
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={exportBackup}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl font-bold text-xs bg-slate-100 hover:bg-slate-200 text-slate-800"
                  >
                    <Download className="w-4 h-4" />
                    JSON Yedek İndir
                  </button>
                  <label className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl font-bold text-xs bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    Yedek Yükle
                    <input type="file" accept="application/json" onChange={importBackup} className="hidden" />
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {showPrint && (
        <PrintWorksheetModal
          childName={profile.name}
          optionCount={store.settings.optionCount}
          onClose={() => setShowPrint(false)}
        />
      )}
    </div>
  );
};
