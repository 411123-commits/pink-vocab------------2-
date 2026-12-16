import { useState } from 'react';
import { AlertCircle, Check, Play, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { SpeakButton } from '../components/SpeakButton';
import type { WrongBankEntry } from '../types/vocab';

interface WrongReviewPageProps {
  wrongEntries: WrongBankEntry[];
  distinctChineseCount: number;
  onPracticeWrong: () => void;
  onRemoveEntry: (itemId: string) => void;
  onClearWrongBank: () => void;
  onBackHome: () => void;
}

export function WrongReviewPage({
  wrongEntries,
  distinctChineseCount,
  onPracticeWrong,
  onRemoveEntry,
  onClearWrongBank,
  onBackHome,
}: WrongReviewPageProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const canPractice = wrongEntries.length > 0 && distinctChineseCount >= 4;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <PageHeader
        title="錯題複習區"
        description="系統自動收集您測驗中答錯的單字與片語，方便針對不熟的教材內容重新測驗與複習。"
        onBackHome={onBackHome}
      />

      {wrongEntries.length === 0 ? (
        <div className="rounded-3xl bg-white border border-dashed border-[#ECCAD8] p-10 text-center space-y-3">
          <p className="font-display text-lg font-bold text-[#382834]">
            目前沒有錯題紀錄
          </p>
          <p className="text-sm text-[#745F6E]">
            進行測驗時如果有答錯的題目，會自動收錄在這裡讓您隨時複習！
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Action Bar */}
          <div className="rounded-2xl bg-white border border-[#F3DCE6] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="font-display text-lg font-bold text-[#382834] tabular-nums">
                待複習錯題共 {wrongEntries.length} 題
              </p>
              <p className="text-xs text-[#745F6E]">
                重新練習錯題時，會從題庫抽出其他中文意思組成四選一選擇題。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={!canPractice}
                onClick={onPracticeWrong}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D94E82] hover:bg-[#C23C6F] disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] text-white text-sm font-semibold transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>重新練習錯題</span>
              </button>

              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FFF5F7] hover:bg-[#FDEAF0] text-[#B83265] border border-[#F4C8DA] text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>清除錯題紀錄</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClearWrongBank();
                      setConfirmClear(false);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#D94E82] text-white text-xs font-semibold cursor-pointer"
                  >
                    確定清除全部
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-3.5 py-2 rounded-xl bg-[#FFF5F7] text-[#745F6E] text-xs font-medium cursor-pointer"
                  >
                    取消
                  </button>
                </div>
              )}
            </div>
          </div>

          {!canPractice && (
            <div className="rounded-2xl bg-[#FFF6F9] border border-[#F4C8DA] p-4 flex items-center gap-2.5 text-sm text-[#B83265]">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>
                題庫目前不同中文意思不足 4 筆，暫時無法產生四選一重練題目，請先至「單字庫」補充資料。
              </span>
            </div>
          )}

          {/* Wrong Entries List */}
          <div className="rounded-3xl bg-white border border-[#F3DCE6] p-6 divide-y divide-[#F6E4EC] shadow-xs">
            {wrongEntries.map((entry) => (
              <div
                key={entry.itemId}
                className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <SpeakButton text={entry.english} variant="icon" />
                    <span className="font-display text-xl font-bold text-[#382834]">
                      {entry.english}
                    </span>
                    {entry.partOfSpeech && (
                      <span className="text-xs font-medium text-[#7A54B2]">
                        {entry.partOfSpeech}
                      </span>
                    )}
                    <span className="text-xs text-[#745F6E]">
                      {entry.lesson} · {entry.type === 'word' ? '單字' : '片語'} ·
                      錯誤 {entry.missCount} 次
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#267349]">
                    正確中文意思：{entry.correctChinese}
                  </p>
                  <p className="text-xs text-[#B83265]">
                    上次誤選：{entry.lastSelectedChinese}
                  </p>
                  {entry.relatedPhrases && (
                    <p className="text-xs text-[#745F6E]">
                      相關片語：{entry.relatedPhrases}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveEntry(entry.itemId)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EDF9F2] hover:bg-[#DCF4E6] text-[#267349] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>已學會並移除</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
