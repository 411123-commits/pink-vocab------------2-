import { useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { TopBar } from './components/TopBar';
import { BUILT_IN_TEXTBOOK_BANK, getBankCoverage } from './data/vocabBank';
import { auth, googleProvider } from './firebase';
import { AchievementsPage } from './pages/AchievementsPage';
import { HomePage } from './pages/HomePage';
import { QuizPlayPage } from './pages/QuizPlayPage';
import { QuizResultPage } from './pages/QuizResultPage';
import { QuizSetupPage } from './pages/QuizSetupPage';
import { ReviewPage } from './pages/ReviewPage';
import { VocabBankPage } from './pages/VocabBankPage';
import { WrongReviewPage } from './pages/WrongReviewPage';
import {
  clearQuizHistoryInCloud,
  clearWrongBankInCloud,
  fetchUserCloudState,
  mergeVocabWithCloudOverrides,
  removeWrongEntryFromCloud,
  saveQuizRecordToCloud,
  upsertCustomVocabToCloud,
  upsertWrongEntriesToCloud,
} from './services/cloudSync';
import type {
  AppPage,
  LessonScope,
  QuestionCountOption,
  QuizQuestion,
  QuizRecord,
  QuizTypeFilter,
  VocabItem,
  WrongAnswerDetail,
  WrongBankEntry,
} from './types/vocab';
import { buildQuizQuestions, filterQuizPool } from './utils/quizEngine';
import {
  appendQuizRecord,
  clearQuizHistory,
  clearWrongBank,
  loadQuizHistory,
  loadVocabBank,
  loadWrongBank,
  mergeWrongAnswers,
  removeWrongEntry,
  saveVocabBank,
} from './utils/storage';

export default function App() {
  const [page, setPage] = useState<AppPage>('home');
  const [vocabBank, setVocabBank] = useState<VocabItem[]>(() => loadVocabBank());
  const [quizHistory, setQuizHistory] = useState<QuizRecord[]>(() =>
    loadQuizHistory()
  );
  const [wrongBank, setWrongBank] = useState<WrongBankEntry[]>(() =>
    loadWrongBank()
  );

  // Firebase Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [syncingCloud, setSyncingCloud] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Quiz setup state
  const [quizScope, setQuizScope] = useState<LessonScope>('ALL');
  const [quizType, setQuizType] = useState<QuizTypeFilter>('mixed');
  const [questionCount, setQuestionCount] = useState<QuestionCountOption>(10);
  const [setupError, setSetupError] = useState<string | null>(null);

  // Active quiz session state
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>([]);
  const [activeIsWrongReview, setActiveIsWrongReview] = useState(false);
  const [quizRunKey, setQuizRunKey] = useState(0);
  const [latestResult, setLatestResult] = useState<QuizRecord | null>(null);

  const coverage = useMemo(() => getBankCoverage(vocabBank), [vocabBank]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setVocabBank(loadVocabBank());
        setQuizHistory(loadQuizHistory());
        setWrongBank(loadWrongBank());
        return;
      }

      setSyncingCloud(true);
      setAuthError(null);
      try {
        const cloud = await fetchUserCloudState(nextUser.uid);

        // Merge guest local quiz records if not yet in cloud
        const localHistory = loadQuizHistory();
        const cloudIds = new Set(cloud.quizRecords.map((r) => r.id));
        const unsyncedRecords = localHistory.filter((r) => !cloudIds.has(r.id));
        for (const rec of unsyncedRecords) {
          await saveQuizRecordToCloud(nextUser.uid, rec);
        }

        // Merge guest local wrong entries
        const localWrong = loadWrongBank();
        const cloudWrongIds = new Set(cloud.wrongBank.map((w) => w.itemId));
        const unsyncedWrong = localWrong.filter(
          (w) => !cloudWrongIds.has(w.itemId)
        );
        if (unsyncedWrong.length > 0) {
          await upsertWrongEntriesToCloud(nextUser.uid, unsyncedWrong);
        }

        // Merge any custom local vocab items not in built-in bank
        const builtInIds = new Set(BUILT_IN_TEXTBOOK_BANK.map((i) => i.id));
        const cloudVocabIds = new Set(cloud.customVocabDocs.map((i) => i.id));
        const localCustomItems = loadVocabBank().filter(
          (i) => !builtInIds.has(i.id) && !cloudVocabIds.has(i.id)
        );
        if (localCustomItems.length > 0) {
          await upsertCustomVocabToCloud(nextUser.uid, localCustomItems);
        }

        const refreshed =
          unsyncedRecords.length > 0 ||
          unsyncedWrong.length > 0 ||
          localCustomItems.length > 0
            ? await fetchUserCloudState(nextUser.uid)
            : cloud;

        setQuizHistory(refreshed.quizRecords);
        setWrongBank(refreshed.wrongBank);
        setVocabBank(mergeVocabWithCloudOverrides(refreshed.customVocabDocs));
      } catch (err) {
        console.error('Cloud sync error:', err);
        setAuthError('雲端紀錄同步時發生問題，目前暫時顯示本機紀錄。');
      } finally {
        setSyncingCloud(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Google 登入未完成，請確認彈出視窗未被封鎖後再試一次。');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOut(auth);
    } finally {
      setAuthBusy(false);
    }
  };

  const navigate = (nextPage: AppPage) => {
    setSetupError(null);
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Vocab bank CRUD handlers
  const handleAddItems = (incoming: VocabItem[]): number => {
    const existingKeys = new Set(
      vocabBank.map(
        (i) => `${i.lesson}|${i.type}|${i.english.trim().toLowerCase()}`
      )
    );
    const toAdd: VocabItem[] = [];
    for (const item of incoming) {
      const key = `${item.lesson}|${item.type}|${item.english.trim().toLowerCase()}`;
      if (!existingKeys.has(key)) {
        existingKeys.add(key);
        toAdd.push(item);
      }
    }
    if (toAdd.length === 0) return 0;
    const updated = [...toAdd, ...vocabBank];
    setVocabBank(updated);
    saveVocabBank(updated);
    if (user) {
      void upsertCustomVocabToCloud(user.uid, toAdd);
    }
    return toAdd.length;
  };

  const handleUpdateItem = (updatedItem: VocabItem) => {
    const updated = vocabBank.map((item) =>
      item.id === updatedItem.id ? updatedItem : item
    );
    setVocabBank(updated);
    saveVocabBank(updated);
    if (user) {
      void upsertCustomVocabToCloud(user.uid, [updatedItem]);
    }
  };

  const handleDeleteItem = (id: string) => {
    const target = vocabBank.find((item) => item.id === id);
    const updated = vocabBank.filter((item) => item.id !== id);
    setVocabBank(updated);
    saveVocabBank(updated);
    if (user && target) {
      void upsertCustomVocabToCloud(user.uid, [{ ...target, deleted: true }]);
    }
  };

  const handleClearAllItems = () => {
    const current = [...vocabBank];
    setVocabBank([]);
    saveVocabBank([]);
    if (user && current.length > 0) {
      void upsertCustomVocabToCloud(
        user.uid,
        current.map((item) => ({ ...item, deleted: true }))
      );
    }
  };

  // Quiz start & retake handlers
  const startNormalQuiz = () => {
    const pool = filterQuizPool(vocabBank, quizScope, quizType);
    const { questions, error } = buildQuizQuestions(
      pool,
      vocabBank,
      questionCount
    );
    if (error || questions.length === 0) {
      setSetupError(error ?? '無法建立測驗題目，請檢查題庫資料。');
      return;
    }
    setSetupError(null);
    setActiveQuestions(questions);
    setActiveIsWrongReview(false);
    setQuizRunKey((prev) => prev + 1);
    navigate('quiz-play');
  };

  const startWrongReviewQuiz = () => {
    const bankById = new Map(vocabBank.map((item) => [item.id, item]));
    const wrongPool: VocabItem[] = wrongBank.map((entry) => {
      const match = bankById.get(entry.itemId);
      if (match) return match;
      return {
        id: entry.itemId,
        lesson: entry.lesson,
        type: entry.type,
        english: entry.english,
        chinese: entry.correctChinese,
        partOfSpeech: entry.partOfSpeech,
        relatedPhrases: entry.relatedPhrases,
      };
    });

    const distractorSource = [...vocabBank, ...wrongPool];
    const { questions, error } = buildQuizQuestions(
      wrongPool,
      distractorSource,
      'ALL'
    );
    if (error || questions.length === 0) {
      return;
    }
    setActiveQuestions(questions);
    setActiveIsWrongReview(true);
    setQuizRunKey((prev) => prev + 1);
    navigate('quiz-play');
  };

  const handleFinishQuiz = (summary: {
    correctCount: number;
    wrongCount: number;
    wrongItems: WrongAnswerDetail[];
    perLessonCounts: Record<
      'L7' | 'L8' | 'L9',
      { total: number; correct: number }
    >;
  }) => {
    const totalCount = summary.correctCount + summary.wrongCount;
    const accuracy =
      totalCount > 0 ? Math.round((summary.correctCount / totalCount) * 100) : 0;
    const dateISO = new Date().toISOString();

    const record: QuizRecord = {
      id: `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dateISO,
      scope: quizScope,
      quizType: activeIsWrongReview ? 'mixed' : quizType,
      totalCount,
      correctCount: summary.correctCount,
      wrongCount: summary.wrongCount,
      accuracy,
      isWrongReview: activeIsWrongReview,
      perLessonStats: summary.perLessonCounts,
      wrongItems: summary.wrongItems,
    };

    if (user) {
      setQuizHistory((prev) => [record, ...prev]);
      void saveQuizRecordToCloud(user.uid, record);

      if (summary.wrongItems.length > 0) {
        const nextMap = new Map(wrongBank.map((w) => [w.itemId, w]));
        const changedEntries: WrongBankEntry[] = [];
        for (const w of summary.wrongItems) {
          const existing = nextMap.get(w.itemId);
          const updatedEntry: WrongBankEntry = existing
            ? {
                ...existing,
                lesson: w.lesson,
                type: w.type,
                english: w.english,
                correctChinese: w.correctChinese,
                lastSelectedChinese: w.selectedChinese,
                partOfSpeech: w.partOfSpeech ?? existing.partOfSpeech,
                relatedPhrases: w.relatedPhrases ?? existing.relatedPhrases,
                missCount: existing.missCount + 1,
                lastMissedAt: dateISO,
              }
            : {
                itemId: w.itemId,
                lesson: w.lesson,
                type: w.type,
                english: w.english,
                correctChinese: w.correctChinese,
                lastSelectedChinese: w.selectedChinese,
                partOfSpeech: w.partOfSpeech,
                relatedPhrases: w.relatedPhrases,
                missCount: 1,
                lastMissedAt: dateISO,
              };
          nextMap.set(w.itemId, updatedEntry);
          changedEntries.push(updatedEntry);
        }
        const merged = Array.from(nextMap.values()).sort((a, b) =>
          b.lastMissedAt.localeCompare(a.lastMissedAt)
        );
        setWrongBank(merged);
        void upsertWrongEntriesToCloud(user.uid, changedEntries);
      }
    } else {
      const updatedHistory = appendQuizRecord(record);
      setQuizHistory(updatedHistory);
      if (summary.wrongItems.length > 0) {
        const updatedWrong = mergeWrongAnswers(summary.wrongItems, dateISO);
        setWrongBank(updatedWrong);
      }
    }

    setLatestResult(record);
    navigate('quiz-result');
  };

  const handleRetake = () => {
    if (activeIsWrongReview) {
      startWrongReviewQuiz();
    } else {
      startNormalQuiz();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF8] text-[#382834]">
      <TopBar
        currentPage={page}
        onNavigate={navigate}
        user={user}
        authReady={authReady}
        authBusy={authBusy}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {page === 'home' && (
          <HomePage
            coverage={coverage}
            wrongCount={wrongBank.length}
            quizCount={quizHistory.length}
            user={user}
            authReady={authReady}
            authBusy={authBusy}
            syncingCloud={syncingCloud}
            authError={authError}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onNavigate={navigate}
          />
        )}

        {page === 'quiz-setup' && (
          <QuizSetupPage
            items={vocabBank}
            scope={quizScope}
            quizType={quizType}
            questionCount={questionCount}
            onChangeScope={(s) => {
              setQuizScope(s);
              setSetupError(null);
            }}
            onChangeQuizType={(t) => {
              setQuizType(t);
              setSetupError(null);
            }}
            onChangeQuestionCount={setQuestionCount}
            onStartQuiz={startNormalQuiz}
            onGoToBank={() => navigate('vocab-bank')}
            onBackHome={() => navigate('home')}
            errorMsg={setupError}
          />
        )}

        {page === 'quiz-play' && (
          <QuizPlayPage
            key={quizRunKey}
            questions={activeQuestions}
            scope={quizScope}
            quizType={activeIsWrongReview ? 'mixed' : quizType}
            isWrongReview={activeIsWrongReview}
            onFinishQuiz={handleFinishQuiz}
            onBackHome={() => navigate('home')}
          />
        )}

        {page === 'quiz-result' && latestResult && (
          <QuizResultPage
            record={latestResult}
            onRetake={handleRetake}
            onBackHome={() => navigate('home')}
          />
        )}

        {page === 'review-word' && (
          <ReviewPage
            mode="word"
            items={vocabBank}
            onGoToBank={() => navigate('vocab-bank')}
            onBackHome={() => navigate('home')}
          />
        )}

        {page === 'review-phrase' && (
          <ReviewPage
            mode="phrase"
            items={vocabBank}
            onGoToBank={() => navigate('vocab-bank')}
            onBackHome={() => navigate('home')}
          />
        )}

        {page === 'vocab-bank' && (
          <VocabBankPage
            items={vocabBank}
            coverage={coverage}
            onAddItems={handleAddItems}
            onUpdateItem={handleUpdateItem}
            onDeleteItem={handleDeleteItem}
            onClearAllItems={handleClearAllItems}
            onBackHome={() => navigate('home')}
          />
        )}

        {page === 'wrong-review' && (
          <WrongReviewPage
            wrongEntries={wrongBank}
            distinctChineseCount={coverage.distinctChineseCount}
            onPracticeWrong={startWrongReviewQuiz}
            onRemoveEntry={(itemId) => {
              if (user) {
                setWrongBank((prev) => prev.filter((w) => w.itemId !== itemId));
                void removeWrongEntryFromCloud(user.uid, itemId);
              } else {
                setWrongBank(removeWrongEntry(itemId));
              }
            }}
            onClearWrongBank={() => {
              if (user) {
                const prevEntries = [...wrongBank];
                setWrongBank([]);
                void clearWrongBankInCloud(user.uid, prevEntries);
              } else {
                setWrongBank(clearWrongBank());
              }
            }}
            onBackHome={() => navigate('home')}
          />
        )}

        {page === 'achievements' && (
          <AchievementsPage
            records={quizHistory}
            wrongCount={wrongBank.length}
            onGoToQuiz={() => navigate('quiz-setup')}
            onGoToWrongReview={() => navigate('wrong-review')}
            onClearHistory={() => {
              if (user) {
                const prevRecords = [...quizHistory];
                setQuizHistory([]);
                void clearQuizHistoryInCloud(user.uid, prevRecords);
              } else {
                setQuizHistory(clearQuizHistory());
              }
            }}
            onBackHome={() => navigate('home')}
          />
        )}
      </main>

      <footer className="border-t border-[#F3DCE6] bg-[#FFF8FA] py-5 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#745F6E]">
          <p>Pink Vocab ♡ 粉嫩英文單字測驗室 · 龍騰英文第三冊 L7～L9</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('vocab-bank')}
              className="hover:text-[#D94E82] transition-colors cursor-pointer"
            >
              單字庫管理
            </button>
            <button
              type="button"
              onClick={() => navigate('wrong-review')}
              className="hover:text-[#D94E82] transition-colors cursor-pointer"
            >
              錯題複習
            </button>
            <button
              type="button"
              onClick={() => navigate('achievements')}
              className="hover:text-[#D94E82] transition-colors cursor-pointer"
            >
              學習成果
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
