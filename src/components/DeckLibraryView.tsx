import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Image as ImageIcon,
  Pencil,
  Plus,
  Search,
  Shuffle,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { getStarterDeckMetaByTitle, STARTER_REFERENCE_IMAGE_URL } from '../data/starterDeck';
import {
  loadPosOverrides,
  POS_OPTIONS,
  resolvePartOfSpeech,
  savePosOverride,
  type PartOfSpeechCode,
} from '../lib/partOfSpeech';
import { isSpeechSupported, speakEnglish } from '../lib/speech';
import { HeaderChibiBuddy } from './ChibiCompanion';
import { SmartHeading } from './SmartHeading';
import type { ExtractedVocabItem, VocabDeck, VocabKind, VocabWord } from '../types';

interface DeckLibraryViewProps {
  deck: VocabDeck | null;
  words: VocabWord[];
  canManage: boolean;
  canDeleteDeck: boolean;
  onStartQuiz: () => void;
  onOpenUpload: () => void;
  onAddSingleWord: (item: ExtractedVocabItem) => Promise<void>;
  onUpdateWord: (
    wordId: string,
    fields: { term: string; ipa: string; meaning: string; kind: VocabKind; exampleNote: string },
  ) => Promise<void>;
  onDeleteWord: (wordId: string) => Promise<void>;
  onDeleteDeck: (deckId: string) => Promise<void>;
}

function masteryLabel(word: VocabWord): { text: string; toneClass: string } {
  if (word.mastery >= 4) return { text: 'Đã thuộc', toneClass: 'text-emerald-300' };
  if (word.mastery >= 1) return { text: 'Đang học', toneClass: 'text-[#2DD4BF]' };
  if (word.wrongCount > 0) return { text: 'Cần ôn', toneClass: 'text-amber-300' };
  return { text: 'Chưa học', toneClass: 'text-[#639F94]' };
}

