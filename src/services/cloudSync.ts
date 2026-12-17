import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { BUILT_IN_TEXTBOOK_BANK } from '../data/vocabBank';
import { OperationType, db, handleFirestoreError } from '../firebase';
import type {
  QuizRecord,
  VocabItem,
  WrongAnswerDetail,
  WrongBankEntry,
} from '../types/vocab';

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

function toSafeDocId(raw: string, fallbackPrefix: string): string {
  const sanitized = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  if (sanitized && SAFE_ID_REGEX.test(sanitized)) {
    return sanitized;
  }
  return `${fallbackPrefix}-${Date.now()}`;
}

function sanitizeWrongItems(items: WrongAnswerDetail[]): WrongAnswerDetail[] {
  return items.slice(0, 200).map((w) => {
    const clean: WrongAnswerDetail = {
      itemId: toSafeDocId(w.itemId, 'item'),
      lesson: w.lesson,
      type: w.type,
      english: w.english.trim().slice(0, 200),
      correctChinese: w.correctChinese.trim().slice(0, 300),
      selectedChinese: w.selectedChinese.trim().slice(0, 300),
    };
    if (w.partOfSpeech?.trim()) {
      clean.partOfSpeech = w.partOfSpeech.trim().slice(0, 50);
    }
    if (w.relatedPhrases?.trim()) {
      clean.relatedPhrases = w.relatedPhrases.trim().slice(0, 300);
    }
    return clean;
  });
}

export async function fetchUserCloudState(uid: string): Promise<{
  quizRecords: QuizRecord[];
  wrongBank: WrongBankEntry[];
  customVocabDocs: Array<VocabItem & { deleted?: boolean }>;
}> {
  const quizPath = `users/${uid}/quizRecords`;
  const wrongPath = `users/${uid}/wrongBank`;
  const vocabPath = `users/${uid}/customVocab`;

  let quizRecords: QuizRecord[] = [];
  let wrongBank: WrongBankEntry[] = [];
  let customVocabDocs: Array<VocabItem & { deleted?: boolean }> = [];

  try {
    const q = query(
      collection(db, quizPath),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    quizRecords = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id ?? d.id),
        dateISO: String(data.dateISO ?? new Date().toISOString()),
        scope: data.scope,
        quizType: data.quizType,
        totalCount: Number(data.totalCount ?? 0),
        correctCount: Number(data.correctCount ?? 0),
        wrongCount: Number(data.wrongCount ?? 0),
        accuracy: Number(data.accuracy ?? 0),
        isWrongReview: Boolean(data.isWrongReview),
        perLessonStats: data.perLessonStats ?? {
          L7: { total: 0, correct: 0 },
          L8: { total: 0, correct: 0 },
          L9: { total: 0, correct: 0 },
        },
        wrongItems: Array.isArray(data.wrongItems) ? data.wrongItems : [],
      } as QuizRecord;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, quizPath);
  }

  try {
    const q = query(
      collection(db, wrongPath),
      where('ownerId', '==', uid),
      limit(300)
    );
    const snap = await getDocs(q);
    wrongBank = snap.docs
      .map((d) => {
        const data = d.data();
        return {
          itemId: String(data.itemId ?? d.id),
          lesson: data.lesson,
          type: data.type,
          english: String(data.english ?? ''),
          correctChinese: String(data.correctChinese ?? ''),
          lastSelectedChinese: String(data.lastSelectedChinese ?? ''),
          partOfSpeech: data.partOfSpeech ? String(data.partOfSpeech) : undefined,
          relatedPhrases: data.relatedPhrases
            ? String(data.relatedPhrases)
            : undefined,
          missCount: Number(data.missCount ?? 1),
          lastMissedAt: String(data.lastMissedAt ?? ''),
        } as WrongBankEntry;
      })
      .sort((a, b) => b.lastMissedAt.localeCompare(a.lastMissedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, wrongPath);
  }

  try {
    const q = query(
      collection(db, vocabPath),
      where('ownerId', '==', uid),
      limit(500)
    );
    const snap = await getDocs(q);
    customVocabDocs = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id ?? d.id),
        lesson: data.lesson,
        type: data.type,
        english: String(data.english ?? ''),
        chinese: String(data.chinese ?? ''),
        partOfSpeech: data.partOfSpeech ? String(data.partOfSpeech) : undefined,
        relatedPhrases: data.relatedPhrases
          ? String(data.relatedPhrases)
          : undefined,
        deleted: Boolean(data.deleted),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, vocabPath);
  }

  return { quizRecords, wrongBank, customVocabDocs };
}

export function mergeVocabWithCloudOverrides(
  customDocs: Array<VocabItem & { deleted?: boolean }>
): VocabItem[] {
  const overrideMap = new Map<string, VocabItem & { deleted?: boolean }>();
  for (const docItem of customDocs) {
    overrideMap.set(docItem.id, docItem);
  }

  const merged: VocabItem[] = [];
  const seenIds = new Set<string>();

  for (const builtIn of BUILT_IN_TEXTBOOK_BANK) {
    const override = overrideMap.get(builtIn.id);
    if (override) {
      seenIds.add(builtIn.id);
      if (!override.deleted) {
        merged.push({
          id: override.id,
          lesson: override.lesson,
          type: override.type,
          english: override.english,
          chinese: override.chinese,
          partOfSpeech: override.partOfSpeech,
          relatedPhrases: override.relatedPhrases,
        });
      }
    } else {
      seenIds.add(builtIn.id);
      merged.push(builtIn);
    }
  }

  for (const custom of customDocs) {
    if (!seenIds.has(custom.id) && !custom.deleted) {
      merged.unshift({
        id: custom.id,
        lesson: custom.lesson,
        type: custom.type,
        english: custom.english,
        chinese: custom.chinese,
        partOfSpeech: custom.partOfSpeech,
        relatedPhrases: custom.relatedPhrases,
      });
    }
  }

  return merged;
}

