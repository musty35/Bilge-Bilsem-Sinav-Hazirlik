import React, { useEffect, useRef, useState } from 'react';
import { Bookmark, CheckCircle2, Clock, Eye, HelpCircle, Volume2, X, XCircle } from 'lucide-react';
import { speakTurkish, stopSpeech } from '../core/audio';
import { CATEGORY_MAP } from '../core/constants';
import { createUuid } from '../core/storage';
import type { AnswerRecord, Question, SavedReviewItem } from '../types/bilsem';
import { VisualRenderer } from './svg/VisualRenderer';

const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

export interface SessionResultPayload {
  title: string;
  mode: 'focused' | 'mission' | 'exam';
  answers: AnswerRecord[];
  items: Array<{
    question: Question;
    chosenIndex: number | null;
    elapsedSec: number;
    flagged: boolean;
  }>;
  savedReviewItems: SavedReviewItem[];
  bonusStars: number;
  missionId?: string;
}

interface Props {
  title: string;
  mode: 'focused' | 'mission' | 'exam';
  questions: Question[];
  examSecPerQ: number;
  speechEnabled: boolean;
  bonusStars?: number;
  missionId?: string;
  onFinish: (result: SessionResultPayload) => void;
  onAbort: () => void;
}

/**
 * ÖĞRETMEN UYARISINA %100 UYGUN TERTEMİZ SORU & SINAV EKRANI:
 * - Sıfır hareketli maskot, sıfır konfeti, sıfır dikkat dağıtıcı ses.
 * - Tek bakışta kaydırmasız tablet uyumlu odak alanı.
 * - Sınav modunda anlık doğru/yanlış gösterilmez ve süre bitince sonraki soruya geçilir.
 */
