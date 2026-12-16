import type { ItemType, LessonId, VocabItem } from '../types/vocab';

/**
 * 教材範圍：龍騰英文第三冊 L7～L9
 * 依使用者提供之教材圖檔（龍騰英文單字 L7-L9）完整整理，含詞性與中文意思。
 */

export const L7_WORDS: VocabItem[] = [
  { id: 'l7-word-01', lesson: 'L7', type: 'word', english: 'theory', partOfSpeech: 'n.', chinese: '理論；學說' },
  { id: 'l7-word-02', lesson: 'L7', type: 'word', english: 'theoretical', partOfSpeech: 'adj.', chinese: '理論上的' },
  { id: 'l7-word-03', lesson: 'L7', type: 'word', english: 'psychology', partOfSpeech: 'n.', chinese: '心理學' },
  { id: 'l7-word-04', lesson: 'L7', type: 'word', english: 'psychological', partOfSpeech: 'adj.', chinese: '心理的' },
  { id: 'l7-word-05', lesson: 'L7', type: 'word', english: 'demonstrate', partOfSpeech: 'v.', chinese: '證明；示範；展示' },
  { id: 'l7-word-06', lesson: 'L7', type: 'word', english: 'demonstration', partOfSpeech: 'n.', chinese: '示範；證明；遊行' },
  { id: 'l7-word-07', lesson: 'L7', type: 'word', english: 'interpret', partOfSpeech: 'v.', chinese: '解釋；詮釋；口譯' },
  { id: 'l7-word-08', lesson: 'L7', type: 'word', english: 'interpretation', partOfSpeech: 'n.', chinese: '解釋；詮釋；口譯' },
  { id: 'l7-word-09', lesson: 'L7', type: 'word', english: 'scratch', partOfSpeech: 'v./n.', chinese: '抓；搔；刮；刮痕' },
  { id: 'l7-word-10', lesson: 'L7', type: 'word', english: 'exhibit', partOfSpeech: 'v./n.', chinese: '展出；展示；展覽品' },
  { id: 'l7-word-11', lesson: 'L7', type: 'word', english: 'exhibition', partOfSpeech: 'n.', chinese: '展覽；展覽會' },
  { id: 'l7-word-12', lesson: 'L7', type: 'word', english: 'gesture', partOfSpeech: 'n./v.', chinese: '手勢；姿勢；做手勢' },
  { id: 'l7-word-13', lesson: 'L7', type: 'word', english: 'moreover', partOfSpeech: 'adv.', chinese: '此外；而且' },
  { id: 'l7-word-14', lesson: 'L7', type: 'word', english: 'consensus', partOfSpeech: 'n.', chinese: '共識；一致意見' },
  { id: 'l7-word-15', lesson: 'L7', type: 'word', english: 'consciousness', partOfSpeech: 'n.', chinese: '意識；知覺' },
  { id: 'l7-word-16', lesson: 'L7', type: 'word', english: 'observe', partOfSpeech: 'v.', chinese: '觀察；注意到；遵守' },
  { id: 'l7-word-17', lesson: 'L7', type: 'word', english: 'observation', partOfSpeech: 'n.', chinese: '觀察；觀察結果' },
  { id: 'l7-word-18', lesson: 'L7', type: 'word', english: 'reverse', partOfSpeech: 'v./adj./n.', chinese: '顛倒；反轉；相反的；反面' },
  { id: 'l7-word-19', lesson: 'L7', type: 'word', english: 'significant', partOfSpeech: 'adj.', chinese: '重要的；顯著的' },
  { id: 'l7-word-20', lesson: 'L7', type: 'word', english: 'significance', partOfSpeech: 'n.', chinese: '重要性；意義' },
  { id: 'l7-word-21', lesson: 'L7', type: 'word', english: 'circumstance', partOfSpeech: 'n.', chinese: '情況；環境；境遇' },
  { id: 'l7-word-22', lesson: 'L7', type: 'word', english: 'initially', partOfSpeech: 'adv.', chinese: '起初；最初' },
  { id: 'l7-word-23', lesson: 'L7', type: 'word', english: 'initial', partOfSpeech: 'adj./n.', chinese: '最初的；首字母' },
  { id: 'l7-word-24', lesson: 'L7', type: 'word', english: 'glance', partOfSpeech: 'n./v.', chinese: '一瞥；掃視' },
  { id: 'l7-word-25', lesson: 'L7', type: 'word', english: 'automatically', partOfSpeech: 'adv.', chinese: '自動地' },
  { id: 'l7-word-26', lesson: 'L7', type: 'word', english: 'automatic', partOfSpeech: 'adj.', chinese: '自動的' },
  { id: 'l7-word-27', lesson: 'L7', type: 'word', english: 'track', partOfSpeech: 'n./v.', chinese: '軌道；足跡；追蹤' },
  { id: 'l7-word-28', lesson: 'L7', type: 'word', english: 'adore', partOfSpeech: 'v.', chinese: '非常喜愛；崇拜' },
  { id: 'l7-word-29', lesson: 'L7', type: 'word', english: 'attention', partOfSpeech: 'n.', chinese: '注意；留心' },
  { id: 'l7-word-30', lesson: 'L7', type: 'word', english: 'interaction', partOfSpeech: 'n.', chinese: '互動；交流' },
  { id: 'l7-word-31', lesson: 'L7', type: 'word', english: 'meaningful', partOfSpeech: 'adj.', chinese: '有意義的' },
  { id: 'l7-word-32', lesson: 'L7', type: 'word', english: 'fellow', partOfSpeech: 'n./adj.', chinese: '同伴；同事；同類的' },
];

