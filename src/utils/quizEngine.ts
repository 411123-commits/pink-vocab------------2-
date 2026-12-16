import type {
  LessonScope,
  QuestionCountOption,
  QuizQuestion,
  QuizTypeFilter,
  VocabItem,
} from '../types/vocab';

export function shuffleArray<T>(list: readonly T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
  }
  return arr;
}

export function filterQuizPool(
  items: VocabItem[],
  scope: LessonScope,
  quizType: QuizTypeFilter
): VocabItem[] {
  return items.filter((item) => {
    const lessonMatches = scope === 'ALL' || item.lesson === scope;
    const typeMatches = quizType === 'mixed' || item.type === quizType;
    return lessonMatches && typeMatches;
  });
}

export interface BuildQuizResult {
  questions: QuizQuestion[];
  error?: string;
}

export function buildQuizQuestions(
  pool: VocabItem[],
  allBankItems: VocabItem[],
  requestedCount: QuestionCountOption
): BuildQuizResult {
  // Deduplicate by item id so the exact same item never repeats in a single quiz
  const uniqueById = new Map<string, VocabItem>();
  for (const item of pool) {
    if (!uniqueById.has(item.id)) {
      uniqueById.set(item.id, item);
    }
  }
  const deduplicatedPool = Array.from(uniqueById.values());

  if (deduplicatedPool.length === 0) {
    return {
      questions: [],
      error: '所選範圍目前沒有題目資料，請先至「單字庫」匯入課本單字或片語。',
    };
  }

  // Verify there are at least 4 distinct Chinese meanings in the bank for 4-choice options
  const allDistinctChinese = new Set(
    allBankItems.map((i) => i.chinese.trim()).filter(Boolean)
  );
  if (allDistinctChinese.size < 4) {
    return {
      questions: [],
      error: `四選一測驗至少需要 4 筆不同中文意思的題庫資料才能避免重複選項（目前共有 ${allDistinctChinese.size} 筆），請先至「單字庫」補充資料。`,
    };
  }

  const shuffledPool = shuffleArray(deduplicatedPool);
  const finalCount =
    requestedCount === 'ALL'
      ? shuffledPool.length
      : Math.min(requestedCount, shuffledPool.length);

  const selectedItems = shuffledPool.slice(0, finalCount);

  const questions: QuizQuestion[] = [];

  for (const item of selectedItems) {
    const correctMeaning = item.chinese.trim();

    // Prefer distractors of the same type (word vs phrase) first, then fall back to the full bank
    const sameTypeSet = new Set<string>();
    const otherTypeSet = new Set<string>();

    for (const candidate of allBankItems) {
      const meaning = candidate.chinese.trim();
      if (!meaning || meaning === correctMeaning) continue;
      if (candidate.type === item.type) {
        sameTypeSet.add(meaning);
      } else {
        otherTypeSet.add(meaning);
      }
    }

    const sameTypeDistractors = shuffleArray(Array.from(sameTypeSet));
    const fallbackDistractors = shuffleArray(
      Array.from(otherTypeSet).filter((m) => !sameTypeSet.has(m))
    );

    const combinedDistractors = [...sameTypeDistractors, ...fallbackDistractors];
    if (combinedDistractors.length < 3) {
      return {
        questions: [],
        error: '題庫中可用於干擾選項的不同中文意思不足 3 筆，無法建立四選一測驗。',
      };
    }

    const chosenDistractors = combinedDistractors.slice(0, 3);
    const options = shuffleArray([correctMeaning, ...chosenDistractors]);
    const correctIndex = options.indexOf(correctMeaning);

    questions.push({
      item,
      options,
      correctIndex,
    });
  }

  return { questions };
}