export function DeckLibraryView({
  deck,
  words,
  canManage,
  canDeleteDeck,
  onStartQuiz,
  onOpenUpload,
  onAddSingleWord,
  onUpdateWord,
  onDeleteWord,
  onDeleteDeck,
}: DeckLibraryViewProps) {
  const [searchText, setSearchText] = useState('');
  const [filter, setFilter] = useState<'all' | 'word' | 'phrase' | 'weak'>('all');
  const [viewMode, setViewMode] = useState<'table' | 'flashcard'>('table');
  const [showRefImage, setShowRefImage] = useState(false);

  // Flashcard state
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Part-of-speech custom overrides for single words
  const [posOverrides, setPosOverrides] = useState<Record<string, PartOfSpeechCode>>(() =>
    loadPosOverrides(),
  );

  // Add single word inline state
  const [addingWord, setAddingWord] = useState(false);
  const [newTerm, setNewTerm] = useState('');
  const [newIpa, setNewIpa] = useState('');
  const [newMeaning, setNewMeaning] = useState('');
  const [newKind, setNewKind] = useState<VocabKind>('word');
  const [newPos, setNewPos] = useState<PartOfSpeechCode | ''>('');
  const [newNote, setNewNote] = useState('');

  // Edit word inline state
  const [editingWordId, setEditingWordId] = useState<string | null>(null);
  const [editFields, setEditFields] = useState({
    term: '',
    ipa: '',
    meaning: '',
    kind: 'word' as VocabKind,
    pos: '' as PartOfSpeechCode | '',
    exampleNote: '',
  });

  // Delete deck confirmation state (no window.confirm)
  const [confirmDeleteDeck, setConfirmDeleteDeck] = useState(false);

  useEffect(() => {
    setShowRefImage(false);
    setConfirmDeleteDeck(false);
    setCardIndex(0);
    setFlipped(false);
    setEditingWordId(null);
  }, [deck?.id]);

  useEffect(() => {
    if (!canManage) {
      setAddingWord(false);
      setEditingWordId(null);
      setConfirmDeleteDeck(false);
      setShowRefImage(false);
    }
  }, [canManage]);

  const starterMeta = useMemo(
    () => (deck ? getStarterDeckMetaByTitle(deck.title) : null),
    [deck],
  );
  const refImageUrl =
    starterMeta?.referenceImageUrl ??
    (deck?.sourceType === 'starter' ? STARTER_REFERENCE_IMAGE_URL : null);

  const speechReady = isSpeechSupported();

  const filteredWords = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return words.filter((w) => {
      if (filter === 'word' && w.kind !== 'word') return false;
      if (filter === 'phrase' && w.kind !== 'phrase') return false;
      if (filter === 'weak' && w.mastery >= 4) return false;
      if (!q) return true;
      const pos = resolvePartOfSpeech(w, posOverrides);
      return (
        w.term.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q) ||
        w.ipa.toLowerCase().includes(q) ||
        (pos ? pos.label.toLowerCase().includes(q) || pos.short.toLowerCase().includes(q) : false)
      );
    });
  }, [words, searchText, filter, posOverrides]);

  if (!deck) {
    return (
      <section className="bg-[#0F322D] border border-[#216055] rounded-xl p-8">
        <h2 className="text-xl font-semibold text-[#F0FDFA] mb-2">Chưa chọn bộ từ vựng</h2>
        {canManage && (
          <button
            type="button"
            onClick={onOpenUpload}
            className="px-4 py-2 text-sm font-medium text-white bg-[#047857] rounded-lg cursor-pointer"
          >
            Thêm bộ từ mới
          </button>
        )}
      </section>
    );
  }

  const wordOnlyCount = words.filter((w) => w.kind === 'word').length;
  const phraseCount = words.filter((w) => w.kind === 'phrase').length;
  const learningCount = words.filter((w) => w.mastery >= 1 && w.mastery < 4).length;
  const masteredCount = words.filter((w) => w.mastery >= 4).length;

  async function handleSaveNewWord(e: React.FormEvent) {
    e.preventDefault();
    if (!canManage) return;
    if (!newTerm.trim() || !newMeaning.trim()) return;
    if (deck && newKind === 'word' && newPos) {
      setPosOverrides(savePosOverride(deck.id, newTerm.trim(), newPos));
    }
    await onAddSingleWord({
      term: newTerm.trim(),
      ipa: newIpa.trim(),
      meaning: newMeaning.trim(),
      kind: newKind,
      exampleNote: newNote.trim(),
    });
    setNewTerm('');
    setNewIpa('');
    setNewMeaning('');
    setNewKind('word');
    setNewPos('');
    setNewNote('');
    setAddingWord(false);
  }

  function startEditWord(w: VocabWord) {
    if (!canManage) return;
    const resolvedPos = resolvePartOfSpeech(w, posOverrides);
    setEditingWordId(w.id);
    setEditFields({
      term: w.term,
      ipa: w.ipa,
      meaning: w.meaning,
      kind: w.kind,
      pos: resolvedPos?.code ?? '',
      exampleNote: w.exampleNote,
    });
  }

  async function saveEditWord(wordId: string) {
    if (!canManage) return;
    if (!editFields.term.trim() || !editFields.meaning.trim()) return;
    if (deck && editFields.kind === 'word') {
      setPosOverrides(
        savePosOverride(deck.id, editFields.term.trim(), editFields.pos || null),
      );
    }
    await onUpdateWord(wordId, {
      term: editFields.term.trim(),
      ipa: editFields.ipa.trim(),
      meaning: editFields.meaning.trim(),
      kind: editFields.kind,
      exampleNote: editFields.exampleNote.trim(),
    });
    setEditingWordId(null);
  }

  const safeCardIndex =
    filteredWords.length > 0 ? Math.min(cardIndex, filteredWords.length - 1) : 0;
  const currentCard = filteredWords[safeCardIndex] ?? null;

  return (
    <section className="deku-panel rounded-2xl p-4 sm:p-6 md:p-8 space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="pb-6 border-b border-[#184B43] space-y-3.5">
        {/* Full-width top meta & headline */}
        <div className="w-full">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#7DB8AD] mb-1.5">
            {starterMeta && (
              <>
                <span className="font-semibold text-[#34D399]">{starterMeta.category}</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="font-mono-data">{words.length} mục từ</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-data">{wordOnlyCount} từ đơn</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-data">{phraseCount} cụm động từ</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-data text-[#34D399]">{learningCount} đang học</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-data text-emerald-300">{masteredCount} đã thuộc</span>
          </div>
          <SmartHeading
            as="h1"
            text={deck.title}
            className="w-full text-[22px] sm:text-2xl md:text-3xl leading-[1.22] font-semibold text-[#F0FDFA] tracking-tight"
          />
        </div>

        {/* 2-column parallel row: description & actions on left, cat buddy on right */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
          <div className="min-w-0 flex-1 space-y-3.5">
            {deck.description && (
              <p className="text-sm text-[#9AD1C7] leading-relaxed">{deck.description}</p>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              {canManage && refImageUrl && (
                <button
                  type="button"
                  onClick={() => setShowRefImage((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#BFE6DF] hover:text-[#F0FDFA] border border-[#23695D] hover:bg-[#0A2420] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  {showRefImage ? 'Ẩn ảnh gốc' : 'Xem ảnh gốc'}
                </button>
              )}
              {canManage && (
                <button
                  type="button"
                  onClick={() => setAddingWord((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#BFE6DF] hover:text-[#F0FDFA] border border-[#23695D] hover:bg-[#0A2420] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Thêm từ lẻ
                </button>
              )}
              <button
                type="button"
                onClick={onStartQuiz}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-[#10B981] rounded-xl shadow-[0_3px_0_0_#042F25] active:translate-y-0.5 transition-all whitespace-nowrap cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Luyện bộ này
              </button>
            </div>
          </div>

          <div className="shrink-0">
            <HeaderChibiBuddy deckTitle={deck.title} variant="library" canManage={canManage} />
          </div>
        </div>
      </div>

      {/* Reference original image viewer (smooth accordion expand/collapse, admin only) */}
      {canManage && refImageUrl && (
        <div
          className="accordion-panel !mt-0"
          data-open={showRefImage ? 'true' : 'false'}
          aria-hidden={!showRefImage}
        >
          <div className="accordion-inner">
            <div className="mt-5 p-4 rounded-xl bg-[#0B2723] border border-[#216055]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-[#9AD1C7]">
                  Ảnh bảng từ vựng “{deck.title}” gốc (đã số hóa đủ {starterMeta?.items.length ?? words.length} mục từ)
                </span>
                <button
                  type="button"
                  tabIndex={showRefImage ? 0 : -1}
                  onClick={() => setShowRefImage(false)}
                  className="text-xs text-[#7DB8AD] hover:text-[#F0FDFA] transition-colors cursor-pointer"
                >
                  Đóng
                </button>
              </div>
              <img
                src={refImageUrl}
                alt={`Ảnh danh sách từ vựng ${deck.title} gốc`}
                referrerPolicy="no-referrer"
                className="max-h-[420px] w-auto mx-auto rounded border border-[#216055] bg-[#0F322D]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Inline Add Single Word Form (smooth accordion expand/collapse, admin only) */}
      {canManage && (
      <div
        className="accordion-panel !mt-0"
        data-open={addingWord ? 'true' : 'false'}
        aria-hidden={!addingWord}
      >
        <div className="accordion-inner">
          <form
            onSubmit={handleSaveNewWord}
            className="mt-5 p-4 rounded-xl bg-[#0B2723] border border-[#216055] space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#DCF5F0]">Thêm từ mới vào “{deck.title}”</span>
              <button
                type="button"
                tabIndex={addingWord ? 0 : -1}
                onClick={() => setAddingWord(false)}
                className="text-[#639F94] hover:text-[#BFE6DF] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                tabIndex={addingWord ? 0 : -1}
                value={newTerm}
                onChange={(e) => setNewTerm(e.target.value)}
                placeholder="Từ/cụm tiếng Anh *"
                className="px-3 py-2 text-sm bg-[#0F322D] border border-[#216055] rounded-md focus:outline-none focus:border-[#34D399]"
              />
              <input
                type="text"
                tabIndex={addingWord ? 0 : -1}
                value={newIpa}
                onChange={(e) => setNewIpa(e.target.value)}
                placeholder="Phiên âm IPA (VD: /saɪn/)"
                className="px-3 py-2 text-sm font-mono-data bg-[#0F322D] border border-[#216055] rounded-md focus:outline-none focus:border-[#34D399]"
              />
              <input
                type="text"
                required
                tabIndex={addingWord ? 0 : -1}
                value={newMeaning}
                onChange={(e) => setNewMeaning(e.target.value)}
                placeholder="Nghĩa tiếng Việt *"
                className="px-3 py-2 text-sm bg-[#0F322D] border border-[#216055] rounded-md focus:outline-none focus:border-[#34D399]"
              />
              <select
                tabIndex={addingWord ? 0 : -1}
                value={newKind}
                onChange={(e) => setNewKind(e.target.value as VocabKind)}
                className="px-3 py-2 text-sm bg-[#0F322D] border border-[#216055] rounded-md focus:outline-none focus:border-[#34D399]"
              >
                <option value="word">Từ đơn / Cụm danh từ</option>
                <option value="phrase">Cụm động từ / Cấu trúc</option>
              </select>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              {newKind === 'word' && (
                <select
                  tabIndex={addingWord ? 0 : -1}
                  value={newPos}
                  onChange={(e) => setNewPos(e.target.value as PartOfSpeechCode | '')}
                  aria-label="Loại từ"
                  className="sm:w-52 px-3 py-2 text-sm bg-[#0F322D] border border-[#216055] rounded-md focus:outline-none focus:border-[#34D399]"
                >
                  <option value="">Loại từ: Tự động</option>
                  {POS_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.short} {opt.label}
                    </option>
                  ))}
                </select>
              )}
              <input
                type="text"
                tabIndex={addingWord ? 0 : -1}
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Ghi chú cách dùng (không bắt buộc)"
                className="flex-1 px-3 py-2 text-sm bg-[#0F322D] border border-[#216055] rounded-md focus:outline-none focus:border-[#34D399]"
              />
              <button
                type="submit"
                tabIndex={addingWord ? 0 : -1}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#047857] hover:bg-[#065F46] rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                Lưu từ này
              </button>
            </div>
          </form>
        </div>
      </div>
      )}

      {/* Search, Filter & View Mode Toolbar */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 flex-1 min-w-0">
          <div className="relative w-full sm:flex-1 sm:max-w-xs">
            <Search className="w-4 h-4 text-[#639F94] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setCardIndex(0);
              }}
              placeholder="Tìm từ hoặc nghĩa..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#0F322D] border border-[#23695D] rounded-xl focus:outline-none focus:border-[#2DD4BF]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#071B18] rounded-xl w-full sm:w-auto sm:inline-flex">
            {(
              [
                ['all', 'Tất cả'],
                ['word', 'Từ đơn'],
                ['phrase', 'Cụm từ'],
                ['weak', 'Chưa thuộc'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setFilter(val);
                  setCardIndex(0);
                  setFlipped(false);
                }}
                className={`flex-auto sm:flex-none inline-flex items-center justify-center px-2 sm:px-3 py-2 sm:py-1.5 text-[11.5px] sm:text-xs font-medium rounded-lg transition-all whitespace-nowrap leading-none text-center cursor-pointer ${
                  filter === val
                    ? 'bg-[#0F322D] text-[#F0FDFA] font-semibold shadow-[0_1px_3px_rgba(68,53,39,0.08)]'
                    : 'text-[#9AD1C7] opacity-50 hover:opacity-90 hover:text-[#F0FDFA]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 bg-[#071B18] rounded-xl w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center justify-center px-3 py-2 sm:py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap leading-none text-center cursor-pointer ${
              viewMode === 'table'
                ? 'bg-[#0F322D] text-[#F0FDFA] font-semibold shadow-[0_1px_3px_rgba(68,53,39,0.08)]'
                : 'text-[#9AD1C7] opacity-50 hover:opacity-90 hover:text-[#F0FDFA]'
            }`}
          >
            Danh sách
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode('flashcard');
              setFlipped(false);
            }}
            className={`inline-flex items-center justify-center px-3 py-2 sm:py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap leading-none text-center cursor-pointer ${
              viewMode === 'flashcard'
                ? 'bg-[#0F322D] text-[#F0FDFA] font-semibold shadow-[0_1px_3px_rgba(68,53,39,0.08)]'
                : 'text-[#9AD1C7] opacity-50 hover:opacity-90 hover:text-[#F0FDFA]'
            }`}
          >
            Thẻ lật nhanh
          </button>
        </div>
      </div>

      {/* Content */}
      {filteredWords.length === 0 ? (
        <div key="empty" className="py-12 text-center text-sm text-[#7DB8AD] animate-view-enter">
          Không tìm thấy từ vựng nào khớp với bộ lọc hiện tại.
        </div>
      ) : viewMode === 'flashcard' && currentCard ? (
        <div key="flashcard-mode" className="py-4 flex flex-col items-center animate-view-enter">
          <div className="w-full max-w-xl border border-[#216055] rounded-xl p-8 text-center min-h-[260px] flex flex-col justify-between bg-[#F8FAFC]/50">
            <div className="flex items-center justify-between text-xs text-[#7DB8AD]">
              <span className="font-mono-data">
                Thẻ {safeCardIndex + 1} / {filteredWords.length}
              </span>
              <span>
                {(() => {
                  if (currentCard.kind === 'phrase') return 'Cụm động từ';
                  const pos = resolvePartOfSpeech(currentCard, posOverrides);
                  return pos ? `${pos.label} ${pos.short}` : 'Từ đơn';
                })()}
              </span>
            </div>

            <div
              key={currentCard.id}
              onClick={() => setFlipped((f) => !f)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              className="my-6 cursor-pointer select-none animate-view-enter"
            >
              <div className="text-2xl md:text-3xl font-semibold text-[#F0FDFA] leading-snug">
                {currentCard.term}
              </div>
              {currentCard.ipa && (
                <div className="font-mono-data text-sm text-[#7DB8AD] mt-2">
                  {currentCard.ipa}
                </div>
              )}

              {flipped ? (
                <div className="mt-6 pt-5 border-t border-[#216055] space-y-2 animate-view-enter">
                  <div className="text-lg font-medium text-[#2DD4BF]">{currentCard.meaning}</div>
                  {currentCard.exampleNote && (
                    <p className="text-xs text-[#9AD1C7] max-w-md mx-auto leading-relaxed">
                      {currentCard.exampleNote}
                    </p>
                  )}
                </div>
              ) : (
                <div className="mt-6 inline-flex items-center gap-1.5 text-xs text-[#7DB8AD]">
                  <Eye className="w-3.5 h-3.5" />
                  Nhấn vào thẻ để xem nghĩa tiếng Việt
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[#216055]/70">
              <button
                type="button"
                disabled={safeCardIndex === 0}
                onClick={() => {
                  setCardIndex((i) => Math.max(0, i - 1));
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#BFE6DF] hover:text-[#F0FDFA] disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-default"
              >
                <ChevronLeft className="w-4 h-4" />
                Trước
              </button>

              {speechReady && (
                <button
                  type="button"
                  onClick={() => speakEnglish(currentCard.term)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#BFE6DF] hover:text-[#2DD4BF] border border-[#216055] rounded-md bg-[#0F322D] transition-colors cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Phát âm
                </button>
              )}

              <button
                type="button"
                disabled={safeCardIndex >= filteredWords.length - 1}
                onClick={() => {
                  setCardIndex((i) => Math.min(filteredWords.length - 1, i + 1));
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#BFE6DF] hover:text-[#F0FDFA] disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-default"
              >
                Tiếp
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          key={`list-${deck.id}-${filter}`}
          className="divide-y divide-[#184B43] border-t border-[#184B43] animate-view-enter"
        >
          {filteredWords.map((word) => {
            const isEditing = editingWordId === word.id;
            const status = masteryLabel(word);
            const posInfo = resolvePartOfSpeech(word, posOverrides);

            if (canManage && isEditing) {
              return (
                <div key={word.id} className="py-4 space-y-2.5 bg-[#0B2723]/70 px-3 -mx-3 rounded-lg">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={editFields.term}
                      onChange={(e) => setEditFields((f) => ({ ...f, term: e.target.value }))}
                      className="px-3 py-1.5 text-sm bg-[#0F322D] border border-[#2A776A] rounded-md"
                    />
                    <input
                      type="text"
                      value={editFields.ipa}
                      onChange={(e) => setEditFields((f) => ({ ...f, ipa: e.target.value }))}
                      placeholder="IPA"
                      className="px-3 py-1.5 text-sm font-mono-data bg-[#0F322D] border border-[#2A776A] rounded-md"
                    />
                    <input
                      type="text"
                      value={editFields.meaning}
                      onChange={(e) => setEditFields((f) => ({ ...f, meaning: e.target.value }))}
                      className="px-3 py-1.5 text-sm bg-[#0F322D] border border-[#2A776A] rounded-md"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {editFields.kind === 'word' && (
                      <select
                        value={editFields.pos}
                        onChange={(e) =>
                          setEditFields((f) => ({
                            ...f,
                            pos: e.target.value as PartOfSpeechCode | '',
                          }))
                        }
                        aria-label="Loại từ"
                        className="px-2.5 py-1.5 text-xs bg-[#0F322D] border border-[#2A776A] rounded-md"
                      >
                        <option value="">Loại từ: Tự động</option>
                        {POS_OPTIONS.map((opt) => (
                          <option key={opt.code} value={opt.code}>
                            {opt.short} {opt.label}
                          </option>
                        ))}
                      </select>
                    )}
                    <input
                      type="text"
                      value={editFields.exampleNote}
                      onChange={(e) =>
                        setEditFields((f) => ({ ...f, exampleNote: e.target.value }))
                      }
                      placeholder="Ghi chú cách dùng"
                      className="flex-1 min-w-[200px] px-3 py-1.5 text-xs bg-[#0F322D] border border-[#2A776A] rounded-md"
                    />
                    <button
                      type="button"
                      onClick={() => void saveEditWord(word.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#047857] rounded-md cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Lưu
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingWordId(null)}
                      className="px-2.5 py-1.5 text-xs text-[#9AD1C7] hover:text-[#F0FDFA] cursor-pointer"
                    >
                      Hủy
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={word.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    {speechReady && (
                      <button
                        type="button"
                        onClick={() => speakEnglish(word.term)}
                        title="Nghe phát âm"
                        className="text-[#639F94] hover:text-[#2DD4BF] transition-colors shrink-0 translate-y-0.5 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    )}
                    <span className="text-[15px] font-semibold text-[#F0FDFA]">{word.term}</span>
                    {posInfo && (
                      <span
                        title={`Loại từ: ${posInfo.label}`}
                        className="font-mono-data text-xs font-medium text-[#34D399]"
                      >
                        {posInfo.short}
                      </span>
                    )}
                    {word.ipa && (
                      <span className="font-mono-data text-xs text-[#7DB8AD]">{word.ipa}</span>
                    )}
                    {posInfo && (
                      <span className="text-[11px] text-[#639F94]">· {posInfo.label}</span>
                    )}
                  </div>
                  <div className="text-sm text-[#BFE6DF] pl-0 sm:pl-6">{word.meaning}</div>
                  {word.exampleNote && (
                    <div className="text-xs text-[#7DB8AD] pl-0 sm:pl-6">{word.exampleNote}</div>
                  )}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                  {/* Mastery bars + explicit text label */}
                  <div className="flex items-center gap-2.5">
                    <div className="flex items-center gap-0.5" aria-label={`Mức thuộc ${word.mastery}/5`}>
                      {[1, 2, 3, 4, 5].map((step) => (
                        <span
                          key={step}
                          className={`w-2.5 h-1.5 rounded-xs ${
                            step <= word.mastery
                              ? word.mastery >= 4
                                ? 'bg-emerald-600'
                                : 'bg-[#047857]'
                              : 'bg-[#1A4E46]'
                          }`}
                        />
                      ))}
                    </div>
                    <span className={`text-xs font-medium w-16 text-right ${status.toneClass}`}>
                      {status.text}
                    </span>
                  </div>

                  {/* Row edit/delete actions (admin only) */}
                  {canManage && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEditWord(word)}
                        title="Chỉnh sửa"
                        className="p-1.5 text-[#639F94] hover:text-[#DCF5F0] rounded hover:bg-[#144039] transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDeleteWord(word.id)}
                        title="Xóa từ này"
                        className="p-1.5 text-[#639F94] hover:text-rose-400 rounded hover:bg-rose-500/15 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer danger action for custom decks (admin only) */}
      {canManage && canDeleteDeck && (
        <div className="pt-5 border-t border-[#184B43] flex items-center justify-between gap-4">
          {!confirmDeleteDeck ? (
            <button
              type="button"
              onClick={() => setConfirmDeleteDeck(true)}
              className="text-xs text-[#639F94] hover:text-rose-400 transition-colors cursor-pointer"
            >
              Xóa bộ từ “{deck.title}”
            </button>
          ) : (
            <div className="flex items-center gap-3 text-xs">
              <span className="text-rose-300 font-medium">
                Bạn chắc chắn muốn xóa toàn bộ từ trong bộ này?
              </span>
              <button
                type="button"
                onClick={async () => {
                  setConfirmDeleteDeck(false);
                  await onDeleteDeck(deck.id);
                }}
                className="px-3 py-1.5 font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-md cursor-pointer"
              >
                Xác nhận xóa
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteDeck(false)}
                className="text-[#7DB8AD] hover:text-[#DCF5F0] cursor-pointer"
              >
                Hủy
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
