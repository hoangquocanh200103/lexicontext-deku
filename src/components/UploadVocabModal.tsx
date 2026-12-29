import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ClipboardPaste,
  FileText,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  extractVocabFromImageOffline,
  parseVocabularyText,
} from '../lib/localVocabParser';
import type {
  DeckSourceType,
  ExtractedVocabItem,
  VocabDeck,
  VocabKind,
} from '../types';

interface UploadVocabModalProps {
  open: boolean;
  existingDecks: VocabDeck[];
  activeDeckId: string | null;
  onClose: () => void;
  onSaveNewDeck: (params: {
    title: string;
    description: string;
    sourceType: DeckSourceType;
    items: ExtractedVocabItem[];
  }) => Promise<void>;
  onAppendToDeck: (deckId: string, items: ExtractedVocabItem[]) => Promise<void>;
}

async function prepareImageForOcr(file: File): Promise<{ previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => reject(new Error('Định dạng ảnh không hợp lệ.'));
      img.onload = () => {
        const maxSide = 1800;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const ratio = Math.min(maxSide / width, maxSide / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ previewUrl: dataUrl });
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve({ previewUrl: canvas.toDataURL('image/png') });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function UploadVocabModal({
  open,
  existingDecks,
  activeDeckId,
  onClose,
  onSaveNewDeck,
  onAppendToDeck,
}: UploadVocabModalProps) {
  const [inputTab, setInputTab] = useState<'image' | 'text' | 'manual'>('image');
  const [step, setStep] = useState<'input' | 'review'>('input');

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [rawText, setRawText] = useState('');
  const [hintTitle, setHintTitle] = useState('');

  const [extracting, setExtracting] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStatus, setOcrStatus] = useState('');
  const [ocrRawFallback, setOcrRawFallback] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Review step state
  const [deckTitle, setDeckTitle] = useState('');
  const [deckDescription, setDeckDescription] = useState('');
  const [items, setItems] = useState<ExtractedVocabItem[]>([]);
  const [saveTarget, setSaveTarget] = useState<'new' | 'append'>('new');
  const [appendDeckId, setAppendDeckId] = useState<string>(
    activeDeckId || existingDecks[0]?.id || '',
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setErrorMsg(null);
      setAppendDeckId(activeDeckId || existingDecks[0]?.id || '');
    }
  }, [open, activeDeckId, existingDecks]);

  // Support Ctrl+V / Cmd+V screenshot paste while modal is open on image tab
  useEffect(() => {
    if (!open || step !== 'input' || inputTab !== 'image') return;

    const handlePaste = async (e: ClipboardEvent) => {
      const clipItems = e.clipboardData?.items;
      if (!clipItems) return;
      for (const item of Array.from(clipItems)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            await handleSelectedFile(file);
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [open, step, inputTab]);

  if (!open) return null;

  function resetAll() {
    setStep('input');
    setImagePreview(null);
    setRawText('');
    setHintTitle('');
    setDeckTitle('');
    setDeckDescription('');
    setItems([]);
    setSaveTarget('new');
    setOcrProgress(0);
    setOcrStatus('');
    setOcrRawFallback(null);
    setErrorMsg(null);
  }

  function handleCloseModal() {
    if (extracting || saving) return;
    resetAll();
    onClose();
  }

  async function handleSelectedFile(file: File) {
    setErrorMsg(null);
    setOcrRawFallback(null);
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Vui lòng chọn tệp hình ảnh (PNG, JPG, WEBP).');
      return;
    }
    try {
      const { previewUrl } = await prepareImageForOcr(file);
      setImagePreview(previewUrl);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể xử lý ảnh này.');
    }
  }

  async function handleExtract() {
    setErrorMsg(null);
    setOcrRawFallback(null);

    if (inputTab === 'text') {
      if (rawText.trim().length < 3) {
        setErrorMsg('Hãy dán danh sách từ vựng cần tách.');
        return;
      }
      const parsed = parseVocabularyText(rawText, hintTitle);
      if (parsed.items.length === 0) {
        setErrorMsg(
          'Chưa nhận diện được cặp từ Anh - Việt rõ ràng. Hãy thử định dạng mỗi dòng: "từ tiếng Anh : nghĩa tiếng Việt".',
        );
        return;
      }
      setDeckTitle(parsed.suggestedTitle);
      setDeckDescription(parsed.suggestedDescription);
      setItems(parsed.items);
      setStep('review');
      return;
    }

    if (inputTab === 'image') {
      if (!imagePreview) {
        setErrorMsg('Hãy chọn ảnh hoặc dán ảnh chụp màn hình (Ctrl+V) trước khi quét.');
        return;
      }
      setExtracting(true);
      setOcrProgress(5);
      setOcrStatus('Đang chuẩn bị bộ quét chữ trực tiếp trên trình duyệt...');

      try {
        const { result, rawText: scannedText } = await extractVocabFromImageOffline(
          imagePreview,
          hintTitle,
          (pct, label) => {
            setOcrProgress(pct);
            setOcrStatus(label);
          },
        );

        if (result.items.length === 0) {
          setOcrRawFallback(scannedText);
          setRawText(scannedText);
          setErrorMsg(
            'Đã quét xong ảnh nhưng bố cục bảng khó tách tự động. Bạn có thể chuyển sang tab "Dán văn bản" (đã điền sẵn chữ vừa quét) để sửa nhanh rồi tách lại.',
          );
          return;
        }

        setDeckTitle(result.suggestedTitle);
        setDeckDescription(result.suggestedDescription);
        setItems(result.items);
        setStep('review');
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? `Không thể quét ảnh lúc này: ${err.message}`
            : 'Không thể quét ảnh. Bạn có thể dùng tab Dán văn bản để thêm ngay.',
        );
      } finally {
        setExtracting(false);
        setOcrProgress(0);
        setOcrStatus('');
      }
    }
  }

  function startManualReview() {
    setErrorMsg(null);
    setDeckTitle(hintTitle.trim() || 'Bộ từ vựng tự nhập');
    setDeckDescription('Danh sách từ vựng nhập thủ công để luyện đa ngữ cảnh.');
    setItems([
      { term: '', ipa: '', meaning: '', kind: 'word', exampleNote: '' },
      { term: '', ipa: '', meaning: '', kind: 'word', exampleNote: '' },
    ]);
    setStep('review');
  }

  function updateItemField<K extends keyof ExtractedVocabItem>(
    idx: number,
    key: K,
    value: ExtractedVocabItem[K],
  ) {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [key]: value } : it)));
  }

  async function handleSave() {
    setErrorMsg(null);
    const validItems = items
      .map((it) => ({
        term: it.term.trim(),
        ipa: it.ipa.trim(),
        meaning: it.meaning.trim(),
        kind: it.kind,
        exampleNote: it.exampleNote.trim(),
      }))
      .filter((it) => it.term.length > 0 && it.meaning.length > 0);

    if (validItems.length === 0) {
      setErrorMsg('Cần ít nhất 1 mục có đủ từ tiếng Anh và nghĩa tiếng Việt.');
      return;
    }

    if (saveTarget === 'new' && !deckTitle.trim()) {
      setErrorMsg('Vui lòng đặt tên chủ đề cho bộ từ vựng.');
      return;
    }

    setSaving(true);
    try {
      if (saveTarget === 'append' && appendDeckId) {
        await onAppendToDeck(appendDeckId, validItems);
      } else {
        const sourceType: DeckSourceType =
          inputTab === 'image' ? 'image' : inputTab === 'text' ? 'text' : 'manual';
        await onSaveNewDeck({
          title: deckTitle.trim(),
          description: deckDescription.trim(),
          sourceType,
          items: validItems,
        });
      }
      resetAll();
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể lưu bộ từ vựng.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 flex items-end sm:items-center justify-center p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
    >
      <div className="bg-[#0F322D] border border-[#1E5B50] rounded-2xl w-full max-w-3xl max-h-[92vh] sm:max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#184B43] flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 id="upload-modal-title" className="text-base sm:text-lg font-semibold text-[#F0FDFA]">
              {step === 'input' ? 'Thêm danh sách từ vựng mới' : 'Kiểm tra danh sách đã tách'}
            </h2>
            <p className="text-xs text-[#7DB8AD] mt-0.5">
              {step === 'input'
                ? 'Quét ảnh trực tiếp trên trình duyệt (miễn phí), dán văn bản, hoặc nhập tay.'
                : 'Chỉnh sửa nhanh trước khi lưu để bắt đầu luyện bài tập đa ngữ cảnh.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCloseModal}
            className="p-2 text-[#639F94] hover:text-[#DCF5F0] rounded-lg hover:bg-[#0A2420] transition-colors shrink-0 cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4 sm:space-y-5">
          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-rose-500/15 border border-rose-400/40 text-rose-200 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-2">
                <p>{errorMsg}</p>
                {ocrRawFallback && (
                  <button
                    type="button"
                    onClick={() => {
                      setInputTab('text');
                      setErrorMsg(null);
                    }}
                    className="text-xs font-semibold text-[#2DD4BF] underline underline-offset-4 cursor-pointer"
                  >
                    Mở tab Dán văn bản với nội dung vừa quét
                  </button>
                )}
              </div>
            </div>
          )}

          {step === 'input' ? (
            <>
              <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 bg-[#071B18] rounded-xl w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setInputTab('image')}
                  className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-3.5 py-2 text-xs font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                    inputTab === 'image'
                      ? 'bg-[#0F322D] text-[#F0FDFA] font-semibold shadow-xs'
                      : 'text-[#9AD1C7] opacity-50 hover:opacity-90 hover:text-[#F0FDFA]'
                  }`}
                >
                  <ImagePlus className="w-3.5 h-3.5 shrink-0" />
                  <span className="sm:hidden">Quét ảnh</span>
                  <span className="hidden sm:inline">Quét ảnh (OCR miễn phí)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInputTab('text')}
                  className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-3.5 py-2 text-xs font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                    inputTab === 'text'
                      ? 'bg-[#0F322D] text-[#F0FDFA] font-semibold shadow-xs'
                      : 'text-[#9AD1C7] opacity-50 hover:opacity-90 hover:text-[#F0FDFA]'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span className="sm:hidden">Dán chữ</span>
                  <span className="hidden sm:inline">Dán văn bản (Nhanh nhất)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInputTab('manual')}
                  className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-3.5 py-2 text-xs font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                    inputTab === 'manual'
                      ? 'bg-[#0F322D] text-[#F0FDFA] font-semibold shadow-xs'
                      : 'text-[#9AD1C7] opacity-50 hover:opacity-90 hover:text-[#F0FDFA]'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span className="sm:hidden">Nhập tay</span>
                  <span className="hidden sm:inline">Nhập thủ công</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#BFE6DF] mb-1.5">
                  Tên chủ đề bộ từ (không bắt buộc)
                </label>
                <input
                  type="text"
                  value={hintTitle}
                  onChange={(e) => setHintTitle(e.target.value)}
                  maxLength={120}
                  placeholder="Ví dụ: Văn phòng, Di chuyển, Hành động bằng tay..."
                  className="w-full px-3.5 py-2 text-sm bg-[#0F322D] border border-[#216055] rounded-lg focus:outline-none focus:border-[#34D399]"
                />
              </div>

              {inputTab === 'image' && (
                <div className="space-y-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleSelectedFile(f);
                    }}
                  />

                  {!imagePreview ? (
                    <div
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const f = e.dataTransfer.files?.[0];
                        if (f) void handleSelectedFile(f);
                      }}
                      onClick={() => fileInputRef.current?.click()}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          fileInputRef.current?.click();
                        }
                      }}
                      className="border-2 border-dashed border-[#D8D0C5] hover:border-[#2DD4BF] rounded-xl p-6 sm:p-10 text-center cursor-pointer transition-colors bg-[#0A2420]/75"
                    >
                      <ClipboardPaste className="w-7 h-7 sm:w-8 sm:h-8 text-[#639F94] mx-auto mb-2.5 sm:mb-3" />
                      <p className="text-sm font-medium text-[#DCF5F0]">
                        Nhấn để chọn ảnh từ máy, kéo thả hoặc dán ảnh chụp màn hình
                      </p>
                      <p className="text-xs text-[#7DB8AD] mt-1.5">
                        Quét chữ Anh - Việt trực tiếp trên trình duyệt, hoàn toàn miễn phí.
                      </p>
                    </div>
                  ) : (
                    <div className="border border-[#216055] rounded-xl p-3 bg-[#0B2723]">
                      <img
                        src={imagePreview}
                        alt="Ảnh từ vựng chuẩn bị quét"
                        className="max-h-72 mx-auto rounded"
                      />
                      {extracting ? (
                        <div className="mt-4 space-y-2 max-w-md mx-auto">
                          <div className="flex items-center justify-between text-xs text-[#9AD1C7]">
                            <span>{ocrStatus || 'Đang quét chữ...'}</span>
                            <span className="font-mono-data">{ocrProgress}%</span>
                          </div>
                          <div className="h-1.5 bg-[#1A4E46] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#047857] transition-all duration-200"
                              style={{ width: `${ocrProgress}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setImagePreview(null);
                            setOcrRawFallback(null);
                          }}
                          className="mt-3 mx-auto block text-xs font-medium text-[#9AD1C7] hover:text-rose-400 cursor-pointer"
                        >
                          Chọn ảnh khác
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {inputTab === 'text' && (
                <div>
                  <label className="block text-xs font-medium text-[#BFE6DF] mb-1.5">
                    Dán danh sách từ vựng (mỗi dòng 1 từ/cụm — hỗ trợ dấu `:`, `-`, tab hoặc copy từ bảng)
                  </label>
                  <textarea
                    rows={8}
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    placeholder={`Ví dụ:\nsign /saɪn/: bảng hiệu\nmerchandise /ˈmɜːrtʃəndaɪz/: hàng hóa\nbe looking out the window - nhìn ra ngoài cửa sổ`}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0F322D] border border-[#216055] rounded-lg focus:outline-none focus:border-[#34D399] font-mono-data"
                  />
                </div>
              )}

              {inputTab === 'manual' && (
                <div className="p-5 rounded-lg bg-[#0B2723] border border-[#216055] text-sm text-[#9AD1C7]">
                  Bạn có thể tự nhập từng từ, phiên âm IPA và nghĩa tiếng Việt ở bước tiếp theo.
                </div>
              )}
            </>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3 pb-4 border-b border-[#184B43]">
                <div className="inline-flex items-center gap-1 p-1 bg-[#071B18] rounded-xl">
                  <button
                    type="button"
                    onClick={() => setSaveTarget('new')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                      saveTarget === 'new'
                        ? 'bg-[#0F322D] text-[#F0FDFA] font-semibold shadow-xs'
                        : 'text-[#9AD1C7] opacity-50 hover:opacity-90 hover:text-[#F0FDFA]'
                    }`}
                  >
                    Tạo bộ từ mới
                  </button>
                  {existingDecks.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSaveTarget('append')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                        saveTarget === 'append'
                          ? 'bg-[#0F322D] text-[#F0FDFA] font-semibold shadow-xs'
                          : 'text-[#9AD1C7] opacity-50 hover:opacity-90 hover:text-[#F0FDFA]'
                      }`}
                    >
                      Gộp thêm vào bộ có sẵn
                    </button>
                  )}
                </div>

                {saveTarget === 'append' && (
                  <select
                    value={appendDeckId}
                    onChange={(e) => setAppendDeckId(e.target.value)}
                    className="px-3 py-1.5 text-sm bg-[#0F322D] border border-[#216055] rounded-lg focus:outline-none focus:border-[#34D399]"
                  >
                    {existingDecks.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title} ({d.wordCount} từ)
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {saveTarget === 'new' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#BFE6DF] mb-1">
                      Tên bộ từ vựng *
                    </label>
                    <input
                      type="text"
                      value={deckTitle}
                      maxLength={120}
                      onChange={(e) => setDeckTitle(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#0F322D] border border-[#216055] rounded-lg focus:outline-none focus:border-[#34D399]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#BFE6DF] mb-1">
                      Mô tả ngắn
                    </label>
                    <input
                      type="text"
                      value={deckDescription}
                      maxLength={400}
                      onChange={(e) => setDeckDescription(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#0F322D] border border-[#216055] rounded-lg focus:outline-none focus:border-[#34D399]"
                    />
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#BFE6DF] font-mono-data">
                    Danh sách từ ({items.length} mục)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setItems((prev) => [
                        ...prev,
                        { term: '', ipa: '', meaning: '', kind: 'word', exampleNote: '' },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#2DD4BF] hover:text-[#5EEAD4] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Thêm dòng
                  </button>
                </div>

                <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                  {items.map((item, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 gap-2 items-center p-2 rounded-lg bg-[#0B2723] border border-[#216055]/80"
                    >
                      <input
                        type="text"
                        value={item.term}
                        onChange={(e) => updateItemField(idx, 'term', e.target.value)}
                        placeholder="Từ / Cụm tiếng Anh"
                        className="col-span-12 sm:col-span-4 px-2.5 py-1.5 text-xs bg-[#0F322D] border border-[#216055] rounded"
                      />
                      <input
                        type="text"
                        value={item.ipa}
                        onChange={(e) => updateItemField(idx, 'ipa', e.target.value)}
                        placeholder="IPA"
                        className="col-span-5 sm:col-span-2 px-2.5 py-1.5 text-xs font-mono-data bg-[#0F322D] border border-[#216055] rounded"
                      />
                      <input
                        type="text"
                        value={item.meaning}
                        onChange={(e) => updateItemField(idx, 'meaning', e.target.value)}
                        placeholder="Nghĩa tiếng Việt"
                        className="col-span-7 sm:col-span-3 px-2.5 py-1.5 text-xs bg-[#0F322D] border border-[#216055] rounded"
                      />
                      <select
                        value={item.kind}
                        onChange={(e) => updateItemField(idx, 'kind', e.target.value as VocabKind)}
                        className="col-span-9 sm:col-span-2 px-2 py-1.5 text-xs bg-[#0F322D] border border-[#216055] rounded"
                      >
                        <option value="word">Từ đơn</option>
                        <option value="phrase">Cụm từ</option>
                      </select>
                      <div className="col-span-3 sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-1.5 text-[#639F94] hover:text-rose-400 rounded cursor-pointer"
                          title="Xóa dòng"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-t border-[#184B43] bg-[#0A2420]/85 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4 shrink-0">
          {step === 'review' ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => setStep('input')}
              className="text-xs font-medium text-[#9AD1C7] hover:text-[#F0FDFA] py-1 sm:py-0 text-center sm:text-left cursor-pointer"
            >
              Quay lại chọn nguồn
            </button>
          ) : (
            <span className="hidden sm:inline text-xs text-[#7DB8AD]">
              Hoạt động miễn phí 100%, không cần API key hay thiết lập thẻ thanh toán.
            </span>
          )}

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              disabled={extracting || saving}
              onClick={handleCloseModal}
              className="px-4 py-2.5 sm:py-2 text-xs font-medium text-[#9AD1C7] hover:text-[#F0FDFA] rounded-xl border border-[#226459] sm:border-transparent bg-[#0F322D] sm:bg-transparent cursor-pointer"
            >
              Hủy
            </button>

            {step === 'input' ? (
              inputTab === 'manual' ? (
                <button
                  type="button"
                  onClick={startManualReview}
                  className="flex-1 sm:flex-none px-5 py-2.5 sm:py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-[#10B981] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  Tiếp tục nhập từ
                </button>
              ) : (
                <button
                  type="button"
                  disabled={extracting}
                  onClick={() => void handleExtract()}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-[#10B981] disabled:bg-slate-400 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  {extracting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {extracting
                    ? `Đang quét ảnh (${ocrProgress}%)...`
                    : inputTab === 'image'
                    ? 'Quét từ vựng từ ảnh'
                    : 'Tách danh sách từ vựng'}
                </button>
              )
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave()}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-[#10B981] disabled:bg-slate-400 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {saving
                  ? 'Đang lưu...'
                  : saveTarget === 'append'
                  ? `Gộp ${items.length} từ vào bộ đã chọn`
                  : `Lưu bộ từ (${items.length} mục)`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
