/**
 * Sessiz soru çözme felsefesi:
 * - Soru çözerken hiçbir ses efekti çalmaz.
 * - Sadece oturum sonunda (ayar açıksa) yumuşak kutlama tınısı çalar.
 * - İsteğe bağlı Türkçe sesli okuma robotik "Tolga" sesini filtreler.
 */
export function playSessionCompleteChime(enabled: boolean): void {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = ctx.currentTime;
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.1);
      gain.gain.setValueAtTime(0.001, now + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.09, now + i * 0.1 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.36);
    });
  } catch {
    // Ses engellenmişse sessizce geç
  }
}

export function speakTurkish(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const clean = text.replace(/\(\?\)/g, 'soru işareti').replace(/×/g, ' çarpı ');
    const utt = new SpeechSynthesisUtterance(clean);
    utt.lang = 'tr-TR';
    utt.rate = 0.94;
    const voices = window.speechSynthesis.getVoices();
    const trVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('tr'));
    const preferred =
      trVoices.find((v) => /google|yelda|emel|filiz/i.test(v.name) && !/tolga/i.test(v.name)) ||
      trVoices.find((v) => !/tolga/i.test(v.name)) ||
      trVoices[0];
    if (preferred) utt.voice = preferred;
    window.speechSynthesis.speak(utt);
  } catch {
    // ignore
  }
}

export function stopSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}
