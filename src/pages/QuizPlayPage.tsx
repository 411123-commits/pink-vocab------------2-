import { useState } from 'react';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { SpeakButton } from '../components/SpeakButton';
import type {
  LessonScope,
  QuizQuestion,
  QuizTypeFilter,
  WrongAnswerDetail,
} from '../types/vocab';

interface QuizPlayPageProps {
  questions: QuizQuestion[];
  scope: LessonScope;
  quizType: QuizTypeFilter;
  isWrongReview?: boolean;
  onFinishQuiz: (summary: {
    correctCount: number;
    wrongCount: number;
    wrongItems: WrongAnswerDetail[];
    perLessonCounts: Record<'L7' | 'L8' | 'L9', { total: number; correct: number }>;
  }) => void;
  onBackHome: () => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export function QuizPlayPage({
  questions,
  scope,
  quizType,
  isWrongReview = false,
  onFinishQuiz,
  onBackHome,
}: QuizPlayPageProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(
    null
  );
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongItems, setWrongItems] = useState<WrongAnswerDetail[]>([]);
  const [perLessonCounts, setPerLessonCounts] = useState<
    Record<'L7' | 'L8' | 'L9', { total: number; correct: number }>
  >({
    L7: { total: 0, correct: 0 },
    L8: { total: 0, correct: 0 },
    L9: { total: 0, correct: 0 },
  });

  const currentQuestion = questions[currentIndex];
  const hasAnswered = selectedOptionIndex !== null;
  const isLastQuestion = currentIndex === questions.length - 1;

  if (!currentQuestion) {
    return null;
  }

  const handleSelectOption = (optionIndex: number) => {
    // Score lock: prevent repeated clicks from scoring more than once per question
    if (hasAnswered) return;

    setSelectedOptionIndex(optionIndex);
    const isCorrect = optionIndex === currentQuestion.correctIndex;
    const lesson = currentQuestion.item.lesson;

    setPerLessonCounts((prev) => ({
      ...prev,
      [lesson]: {
        total: prev[lesson].total + 1,
        correct: prev[lesson].correct + (isCorrect ? 1 : 0),
      },
    }));

    if (isCorrect) {
      setCorrectCount((prev) => prev + 1);
    } else {
      const detail: WrongAnswerDetail = {
        itemId: currentQuestion.item.id,
        lesson: currentQuestion.item.lesson,
        type: currentQuestion.item.type,
        english: currentQuestion.item.english,
        correctChinese: currentQuestion.item.chinese,
        selectedChinese: currentQuestion.options[optionIndex],
        partOfSpeech: currentQuestion.item.partOfSpeech,
        relatedPhrases: currentQuestion.item.relatedPhrases,
      };
      setWrongItems((prev) => [...prev, detail]);
    }
  };

  const handleNext = () => {
    if (!hasAnswered) return;

    if (!isLastQuestion) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOptionIndex(null);
      return;
    }