export const QuizScreen: React.FC<Props> = ({
  title,
  mode,
  questions,
  examSecPerQ,
  speechEnabled,
  bonusStars = 0,
  missionId,
  onFinish,
  onAbort,
}) => {
  const isExam = mode === 'exam';
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [flagged, setFlagged] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [memoryHidden, setMemoryHidden] = useState(false);
  const [memoryProgress, setMemoryProgress] = useState(100);

  const answersRef = useRef<AnswerRecord[]>([]);
  const itemsRef = useRef<SessionResultPayload['items']>([]);
  const startTimeRef = useRef<number>(Date.now());
  const lockedRef = useRef(false);

  const q = questions[index];
  const catMeta = CATEGORY_MAP[q.category];

  // Her yeni soruda temiz sıfırlama
  useEffect(() => {
    startTimeRef.current = Date.now();
    lockedRef.current = false;
    setChosen(null);
    setShowSolution(false);
    setFlagged(false);
    setElapsedSec(0);
    stopSpeech();

    if (speechEnabled && !isExam) {
      speakTurkish(q.prompt);
    }

    // Görsel hafıza zamanlayıcısı
    if (q.memoryMs) {
      setMemoryHidden(false);
      setMemoryProgress(100);
      const started = Date.now();
      const total = q.memoryMs;
      const tick = window.setInterval(() => {
        const left = Math.max(0, total - (Date.now() - started));
        setMemoryProgress((left / total) * 100);
        if (left <= 0) {
          window.clearInterval(tick);
          setMemoryHidden(true);
        }
      }, 60);
      return () => {
        window.clearInterval(tick);
        stopSpeech();
      };
    } else {
      setMemoryHidden(false);
      setMemoryProgress(0);
      return () => stopSpeech();
    }
  }, [index, q, speechEnabled, isExam]);

  // Sakin saniye sayacı
  useEffect(() => {
    const id = window.setInterval(() => {
      const sec = Math.floor((Date.now() - startTimeRef.current) / 1000);
      setElapsedSec(sec);
      if (isExam && sec >= examSecPerQ && !lockedRef.current) {
        // Sınav modunda süre dolunca boş geçip otomatik ilerle
        commitAndAdvance(null, examSecPerQ);
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [index, isExam, examSecPerQ]);

  const commitAndAdvance = (pickedIndex: number | null, forcedSec?: number) => {
    if (lockedRef.current) return;
    lockedRef.current = true;

    const spent = forcedSec ?? Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    const isCorrect = pickedIndex === q.correctIndex;

    const rec: AnswerRecord = {
      id: createUuid(),
      timestamp: Date.now(),
      category: q.category,
      difficulty: q.difficulty,
      correct: isCorrect,
      elapsedSec: spent,
      mode,
    };

    answersRef.current.push(rec);
    itemsRef.current.push({
      question: q,
      chosenIndex: pickedIndex,
      elapsedSec: spent,
      flagged,
    });

    if (index + 1 >= questions.length) {
      const savedReviewItems: SavedReviewItem[] = itemsRef.current
        .filter((it) => it.chosenIndex !== it.question.correctIndex || it.flagged)
        .map((it) => ({
          id: createUuid(),
          savedAt: Date.now(),
          reason: it.flagged ? 'flagged' : 'wrong',
          elapsedSec: it.elapsedSec,
          chosenIndex: it.chosenIndex,
          question: it.question,
        }));

      onFinish({
        title,
        mode,
        answers: answersRef.current,
        items: itemsRef.current,
        savedReviewItems,
        bonusStars,
        missionId,
      });
    } else {
      setIndex((i) => i + 1);
    }
  };

  const handleSelectOption = (optIdx: number) => {
    if (q.memoryMs && !memoryHidden) return; // Hafıza fazında erken tıklamayı önle
    if (isExam) {
      commitAndAdvance(optIdx);
      return;
    }
    if (chosen !== null) return;
    setChosen(optIdx);
    if (optIdx !== q.correctIndex) {
      setShowSolution(true);
    }
  };

  // Klavye kısayolları (A-E / 1-5 / Enter)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !isExam && chosen !== null) {
        commitAndAdvance(chosen);
        return;
      }
      const key = e.key.toUpperCase();
      const letterIdx = LETTERS.indexOf(key as (typeof LETTERS)[number]);
      const numIdx = ['1', '2', '3', '4', '5'].indexOf(key);
      const idx = letterIdx >= 0 ? letterIdx : numIdx;
      if (idx >= 0 && idx < q.options.length) {
        handleSelectOption(idx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [chosen, isExam, q, memoryHidden, flagged]);

  const timeLeft = isExam ? Math.max(0, examSecPerQ - elapsedSec) : elapsedSec;
  const timeFormatted = `${String(Math.floor(timeLeft / 60)).padStart(2, '0')}:${String(timeLeft % 60).padStart(2, '0')}`;

  const handleAbort = () => {
    // Erken çıkıldığında çözülmüş sorular varsa ilerlemeyi kaybetmeden kaydet
    if (answersRef.current.length > 0) {
      const savedReviewItems: SavedReviewItem[] = itemsRef.current
        .filter((it) => it.chosenIndex !== it.question.correctIndex || it.flagged)
        .map((it) => ({
          id: createUuid(),
          savedAt: Date.now(),
          reason: it.flagged ? 'flagged' : 'wrong',
          elapsedSec: it.elapsedSec,
          chosenIndex: it.chosenIndex,
          question: it.question,
        }));
      onFinish({
        title,
        mode,
        answers: answersRef.current,
        items: itemsRef.current,
        savedReviewItems,
        bonusStars: 0,
        missionId,
      });
    } else {
      onAbort();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Sade, dikkat dağıtmayan üst çubuk */}
      <header className="bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleAbort}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            title="Çalışmadan çık"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-extrabold text-slate-900 text-sm sm:text-base whitespace-nowrap">
              Soru {index + 1} / {questions.length}
            </span>
            <span className="hidden sm:inline-block text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 truncate">
              {catMeta.shortName}
            </span>
            {!isExam && (
              <span className="hidden md:inline-block text-xs font-semibold text-slate-500">
                Seviye {q.difficulty}
              </span>
            )}
          </div>
        </div>

        {/* İnce ilerleme çizgisi */}
        <div className="hidden sm:block flex-1 max-w-xs h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${((index + 1) / questions.length) * 100}%` }}
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFlagged((f) => !f)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition ${
              flagged
                ? 'bg-amber-50 border-amber-400 text-amber-800'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
            title="Bu soruyu Veli Panelindeki deftere kaydet"
          >
            <Bookmark className={`w-3.5 h-3.5 ${flagged ? 'fill-amber-500 text-amber-600' : ''}`} />
            <span className="hidden sm:inline">Veliyle Bak</span>
          </button>

          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-sm font-bold border ${
              isExam && timeLeft <= 10
                ? 'bg-rose-50 border-rose-300 text-rose-700'
                : 'bg-slate-100 border-slate-200 text-slate-700'
            }`}
          >
            <Clock className="w-4 h-4" />
            {timeFormatted}
          </div>
        </div>
      </header>

      {/* Odak soru gövdesi — kaydırmasız, tertemiz beyaz alan */}
      <main className="flex-1 flex flex-col items-center justify-center p-3 sm:p-5 max-w-4xl w-full mx-auto gap-4">
        <div className="w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6 flex flex-col items-center gap-4">
          {/* Yönerge + İsteğe bağlı tek tıkla sesli oku */}
          <div className="w-full flex items-start justify-between gap-3">
            <p className="text-base sm:text-lg font-bold text-slate-800 leading-snug">{q.prompt}</p>
            <button
              type="button"
              onClick={() => speakTurkish(q.prompt)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-indigo-700 shrink-0"
              title="Soruyu sesli dinle"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>

          {/* Görsel Gövde (veya Hafıza gizleme durumu) */}
          <div className="w-full flex flex-col items-center justify-center min-h-[180px] sm:min-h-[210px]">
            {q.memoryMs && memoryHidden ? (
              <div className="flex flex-col items-center justify-center gap-2 py-8 px-6 bg-slate-50 rounded-2xl border border-dashed border-slate-300 text-center">
                <Eye className="w-8 h-8 text-slate-400" />
                <p className="font-bold text-slate-700">Tablo kapandı! Aklında tuttuğun şekillerin aynısını aşağıdan seç.</p>
              </div>
            ) : (
              <>
                <VisualRenderer spec={q.stem} />
                {q.memoryMs && !memoryHidden && (
                  <div className="w-56 mt-3">
                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-600 transition-all duration-75" style={{ width: `${memoryProgress}%` }} />
                    </div>
                    <p className="text-xs text-center font-semibold text-slate-500 mt-1">İyi bak, birazdan kapanacak…</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Seçenekler (4 şık: 2x2 / 4'lü, 5 şık: 5'li veya 3+2) */}
        <div
          className={`w-full grid gap-3 ${
            q.options.length === 5
              ? 'grid-cols-2 sm:grid-cols-5'
              : 'grid-cols-2 sm:grid-cols-4'
          } ${q.memoryMs && !memoryHidden ? 'opacity-30 pointer-events-none' : ''}`}
        >
          {q.options.map((opt, i) => {
            let stateCls = 'bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40';
            if (!isExam && chosen !== null) {
              if (i === q.correctIndex) {
                stateCls = 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200';
              } else if (i === chosen) {
                stateCls = 'bg-rose-50 border-rose-500 ring-2 ring-rose-200';
              } else {
                stateCls = 'bg-white border-slate-200 opacity-55';
              }
            }

            return (
              <button
                key={i}
                type="button"
                disabled={(!isExam && chosen !== null) || (Boolean(q.memoryMs) && !memoryHidden)}
                onClick={() => handleSelectOption(i)}
                className={`relative rounded-2xl border-2 p-3 flex flex-col items-center justify-center min-h-[112px] transition ${stateCls}`}
              >
                <span className="absolute top-2 left-2.5 w-6 h-6 rounded-md bg-slate-100 text-slate-700 font-black text-xs flex items-center justify-center">
                  {LETTERS[i]}
                </span>
                <div className="mt-3 w-full flex items-center justify-center">
                  <VisualRenderer spec={opt} compact />
                </div>
              </button>
            );
          })}
        </div>

        {/* Pratik modunda sakin geri bildirim ve Adım Adım Çözüm */}
        {!isExam && chosen !== null && (
          <div className="w-full bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                {chosen === q.correctIndex ? (
                  <>
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                    <span className="font-extrabold text-emerald-800">Doğru! Kuralı yakaladın.</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
                    <span className="font-extrabold text-rose-800">
                      Doğru cevap <strong>{LETTERS[q.correctIndex]}</strong> şıkkı. Birlikte bakalım:
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                {!showSolution && (
                  <button
                    type="button"
                    onClick={() => setShowSolution(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200"
                  >
                    <HelpCircle className="w-4 h-4" />
                    Çözümü Gör
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => commitAndAdvance(chosen)}
                  className="px-5 py-2.5 rounded-xl font-extrabold text-white bg-indigo-600 hover:bg-indigo-700 text-sm"
                >
                  {index + 1 >= questions.length ? 'Sonucu Gör →' : 'Sonraki Soru →'}
                </button>
              </div>
            </div>

            {showSolution && (
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 space-y-2 text-sm">
                <p className="font-semibold text-slate-800">{q.explanation}</p>
                <div className="grid sm:grid-cols-2 gap-2 pt-1">
                  {q.steps.map((st, sIdx) => (
                    <div key={sIdx} className="bg-white rounded-lg p-2.5 border border-slate-200">
                      <div className="text-xs font-extrabold text-indigo-700">{st.title}</div>
                      <div className="text-xs text-slate-600 mt-0.5">{st.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
