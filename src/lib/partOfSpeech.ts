import type { VocabWord } from '../types';
import { TOEIC_POS_MAP } from '../data/toeicDecks';

export type PartOfSpeechCode =
  | 'n'
  | 'n_uncountable'
  | 'n_plural'
  | 'n_phrase'
  | 'v'
  | 'adj'
  | 'adj_prep'
  | 'adv'
  | 'adv_adj'
  | 'prep'
  | 'prep_phrase'
  | 'conj'
  | 'pron'
  | 'excl';

export interface PartOfSpeechMeta {
  code: PartOfSpeechCode;
  short: string;
  label: string;
}

export const POS_OPTIONS: PartOfSpeechMeta[] = [
  { code: 'n', short: '(n)', label: 'Danh từ' },
  { code: 'n_uncountable', short: '(n)', label: 'Danh từ không đếm được' },
  { code: 'n_plural', short: '(n.pl)', label: 'Danh từ số nhiều' },
  { code: 'n_phrase', short: '(n.p)', label: 'Cụm danh từ' },
  { code: 'v', short: '(v)', label: 'Động từ' },
  { code: 'adj', short: '(adj)', label: 'Tính từ' },
  { code: 'adj_prep', short: '(adj/prep)', label: 'Tính từ / Giới từ' },
  { code: 'adv', short: '(adv)', label: 'Trạng từ' },
  { code: 'adv_adj', short: '(adv/adj)', label: 'Trạng từ / Tính từ' },
  { code: 'prep', short: '(prep)', label: 'Giới từ' },
  { code: 'prep_phrase', short: '(prep.p)', label: 'Cụm giới từ' },
  { code: 'conj', short: '(conj)', label: 'Liên từ' },
  { code: 'pron', short: '(pron)', label: 'Đại từ' },
  { code: 'excl', short: '(excl)', label: 'Thán từ' },
];

const POS_BY_CODE: Record<PartOfSpeechCode, PartOfSpeechMeta> = POS_OPTIONS.reduce(
  (acc, item) => {
    acc[item.code] = item;
    return acc;
  },
  {} as Record<PartOfSpeechCode, PartOfSpeechMeta>,
);

const POS_STORAGE_KEY = 'lexicontext_word_pos_overrides_v1';

