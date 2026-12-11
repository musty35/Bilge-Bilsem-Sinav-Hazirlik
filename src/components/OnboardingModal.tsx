import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { AVATAR_OPTIONS, AvatarBadge } from './Avatars';

interface Props {
  isFirstSetup: boolean;
  onCreate: (name: string, avatarId: number) => void;
  onCancel?: () => void;
}

export const OnboardingModal: React.FC<Props> = ({ isFirstSetup, onCreate, onCancel }) => {
  const [name, setName] = useState('');
  const [avatarId, setAvatarId] = useState(0);

  const displayName = name.trim() || 'Aras';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (!cleaned) return;
    onCreate(cleaned, avatarId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-8 border border-slate-200 space-y-6"
      >
        <div className="flex items-center gap-3">
          <AvatarBadge avatarId={avatarId} size={56} />
          <div>
            <div className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-indigo-600">
              <Sparkles className="w-3.5 h-3.5" />
              3. Sınıf BİLSEM Genel Zihinsel Yetenek
            </div>
            <h1 className="text-2xl font-black text-slate-900">
              Bilge {displayName}
            </h1>
          </div>
        </div>

        <p className="text-sm text-slate-600">
          {isFirstSetup
            ? 'Hoş geldin! Adını ve rozetini seç, hemen sana özel Bilge profilin hazırlansın. Kurulum veya internet gerektirmez.'
            : 'Yeni bir öğrenci profili ekle. Her öğrencinin ilerlemesi ve ödülleri ayrı saklanır.'}
        </p>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-1.5" htmlFor="child-name">
            Öğrencinin Adı
          </label>
          <input
            id="child-name"
            type="text"
            maxLength={24}
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Örn: Aras"
            className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-indigo-600 focus:outline-none text-lg font-bold text-slate-900"
          />
        </div>

        <div>
          <span className="block text-sm font-bold text-slate-700 mb-2">Bilge Rozetini Seç</span>
          <div className="grid grid-cols-6 gap-2">
            {AVATAR_OPTIONS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setAvatarId(a.id)}
                className={`p-1.5 rounded-2xl flex flex-col items-center gap-1 border-2 transition ${
                  avatarId === a.id
                    ? 'border-indigo-600 bg-indigo-50 scale-105'
                    : 'border-transparent hover:bg-slate-100'
                }`}
                title={a.label}
              >
                <AvatarBadge avatarId={a.id} size={40} />
              </button>
            ))}
          </div>
        </div>

        {isFirstSetup && (
          <div className="text-xs text-slate-500 bg-slate-50 rounded-xl p-3 border border-slate-200">
            Veli Paneli varsayılan şifresi <strong className="text-slate-800">1234</strong> olarak ayarlıdır; panel içinden dilediğiniz zaman değiştirebilirsiniz.
          </div>
        )}

        <div className="flex gap-3">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-3.5 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200"
            >
              Vazgeç
            </button>
          )}
          <button
            type="submit"
            disabled={!name.trim()}
            className="flex-1 py-3.5 px-5 rounded-xl font-extrabold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 transition text-base"
          >
            Bilge {displayName} Olarak Başla →
          </button>
        </div>

        <p className="text-[11px] leading-relaxed text-slate-400 text-center pt-1">
          Bağımsız ve ücretsiz açık kaynak (GNU GPLv3) eğitim çalışmasıdır. T.C. Millî Eğitim Bakanlığı (MEB) veya BİLSEM ile doğrudan ya da dolaylı resmî bir bağı bulunmamaktadır.
        </p>
      </form>
    </div>
  );
};