export const L7_PHRASES: VocabItem[] = [
  { id: 'l7-phrase-01', lesson: 'L7', type: 'phrase', english: 'account for', partOfSpeech: 'phr. v.', chinese: '解釋；占(比例)；是……的原因' },
  { id: 'l7-phrase-02', lesson: 'L7', type: 'phrase', english: 'as well', partOfSpeech: 'adv.', chinese: '也；還' },
  { id: 'l7-phrase-03', lesson: 'L7', type: 'phrase', english: 'in the case of...', partOfSpeech: 'phr.', chinese: '就……而言；以……為例' },
  { id: 'l7-phrase-04', lesson: 'L7', type: 'phrase', english: 'under the circumstances', partOfSpeech: 'phr.', chinese: '在這種情況下' },
  { id: 'l7-phrase-05', lesson: 'L7', type: 'phrase', english: 'follow suit', partOfSpeech: 'phr.', chinese: '跟著做；仿效' },
  { id: 'l7-phrase-06', lesson: 'L7', type: 'phrase', english: 'aside from', partOfSpeech: 'prep.', chinese: '除了……之外' },
  { id: 'l7-phrase-07', lesson: 'L7', type: 'phrase', english: 'best of all', partOfSpeech: 'phr.', chinese: '最重要的是；最好的是' },
];