// Built-in dictionary for starter decks & common TOEIC/IELTS single words
const KNOWN_TERM_POS: Record<string, PartOfSpeechCode> = {
  // Thị giác
  sign: 'n',
  board: 'n',
  merchandise: 'n_uncountable',
  'on display': 'prep_phrase',
  notebook: 'n',
  painting: 'n',
  document: 'n',
  rack: 'n',
  'article of food (= groceries)': 'n_phrase',
  'article of food': 'n_phrase',
  scenery: 'n_uncountable',

  // Hoạt động của chân
  shade: 'n',
  opposite: 'adj_prep',
  path: 'n',
  'rocking chair': 'n_phrase',
  motorcycle: 'n',
  stairs: 'n_plural',
  'luggage (=baggage)': 'n_uncountable',
  luggage: 'n_uncountable',
  baggage: 'n_uncountable',
  lobby: 'n',

  // Hoạt động của tay
  item: 'n',
  'baby stroller': 'n_phrase',
  lid: 'n',
  package: 'n',
  suitcase: 'n',
  device: 'n',
  photocopier: 'n',

  // Công việc (văn phòng)
  meeting: 'n',
  filing: 'n_uncountable',
  'round table': 'n_phrase',
  notepad: 'n',
  'overhead projector': 'n_phrase',
  handout: 'n',
  'conference hall': 'n_phrase',
  'group discussion': 'n_phrase',

  // Công việc (1) (công trường & bảo hộ)
  'heavy equipment (= heavy machinery)': 'n_uncountable',
  'heavy equipment': 'n_uncountable',
  'heavy machinery': 'n_uncountable',
  'safety helmet': 'n_phrase',
  wheelbarrow: 'n',
  'building materials': 'n_phrase',
  'protective glasses': 'n_phrase',
  'tool belt': 'n_phrase',
  'protective gear': 'n_phrase',
  container: 'n',
  'work vest': 'n_phrase',
  'electrical wire': 'n_phrase',

  // Công việc (2) (làm vườn & dọn dẹp)
  fence: 'n',
  broom: 'n',
  porch: 'n',
  flower: 'n',
  warehouse: 'n',
  'floral arrangement': 'n_phrase',
  pile: 'n',
  renovation: 'n',

  // Thức ăn
  pot: 'n',
  tablecloth: 'n',
  apron: 'n',
  faucet: 'n',
  cupboard: 'n',
  utensil: 'n',
  pitcher: 'n',
  bakeshop: 'n',

  // Hoạt động ngoài trời
  performance: 'n',
  'camping gear': 'n_phrase',
  shore: 'n',
  paddle: 'n',
  'view (=scenery)': 'n',
  view: 'n',
  deck: 'n',
  'amusement park': 'n_phrase',
  swing: 'n',
  seashell: 'n',
  backpack: 'n',

  // Common TOEIC / IELTS lexicon
  equipment: 'n_uncountable',
  furniture: 'n_uncountable',
  information: 'n_uncountable',
  advice: 'n_uncountable',
  paperwork: 'n_uncountable',
  staff: 'n',
  inventory: 'n',
  receipt: 'n',
  invoice: 'n',
  brochure: 'n',
  catalog: 'n',
  catalogue: 'n',
  schedule: 'n',
  itinerary: 'n',
  conference: 'n',
  deadline: 'n',
  examine: 'v',
  inspect: 'v',
  observe: 'v',
  display: 'v',
  arrange: 'v',
  organize: 'v',
  deliver: 'v',
  confirm: 'v',
  notify: 'v',
  postpone: 'v',
  reschedule: 'v',
  available: 'adj',
  crowded: 'adj',
  spacious: 'adj',
  convenient: 'adj',
  durable: 'adj',
  fragile: 'adj',
  accurate: 'adj',
  efficient: 'adj',
  urgent: 'adj',
  promptly: 'adv',
  carefully: 'adv',
  thoroughly: 'adv',
  immediately: 'adv',
  recently: 'adv',
  in: 'prep',
  on: 'prep',
  at: 'prep',
  under: 'prep',
  between: 'prep',
  among: 'prep',
  through: 'prep',
  across: 'prep',
  within: 'prep',
  despite: 'prep',
  although: 'conj',
  however: 'adv',
  therefore: 'adv',
  moreover: 'adv',
  because: 'conj',
  while: 'conj',
};

function makeOverrideKey(deckId: string, term: string): string {
  return `${deckId}::${term.trim().toLowerCase()}`;
}

