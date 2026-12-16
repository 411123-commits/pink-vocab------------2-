import { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { isSpeechSupported, speakEnglish, stopSpeaking } from '../utils/speech';

interface SpeakButtonProps {
  text: string;
  rate?: number;
  label?: string;
  variant?: 'pill' | 'icon';
}

export function SpeakButton({
  text,
  rate = 0.92,
  label = '聽發音',
  variant = 'pill',
}: SpeakButtonProps) {
  const [speaking, setSpeaking] = useState(false);
  const supported = isSpeechSupported();

  useEffect(() => {
    setSpeaking(false);
    return () => {
      stopSpeaking();
    };
  }, [text]);

  const handleClick = () => {
    if (!supported) return;
    speakEnglish(text, {
      rate,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
  };

  if (!supported) {
    return null;
  }

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={`播放「${text}」英文發音`}
        title="播放英文發音"
        className={`inline-flex items-center justify-center w-8 h-8 rounded-xl border transition-all duration-150 shrink-0 cursor-pointer active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E82] ${
          speaking
            ? 'bg-[#D94E82] border-[#D94E82] text-white'
            : 'bg-[#FFF5F7] hover:bg-[#FDEAF0] border-[#F3DCE6] text-[#D94E82]'
        }`}
      >
        <Volume2 className="w-4 h-4" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`播放「${text}」英文發音`}
      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E82] ${
        speaking
          ? 'bg-[#D94E82] border-[#D94E82] text-white shadow-xs'
          : 'bg-[#FDEAF0] hover:bg-[#FAD6E3] border-[#F4C8DA] text-[#B83265]'
      }`}
    >
      <Volume2 className="w-4 h-4" />
      <span>{speaking ? '播放中' : label}</span>
    </button>
  );
}
