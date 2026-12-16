import { useEffect, useMemo } from 'react';
import { AlertCircle, Play } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import type {
  LessonScope,
  QuestionCountOption,
  QuizTypeFilter,
  VocabItem,
} from '../types/vocab';
import { filterQuizPool } from '../utils/quizEngine';

interface QuizSetupPageProps {
  items: VocabItem[];
  scope: LessonScope;
  quizType: QuizTypeFilter;
  questionCount: QuestionCountOption;
  onChangeScope: (scope: LessonScope) => void;
  onChangeQuizType: (type: QuizTypeFilter) => void;
  onChangeQuestionCount: (count: QuestionCountOption) => void;
  onStartQuiz: () => void;
  onGoToBank: () => void;
  onBackHome: () => void;
  errorMsg: string | null;
}

const SCOPE_OPTIONS: Array<{ value: LessonScope; label: string; desc: string }> = [
  { value: 'L7', label: 'L7', desc: '第七課範圍' },
  { value: 'L8', label: 'L8', desc: '第八課範圍' },
  { value: 'L9', label: 'L9', desc: '第九課範圍' },
  { value: 'ALL', label: 'L7～L9 全部範圍', desc: '綜合複習三課' },
];

const TYPE_OPTIONS: Array<{
  value: QuizTypeFilter;
  label: string;
  desc: string;
}> = [
  { value: 'word', label: '只考單字', desc: '專攻課本核心單字' },
  { value: 'phrase', label: '只考片語', desc: '專攻課本重點片語' },
  { value: 'mixed', label: '單字與片語混合測驗', desc: '單字片語隨機出題' },
];

const COUNT_OPTIONS: Array<{ value: QuestionCountOption; label: string }> = [
  { value: 10, label: '10 題' },
  { value: 20, label: '20 題' },
  { value: 30, label: '30 題' },
  { value: 'ALL', label: '全部題目' },
];

