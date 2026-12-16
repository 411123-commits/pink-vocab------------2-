import type { ItemType, LessonId, VocabItem } from '../types/vocab';

export interface ParsedImportRow {
  lesson: LessonId;
  type: ItemType;
  english: string;
  chinese: string;
  partOfSpeech?: string;
  relatedPhrases?: string;
}

export interface ImportParseResult {
  items: ParsedImportRow[];
  errors: Array<{ line: number; raw: string; reason: string }>;
}

function normalizeLesson(raw: string): LessonId | null {
  const cleaned = raw.trim().toUpperCase();
  if (cleaned === 'L7' || cleaned === '7' || cleaned === 'LESSON 7') return 'L7';
  if (cleaned === 'L8' || cleaned === '8' || cleaned === 'LESSON 8') return 'L8';
  if (cleaned === 'L9' || cleaned === '9' || cleaned === 'LESSON 9') return 'L9';
  return null;
}

function normalizeType(raw: string): ItemType | null {
  const cleaned = raw.trim().toLowerCase();
  if (
    cleaned === 'word' ||
    cleaned === 'vocab' ||
    cleaned === '單字' ||
    cleaned === '單詞'
  ) {
    return 'word';
  }
  if (cleaned === 'phrase' || cleaned === 'idiom' || cleaned === '片語') {
    return 'phrase';
  }
  return null;
}

function splitCsvLine(line: string, delimiter: string): string[] {
  if (delimiter !== ',') {
    return line.split(delimiter).map((part) => part.trim());
  }
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function detectDelimiter(line: string): string {
  if (line.includes('\t')) return '\t';
  if (line.includes('|')) return '|';
  if (line.includes(',')) return ',';
  return '|';
}

export function parseImportContent(
  rawText: string,
  defaultLesson: LessonId,
  defaultType: ItemType
): ImportParseResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { items: [], errors: [] };
  }

  // Try JSON format first when text starts with [ or {
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      const items: ParsedImportRow[] = [];
      const errors: ImportParseResult['errors'] = [];

      arr.forEach((entry, idx) => {
        if (!entry || typeof entry !== 'object') {
          errors.push({
            line: idx + 1,
            raw: JSON.stringify(entry),
            reason: 'JSON 項目格式不正確',
          });
          return;
        }
        const rec = entry as Record<string, unknown>;
        const english = String(rec.english ?? rec.word ?? rec.term ?? '').trim();
        const chinese = String(
          rec.chinese ?? rec.meaning ?? rec.definition ?? ''
        ).trim();
        const lesson =
          normalizeLesson(String(rec.lesson ?? '')) ?? defaultLesson;
        const type = normalizeType(String(rec.type ?? '')) ?? defaultType;
        const partOfSpeech = String(
          rec.partOfSpeech ?? rec.pos ?? ''
        ).trim();
        const relatedPhrases = String(
          rec.relatedPhrases ?? rec.related ?? ''
        ).trim();

        if (!english || !chinese) {
          errors.push({
            line: idx + 1,
            raw: JSON.stringify(entry),
            reason: '缺少 english 或 chinese 欄位',
          });
          return;
        }

        items.push({
          lesson,
          type,
          english,
          chinese,
          partOfSpeech: partOfSpeech || undefined,
          relatedPhrases: relatedPhrases || undefined,
        });
      });

      return { items, errors };
    } catch {
      return {
        items: [],
        errors: [{ line: 1, raw: trimmed.slice(0, 60), reason: 'JSON 語法解析失敗' }],
      };
    }
  }

  const lines = trimmed.split(/\r?\n/);
  const items: ParsedImportRow[] = [];
  const errors: ImportParseResult['errors'] = [];

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) return;

    // Skip obvious CSV header rows
    const lower = line.toLowerCase();
    if (
      index === 0 &&
      (lower.includes('english') || lower.includes('英文')) &&
      (lower.includes('chinese') || lower.includes('中文'))
    ) {
      return;
    }

    const delimiter = detectDelimiter(line);
    const cols = splitCsvLine(line, delimiter);

    if (cols.length < 2) {
      errors.push({
        line: index + 1,
        raw: line,
        reason: '請使用 Tab、| 或逗號分隔英文與中文意思',
      });
      return;
    }

    const maybeLesson = normalizeLesson(cols[0]);
    let lesson = defaultLesson;
    let type = defaultType;
    let offset = 0;

    if (maybeLesson) {
      lesson = maybeLesson;
      offset = 1;
      const maybeType = cols[1] ? normalizeType(cols[1]) : null;
      if (maybeType) {
        type = maybeType;
        offset = 2;
      }
    } else {
      const maybeTypeFirst = normalizeType(cols[0]);
      if (maybeTypeFirst) {
        type = maybeTypeFirst;
        offset = 1;
      }
    }

    const english = (cols[offset] ?? '').trim();
    const chinese = (cols[offset + 1] ?? '').trim();
    const partOfSpeech = (cols[offset + 2] ?? '').trim();
    const relatedPhrases = (cols[offset + 3] ?? '').trim();

    if (!english || !chinese) {
      errors.push({
        line: index + 1,
        raw: line,
        reason: '英文或中文意思不可為空白',
      });
      return;
    }

    items.push({
      lesson,
      type,
      english,
      chinese,
      partOfSpeech: partOfSpeech || undefined,
      relatedPhrases: relatedPhrases || undefined,
    });
  });

  return { items, errors };
}

export function exportBankToJson(items: VocabItem[]): string {
  return JSON.stringify(items, null, 2);
}

function escapeCsvField(val: string): string {
  if (val.includes(',') || val.includes('"') || val.includes('\n')) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

export function exportBankToCsv(items: VocabItem[]): string {
  const header = 'lesson,type,english,chinese,partOfSpeech,relatedPhrases';
  const rows = items.map((item) =>
    [
      item.lesson,
      item.type === 'word' ? '單字' : '片語',
      escapeCsvField(item.english),
      escapeCsvField(item.chinese),
      escapeCsvField(item.partOfSpeech ?? ''),
      escapeCsvField(item.relatedPhrases ?? ''),
    ].join(',')
  );
  return [header, ...rows].join('\n');
}

export function createItemId(lesson: LessonId, type: ItemType): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${lesson.toLowerCase()}-${type}-${Date.now()}-${rand}`;
}
