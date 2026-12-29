import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, RotateCcw, SendHorizontal, Sparkles, X } from 'lucide-react';
import type { ActiveStudyQuestionContext, VocabWord } from '../types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

interface GeminiTutorCardProps {
  deckTitle: string;
  words: VocabWord[];
  activeQuestion: ActiveStudyQuestionContext | null;
}

/**
 * Renders lightweight inline bold (**text**) and line breaks safely as React nodes.
 */
function renderFormattedMessage(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <React.Fragment key={lineIdx}>
        {parts.map((part, idx) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
              <strong key={idx} className="font-semibold text-[#F0FDFA]">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

export function GeminiTutorCard({
  deckTitle,
  words,
  activeQuestion,
}: GeminiTutorCardProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!open) return;
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, streaming, open]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const quickPrompts = useMemo(() => {
    if (activeQuestion) {
      if (activeQuestion.answered) {
        return [
          'Giải thích sâu hơn vì sao đáp án này khớp ngữ cảnh?',
          'Cho thêm 1 ví dụ đời thực khác với từ này',
          'Từ này dễ nhầm với từ nào khác?',
        ];
      }
      return [
        'Giải thích giúp mình ngữ cảnh câu này (chưa lộ đáp án)',
        'Dịch tự nhiên đoạn tiếng Anh trên giúp mình',
        'Phân biệt nhanh sắc thái giữa các phương án',
      ];
    }

    return [
      `Phân biệt các từ dễ nhầm trong bộ "${deckTitle}"`,
      'Gợi ý mẹo nhớ nhanh cụm động từ trong bộ này',
      'Đặt 1 đoạn hội thoại ngắn dùng 3 từ của bộ này',
    ];
  }, [activeQuestion, deckTitle]);

  async function sendQuestion(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed || streaming) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const assistantId = `a_${Date.now() + 1}`;
    const historySnapshot = messages
      .filter((m) => !m.isError && m.text.trim().length > 0)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: assistantId, role: 'assistant', text: '' },
    ]);
    setInput('');
    setStreaming(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          history: historySnapshot,
          deckTitle,
          deckWords: words.slice(0, 25).map((w) => ({
            term: w.term,
            meaning: w.meaning,
            ipa: w.ipa,
          })),
          activeQuestion: activeQuestion
            ? {
                contextDomain: activeQuestion.contextDomain,
                promptTitle: activeQuestion.promptTitle,
                contextSentence: activeQuestion.contextSentence,
                contextSecondary: activeQuestion.contextSecondary,
                options: activeQuestion.options,
                answered: activeQuestion.answered,
                targetTerm: activeQuestion.targetTerm,
                targetMeaning: activeQuestion.targetMeaning,
                correctAnswer: activeQuestion.correctAnswer,
                fullEnglishSentence: activeQuestion.fullEnglishSentence,
                explanation: activeQuestion.explanation,
              }
            : null,
        }),
      });

      if (!response.ok) {
        const errPayload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(
          errPayload?.error || `Không thể kết nối tới trợ lý Gemini (HTTP ${response.status}).`,
        );
      }

      const contentType = response.headers.get('content-type') || '';
      if (!response.body || !contentType.includes('text/event-stream')) {
        const data = (await response.json().catch(() => null)) as {
          reply?: string;
          error?: string;
        } | null;
        if (data?.error) throw new Error(data.error);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, text: data?.reply || 'Không có phản hồi.' } : m,
          ),
        );
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const chunks = buffer.split('\n\n');
        buffer = chunks.pop() ?? '';

        for (const chunk of chunks) {
          const line = chunk
            .split('\n')
            .find((l) => l.startsWith('data:'));
          if (!line) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;

          const parsed = JSON.parse(jsonStr) as {
            delta?: string;
            done?: boolean;
            error?: string;
          };

          if (parsed.error) {
            throw new Error(parsed.error);
          }
          if (parsed.delta) {
            accumulated += parsed.delta;
            const snapshot = accumulated;
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, text: snapshot } : m)),
            );
          }
        }
      }

      if (!accumulated.trim()) {
        throw new Error('Gemini chưa trả về nội dung. Bạn thử gửi lại câu hỏi nhé.');
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      const errMsg =
        err instanceof Error ? err.message : 'Không thể kết nối tới trợ lý Gemini lúc này.';
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, text: errMsg, isError: true } : m,
        ),
      );
    } finally {
      setStreaming(false);
      abortControllerRef.current = null;
    }
  }

  function handleClearChat() {
    abortControllerRef.current?.abort();
    setStreaming(false);
    setMessages([]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void sendQuestion(input);
  }

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-3 pointer-events-none">
      {/* Compact Floating Chat Panel with smooth open & close transition */}
      <section
        aria-label="Sổ tay Phân tích · Deku AI"
        aria-hidden={!open}
        className={`w-[calc(100vw-2rem)] sm:w-[368px] max-h-[min(520px,calc(100dvh-6.5rem))] bg-[#0F322D] border border-[#1E5B50] rounded-2xl shadow-[0_18px_44px_-12px_rgba(31,36,45,0.22)] flex flex-col overflow-hidden origin-bottom-right transition-all will-change-transform ${
          open
            ? 'pointer-events-auto opacity-100 scale-100 translate-y-0 duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
            : 'pointer-events-none opacity-0 scale-95 translate-y-3 duration-200 ease-in'
        }`}
      >
          {/* Compact Header */}
          <div className="px-4 py-3 border-b border-[#184B43] bg-[#0A2420]/85 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-xl bg-[#059669] text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-xs sm:text-sm font-semibold text-[#F0FDFA] truncate">
                  Sổ tay Phân tích · Deku AI
                </h2>
                <p className="text-[11px] text-[#7DB8AD] truncate">
                  {activeQuestion ? 'Đang phân tích câu hỏi hiện tại' : `Bộ từ: ${deckTitle}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearChat}
                  title="Làm mới đoạn hội thoại"
                  className="p-1.5 text-[#639F94] hover:text-[#BFE6DF] hover:bg-[#0F322D] rounded-lg transition-colors cursor-pointer"
                  aria-label="Làm mới đoạn hội thoại"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Thu gọn"
                className="p-1.5 text-[#639F94] hover:text-[#BFE6DF] hover:bg-[#0F322D] rounded-lg transition-colors cursor-pointer"
                aria-label="Thu gọn trợ lý Gemini"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-3.5 sm:p-4 flex-1 min-h-0 flex flex-col gap-3 overflow-hidden">
            {/* Live Context Awareness Strip */}
            {activeQuestion && (
              <div className="px-3 py-2 rounded-xl bg-[#123E37] border border-[#2DD4BF]/30 text-[11px] text-[#9AD1C7] leading-relaxed shrink-0">
                <div className="font-medium text-[#34D399] truncate">
                  Ngữ cảnh · {activeQuestion.contextDomain}
                </div>
                <p className="mt-0.5 text-[#9AD1C7] line-clamp-2">
                  “{activeQuestion.contextSentence}”
                </p>
              </div>
            )}

            {/* Conversation Thread OR Quick Starter Prompts */}
            {messages.length === 0 ? (
              <div className="space-y-2 py-1 overflow-y-auto">
                <p className="text-xs text-[#7DB8AD] leading-relaxed">
                  Gặp ngữ cảnh khó hiểu hay cần phân tích sắc thái từ? Hỏi Deku ngay để ghi chú vào sổ tay nhé!
                </p>
                <div className="space-y-1.5 pt-1">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={streaming}
                      onClick={() => void sendQuestion(prompt)}
                      className="w-full text-left px-3 py-2 text-xs text-[#BFE6DF] hover:text-[#34D399] bg-[#0A2420] hover:bg-[#123E37] border border-[#1E5A50] hover:border-[#2DD4BF]/40 rounded-xl transition-colors leading-snug cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div
                ref={scrollContainerRef}
                className="flex-1 min-h-[170px] space-y-2.5 overflow-y-auto pr-1"
              >
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[90%] rounded-xl px-3 py-2 text-xs leading-relaxed break-words ${
                          isUser
                            ? 'bg-[#059669] text-white'
                            : msg.isError
                            ? 'bg-rose-500/15 border border-rose-400/40 text-rose-200'
                            : 'bg-[#0A2420] border border-[#1E5A50] text-[#BFE6DF]'
                        }`}
                      >
                        {msg.text ? (
                          isUser ? (
                            msg.text
                          ) : (
                            renderFormattedMessage(msg.text)
                          )
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[#639F94]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#059669]/70 animate-pulse" />
                            <span>Deku đang phân tích sổ tay...</span>
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Message Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="px-3.5 py-2.5 border-t border-[#184B43] bg-[#0F322D] flex items-end gap-2 shrink-0"
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              disabled={streaming}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendQuestion(input);
                }
              }}
              placeholder={
                activeQuestion
                  ? 'Hỏi về câu ngữ cảnh đang làm...'
                  : 'Hỏi nghĩa, ngữ cảnh hoặc cách dùng từ...'
              }
              className="flex-1 min-w-0 resize-none px-3 py-2 text-xs sm:text-[13px] text-[#DCF5F0] placeholder:text-[#639F94] bg-[#0A2420] focus:bg-[#0F322D] border border-[#226459] focus:border-[#2DD4BF] rounded-xl focus:outline-none transition-colors leading-relaxed max-h-24"
            />
            <button
              type="submit"
              disabled={streaming || !input.trim()}
              aria-label="Gửi câu hỏi cho Gemini"
              className="h-9 w-9 shrink-0 inline-flex items-center justify-center rounded-xl bg-[#059669] hover:bg-[#10B981] disabled:bg-[#1A4E46] disabled:text-[#639F94] text-white transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <SendHorizontal className="w-4 h-4" />
            </button>
          </form>
        </section>

      {/* Compact Sticky Bottom-Right Floating Launcher */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Đóng Sổ tay Deku AI' : 'Mở Sổ tay Phân tích Deku AI'}
        title={open ? 'Đóng Sổ tay Deku AI' : 'Hỏi Sổ tay Phân tích Deku AI'}
        className={`pointer-events-auto relative w-12 h-12 sm:w-[54px] sm:h-[54px] rounded-2xl flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95 ${
          open
            ? 'bg-[#0F322D] text-[#E6F7F4] border-2 border-[#2DD4BF]/50 shadow-[0_4px_0_#041311] hover:bg-[#15423B]'
            : 'bg-gradient-to-br from-[#10B981] to-[#047857] text-white border-2 border-[#5EEAD4]/60 shadow-[0_4px_0_#042F25,0_0_20px_rgba(45,212,191,0.35)] hover:brightness-110'
        }`}
      >
        {open ? (
          <X className="w-5 h-5" />
        ) : (
          <Sparkles className="w-5 h-5" />
        )}

        {/* Subtle status dot when actively reading a quiz question */}
        {!open && activeQuestion && (
          <span
            aria-hidden="true"
            className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-[#059669] ring-2 ring-[#0F322D]"
          />
        )}
      </button>
    </div>
  );
}
