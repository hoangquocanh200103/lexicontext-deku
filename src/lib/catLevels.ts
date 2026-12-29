import { TOTAL_BUILTIN_VOCAB_COUNT } from '../data/starterDeck';
import { getCatVoiceText } from '../data/catVoiceManifest';

export const TOTAL_CAT_LEVELS = 40;
export const LEVELS_PER_BREED = 5;
export const TOTAL_CAT_BREEDS = 8;
export const POINTS_PER_MASTERED_WORD = 4;
export const MAX_BUILTIN_GROWTH_POINTS =
  TOTAL_BUILTIN_VOCAB_COUNT * POINTS_PER_MASTERED_WORD;

export const STAGE_RANK_LABELS = [
  'Khởi động',
  'Rèn luyện',
  'Kiểm soát',
  'Bứt phá',
  'Plus Ultra',
] as const;

export interface CatBreedMeta {
  breedIndex: number; // 0..7
  breedNumber: number; // 1..8
  name: string;
  shortName: string;
  tagline: string;
  accentColor: string;
  minLevel: number;
  maxLevel: number;
  description: string;
  flavorQuotes: string[];
}

export const CAT_BREEDS: CatBreedMeta[] = [
  {
    breedIndex: 0,
    breedNumber: 1,
    name: 'Cậu bé Vô Năng & Sổ tay #13',
    shortName: 'Sổ tay #13',
    tagline: 'Khởi đầu từ con số 0',
    accentColor: '#059669',
    minLevel: 1,
    maxLevel: 5,
    description:
      'Izuku thời cấp 2 miệt mài ghi chép Sổ tay Phân tích Anh hùng #13 — xây dựng những viên gạch từ vựng đầu tiên.',
    flavorQuotes: [
      getCatVoiceText('breed_1_1'),
      getCatVoiceText('breed_1_2'),
      getCatVoiceText('breed_1_3'),
    ],
  },
  {
    breedIndex: 1,
    breedNumber: 2,
    name: 'Bãi biển Dagobah · Aim to Pass',
    shortName: 'Dagobah',
    tagline: '10 tháng rèn nền tảng',
    accentColor: '#D97706',
    minLevel: 6,
    maxLevel: 10,
    description:
      'Giai đoạn dọn sạch bãi biển Dagobah dưới sự huấn luyện của All Might — rèn nền tảng từ vựng bền bỉ để kế thừa One For All.',
    flavorQuotes: [
      getCatVoiceText('breed_2_1'),
      getCatVoiceText('breed_2_2'),
      getCatVoiceText('breed_2_3'),
    ],
  },
  {
    breedIndex: 2,
    breedNumber: 3,
    name: 'Tân binh Lớp 1-A · Costume Alpha',
    shortName: 'Lớp 1-A',
    tagline: 'Nhập học Học viện U.A.',
    accentColor: '#0D9488',
    minLevel: 11,
    maxLevel: 15,
    description:
      'Khoác lên bộ trang phục anh hùng đầu tiên do mẹ may, Izuku bước vào các bài thực chiến ngữ cảnh tại Lớp 1-A.',
    flavorQuotes: [
      getCatVoiceText('breed_3_1'),
      getCatVoiceText('breed_3_2'),
      getCatVoiceText('breed_3_3'),
    ],
  },
  {
    breedIndex: 3,
    breedNumber: 4,
    name: 'Full Cowling · 5% → 8%',
    shortName: 'Full Cowling',
    tagline: 'Tia sét xanh kiểm soát',
    accentColor: '#14B8A6',
    minLevel: 16,
    maxLevel: 20,
    description:
      'Thực tập cùng Gran Torino và ngộ ra bí quyết lan tỏa One For All khắp cơ thể — phản xạ từ vựng mượt mà không còn gượng gạo.',
    flavorQuotes: [
      getCatVoiceText('breed_4_1'),
      getCatVoiceText('breed_4_2'),
      getCatVoiceText('breed_4_3'),
    ],
  },
  {
    breedIndex: 4,
    breedNumber: 5,
    name: 'Shoot Style · Costume Gamma',
    shortName: 'Shoot Style',
    tagline: 'Tư duy linh hoạt & sắc bén',
    accentColor: '#DC2626',
    minLevel: 21,
    maxLevel: 25,
    description:
      'Đôi ủng đế thép và lối chiến đấu Shoot Style sáng tạo — đánh dấu cột mốc vượt qua nửa hành trình 40 cấp độ.',
    flavorQuotes: [
      getCatVoiceText('breed_5_1'),
      getCatVoiceText('breed_5_2'),
      getCatVoiceText('breed_5_3'),
    ],
  },
  {
    breedIndex: 5,
    breedNumber: 6,
    name: 'Thức tỉnh Đa Năng Lực · Blackwhip',
    shortName: 'Blackwhip',
    tagline: 'Kết nối ngữ cảnh chuyên sâu',
    accentColor: '#0F766E',
    minLevel: 26,
    maxLevel: 30,
    description:
      'Khai mở Roi Đen Blackwhip và găng Air Force — liên kết sắc thái từ vựng nâng cao và xử lý gọn các ngữ cảnh TOEIC khó.',
    flavorQuotes: [
      getCatVoiceText('breed_6_1'),
      getCatVoiceText('breed_6_2'),
      getCatVoiceText('breed_6_3'),
    ],
  },
  {
    breedIndex: 6,
    breedNumber: 7,
    name: 'Dark Deku · Vigilante Arc',
    shortName: 'Dark Deku',
    tagline: 'Bản lĩnh & ý chí thép',
    accentColor: '#334155',
    minLevel: 31,
    maxLevel: 35,
    description:
      'Khoác chiếc khăn vàng của Gran Torino với Cảm biến nguy hiểm, Khói mù và Fa Jin — chặng nước rút đầy bản lĩnh trước đỉnh cao.',
    flavorQuotes: [
      getCatVoiceText('breed_7_1'),
      getCatVoiceText('breed_7_2'),
      getCatVoiceText('breed_7_3'),
    ],
  },
  {
    breedIndex: 7,
    breedNumber: 8,
    name: 'One For All 100% · Biểu Tượng Hòa Bình',
    shortName: 'Plus Ultra',
    tagline: 'Anh Hùng Số 1 · 100%',
    accentColor: '#B45309',
    minLevel: 36,
    maxLevel: 40,
    description:
      'Đỉnh cao huyền thoại của Midoriya Izuku. Đạt Cấp 40 khẳng định bạn đã làm chủ 100% toàn bộ kho từ vựng trên website!',
    flavorQuotes: [
      getCatVoiceText('breed_8_1'),
      getCatVoiceText('breed_8_2'),
      getCatVoiceText('breed_8_3'),
    ],
  },
];

