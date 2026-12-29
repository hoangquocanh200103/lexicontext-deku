import type { ExtractedVocabItem } from '../types';
import type { PartOfSpeechCode } from '../lib/partOfSpeech';
import { TOEIC_RAW_PART_1 } from './toeicRawPart1';
import { TOEIC_RAW_PART_2 } from './toeicRawPart2';

export const TOEIC_CATEGORY_LABEL = 'Từ vựng TOEIC';

export interface ToeicDeckBlueprint {
  id: string;
  category: string;
  orderIndex: number;
  title: string;
  description: string;
  referenceImageUrl: string;
  items: ExtractedVocabItem[];
}

const VALID_POS_SET = new Set<PartOfSpeechCode>([
  'n',
  'n_uncountable',
  'n_plural',
  'n_phrase',
  'v',
  'adj',
  'adj_prep',
  'adv',
  'adv_adj',
  'prep',
  'prep_phrase',
  'conj',
  'pron',
  'excl',
]);

function clamp(str: string, max: number): string {
  return str.trim().slice(0, max);
}

const parsedPosMap: Record<string, PartOfSpeechCode> = {};

function parseToeicRows(rows: string): ExtractedVocabItem[] {
  const lines = rows
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const items: ExtractedVocabItem[] = [];
  for (const line of lines) {
    const parts = line.split('|');
    if (parts.length < 4) continue;
    const term = clamp(parts[0] ?? '', 160);
    const rawPos = (parts[1] ?? 'n').trim() as PartOfSpeechCode;
    const ipa = clamp(parts[2] ?? '', 100);
    const meaning = clamp(parts[3] ?? '', 240);
    const exampleNote = clamp(parts.slice(4).join('|') || '', 300);

    if (!term || !meaning) continue;
    if (VALID_POS_SET.has(rawPos)) {
      parsedPosMap[term.toLowerCase()] = rawPos;
    }

    items.push({
      term,
      ipa,
      meaning,
      kind: 'word',
      exampleNote,
    });
  }
  return items;
}

const ALL_RAW_TOEIC_LISTS = [...TOEIC_RAW_PART_1, ...TOEIC_RAW_PART_2];

export const TOEIC_STARTER_DECKS: ToeicDeckBlueprint[] = ALL_RAW_TOEIC_LISTS.map((list) => {
  const padded = String(list.num).padStart(2, '0');
  return {
    id: `starter_toeic_${padded}`,
    category: TOEIC_CATEGORY_LABEL,
    orderIndex: 7 + list.num, // 8 .. 30 (immediately after 8 Tranh tả người decks 0..7)
    title: clamp(list.title, 120),
    description: clamp(list.description, 400),
    referenceImageUrl: '',
    items: parseToeicRows(list.rows),
  };
});

export const TOEIC_POS_MAP: Record<string, PartOfSpeechCode> = parsedPosMap;

export const TOTAL_TOEIC_VOCAB_COUNT = TOEIC_STARTER_DECKS.reduce(
  (sum, d) => sum + d.items.length,
  0,
);
