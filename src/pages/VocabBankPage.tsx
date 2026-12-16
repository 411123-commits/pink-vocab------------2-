import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Download,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { SpeakButton } from '../components/SpeakButton';
import type { BankCoverage } from '../data/vocabBank';
import type { ItemType, LessonId, VocabItem } from '../types/vocab';
import {
  createItemId,
  exportBankToCsv,
  exportBankToJson,
  parseImportContent,
} from '../utils/importParser';

interface VocabBankPageProps {
  items: VocabItem[];
  coverage: BankCoverage;
  onAddItems: (newItems: VocabItem[]) => number;
  onUpdateItem: (updated: VocabItem) => void;
  onDeleteItem: (id: string) => void;
  onClearAllItems: () => void;
  onBackHome: () => void;
}

type BankTab = 'manage' | 'import-export';

export function VocabBankPage({
  items,
  coverage,
  onAddItems,
  onUpdateItem,
  onDeleteItem,
  onClearAllItems,
  onBackHome,
}: VocabBankPageProps) {
  const [activeTab, setActiveTab] = useState<BankTab>('manage');

  // Filter states
  const [filterLesson, setFilterLesson] = useState<LessonId | 'ALL'>('ALL');
  const [filterType, setFilterType] = useState<ItemType | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Single item form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formLesson, setFormLesson] = useState<LessonId>('L7');
  const [formType, setFormType] = useState<ItemType>('word');
  const [formEnglish, setFormEnglish] = useState('');
  const [formChinese, setFormChinese] = useState('');
  const [formPos, setFormPos] = useState('');
  const [formRelated, setFormRelated] = useState('');
  const [formFeedback, setFormFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Batch import states
  const [importLesson, setImportLesson] = useState<LessonId>('L7');
  const [importType, setImportType] = useState<ItemType>('word');
  const [importText, setImportText] = useState('');
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Inline clear confirmation
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (filterLesson !== 'ALL' && item.lesson !== filterLesson) return false;
      if (filterType !== 'ALL' && item.type !== filterType) return false;
      if (!q) return true;
      return (
        item.english.toLowerCase().includes(q) ||
        item.chinese.toLowerCase().includes(q) ||
        (item.partOfSpeech ?? '').toLowerCase().includes(q) ||
        (item.relatedPhrases ?? '').toLowerCase().includes(q)
      );
    });
  }, [items, filterLesson, filterType, searchQuery]);

  const parsedPreview = useMemo(() => {
    if (!importText.trim()) return null;
    return parseImportContent(importText, importLesson, importType);
  }, [importText, importLesson, importType]);

  const resetForm = () => {
    setEditingId(null);
    setFormEnglish('');
    setFormChinese('');
    setFormPos('');
    setFormRelated('');
  };

  const handleSubmitSingle = (e: React.FormEvent) => {
    e.preventDefault();
    const english = formEnglish.trim();
    const chinese = formChinese.trim();

    if (!english || !chinese) {
      setFormFeedback({
        type: 'error',
        text: '請填寫完整的英文單字／片語與中文意思。',
      });
      return;
    }

    if (editingId) {
      onUpdateItem({
        id: editingId,
        lesson: formLesson,
        type: formType,
        english,
        chinese,
        partOfSpeech: formPos.trim() || undefined,
        relatedPhrases: formRelated.trim() || undefined,
      });
      setFormFeedback({
        type: 'success',
        text: `已更新「${english}」。`,
      });
      resetForm();
      return;
    }

    const newItem: VocabItem = {
      id: createItemId(formLesson, formType),
      lesson: formLesson,
      type: formType,
      english,
      chinese,
      partOfSpeech: formPos.trim() || undefined,
      relatedPhrases: formRelated.trim() || undefined,
      createdAt: Date.now(),
    };

    const addedCount = onAddItems([newItem]);
    if (addedCount === 0) {
      setFormFeedback({
        type: 'error',
        text: `${formLesson} 的${formType === 'word' ? '單字' : '片語'}庫中已有相同英文項目「${english}」。`,
      });
      return;
    }

    setFormFeedback({
      type: 'success',
      text: `已新增「${english}」至 ${formLesson} ${formType === 'word' ? '單字' : '片語'}庫。`,
    });
    resetForm();
  };

  const handleStartEdit = (item: VocabItem) => {
    setActiveTab('manage');
    setEditingId(item.id);
    setFormLesson(item.lesson);
    setFormType(item.type);
    setFormEnglish(item.english);
    setFormChinese(item.chinese);
    setFormPos(item.partOfSpeech ?? '');
    setFormRelated(item.relatedPhrases ?? '');
    setFormFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmBatchImport = () => {
    if (!parsedPreview || parsedPreview.items.length === 0) return;

    const readyItems: VocabItem[] = parsedPreview.items.map((row, idx) => ({
      id: `${createItemId(row.lesson, row.type)}-${idx}`,
      lesson: row.lesson,
      type: row.type,
      english: row.english,
      chinese: row.chinese,
      partOfSpeech: row.partOfSpeech,
      relatedPhrases: row.relatedPhrases,
      createdAt: Date.now() + idx,
    }));

    const added = onAddItems(readyItems);
    const skipped = readyItems.length - added;
    setImportFeedback(
      skipped > 0
        ? `成功匯入 ${added} 筆資料（另有 ${skipped} 筆重複項目已略過）。`
        : `成功匯入 ${added} 筆教材資料！`
    );
    setImportText('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setImportText(content);
      setImportFeedback(null);
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const triggerDownload = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="單字庫管理與匯入"
        description="管理龍騰英文第三冊 L7～L9 課本單字與片語。所有資料皆儲存在您的瀏覽器本機，單字與片語分開管理。"
        onBackHome={onBackHome}
        rightSlot={
          <div className="inline-flex p-1 rounded-xl bg-[#FDEAF0] border border-[#F3DCE6]">
            <button
              type="button"
              onClick={() => setActiveTab('manage')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'manage'
                  ? 'bg-white text-[#D94E82] shadow-xs'
                  : 'text-[#745F6E] hover:text-[#382834]'
              }`}
            >
              題庫清單與新增
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('import-export')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'import-export'
                  ? 'bg-white text-[#D94E82] shadow-xs'
                  : 'text-[#745F6E] hover:text-[#382834]'
              }`}
            >
              批次匯入與匯出
            </button>
          </div>
        }
      />

      {/* Completeness Status Bar */}
      <div className="rounded-2xl bg-white border border-[#F3DCE6] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {coverage.isComplete ? (
              <>
                <Check className="w-5 h-5 text-[#2E8555]" />
                <span className="font-semibold text-[#2E8555]">
                  L7～L9 單字與片語題庫皆已建立
                </span>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-[#B83265]" />
                <span className="font-semibold text-[#B83265]">
                  尚未建立完整題庫
                </span>
              </>
            )}
          </div>
          <span className="text-sm text-[#745F6E] tabular-nums">
            共 {coverage.totalAll} 筆（單字 {coverage.totalWords} / 片語{' '}
            {coverage.totalPhrases}）
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 text-xs">
          {(['L7', 'L8', 'L9'] as LessonId[]).map((lesson) => (
            <div key={lesson} className="contents">
              <div className="rounded-xl bg-[#FFF7FA] border border-[#F3DCE6] px-3 py-2 flex items-center justify-between">
                <span className="text-[#745F6E]">{lesson} 單字</span>
                <span className="font-semibold text-[#382834] tabular-nums">
                  {coverage.byLesson[lesson].word}
                </span>
              </div>
              <div className="rounded-xl bg-[#F8F4FC] border border-[#E6DAF5] px-3 py-2 flex items-center justify-between">
                <span className="text-[#745F6E]">{lesson} 片語</span>
                <span className="font-semibold text-[#382834] tabular-nums">
                  {coverage.byLesson[lesson].phrase}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {activeTab === 'manage' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Single Add / Edit Form */}
          <form
            onSubmit={handleSubmitSingle}
            className="lg:col-span-4 rounded-2xl bg-white border border-[#F3DCE6] p-6 space-y-4 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#382834]">
                {editingId ? '編輯教材項目' : '新增單字／片語'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-medium text-[#745F6E] hover:text-[#D94E82] cursor-pointer"
                >
                  取消編輯
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#745F6E] mb-1.5">
                  所屬課次
                </label>
                <select
                  value={formLesson}
                  onChange={(e) => setFormLesson(e.target.value as LessonId)}
                  className="w-full rounded-xl border border-[#ECCAD8] bg-[#FFFBF8] px-3 py-2 text-sm text-[#382834] focus:outline-none focus:ring-2 focus:ring-[#D94E82]"
                >
                  <option value="L7">L7</option>
                  <option value="L8">L8</option>
                  <option value="L9">L9</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#745F6E] mb-1.5">
                  項目類別
                </label>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as ItemType)}
                  className="w-full rounded-xl border border-[#ECCAD8] bg-[#FFFBF8] px-3 py-2 text-sm text-[#382834] focus:outline-none focus:ring-2 focus:ring-[#D94E82]"
                >
                  <option value="word">單字</option>
                  <option value="phrase">片語</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#745F6E] mb-1.5">
                英文{formType === 'word' ? '單字' : '片語'}（必填）
              </label>
              <input
                type="text"
                value={formEnglish}
                onChange={(e) => setFormEnglish(e.target.value)}
                placeholder={
                  formType === 'word' ? '輸入課本英文單字' : '輸入課本英文片語'
                }
                className="w-full rounded-xl border border-[#ECCAD8] bg-[#FFFBF8] px-3.5 py-2.5 text-sm text-[#382834] focus:outline-none focus:ring-2 focus:ring-[#D94E82]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#745F6E] mb-1.5">
                中文意思（必填）
              </label>
              <input
                type="text"
                value={formChinese}
                onChange={(e) => setFormChinese(e.target.value)}
                placeholder="輸入課本中文解釋"
                className="w-full rounded-xl border border-[#ECCAD8] bg-[#FFFBF8] px-3.5 py-2.5 text-sm text-[#382834] focus:outline-none focus:ring-2 focus:ring-[#D94E82]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#745F6E] mb-1.5">
                詞性（選填）
              </label>
              <input
                type="text"
                value={formPos}
                onChange={(e) => setFormPos(e.target.value)}
                placeholder="如 n. / v. / adj. / phr."
                className="w-full rounded-xl border border-[#ECCAD8] bg-[#FFFBF8] px-3.5 py-2.5 text-sm text-[#382834] focus:outline-none focus:ring-2 focus:ring-[#D94E82]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#745F6E] mb-1.5">
                相關片語（選填）
              </label>
              <input
                type="text"
                value={formRelated}
                onChange={(e) => setFormRelated(e.target.value)}
                placeholder="輸入課本附錄相關片語"
                className="w-full rounded-xl border border-[#ECCAD8] bg-[#FFFBF8] px-3.5 py-2.5 text-sm text-[#382834] focus:outline-none focus:ring-2 focus:ring-[#D94E82]"
              />
            </div>

            {formFeedback && (
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs font-medium flex items-center gap-2 ${
                  formFeedback.type === 'success'
                    ? 'bg-[#EDF9F2] text-[#267349]'
                    : 'bg-[#FDEAF0] text-[#B83265]'
                }`}
              >
                {formFeedback.type === 'success' ? (
                  <Check className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{formFeedback.text}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#D94E82] hover:bg-[#C23C6F] active:scale-[0.98] text-white font-semibold text-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{editingId ? '儲存修改' : '加入單字庫'}</span>
            </button>
          </form>

          {/* Right: Filterable Vocabulary & Phrase List */}
          <div className="lg:col-span-8 rounded-2xl bg-white border border-[#F3DCE6] p-6 space-y-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {/* Lesson filter */}
                <div className="inline-flex p-1 rounded-xl bg-[#FFF5F7] border border-[#F3DCE6]">
                  {(['ALL', 'L7', 'L8', 'L9'] as const).map((lesson) => (
                    <button
                      key={lesson}
                      type="button"
                      onClick={() => setFilterLesson(lesson)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        filterLesson === lesson
                          ? 'bg-white text-[#D94E82] shadow-xs'
                          : 'text-[#745F6E] hover:text-[#382834]'
                      }`}
                    >
                      {lesson === 'ALL' ? '全部課次' : lesson}
                    </button>
                  ))}
                </div>

                {/* Type filter */}
                <div className="inline-flex p-1 rounded-xl bg-[#F8F4FC] border border-[#E6DAF5]">
                  {(
                    [
                      { key: 'ALL', label: '全部' },
                      { key: 'word', label: '單字' },
                      { key: 'phrase', label: '片語' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setFilterType(t.key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        filterType === t.key
                          ? 'bg-white text-[#7A54B2] shadow-xs'
                          : 'text-[#745F6E] hover:text-[#382834]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative flex-1 sm:max-w-xs">
                <Search className="w-4 h-4 text-[#9B8595] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜尋英文或中文..."
                  className="w-full rounded-xl border border-[#ECCAD8] bg-[#FFFBF8] pl-9 pr-3 py-2 text-sm text-[#382834] focus:outline-none focus:ring-2 focus:ring-[#D94E82]"
                />
              </div>
            </div>

            {filteredItems.length === 0 ? (
              <div className="rounded-2xl bg-[#FFFBF8] border border-dashed border-[#ECCAD8] p-10 text-center space-y-3">
                <p className="font-display text-base font-semibold text-[#382834]">
                  {items.length === 0
                    ? '尚未建立完整題庫'
                    : '沒有符合篩選條件的單字或片語'}
                </p>
                <p className="text-sm text-[#745F6E]">
                  {items.length === 0
                    ? '請使用左側表單逐筆新增，或切換至「批次匯入與匯出」一次貼上龍騰第三冊 L7～L9 課本資料。'
                    : '請試著調整課次、類別篩選或搜尋關鍵字。'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#F6E4EC]">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <SpeakButton text={item.english} variant="icon" />
                        <span className="font-display text-lg font-bold text-[#382834] break-words">
                          {item.english}
                        </span>
                        {item.partOfSpeech && (
                          <span className="text-xs font-medium text-[#7A54B2]">
                            {item.partOfSpeech}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[#382834]">{item.chinese}</p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#745F6E]">
                        <span>{item.lesson}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.type === 'word' ? '單字' : '片語'}</span>
                        {item.relatedPhrases && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>相關片語：{item.relatedPhrases}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(item)}
                        aria-label={`編輯 ${item.english}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#745F6E] hover:text-[#382834] hover:bg-[#FFF5F7] border border-[#F0DCE5] transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>編輯</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        aria-label={`刪除 ${item.english}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-[#B83265] hover:bg-[#FDEAF0] border border-[#F4C8DA] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>刪除</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {items.length > 0 && (
              <div className="pt-4 border-t border-[#F6E4EC] flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#745F6E] tabular-nums">
                  顯示 {filteredItems.length} / {items.length} 筆
                </span>

                {!confirmClearAll ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(true)}
                    className="text-xs font-medium text-[#B83265] hover:underline cursor-pointer"
                  >
                    清空全部題庫
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#B83265] font-medium">
                      確定清除全部 {items.length} 筆資料？
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onClearAllItems();
                        setConfirmClearAll(false);
                      }}
                      className="px-3 py-1 rounded-lg bg-[#D94E82] text-white text-xs font-semibold cursor-pointer"
                    >
                      確定清空
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(false)}
                      className="px-3 py-1 rounded-lg bg-[#FFF5F7] text-[#745F6E] text-xs font-medium cursor-pointer"
                    >
                      取消
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Batch Import & Export Tab */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-2xl bg-white border border-[#F3DCE6] p-6 space-y-5 shadow-xs">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-[#382834]">
                批次匯入課本單字／片語
              </h2>
              <p className="text-sm text-[#745F6E]">
                支援從 Excel、Google 試算表直接複製貼上（Tab 分隔），或使用{' '}
                <code className="px-1.5 py-0.5 rounded bg-[#FFF5F7] text-[#B83265]">
                  |
                </code>{' '}
                、逗號（CSV）及 JSON 格式匯入。
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#745F6E] mb-1.5">
                  預設課次（若貼上內容未註明課次時套用）
                </label>
                <select
                  value={importLesson}
                  onChange={(e) => setImportLesson(e.target.value as LessonId)}
                  className="w-full rounded-xl border border-[#ECCAD8] bg-[#FFFBF8] px-3 py-2 text-sm text-[#382834] focus:outline-none focus:ring-2 focus:ring-[#D94E82]"
                >
                  <option value="L7">L7</option>
                  <option value="L8">L8</option>
                  <option value="L9">L9</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#745F6E] mb-1.5">
                  預設類別（若貼上內容未註明類別時套用）
                </label>
                <select
                  value={importType}
                  onChange={(e) => setImportType(e.target.value as ItemType)}
                  className="w-full rounded-xl border border-[#ECCAD8] bg-[#FFFBF8] px-3 py-2 text-sm text-[#382834] focus:outline-none focus:ring-2 focus:ring-[#D94E82]"
                >
                  <option value="word">單字</option>
                  <option value="phrase">片語</option>
                </select>
              </div>
            </div>

            <div className="rounded-xl bg-[#FFF8FA] border border-[#F3DCE6] p-3.5 text-xs text-[#745F6E] space-y-1">
              <p className="font-semibold text-[#382834]">貼上格式說明（每行一筆）：</p>
              <p>
                格式 A（套用上方課次與類別）：英文 | 中文意思 | 詞性(選填) | 相關片語(選填)
              </p>
              <p>
                格式 B（指定每行課次與類別）：L7 | 單字 | 英文 | 中文意思 | 詞性 | 相關片語
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-[#745F6E]">
                  貼上課本資料或上傳檔案（.txt / .csv / .json）
                </label>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A54B2] hover:text-[#5F3C96] cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>選擇檔案讀取</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.csv,.tsv,.json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              <textarea
                rows={7}
                value={importText}
                onChange={(e) => {
                  setImportText(e.target.value);
                  setImportFeedback(null);
                }}
                placeholder="請在此貼上龍騰英文第三冊 L7～L9 課本單字或片語資料..."
                className="w-full rounded-xl border border-[#ECCAD8] bg-[#FFFBF8] p-3.5 text-sm text-[#382834] font-mono focus:outline-none focus:ring-2 focus:ring-[#D94E82]"
              />
            </div>

            {importFeedback && (
              <div className="rounded-xl bg-[#EDF9F2] text-[#267349] px-4 py-3 text-sm font-medium flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{importFeedback}</span>
              </div>
            )}

            {parsedPreview && (
              <div className="space-y-3 rounded-xl bg-[#FFFBF8] border border-[#F3DCE6] p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-[#382834] tabular-nums">
                    解析預覽：共 {parsedPreview.items.length} 筆可匯入
                  </span>
                  {parsedPreview.errors.length > 0 && (
                    <span className="text-xs font-medium text-[#B83265] tabular-nums">
                      {parsedPreview.errors.length} 行格式有誤
                    </span>
                  )}
                </div>

                {parsedPreview.errors.length > 0 && (
                  <ul className="text-xs text-[#B83265] space-y-1 max-h-24 overflow-y-auto">
                    {parsedPreview.errors.map((err) => (
                      <li key={err.line}>
                        第 {err.line} 行：{err.reason}（{err.raw}）
                      </li>
                    ))}
                  </ul>
                )}

                {parsedPreview.items.length > 0 && (
                  <div className="max-h-40 overflow-y-auto divide-y divide-[#F6E4EC] text-xs">
                    {parsedPreview.items.slice(0, 8).map((row, idx) => (
                      <div key={idx} className="py-1.5 flex items-center justify-between gap-3">
                        <span className="font-semibold text-[#382834]">
                          {row.lesson} · {row.type === 'word' ? '單字' : '片語'} ·{' '}
                          {row.english}
                        </span>
                        <span className="text-[#745F6E] truncate">{row.chinese}</span>
                      </div>
                    ))}
                    {parsedPreview.items.length > 8 && (
                      <p className="pt-1.5 text-[#745F6E]">
                        ... 還有 {parsedPreview.items.length - 8} 筆資料
                      </p>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  disabled={parsedPreview.items.length === 0}
                  onClick={handleConfirmBatchImport}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#D94E82] hover:bg-[#C23C6F] disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-all cursor-pointer"
                >
                  確認匯入 {parsedPreview.items.length} 筆至單字庫
                </button>
              </div>
            )}
          </div>

          {/* Right: Export & Code Integration Guide */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-[#F3DCE6] p-6 space-y-5 shadow-xs">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-[#382834]">
                備份與匯出題庫
              </h2>
              <p className="text-sm text-[#745F6E]">
                將您建立好的龍騰 L7～L9 題庫匯出成 CSV 或 JSON 檔案，方便保存或分享給同學使用。
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                disabled={items.length === 0}
                onClick={() =>
                  triggerDownload(
                    'pink-vocab-L7-L9.csv',
                    exportBankToCsv(items),
                    'text/csv;charset=utf-8'
                  )
                }
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FDEAF0] hover:bg-[#FAD6E3] disabled:opacity-40 disabled:cursor-not-allowed text-[#B83265] font-semibold text-sm transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>匯出為 CSV 表格檔（{items.length} 筆）</span>
              </button>

              <button
                type="button"
                disabled={items.length === 0}
                onClick={() =>
                  triggerDownload(
                    'pink-vocab-L7-L9.json',
                    exportBankToJson(items),
                    'application/json;charset=utf-8'
                  )
                }
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F2ECFA] hover:bg-[#E7DCF7] disabled:opacity-40 disabled:cursor-not-allowed text-[#7A54B2] font-semibold text-sm transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>匯出為 JSON 題庫檔（{items.length} 筆）</span>
              </button>
            </div>

            <div className="pt-4 border-t border-[#F6E4EC] space-y-2 text-xs text-[#745F6E] leading-relaxed">
              <p className="font-semibold text-[#382834]">
                程式碼題庫分離位置說明：
              </p>
              <p>
                若要將課本題庫直接寫入專案預設資料，可編輯{' '}
                <code className="px-1.5 py-0.5 rounded bg-[#FFF5F7] text-[#B83265]">
                  src/data/vocabBank.ts
                </code>{' '}
                中的{' '}
                <code className="px-1.5 py-0.5 rounded bg-[#FFF5F7] text-[#B83265]">
                  L7_WORDS / L7_PHRASES / L8_WORDS / L8_PHRASES / L9_WORDS / L9_PHRASES
                </code>
                ，網站機能與題庫資料完全分離管理。
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
