import { BUILT_IN_TEXTBOOK_BANK } from '../data/vocabBank';
import type {
  QuizRecord,
  VocabItem,
  WrongAnswerDetail,
  WrongBankEntry,
} from '../types/vocab';

const STORAGE_KEYS = {
  VOCAB_BANK: 'pink_vocab_bank_v1',
  BUILTIN_SYNC: 'pink_vocab_builtin_sync_l7_l9_v1',
  QUIZ_HISTORY: 'pink_vocab_quiz_history_v1',
  WRONG_BANK: 'pink_vocab_wrong_bank_v1',
} as const;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadVocabBank(): VocabItem[] {
  const stored = safeParse<VocabItem[] | null>(
    localStorage.getItem(STORAGE_KEYS.VOCAB_BANK),
    null
  );
  const alreadySynced =
    localStorage.getItem(STORAGE_KEYS.BUILTIN_SYNC) === 'true';

  if (!alreadySynced) {
    const existing = Array.isArray(stored) ? stored : [];
    const seen = new Set(
      existing.map(
        (i) => `${i.lesson}|${i.type}|${i.english.trim().toLowerCase()}`
      )
    );
    const merged = [...existing];
    for (const item of BUILT_IN_TEXTBOOK_BANK) {
      const key = `${item.lesson}|${item.type}|${item.english.trim().toLowerCase()}`;
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(item);
      }
    }
    localStorage.setItem(STORAGE_KEYS.VOCAB_BANK, JSON.stringify(merged));
    localStorage.setItem(STORAGE_KEYS.BUILTIN_SYNC, 'true');
    return merged;
  }

  if (Array.isArray(stored)) {
    return stored;
  }
  return [...BUILT_IN_TEXTBOOK_BANK];
}

export function saveVocabBank(items: VocabItem[]): void {
  localStorage.setItem(STORAGE_KEYS.VOCAB_BANK, JSON.stringify(items));
}

export function loadQuizHistory(): QuizRecord[] {
  const stored = safeParse<QuizRecord[]>(
    localStorage.getItem(STORAGE_KEYS.QUIZ_HISTORY),
    []
  );
  return Array.isArray(stored) ? stored : [];
}

export function saveQuizHistory(records: QuizRecord[]): void {
  localStorage.setItem(STORAGE_KEYS.QUIZ_HISTORY, JSON.stringify(records));
}

export function appendQuizRecord(record: QuizRecord): QuizRecord[] {
  const current = loadQuizHistory();
  const updated = [record, ...current];
  saveQuizHistory(updated);
  return updated;
}

export function clearQuizHistory(): QuizRecord[] {
  localStorage.removeItem(STORAGE_KEYS.QUIZ_HISTORY);
  return [];
}

export function loadWrongBank(): WrongBankEntry[] {
  const stored = safeParse<WrongBankEntry[]>(
    localStorage.getItem(STORAGE_KEYS.WRONG_BANK),
    []
  );
  return Array.isArray(stored) ? stored : [];
}

export function saveWrongBank(entries: WrongBankEntry[]): void {
  localStorage.setItem(STORAGE_KEYS.WRONG_BANK, JSON.stringify(entries));
}

export function mergeWrongAnswers(
  wrongDetails: WrongAnswerDetail[],
  dateISO: string
): WrongBankEntry[] {
  if (wrongDetails.length === 0) {
    return loadWrongBank();
  }
  const current = loadWrongBank();
  const map = new Map<string, WrongBankEntry>();
  for (const entry of current) {
    map.set(entry.itemId, entry);
  }

  for (const w of wrongDetails) {
    const existing = map.get(w.itemId);
    if (existing) {
      map.set(w.itemId, {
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
      });
    } else {
      map.set(w.itemId, {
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
      });
    }
  }

  const updated = Array.from(map.values()).sort((a, b) =>
    b.lastMissedAt.localeCompare(a.lastMissedAt)
  );
  saveWrongBank(updated);
  return updated;
}

export function removeWrongEntry(itemId: string): WrongBankEntry[] {
  const current = loadWrongBank();
  const updated = current.filter((entry) => entry.itemId !== itemId);
  saveWrongBank(updated);
  return updated;
}

export function clearWrongBank(): WrongBankEntry[] {
  localStorage.removeItem(STORAGE_KEYS.WRONG_BANK);
  return [];
}