export const L8_WORDS: VocabItem[] = [
  { id: 'l8-word-01', lesson: 'L8', type: 'word', english: 'abuse', partOfSpeech: 'n./v.', chinese: '濫用；虐待；辱罵' },
  { id: 'l8-word-02', lesson: 'L8', type: 'word', english: 'highlight', partOfSpeech: 'v./n.', chinese: '強調；使突出；最精彩的部分' },
  { id: 'l8-word-03', lesson: 'L8', type: 'word', english: 'economy', partOfSpeech: 'n.', chinese: '經濟；節約' },
  { id: 'l8-word-04', lesson: 'L8', type: 'word', english: 'economic', partOfSpeech: 'adj.', chinese: '經濟的；經濟上的' },
  { id: 'l8-word-05', lesson: 'L8', type: 'word', english: 'economical', partOfSpeech: 'adj.', chinese: '節約的；經濟實惠的' },
  { id: 'l8-word-06', lesson: 'L8', type: 'word', english: 'demand', partOfSpeech: 'n./v.', chinese: '需求；要求' },
  { id: 'l8-word-07', lesson: 'L8', type: 'word', english: 'illegally', partOfSpeech: 'adv.', chinese: '非法地' },
  { id: 'l8-word-08', lesson: 'L8', type: 'word', english: 'illegal', partOfSpeech: 'adj.', chinese: '非法的' },
  { id: 'l8-word-09', lesson: 'L8', type: 'word', english: 'legal', partOfSpeech: 'adj.', chinese: '合法的；法律的' },
  { id: 'l8-word-10', lesson: 'L8', type: 'word', english: 'lure', partOfSpeech: 'v./n.', chinese: '引誘；誘惑；誘餌' },
  { id: 'l8-word-11', lesson: 'L8', type: 'word', english: 'herd', partOfSpeech: 'n./v.', chinese: '獸群；人群；使成群移動' },
  { id: 'l8-word-12', lesson: 'L8', type: 'word', english: 'brutal', partOfSpeech: 'adj.', chinese: '殘忍的；野蠻的' },
  { id: 'l8-word-13', lesson: 'L8', type: 'word', english: 'operator', partOfSpeech: 'n.', chinese: '操作員；經營者；接線生' },
  { id: 'l8-word-14', lesson: 'L8', type: 'word', english: 'operate', partOfSpeech: 'v.', chinese: '操作；運作；動手術' },
  { id: 'l8-word-15', lesson: 'L8', type: 'word', english: 'operation', partOfSpeech: 'n.', chinese: '操作；運作；手術' },
  { id: 'l8-word-16', lesson: 'L8', type: 'word', english: 'mercilessly', partOfSpeech: 'adv.', chinese: '無情地；殘忍地' },
  { id: 'l8-word-17', lesson: 'L8', type: 'word', english: 'merciless', partOfSpeech: 'adj.', chinese: '無情的；殘忍的' },
  { id: 'l8-word-18', lesson: 'L8', type: 'word', english: 'mercy', partOfSpeech: 'n.', chinese: '仁慈；憐憫' },
  { id: 'l8-word-19', lesson: 'L8', type: 'word', english: 'strike', partOfSpeech: 'v./n.', chinese: '打；擊；罷工；突然想到' },
  { id: 'l8-word-20', lesson: 'L8', type: 'word', english: 'commit', partOfSpeech: 'v.', chinese: '犯(罪)；承諾；投入' },
  { id: 'l8-word-21', lesson: 'L8', type: 'word', english: 'commitment', partOfSpeech: 'n.', chinese: '承諾；投入；責任' },
  { id: 'l8-word-22', lesson: 'L8', type: 'word', english: 'obedient', partOfSpeech: 'adj.', chinese: '順從的；服從的' },
  { id: 'l8-word-23', lesson: 'L8', type: 'word', english: 'obedience', partOfSpeech: 'n.', chinese: '服從；順從' },
  { id: 'l8-word-24', lesson: 'L8', type: 'word', english: 'tame', partOfSpeech: 'adj./v.', chinese: '溫馴的；馴服' },
  { id: 'l8-word-25', lesson: 'L8', type: 'word', english: 'vulnerable', partOfSpeech: 'adj.', chinese: '脆弱的；易受傷害的' },
  { id: 'l8-word-26', lesson: 'L8', type: 'word', english: 'permanent', partOfSpeech: 'adj.', chinese: '永久的；長期的' },
  { id: 'l8-word-27', lesson: 'L8', type: 'word', english: 'adequate', partOfSpeech: 'adj.', chinese: '足夠的；適當的' },
  { id: 'l8-word-28', lesson: 'L8', type: 'word', english: 'exhaustion', partOfSpeech: 'n.', chinese: '筋疲力盡；耗盡' },
  { id: 'l8-word-29', lesson: 'L8', type: 'word', english: 'exhaust', partOfSpeech: 'v.', chinese: '使筋疲力盡；耗盡' },
  { id: 'l8-word-30', lesson: 'L8', type: 'word', english: 'complex', partOfSpeech: 'adj./n.', chinese: '複雜的；建築群' },
  { id: 'l8-word-31', lesson: 'L8', type: 'word', english: 'intelligent', partOfSpeech: 'adj.', chinese: '聰明的；有智慧的' },
  { id: 'l8-word-32', lesson: 'L8', type: 'word', english: 'intelligence', partOfSpeech: 'n.', chinese: '智力；智慧；情報' },
];

export const L8_PHRASES: VocabItem[] = [
  { id: 'l8-phrase-01', lesson: 'L8', type: 'phrase', english: 'lead to', partOfSpeech: 'phr. v.', chinese: '導致；造成' },
  { id: 'l8-phrase-02', lesson: 'L8', type: 'phrase', english: "what's more", partOfSpeech: 'phr.', chinese: '而且；更重要的是' },
  { id: 'l8-phrase-03', lesson: 'L8', type: 'phrase', english: 'worse still', partOfSpeech: 'phr.', chinese: '更糟的是' },
  { id: 'l8-phrase-04', lesson: 'L8', type: 'phrase', english: 'deal with', partOfSpeech: 'phr. v.', chinese: '處理；應付；與……打交道' },
  { id: 'l8-phrase-05', lesson: 'L8', type: 'phrase', english: 'take pleasure in', partOfSpeech: 'phr.', chinese: '以……為樂；享受……' },
  { id: 'l8-phrase-06', lesson: 'L8', type: 'phrase', english: 'go about', partOfSpeech: 'phr. v.', chinese: '著手做；從事；四處走動' },
];

