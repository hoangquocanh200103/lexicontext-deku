import {
  CAT_LEVEL_THRESHOLDS,
  getCatLevelForProgress,
  TOTAL_CAT_LEVELS,
} from './catLevels';
import { TOTAL_BUILTIN_VOCAB_COUNT } from '../data/starterDeck';

export { CAT_LEVEL_THRESHOLDS, TOTAL_CAT_LEVELS };

const STREAK_STORAGE_KEY = 'lexicontext_streak_state_v1';

export type StreakStatus = 'active_today' | 'at_risk' | 'broken' | 'fresh';

export interface CatDemotionNotice {
  fromLevel: number;
  toLevel: number;
  daysMissed: number;
  occurredOnDate: string;
  dismissed?: boolean;
}

export interface PersistedStreakData {
  currentStreak: number;
  bestStreak: number;
  lastActiveDate: string | null; // YYYY-MM-DD (local time)
  activeDates: string[]; // Recent YYYY-MM-DD dates studied
  pointsPenalty: number; // Cumulative point deduction from 2+ day streak breaks (recovers as user resumes)
  lastPenaltyDate: string | null; // Ensures demotion is applied at most once per missed window
  demotionNotice: CatDemotionNotice | null;
}

export interface EvaluatedStreakSummary {
  data: PersistedStreakData;
  status: StreakStatus;
  daysMissed: number;
  effectiveGrowthPoints: number;
  currentLevel: number;
  recent7Days: Array<{
    dateKey: string;
    dayLabel: string;
    isToday: boolean;
    active: boolean;
  }>;
}

