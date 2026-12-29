import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, Flame, Loader2, Sparkles, Volume2, Zap } from 'lucide-react';
import { getCatVoiceText } from '../data/catVoiceManifest';
import { speakCatLine, stopCatVoice, subscribeCatVoice, type CatVoiceState } from '../lib/catVoice';
import type { EvaluatedStreakSummary } from '../lib/streakStore';
import dekuTutorImg from '../assets/images/deku_chibi_tutor.png';
import dekuReadyImg from '../assets/images/deku_daily_ready.png';
import dekuTrainingImg from '../assets/images/deku_daily_training.png';
import dekuKatsudonImg from '../assets/images/deku_daily_katsudon.png';

const ENOUGH_GOAL = 5;
const FULL_GOAL = 20;

interface CatFeedingCompanionProps {
  todayFedCount: number;
  celebratePulse: number;
  streakSummary: EvaluatedStreakSummary;
}

const FEED_REACTION_LINES = [
  getCatVoiceText('feed_react_1'),
  getCatVoiceText('feed_react_2'),
  getCatVoiceText('feed_react_3'),
  getCatVoiceText('feed_react_4'),
];

export function CatFeedingCompanion({
  todayFedCount,
  celebratePulse,
  streakSummary,
}: CatFeedingCompanionProps) {
  const ownerId = `feed-cat-${useId()}`;
  const [messageIndex, setMessageIndex] = useState(0);
  const [justFed, setJustFed] = useState(false);
  const [overrideMessage, setOverrideMessage] = useState<string | null>(null);
  const [bubbleOpen, setBubbleOpen] = useState(true);
  const [imgError, setImgError] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const [voiceState, setVoiceState] = useState<CatVoiceState>('idle');
  const lastPulseRef = useRef(celebratePulse);
  const lastSpokenTextRef = useRef<string | null>(null);
  const feedTimerRef = useRef<number | null>(null);
  const swapTimerRef = useRef<number | null>(null);
  const reopenTimerRef = useRef<number | null>(null);

  const stage: 'hungry' | 'enough' | 'full' =
    todayFedCount >= FULL_GOAL
      ? 'full'
      : todayFedCount >= ENOUGH_GOAL
      ? 'enough'
      : 'hungry';

  const activeDemotion =
    streakSummary.data.demotionNotice && !streakSummary.data.demotionNotice.dismissed
      ? streakSummary.data.demotionNotice
      : null;

  const messages = useMemo(() => {
    if (stage === 'full') {
      return [
        getCatVoiceText('feed_full_1'),
        getCatVoiceText('feed_full_2'),
        getCatVoiceText('feed_full_3'),
        getCatVoiceText('feed_full_4'),
      ];
    }

    if (stage === 'enough') {
      return [
        getCatVoiceText('feed_enough_1'),
        getCatVoiceText('feed_enough_2'),
        getCatVoiceText('feed_enough_3'),
        getCatVoiceText('feed_enough_4'),
        getCatVoiceText('feed_enough_5'),
      ];
    }

    if (activeDemotion && activeDemotion.fromLevel > activeDemotion.toLevel) {
      return [
        getCatVoiceText('feed_demote_1'),
        getCatVoiceText('feed_demote_2'),
        getCatVoiceText('feed_demote_3'),
      ];
    }

    if (streakSummary.status === 'at_risk') {
      return [
        getCatVoiceText('feed_risk_1'),
        getCatVoiceText('feed_risk_2'),
        getCatVoiceText('feed_hungry_1'),
      ];
    }

    return [
      getCatVoiceText('feed_hungry_1'),
      getCatVoiceText('feed_hungry_2'),
      getCatVoiceText('feed_hungry_3'),
      getCatVoiceText('feed_hungry_4'),
      getCatVoiceText('feed_hungry_5'),
    ];
  }, [stage, streakSummary.status, activeDemotion]);

  function transitionBubble(applyChange: () => void) {
    if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
    if (reopenTimerRef.current) window.clearTimeout(reopenTimerRef.current);

    setBubbleOpen(false);
    swapTimerRef.current = window.setTimeout(() => {
      applyChange();
      reopenTimerRef.current = window.setTimeout(() => {
        setBubbleOpen(true);
      }, 30);
    }, 220);
  }

  // Sync speaking state with the shared cat voice player
  useEffect(() => {
    return subscribeCatVoice((event) => {
      setVoiceState(event.ownerId === ownerId ? event.state : 'idle');
    });
  }, [ownerId]);

  // Rotate cute Vietnamese feeding encouragement smoothly every 5.8 seconds (paused while speaking)
  useEffect(() => {
    if (voiceState !== 'idle') return;
    const intervalId = window.setInterval(() => {
      transitionBubble(() => {
        setOverrideMessage(null);
        setMessageIndex((prev) => (prev + 1) % messages.length);
      });
    }, 5800);

    return () => window.clearInterval(intervalId);
  }, [messages.length, resetTick, voiceState]);

  // React smoothly whenever the user answers a vocabulary question correctly
  useEffect(() => {
    if (celebratePulse > lastPulseRef.current) {
      lastPulseRef.current = celebratePulse;
      setJustFed(true);
      setResetTick((t) => t + 1);

      const nextOverride =
        todayFedCount === ENOUGH_GOAL
          ? getCatVoiceText('feed_goal_5')
          : todayFedCount === FULL_GOAL
          ? getCatVoiceText('feed_goal_20')
          : FEED_REACTION_LINES[celebratePulse % FEED_REACTION_LINES.length];

      transitionBubble(() => {
        setOverrideMessage(nextOverride);
      });

      if (feedTimerRef.current) {
        window.clearTimeout(feedTimerRef.current);
      }
      feedTimerRef.current = window.setTimeout(() => {
        setJustFed(false);
        transitionBubble(() => {
          setOverrideMessage(null);
        });
      }, 4200);
    }
  }, [celebratePulse, todayFedCount]);

  useEffect(() => {
    return () => {
      stopCatVoice(ownerId);
      if (feedTimerRef.current) window.clearTimeout(feedTimerRef.current);
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
      if (reopenTimerRef.current) window.clearTimeout(reopenTimerRef.current);
    };
  }, [ownerId]);

  const activeText = overrideMessage ?? messages[messageIndex % messages.length];

  function handlePokeCat() {
    setResetTick((t) => t + 1);
    setJustFed(true);
    if (feedTimerRef.current) window.clearTimeout(feedTimerRef.current);
    feedTimerRef.current = window.setTimeout(() => {
      setJustFed(false);
    }, 1600);

    // If the currently visible bubble text hasn't been spoken yet, speak it directly;
    // otherwise advance to the next encouragement line and speak that new line.
    if (lastSpokenTextRef.current !== activeText) {
      lastSpokenTextRef.current = activeText;
      void speakCatLine(activeText, ownerId);
      return;
    }

    const nextIndex = (messageIndex + 1) % messages.length;
    const nextText = messages[nextIndex];
    lastSpokenTextRef.current = nextText;
    transitionBubble(() => {
      setOverrideMessage(null);
      setMessageIndex(nextIndex);
    });
    void speakCatLine(nextText, ownerId);
  }

  const activeImage =
    stage === 'full'
      ? dekuKatsudonImg
      : justFed || stage === 'enough'
      ? dekuTrainingImg
      : dekuReadyImg;

  const activeAlt =
    stage === 'full'
      ? 'Midoriya Izuku vui sướng ăn mừng Katsudon sau khi hoàn thành 20 từ Plus Ultra hôm nay'
      : stage === 'enough' || justFed
      ? 'Midoriya Izuku đang kích hoạt tia sét xanh Full Cowling luyện tập'
      : 'Midoriya Izuku cầm Sổ tay #13 sẵn sàng khởi động buổi luyện tập hôm nay';

  const statusMeta =
    stage === 'full'
      ? { label: 'Plus Ultra!', tone: 'text-emerald-300' }
      : stage === 'enough'
      ? { label: 'Full Cowling', tone: 'text-[#34D399]' }
      : { label: 'Chưa khởi động', tone: 'text-amber-400' };

  const reachedEnough = todayFedCount >= ENOUGH_GOAL;
  const reachedFull = todayFedCount >= FULL_GOAL;
  const stage1Pct = Math.min(100, Math.round((todayFedCount / ENOUGH_GOAL) * 100));
  const stage2Pct =
    todayFedCount <= ENOUGH_GOAL
      ? 0
      : Math.min(100, Math.round(((todayFedCount - ENOUGH_GOAL) / (FULL_GOAL - ENOUGH_GOAL)) * 100));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <span className={`font-semibold ${statusMeta.tone}`}>{statusMeta.label}</span>
          <span className="text-[#356C63]" aria-hidden="true">·</span>
          <span className="text-[#7DB8AD]">Giáo án hôm nay</span>
        </div>
        <span className="font-mono-data text-xs font-semibold text-[#BFE6DF]">
          {todayFedCount}/{FULL_GOAL} từ
        </span>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handlePokeCat}
          title="Nhấn để nghe Deku cổ vũ"
          aria-label="Midoriya Izuku đồng hành luyện từ — nhấn để nghe Deku đọc lời cổ vũ"
          className={`relative w-[88px] h-[88px] shrink-0 rounded-2xl p-1 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF]/60 select-none active:scale-95 transition-transform duration-150 ${
            stage === 'full' ? 'deku-portrait-stage-gold' : 'deku-portrait-stage'
          }`}
        >
          {!imgError ? (
            <img
              src={activeImage}
              alt={activeAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`w-full h-full object-contain deku-art-shadow ${
                justFed || voiceState === 'speaking' ? 'animate-chibi-pop' : 'animate-chibi-bob'
              }`}
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-[#123E37] border border-[#2DD4BF]/35 flex items-center justify-center text-xs font-semibold text-[#2DD4BF]">
              OFA!
            </div>
          )}

          {justFed && celebratePulse > 0 && overrideMessage && (
            <span className="absolute -top-2 -right-1 px-1.5 py-0.5 rounded-md bg-[#E11D48] text-white font-mono-data text-[10px] font-bold shadow-[0_2px_0_#881337] animate-speech-fade pointer-events-none">
              +1% OFA
            </span>
          )}
        </button>

        <div
          onClick={handlePokeCat}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handlePokeCat();
            }
          }}
          title="Nhấn để nghe Deku đọc lời cổ vũ"
          className={`group relative flex-1 min-w-0 origin-left cursor-pointer select-none transition-all will-change-transform ${
            bubbleOpen
              ? 'opacity-100 scale-100 translate-x-0 duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
              : 'opacity-0 scale-[0.86] -translate-x-2.5 duration-200 ease-in'
          }`}
        >
          {/* Speech bubble left pointer */}
          <span
            aria-hidden="true"
            className={`absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rotate-45 bg-[#123E37] border-l border-b transition-colors ${
              voiceState !== 'idle' ? 'border-[#2DD4BF]/65' : 'border-[#2DD4BF]/30'
            }`}
          />
          <div
            className={`relative bg-[#123E37] border rounded-xl pl-3.5 pr-7 py-2.5 text-xs text-[#BFE6DF] leading-relaxed min-h-[60px] flex items-center transition-colors ${
              voiceState !== 'idle'
                ? 'border-[#2DD4BF]/65 shadow-[0_2px_10px_-4px_rgba(5,150,105,0.22)]'
                : 'border-[#2DD4BF]/30 group-hover:border-[#2DD4BF]/55'
            }`}
          >
            <p aria-live="polite">{activeText}</p>
            <span
              aria-hidden="true"
              className="absolute bottom-2 right-2 flex items-center justify-center"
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
          </div>
        </div>
      </div>

      {/* Two-Stage Animated Cat Meal Progress Bar: "Ăn đủ" (0–5) & "Ăn no" (5–20) */}
      <div className="space-y-2 pt-0.5">
        <div className="flex items-center gap-1.5">
          {/* Stage 1 Track: "Ăn đủ" (warm honey-amber with animated diagonal stripes) */}
          <div className="relative flex-[32] h-3.5 rounded-l-full rounded-r-md bg-[#071B18] border border-[#1D564C] overflow-hidden">
            <div
              className={`relative h-full bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 transition-all duration-500 ease-out rounded-l-full ${
                stage1Pct > 0 ? 'meal-stripes' : ''
              } ${justFed && !reachedEnough ? 'brightness-110' : ''}`}
              style={{ width: `${stage1Pct}%` }}
            >
              {stage === 'hungry' && stage1Pct > 8 && (
                <span
                  aria-hidden="true"
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#123A34]/90 shadow-[0_0_8px_rgba(255,255,255,0.95)] animate-pulse"
                />
              )}
            </div>
          </div>

          {/* Milestone 1 Badge: Full Cowling Zap (5 từ) */}
          <div
            key={`m1-${reachedEnough}`}
            title="Mốc 5 từ: Kích hoạt Full Cowling"
            className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center border transition-all duration-300 ${
              reachedEnough
                ? 'bg-emerald-500/150 border-emerald-400 text-white shadow-[0_0_0_3px_rgba(16,185,129,0.2)] animate-milestone-pop'
                : 'bg-[#0A2420] border-[#23695D] text-[#639F94]'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
          </div>

          {/* Stage 2 Track: "Ăn no" (serene sky -> joyful emerald feast with gliding shimmer) */}
          <div className="relative flex-[68] h-3.5 rounded-l-md rounded-r-full bg-[#071B18] border border-[#1D564C] overflow-hidden">
            <div
              className={`relative h-full transition-all duration-500 ease-out overflow-hidden rounded-r-full ${
                reachedFull
                  ? 'bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-600'
                  : 'bg-gradient-to-r from-[#059669] via-[#14B8A6] to-[#10B981]'
              } ${justFed && reachedEnough ? 'brightness-110' : ''}`}
              style={{ width: `${stage2Pct}%` }}
            >
              {stage2Pct > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12 animate-meal-shimmer"
                />
              )}
              {stage === 'enough' && stage2Pct > 6 && (
                <span
                  aria-hidden="true"
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#0F322D] shadow-[0_0_8px_rgba(255,255,255,0.95)] animate-pulse"
                />
              )}
            </div>
          </div>

          {/* Milestone 2 Badge: Plus Ultra Sparkles (20 từ) */}
          <div
            key={`m2-${reachedFull}`}
            title="Mốc 20 từ: Plus Ultra! Thưởng Katsudon"
            className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center border transition-all duration-300 ${
              reachedFull
                ? 'bg-amber-500/150 border-amber-400 text-white shadow-[0_0_0_3px_rgba(245,158,11,0.24)] animate-milestone-pop'
                : 'bg-[#0A2420] border-[#23695D] text-[#639F94]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Crisp Two-Stage Milestone Captions */}
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span
            className={`inline-flex items-center gap-1 transition-colors ${
              reachedEnough ? 'text-emerald-300 font-semibold' : 'text-[#639F94]'
            }`}
          >
            {reachedEnough && <Check className="w-3 h-3 text-emerald-400" />}
            <span>5 từ · Full Cowling</span>
          </span>
          <span
            className={`inline-flex items-center gap-1 transition-colors ${
              reachedFull
                ? 'text-amber-300 font-semibold'
                : reachedEnough
                ? 'text-[#34D399] font-medium'
                : 'text-[#639F94]'
            }`}
          >
            {reachedFull && <Check className="w-3 h-3 text-amber-400" />}
            <span>20 từ · Plus Ultra</span>
          </span>
        </div>

        {/* Compact Daily Streak Status Strip */}
        <div
          className={`mt-2 px-3 py-2 rounded-xl border text-[11px] flex items-center justify-between gap-2 ${
            streakSummary.status === 'active_today'
              ? 'bg-orange-500/150/15 border-orange-400/35 text-orange-200'
              : streakSummary.status === 'at_risk'
              ? 'bg-amber-500/150/15 border-amber-400/35 text-amber-200'
              : activeDemotion
              ? 'bg-rose-500/150/15 border-rose-400/40/80 text-rose-200'
              : 'bg-[#0A2420] border-[#1E5A50] text-[#9AD1C7]'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 font-medium min-w-0">
            <Flame
              className={`w-3.5 h-3.5 shrink-0 ${
                streakSummary.status === 'active_today'
                  ? 'text-orange-500 fill-orange-500'
                  : streakSummary.status === 'at_risk'
                  ? 'text-amber-500 animate-pulse'
                  : activeDemotion
                  ? 'text-rose-500'
                  : 'text-[#639F94]'
              }`}
            />
            <span className="truncate">
              {streakSummary.status === 'active_today'
                ? `Đang giữ lửa ${streakSummary.data.currentStreak} ngày`
                : streakSummary.status === 'at_risk'
                ? `Chưa giữ lửa hôm nay (${streakSummary.data.currentStreak} ngày)`
                : activeDemotion && activeDemotion.fromLevel > activeDemotion.toLevel
                ? `Nghỉ ${activeDemotion.daysMissed} ngày · Tụt Cấp ${activeDemotion.fromLevel} → ${activeDemotion.toLevel}`
                : 'Học 1 từ để thắp lửa OFA'}
            </span>
          </span>
          <span className="font-mono-data text-[10px] opacity-75 shrink-0">
            {streakSummary.status === 'active_today'
              ? `Kỷ lục ${streakSummary.data.bestStreak}`
              : 'Quá 2 ngày: tụt cấp'}
          </span>
        </div>
      </div>
    </div>
  );
}

interface HeaderChibiBuddyProps {
  deckTitle: string;
  variant?: 'practice' | 'library';
  canManage?: boolean;
}

export function HeaderChibiBuddy({
  variant = 'practice',
  canManage = false,
}: HeaderChibiBuddyProps) {
  const ownerId = `header-cat-${useId()}`;
  const [index, setIndex] = useState(0);
  const [bouncing, setBouncing] = useState(false);
  const [bubbleOpen, setBubbleOpen] = useState(true);
  const [imgError, setImgError] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const [voiceState, setVoiceState] = useState<CatVoiceState>('idle');
  const lastSpokenTextRef = useRef<string | null>(null);
  const bounceTimerRef = useRef<number | null>(null);
  const swapTimerRef = useRef<number | null>(null);
  const reopenTimerRef = useRef<number | null>(null);

  const lines = useMemo(() => {
    if (variant === 'library') {
      const baseLibraryLines = [
        getCatVoiceText('hdr_lib_1'),
        getCatVoiceText('hdr_lib_2'),
        getCatVoiceText('hdr_lib_3'),
        getCatVoiceText('hdr_lib_4'),
        getCatVoiceText('hdr_lib_5'),
      ];
      if (canManage) {
        return [
          ...baseLibraryLines,
          getCatVoiceText('hdr_lib_6'),
          getCatVoiceText('hdr_lib_7'),
          getCatVoiceText('hdr_lib_8'),
        ];
      }
      return baseLibraryLines;
    }

    return [
      getCatVoiceText('hdr_prac_1'),
      getCatVoiceText('hdr_prac_2'),
      getCatVoiceText('hdr_prac_3'),
      getCatVoiceText('hdr_prac_4'),
      getCatVoiceText('hdr_prac_5'),
      getCatVoiceText('hdr_prac_6'),
      getCatVoiceText('hdr_prac_7'),
      getCatVoiceText('hdr_prac_8'),
      getCatVoiceText('hdr_prac_9'),
      getCatVoiceText('hdr_prac_10'),
    ];
  }, [variant, canManage]);

  function transitionBubble(applyChange: () => void) {
    if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
    if (reopenTimerRef.current) window.clearTimeout(reopenTimerRef.current);

    setBubbleOpen(false);
    swapTimerRef.current = window.setTimeout(() => {
      applyChange();
      reopenTimerRef.current = window.setTimeout(() => {
        setBubbleOpen(true);
      }, 30);
    }, 220);
  }

  // Sync speaking state with the shared cat voice player
  useEffect(() => {
    return subscribeCatVoice((event) => {
      setVoiceState(event.ownerId === ownerId ? event.state : 'idle');
    });
  }, [ownerId]);

  // Rotate Vietnamese greeting/encouragement smoothly every 5.8 seconds (paused while speaking)
  useEffect(() => {
    if (voiceState !== 'idle') return;
    let intervalId: number | null = null;
    const startDelay = window.setTimeout(() => {
      transitionBubble(() => {
        setIndex((prev) => (prev + 1) % lines.length);
      });
      intervalId = window.setInterval(() => {
        transitionBubble(() => {
          setIndex((prev) => (prev + 1) % lines.length);
        });
      }, 5800);
    }, 5800);

    return () => {
      window.clearTimeout(startDelay);
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, [lines.length, resetTick, voiceState]);

  useEffect(() => {
    return () => {
      stopCatVoice(ownerId);
      if (bounceTimerRef.current) window.clearTimeout(bounceTimerRef.current);
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
      if (reopenTimerRef.current) window.clearTimeout(reopenTimerRef.current);
    };
  }, [ownerId]);

  const activeLine = lines[index % lines.length];

  function handlePokeCat() {
    setResetTick((t) => t + 1);
    setBouncing(true);
    if (bounceTimerRef.current) window.clearTimeout(bounceTimerRef.current);
    bounceTimerRef.current = window.setTimeout(() => {
      setBouncing(false);
    }, 550);

    // Speak the currently shown sentence first; on repeat clicks, switch to the next line and speak it
    if (lastSpokenTextRef.current !== activeLine) {
      lastSpokenTextRef.current = activeLine;
      void speakCatLine(activeLine, ownerId);
      return;
    }

    const nextIndex = (index + 1) % lines.length;
    const nextLine = lines[nextIndex];
    lastSpokenTextRef.current = nextLine;
    transitionBubble(() => {
      setIndex(nextIndex);
    });
    void speakCatLine(nextLine, ownerId);
  }

  return (
    <div className="flex flex-col gap-1.5 w-full md:w-auto md:max-w-[330px] shrink-0">
      <div className="flex items-center gap-3 w-full">
      <div
        onClick={handlePokeCat}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handlePokeCat();
          }
        }}
        title="Nhấn để nghe Deku đọc lời cổ vũ"
        className={`group relative flex-1 min-w-0 origin-right cursor-pointer select-none transition-all will-change-transform ${
          bubbleOpen
            ? 'opacity-100 scale-100 translate-x-0 duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
            : 'opacity-0 scale-[0.86] translate-x-2.5 duration-200 ease-in'
        }`}
      >
        {/* Speech bubble right pointer */}
        <span
          aria-hidden="true"
          className={`absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rotate-45 bg-[#0A2420] border-t border-r transition-colors ${
            voiceState !== 'idle' ? 'border-[#2DD4BF]/65' : 'border-[#226459]'
          }`}
        />
        <div
          className={`relative bg-[#0A2420] border rounded-xl pl-3.5 pr-7 py-2.5 text-xs text-[#BFE6DF] leading-relaxed min-h-[60px] flex items-center transition-colors ${
            voiceState !== 'idle'
              ? 'border-[#2DD4BF]/65 shadow-[0_2px_10px_-4px_rgba(5,150,105,0.18)]'
              : 'border-[#226459] group-hover:border-[#2DD4BF]/55'
          }`}
        >
          <p aria-live="polite">{activeLine}</p>
          <span
            aria-hidden="true"
            className="absolute bottom-2 right-2 flex items-center justify-center"
          >
            {voiceState === 'loading' ? (
              <Loader2 className="w-3.5 h-3.5 text-[#34D399] animate-spin" />
            ) : (
              <Volume2
                className={`w-3.5 h-3.5 transition-colors ${
                  voiceState === 'speaking'
                    ? 'text-[#34D399] animate-pulse'
                    : 'text-[#639F94]/70 group-hover:text-[#34D399]'
                }`}
              />
            )}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={handlePokeCat}
        title="Nhấn để nghe Deku cổ vũ"
        aria-label="Midoriya Izuku chibi cổ vũ học tập — nhấn để nghe Deku đọc lời động viên"
        className="relative w-[86px] h-[86px] shrink-0 rounded-2xl p-1 deku-portrait-stage flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF]/60 select-none active:scale-95 transition-transform duration-150"
      >
        {!imgError ? (
          <img
            src={dekuTutorImg}
            alt="Midoriya Izuku chibi cầm Sổ tay Từ vựng cổ vũ người học"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`w-full h-full object-contain deku-art-shadow ${
              bouncing || voiceState === 'speaking' ? 'animate-chibi-pop' : 'animate-chibi-bob'
            }`}
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-[#123E37] border border-[#2DD4BF]/35 flex items-center justify-center text-xs font-semibold text-[#2DD4BF]">
            Deku
          </div>
        )}
      </button>
      </div>
    </div>
  );
}