export interface CatLevelInfo {
  level: number; // 1..40
  minPoints: number;
  breedIndex: number; // 0..7
  breedNumber: number; // 1..8
  breedName: string;
  breedShortName: string;
  stageInBreed: number; // 1..5
  stageLabel: string;
  title: string;
  description: string;
  quotes: string[];
  requiresFullMastery: boolean;
}

/**
 * Generates strictly increasing point thresholds across Levels 1..40.
 * Level 1 starts at 0 pts; Level 40 sits exactly at MAX_BUILTIN_GROWTH_POINTS
 * (TOTAL_BUILTIN_VOCAB_COUNT * 4), and additionally requires 100% of built-in
 * vocabulary words to reach mastery >= 4/5.
 */
export const CAT_LEVEL_THRESHOLDS: number[] = Array.from(
  { length: TOTAL_CAT_LEVELS },
  (_, idx) => {
    if (idx === 0) return 0;
    if (idx === TOTAL_CAT_LEVELS - 1) return MAX_BUILTIN_GROWTH_POINTS;
    const ratio = idx / (TOTAL_CAT_LEVELS - 1);
    const raw = Math.round(MAX_BUILTIN_GROWTH_POINTS * Math.pow(ratio, 1.25));
    return Math.max(idx, Math.min(MAX_BUILTIN_GROWTH_POINTS - (TOTAL_CAT_LEVELS - 1 - idx), raw));
  },
);

export const CAT_LEVELS: CatLevelInfo[] = Array.from(
  { length: TOTAL_CAT_LEVELS },
  (_, idx) => {
    const level = idx + 1;
    const breedIndex = Math.floor(idx / LEVELS_PER_BREED);
    const stageInBreed = (idx % LEVELS_PER_BREED) + 1;
    const breed = CAT_BREEDS[breedIndex];
    const stageLabel = STAGE_RANK_LABELS[stageInBreed - 1];
    const requiresFullMastery = level === TOTAL_CAT_LEVELS;

    const title = requiresFullMastery
      ? `${breed.name} · Tối Thượng`
      : `${breed.name} · ${stageLabel}`;

    const description = requiresFullMastery
      ? `Cấp độ cao nhất 40/40 — chứng nhận bạn đã thành thạo 100% toàn bộ ${TOTAL_BUILTIN_VOCAB_COUNT.toLocaleString('vi-VN')} từ vựng trên website! Plus Ultra!`
      : stageInBreed === 5 && breedIndex < TOTAL_CAT_BREEDS - 1
      ? `${breed.description} Hoàn thành cấp này để mở khóa Chặng ${breed.breedNumber + 1}: ${CAT_BREEDS[breedIndex + 1].name}!`
      : `${breed.description} (Bậc ${stageInBreed}/5 của Chặng ${breed.breedNumber}).`;

    return {
      level,
      minPoints: CAT_LEVEL_THRESHOLDS[idx],
      breedIndex,
      breedNumber: breed.breedNumber,
      breedName: breed.name,
      breedShortName: breed.shortName,
      stageInBreed,
      stageLabel,
      title,
      description,
      quotes: breed.flavorQuotes,
      requiresFullMastery,
    };
  },
);

/**
 * Computes current Deku hero level (1..40).
 * Strict guarantee: Level 40 unlocks ONLY when ALL built-in vocabulary words
 * on the website are mastered (mastery >= 4/5) AND effectivePoints >= MAX_BUILTIN_GROWTH_POINTS.
 */
export function getCatLevelForProgress(
  effectivePoints: number,
  masteredBuiltinWords: number,
  totalBuiltinWords = TOTAL_BUILTIN_VOCAB_COUNT,
): number {
  const safePoints = Math.max(0, Math.floor(effectivePoints));
  const fullMasteryMet =
    totalBuiltinWords > 0 && masteredBuiltinWords >= totalBuiltinWords;

  if (fullMasteryMet && safePoints >= CAT_LEVEL_THRESHOLDS[TOTAL_CAT_LEVELS - 1]) {
    return TOTAL_CAT_LEVELS;
  }

  let level = 1;
  for (let i = 0; i < TOTAL_CAT_LEVELS - 1; i++) {
    if (safePoints >= CAT_LEVEL_THRESHOLDS[i]) {
      level = i + 1;
    } else {
      break;
    }
  }
  return level;
}

export function getCatLevelInfo(level: number): CatLevelInfo {
  const clamped = Math.max(1, Math.min(TOTAL_CAT_LEVELS, Math.floor(level)));
  return CAT_LEVELS[clamped - 1];
}

export function getCatBreedForLevel(level: number): CatBreedMeta {
  const info = getCatLevelInfo(level);
  return CAT_BREEDS[info.breedIndex];
}
