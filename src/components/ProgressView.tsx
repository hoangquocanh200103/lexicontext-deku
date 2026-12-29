import React, { useMemo } from 'react';
import { Shuffle, Volume2 } from 'lucide-react';
import { isSpeechSupported, speakEnglish } from '../lib/speech';
import { CatGrowthJourney } from './CatGrowthJourney';
import { SmartHeading } from './SmartHeading';
import type { EvaluatedStreakSummary } from '../lib/streakStore';
import type { PracticeSessionRecord, QuizMode, VocabDeck, VocabWord } from '../types';

interface ProgressViewProps {
  decks: VocabDeck[];
  activeDeck: VocabDeck | null;
  activeWords: VocabWord[];
  sessions: PracticeSessionRecord[];
  growthPoints: number;
  masteredBuiltinWords: number;
  totalBuiltinWords: number;
  streakSummary: EvaluatedStreakSummary;
  onDismissDemotion: () => void;
  onPracticeWeakWords: (wordIds: string[]) => void;
}

const MODE_LABELS: Record<QuizMode, string> = {
  mixed: 'Hỗn hợp đa dạng',
  context_cloze: 'Điền vào ngữ cảnh',
  scenario_match: 'Tình huống thực tế',
  paraphrase_nuance: 'Sắc thái hội thoại',
  typing_context: 'Tự gõ câu',
};

function formatDate(ms: number): string {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return '';
  }
}