export function QuizSetupPage({
  items,
  scope,
  quizType,
  questionCount,
  onChangeScope,
  onChangeQuizType,
  onChangeQuestionCount,
  onStartQuiz,
  onGoToBank,
  onBackHome,
  errorMsg,
}: QuizSetupPageProps) {
  const matchingPool = useMemo(
    () => filterQuizPool(items, scope, quizType),
    [items, scope, quizType]
  );

  const availableCount = matchingPool.length;

  const distinctChineseCount = useMemo(
    () => new Set(items.map((i) => i.chinese.trim()).filter(Boolean)).size,
    [items]
  );

  // Automatically clamp selected numeric question count if pool is smaller
  useEffect(() => {
    if (
      typeof questionCount === 'number' &&
      availableCount > 0 &&
      availableCount < questionCount
    ) {
      onChangeQuestionCount('ALL');
    }
  }, [availableCount, questionCount, onChangeQuestionCount]);

  const canStart = availableCount > 0 && distinctChineseCount >= 4;

  const effectiveCount =
    questionCount === 'ALL'
      ? availableCount
      : Math.min(questionCount, availableCount);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <PageHeader
        title="測驗設定"
        description="選擇本次要測驗的課次、題型與題數。系統會自動隨機出題，同一題不會重複出現。"
        onBackHome={onBackHome}
      />

      <div className="rounded-3xl bg-white border border-[#F3DCE6] p-6 sm:p-8 space-y-8 shadow-xs">
        {/* Step 1: Lesson Scope */}
        <div className="space-y-3">
          <h2 className="font-display text-lg font-bold text-[#382834]">
            1. 選擇課次範圍
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SCOPE_OPTIONS.map((opt) => {
              const selected = scope === opt.value;
              const count = filterQuizPool(items, opt.value, quizType).length;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeScope(opt.value)}
                  className={`text-left rounded-2xl p-4 border transition-all duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E82] ${
                    selected
                      ? 'bg-[#FDEAF0] border-[#D94E82] text-[#382834]'
                      : 'bg-[#FFFBF8] border-[#F0DCE5] hover:border-[#E5B8CB] text-[#382834]'
                  }`}
                >
                  <p className="font-display font-bold text-base">
                    {opt.label}
                  </p>
                  <p className="text-xs text-[#745F6E] mt-1">
                    {opt.desc} · <span className="tabular-nums">{count}</span> 題
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Quiz Type */}
        <div className="space-y-3">
          <h2 className="font-display text-lg font-bold text-[#382834]">
            2. 選擇測驗類型
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {TYPE_OPTIONS.map((opt) => {
              const selected = quizType === opt.value;
              const count = filterQuizPool(items, scope, opt.value).length;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeQuizType(opt.value)}
                  className={`text-left rounded-2xl p-4 border transition-all duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E82] ${
                    selected
                      ? 'bg-[#F2ECFA] border-[#7A54B2] text-[#382834]'
                      : 'bg-[#FFFBF8] border-[#F0DCE5] hover:border-[#D3BEEF] text-[#382834]'
                  }`}
                >
                  <p className="font-display font-bold text-base">
                    {opt.label}
                  </p>
                  <p className="text-xs text-[#745F6E] mt-1">
                    {opt.desc} · <span className="tabular-nums">{count}</span> 題
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Question Count */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#382834]">
              3. 選擇測驗題數
            </h2>
            <span className="text-xs sm:text-sm text-[#745F6E] tabular-nums">
              目前符合條件題庫：{availableCount} 題
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {COUNT_OPTIONS.map((opt) => {
              const isDisabled =
                availableCount === 0 ||
                (typeof opt.value === 'number' && availableCount < opt.value);
              const selected = questionCount === opt.value && !isDisabled;

              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => onChangeQuestionCount(opt.value)}
                  className={`rounded-2xl px-4 py-3.5 border text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E82] ${
                    isDisabled
                      ? 'bg-[#FBF7F9] border-[#F3E6EC] text-[#BBA7B4] cursor-not-allowed'
                      : selected
                        ? 'bg-[#D94E82] border-[#D94E82] text-white shadow-xs active:scale-[0.98] cursor-pointer'
                        : 'bg-[#FFFBF8] border-[#F0DCE5] hover:border-[#E5B8CB] text-[#382834] active:scale-[0.98] cursor-pointer'
                  }`}
                >
                  {opt.label}
                  {opt.value === 'ALL' && availableCount > 0 && (
                    <span className="ml-1 text-xs opacity-90 tabular-nums">
                      ({availableCount})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {availableCount > 0 && availableCount < 30 && (
            <p className="text-xs text-[#745F6E]">
              若題庫數量少於選項題數，系統已自動限制可選題數，絕不重複出題湊數。
            </p>
          )}
        </div>

        {/* Status Warnings if bank is insufficient */}
        {!canStart && (
          <div className="rounded-2xl bg-[#FFF6F9] border border-[#F4C8DA] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-sm text-[#B83265]">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">
                  {availableCount === 0
                    ? '尚未建立此範圍的題庫資料'
                    : '題庫不同中文意思不足 4 筆'}
                </p>
                <p className="text-xs text-[#745F6E]">
                  {availableCount === 0
                    ? '所選課次與類別目前沒有題目，請先至「單字庫」新增或批次匯入課本單字／片語。'
                    : `四選一測驗需要至少 4 筆不同的中文意思作為選項（目前全題庫共有 ${distinctChineseCount} 筆），請再補充資料。`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onGoToBank}
              className="px-4 py-2 rounded-xl bg-[#FDEAF0] hover:bg-[#FAD6E3] text-[#B83265] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
            >
              前往單字庫
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl bg-[#FDEAF0] text-[#B83265] px-4 py-3 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        <div className="pt-2 border-t border-[#F6E4EC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-[#745F6E] tabular-nums">
            {canStart
              ? `本次將隨機抽出 ${effectiveCount} 題進行四選一測驗`
              : '準備好題庫後即可開始測驗'}
          </p>

          <button
            type="button"
            disabled={!canStart}
            onClick={onStartQuiz}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-[#D94E82] hover:bg-[#C23C6F] disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] text-white font-semibold text-base shadow-sm transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>開始測驗</span>
          </button>
        </div>
      </div>
    </div>
  );
}