export function loadPosOverrides(): Record<string, PartOfSpeechCode> {
  try {
    const raw = localStorage.getItem(POS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    const clean: Record<string, PartOfSpeechCode> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (v in POS_BY_CODE) {
        clean[k] = v as PartOfSpeechCode;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function savePosOverride(
  deckId: string,
  term: string,
  code: PartOfSpeechCode | null,
): Record<string, PartOfSpeechCode> {
  const current = loadPosOverrides();
  const key = makeOverrideKey(deckId, term);
  if (code) {
    current[key] = code;
  } else {
    delete current[key];
  }
  try {
    localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota issues
  }
  return current;
}

/**
 * Infers an accurate part-of-speech tag for single-word vocabulary items (`kind === 'word'`).
 * Checks user override -> explicit tags -> built-in lexicon -> note/meaning/morphology clues.
 */
export function resolvePartOfSpeech(
  word: Pick<VocabWord, 'deckId' | 'term' | 'meaning' | 'kind' | 'exampleNote'>,
  overrides?: Record<string, PartOfSpeechCode>,
): PartOfSpeechMeta | null {
  if (word.kind !== 'word') return null;

  const normalizedTerm = word.term.trim().toLowerCase();
  const overrideMap = overrides ?? loadPosOverrides();
  const overrideCode = overrideMap[makeOverrideKey(word.deckId, normalizedTerm)];
  if (overrideCode && POS_BY_CODE[overrideCode]) {
    return POS_BY_CODE[overrideCode];
  }

  // 1. Check explicit abbreviations in term or meaning (e.g. "(n)", "(v)", "(adj)", "(adv)", "(prep)")
  const combinedTagSource = `${word.term} ${word.meaning}`.toLowerCase();
  if (/\((?:n\.p|np)\)/.test(combinedTagSource)) return POS_BY_CODE.n_phrase;
  if (/\((?:prep\.p)\)/.test(combinedTagSource)) return POS_BY_CODE.prep_phrase;
  if (/\((?:adj|a)\)/.test(combinedTagSource)) return POS_BY_CODE.adj;
  if (/\((?:adv)\)/.test(combinedTagSource)) return POS_BY_CODE.adv;
  if (/\((?:prep)\)/.test(combinedTagSource)) return POS_BY_CODE.prep;
  if (/\((?:conj)\)/.test(combinedTagSource)) return POS_BY_CODE.conj;
  if (/\((?:v|vt|vi)\)/.test(combinedTagSource)) return POS_BY_CODE.v;
  if (/\((?:n|n\.u|n\.c)\)/.test(combinedTagSource)) return POS_BY_CODE.n;

  // 2. Check built-in curated dictionary & TOEIC lexicon
  const strippedTerm = normalizedTerm.replace(/\s*\(=.*?\)\s*/g, '').trim();
  if (KNOWN_TERM_POS[normalizedTerm]) {
    return POS_BY_CODE[KNOWN_TERM_POS[normalizedTerm]];
  }
  if (KNOWN_TERM_POS[strippedTerm]) {
    return POS_BY_CODE[KNOWN_TERM_POS[strippedTerm]];
  }
  if (TOEIC_POS_MAP[normalizedTerm]) {
    return POS_BY_CODE[TOEIC_POS_MAP[normalizedTerm]];
  }
  if (TOEIC_POS_MAP[strippedTerm]) {
    return POS_BY_CODE[TOEIC_POS_MAP[strippedTerm]];
  }

  // 3. Check Vietnamese linguistic clues inside exampleNote
  const noteLower = (word.exampleNote || '').toLowerCase();
  if (noteLower.includes('danh từ không đếm được')) return POS_BY_CODE.n_uncountable;
  if (noteLower.includes('cụm giới từ')) return POS_BY_CODE.prep_phrase;
  if (noteLower.includes('cụm danh từ')) return POS_BY_CODE.n_phrase;
  if (noteLower.includes('tính từ')) return POS_BY_CODE.adj;
  if (noteLower.includes('trạng từ')) return POS_BY_CODE.adv;
  if (noteLower.includes('động từ')) return POS_BY_CODE.v;
  if (noteLower.includes('giới từ')) return POS_BY_CODE.prep;
  if (noteLower.includes('liên từ')) return POS_BY_CODE.conj;
  if (noteLower.includes('danh từ')) return POS_BY_CODE.n;

  // 4. Multi-word single-slot phrases (prepositional phrase vs noun phrase)
  const tokens = strippedTerm.split(/\s+/).filter(Boolean);
  if (tokens.length >= 2) {
    const leadingPreps = new Set([
      'on',
      'in',
      'at',
      'by',
      'for',
      'under',
      'out',
      'off',
      'with',
      'without',
      'from',
      'into',
      'within',
      'above',
      'below',
    ]);
    if (leadingPreps.has(tokens[0])) {
      return POS_BY_CODE.prep_phrase;
    }
    if (tokens[0] === 'to' && tokens.length === 2) {
      return POS_BY_CODE.v;
    }
    return POS_BY_CODE.n_phrase;
  }

  // 5. Single-word English suffix heuristics
  const single = tokens[0] ?? '';
  if (single.length > 4 && single.endsWith('ly') && !['supply', 'reply', 'apply', 'rely', 'family', 'assembly'].includes(single)) {
    return POS_BY_CODE.adv;
  }
  if (/(tion|sion|ment|ness|ity|ship|ance|ence|ery|ary|ism|ist|hood|ledge)$/.test(single)) {
    return POS_BY_CODE.n;
  }
  if (/(ful|less|ous|ive|able|ible|al|ic|ish|ary|ory)$/.test(single) && single.length > 4) {
    return POS_BY_CODE.adj;
  }
  if (/(ize|ise|ify|ate)$/.test(single) && single.length > 4) {
    return POS_BY_CODE.v;
  }

  // Default for single vocabulary items in noun/object decks
  return POS_BY_CODE.n;
}