export const L9_WORDS: VocabItem[] = [
  { id: 'l9-word-01', lesson: 'L9', type: 'word', english: 'pilgrimage', partOfSpeech: 'n.', chinese: '朝聖；朝聖之旅' },
  { id: 'l9-word-02', lesson: 'L9', type: 'word', english: 'pilgrim', partOfSpeech: 'n.', chinese: '朝聖者' },
  { id: 'l9-word-03', lesson: 'L9', type: 'word', english: 'unify', partOfSpeech: 'v.', chinese: '使統一；使成為一體' },
  { id: 'l9-word-04', lesson: 'L9', type: 'word', english: 'exaggeration', partOfSpeech: 'n.', chinese: '誇張；言過其實' },
  { id: 'l9-word-05', lesson: 'L9', type: 'word', english: 'exaggerate', partOfSpeech: 'v.', chinese: '誇大；誇張' },
  { id: 'l9-word-06', lesson: 'L9', type: 'word', english: 'undoubtedly', partOfSpeech: 'adv.', chinese: '毫無疑問地' },
  { id: 'l9-word-07', lesson: 'L9', type: 'word', english: 'exact', partOfSpeech: 'adj.', chinese: '確切的；精確的' },
  { id: 'l9-word-08', lesson: 'L9', type: 'word', english: 'authorities', partOfSpeech: 'n. pl.', chinese: '當局；官方' },
  { id: 'l9-word-09', lesson: 'L9', type: 'word', english: 'authority', partOfSpeech: 'n.', chinese: '權威；權力；當局' },
  { id: 'l9-word-10', lesson: 'L9', type: 'word', english: 'cast', partOfSpeech: 'v./n.', chinese: '投；擲；投射；演員陣容' },
  { id: 'l9-word-11', lesson: 'L9', type: 'word', english: 'devotion', partOfSpeech: 'n.', chinese: '奉獻；忠誠；熱愛' },
  { id: 'l9-word-12', lesson: 'L9', type: 'word', english: 'devote', partOfSpeech: 'v.', chinese: '奉獻；投入' },
  { id: 'l9-word-13', lesson: 'L9', type: 'word', english: 'throng', partOfSpeech: 'n./v.', chinese: '人群；群集' },
  { id: 'l9-word-14', lesson: 'L9', type: 'word', english: 'explosive', partOfSpeech: 'adj./n.', chinese: '爆炸性的；易爆物' },
  { id: 'l9-word-15', lesson: 'L9', type: 'word', english: 'explode', partOfSpeech: 'v.', chinese: '爆炸；勃然大怒' },
  { id: 'l9-word-16', lesson: 'L9', type: 'word', english: 'explosion', partOfSpeech: 'n.', chinese: '爆炸；激增' },
  { id: 'l9-word-17', lesson: 'L9', type: 'word', english: 'pierce', partOfSpeech: 'v.', chinese: '刺穿；穿透' },
  { id: 'l9-word-18', lesson: 'L9', type: 'word', english: 'emerge', partOfSpeech: 'v.', chinese: '出現；浮現；顯露' },
  { id: 'l9-word-19', lesson: 'L9', type: 'word', english: 'blessing', partOfSpeech: 'n.', chinese: '祝福；恩賜' },
  { id: 'l9-word-20', lesson: 'L9', type: 'word', english: 'bless', partOfSpeech: 'v.', chinese: '祝福；保佑' },
  { id: 'l9-word-21', lesson: 'L9', type: 'word', english: 'kneel', partOfSpeech: 'v.', chinese: '跪下' },
  { id: 'l9-word-22', lesson: 'L9', type: 'word', english: 'pavement', partOfSpeech: 'n.', chinese: '人行道；路面' },
  { id: 'l9-word-23', lesson: 'L9', type: 'word', english: 'hospitality', partOfSpeech: 'n.', chinese: '好客；款待' },
  { id: 'l9-word-24', lesson: 'L9', type: 'word', english: 'hospitable', partOfSpeech: 'adj.', chinese: '好客的；熱情友善的' },
  { id: 'l9-word-25', lesson: 'L9', type: 'word', english: 'enthusiastically', partOfSpeech: 'adv.', chinese: '熱情地；熱心地' },
  { id: 'l9-word-26', lesson: 'L9', type: 'word', english: 'enthusiastic', partOfSpeech: 'adj.', chinese: '熱情的；熱心的' },
  { id: 'l9-word-27', lesson: 'L9', type: 'word', english: 'enthusiasm', partOfSpeech: 'n.', chinese: '熱情；熱忱' },
  { id: 'l9-word-28', lesson: 'L9', type: 'word', english: 'facilities', partOfSpeech: 'n. pl.', chinese: '設施；設備' },
  { id: 'l9-word-29', lesson: 'L9', type: 'word', english: 'facility', partOfSpeech: 'n.', chinese: '設施；設備；(做事的) 熟練' },
  { id: 'l9-word-30', lesson: 'L9', type: 'word', english: 'accommodations', partOfSpeech: 'n. pl.', chinese: '住宿；膳宿' },
  { id: 'l9-word-31', lesson: 'L9', type: 'word', english: 'accommodate', partOfSpeech: 'v.', chinese: '容納；提供住宿；適應' },
  { id: 'l9-word-32', lesson: 'L9', type: 'word', english: 'religious', partOfSpeech: 'adj.', chinese: '宗教的；虔誠的' },
  { id: 'l9-word-33', lesson: 'L9', type: 'word', english: 'religion', partOfSpeech: 'n.', chinese: '宗教；信仰' },
  { id: 'l9-word-34', lesson: 'L9', type: 'word', english: 'humanity', partOfSpeech: 'n.', chinese: '人類；人性；人道' },
  { id: 'l9-word-35', lesson: 'L9', type: 'word', english: 'ritual', partOfSpeech: 'n./adj.', chinese: '儀式；典禮；儀式的' },
  { id: 'l9-word-36', lesson: 'L9', type: 'word', english: 'designate', partOfSpeech: 'v.', chinese: '指定；指派；命名' },
  { id: 'l9-word-37', lesson: 'L9', type: 'word', english: 'heritage', partOfSpeech: 'n.', chinese: '遺產；傳統' },
];

