import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Award, CheckCircle2, Clock, Home, RotateCcw, Star, XCircle } from 'lucide-react';
import { getRankForXp } from '../core/adaptive';
import { playSessionCompleteChime } from '../core/audio';
import { CATEGORY_MAP } from '../core/constants';
import type { ChildProfile } from '../types/bilsem';
import type { SessionResultPayload } from './QuizScreen';
import { VisualRenderer } from './svg/VisualRenderer';

const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

interface Props {
  profile: ChildProfile;
  result: SessionResultPayload;
  celebrationSound: boolean;
  onHome: () => void;
  onRetry: () => void;
}

export const ResultScreen: React.FC<Props> = ({ profile, result, celebrationSound, onHome, onRetry }) => {
  const [inspectIdx, setInspectIdx] = useState<number | null>(null);

  const total = result.answers.length;
  const correct = result.answers.filter((a) => a.correct).length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const totalSec = result.answers.reduce((s, a) => s + a.elapsedSec, 0);
  const avgSec = total > 0 ? Math.round(totalSec / total) : 0;
  const earnedStars = correct * 2 + result.bonusStars;
  const rank = getRankForXp(profile.xp);
  const wrongOrFlagged = result.items.filter((it) => it.chosenIndex !== it.question.correctIndex || it.flagged);

  useEffect(() => {
    if (pct >= 65) {
      playSessionCompleteChime(celebrationSound);
      try {
        confetti({ particleCount: 70, spread: 65, origin: { y: 0.65 } });
      } catch {
        // ignore
      }
    }
  }, [pct, celebrationSound]);

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-4">
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Özet Kartı */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs">
            <Award className="w-4 h-4" />
            {result.title} · Tamamlandı
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            {pct >= 85
              ? `Harika odaklandın Bilge ${profile.name}!`
              : pct >= 60
              ? `Güzel ilerliyorsun Bilge ${profile.name}!`
              : `Çok iyi antrenman oldu Bilge ${profile.name}!`}
          </h1>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3">
              <div className="text-2xl font-black text-emerald-700">{correct} / {total}</div>
              <div className="text-xs font-bold text-emerald-800">Doğru (%{pct})</div>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3">
              <div className="text-2xl font-black text-amber-700 flex items-center justify-center gap-1">
                <Star className="w-5 h-5 fill-amber-500 text-amber-500" />+{earnedStars}
              </div>
              <div className="text-xs font-bold text-amber-800">Kazanılan Yıldız</div>
            </div>
            <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3">
              <div className="text-2xl font-black text-sky-700 flex items-center justify-center gap-1">
                <Clock className="w-5 h-5" />{avgSec} sn
              </div>
              <div className="text-xs font-bold text-sky-800">Ortalama Soru Süresi</div>
            </div>
            <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3">
              <div className="text-lg font-black text-indigo-700 truncate">{rank.title}</div>
              <div className="text-xs font-bold text-indigo-800">Güncel Ünvan ({profile.xp} XP)</div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2 flex-wrap">
            <button
              type="button"
              onClick={onHome}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold bg-slate-100 hover:bg-slate-200 text-slate-800"
            >
              <Home className="w-4 h-4" />
              Ana Sayfaya Dön
            </button>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              <RotateCcw className="w-4 h-4" />
              Yeni Sorularla Tekrar Başla
            </button>
          </div>
        </div>

        {/* Yanlış ve İşaretlenen Sorular İncelemesi */}
        {wrongOrFlagged.length > 0 && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Yanlış veya "Veliyle Bak" İşaretli Sorular ({wrongOrFlagged.length})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Bu sorular otomatik olarak Veli Panelindeki deftere de kaydedildi. İncelemek için bir soruya tıkla.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              {wrongOrFlagged.map((it, idx) => {
                const isOpen = inspectIdx === idx;
                const isRight = it.chosenIndex === it.question.correctIndex;
                return (
                  <div key={it.question.id} className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50">
                    <button
                      type="button"
                      onClick={() => setInspectIdx(isOpen ? null : idx)}
                      className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-100"
                    >
                      <div className="flex items-center gap-2">
                        {isRight ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        ) : (
                          <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                        )}
                        <div>
                          <div className="font-bold text-sm text-slate-800">{CATEGORY_MAP[it.question.category].name}</div>
                          <div className="text-xs text-slate-500">
                            Seçilen: {it.chosenIndex !== null ? LETTERS[it.chosenIndex] : 'Boş'} · Doğru: {LETTERS[it.question.correctIndex]} · {it.elapsedSec} sn
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-indigo-600">{isOpen ? 'Gizle' : 'İncele'}</span>
                    </button>

                    {isOpen && (
                      <div className="p-4 bg-white border-t border-slate-200 space-y-3">
                        <p className="text-sm font-bold text-slate-800">{it.question.prompt}</p>
                        <VisualRenderer spec={it.question.stem} />
                        <div className="grid grid-cols-2 gap-2">
                          {it.question.options.map((opt, oi) => (
                            <div
                              key={oi}
                              className={`p-2 rounded-xl border text-center relative ${
                                oi === it.question.correctIndex
                                  ? 'bg-emerald-50 border-emerald-500'
                                  : oi === it.chosenIndex
                                  ? 'bg-rose-50 border-rose-400'
                                  : 'bg-slate-50 border-slate-200'
                              }`}
                            >
                              <span className="absolute top-1 left-2 text-xs font-black text-slate-600">{LETTERS[oi]}</span>
                              <VisualRenderer spec={opt} compact />
                            </div>
                          ))}
                        </div>
                        <div className="bg-indigo-50/70 rounded-xl p-3 text-xs space-y-1.5 border border-indigo-100">
                          <p className="font-bold text-slate-900">{it.question.explanation}</p>
                          {it.question.steps.map((s, si) => (
                            <p key={si} className="text-slate-700">
                              <strong>{s.title}:</strong> {s.detail}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