export async function saveQuizRecordToCloud(
  uid: string,
  record: QuizRecord
): Promise<void> {
  const docId = toSafeDocId(record.id, 'quiz');
  const path = `users/${uid}/quizRecords/${docId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'quizRecords', docId), {
      id: docId,
      ownerId: uid,
      dateISO: record.dateISO.slice(0, 40),
      scope: record.scope,
      quizType: record.quizType,
      totalCount: Math.max(1, Math.min(500, Math.round(record.totalCount))),
      correctCount: Math.max(0, Math.round(record.correctCount)),
      wrongCount: Math.max(0, Math.round(record.wrongCount)),
      accuracy: Math.max(0, Math.min(100, Math.round(record.accuracy))),
      isWrongReview: Boolean(record.isWrongReview),
      perLessonStats: {
        L7: record.perLessonStats.L7 ?? { total: 0, correct: 0 },
        L8: record.perLessonStats.L8 ?? { total: 0, correct: 0 },
        L9: record.perLessonStats.L9 ?? { total: 0, correct: 0 },
      },
      wrongItems: sanitizeWrongItems(record.wrongItems),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function upsertWrongEntriesToCloud(
  uid: string,
  entries: WrongBankEntry[]
): Promise<void> {
  if (entries.length === 0) return;
  const path = `users/${uid}/wrongBank`;
  try {
    const batch = writeBatch(db);
    for (const entry of entries.slice(0, 200)) {
      const docId = toSafeDocId(entry.itemId, 'wrong');
      const ref = doc(db, 'users', uid, 'wrongBank', docId);
      const payload: Record<string, unknown> = {
        itemId: docId,
        ownerId: uid,
        lesson: entry.lesson,
        type: entry.type,
        english: entry.english.trim().slice(0, 200),
        correctChinese: entry.correctChinese.trim().slice(0, 300),
        lastSelectedChinese: entry.lastSelectedChinese.trim().slice(0, 300),
        missCount: Math.max(1, Math.min(10000, Math.round(entry.missCount))),
        lastMissedAt: entry.lastMissedAt.slice(0, 40),
        updatedAt: serverTimestamp(),
      };
      if (entry.partOfSpeech?.trim()) {
        payload.partOfSpeech = entry.partOfSpeech.trim().slice(0, 50);
      }
      if (entry.relatedPhrases?.trim()) {
        payload.relatedPhrases = entry.relatedPhrases.trim().slice(0, 300);
      }
      batch.set(ref, payload);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeWrongEntryFromCloud(
  uid: string,
  itemId: string
): Promise<void> {
  const docId = toSafeDocId(itemId, 'wrong');
  const path = `users/${uid}/wrongBank/${docId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'wrongBank', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearWrongBankInCloud(
  uid: string,
  entries: WrongBankEntry[]
): Promise<void> {
  if (entries.length === 0) return;
  const path = `users/${uid}/wrongBank`;
  try {
    const batch = writeBatch(db);
    for (const entry of entries) {
      const docId = toSafeDocId(entry.itemId, 'wrong');
      batch.delete(doc(db, 'users', uid, 'wrongBank', docId));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearQuizHistoryInCloud(
  uid: string,
  records: QuizRecord[]
): Promise<void> {
  if (records.length === 0) return;
  const path = `users/${uid}/quizRecords`;
  try {
    const batch = writeBatch(db);
    for (const rec of records) {
      const docId = toSafeDocId(rec.id, 'quiz');
      batch.delete(doc(db, 'users', uid, 'quizRecords', docId));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertCustomVocabToCloud(
  uid: string,
  items: Array<VocabItem & { deleted?: boolean }>
): Promise<void> {
  if (items.length === 0) return;
  const path = `users/${uid}/customVocab`;
  try {
    const batch = writeBatch(db);
    for (const item of items.slice(0, 300)) {
      const docId = toSafeDocId(item.id, 'vocab');
      const ref = doc(db, 'users', uid, 'customVocab', docId);
      const payload: Record<string, unknown> = {
        id: docId,
        ownerId: uid,
        lesson: item.lesson,
        type: item.type,
        english: item.english.trim().slice(0, 200),
        chinese: item.chinese.trim().slice(0, 300),
        deleted: Boolean(item.deleted),
        updatedAt: serverTimestamp(),
      };
      if (item.partOfSpeech?.trim()) {
        payload.partOfSpeech = item.partOfSpeech.trim().slice(0, 50);
      }
      if (item.relatedPhrases?.trim()) {
        payload.relatedPhrases = item.relatedPhrases.trim().slice(0, 300);
      }
      batch.set(ref, payload);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
