import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Shuffle,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { SpeakButton } from '../components/SpeakButton';
import type { ItemType, LessonId, VocabItem } from '../types/vocab';

interface ReviewPageProps {
  mode: ItemType;
  items: VocabItem[];
  onGoToBank: () => void;
  onBackHome: () => void;
}

export function ReviewPage({
  mode,
  items,
  onGoToBank,
  onBackHome,
}: ReviewPageProps) {
  const [lessonFilter, setLessonFilter] = useState<LessonId | 'ALL'>('ALL');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showChinese, setShowChinese] = useState(true);

  const label = mode === 'word' ? '單字' : '片語';

  const filteredList = useMemo(() => {
    return items.filter((item) => {
      if (item.type !== mode) return false;
      if (lessonFilter !== 'ALL' && item.lesson !== lessonFilter) return false;
      return true;
    });
  }, [items, mode, lessonFilter]);

  useEffect(() => {
    setCurrentIndex(0);
  }, [lessonFilter, mode]);

  const safeIndex =
    filteredList.length > 0 ? Math.min(currentIndex, filteredList.length - 1) : 0;
  const currentItem = filteredList[safeIndex];

  const handlePrev = () => {
    if (filteredList.length === 0) return;
    setCurrentIndex((prev) =>
      prev === 0 ? filteredList.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    if (filteredList.length === 0) return;
    setCurrentIndex((prev) =>
      prev === filteredList.length - 1 ? 0 : prev + 1
    );
  };

  const handleRandom = () => {
    if (filteredList.length <= 1) return;
    let nextIdx = Math.floor(Math.random() * filteredList.length);
    if (nextIdx === safeIndex) {
      nextIdx = (safeIndex + 1) % filteredList.length;
    }
    setCurrentIndex(nextIdx);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <PageHeader
        title={`${label}練習區`}
        description={`逐張複習龍騰第三冊 L7～L9 課本${label}。可切換隱藏中文意思進行自我默背，或隨機瀏覽複習。`}
        onBackHome={onBackHome}
      />

      {/* Lesson Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-white border border-[#F3DCE6]">
          {(['ALL', 'L7', 'L8', 'L9'] as const).map((lesson) => (
            <button
              key={lesson}
              type="button"
              onClick={() => setLessonFilter(lesson)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                lessonFilter === lesson
                  ? 'bg-[#FDEAF0] text-[#D94E82]'
                  : 'text-[#745F6E] hover:text-[#382834]'
              }`}
            >
              {lesson === 'ALL' ? '全部課次' : lesson}
            </button>
          ))}
        </div>

        <span className="text-sm text-[#745F6E] tabular-nums">
          {filteredList.length > 0
            ? `第 ${safeIndex + 1} / ${filteredList.length} 個${label}`
            : `目前共 0 個${label}`}
        </span>
      </div>

      {filteredList.length === 0 || !currentItem ? (
        <div className="rounded-3xl bg-white border border-dashed border-[#ECCAD8] p-10 text-center space-y-4">
          <p className="font-display text-lg font-bold text-[#382834]">
            尚未建立{lessonFilter === 'ALL' ? '' : `${lessonFilter} `}課本{label}資料
          </p>
          <p className="text-sm text-[#745F6E]">
            請先至「單字庫」匯入龍騰第三冊對應課次的課本{label}，即可開始練習。
          </p>
          <button
            type="button"
            onClick={onGoToBank}
            className="px-5 py-2.5 rounded-xl bg-[#D94E82] hover:bg-[#C23C6F] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            前往單字庫匯入
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Review Flashcard */}
          <div className="rounded-3xl bg-white border border-[#F3DCE6] p-7 sm:p-12 shadow-xs text-center space-y-6">
            <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-[#7A54B2]">
              <span>所屬課次：{currentItem.lesson}</span>
              {currentItem.partOfSpeech && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>詞性：{currentItem.partOfSpeech}</span>
                </>
              )}
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#382834] tracking-tight break-words">
              {currentItem.english}
            </h2>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <SpeakButton text={currentItem.english} label="標準發音" />
              <SpeakButton
                text={currentItem.english}
                rate={0.68}
                label="慢速發音"
              />
            </div>

            <div className="min-h-[4.5rem] flex flex-col items-center justify-center space-y-2">
              {showChinese ? (
                <>
                  <p className="text-xl sm:text-2xl font-semibold text-[#D94E82]">
                    {currentItem.chinese}
                  </p>
                  {currentItem.relatedPhrases && (
                    <p className="text-sm text-[#745F6E]">
                      相關片語：{currentItem.relatedPhrases}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-sm text-[#9B8595]">
                  中文意思已隱藏，請先在心中回想意思再點選顯示
                </p>
              )}
            </div>
          </div>

          {/* 4 Required Review Controls */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-white hover:bg-[#FFF5F7] active:scale-[0.98] border border-[#F0DCE5] text-sm font-semibold text-[#382834] transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>上一個{label}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowChinese((prev) => !prev)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-[#F2ECFA] hover:bg-[#E7DCF7] active:scale-[0.98] border border-[#E2D5F3] text-sm font-semibold text-[#7A54B2] transition-all cursor-pointer"
            >
              {showChinese ? (
                <>
                  <EyeOff className="w-4 h-4" />
                  <span>隱藏中文意思</span>
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  <span>顯示中文意思</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleRandom}
              disabled={filteredList.length <= 1}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-[#FDEAF0] hover:bg-[#FAD6E3] disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] border border-[#F4C8DA] text-sm font-semibold text-[#B83265] transition-all cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
              <span>隨機瀏覽</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-[#D94E82] hover:bg-[#C23C6F] active:scale-[0.98] text-sm font-semibold text-white transition-all cursor-pointer"
            >
              <span>下一個{label}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
