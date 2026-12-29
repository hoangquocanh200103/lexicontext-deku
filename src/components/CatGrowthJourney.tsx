import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Award, Flame, Loader2, Lock, Sparkles, Star, Volume2 } from 'lucide-react';
import {
  CAT_BREEDS,
  CAT_LEVELS,
  getCatLevelInfo,
  LEVELS_PER_BREED,
  TOTAL_CAT_BREEDS,
  TOTAL_CAT_LEVELS,
} from '../lib/catLevels';
import { speakCatLine, stopCatVoice, subscribeCatVoice, type CatVoiceState } from '../lib/catVoice';
import type { EvaluatedStreakSummary } from '../lib/streakStore';
import { SmartHeading } from './SmartHeading';

// Arc 1 (Cấp 1–5): Cậu bé Vô Năng & Sổ tay #13 (5 stages)
import dekuArc1Img from '../assets/images/deku_arc1_notebook.png';
import dekuReadyImg from '../assets/images/deku_daily_ready.png';
import dekuTutorImg from '../assets/images/deku_chibi_tutor.png';

// Arcs 2..8 (Cấp 6–40)
import dekuArc2Img from '../assets/images/deku_arc2_dagobah.png';
import dekuArc3Img from '../assets/images/deku_arc3_ua_alpha.png';
import dekuArc4Img from '../assets/images/deku_arc4_full_cowling.png';
import dekuArc5Img from '../assets/images/deku_arc5_shoot_style.png';
import dekuArc6Img from '../assets/images/deku_arc6_blackwhip.png';
import dekuArc7Img from '../assets/images/deku_arc7_dark_deku.png';
import dekuArc8Img from '../assets/images/deku_arc8_plus_ultra.png';

const BREED_1_STAGE_IMAGES = [
  dekuArc1Img,
  dekuArc1Img,
  dekuReadyImg,
  dekuReadyImg,
  dekuTutorImg,
];

const BREED_COVER_IMAGES = [
  dekuArc1Img,
  dekuArc2Img,
  dekuArc3Img,
  dekuArc4Img,
  dekuArc5Img,
  dekuArc6Img,
  dekuArc7Img,
  dekuArc8Img,
];

function getCatPortraitForLevel(level: number): string {
  const info = getCatLevelInfo(level);
  if (info.breedIndex === 0) {
    return BREED_1_STAGE_IMAGES[info.stageInBreed - 1] ?? dekuArc1Img;
  }
  return BREED_COVER_IMAGES[info.breedIndex] ?? dekuArc8Img;
}

function getBreedCoverImage(breedIndex: number, currentLevel: number): string {
  if (breedIndex === 0) {
    const stageIdx = Math.min(4, Math.max(0, currentLevel - 1));
    return BREED_1_STAGE_IMAGES[stageIdx] ?? dekuArc1Img;
  }
  return BREED_COVER_IMAGES[breedIndex] ?? dekuArc8Img;
}

interface CatGrowthJourneyProps {
  growthPoints: number;
  masteredBuiltinWords: number;
  totalBuiltinWords: number;
  streakSummary: EvaluatedStreakSummary;
  onDismissDemotion?: () => void;
}

