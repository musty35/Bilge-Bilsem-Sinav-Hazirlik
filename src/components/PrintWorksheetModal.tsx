import React, { useMemo, useState } from 'react';
import { Printer, RefreshCw, X } from 'lucide-react';
import { CATEGORY_MAP } from '../core/constants';
import { generateExamQuestions } from '../engines';
import { VisualRenderer } from './svg/VisualRenderer';

const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

interface Props {
  childName: string;
  optionCount: 4 | 5;
  onClose: () => void;
}

export const PrintWorksheetModal: React.FC<Props> = ({ childName, optionCount, onClose }) => {
  const [seed, setSeed] = useState(() => Date.now());
  const [showKey, setShowKey] = useState(true);

  // 15 görsel/basılabilir kategoriden 16 soru (hafıza hariç, kağıt üstünde çözülebilir!)
  const questions = useMemo(() => {
    return generateExamQuestions(30, optionCount, seed)
      .filter((q) => q.category !== 'memory')
      .slice(0, 16);
  }, [optionCount, seed]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 overflow-y-auto p-2 sm:p-6">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="no-print sticky top-0 z-10 bg-slate-900 text-white px-4 py-3 flex items-center justify-between gap-2 flex-wrap">
          <div className="font-extrabold">🖨️ A4 Yazdırılabilir BİLSEM 3. Sınıf Çalışma Kağıdı</div>
          <div className="flex items-center gap-2 flex-wrap">
            <label className="text-xs flex items-center gap-1.5 bg-slate-800 px-2.5 py-1.5 rounded-lg cursor-pointer">
              <input type="checkbox" checked={showKey} onChange={(e) => setShowKey(e.target.checked)} />
              Cevap Anahtarı Ekle
            </label>
            <button
              type="button"
              onClick={() => setSeed(Date.now())}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-700 hover:bg-slate-600"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Yeni Sorular Üret
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold bg-emerald-500 hover:bg-emerald-600 text-slate-950"
            >
              <Printer className="w-3.5 h-3.5" />
              Yazdır / PDF Kaydet
            </button>
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-700">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between border-b-2 border-slate-800 pb-3">
            <div>
              <h1 className="text-xl font-black text-slate-900">Bilge {childName} — BİLSEM 3. Sınıf Çalışma Kağıdı</h1>
              <p className="text-xs text-slate-600">16 Özgün Genel Zihinsel Yetenek Sorusu</p>
            </div>
            <div className="text-right text-xs text-slate-600">
              <div>Tarih: {new Date().toLocaleDateString('tr-TR')}</div>
              <div>Süre: ____ dk · Doğru: ____ / 16</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {questions.map((q, idx) => (
              <div key={q.id} className="print-break-avoid border border-slate-300 rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                  <span>Soru {idx + 1} · {CATEGORY_MAP[q.category].shortName}</span>
                  <span>Seviye {q.difficulty}</span>
                </div>
                <p className="text-xs font-bold text-slate-800">{q.prompt}</p>
                <div className="scale-90 origin-top">
                  <VisualRenderer spec={q.stem} />
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {q.options.map((opt, oi) => (
                    <div key={oi} className="border border-slate-200 rounded-lg p-1.5 relative">
                      <span className="absolute top-1 left-1.5 text-[10px] font-black text-slate-600">{LETTERS[oi]}</span>
                      <VisualRenderer spec={opt} compact />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {showKey && (
            <div className="print-break-avoid border-t-2 border-dashed border-slate-400 pt-4">
              <h2 className="font-extrabold text-sm text-slate-900 mb-2">Cevap Anahtarı</h2>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 text-xs">
                {questions.map((q, i) => (
                  <div key={q.id} className="bg-slate-100 rounded-lg px-2 py-1.5 text-center font-bold">
                    {i + 1}: <span className="text-indigo-700">{LETTERS[q.correctIndex]}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