export function getLocalDateKey(ms = Date.now()): string {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDateKeyToLocalNoon(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return Date.now();
  return new Date(y, m - 1, d, 12, 0, 0, 0).getTime();
}

export function diffCalendarDays(fromDateKey: string, toDateKey: string): number {
  const fromMs = parseDateKeyToLocalNoon(fromDateKey);
  const toMs = parseDateKeyToLocalNoon(toDateKey);
  return Math.round((toMs - fromMs) / 86_400_000);
}

export function getLevelForPoints(
  points: number,
  masteredBuiltinWords = 0,
  totalBuiltinWords = TOTAL_BUILTIN_VOCAB_COUNT,
): number {
  return getCatLevelForProgress(points, masteredBuiltinWords, totalBuiltinWords);
}

export function createDefaultStreakData(): PersistedStreakData {
  return {
    currentStreak: 0,
    bestStreak: 0,
    lastActiveDate: null,
    activeDates: [],
    pointsPenalty: 0,
    lastPenaltyDate: null,
    demotionNotice: null,
  };
}

function getScopedStreakKey(scopeKey: string): string {
  return `${STREAK_STORAGE_KEY}_${scopeKey}`;
}

export function loadStreakData(scopeKey = 'guest'): PersistedStreakData {
  try {
    const raw = localStorage.getItem(getScopedStreakKey(scopeKey));
    if (!raw) return createDefaultStreakData();
    const parsed = JSON.parse(raw) as Partial<PersistedStreakData>;
    return {
      currentStreak:
        typeof parsed.currentStreak === 'number' && parsed.currentStreak >= 0
          ? Math.floor(parsed.currentStreak)
          : 0,
      bestStreak:
        typeof parsed.bestStreak === 'number' && parsed.bestStreak >= 0
          ? Math.floor(parsed.bestStreak)
          : 0,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null,
      activeDates: Array.isArray(parsed.activeDates)
        ? Array.from(new Set(parsed.activeDates.filter((d): d is string => typeof d === 'string')))
            .sort()
            .slice(-30)
        : [],
      pointsPenalty:
        typeof parsed.pointsPenalty === 'number' && parsed.pointsPenalty >= 0
          ? Math.floor(parsed.pointsPenalty)
          : 0,
      lastPenaltyDate: typeof parsed.lastPenaltyDate === 'string' ? parsed.lastPenaltyDate : null,
      demotionNotice:
        parsed.demotionNotice &&
        typeof parsed.demotionNotice.fromLevel === 'number' &&
        typeof parsed.demotionNotice.toLevel === 'number'
          ? parsed.demotionNotice
          : null,
    };
  } catch {
    return createDefaultStreakData();
  }
}

export function saveStreakData(data: PersistedStreakData, scopeKey = 'guest'): void {
  try {
    localStorage.setItem(getScopedStreakKey(scopeKey), JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearStreakData(scopeKey = 'guest'): void {
  try {
    localStorage.removeItem(getScopedStreakKey(scopeKey));
    if (scopeKey === 'guest') {
      localStorage.removeItem(STREAK_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function computeStreakEndingAtLatest(sortedDates: string[]): {
  latestDate: string | null;
  consecutiveDays: number;
} {
  if (sortedDates.length === 0) {
    return { latestDate: null, consecutiveDays: 0 };
  }
  const latestDate = sortedDates[sortedDates.length - 1];
  let streak = 1;
  for (let i = sortedDates.length - 1; i > 0; i--) {
    const gap = diffCalendarDays(sortedDates[i - 1], sortedDates[i]);
    if (gap === 1) {
      streak++;
    } else {
      break;
    }
  }
  return { latestDate, consecutiveDays: streak };
}

export function mergeActivityDatesIntoStreak(
  current: PersistedStreakData,
  activityTimestampsMs: number[],
): PersistedStreakData {
  if (activityTimestampsMs.length === 0) return current;
  const dateSet = new Set(current.activeDates);
  for (const ms of activityTimestampsMs) {
    if (typeof ms === 'number' && Number.isFinite(ms) && ms > 0) {
      dateSet.add(getLocalDateKey(ms));
    }
  }
  const sorted = Array.from(dateSet).sort().slice(-30);
  const { latestDate, consecutiveDays } = computeStreakEndingAtLatest(sorted);

  if (
    sorted.length === current.activeDates.length &&
    latestDate === current.lastActiveDate &&
    current.currentStreak >= consecutiveDays
  ) {
    return current;
  }

  const today = getLocalDateKey();
  const isLatestStillAlive = latestDate ? diffCalendarDays(latestDate, today) <= 1 : false;
  const nextCurrent = isLatestStillAlive
    ? Math.max(current.currentStreak, consecutiveDays)
    : 0;

  return {
    ...current,
    activeDates: sorted,
    lastActiveDate: latestDate ?? current.lastActiveDate,
    currentStreak: nextCurrent,
    bestStreak: Math.max(current.bestStreak, consecutiveDays, nextCurrent),
  };
}

/**
 * Evaluates current streak health and applies the 2-day hunger demotion rule if the user
 * missed 2 or more consecutive days without keeping the streak alive.
 */
export function evaluateStreakAndDemotion(
  data: PersistedStreakData,
  rawGrowthPoints: number,
  masteredBuiltinWords = 0,
  totalBuiltinWords = TOTAL_BUILTIN_VOCAB_COUNT,
  todayKey = getLocalDateKey(),
): { updated: PersistedStreakData; changed: boolean } {
  if (!data.lastActiveDate) {
    return { updated: data, changed: false };
  }

  const daysMissed = Math.max(0, diffCalendarDays(data.lastActiveDate, todayKey));

  // If missed >= 2 days, streak breaks and cat drops 1 level per 2 missed days (min Level 1)
  if (daysMissed >= 2) {
    const alreadyPenalizedForThisGap =
      data.lastPenaltyDate !== null &&
      diffCalendarDays(data.lastActiveDate, data.lastPenaltyDate) >= 2 &&
      diffCalendarDays(data.lastPenaltyDate, todayKey) < 2;

    if (alreadyPenalizedForThisGap && data.currentStreak === 0) {
      return { updated: data, changed: false };
    }

    const effectiveBefore = Math.max(0, rawGrowthPoints - data.pointsPenalty);
    const levelBefore = getCatLevelForProgress(
      effectiveBefore,
      masteredBuiltinWords,
      totalBuiltinWords,
    );
    const levelsToDrop = Math.max(1, Math.floor(daysMissed / 2));
    const targetLevel = Math.max(1, levelBefore - levelsToDrop);
    const targetFloorPoints = CAT_LEVEL_THRESHOLDS[targetLevel - 1] ?? 0;

    let nextPenalty = data.pointsPenalty;
    let nextNotice = data.demotionNotice;

    if (levelBefore > targetLevel && !alreadyPenalizedForThisGap) {
      nextPenalty = Math.max(data.pointsPenalty, rawGrowthPoints - targetFloorPoints);
      nextNotice = {
        fromLevel: levelBefore,
        toLevel: targetLevel,
        daysMissed,
        occurredOnDate: todayKey,
        dismissed: false,
      };
    } else if (!alreadyPenalizedForThisGap && data.currentStreak > 0) {
      nextNotice = {
        fromLevel: levelBefore,
        toLevel: 1,
        daysMissed,
        occurredOnDate: todayKey,
        dismissed: false,
      };
    }

    const updated: PersistedStreakData = {
      ...data,
      currentStreak: 0,
      pointsPenalty: nextPenalty,
      lastPenaltyDate: todayKey,
      demotionNotice: nextNotice,
    };

    const changed =
      updated.currentStreak !== data.currentStreak ||
      updated.pointsPenalty !== data.pointsPenalty ||
      updated.lastPenaltyDate !== data.lastPenaltyDate;

    return { updated, changed };
  }

  return { updated: data, changed: false };
}

/**
 * Records that the user studied today (answered a question correctly), lighting or extending the streak.
 * Also gently recovers past hunger penalties when returning on a new day so past breaks never permanently block Level 40.
 */
export function recordStudyActivityToday(
  data: PersistedStreakData,
  todayKey = getLocalDateKey(),
): PersistedStreakData {
  if (data.lastActiveDate === todayKey && data.currentStreak >= 1) {
    return data;
  }

  let nextStreak = 1;
  if (data.lastActiveDate) {
    const gap = diffCalendarDays(data.lastActiveDate, todayKey);
    if (gap === 1) {
      nextStreak = Math.max(1, data.currentStreak) + 1;
    } else if (gap === 0) {
      nextStreak = Math.max(1, data.currentStreak);
    } else {
      nextStreak = 1;
    }
  }

  const nextDates = Array.from(new Set([...data.activeDates, todayKey]))
    .sort()
    .slice(-30);

  return {
    ...data,
    currentStreak: nextStreak,
    bestStreak: Math.max(data.bestStreak, nextStreak),
    lastActiveDate: todayKey,
    activeDates: nextDates,
    pointsPenalty: Math.max(0, data.pointsPenalty - 40),
  };
}

/**
 * Gently heals any leftover hunger penalty on every correct answer so users who
 * resume studying can always reclaim lost levels and reach Level 40.
 */
export function recoverPenaltyOnCorrect(data: PersistedStreakData): PersistedStreakData {
  if (data.pointsPenalty <= 0) return data;
  return {
    ...data,
    pointsPenalty: Math.max(0, data.pointsPenalty - 2),
  };
}

const SHORT_WEEKDAY_VI = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export function buildStreakSummary(
  data: PersistedStreakData,
  rawGrowthPoints: number,
  masteredBuiltinWords = 0,
  totalBuiltinWords = TOTAL_BUILTIN_VOCAB_COUNT,
  todayKey = getLocalDateKey(),
): EvaluatedStreakSummary {
  const effectiveGrowthPoints = Math.max(0, rawGrowthPoints - data.pointsPenalty);
  const currentLevel = getCatLevelForProgress(
    effectiveGrowthPoints,
    masteredBuiltinWords,
    totalBuiltinWords,
  );

  const daysMissed = data.lastActiveDate
    ? Math.max(0, diffCalendarDays(data.lastActiveDate, todayKey))
    : 0;

  let status: StreakStatus = 'fresh';
  if (data.lastActiveDate) {
    if (daysMissed === 0) status = 'active_today';
    else if (daysMissed === 1) status = 'at_risk';
    else status = 'broken';
  }

  const activeSet = new Set(data.activeDates);
  const todayNoon = parseDateKeyToLocalNoon(todayKey);
  const recent7Days = Array.from({ length: 7 }, (_, i) => {
    const offset = i - 6; // -6 .. 0
    const d = new Date(todayNoon + offset * 86_400_000);
    const key = getLocalDateKey(d.getTime());
    return {
      dateKey: key,
      dayLabel: SHORT_WEEKDAY_VI[d.getDay()],
      isToday: offset === 0,
      active: activeSet.has(key),
    };
  });

  return {
    data,
    status,
    daysMissed,
    effectiveGrowthPoints,
    currentLevel,
    recent7Days,
  };
}