    const total = questions.length;
    onFinishQuiz({
      correctCount,
      wrongCount: total - correctCount,
      wrongItems,
      perLessonCounts,
    });
  };

  const progressPercent = Math.round(
    ((currentIndex + (hasAnswered ? 1 : 0)) / questions.length) * 100
  );

  const scopeLabel = isWrongReview
    ? '錯題重練'
    : scope === 'ALL'
      ? 'L7～L9 全部範圍'
      : scope;
  const typeLabel =
    quizType === 'word'
      ? '單字測驗'
      : quizType === 'phrase'
        ? '片語測驗'
        : '單字與片語混合';

  const isCurrentCorrect =
    hasAnswered && selectedOptionIndex === currentQuestion.correctIndex;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title={isWrongReview ? '錯題複習測驗' : '單字與片語測驗'}
        description={`範圍：${scopeLabel} · 題型：${typeLabel}。作答後會顯示正確解答，確認後即可進入下一題。`}
        onBackHome={onBackHome}
      />

      {/* Progress Bar */}
      <div className="rounded-2xl bg-white border border-[#F3DCE6] p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-[#382834] tabular-nums">
            第 {currentIndex + 1} / {questions.length} 題
          </span>
          <span className="text-[#745F6E] tabular-nums">
            目前答對 {correctCount} 題 · 進度 {progressPercent}%
          </span>
        </div>
        <div
          className="h-2.5 w-full rounded-full bg-[#FDEAF0] overflow-hidden"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-[#D94E82] transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-3xl bg-white border border-[#F3DCE6] p-6 sm:p-9 space-y-7 shadow-xs">
        <div className="text-center space-y-3">
          <p className="text-xs sm:text-sm font-medium text-[#7A54B2]">
            {currentQuestion.item.lesson}
            <span aria-hidden="true"> · </span>
            {currentQuestion.item.type === 'word' ? '課本單字' : '課本片語'}
          </p>

          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#382834] tracking-tight break-words">
            {currentQuestion.item.english}
          </h2>

          <div className="flex justify-center">
            <SpeakButton text={currentQuestion.item.english} label="聽發音" />
          </div>

          <p className="text-sm text-[#745F6E]">
            請選出最符合此英文{currentQuestion.item.type === 'word' ? '單字' : '片語'}的中文意思
          </p>
        </div>

        {/* 4 Multiple Choice Options */}
        <div className="grid grid-cols-1 gap-3">
          {currentQuestion.options.map((optionText, idx) => {
            const isSelected = selectedOptionIndex === idx;
            const isCorrectOption = idx === currentQuestion.correctIndex;

            let optionStyle =
              'bg-[#FFFBF8] border-[#EED6E2] hover:bg-[#FFF3F7] hover:border-[#D94E82] text-[#382834] cursor-pointer active:scale-[0.99]';

            if (hasAnswered) {
              if (isCorrectOption) {
                optionStyle =
                  'bg-[#EDF9F2] border-[#389B63] text-[#1F5D3A] cursor-default';
              } else if (isSelected && !isCorrectOption) {
                optionStyle =
                  'bg-[#FDEAF0] border-[#D94E82] text-[#9E2452] cursor-default';
              } else {
                optionStyle =
                  'bg-[#FAF6F8] border-[#F2E5EC] text-[#9B8595] cursor-default';
              }
            }

            return (
              <button
                key={`${currentIndex}-${idx}`}
                type="button"
                disabled={hasAnswered}
                onClick={() => handleSelectOption(idx)}
                className={`w-full text-left rounded-2xl border px-5 py-4 flex items-center justify-between gap-4 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E82] ${optionStyle}`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-xl text-xs font-bold flex items-center justify-center shrink-0 ${
                      hasAnswered && isCorrectOption
                        ? 'bg-[#389B63] text-white'
                        : hasAnswered && isSelected && !isCorrectOption
                          ? 'bg-[#D94E82] text-white'
                          : 'bg-[#FDEAF0] text-[#B83265]'
                    }`}
                  >
                    {OPTION_LABELS[idx]}
                  </span>
                  <span className="text-base font-medium break-words">
                    {optionText}
                  </span>
                </div>

                {hasAnswered && isCorrectOption && (
                  <CheckCircle2 className="w-5 h-5 text-[#2E8555] shrink-0" />
                )}
                {hasAnswered && isSelected && !isCorrectOption && (
                  <XCircle className="w-5 h-5 text-[#D94E82] shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Answer Feedback & Next Button */}
        {hasAnswered && (
          <div className="pt-2 space-y-4">
            <div
              className={`rounded-2xl p-4 border space-y-1.5 ${
                isCurrentCorrect
                  ? 'bg-[#EDF9F2] border-[#BDE5CE] text-[#1F5D3A]'
                  : 'bg-[#FFF3F7] border-[#F4C8DA] text-[#9E2452]'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold text-sm">
                {isCurrentCorrect ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>答對了！</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 shrink-0" />
                    <span>
                      答錯了！正確中文意思為「{currentQuestion.item.chinese}」
                    </span>
                  </>
                )}
              </div>

              {(currentQuestion.item.partOfSpeech ||
                currentQuestion.item.relatedPhrases) && (
                <p className="text-xs opacity-90">
                  {currentQuestion.item.partOfSpeech && (
                    <span>詞性：{currentQuestion.item.partOfSpeech}</span>
                  )}
                  {currentQuestion.item.partOfSpeech &&
                    currentQuestion.item.relatedPhrases && (
                      <span className="mx-2">·</span>
                    )}
                  {currentQuestion.item.relatedPhrases && (
                    <span>
                      相關片語：{currentQuestion.item.relatedPhrases}
                    </span>
                  )}
                </p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#D94E82] hover:bg-[#C23C6F] active:scale-[0.98] text-white font-semibold text-sm sm:text-base shadow-xs transition-all cursor-pointer"
              >
                <span>{isLastQuestion ? '查看測驗結果' : '下一題'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
