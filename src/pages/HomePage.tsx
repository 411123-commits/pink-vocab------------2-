import type { User } from 'firebase/auth';
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  Cloud,
  Database,
  Layers,
  LogIn,
  LogOut,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { BankCoverage } from '../data/vocabBank';
import type { AppPage, LessonId } from '../types/vocab';
import { BlossomIcon, HeartOutlineIcon, SparkleStarIcon } from '../components/Decorations';

interface HomePageProps {
  coverage: BankCoverage;
  wrongCount: number;
  quizCount: number;
  user: User | null;
  authReady: boolean;
  authBusy: boolean;
  syncingCloud: boolean;
  authError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onNavigate: (page: AppPage) => void;
}

const LESSON_LABELS: Array<{ id: LessonId; title: string; subtitle: string }> = [
  { id: 'L7', title: 'Lesson 7', subtitle: '龍騰第三冊第七課' },
  { id: 'L8', title: 'Lesson 8', subtitle: '龍騰第三冊第八課' },
  { id: 'L9', title: 'Lesson 9', subtitle: '龍騰第三冊第九課' },
];

export function HomePage({
  coverage,
  wrongCount,
  quizCount,
  user,
  authReady,
  authBusy,
  syncingCloud,
  authError,
  onSignIn,
  onSignOut,
  onNavigate,
}: HomePageProps) {
  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FFF5F8] via-[#FFFFFF] to-[#F5EFFB] border border-[#F3DCE6] p-7 sm:p-10 shadow-sm">
        <div className="max-w-3xl space-y-5 relative z-10">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#7A54B2]">
            <SparkleStarIcon className="w-4 h-4 text-[#D94E82]" />
            <span>粉嫩英文單字測驗室</span>
            <span aria-hidden="true">·</span>
            <span>龍騰英文第三冊 L7～L9</span>
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#382834] text-balance">
              Pink Vocab ♡
            </h1>
            <p className="font-display text-xl sm:text-2xl font-semibold text-[#D94E82]">
              Let&apos;s Learn English Together
            </p>
            <p className="text-base sm:text-lg text-[#745F6E] leading-relaxed">
              每天練習一點點，讓英文單字越來越熟悉！
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('quiz-setup')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#D94E82] hover:bg-[#C23C6F] active:scale-[0.98] text-white font-semibold text-base shadow-sm transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D94E82]"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>開始測驗</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('vocab-bank')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white hover:bg-[#FDEAF0] active:scale-[0.98] text-[#382834] border border-[#F0CFE0] font-semibold text-base transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D94E82]"
            >
              <Database className="w-4 h-4 text-[#D94E82]" />
              <span>匯入／管理單字庫</span>
            </button>
          </div>
        </div>

        {/* Subtle non-intrusive floral ornament in top-right */}
        <div
          aria-hidden="true"
          className="hidden sm:flex absolute right-8 top-8 items-center gap-3 text-[#F1B6CC] pointer-events-none select-none"
        >
          <BlossomIcon className="w-16 h-16" />
          <HeartOutlineIcon className="w-6 h-6 text-[#D8C7F0]" />
        </div>
      </section>

      {/* Privacy-Minimal Member Login & Cloud Sync Section */}
      {authReady && (
        <section
          aria-label="會員登入與同步狀態"
          className="rounded-2xl bg-white border border-[#E6DAF5] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#7A54B2] font-semibold text-base">
              <Cloud className="w-5 h-5 shrink-0" />
              <span>
                {user
                  ? `已登入會員${user.displayName ? `（${user.displayName}）` : ''}`
                  : '會員登入與雲端紀錄同步'}
              </span>
            </div>
            <p className="text-sm text-[#745F6E] leading-relaxed">
              {user
                ? syncingCloud
                  ? '正在同步您的測驗紀錄與錯題資料...'
                  : '您的測驗紀錄、錯題複習與自訂單字已安全同步，不會額外儲存電子郵件或個人隱私資料。'
                : '使用 Google 帳號登入即可跨裝置保存測驗紀錄、錯題本與自訂單字；系統不會在資料庫儲存您的信箱或個人隱私資料。'}
            </p>
            {authError && (
              <p className="text-xs font-medium text-[#B83265]">{authError}</p>
            )}
          </div>

          {user ? (
            <button
              type="button"
              disabled={authBusy}
              onClick={onSignOut}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F2ECFA] hover:bg-[#E7DCF7] active:scale-[0.98] text-[#7A54B2] text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center disabled:opacity-50"
            >
              <LogOut className="w-4 h-4" />
              <span>登出會員</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={onSignIn}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7A54B2] hover:bg-[#65419B] active:scale-[0.98] text-white text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              <span>{authBusy ? '登入中...' : 'Google 會員登入'}</span>
            </button>
          )}
        </section>
      )}

      {/* Bank Completeness Notice (explicitly honors rule: show 尚未建立完整題庫 when missing) */}
      {!coverage.isComplete && (
        <section
          aria-label="題庫建立狀態提醒"
          className="rounded-2xl bg-[#FFF6F9] border border-[#F4C8DA] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[#B83265] font-semibold text-base">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>尚未建立完整題庫</span>
            </div>
            <p className="text-sm text-[#745F6E] leading-relaxed">
              本網站嚴格採用龍騰英文第三冊 L7～L9 課本資料，不使用 AI 編造單字。目前尚未提供的課次範圍：
              <span className="font-medium text-[#382834]">
                {' '}
                {coverage.missingBuckets.map((b) => b.label).join('、')}
              </span>
              。
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('vocab-bank')}
            className="px-4 py-2.5 rounded-xl bg-[#FDEAF0] hover:bg-[#FAD6E3] active:scale-[0.98] text-[#B83265] text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
          >
            前往建立題庫
          </button>
        </section>
      )}

      {/* Primary Feature Cards (5 Core Functions + Wrong Review Shortcut) */}
      <section aria-label="主要功能選單" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[#382834]">
            學習功能導覽
          </h2>
          <span className="text-xs sm:text-sm text-[#745F6E] tabular-nums">
            目前題庫總計 {coverage.totalAll} 筆
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('quiz-setup')}
            className="group text-left rounded-2xl bg-white hover:bg-[#FFF7FA] border border-[#F3DCE6] hover:border-[#E8A4C0] p-6 shadow-xs transition-all duration-150 active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E82]"
          >
            <div className="w-11 h-11 rounded-xl bg-[#FDEAF0] text-[#D94E82] flex items-center justify-center mb-4">
              <Play className="w-5 h-5 fill-current" />
            </div>
            <h3 className="font-display text-lg font-bold text-[#382834] group-hover:text-[#D94E82] transition-colors">
              開始測驗
            </h3>
            <p className="mt-1.5 text-sm text-[#745F6E] leading-relaxed">
              自由選擇 L7～L9 課次、單字／片語／混合題型與題數進行四選一測驗。
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('review-word')}
            className="group text-left rounded-2xl bg-white hover:bg-[#FFF7FA] border border-[#F3DCE6] hover:border-[#E8A4C0] p-6 shadow-xs transition-all duration-150 active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E82]"
          >
            <div className="w-11 h-11 rounded-xl bg-[#F2ECFA] text-[#7A54B2] flex items-center justify-center mb-4">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-[#382834] group-hover:text-[#7A54B2] transition-colors">
              單字練習
            </h3>
            <p className="mt-1.5 text-sm text-[#745F6E] leading-relaxed">
              逐張瀏覽課本單字、詞性與相關片語，支援隱藏中文意思與隨機抽考複習。
            </p>
            <p className="mt-3 text-xs text-[#745F6E] tabular-nums">
              已收錄 {coverage.totalWords} 個單字
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('review-phrase')}
            className="group text-left rounded-2xl bg-white hover:bg-[#FFF7FA] border border-[#F3DCE6] hover:border-[#E8A4C0] p-6 shadow-xs transition-all duration-150 active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E82]"
          >
            <div className="w-11 h-11 rounded-xl bg-[#FDEAF0] text-[#D94E82] flex items-center justify-center mb-4">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-[#382834] group-hover:text-[#D94E82] transition-colors">
              片語練習
            </h3>
            <p className="mt-1.5 text-sm text-[#745F6E] leading-relaxed">
              獨立複習 L7～L9 課本重點片語與中文解釋，搭配切換顯示加深記憶。
            </p>
            <p className="mt-3 text-xs text-[#745F6E] tabular-nums">
              已收錄 {coverage.totalPhrases} 個片語
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('vocab-bank')}
            className="group text-left rounded-2xl bg-white hover:bg-[#FFF7FA] border border-[#F3DCE6] hover:border-[#E8A4C0] p-6 shadow-xs transition-all duration-150 active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E82]"
          >
            <div className="w-11 h-11 rounded-xl bg-[#F2ECFA] text-[#7A54B2] flex items-center justify-center mb-4">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-[#382834] group-hover:text-[#7A54B2] transition-colors">
              單字庫
            </h3>
            <p className="mt-1.5 text-sm text-[#745F6E] leading-relaxed">
              新增、編輯、刪除或批次匯入／匯出龍騰 L7～L9 課本單字與片語資料。
            </p>
            <p className="mt-3 text-xs text-[#745F6E] tabular-nums">
              總計 {coverage.totalAll} 筆教材資料
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('achievements')}
            className="group text-left rounded-2xl bg-white hover:bg-[#FFF7FA] border border-[#F3DCE6] hover:border-[#E8A4C0] p-6 shadow-xs transition-all duration-150 active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E82]"
          >
            <div className="w-11 h-11 rounded-xl bg-[#FDEAF0] text-[#D94E82] flex items-center justify-center mb-4">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-[#382834] group-hover:text-[#D94E82] transition-colors">
              學習成果
            </h3>
            <p className="mt-1.5 text-sm text-[#745F6E] leading-relaxed">
              檢視累積答題數、平均正確率與 L7、L8、L9 各課測驗進度統計。
            </p>
            <p className="mt-3 text-xs text-[#745F6E] tabular-nums">
              已完成 {quizCount} 次測驗
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('wrong-review')}
            className="group text-left rounded-2xl bg-white hover:bg-[#FFF7FA] border border-[#F3DCE6] hover:border-[#E8A4C0] p-6 shadow-xs transition-all duration-150 active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D94E82]"
          >
            <div className="w-11 h-11 rounded-xl bg-[#F2ECFA] text-[#7A54B2] flex items-center justify-center mb-4">
              <RotateCcw className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-[#382834] group-hover:text-[#7A54B2] transition-colors">
              錯題複習
            </h3>
            <p className="mt-1.5 text-sm text-[#745F6E] leading-relaxed">
              自動收錄測驗中答錯的單字與片語，針對弱點項目重新出題複習。
            </p>
            <p className="mt-3 text-xs text-[#745F6E] tabular-nums">
              目前累積 {wrongCount} 筆待複習錯題
            </p>
          </button>
        </div>
      </section>

      {/* Lesson Bank Breakdown (L7, L8, L9 Vocab & Phrase counts) */}
      <section aria-label="各課題庫數量統計" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#382834]">
            各課題庫統計（龍騰英文第三冊）
          </h2>
          <span className="text-xs sm:text-sm text-[#745F6E]">
            單字與片語分開統計管理
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {LESSON_LABELS.map((lesson) => {
            const counts = coverage.byLesson[lesson.id];
            const isLessonEmpty = counts.total === 0;
            return (
              <div
                key={lesson.id}
                className="rounded-2xl bg-white border border-[#F3DCE6] p-6 space-y-4"
              >
                <div className="flex items-baseline justify-between">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#382834]">
                      {lesson.title}
                    </h3>
                    <p className="text-xs text-[#745F6E] mt-0.5">
                      {lesson.subtitle}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#7A54B2] tabular-nums">
                    共 {counts.total} 筆
                  </span>
                </div>

                <div className="pt-3 border-t border-[#F7E8EF] grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-[#745F6E]">課本單字</p>
                    <p className="font-display text-2xl font-bold text-[#D94E82] tabular-nums mt-0.5">
                      {counts.word}
                      <span className="text-xs font-normal text-[#745F6E] ml-1">
                        題
                      </span>
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#745F6E]">課本片語</p>
                    <p className="font-display text-2xl font-bold text-[#7A54B2] tabular-nums mt-0.5">
                      {counts.phrase}
                      <span className="text-xs font-normal text-[#745F6E] ml-1">
                        題
                      </span>
                    </p>
                  </div>
                </div>

                {isLessonEmpty && (
                  <p className="text-xs text-[#B83265]">
                    尚未匯入 {lesson.id} 教材資料
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
