import { useState } from 'react';
import { CheckCircle2, Eye, Home, RotateCcw } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { SpeakButton } from '../components/SpeakButton';
import type { QuizRecord } from '../types/vocab';

interface QuizResultPageProps {
  record: QuizRecord;
  onRetake: () => void;
  onBackHome: () => void;
}

export function QuizResultPage({
  record,
  onRetake,
  onBackHome,
}: QuizResultPageProps) {
  const [showWrongList, setShowWrongList] = useState(record.wrongCount > 0);

  const scopeText = record.isWrongReview
    ? '錯題複習測驗'
    : record.scope === 'ALL'
      ? 'L7～L9 全部範圍'
      : record.scope;

  const formattedDate = new Date(record.dateISO).toLocaleString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <PageHeader
        title="測驗結果"
        description="本次測驗成績與錯題已自動儲存至瀏覽器紀錄中。"
        onBackHome={onBackHome}
      />

      {/* Result Summary Card */}
      <div className="rounded-3xl bg-white border border-[#F3DCE6] p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#F6E4EC]">
          <div className="space-y-1">
            <p className="text-sm font-medium text-[#7A54B2]">
              測驗範圍：{scopeText}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#382834] tabular-nums">
              正確率 {record.accuracy}%
            </h2>
            <p className="text-xs sm:text-sm text-[#745F6E]">
              測驗日期：{formattedDate}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onRetake}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D94E82] hover:bg-[#C23C6F] active:scale-[0.98] text-white text-sm font-semibold transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重新測驗</span>
            </button>

            {record.wrongItems.length > 0 && (
              <button
                type="button"
                onClick={() => setShowWrongList((prev) => !prev)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F2ECFA] hover:bg-[#E7DCF7] active:scale-[0.98] text-[#7A54B2] text-sm font-semibold transition-all cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>
                  {showWrongList ? '隱藏答錯題目' : '查看答錯題目'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFF5F7] hover:bg-[#FDEAF0] active:scale-[0.98] text-[#382834] border border-[#F0CFE0] text-sm font-semibold transition-all cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>回到首頁</span>
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-2xl bg-[#EDF9F2] border border-[#CBEAD8] p-4 text-center">
            <p className="text-xs font-medium text-[#267349]">答對題數</p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#1F5D3A] tabular-nums mt-1">
              {record.correctCount}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FFF3F7] border border-[#F4C8DA] p-4 text-center">
            <p className="text-xs font-medium text-[#B83265]">答錯題數</p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#9E2452] tabular-nums mt-1">
              {record.wrongCount}
            </p>
          </div>

          <div className="rounded-2xl bg-[#F8F4FC] border border-[#E2D5F3] p-4 text-center">
            <p className="text-xs font-medium text-[#7A54B2]">總題數</p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#382834] tabular-nums mt-1">
              {record.totalCount}
            </p>
          </div>
        </div>
      </div>

      {/* Wrong Answers Detail Section */}
      {record.wrongItems.length === 0 ? (
        <div className="rounded-2xl bg-[#EDF9F2] border border-[#BDE5CE] p-6 flex items-center gap-3 text-[#1F5D3A]">
          <CheckCircle2 className="w-6 h-6 shrink-0" />
          <div>
            <p className="font-semibold">太棒了，本次測驗全部答對！</p>
            <p className="text-sm opacity-90">
              沒有答錯的單字或片語，繼續保持每天複習的好習慣。
            </p>
          </div>
        </div>
      ) : (
        showWrongList && (
          <div className="rounded-3xl bg-white border border-[#F3DCE6] p-6 sm:p-8 space-y-4 shadow-xs">
            <h3 className="font-display text-xl font-bold text-[#382834]">
              本次答錯題目清單（{record.wrongItems.length} 題）
            </h3>
            <p className="text-sm text-[#745F6E]">
              以下題目已自動加入「錯題複習」專區，隨時可以重新練習。
            </p>

            <div className="divide-y divide-[#F6E4EC]">
              {record.wrongItems.map((item, idx) => (
                <div
                  key={`${item.itemId}-${idx}`}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <SpeakButton text={item.english} variant="icon" />
                      <span className="font-display text-lg font-bold text-[#382834]">
                        {item.english}
                      </span>
                      <span className="text-xs text-[#745F6E]">
                        {item.lesson} · {item.type === 'word' ? '單字' : '片語'}
                      </span>
                    </div>
                    <p className="text-sm text-[#267349] font-medium">
                      正確中文意思：{item.correctChinese}
                    </p>
                    <p className="text-xs text-[#B83265]">
                      你的選擇：{item.selectedChinese}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      )}
    </div>
  );
}