export function CatGrowthJourney({
  growthPoints,
  masteredBuiltinWords,
  totalBuiltinWords,
  streakSummary,
  onDismissDemotion,
}: CatGrowthJourneyProps) {
  const currentLevel = streakSummary.currentLevel;
  const currentInfo = useMemo(() => getCatLevelInfo(currentLevel), [currentLevel]);
  const nextInfo =
    currentLevel < TOTAL_CAT_LEVELS ? getCatLevelInfo(currentLevel + 1) : null;

  const ownerId = `growth-cat-${useId()}`;
  const [selectedLevel, setSelectedLevel] = useState<number>(currentLevel);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [bouncing, setBouncing] = useState(false);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [voiceState, setVoiceState] = useState<CatVoiceState>('idle');
  const lastSpokenTextRef = useRef<string | null>(null);
  const bounceRef = useRef<number | null>(null);

  // Follow user's current level when they level up or demote
  useEffect(() => {
    setSelectedLevel(currentLevel);
  }, [currentLevel]);

  const displayInfo = useMemo(() => getCatLevelInfo(selectedLevel), [selectedLevel]);
  const selectedBreedIndex = displayInfo.breedIndex;
  const selectedBreed = CAT_BREEDS[selectedBreedIndex];
  const isViewingUnlocked = selectedLevel <= currentLevel;
  const displayImage = getCatPortraitForLevel(selectedLevel);

  const stageProgressPct = useMemo(() => {
    if (!nextInfo) return 100;
    const span = nextInfo.minPoints - currentInfo.minPoints;
    if (span <= 0) return 100;
    const rawPct = Math.round(((growthPoints - currentInfo.minPoints) / span) * 100);
    // Keep at 99% if points reached Level 40 threshold but a few built-in words still aren't mastered
    if (nextInfo.requiresFullMastery && masteredBuiltinWords < totalBuiltinWords) {
      return Math.min(99, Math.max(0, rawPct));
    }
    return Math.min(100, Math.max(0, rawPct));
  }, [growthPoints, currentInfo, nextInfo, masteredBuiltinWords, totalBuiltinWords]);

  const pointsNeeded = nextInfo ? Math.max(0, nextInfo.minPoints - growthPoints) : 0;

  const fullMasteryPct = useMemo(() => {
    if (totalBuiltinWords <= 0) return 0;
    return Math.min(100, Math.round((masteredBuiltinWords / totalBuiltinWords) * 100));
  }, [masteredBuiltinWords, totalBuiltinWords]);

  const wordsRemainingForLv40 = Math.max(0, totalBuiltinWords - masteredBuiltinWords);

  const activeQuote = useMemo(() => {
    if (isViewingUnlocked) {
      return displayInfo.quotes[quoteIdx % displayInfo.quotes.length];
    }
    if (displayInfo.requiresFullMastery) {
      return `Thuộc 100% toàn bộ ${totalBuiltinWords.toLocaleString('vi-VN')} từ vựng trên website (còn ${wordsRemainingForLv40.toLocaleString('vi-VN')} từ) để đạt Cấp 40 · ${displayInfo.title}!`;
    }
    const need = Math.max(0, displayInfo.minPoints - growthPoints);
    return `Đạt ${displayInfo.minPoints.toLocaleString('vi-VN')} điểm tiến hóa (còn ${need.toLocaleString('vi-VN')} điểm) để mở khóa Cấp ${displayInfo.level} · ${displayInfo.title}!`;
  }, [
    isViewingUnlocked,
    displayInfo,
    quoteIdx,
    totalBuiltinWords,
    wordsRemainingForLv40,
    growthPoints,
  ]);

  // Smooth 2-phase retract-then-pop speech bubble transition
  const [renderedQuote, setRenderedQuote] = useState(activeQuote);
  const [bubblePhase, setBubblePhase] = useState<'idle' | 'retracting' | 'popping'>('idle');
  const bubbleTimersRef = useRef<number[]>([]);

  useEffect(() => {
    if (activeQuote === renderedQuote) return;
    bubbleTimersRef.current.forEach((id) => window.clearTimeout(id));
    bubbleTimersRef.current = [];
    setBubblePhase('retracting');
    const t1 = window.setTimeout(() => {
      setRenderedQuote(activeQuote);
      setBubblePhase('popping');
      const t2 = window.setTimeout(() => setBubblePhase('idle'), 320);
      bubbleTimersRef.current.push(t2);
    }, 170);
    bubbleTimersRef.current.push(t1);
  }, [activeQuote, renderedQuote]);

  useEffect(() => {
    return subscribeCatVoice((event) => {
      setVoiceState(event.ownerId === ownerId ? event.state : 'idle');
    });
  }, [ownerId]);

  useEffect(() => {
    return () => {
      stopCatVoice(ownerId);
      bubbleTimersRef.current.forEach((id) => window.clearTimeout(id));
      if (bounceRef.current) window.clearTimeout(bounceRef.current);
    };
  }, [ownerId]);

  // Gentle auto-rotation every 6.5s (paused while speaking)
  useEffect(() => {
    if (voiceState !== 'idle') return;
    const id = window.setInterval(() => {
      setQuoteIdx((prev) => prev + 1);
    }, 6500);
    return () => window.clearInterval(id);
  }, [voiceState]);

  function handlePetCat() {
    if (!isViewingUnlocked) return;
    setBouncing(true);
    if (bounceRef.current) window.clearTimeout(bounceRef.current);
    bounceRef.current = window.setTimeout(() => setBouncing(false), 550);

    if (lastSpokenTextRef.current !== activeQuote) {
      lastSpokenTextRef.current = activeQuote;
      void speakCatLine(activeQuote, ownerId);
      return;
    }

    const nextIdx = quoteIdx + 1;
    const nextQuote = displayInfo.quotes[nextIdx % displayInfo.quotes.length];
    lastSpokenTextRef.current = nextQuote;
    setQuoteIdx(nextIdx);
    void speakCatLine(nextQuote, ownerId);
  }

  function handleSelectBreed(breedIndex: number) {
    const breed = CAT_BREEDS[breedIndex];
    if (!breed) return;
    // Jump to the user's current level if inside this breed, highest unlocked level in this breed, or its starting level if locked
    if (currentLevel >= breed.minLevel && currentLevel <= breed.maxLevel) {
      setSelectedLevel(currentLevel);
    } else if (currentLevel > breed.maxLevel) {
      setSelectedLevel(breed.maxLevel);
    } else {
      setSelectedLevel(breed.minLevel);
    }
  }

  const levelsInSelectedBreed = useMemo(() => {
    const start = selectedBreedIndex * LEVELS_PER_BREED;
    return CAT_LEVELS.slice(start, start + LEVELS_PER_BREED);
  }, [selectedBreedIndex]);

  const activeDemotion =
    streakSummary.data.demotionNotice && !streakSummary.data.demotionNotice.dismissed
      ? streakSummary.data.demotionNotice
      : null;

  const unlockedBreedCount = Math.min(
    TOTAL_CAT_BREEDS,
    Math.floor((currentLevel - 1) / LEVELS_PER_BREED) + 1,
  );

  return (
    <div className="space-y-6">
      {/* 2-Day Neglect Demotion Notice */}
      {activeDemotion && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl bg-amber-500/15 border border-amber-400/35 text-xs text-amber-200">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {activeDemotion.fromLevel > activeDemotion.toLevel ? (
                <>
                  Deku bị gián đoạn huấn luyện <strong>{activeDemotion.daysMissed} ngày</strong> không giữ ngọn đuốc One For All
                  nên đã tụt từ <strong>Cấp {activeDemotion.fromLevel}</strong> xuống{' '}
                  <strong>Cấp {activeDemotion.toLevel}</strong>. Bắt đầu luyện lại đều đặn để hồi phục công suất nhé!
                </>
              ) : (
                <>
                  Bạn đã bỏ lỡ <strong>{activeDemotion.daysMissed} ngày</strong> không giữ lửa nên
                  chuỗi bị đứt. Trả lời đúng 1 câu hôm nay để thắp lại ngọn đuốc One For All nhé!
                </>
              )}
            </p>
          </div>
          {onDismissDemotion && (
            <button
              type="button"
              onClick={onDismissDemotion}
              className="self-end sm:self-center text-xs font-semibold text-amber-200 hover:text-amber-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Đã hiểu
            </button>
          )}
        </div>
      )}

      {/* Main 40-Level Cat Spotlight */}
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <button
          type="button"
          onClick={handlePetCat}
          title={isViewingUnlocked ? 'Nhấn để nghe Deku cổ vũ' : 'Chưa mở khóa cấp độ này'}
          className={`relative w-36 h-36 sm:w-44 sm:h-44 shrink-0 rounded-2xl flex items-center justify-center overflow-hidden select-none ${
            displayInfo.breedIndex === 7
              ? 'deku-portrait-stage-gold'
              : 'deku-portrait-stage'
          } ${
            isViewingUnlocked ? 'cursor-pointer animate-full-cowling' : 'cursor-default'
          }`}
        >
          {!imgErrors[displayImage] ? (
            <img
              src={displayImage}
              alt={displayInfo.title}
              referrerPolicy="no-referrer"
              onError={() =>
                setImgErrors((prev) => ({ ...prev, [displayImage]: true }))
              }
              className={`w-full h-full object-contain p-2 transition-all duration-300 ${
                !isViewingUnlocked
                  ? 'opacity-30 blur-[2px] grayscale-[50%]'
                  : bouncing || voiceState === 'speaking'
                  ? 'deku-art-shadow animate-chibi-pop'
                  : 'deku-art-shadow animate-chibi-bob'
              }`}
            />
          ) : (
            <span className="text-xs font-medium text-[#7DB8AD]">
              {displayInfo.breedShortName}
            </span>
          )}

          {!isViewingUnlocked && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#071C19]/55">
              <Lock className="w-5 h-5 text-[#7DB8AD] mb-1" />
              <span className="font-mono-data text-[11px] font-semibold text-[#BFE6DF]">
                {displayInfo.requiresFullMastery
                  ? '100% từ vựng'
                  : `${displayInfo.minPoints.toLocaleString('vi-VN')} đ`}
              </span>
            </div>
          )}

          {/* Subtle stage stars badge in bottom-right corner */}
          {isViewingUnlocked && (
            <div className="absolute bottom-1.5 right-1.5 flex items-center gap-0.5 bg-[#123A34]/90 backdrop-blur-sm border border-[#1E5A50] rounded-lg px-1.5 py-0.5">
              {Array.from({ length: LEVELS_PER_BREED }, (_, idx) => (
                <Star
                  key={idx}
                  className={`w-2.5 h-2.5 ${
                    idx < displayInfo.stageInBreed
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-slate-200'
                  }`}
                />
              ))}
            </div>
          )}
        </button>

        <div className="flex-1 min-w-0 w-full space-y-3.5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#7DB8AD] mb-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono-data font-semibold text-[#2DD4BF]">
                  Cấp {displayInfo.level}/{TOTAL_CAT_LEVELS}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#BFE6DF]">
                  Chặng {displayInfo.breedNumber}/{TOTAL_CAT_BREEDS}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {isViewingUnlocked
                    ? selectedLevel === currentLevel
                      ? 'Hiện tại'
                      : 'Đã mở khóa'
                    : 'Chưa mở khóa'}
                </span>
              </div>
              <span className="font-mono-data text-[#BFE6DF] font-medium">
                {growthPoints.toLocaleString('vi-VN')} điểm
              </span>
            </div>

            <SmartHeading
              as="h2"
              text={displayInfo.title}
              maxShrinkPx={3.5}
              minFontSizePx={17}
              className="text-[20px] sm:text-xl leading-[1.25] font-semibold text-[#F0FDFA]"
            />
            <p className="text-xs text-[#9AD1C7] mt-1 leading-relaxed">
              {displayInfo.description}
            </p>
          </div>

          {/* 2-Phase Retract-then-Pop Speech Bubble */}
          <div className="min-h-[52px] flex items-center">
            <div
              onClick={isViewingUnlocked ? handlePetCat : undefined}
              role={isViewingUnlocked ? 'button' : undefined}
              tabIndex={isViewingUnlocked ? 0 : undefined}
              onKeyDown={(e) => {
                if (isViewingUnlocked && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  handlePetCat();
                }
              }}
              title={isViewingUnlocked ? 'Nhấn để nghe Deku đọc lời cổ vũ' : undefined}
              className={`group relative w-full bg-[#123E37] border rounded-xl pl-4 pr-8 py-2.5 text-xs text-[#BFE6DF] leading-relaxed origin-left transition-colors ${
                isViewingUnlocked ? 'cursor-pointer select-none' : ''
              } ${
                voiceState !== 'idle'
                  ? 'border-[#2DD4BF]/65 shadow-[0_2px_10px_-4px_rgba(5,150,105,0.2)]'
                  : 'border-[#2DD4BF]/30 hover:border-[#2DD4BF]/55'
              } ${
                bubblePhase === 'retracting'
                  ? 'animate-bubble-retract'
                  : bubblePhase === 'popping'
                  ? 'animate-bubble-pop'
                  : ''
              }`}
            >
              <p aria-live="polite">{renderedQuote}</p>
              {isViewingUnlocked && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-2 right-2.5 flex items-center justify-center"
                >
                  {voiceState === 'loading' ? (
                    <Loader2 className="w-3.5 h-3.5 text-[#34D399] animate-spin" />
                  ) : (
                    <Volume2
                      className={`w-3.5 h-3.5 transition-colors ${
                        voiceState === 'speaking'
                          ? 'text-[#34D399] animate-pulse'
                          : 'text-[#2DD4BF]/55 group-hover:text-[#34D399]'
                      }`}
                    />
                  )}
                </span>
              )}
            </div>
          </div>

          {/* Progress toward next level */}
          <div className="space-y-1.5 pt-0.5">
            <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
              {nextInfo ? (
                <span className="text-[#9AD1C7]">
                  Cấp tiếp theo:{' '}
                  <strong className="font-medium text-[#F0FDFA]">
                    Cấp {nextInfo.level} · {nextInfo.title}
                  </strong>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                  <Award className="w-3.5 h-3.5" />
                  Đã đạt Cấp 40/40 · 100% kho từ vựng!
                </span>
              )}
              <span className="font-mono-data text-[#7DB8AD]">
                {nextInfo
                  ? nextInfo.requiresFullMastery && pointsNeeded === 0
                    ? `Còn ${wordsRemainingForLv40} từ chưa thuộc`
                    : `Còn ${pointsNeeded.toLocaleString('vi-VN')} điểm`
                  : '100%'}
              </span>
            </div>

            <div className="h-2.5 bg-[#071B18] rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  nextInfo ? 'bg-gradient-to-r from-[#059669] to-[#2DD4BF]' : 'bg-gradient-to-r from-amber-500 to-yellow-400'
                }`}
                style={{ width: `${stageProgressPct}%` }}
              />
            </div>

            {/* Level 40 Full-Mastery Guarantee Bar */}
            <div className="pt-2 flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                <span className="inline-flex items-center gap-1 text-[#9AD1C7] font-medium">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  Điều kiện Cấp 40 (thuộc hết kho từ vựng)
                </span>
                <span className="font-mono-data font-semibold text-[#BFE6DF]">
                  {masteredBuiltinWords.toLocaleString('vi-VN')}/
                  {totalBuiltinWords.toLocaleString('vi-VN')} từ ({fullMasteryPct}%)
                </span>
              </div>
              <div className="h-1.5 bg-[#071B18] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ width: `${fullMasteryPct}%` }}
                />
              </div>
              <p className="text-[11px] text-[#639F94] leading-relaxed">
                Mỗi bậc thuộc của từ vựng có sẵn cộng +1 điểm rèn luyện (tối đa 4 điểm/từ khi đạt Đã
                thuộc ≥4/5). Cứ đủ 5 cấp sẽ mở khóa chặng trưởng thành mới của Midoriya Izuku; đạt Cấp 40 (One For All 100%) chứng nhận bạn đã thuộc trọn vẹn 100% kho từ vựng!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Streak & 2-Day Hunger Protection Card */}
      <div className="rounded-xl bg-[#0A2420] border border-[#1E5A50] p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div
              className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center mt-0.5 ${
                streakSummary.status === 'active_today'
                  ? 'bg-orange-500/150 text-white shadow-[0_2px_8px_-2px_rgba(249,115,22,0.55)]'
                  : streakSummary.status === 'at_risk'
                  ? 'bg-amber-500/20 text-amber-400'
                  : 'bg-[#0F322D] border border-[#226459] text-[#639F94]'
              }`}
            >
              <Flame
                className={`w-4 h-4 ${
                  streakSummary.status === 'active_today' ? 'fill-white' : ''
                }`}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between sm:justify-start gap-2 flex-wrap">
                <span className="text-sm font-semibold text-[#F0FDFA] whitespace-nowrap">
                  Chuỗi giữ lửa:{' '}
                  <span className="font-mono-data text-orange-400">
                    {streakSummary.data.currentStreak} ngày
                  </span>
                </span>
                <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-[#0F322D] border border-[#1E5A50] text-[11px] text-[#7DB8AD] font-mono-data whitespace-nowrap">
                  Kỷ lục {streakSummary.data.bestStreak} ngày
                </span>
              </div>
              <p className="text-[11px] text-[#7DB8AD] mt-1 leading-relaxed">
                {streakSummary.status === 'active_today'
                  ? 'Hôm nay đã thắp ngọn đuốc One For All thành công — Deku đang tiến bộ cực nhanh!'
                  : streakSummary.status === 'at_risk'
                  ? 'Hôm nay bạn chưa tập luyện — trả lời đúng 1 từ để giữ chuỗi, tránh bị tụt cấp.'
                  : 'Mỗi ngày học ít nhất 1 từ đúng để giữ ngọn đuốc · Nghỉ quá 2 ngày sẽ tụt 1 cấp rèn luyện.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 w-full pt-3 border-t border-[#1E5A50]/80 sm:border-t-0 sm:pt-0 sm:w-auto sm:flex sm:items-center sm:gap-1.5 shrink-0">
            {streakSummary.recent7Days.map((day) => (
              <div key={day.dateKey} className="flex flex-col items-center gap-1">
                <div
                  title={`${day.dayLabel} (${day.dateKey})${day.active ? ' — Đã giữ lửa' : ''}`}
                  className={`w-full max-w-[34px] aspect-square sm:w-7 sm:h-7 rounded-lg flex items-center justify-center border transition-all ${
                    day.active
                      ? 'bg-orange-500/150 border-orange-400 text-white shadow-[0_1px_4px_-1px_rgba(249,115,22,0.45)]'
                      : day.isToday
                      ? 'bg-[#0F322D] border-dashed border-amber-400 text-amber-500'
                      : 'bg-[#123A34]/90 border-[#226459] text-[#356C63]'
                  }`}
                >
                  <Flame className={`w-3.5 h-3.5 ${day.active ? 'fill-white' : ''}`} />
                </div>
                <span
                  className={`text-[10px] font-mono-data leading-none ${
                    day.isToday ? 'font-semibold text-[#DCF5F0]' : 'text-[#639F94]'
                  }`}
                >
                  {day.dayLabel}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 8 Cat Breeds Collection (40 Levels — New Breed Every 5 Levels) */}
      <div className="pt-2 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-[#7DB8AD]">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-semibold text-[#DCF5F0]">
              Hành trình 8 chặng trưởng thành của Midoriya Izuku (40 cấp độ)
            </span>
            <span className="text-[#639F94] font-mono-data whitespace-nowrap">
              Đã mở {unlockedBreedCount}/{TOTAL_CAT_BREEDS} chặng
            </span>
          </div>
          {selectedLevel !== currentLevel && (
            <button
              type="button"
              onClick={() => setSelectedLevel(currentLevel)}
              className="text-xs font-medium text-[#34D399] hover:text-[#2DD4BF] whitespace-nowrap cursor-pointer"
            >
              Về Cấp {currentLevel} hiện tại
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          {CAT_BREEDS.map((breed) => {
            const unlocked = currentLevel >= breed.minLevel;
            const isCurrentBreed =
              currentLevel >= breed.minLevel && currentLevel <= breed.maxLevel;
            const isSelected = breed.breedIndex === selectedBreedIndex;
            const completedBreed = currentLevel >= breed.maxLevel;
            const coverSrc = getBreedCoverImage(breed.breedIndex, currentLevel);

            return (
              <button
                key={breed.breedIndex}
                type="button"
                onClick={() => handleSelectBreed(breed.breedIndex)}
                className={`group text-left p-2.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'border-[#2DD4BF] bg-[#13463E]/85 shadow-[0_2px_10px_-3px_rgba(5,150,105,0.22)]'
                    : unlocked
                    ? 'border-[#1E5B50] bg-[#0F322D] hover:border-[#2DD4BF]/65'
                    : 'border-[#184B43] bg-[#0A2420]/85 hover:border-[#23695D]'
                }`}
              >
                <div
                  className={`relative aspect-square w-full rounded-xl overflow-hidden flex items-center justify-center mb-2 ${
                    breed.breedIndex === 7 && unlocked
                      ? 'deku-portrait-stage-gold'
                      : unlocked
                      ? 'deku-portrait-stage'
                      : 'bg-[#081F1C] border border-[#194E45]'
                  }`}
                >
                  <img
                    src={coverSrc}
                    alt={breed.name}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-contain p-1.5 transition-transform duration-300 ${
                      unlocked
                        ? 'deku-art-shadow group-hover:scale-105'
                        : 'opacity-25 blur-[1.5px] grayscale-[60%]'
                    }`}
                  />
                  {!unlocked && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#071C19]/40">
                      <Lock className="w-4 h-4 text-[#7DB8AD]" />
                    </div>
                  )}
                  <span
                    className={`absolute top-1.5 left-1.5 font-mono-data text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                      isCurrentBreed
                        ? 'bg-[#E11D48] text-white shadow-[0_2px_0_#881337]'
                        : completedBreed
                        ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/35'
                        : unlocked
                        ? 'bg-[#144039] text-[#BFE6DF]'
                        : 'bg-[#0C2B27]/90 text-[#639F94]'
                    }`}
                  >
                    Cấp {breed.minLevel}–{breed.maxLevel}
                  </span>
                </div>

                <div
                  className={`text-xs font-semibold truncate ${
                    isCurrentBreed
                      ? 'text-[#2DD4BF]'
                      : unlocked
                      ? 'text-[#F0FDFA]'
                      : 'text-[#639F94]'
                  }`}
                >
                  {breed.breedNumber}. {breed.shortName}
                </div>
                <div className="text-[10px] text-[#7DB8AD] truncate mt-0.5">
                  {breed.tagline}
                </div>
              </button>
            );
          })}
        </div>

        {/* 5-Level Sub-Selector for the Selected Breed */}
        <div className="rounded-xl bg-[#0A2420]/85 border border-[#1E5A50] p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-[#BFE6DF]">
              5 cấp độ của Chặng {selectedBreed.breedNumber}:{' '}
              <strong className="text-[#F0FDFA]">{selectedBreed.name}</strong>
            </span>
            <span className="font-mono-data text-[11px] text-[#7DB8AD]">
              Cấp {selectedBreed.minLevel} → {selectedBreed.maxLevel}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {levelsInSelectedBreed.map((lvl) => {
              const unlocked = lvl.level <= currentLevel;
              const isCurrent = lvl.level === currentLevel;
              const isSelected = lvl.level === selectedLevel;
              return (
                <button
                  key={lvl.level}
                  type="button"
                  onClick={() => setSelectedLevel(lvl.level)}
                  className={`px-2 py-2 rounded-lg border text-center transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'border-[#2DD4BF] bg-[#0F322D] text-[#2DD4BF] shadow-[0_1px_4px_rgba(5,150,105,0.16)]'
                      : unlocked
                      ? 'border-[#226459] bg-[#123A34]/90 text-[#DCF5F0] hover:border-[#2DD4BF]/60'
                      : 'border-transparent bg-[#0B2622]/60 text-[#639F94] hover:bg-[#0F322D]/85'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1 font-mono-data text-xs font-semibold">
                    <span>C{lvl.level}</span>
                    {!unlocked && <Lock className="w-2.5 h-2.5 text-[#639F94]" />}
                  </div>
                  <div className="text-[10px] truncate mt-0.5 text-[#7DB8AD]">
                    {isCurrent
                      ? 'Hiện tại'
                      : lvl.requiresFullMastery
                      ? '100% từ'
                      : lvl.stageLabel}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
