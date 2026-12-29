import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  HelpCircle,
  Loader2,
  RotateCcw,
  Shuffle,
  Volume2,
  XCircle,
} from 'lucide-react';
import { generateLocalContextualQuiz } from '../lib/localQuizEngine';
import { resolvePartOfSpeech } from '../lib/partOfSpeech';
import { isSpeechSupported, speakEnglish, stopSpeaking } from '../lib/speech';
import { HeaderChibiBuddy } from './ChibiCompanion';
import { SmartHeading } from './SmartHeading';
import type {
  ActiveStudyQuestionContext,
  DifficultyLevel,
  QuestionFormat,
  QuizAnswerResult,
  QuizMode,
  QuizQuestion,
  TimerPreset,
  VocabDeck,
  VocabWord,
} from '../types';

interface QuizStageProps {
  deck: VocabDeck | null;
  words: VocabWord[];
  seenContexts: string[];
  canManage?: boolean;
  homeResetSignal?: number;
  autoStartWordIds?: string[] | null;
  onClearAutoStart?: () => void;
  onActiveQuestionChange?: (ctx: ActiveStudyQuestionContext | null) => void;
  onRecordAnswer: (wordId: string, isCorrect: boolean) => void;
  onSessionComplete: (params: {
    mode: QuizMode;
    results: QuizAnswerResult[];
    domainsUsed: string[];
    newContextSnippets: string[];
  }) => void;
  onOpenLibrary: () => void;
  onOpenUpload: () => void;
}

const MODE_OPTIONS: Array<{ value: QuizMode; label: string; summary: string }> = [
  {
    value: 'mixed',
    label: 'Hỗn hợp',
    summary: 'Kết hợp đủ 4 kiểu câu hỏi (điền ngữ cảnh, tình huống thực tế, sắc thái hội thoại và tự gõ) trong bối cảnh mới mỗi lượt.',
  },
  {
    value: 'context_cloze',
    label: 'Điền ngữ cảnh',
    summary: 'Đặt từ vào câu tiếng Anh đời thực mới lạ, 4 phương án cùng cấu trúc để bạn chọn theo nghĩa chứ không đoán theo ngữ pháp.',
  },
  {
    value: 'scenario_match',
    label: 'Tình huống',
    summary: 'Đọc mô tả bối cảnh tự nhiên bằng tiếng Việt (khác hẳn nghĩa từ điển cũ) rồi chọn từ/cụm tiếng Anh khớp nhất.',
  },
  {
    value: 'paraphrase_nuance',
    label: 'Hội thoại',
    summary: 'Đọc đoạn hội thoại ngắn tiếng Anh diễn giải sắc thái nghĩa, giúp bạn nhớ bản chất sử dụng thay vì học vẹt.',
  },
  {
    value: 'typing_context',
    label: 'Tự gõ câu',
    summary: 'Tự gõ từ hoặc cụm tiếng Anh vào chỗ trống theo gợi ý tình huống để kích hoạt trí nhớ chủ động sâu nhất.',
  },
];

const FORMAT_LABELS: Record<QuestionFormat, string> = {
  context_cloze: 'Điền từ ngữ cảnh',
  scenario_match: 'Tình huống thực tế',
  paraphrase_nuance: 'Sắc thái hội thoại',
  typing_context: 'Tự gõ câu',
};

const TIMER_PRESETS: Array<{ value: TimerPreset; label: string; hint: string }> = [
  {
    value: 'standard',
    label: 'Tiêu chuẩn',
    hint: '20s trắc nghiệm · 25s hội thoại · 28–35s tự gõ — nhịp độ vừa đủ căng thẳng để nhớ sâu.',
  },
  {
    value: 'fast',
    label: 'Tốc độ',
    hint: '12s trắc nghiệm · 15s hội thoại · 16–22s tự gõ — thử thách phản xạ nhanh không chần chừ.',
  },
  {
    value: 'off',
    label: 'Không giới hạn',
    hint: 'Tắt đồng hồ đếm ngược để suy nghĩ thoải mái theo tốc độ riêng.',
  },
];

const DIFFICULTY_STORAGE_KEY = 'lexicontext_difficulty_v1';

const DIFFICULTY_OPTIONS: Array<{
  value: DifficultyLevel;
  label: string;
  cefr: string;
  summary: string;
  badgeClass: string;
}> = [
  {
    value: 'easy',
    label: 'Dễ',
    cefr: 'A1–A2',
    summary: 'Ngữ cảnh gần gũi đời sống hằng ngày, câu ngắn gọn dễ hiểu, phù hợp nền tảng A1–A2.',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35/80',
  },
  {
    value: 'medium',
    label: 'Trung bình',
    cefr: 'B1–B2',
    summary: 'Ngữ cảnh sâu sắc hơn về đời sống, công sở, tình cảm và trò chuyện thường nhật (B1–B2).',
    badgeClass: 'bg-teal-500/15 text-[#2DD4BF] border-sky-200/80',
  },
  {
    value: 'hard',
    label: 'Khó',
    cefr: 'C1–C2',
    summary: 'Ngữ cảnh học thuật, chuyên môn, chuyên ngành và khoa học với cấu trúc nâng cao (C1–C2).',
    badgeClass: 'bg-amber-500/15 text-amber-200 border-amber-400/35',
  },
];

