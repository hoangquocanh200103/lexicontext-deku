import React, { useLayoutEffect, useRef } from 'react';

interface SmartHeadingProps {
  as?: 'h1' | 'h2';
  text: string;
  className?: string;
  /** Maximum px reduction allowed when pulling a single orphan word back onto line 1 */
  maxShrinkPx?: number;
  /** Minimum font size floor in px when pulling back onto line 1 */
  minFontSizePx?: number;
}

interface MeasuredLines {
  lineCount: number;
  lastLineWordCount: number;
}

/**
 * Splits visible text inside the heading element into rendered visual lines
 * using Range bounding rects, counting real words on the final line.
 */
function measureRenderedLines(el: HTMLElement): MeasuredLines {
  const textNode = el.firstChild;
  if (!textNode || textNode.nodeType !== Node.TEXT_NODE) {
    return { lineCount: 1, lastLineWordCount: 1 };
  }

  const content = textNode.textContent ?? '';
  if (!content.trim()) {
    return { lineCount: 1, lastLineWordCount: 0 };
  }

  const range = document.createRange();
  const wordRegex = /\S+/g;
  const lines: string[][] = [];
  let currentLineTop: number | null = null;
  let match: RegExpExecArray | null;

  while ((match = wordRegex.exec(content)) !== null) {
    const start = match.index;
    const end = start + match[0].length;
    range.setStart(textNode, start);
    range.setEnd(textNode, end);
    const rect = range.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;

    if (currentLineTop === null || Math.abs(rect.top - currentLineTop) > Math.max(4, rect.height * 0.45)) {
      currentLineTop = rect.top;
      lines.push([match[0]]);
    } else {
      lines[lines.length - 1].push(match[0]);
    }
  }

  if (lines.length === 0) {
    return { lineCount: 1, lastLineWordCount: 0 };
  }

  const lastLine = lines[lines.length - 1];
  // Count meaningful words (ignore lone punctuation symbols like "&", "·", "-")
  const meaningfulLastWords = lastLine.filter((token) => /[\p{L}\p{N}]/u.test(token));
  return {
    lineCount: lines.length,
    lastLineWordCount: meaningfulLastWords.length || lastLine.length,
  };
}

/**
 * Joins the final two tokens with a non-breaking space so browsers never leave
 * a lone orphan word on line 2 when wrapping.
 */
function preventOrphanText(raw: string): string {
  const trimmed = raw.trim();
  const parts = trimmed.split(/\s+/);
  if (parts.length < 3) return trimmed;
  const last = parts[parts.length - 1];
  const prev = parts[parts.length - 2];
  // Avoid gluing overly long words (> 14 chars combined) that could break narrow viewports
  if (last.length + prev.length > 18) return trimmed;
  return `${parts.slice(0, -2).join(' ')} ${prev}\u00A0${last}`;
}

export function SmartHeading({
  as = 'h1',
  text,
  className = '',
  maxShrinkPx = 4.5,
  minFontSizePx = 18,
}: SmartHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useLayoutEffect(() => {
    const el = headingRef.current;
    if (!el) return;

    const adjustLayout = () => {
      // Reset to CSS responsive base typography and plain text to measure honestly
      el.style.fontSize = '';
      el.style.textWrap = 'normal';
      el.textContent = text;

      const baseSize = parseFloat(window.getComputedStyle(el).fontSize);
      if (!Number.isFinite(baseSize) || baseSize <= 0) return;

      const initial = measureRenderedLines(el);

      // Case 1: Already fits cleanly on 1 line at full size
      if (initial.lineCount <= 1) {
        return;
      }

      // Case 2: Barely overflowed onto line 2 with just 1 orphan word -> gently shrink to pull it back up to line 1
      if (initial.lineCount === 2 && initial.lastLineWordCount === 1) {
        const floor = Math.max(minFontSizePx, baseSize - maxShrinkPx);
        let fittedOneLine = false;

        for (let size = baseSize - 0.5; size >= floor; size -= 0.5) {
          el.style.fontSize = `${size}px`;
          const check = measureRenderedLines(el);
          if (check.lineCount <= 1) {
            fittedOneLine = true;
            break;
          }
        }

        if (fittedOneLine) {
          return;
        }

        // Couldn't fit on 1 line without becoming too small -> restore full size & balance across 2 lines without an orphan
        el.style.fontSize = '';
      }

      // Multi-line heading: keep generous size, prevent lone orphan word, and apply editorial text-wrap: balance
      el.textContent = preventOrphanText(text);
      el.style.textWrap = 'balance';

      // Final safety check: if balance still produced a 1-word final line, pull up 1px if possible
      const balanced = measureRenderedLines(el);
      if (balanced.lineCount === 2 && balanced.lastLineWordCount === 1) {
        const floor = Math.max(minFontSizePx, baseSize - maxShrinkPx);
        for (let size = baseSize - 0.5; size >= floor; size -= 0.5) {
          el.style.fontSize = `${size}px`;
          const check = measureRenderedLines(el);
          if (check.lineCount <= 1 || check.lastLineWordCount >= 2) {
            break;
          }
        }
      }
    };

    adjustLayout();

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      adjustLayout();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [text, maxShrinkPx, minFontSizePx]);

  const Tag = as;

  return (
    <Tag ref={headingRef} className={className}>
      {text}
    </Tag>
  );
}
