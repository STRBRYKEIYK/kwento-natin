import { useEffect, useState } from 'react';

function splitLongText(text, maxChars) {
  const clean = text.trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  // Split by sentence boundaries first so narrative reads naturally.
  const sentences = clean.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [clean];
  const chunks = [];
  let current = '';

  const pushWordSplit = segment => {
    const words = segment.trim().split(/\s+/);
    let line = '';
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (candidate.length <= maxChars || !line) {
        line = candidate;
      } else {
        chunks.push(line);
        line = word;
      }
    }
    if (line) chunks.push(line);
  };

  for (const raw of sentences) {
    const piece = raw.trim();
    if (!piece) continue;
    if (piece.length > maxChars) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      pushWordSplit(piece);
      continue;
    }
    const candidate = current ? `${current} ${piece}` : piece;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) chunks.push(current);
      current = piece;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

/**
 * Splits ordered text blocks into readable pages without omitting, truncating,
 * or duplicating any character. Accepts strings or `{ text, kind }` objects.
 */
export function splitTextIntoPages(items, maxCharsPerPage = 420) {
  const budget = Math.max(45, Math.floor(maxCharsPerPage));
  const normalized = items
    .map((item, paragraphIndex) =>
      typeof item === 'string'
        ? { text: item.trim(), kind: 'body', paragraphIndex }
        : { text: String(item.text || '').trim(), kind: item.kind || 'body', paragraphIndex },
    )
    .filter(item => item.text.length > 0);

  if (normalized.length === 0) return [[]];

  const pages = [];
  let currentPage = [];
  let currentChars = 0;
  // Paragraph spacing costs roughly a short extra line visually.
  const paraPenalty = Math.max(18, Math.round(budget * 0.08));

  for (const block of normalized) {
    const segments = splitLongText(block.text, budget);
    for (const seg of segments) {
      const cost = seg.length + (currentPage.length > 0 ? paraPenalty : 0);
      if (currentPage.length > 0 && currentChars + cost > budget) {
        pages.push(currentPage);
        currentPage = [];
        currentChars = 0;
      }
      currentPage.push({ text: seg, kind: block.kind, paragraphIndex: block.paragraphIndex });
      currentChars += seg.length + (currentPage.length > 1 ? paraPenalty : 0);
    }
  }
  if (currentPage.length > 0) pages.push(currentPage);
  return pages;
}

/**
 * Estimates a safe character budget from live pixel box and computed font size.
 * `scaleFactor` lets a layout measurement effect step down safely if wrapped text
 * exceeds the container by even 1px.
 */
export function computeCharBudget({
  boxWidth = 340,
  boxHeight = 320,
  fontSizePx = 16,
  lineHeight = 1.62,
  scaleFactor = 1,
}) {
  const safeFont = Math.max(14, fontSizePx);
  // Conservative average glyph width for Cormorant / DM Sans mixed Taglish copy.
  const avgCharWidth = safeFont * 0.6;
  const linePx = safeFont * lineHeight;
  const charsPerLine = Math.max(10, Math.floor((boxWidth - 16) / avgCharWidth));
  const maxLines = Math.max(1, Math.floor((boxHeight - 16) / linePx));
  return Math.max(45, Math.floor(charsPerLine * maxLines * 0.72 * scaleFactor));
}

function readMetrics(stageEl) {
  if (typeof window === 'undefined') {
    return {
      vw: 390,
      vh: 844,
      stageWidth: 358,
      stageHeight: 680,
      rootFontSize: 16,
      fontScale: 1,
      keyboardOpen: false,
    };
  }
  const vv = window.visualViewport;
  const vw = Math.round(vv?.width || window.innerWidth || 390);
  const vh = Math.round(vv?.height || window.innerHeight || 844);
  const innerH = window.innerHeight || vh;
  const keyboardOpen = Boolean(vv && innerH - vv.height > 110 && vw < 900);
  const rootFontSize = parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;
  const stageWidth = Math.round(stageEl?.clientWidth || Math.max(280, vw - 32));
  const stageHeight = Math.round(stageEl?.clientHeight || Math.max(260, vh - 124));
  return {
    vw,
    vh,
    stageWidth,
    stageHeight,
    rootFontSize,
    fontScale: rootFontSize / 16,
    keyboardOpen,
  };
}

export function useViewportMetrics(stageRef) {
  const [metrics, setMetrics] = useState(() => readMetrics(null));

  useEffect(() => {
    const update = () => {
      const next = readMetrics(stageRef?.current || null);
      setMetrics(prev => {
        if (
          prev.vw === next.vw &&
          prev.vh === next.vh &&
          prev.stageWidth === next.stageWidth &&
          prev.stageHeight === next.stageHeight &&
          Math.abs(prev.rootFontSize - next.rootFontSize) < 0.25 &&
          prev.keyboardOpen === next.keyboardOpen
        ) {
          return prev;
        }
        return next;
      });
    };

    update();
    const vv = window.visualViewport;
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    vv?.addEventListener('resize', update);
    vv?.addEventListener('scroll', update);

    let ro;
    if (typeof ResizeObserver !== 'undefined' && stageRef?.current) {
      ro = new ResizeObserver(update);
      ro.observe(stageRef.current);
      ro.observe(document.documentElement);
    }

    document.fonts?.ready?.then(update).catch(() => {});

    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      vv?.removeEventListener('resize', update);
      vv?.removeEventListener('scroll', update);
      ro?.disconnect();
    };
  }, [stageRef]);

  return metrics;
}