function loadSavedDifficulty(): DifficultyLevel {
  try {
    const raw = localStorage.getItem(DIFFICULTY_STORAGE_KEY);
    if (raw === 'easy' || raw === 'medium' || raw === 'hard') {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return 'easy';
}

function getDifficultyMeta(level: DifficultyLevel) {
  return DIFFICULTY_OPTIONS.find((d) => d.value === level) ?? DIFFICULTY_OPTIONS[0];
}

function getQuestionTimeLimitSec(question: QuizQuestion, preset: TimerPreset): number | null {
  if (preset === 'off') return null;
  const isLongPhrase = question.correctAnswer.trim().length > 18;
  const hardBonus = question.difficulty === 'hard' ? (preset === 'fast' ? 3 : 5) : 0;
  if (preset === 'fast') {
    if (question.questionType === 'typing_context') return (isLongPhrase ? 22 : 16) + hardBonus;
    if (question.questionType === 'paraphrase_nuance') return 15 + hardBonus;
    return 12 + hardBonus;
  }
  if (question.questionType === 'typing_context') return (isLongPhrase ? 35 : 28) + hardBonus;
  if (question.questionType === 'paraphrase_nuance') return 25 + hardBonus;
  return 20 + hardBonus;
}

function normalizeAnswer(value: string): string {
  return value
    .toLowerCase()
    .replace(/\(=.*?\)/g, '')
    .replace(/[.,!?;:"'’`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function checkTypedMatch(userInput: string, question: QuizQuestion): boolean {
  const normUser = normalizeAnswer(userInput);
  if (!normUser) return false;
  const candidates = [question.correctAnswer, ...question.acceptedAnswers]
    .map(normalizeAnswer)
    .filter(Boolean);

  return candidates.some((cand) => {
    if (cand === normUser) return true;
    const stripAux = (s: string) => s.replace(/^(be|am|is|are|was|were)\s+/, '');
    return stripAux(cand) === stripAux(normUser);
  });
}

function selectTargetWords(
  words: VocabWord[],
  count: number,
  focus: 'weak_first' | 'random_all',
  pinnedIds?: string[] | null,
): VocabWord[] {
  if (pinnedIds && pinnedIds.length > 0) {
    const pinnedSet = new Set(pinnedIds);
    const matched = words.filter((w) => pinnedSet.has(w.id));
    if (matched.length > 0) return matched.slice(0, Math.min(10, matched.length));
  }

  const targetCount = Math.min(count, words.length);
  const shuffled = [...words].sort(() => Math.random() - 0.5);

  if (focus === 'random_all') {
    return shuffled.slice(0, targetCount);
  }

  return shuffled
    .sort((a, b) => {
      const scoreA = a.mastery * 3 - a.wrongCount * 2 + Math.random() * 1.4;
      const scoreB = b.mastery * 3 - b.wrongCount * 2 + Math.random() * 1.4;
      return scoreA - scoreB;
    })
    .slice(0, targetCount);
}

function renderSentenceWithBlank(sentence: string, filledText?: string, isCorrect?: boolean) {
  const parts = sentence.split(/_{3,}/);
  if (parts.length === 1) {
    return <span>{sentence}</span>;
  }

  return (
    <>
      {parts.map((part, idx) => (
        <React.Fragment key={idx}>
          <span>{part}</span>
          {idx < parts.length - 1 &&
            (filledText ? (
              <span
                className={`inline-block px-2 py-0.5 mx-1 rounded font-semibold border-b-2 ${
                  isCorrect
                    ? 'bg-emerald-500/15 text-emerald-200 border-emerald-600'
                    : 'bg-teal-500/15 text-sky-900 border-sky-600'
                }`}
              >
                {filledText}
              </span>
            ) : (
              <span
                aria-label="Chỗ trống cần điền"
                className="inline-block min-w-[112px] mx-1.5 border-b-2 border-[#34D399] align-baseline translate-y-0.5"
              />
            ))}
        </React.Fragment>
      ))}
    </>
  );
}

export function QuizStage({
  deck,
  words,
  seenContexts,
  canManage = false,
  homeResetSignal = 0,
  autoStartWordIds,
  onClearAutoStart,
  onActiveQuestionChange,
  onRecordAnswer,
  onSessionComplete,
  onOpenLibrary,
  onOpenUpload,
}: QuizStageProps) {
  const [mode, setMode] = useState<QuizMode>('mixed');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(loadSavedDifficulty);
  const [questionCount, setQuestionCount] = useState<number>(8);
  const [focusStrategy, setFocusStrategy] = useState<'weak_first' | 'random_all'>('weak_first');
  const [timerPreset, setTimerPreset] = useState<TimerPreset>('standard');

  function handleSelectDifficulty(next: DifficultyLevel) {
    setDifficulty(next);
    try {
      localStorage.setItem(DIFFICULTY_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }

  const [phase, setPhase] = useState<'setup' | 'active' | 'summary'>('setup');
  const [isGenerating, setIsGenerating] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentScenarioIds, setCurrentScenarioIds] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [typedValue, setTypedValue] = useState('');
  const [hintLevel, setHintLevel] = useState(0);
  const [answeredResult, setAnsweredResult] = useState<QuizAnswerResult | null>(null);
  const [results, setResults] = useState<QuizAnswerResult[]>([]);

  const [questionDurationMs, setQuestionDurationMs] = useState<number | null>(null);
  const [timeLeftMs, setTimeLeftMs] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const questionStartRef = useRef<number>(Date.now());
  const answeredGuardRef = useRef<boolean>(false);
  const generateReqIdRef = useRef<number>(0);
  const speechReady = isSpeechSupported();

  // Reset to setup when user switches decks or clicks LexiContext logo to go home
  useEffect(() => {
    generateReqIdRef.current += 1;
    setIsGenerating(false);
    stopSpeaking();
    answeredGuardRef.current = false;
    setPhase('setup');
    setQuestions([]);
    setResults([]);
    setAnsweredResult(null);
    setSelectedOption(null);
    setTypedValue('');
    setHintLevel(0);
    setQuestionDurationMs(null);
    setTimeLeftMs(null);
  }, [deck?.id, homeResetSignal]);

  // Auto-start when triggered from Progress view or Quick Review rail
  useEffect(() => {
    if (autoStartWordIds && autoStartWordIds.length > 0 && deck && words.length > 0) {
      startNewSession(autoStartWordIds);
      onClearAutoStart?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartWordIds]);

  const currentQuestion = questions[currentIndex] ?? null;

  // Keep Gemini AI assistant synced with the active question on screen
  useEffect(() => {
    if (!onActiveQuestionChange) return;
    if (phase === 'active' && currentQuestion) {
      onActiveQuestionChange({
        questionId: currentQuestion.id,
        questionType: currentQuestion.questionType,
        contextDomain: currentQuestion.contextDomain,
        promptTitle: currentQuestion.promptTitle,
        contextSentence: currentQuestion.contextSentence,
        contextSecondary: currentQuestion.contextSecondary,
        options: currentQuestion.options,
        answered: Boolean(answeredResult),
        targetTerm: currentQuestion.targetTerm,
        targetMeaning: currentQuestion.targetMeaning,
        correctAnswer: currentQuestion.correctAnswer,
        fullEnglishSentence: currentQuestion.fullEnglishSentence,
        explanation: currentQuestion.explanation,
      });
    } else {
      onActiveQuestionChange(null);
    }
  }, [phase, currentQuestion, answeredResult, onActiveQuestionChange]);

  useEffect(() => {
    return () => {
      onActiveQuestionChange?.(null);
    };
  }, [onActiveQuestionChange]);

  // Per-question countdown timer
  useEffect(() => {
    if (phase !== 'active' || !currentQuestion || answeredResult) {
      return;
    }

    const startTime = Date.now();
    questionStartRef.current = startTime;
    answeredGuardRef.current = false;

    const limitSec = getQuestionTimeLimitSec(currentQuestion, timerPreset);
    if (limitSec === null) {
      setQuestionDurationMs(null);
      setTimeLeftMs(null);
      return;
    }

    const durationMs = limitSec * 1000;
    const deadline = startTime + durationMs;
    setQuestionDurationMs(durationMs);
    setTimeLeftMs(durationMs);

    const intervalId = window.setInterval(() => {
      const remaining = Math.max(0, deadline - Date.now());
      setTimeLeftMs(remaining);
      if (remaining <= 0) {
        window.clearInterval(intervalId);
        if (!answeredGuardRef.current) {
          answeredGuardRef.current = true;
          const timeoutResult: QuizAnswerResult = {
            question: currentQuestion,
            userAnswer: '',
            isCorrect: false,
            timedOut: true,
            responseTimeMs: durationMs,
          };
          setAnsweredResult(timeoutResult);
          setResults((prev) => [...prev, timeoutResult]);
          onRecordAnswer(currentQuestion.wordId, false);
        }
      }
    }, 50);

    return () => {
      window.clearInterval(intervalId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, questions, currentIndex, answeredResult, timerPreset]);

  useEffect(() => {
    if (phase === 'active' && currentQuestion?.questionType === 'typing_context' && !answeredResult) {
      inputRef.current?.focus();
    }
  }, [phase, currentIndex, currentQuestion?.questionType, answeredResult]);

  // Keyboard shortcuts: 1-4 to pick MCQ, Enter to proceed
  useEffect(() => {
    if (phase !== 'active' || !currentQuestion) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (!answeredResult && currentQuestion.questionType !== 'typing_context') {
        const num = Number(e.key);
        if (num >= 1 && num <= currentQuestion.options.length) {
          e.preventDefault();
          handleSelectOption(currentQuestion.options[num - 1]);
        }
      } else if (answeredResult && e.key === 'Enter') {
        e.preventDefault();
        handleNextQuestion();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, currentQuestion, answeredResult, currentIndex, questions.length, results]);

  const activeModeInfo = useMemo(
    () => MODE_OPTIONS.find((m) => m.value === mode) ?? MODE_OPTIONS[0],
    [mode],
  );

  const masteredCount = useMemo(() => words.filter((w) => w.mastery >= 4).length, [words]);

  async function startNewSession(pinnedIds?: string[] | null) {
    if (!deck || words.length === 0 || isGenerating) return;
    const reqId = ++generateReqIdRef.current;

    stopSpeaking();
    setIsGenerating(true);
    setAnsweredResult(null);
    setSelectedOption(null);
    setTypedValue('');
    setHintLevel(0);
    setCurrentIndex(0);
    setResults([]);

    const chosenWords = selectTargetWords(words, questionCount, focusStrategy, pinnedIds);

    const serializeWord = (w: VocabWord) => {
      const pos = resolvePartOfSpeech(w);
      return {
        id: w.id,
        term: w.term,
        ipa: w.ipa,
        meaning: w.meaning,
        kind: w.kind,
        exampleNote: w.exampleNote || '',
        posCode: pos?.code || '',
        posLabel: pos?.label || (w.kind === 'phrase' ? 'Cụm động từ / hành động' : ''),
      };
    };

    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 18000);

      const response = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          deckTitle: deck.title,
          allWords: words.slice(0, 60).map(serializeWord),
          targetWords: chosenWords.map(serializeWord),
          mode,
          difficulty,
          avoidContexts: seenContexts.slice(-12),
          sessionNonce: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        }),
      });
      window.clearTimeout(timeoutId);

      if (reqId !== generateReqIdRef.current) return;

      if (response.ok) {
        const payload = (await response.json()) as { questions?: QuizQuestion[] };
        const aiQuestions = Array.isArray(payload.questions)
          ? payload.questions.map((q) => ({
              ...q,
              difficulty: q.difficulty || difficulty,
            }))
          : [];

        if (aiQuestions.length > 0) {
          // If AI dropped any word due to strict validation, top up seamlessly with local engine
          const coveredIds = new Set(aiQuestions.map((q) => q.wordId));
          const missingWords = chosenWords.filter((w) => !coveredIds.has(w.id));
          let finalQuestions = aiQuestions;
          let scenarioIdsUsed = aiQuestions.map((q) => q.contextDomain);

          if (missingWords.length > 0) {
            const topUp = generateLocalContextualQuiz({
              allWords: words,
              targetWords: missingWords,
              mode,
              difficulty,
              seenContexts,
            });
            finalQuestions = [...aiQuestions, ...topUp.questions];
            scenarioIdsUsed = [...scenarioIdsUsed, ...topUp.scenarioIdsUsed];
          }

          setQuestions(finalQuestions);
          setCurrentScenarioIds(scenarioIdsUsed);
          setPhase('active');
          return;
        }
      }
    } catch {
      // Offline or API error — fall through cleanly to zero-ambiguity local engine
    } finally {
      if (reqId === generateReqIdRef.current) {
        setIsGenerating(false);
      }
    }

    if (reqId !== generateReqIdRef.current) return;

    const { questions: generated, scenarioIdsUsed } = generateLocalContextualQuiz({
      allWords: words,
      targetWords: chosenWords,
      mode,
      difficulty,
      seenContexts,
    });

    setQuestions(generated);
    setCurrentScenarioIds(scenarioIdsUsed);
    setPhase('active');
  }

  const activeDifficultyInfo = useMemo(() => getDifficultyMeta(difficulty), [difficulty]);

  const activeTimerInfo = useMemo(
    () => TIMER_PRESETS.find((t) => t.value === timerPreset) ?? TIMER_PRESETS[0],
    [timerPreset],
  );

  function commitAnswer(userAnswer: string, isCorrect: boolean) {
    if (!currentQuestion || answeredResult || answeredGuardRef.current) return;
    answeredGuardRef.current = true;
    const elapsedMs = Math.max(100, Date.now() - questionStartRef.current);
    const result: QuizAnswerResult = {
      question: currentQuestion,
      userAnswer,
      isCorrect,
      timedOut: false,
      responseTimeMs: elapsedMs,
    };
    setAnsweredResult(result);
    setResults((prev) => [...prev, result]);
    onRecordAnswer(currentQuestion.wordId, isCorrect);
  }

  function handleSelectOption(option: string) {
    if (!currentQuestion || answeredResult) return;
    setSelectedOption(option);
    const isCorrect =
      normalizeAnswer(option) === normalizeAnswer(currentQuestion.correctAnswer);
    commitAnswer(option, isCorrect);
  }

  function handleSubmitTyped(e: React.FormEvent) {
    e.preventDefault();
    if (!currentQuestion || answeredResult || !typedValue.trim()) return;
    const isCorrect = checkTypedMatch(typedValue, currentQuestion);
    commitAnswer(typedValue.trim(), isCorrect);
  }

  function handleNextQuestion() {
    stopSpeaking();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setTypedValue('');
      setHintLevel(0);
      setAnsweredResult(null);
    } else {
      const domainsUsed = Array.from(
        new Set(results.map((r) => r.question.contextDomain).filter(Boolean)),
      );
      onSessionComplete({
        mode,
        results,
        domainsUsed,
        newContextSnippets: currentScenarioIds,
      });
      setPhase('summary');
    }
  }

  function buildTypingHint(answer: string, level: number): string {
    const tokens = answer.split(' ');
    if (level <= 1) {
      return tokens
        .map((t) => (t.length <= 2 ? t : `${t[0]}${'_'.repeat(Math.max(2, t.length - 1))}`))
        .join(' ');
    }
    return tokens
      .map((t) =>
        t.length <= 3
          ? t
          : `${t.slice(0, Math.ceil(t.length / 2))}${'_'.repeat(Math.floor(t.length / 2))}`,
      )
      .join(' ');
  }

  if (!deck || words.length === 0) {
    return (
      <section className="deku-panel rounded-2xl p-8 md:p-10">
        <h1 className="text-2xl font-semibold text-[#F0FDFA] mb-2">Chưa có từ vựng để luyện tập</h1>
        <p className="text-sm text-[#9AD1C7] mb-6 max-w-xl leading-relaxed">
          {canManage
            ? 'Hãy tải lên ảnh chụp danh sách từ vựng hoặc dán danh sách từ mới để bắt đầu tạo các bài tập bối cảnh đa dạng.'
            : 'Hãy chọn một bộ từ vựng ở danh sách bên phải để bắt đầu luyện tập.'}
        </p>
        {canManage && (
          <button
            type="button"
            onClick={onOpenUpload}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#059669] hover:bg-[#10B981] rounded-xl shadow-[0_3px_0_0_#042F25] active:translate-y-0.5 transition-all whitespace-nowrap cursor-pointer"
          >
            Thêm bộ từ đầu tiên
          </button>
        )}
      </section>
    );
  }

  // --- SETUP STAGE ---
  if (phase === 'setup') {
    return (
      <section className="deku-panel rounded-2xl p-4 sm:p-6 md:p-8">
        <div className="pb-5 sm:pb-6 border-b border-[#184B43] space-y-3">
          {/* Full-width top meta & headline */}
          <div className="w-full">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#7DB8AD] mb-2">
              <span className="text-[#34D399] font-medium">Bộ từ đang học</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-data">{words.length} mục từ</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-data">{masteredCount}/{words.length} đã thuộc</span>
            </div>
            <SmartHeading
              as="h1"
              text={deck.title}
              className="w-full text-[22px] sm:text-2xl md:text-3xl leading-[1.22] font-semibold text-[#F0FDFA] tracking-tight"
            />
          </div>

          {/* 2-column parallel row: description on left, cat buddy on right */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
            <div className="min-w-0 flex-1">
              {deck.description && (
                <p className="text-sm text-[#9AD1C7] leading-relaxed">
                  {deck.description}
                </p>
              )}
            </div>

            <div className="shrink-0">
              <HeaderChibiBuddy deckTitle={deck.title} />
            </div>
          </div>
        </div>

        <div className="mt-5 sm:mt-6 space-y-5 sm:space-y-6">
          {/* Mode selector — full-width balanced grid on mobile, crisp single row on desktop */}
          <div>
            <label className="block text-sm font-medium text-[#DCF5F0] mb-2">
              Hình thức luyện tập
            </label>
            <div className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 bg-[#071B18] rounded-xl w-full sm:w-auto max-w-full">
              {MODE_OPTIONS.map((opt) => {
                const active = mode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setMode(opt.value)}
                    className={`flex-auto min-w-[calc(33%-4px)] sm:flex-none sm:min-w-0 inline-flex items-center justify-center px-2 sm:px-3.5 py-2 sm:py-1.5 text-[11.5px] sm:text-xs font-medium rounded-lg transition-all whitespace-nowrap leading-none text-center cursor-pointer ${
                      active
                        ? 'bg-[#0F322D] text-[#F0FDFA] font-semibold shadow-[0_1px_3px_rgba(68,53,39,0.08)]'
                        : 'text-[#9AD1C7] opacity-50 hover:opacity-90 hover:text-[#F0FDFA]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#7DB8AD] mt-2 leading-relaxed">{activeModeInfo.summary}</p>
          </div>

          {/* CEFR Context Difficulty Selector (Easy A1-A2 / Medium B1-B2 / Hard C1-C2) */}
          <div className="pt-1">
            <span className="block text-sm font-medium text-[#DCF5F0] mb-2">
              Cấp độ ngữ cảnh
            </span>
            <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 bg-[#071B18] rounded-xl w-full sm:w-auto">
              {DIFFICULTY_OPTIONS.map((opt) => {
                const active = difficulty === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelectDifficulty(opt.value)}
                    className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-3.5 py-2 sm:py-1.5 text-[11.5px] sm:text-xs font-medium rounded-lg transition-all whitespace-nowrap leading-none text-center cursor-pointer ${
                      active
                        ? 'bg-[#0F322D] text-[#F0FDFA] font-semibold shadow-[0_1px_3px_rgba(68,53,39,0.08)]'
                        : 'text-[#9AD1C7] opacity-50 hover:opacity-90 hover:text-[#F0FDFA]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span className="font-mono-data text-[10.5px] opacity-75">{opt.cefr}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#7DB8AD] mt-2 leading-relaxed">
              {activeDifficultyInfo.summary}
            </p>
          </div>

          {/* Count & Focus row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 pt-1">
            <div>
              <span className="block text-sm font-medium text-[#DCF5F0] mb-2">Số câu mỗi vòng</span>
              <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 bg-[#071B18] rounded-xl w-full sm:w-auto">
                {[5, 8, 10].map((num) => {
                  const capped = Math.min(num, words.length);
                  const active = questionCount === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setQuestionCount(num)}
                      className={`inline-flex items-center justify-center px-2.5 sm:px-3.5 py-2 sm:py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap leading-none text-center font-mono-data cursor-pointer ${
                        active
                          ? 'bg-[#0F322D] text-[#F0FDFA] font-semibold shadow-[0_1px_3px_rgba(68,53,39,0.08)]'
                          : 'text-[#9AD1C7] opacity-50 hover:opacity-90 hover:text-[#F0FDFA]'
                      }`}
                    >
                      {capped} câu
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-[#DCF5F0] mb-2">Thứ tự ưu tiên từ</span>
              <div className="grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 bg-[#071B18] rounded-xl w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setFocusStrategy('weak_first')}
                  className={`inline-flex items-center justify-center px-2 sm:px-3.5 py-2 sm:py-1.5 text-[11.5px] sm:text-xs font-medium rounded-lg transition-all whitespace-nowrap leading-none text-center cursor-pointer ${
                    focusStrategy === 'weak_first'
                      ? 'bg-[#0F322D] text-[#F0FDFA] font-semibold shadow-[0_1px_3px_rgba(68,53,39,0.08)]'
                      : 'text-[#9AD1C7] opacity-50 hover:opacity-90 hover:text-[#F0FDFA]'
                  }`}
                >
                  Ưu tiên chưa thuộc
                </button>
                <button
                  type="button"
                  onClick={() => setFocusStrategy('random_all')}
                  className={`inline-flex items-center justify-center px-2 sm:px-3.5 py-2 sm:py-1.5 text-[11.5px] sm:text-xs font-medium rounded-lg transition-all whitespace-nowrap leading-none text-center cursor-pointer ${
                    focusStrategy === 'random_all'
                      ? 'bg-[#0F322D] text-[#F0FDFA] font-semibold shadow-[0_1px_3px_rgba(68,53,39,0.08)]'
                      : 'text-[#9AD1C7] opacity-50 hover:opacity-90 hover:text-[#F0FDFA]'
                  }`}
                >
                  Trộn ngẫu nhiên
                </button>
              </div>
            </div>
          </div>

          {/* Per-question timer selector */}
          <div className="pt-1">
            <span className="block text-sm font-medium text-[#DCF5F0] mb-2">
              Giới hạn thời gian mỗi câu
            </span>
            <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 bg-[#071B18] rounded-xl w-full sm:w-auto">
              {TIMER_PRESETS.map((preset) => {
                const active = timerPreset === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setTimerPreset(preset.value)}
                    className={`inline-flex items-center justify-center px-1.5 sm:px-3.5 py-2 sm:py-1.5 text-[11.5px] sm:text-xs font-medium rounded-lg transition-all whitespace-nowrap leading-none text-center cursor-pointer ${
                      active
                        ? 'bg-[#0F322D] text-[#F0FDFA] font-semibold shadow-[0_1px_3px_rgba(68,53,39,0.08)]'
                        : 'text-[#9AD1C7] opacity-50 hover:opacity-90 hover:text-[#F0FDFA]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#7DB8AD] mt-2 leading-relaxed">{activeTimerInfo.hint}</p>
          </div>

          {/* Primary Action */}
          <div className="pt-5 border-t border-[#184B43] flex items-center justify-start">
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => startNewSession()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] text-sm font-semibold text-white bg-[#059669] hover:bg-[#10B981] disabled:bg-[#059669]/75 rounded-xl shadow-[0_3px_0_0_#042F25] active:translate-y-0.5 transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-wait"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Đang biên soạn ngữ cảnh chuẩn...
                </>
              ) : (
                <>
                  <Shuffle className="w-4 h-4" />
                  Sinh bài tập ngữ cảnh mới
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    );
  }

  // --- SUMMARY STAGE ---
  if (phase === 'summary') {
    const correctCount = results.filter((r) => r.isCorrect).length;
    const accuracy = results.length > 0 ? Math.round((correctCount / results.length) * 100) : 0;
    const missedItems = results.filter((r) => !r.isCorrect);
    const timedOutCount = results.filter((r) => r.timedOut).length;
    const timedResults = results.filter((r) => typeof r.responseTimeMs === 'number');
    const avgResponseSec =
      timedResults.length > 0
        ? (
            timedResults.reduce((sum, r) => sum + (r.responseTimeMs ?? 0), 0) /
            timedResults.length /
            1000
          ).toFixed(1)
        : null;
    const uniqueDomains = Array.from(
      new Set(results.map((r) => r.question.contextDomain).filter(Boolean)),
    );

    return (
      <section className="deku-panel rounded-2xl p-4 sm:p-6 md:p-8">
        <div className="pb-5 sm:pb-6 border-b border-[#184B43]">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#7DB8AD] mb-1.5">
            <span>Hoàn thành vòng luyện tập</span>
            <span aria-hidden="true">·</span>
            <span>{deck.title}</span>
            <span aria-hidden="true">·</span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-medium ${activeDifficultyInfo.badgeClass}`}
            >
              {activeDifficultyInfo.label} · {activeDifficultyInfo.cefr}
            </span>
            {avgResponseSec && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-data text-[#9AD1C7]">
                  Tốc độ TB {avgResponseSec}s/câu
                </span>
              </>
            )}
            {timedOutCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-data text-rose-400">{timedOutCount} câu hết giờ</span>
              </>
            )}
          </div>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
            <h2 className="text-2xl md:text-3xl font-semibold text-[#F0FDFA]">
              Đúng <span className="font-mono-data text-[#34D399]">{correctCount}/{results.length}</span> câu ({accuracy}%)
            </h2>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={onOpenLibrary}
                className="px-4 py-2.5 sm:py-2 text-sm font-medium text-[#BFE6DF] hover:text-[#F0FDFA] border border-[#23695D] hover:border-[#2A776A] rounded-xl transition-colors whitespace-nowrap text-center cursor-pointer"
              >
                Xem bộ từ
              </button>
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => startNewSession()}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#059669] hover:bg-[#10B981] disabled:bg-[#059669]/75 rounded-xl shadow-[0_3px_0_0_#042F25] active:translate-y-0.5 transition-all whitespace-nowrap cursor-pointer disabled:cursor-wait"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang tạo ngữ cảnh mới...
                  </>
                ) : (
                  <>
                    <Shuffle className="w-4 h-4" />
                    Làm vòng mới (đổi ngữ cảnh)
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Context domains covered */}
        {uniqueDomains.length > 0 && (
          <div className="py-5 border-b border-[#184B43]">
            <h3 className="text-xs font-semibold text-[#7DB8AD] mb-2">
              Các bối cảnh thực tế vừa luyện ({uniqueDomains.length})
            </h3>
            <p className="text-sm text-[#BFE6DF] leading-relaxed">
              {uniqueDomains.join('  ·  ')}
            </p>
          </div>
        )}

        {/* Missed words review */}
        {missedItems.length > 0 ? (
          <div className="pt-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="text-base font-semibold text-[#F0FDFA]">
                Từ cần ghi nhớ kỹ hơn ({missedItems.length})
              </h3>
              <button
                type="button"
                disabled={isGenerating}
                onClick={() =>
                  startNewSession(missedItems.map((m) => m.question.wordId))
                }
                className="text-xs font-semibold text-[#2DD4BF] hover:text-[#5EEAD4] disabled:opacity-50 underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                {isGenerating
                  ? 'Đang tạo ngữ cảnh ôn tập...'
                  : `Luyện lại riêng ${missedItems.length} từ này trong bối cảnh khác`}
              </button>
            </div>

            <div className="divide-y divide-[#184B43]">
              {missedItems.map((item) => (
                <div key={item.question.id} className="py-4 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-semibold text-[#F0FDFA]">
                        {item.question.targetTerm}
                      </span>
                      {item.question.targetIpa && (
                        <span className="text-xs font-mono-data text-[#7DB8AD]">
                          {item.question.targetIpa}
                        </span>
                      )}
                      <span className="text-sm text-[#9AD1C7]">— {item.question.targetMeaning}</span>
                      {item.timedOut && (
                        <span className="text-xs font-medium text-rose-400">· Hết giờ</span>
                      )}
                    </div>
                    <p className="text-xs text-[#9AD1C7]">
                      Câu hoàn chỉnh:{' '}
                      <span className="text-[#F0FDFA]">{item.question.fullEnglishSentence}</span>
                    </p>
                    <p className="text-xs text-[#7DB8AD]">{item.question.explanation}</p>
                  </div>
                  {speechReady && (
                    <button
                      type="button"
                      onClick={() => speakEnglish(item.question.fullEnglishSentence)}
                      title="Nghe câu ví dụ"
                      className="p-2 text-[#7DB8AD] hover:text-[#2DD4BF] rounded-lg hover:bg-[#0B2723] transition-colors shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="pt-6 flex items-center gap-3 text-emerald-200">
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
            <p className="text-sm">
              Xuất sắc — bạn trả lời chính xác toàn bộ các tình huống mới ở vòng này!
            </p>
          </div>
        )}
      </section>
    );
  }

  // --- ACTIVE QUIZ STAGE ---
  if (!currentQuestion) return null;

  const progressPct = Math.round(((currentIndex + (answeredResult ? 1 : 0)) / questions.length) * 100);
  const timerEnabled = questionDurationMs !== null && timeLeftMs !== null;
  const timerRatio =
    timerEnabled && questionDurationMs > 0
      ? Math.max(0, Math.min(1, timeLeftMs / questionDurationMs))
      : 0;
  const remainingSec = timerEnabled ? Math.ceil(timeLeftMs / 1000) : null;
  const isFinalCountdown = timerEnabled && !answeredResult && timeLeftMs <= 5000 && timeLeftMs > 0;
  const isWarning =
    timerEnabled && !answeredResult && timeLeftMs > 5000 && timeLeftMs <= 8000;

  let currentStreak = 0;
  for (let i = results.length - 1; i >= 0; i--) {
    if (results[i].isCorrect) currentStreak++;
    else break;
  }

  const timerBarColor =
    isFinalCountdown || timerRatio <= 0.25
      ? 'bg-gradient-to-r from-rose-600 via-rose-500 to-orange-500 shadow-[0_0_12px_rgba(225,29,72,0.45)]'
      : isWarning || timerRatio <= 0.42
      ? 'bg-gradient-to-r from-amber-500 to-amber-400'
      : 'bg-gradient-to-r from-[#059669] to-[#2DD4BF]';

  const cardTensionClass = answeredResult?.timedOut
    ? 'border-rose-400/55 ring-2 ring-rose-500/20 animate-answer-shake'
    : isFinalCountdown
    ? 'border-rose-400/55 ring-2 ring-rose-500/25 shadow-[0_8px_28px_-8px_rgba(225,29,72,0.22)]'
    : isWarning
    ? 'border-amber-300 shadow-[0_4px_20px_-6px_rgba(217,119,6,0.14)]'
    : 'border-[#1E5B50] shadow-[0_2px_12px_-4px_rgba(68,53,39,0.06)]';

  const formattedLiveCountdown =
    !timerEnabled
      ? ''
      : isFinalCountdown
      ? `${(timeLeftMs / 1000).toFixed(1)}s`
      : `${remainingSec}s`;

  const isFastAnswer =
    answeredResult?.isCorrect &&
    questionDurationMs !== null &&
    typeof answeredResult.responseTimeMs === 'number' &&
    answeredResult.responseTimeMs <= questionDurationMs * 0.45;

  return (
    <section
      className={`bg-[#0F322D] border rounded-2xl overflow-hidden transition-[border-color,box-shadow] duration-200 ${cardTensionClass}`}
    >
      {/* Prominent Dramatic Countdown Bar */}
      <div className="h-3.5 bg-[#071B18] w-full relative overflow-hidden">
        {timerEnabled ? (
          <div
            className={`h-full transition-[width,background-color] duration-75 ease-linear ${
              answeredResult
                ? answeredResult.isCorrect
                  ? 'bg-emerald-500/150'
                  : 'bg-rose-500/150'
                : `${timerBarColor} ${isFinalCountdown ? 'animate-timer-bar-pulse' : ''}`
            }`}
            style={{ width: `${Math.max(0, Math.min(100, timerRatio * 100))}%` }}
          />
        ) : (
          <div
            className="h-full bg-[#059669] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        )}
      </div>

      <div className="p-4 sm:p-6 md:p-8">
        {/* Quiz Header with Hero Countdown Readout */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 sm:pb-5 mb-5 sm:mb-6 border-b border-[#184B43]">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#7DB8AD]">
              <span className="font-mono-data font-semibold text-[#F0FDFA]">
                Câu {currentIndex + 1}/{questions.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{FORMAT_LABELS[currentQuestion.questionType]}</span>
              <span aria-hidden="true">·</span>
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-medium ${
                  getDifficultyMeta(currentQuestion.difficulty).badgeClass
                }`}
              >
                {getDifficultyMeta(currentQuestion.difficulty).label} ·{' '}
                {getDifficultyMeta(currentQuestion.difficulty).cefr}
              </span>
              {currentStreak >= 2 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-medium text-amber-300">
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                    Chuỗi {currentStreak}
                  </span>
                </>
              )}
            </div>
            <div className="text-xs text-[#9AD1C7]">
              Bối cảnh: <span className="font-medium text-[#DCF5F0]">{currentQuestion.contextDomain}</span>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
            {timerEnabled && (
              <div className="flex items-center gap-2.5" aria-live="polite">
                {isFinalCountdown && (
                  <span className="text-xs font-semibold text-rose-400">
                    Nhanh tay!
                  </span>
                )}
                <div
                  className={`inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-xl border transition-colors ${
                    answeredResult?.timedOut
                      ? 'bg-rose-500/15 border-rose-400/40 text-rose-300'
                      : answeredResult
                      ? answeredResult.isCorrect
                        ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                        : 'bg-[#0A2420] border-[#1E5B50] text-[#9AD1C7]'
                      : isFinalCountdown
                      ? 'bg-rose-500/15 border-rose-400/55 text-rose-400 animate-timer-heartbeat'
                      : isWarning
                      ? 'bg-amber-500/15 border-amber-400/35 text-amber-300'
                      : 'bg-[#123E37] border-[#2DD4BF]/35 text-[#34D399]'
                  }`}
                >
                  <Clock className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                  <span className="font-mono-data text-xl sm:text-[26px] font-bold leading-none tabular-nums min-w-[3rem] sm:min-w-[3.4rem] text-center">
                    {answeredResult?.timedOut
                      ? '0.0s'
                      : answeredResult && typeof answeredResult.responseTimeMs === 'number'
                      ? `${(answeredResult.responseTimeMs / 1000).toFixed(1)}s`
                      : formattedLiveCountdown}
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setPhase('setup');
              }}
              className="inline-flex items-center gap-1.5 text-xs text-[#7DB8AD] hover:text-[#F0FDFA] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Đổi chế độ
            </button>
          </div>
        </div>

        <div className="mb-7">
          <p className="text-sm font-medium text-[#34D399] mb-2">{currentQuestion.promptTitle}</p>
          <div className="text-lg md:text-[22px] text-[#F0FDFA] font-medium leading-relaxed whitespace-pre-line">
            {currentQuestion.questionType === 'context_cloze' ||
            currentQuestion.questionType === 'typing_context'
              ? renderSentenceWithBlank(
                  currentQuestion.contextSentence,
                  answeredResult ? currentQuestion.correctAnswer : undefined,
                  answeredResult?.isCorrect,
                )
              : currentQuestion.contextSentence}
          </div>

          {currentQuestion.contextSecondary && (
            <p className="mt-3 text-sm text-[#9AD1C7] leading-relaxed">
              {currentQuestion.contextSecondary}
            </p>
          )}
        </div>

        {currentQuestion.questionType !== 'typing_context' ? (
          <div className="space-y-3">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedOption === opt;
              const isRightOption =
                normalizeAnswer(opt) === normalizeAnswer(currentQuestion.correctAnswer);

              let rowClass =
                'border-[#226459] bg-[#0F322D] hover:border-[#2DD4BF]/60 hover:bg-[#123E37]/45 hover:-translate-y-0.5 text-[#DCF5F0] shadow-[0_1px_0_0_#ECE6DC]';
              let keyClass = 'bg-[#071B18] text-[#7DB8AD] border-[#226459]';

              if (answeredResult) {
                if (isRightOption) {
                  rowClass =
                    'border-emerald-500 bg-emerald-500/150/15 text-emerald-950 animate-answer-pop';
                  keyClass = 'bg-emerald-600 text-white border-emerald-600';
                } else if (isSelected && !isRightOption) {
                  rowClass =
                    'border-rose-400 bg-rose-500/15/75 text-rose-950 animate-answer-shake';
                  keyClass = 'bg-rose-500/150 text-white border-rose-500';
                } else {
                  rowClass = 'border-[#184B43] bg-[#0A2420]/50 text-[#639F94] opacity-75';
                  keyClass = 'bg-transparent text-[#639F94] border-[#216055]';
                }
              }

              return (
                <button
                  key={`${currentQuestion.id}_opt_${idx}`}
                  type="button"
                  disabled={Boolean(answeredResult)}
                  onClick={() => handleSelectOption(opt)}
                  className={`w-full text-left min-h-[56px] px-4 py-3.5 rounded-xl border transition-all duration-150 flex items-center justify-between gap-4 cursor-pointer disabled:cursor-default ${rowClass}`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`font-mono-data text-xs font-semibold w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors ${keyClass}`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-sm md:text-[15px] font-medium leading-snug">{opt}</span>
                  </div>

                  {answeredResult && isRightOption && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 shrink-0 whitespace-nowrap">
                      <CheckCircle2 className="w-4 h-4" />
                      Đáp án đúng
                    </span>
                  )}
                  {answeredResult && isSelected && !isRightOption && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-300 shrink-0 whitespace-nowrap">
                      <XCircle className="w-4 h-4" />
                      Bạn chọn
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <form onSubmit={handleSubmitTyped} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                ref={inputRef}
                type="text"
                value={typedValue}
                disabled={Boolean(answeredResult)}
                onChange={(e) => setTypedValue(e.target.value)}
                placeholder="Nhập từ hoặc cụm tiếng Anh khớp với chỗ trống..."
                className="flex-1 min-h-[48px] px-4 py-2.5 text-sm md:text-base text-[#F0FDFA] bg-[#0F322D] border border-[#DCD5C9] rounded-xl focus:outline-none focus:border-[#2DD4BF] focus:ring-2 focus:ring-[#059669]/15 disabled:bg-[#0A2420]"
              />
              {!answeredResult && (
                <button
                  type="submit"
                  disabled={!typedValue.trim()}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#059669] hover:bg-[#10B981] disabled:bg-slate-300 rounded-xl shadow-[0_3px_0_0_#042F25] disabled:shadow-none active:translate-y-0.5 transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                >
                  Kiểm tra
                </button>
              )}
            </div>

            {!answeredResult && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setHintLevel((h) => Math.min(2, h + 1))}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9AD1C7] hover:text-[#34D399] transition-colors cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  {hintLevel === 0
                    ? 'Xem gợi ý chữ cái đầu'
                    : hintLevel === 1
                    ? 'Xem thêm gợi ý'
                    : 'Đã hiện gợi ý tối đa'}
                </button>
                {hintLevel > 0 && (
                  <span className="font-mono-data text-xs text-[#BFE6DF] bg-[#071B18] px-2.5 py-1 rounded-md">
                    {buildTypingHint(currentQuestion.correctAnswer, hintLevel)}
                  </span>
                )}
              </div>
            )}
          </form>
        )}

        {answeredResult && (
          <div className="mt-7 pt-6 border-t border-[#184B43] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className={`inline-flex items-center gap-2 text-sm font-semibold ${
                  answeredResult.isCorrect ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {answeredResult.isCorrect ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {isFastAnswer ? 'Chính xác siêu tốc' : 'Chính xác'}
                      {typeof answeredResult.responseTimeMs === 'number'
                        ? ` trong ${(answeredResult.responseTimeMs / 1000).toFixed(1)}s`
                        : ''}{' '}
                      — bạn hiểu đúng ngữ cảnh này!
                    </span>
                  </>
                ) : answeredResult.timedOut ? (
                  <>
                    <Clock className="w-4 h-4" />
                    <span>
                      Hết giờ rồi! · Đáp án chuẩn:{' '}
                      <strong className="text-[#F0FDFA]">{currentQuestion.correctAnswer}</strong>
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" />
                    <span>
                      Chưa đúng · Đáp án chuẩn:{' '}
                      <strong className="text-[#F0FDFA]">{currentQuestion.correctAnswer}</strong>
                    </span>
                  </>
                )}
              </div>

              {speechReady && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakEnglish(currentQuestion.targetTerm, 0.95)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#BFE6DF] hover:text-[#34D399] border border-[#226459] rounded-lg hover:bg-[#0A2420] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Nghe từ
                  </button>
                  <button
                    type="button"
                    onClick={() => speakEnglish(currentQuestion.fullEnglishSentence, 0.95)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#BFE6DF] hover:text-[#34D399] border border-[#226459] rounded-lg hover:bg-[#0A2420] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Nghe cả câu
                  </button>
                  <button
                    type="button"
                    onClick={() => speakEnglish(currentQuestion.fullEnglishSentence, 0.72)}
                    className="px-2 py-1.5 text-xs font-mono-data text-[#9AD1C7] hover:text-[#34D399] border border-[#226459] rounded-lg hover:bg-[#0A2420] transition-colors cursor-pointer whitespace-nowrap"
                    title="Nghe chậm 0.75x"
                  >
                    0.75x
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2 text-sm bg-[#0A2420]/75 border border-[#184B43] rounded-xl p-4">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-semibold text-[#F0FDFA]">{currentQuestion.targetTerm}</span>
                {currentQuestion.targetIpa && (
                  <span className="font-mono-data text-xs text-[#7DB8AD]">
                    {currentQuestion.targetIpa}
                  </span>
                )}
                <span className="text-[#639F94]">·</span>
                <span className="text-[#BFE6DF]">{currentQuestion.targetMeaning}</span>
              </div>

              <div className="pt-1 space-y-1">
                <p className="text-[#F0FDFA] font-medium leading-relaxed">
                  “{currentQuestion.fullEnglishSentence}”
                </p>
                <p className="text-[#9AD1C7] leading-relaxed">
                  {currentQuestion.vietnameseTranslation}
                </p>
              </div>

              {currentQuestion.explanation && (
                <p className="text-xs text-[#7DB8AD] leading-relaxed pt-1">
                  Giải thích: {currentQuestion.explanation}
                </p>
              )}
            </div>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs text-[#639F94] hidden sm:inline">
                Nhấn Enter để chuyển câu
              </span>
              <button
                type="button"
                onClick={handleNextQuestion}
                className="w-full sm:w-auto sm:ml-auto inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 text-sm font-semibold text-white bg-[#059669] hover:bg-[#10B981] rounded-xl shadow-[0_3px_0_0_#042F25] active:translate-y-0.5 transition-all whitespace-nowrap cursor-pointer"
              >
                {currentIndex + 1 < questions.length ? 'Câu tiếp theo' : 'Xem kết quả vòng này'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
