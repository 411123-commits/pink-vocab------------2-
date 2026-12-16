import { useMemo, useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import type { LessonId, QuizRecord } from '../types/vocab';

interface AchievementsPageProps {
  records: QuizRecord[];
  wrongCount: number;
  onGoToQuiz: () => void;
  onGoToWrongReview: () => void;
  onClearHistory: () => void;
  onBackHome: () => void;
}

export function AchievementsPage({
  records,
  wrongCount,
  onGoToQuiz,
  onGoToWrongReview,
  onClearHistory,
  onBackHome,
}: AchievementsPageProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const stats = useMemo(() => {
    const quizCount = records.length;
    let totalAnswered = 0;
    let totalCorrect = 0;

    const byLesson: Record<
      LessonId,
      { quizzes: number; answered: number; correct: number }
    > = {
      L7: { quizzes: 0, answered: 0, correct: 0 },
      L8: { quizzes: 0, answered: 0, correct: 0 },
      L9: { quizzes: 0, answered: 0, correct: 0 },
    };

    for (const r of records) {
      totalAnswered += r.totalCount;
      totalCorrect += r.correctCount;

      (['L7', 'L8', 'L9'] as LessonId[]).forEach((lesson) => {
        const slice = r.perLessonStats?.[lesson];
        if (slice && slice.total > 0) {
          byLesson[lesson].quizzes += 1;
          byLesson[lesson].answered += slice.total;
          byLesson[lesson].correct += slice.correct;
        }
      });
    }

    const avgAccuracy =
      totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

    return { quizCount, totalAnswered, totalCorrect, avgAccuracy, byLesson };
  }, [records]);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <PageHeader
        title="學習成果"
        description="記錄您每次測驗的累積答題數、平均正確率與 L7～L9 各課掌握度，所有紀錄皆儲存在本機。"
        onBackHome={onBackHome}
        rightSlot={
          wrongCount > 0 ? (
            <button
              type="button"
              onClick={onGoToWrongReview}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F2ECFA] hover:bg-[#E7DCF7] text-[#7A54B2] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>前往錯題複習（{wrongCount}）</span>
            </button>
          ) : undefined
        }
      />

      {records.length === 0 ? (
        <div className="rounded-3xl bg-white border border-dashed border-[#ECCAD8] p-10 sm:p-14 text-center space-y-4">
          <p className="font-display text-xl font-bold text-[#382834]">
            還沒有測驗紀錄喔！
          </p>
          <p className="text-sm sm:text-base text-[#745F6E] max-w-md mx-auto leading-relaxed">
            完成第一次單字或片語測驗後，這裡就會真實記錄您的測驗次數、正確率與 L7～L9 各課進度。
          </p>
          <button
            type="button"
            onClick={onGoToQuiz}
            className="px-6 py-3 rounded-2xl bg-[#D94E82] hover:bg-[#C23C6F] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            前往開始測驗
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Overall 3 Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-white border border-[#F3DCE6] p-6 space-y-1">
              <p className="text-sm text-[#745F6E]">測驗次數</p>
              <p className="font-display text-3xl font-bold text-[#D94E82] tabular-nums">
                {stats.quizCount}
                <span className="text-sm font-normal text-[#745F6E] ml-1.5">
                  次
                </span>
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#F3DCE6] p-6 space-y-1">
              <p className="text-sm text-[#745F6E]">累積答題數</p>
              <p className="font-display text-3xl font-bold text-[#7A54B2] tabular-nums">
                {stats.totalAnswered}
                <span className="text-sm font-normal text-[#745F6E] ml-1.5">
                  題（答對 {stats.totalCorrect} 題）
                </span>
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#F3DCE6] p-6 space-y-2">
              <p className="text-sm text-[#745F6E]">平均正確率</p>
              <p className="font-display text-3xl font-bold text-[#382834] tabular-nums">
                {stats.avgAccuracy}%
              </p>
              <div className="h-2 w-full rounded-full bg-[#FDEAF0] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#D94E82] transition-all duration-200"
                  style={{ width: `${stats.avgAccuracy}%` }}
                />
              </div>
            </div>
          </div>

          {/* L7, L8, L9 Lesson Breakdown with Pink Progress Bars */}
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold text-[#382834]">
              各課測驗紀錄（L7 / L8 / L9）
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(['L7', 'L8', 'L9'] as LessonId[]).map((lesson) => {
                const slice = stats.byLesson[lesson];
                const rate =
                  slice.answered > 0
                    ? Math.round((slice.correct / slice.answered) * 100)
                    : 0;
                return (
                  <div
                    key={lesson}
                    className="rounded-2xl bg-white border border-[#F3DCE6] p-6 space-y-4"
                  >
                    <div className="flex items-baseline justify-between">
                      <h3 className="font-display text-lg font-bold text-[#382834]">
                        {lesson} 測驗紀錄
                      </h3>
                      <span className="text-xs text-[#745F6E] tabular-nums">
                        參與 {slice.quizzes} 次測驗
                      </span>
                    </div>

                    {slice.answered === 0 ? (
                      <p className="text-sm text-[#9B8595] py-2">
                        尚未有 {lesson} 的作答紀錄
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        <div className="flex items-baseline justify-between text-sm">
                          <span className="text-[#745F6E] tabular-nums">
                            答對 {slice.correct} / {slice.answered} 題
                          </span>
                          <span className="font-display font-bold text-[#D94E82] tabular-nums">
                            {rate}%
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-[#FDEAF0] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#D94E82] transition-all duration-200"
                            style={{ width: `${rate}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Quiz History Table */}
          <div className="rounded-3xl bg-white border border-[#F3DCE6] p-6 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-[#382834]">
                近期測驗明細
              </h2>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B83265] hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>清除測驗紀錄</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#B83265]">確定清除？</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearHistory();
                      setConfirmReset(false);
                    }}
                    className="px-3 py-1 rounded-lg bg-[#D94E82] text-white text-xs font-semibold cursor-pointer"
                  >
                    確定清除
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-1 rounded-lg bg-[#FFF5F7] text-[#745F6E] text-xs font-medium cursor-pointer"
                  >
                    取消
                  </button>
                </div>
              )}
            </div>

            <div className="divide-y divide-[#F6E4EC]">
              {records.map((rec) => {
                const scopeName = rec.isWrongReview
                  ? '錯題複習'
                  : rec.scope === 'ALL'
                    ? 'L7～L9 全部'
                    : rec.scope;
                const typeName =
                  rec.quizType === 'word'
                    ? '單字'
                    : rec.quizType === 'phrase'
                      ? '片語'
                      : '混合';
                const dateStr = new Date(rec.dateISO).toLocaleString('zh-TW', {
                  month: '2-digit',
                  day: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div
                    key={rec.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
                  >
                    <div className="space-y-0.5">
                      <p className="font-semibold text-[#382834]">
                        {scopeName} · {typeName}
                      </p>
                      <p className="text-xs text-[#745F6E] tabular-nums">
                        {dateStr}
                      </p>
                    </div>
                    <div className="text-right tabular-nums">
                      <p className="font-display font-bold text-[#D94E82]">
                        {rec.accuracy}%
                      </p>
                      <p className="text-xs text-[#745F6E]">
                        對 {rec.correctCount} / 錯 {rec.wrongCount}（共{' '}
                        {rec.totalCount} 題）
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
