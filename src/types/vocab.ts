export type LessonId = 'L7' | 'L8' | 'L9';

export type ItemType = 'word' | 'phrase';

export type LessonScope = LessonId | 'ALL';

export type QuizTypeFilter = 'word' | 'phrase' | 'mixed';

export type QuestionCountOption = 10 | 20 | 30 | 'ALL';

export interface VocabItem {
  id: string;
  lesson: LessonId;
  type: ItemType;
  english: string;
  chinese: string;
  partOfSpeech?: string;
  relatedPhrases?: string;
  createdAt?: number;
}

export interface QuizQuestion {
  item: VocabItem;
  options: string[];
  correctIndex: number;
}

export interface WrongAnswerDetail {
  itemId: string;
  lesson: LessonId;
  type: ItemType;
  english: string;
  correctChinese: string;
  selectedChinese: string;
  partOfSpeech?: string;
  relatedPhrases?: string;
}

export interface LessonStatSlice {
  total: number;
  correct: number;
}

export interface QuizRecord {
  id: string;
  dateISO: string;
  scope: LessonScope;
  quizType: QuizTypeFilter;
  totalCount: number;
  correctCount: number;
  wrongCount: number;
  accuracy: number;
  isWrongReview?: boolean;
  perLessonStats: Record<LessonId, LessonStatSlice>;
  wrongItems: WrongAnswerDetail[];
}

export interface WrongBankEntry {
  itemId: string;
  lesson: LessonId;
  type: ItemType;
  english: string;
  correctChinese: string;
  lastSelectedChinese: string;
  partOfSpeech?: string;
  relatedPhrases?: string;
  missCount: number;
  lastMissedAt: string;
}

export type AppPage =
  | 'home'
  | 'quiz-setup'
  | 'quiz-play'
  | 'quiz-result'
  | 'review-word'
  | 'review-phrase'
  | 'vocab-bank'
  | 'wrong-review'
  | 'achievements';
