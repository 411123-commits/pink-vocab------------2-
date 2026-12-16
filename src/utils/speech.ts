export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window
  );
}

export function formatTextForSpeech(raw: string): string {
  return raw
    .replace(/\.{2,}|…/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const preferred =
    voices.find((v) => v.lang === 'en-US' && v.localService) ??
    voices.find((v) => v.lang === 'en-US') ??
    voices.find((v) => v.lang.startsWith('en-')) ??
    voices.find((v) => v.lang.toLowerCase().startsWith('en'));

  return preferred ?? null;
}

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return;
  window.speechSynthesis.cancel();
}

export interface SpeakOptions {
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

export function speakEnglish(rawText: string, options: SpeakOptions = {}): boolean {
  if (!isSpeechSupported()) {
    return false;
  }

  const cleanText = formatTextForSpeech(rawText);
  if (!cleanText) {
    return false;
  }

  const synth = window.speechSynthesis;
  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = 'en-US';
  utterance.rate = options.rate ?? 0.92;
  utterance.pitch = 1;

  const voice = pickEnglishVoice();
  if (voice) {
    utterance.voice = voice;
  }

  utterance.onstart = () => {
    options.onStart?.();
  };
  utterance.onend = () => {
    options.onEnd?.();
  };
  utterance.onerror = () => {
    options.onEnd?.();
  };

  synth.speak(utterance);
  return true;
}