export const L9_PHRASES: VocabItem[] = [
  { id: 'l9-phrase-01', lesson: 'L9', type: 'phrase', english: 'set out', partOfSpeech: 'phr. v.', chinese: '出發；開始；陳述' },
  { id: 'l9-phrase-02', lesson: 'L9', type: 'phrase', english: 'send ... off', partOfSpeech: 'phr. v.', chinese: '送行；為……送別' },
  { id: 'l9-phrase-03', lesson: 'L9', type: 'phrase', english: 'in the meantime', partOfSpeech: 'phr.', chinese: '同時；在此期間' },
  { id: 'l9-phrase-04', lesson: 'L9', type: 'phrase', english: 'all manner of', partOfSpeech: 'phr.', chinese: '各式各樣的' },
  { id: 'l9-phrase-05', lesson: 'L9', type: 'phrase', english: 'be looking to...', partOfSpeech: 'phr.', chinese: '打算；期望；尋求' },
];

export const BUILT_IN_TEXTBOOK_BANK: VocabItem[] = [
  ...L7_WORDS,
  ...L7_PHRASES,
  ...L8_WORDS,
  ...L8_PHRASES,
  ...L9_WORDS,
  ...L9_PHRASES,
];

export interface LessonCounts {
  word: number;
  phrase: number;
  total: number;
}

export interface BankCoverage {
  byLesson: Record<LessonId, LessonCounts>;
  totalWords: number;
  totalPhrases: number;
  totalAll: number;
  distinctChineseCount: number;
  missingBuckets: Array<{
    lesson: LessonId;
    type: ItemType;
    label: string;
  }>;
  isComplete: boolean;
}

export function getBankCoverage(items: VocabItem[]): BankCoverage {
  const byLesson: Record<LessonId, LessonCounts> = {
    L7: { word: 0, phrase: 0, total: 0 },
    L8: { word: 0, phrase: 0, total: 0 },
    L9: { word: 0, phrase: 0, total: 0 },
  };

  const chineseSet = new Set<string>();

  for (const item of items) {
    if (byLesson[item.lesson]) {
      byLesson[item.lesson][item.type] += 1;
      byLesson[item.lesson].total += 1;
    }
    const normalizedChinese = item.chinese.trim();
    if (normalizedChinese) {
      chineseSet.add(normalizedChinese);
    }
  }

  const lessons: LessonId[] = ['L7', 'L8', 'L9'];
  const types: Array<{ type: ItemType; name: string }> = [
    { type: 'word', name: '單字' },
    { type: 'phrase', name: '片語' },
  ];

  const missingBuckets: BankCoverage['missingBuckets'] = [];
  for (const lesson of lessons) {
    for (const t of types) {
      if (byLesson[lesson][t.type] === 0) {
        missingBuckets.push({
          lesson,
          type: t.type,
          label: `${lesson} 課本${t.name}`,
        });
      }
    }
  }

  const totalWords = byLesson.L7.word + byLesson.L8.word + byLesson.L9.word;
  const totalPhrases = byLesson.L7.phrase + byLesson.L8.phrase + byLesson.L9.phrase;

  return {
    byLesson,
    totalWords,
    totalPhrases,
    totalAll: totalWords + totalPhrases,
    distinctChineseCount: chineseSet.size,
    missingBuckets,
    isComplete: missingBuckets.length === 0,
  };
}