export function ProgressView({
  decks,
  activeDeck,
  activeWords,
  sessions,
  growthPoints,
  masteredBuiltinWords,
  totalBuiltinWords,
  streakSummary,
  onDismissDemotion,
  onPracticeWeakWords,
}: ProgressViewProps) {
  const speechReady = isSpeechSupported();

  const totalWordsAcrossDecks = useMemo(
    () => decks.reduce((sum, d) => sum + d.wordCount, 0),
    [decks],
  );
  const totalMasteredAcrossDecks = useMemo(
    () => decks.reduce((sum, d) => sum + d.masteredCount, 0),
    [decks],
  );
  const learningInActive = useMemo(
    () => activeWords.filter((w) => w.mastery >= 1 && w.mastery < 4).length,
    [activeWords],
  );

  const weakWords = useMemo(() => {
    return [...activeWords]
      .filter((w) => w.mastery < 4)
      .sort((a, b) => {
        if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
        return a.mastery - b.mastery;
      })
      .slice(0, 8);
  }, [activeWords]);

  const uniqueContextCount = useMemo(() => {
    const all = new Set<string>();
    sessions.forEach((s) => s.domainsUsed.forEach((d) => all.add(d)));
    return all.size;
  }, [sessions]);

  return (
    <div className="space-y-6">
      {/* Top Cat Growth Journey & KPI summary */}
      <section className="deku-panel rounded-2xl p-4 sm:p-6 md:p-8 space-y-6">
        <div className="pb-5 border-b border-[#184B43]">
          <SmartHeading
            as="h1"
            text="Tiến độ học tập & Hành trình Deku"
            className="text-[22px] sm:text-2xl md:text-[28px] leading-[1.22] font-semibold text-[#F0FDFA] tracking-tight"
          />
          <p className="text-xs text-[#7DB8AD] mt-1">
            40 cấp độ trưởng thành qua 8 chặng hành trình của Midoriya Izuku — cứ đủ 5 cấp mở khóa chặng mới; chạm Cấp 40 (One For All 100%) khi thuộc trọn vẹn 100% kho từ vựng.
          </p>
        </div>

        <CatGrowthJourney
          growthPoints={growthPoints}
          masteredBuiltinWords={masteredBuiltinWords}
          totalBuiltinWords={totalBuiltinWords}
          streakSummary={streakSummary}
          onDismissDemotion={onDismissDemotion}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#184B43]">
          <div className="pb-4 sm:pb-0 sm:pr-6 border-b sm:border-b-0 sm:border-r border-[#184B43]">
            <div className="text-xs text-[#7DB8AD] mb-1">Tổng từ đã lưu</div>
            <div className="text-3xl font-semibold font-mono-data text-[#F0FDFA]">
              {totalWordsAcrossDecks}
            </div>
            <div className="text-xs text-[#7DB8AD] mt-1">
              Trong {decks.length} bộ từ vựng
            </div>
          </div>

          <div className="pb-4 sm:pb-0 sm:pr-6 border-b sm:border-b-0 sm:border-r border-[#184B43]">
            <div className="text-xs text-[#7DB8AD] mb-1">Đã thành thạo</div>
            <div className="text-3xl font-semibold font-mono-data text-emerald-300">
              {totalMasteredAcrossDecks}
            </div>
            <div className="text-xs text-[#7DB8AD] mt-1">
              {learningInActive > 0
                ? `${learningInActive} từ đang học (1–3/5) · thuộc từ 4/5`
                : 'Đạt mức thuộc 4/5 trở lên'}
            </div>
          </div>

          <div>
            <div className="text-xs text-[#7DB8AD] mb-1">Lượt luyện đa ngữ cảnh</div>
            <div className="text-3xl font-semibold font-mono-data text-[#2DD4BF]">
              {sessions.length}
            </div>
            <div className="text-xs text-[#7DB8AD] mt-1">
              {uniqueContextCount > 0
                ? `Qua ${uniqueContextCount} bối cảnh thực tế khác nhau`
                : 'Chưa hoàn thành vòng luyện nào'}
            </div>
          </div>
        </div>
      </section>

      {/* Weak words needing focus in active deck */}
      {activeDeck && (
        <section className="deku-panel rounded-2xl p-4 sm:p-6 md:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-5">
            <div>
              <h2 className="text-lg font-semibold text-[#F0FDFA]">
                Ưu tiên ôn lại trong “{activeDeck.title}”
              </h2>
              <p className="text-xs text-[#7DB8AD] mt-0.5">
                Xếp theo số lần trả lời sai và mức độ thuộc hiện tại.
              </p>
            </div>
            {weakWords.length > 0 && (
              <button
                type="button"
                onClick={() => onPracticeWeakWords(weakWords.map((w) => w.id))}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-[#10B981] rounded-xl shadow-[0_3px_0_0_#042F25] active:translate-y-0.5 transition-all whitespace-nowrap cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Luyện ngay {weakWords.length} từ này
              </button>
            )}
          </div>

          {weakWords.length === 0 ? (
            <p className="text-sm text-emerald-300">
              Tuyệt vời — bạn đã thuộc toàn bộ từ trong bộ “{activeDeck.title}”!
            </p>
          ) : (
            <div className="divide-y divide-[#184B43]">
              {weakWords.map((word) => (
                <div
                  key={word.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      {speechReady && (
                        <button
                          type="button"
                          onClick={() => speakEnglish(word.term)}
                          className="text-[#639F94] hover:text-[#34D399] cursor-pointer"
                          title="Nghe phát âm"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <span className="text-sm font-semibold text-[#F0FDFA]">{word.term}</span>
                      <span className="text-xs text-[#7DB8AD]">— {word.meaning}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono-data shrink-0">
                    <span className="text-emerald-300">Đúng {word.correctCount}</span>
                    <span className="text-rose-300">Sai {word.wrongCount}</span>
                    <span className="text-[#7DB8AD]">Mức {word.mastery}/5</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Session History */}
      <section className="deku-panel rounded-2xl p-4 sm:p-6 md:p-8">
        <h2 className="text-lg font-semibold text-[#F0FDFA] mb-4">Lịch sử các vòng luyện</h2>

        {sessions.length === 0 ? (
          <p className="text-sm text-[#7DB8AD]">
            Hoàn thành vòng luyện tập đầu tiên để xem lịch sử điểm số và danh sách bối cảnh bạn đã trải qua.
          </p>
        ) : (
          <div className="divide-y divide-[#184B43]">
            {sessions.map((sess) => {
              const pct =
                sess.totalQuestions > 0
                  ? Math.round((sess.correctAnswers / sess.totalQuestions) * 100)
                  : 0;
              return (
                <div key={sess.id} className="py-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-semibold text-[#F0FDFA]">{sess.deckTitle}</span>
                      <span className="text-[#356C63]" aria-hidden="true">·</span>
                      <span className="text-[#9AD1C7]">{MODE_LABELS[sess.mode] || sess.mode}</span>
                      <span className="text-[#356C63]" aria-hidden="true">·</span>
                      <span className="text-xs text-[#7DB8AD] font-mono-data">
                        {formatDate(sess.createdAtMs)}
                      </span>
                    </div>

                    <div className="font-mono-data text-sm font-semibold text-[#F0FDFA]">
                      {sess.correctAnswers}/{sess.totalQuestions}{' '}
                      <span className="text-xs font-normal text-[#7DB8AD]">({pct}%)</span>
                    </div>
                  </div>

                  {sess.domainsUsed.length > 0 && (
                    <p className="text-xs text-[#7DB8AD] leading-relaxed">
                      Bối cảnh: {sess.domainsUsed.join(' · ')}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
