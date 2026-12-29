import Tesseract from 'tesseract.js';
import type { ExtractedVocabItem, ExtractedVocabResponse, VocabKind } from '../types';

const VIETNAMESE_CHAR_REGEX =
  /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;

const IPA_REGEX = /(\/[^/\n]{1,60}\/)/;

function detectKind(term: string): VocabKind {
  const trimmed = term.trim();
  if (/^(be|to)\s+/i.test(trimmed)) return 'phrase';
  const wordCount = trimmed.replace(/\(=.*?\)/g, '').trim().split(/\s+/).length;
  return wordCount >= 4 ? 'phrase' : 'word';
}

function cleanMeaning(raw: string): string {
  return raw
    .replace(/^[:\-–—|•·\s]+/, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 240);
}

function cleanTerm(raw: string): string {
  return raw
    .replace(/^[\d.)\-•*|\s]+/, '')
    .replace(/[:\-–—|\s]+$/, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160);
}

/**
 * Parses raw text (pasted by user or extracted via browser OCR) into structured
 * English-IPA-Vietnamese vocabulary entries.
 */
export function parseVocabularyText(
  rawText: string,
  hintTitle?: string,
): ExtractedVocabResponse {
  const normalized = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const rawLines = normalized
    .split('\n')
    .map((line) => line.replace(/[|¦]+/g, '  ').trim())
    .filter((line) => line.length >= 2);

  let detectedTitle = hintTitle?.trim() || '';
  const items: ExtractedVocabItem[] = [];
  const seenTerms = new Set<string>();

  const pushItem = (termRaw: string, ipaRaw: string, meaningRaw: string) => {
    const term = cleanTerm(termRaw);
    const meaning = cleanMeaning(meaningRaw);
    const ipa = ipaRaw.trim().slice(0, 100);
    if (!term || !meaning) return;
    if (!/[a-zA-Z]{2,}/.test(term)) return;
    const dedupeKey = term.toLowerCase();
    if (seenTerms.has(dedupeKey)) return;
    seenTerms.add(dedupeKey);

    items.push({
      term,
      ipa,
      meaning,
      kind: detectKind(term),
      exampleNote: '',
    });
  };

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];

    // First short Vietnamese-only header line can serve as title
    if (
      i === 0 &&
      !detectedTitle &&
      line.length <= 50 &&
      !line.includes(':') &&
      !line.includes('/') &&
      VIETNAMESE_CHAR_REGEX.test(line)
    ) {
      detectedTitle = line;
      continue;
    }

    // Pattern 1: Has IPA /.../ inside line (e.g. "sign /saɪn/: bảng hiệu")
    const ipaMatch = line.match(IPA_REGEX);
    if (ipaMatch && ipaMatch.index !== undefined) {
      const beforeIpa = line.slice(0, ipaMatch.index);
      const afterIpa = line.slice(ipaMatch.index + ipaMatch[0].length);
      if (beforeIpa.trim() && afterIpa.trim()) {
        pushItem(beforeIpa, ipaMatch[1], afterIpa);
        continue;
      }
    }

    // Pattern 2: Explicit delimiter (":", " - ", " – ", " — ", tab, or 2+ spaces)
    const delimMatch = line.match(/^(.+?)(?:\s*:\s*|\s+[-–—]\s+|\t+|\s{2,})(.+)$/);
    if (delimMatch) {
      const left = delimMatch[1].trim();
      const right = delimMatch[2].trim();
      const leftHasEn = /[a-zA-Z]{2,}/.test(left);
      if (leftHasEn && right.length > 0) {
        const innerIpa = left.match(IPA_REGEX);
        const termPart = innerIpa ? left.replace(IPA_REGEX, '').trim() : left;
        pushItem(termPart, innerIpa ? innerIpa[1] : '', right);
        continue;
      }
    }

    // Pattern 3: English words followed directly by Vietnamese words on same line
    const tokens = line.split(/\s+/);
    const firstViIdx = tokens.findIndex((t) => VIETNAMESE_CHAR_REGEX.test(t));
    if (firstViIdx > 0) {
      const left = tokens.slice(0, firstViIdx).join(' ');
      const right = tokens.slice(firstViIdx).join(' ');
      if (/[a-zA-Z]{2,}/.test(left) && right.length > 0) {
        pushItem(left, '', right);
        continue;
      }
    }

    // Pattern 4: Two-line pair (line i is English only, line i+1 is Vietnamese meaning)
    const nextLine = rawLines[i + 1];
    if (
      nextLine &&
      /[a-zA-Z]{2,}/.test(line) &&
      !VIETNAMESE_CHAR_REGEX.test(line) &&
      VIETNAMESE_CHAR_REGEX.test(nextLine) &&
      !nextLine.includes(':')
    ) {
      const innerIpa = line.match(IPA_REGEX);
      const termPart = innerIpa ? line.replace(IPA_REGEX, '').trim() : line;
      pushItem(termPart, innerIpa ? innerIpa[1] : '', nextLine);
      i += 1;
    }
  }

  return {
    suggestedTitle: (detectedTitle || 'Bộ từ vựng mới').slice(0, 120),
    suggestedDescription:
      items.length > 0
        ? `Trích xuất ${items.length} từ/cụm từ để luyện tập đa ngữ cảnh.`
        : 'Bộ từ vựng mới.',
    items,
  };
}

/**
 * Runs 100% local, zero-API-key OCR (English + Vietnamese) in the browser using Tesseract.js
 * and parses the recognized lines into structured vocabulary entries.
 */
export async function extractVocabFromImageOffline(
  imageDataUrl: string,
  hintTitle?: string,
  onProgress?: (pct: number, statusLabel: string) => void,
): Promise<{ result: ExtractedVocabResponse; rawText: string }> {
  onProgress?.(8, 'Đang khởi tạo bộ nhận diện chữ (Anh + Việt)...');

  const recognition = await Tesseract.recognize(imageDataUrl, 'eng+vie', {
    logger: (msg) => {
      if (typeof msg.progress === 'number') {
        const pct = Math.max(10, Math.min(98, Math.round(msg.progress * 100)));
        const label =
          msg.status === 'recognizing text'
            ? `Đang quét chữ trong ảnh (${pct}%)...`
            : 'Đang tải gói ngôn ngữ Anh - Việt...';
        onProgress?.(pct, label);
      }
    },
  });

  const rawText = recognition.data.text || '';
  onProgress?.(100, 'Đang tách từ tiếng Anh và nghĩa tiếng Việt...');

  const result = parseVocabularyText(rawText, hintTitle);
  return { result, rawText };
}
