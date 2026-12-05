import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from './libraryData.js';
import { mediaUrl } from '../media.js';
import {
  FOURTH_AUDIO,
  FOURTH_CHAPTERS,
  FOURTH_HOPES,
  FOURTH_LETTER,
  FOURTH_PHOTOS,
} from './fourthMonthsaryData.js';
import './FourthMonthsaryPage.css';

const PAGE_TITLE = 'FOUR MONTHS, A THOUSAND LITTLE THINGS · 12:12';
const INITIAL_GALLERY_COUNT = 6;
const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function shortMonthLabel(monthStr, index) {
  if (!monthStr) return `M${index + 1}`;
  const trimmed = String(monthStr).trim();
  if (trimmed.length <= 6) return trimmed;
  return trimmed.slice(0, 3);
}

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M19 12H5M11 6L5 12L11 18"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LetterIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="3.5"
        y="5.5"
        width="17"
        height="13"
        rx="2.2"
        stroke="currentColor"
        strokeWidth="1.65"
      />
      <path
        d="M4.5 7L12 12.8L19.5 7"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7.5 5.4c0-.9.98-1.46 1.76-1l10.2 6.6a1.15 1.15 0 0 1 0 1.94l-10.2 6.6c-.78.46-1.76-.1-1.76-1V5.4z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6.5" y="5" width="4" height="14" rx="1.2" />
      <rect x="13.5" y="5" width="4" height="14" rx="1.2" />
    </svg>
  );
}

function MusicNoteIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 17.5V6.5l10-2v11"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="6.5" cy="17.5" r="2.5" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="16.5" cy="15.5" r="2.5" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

function VolumeIcon({ muted }) {
  if (muted) {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M11 5L6.5 9H3.5v6h3L11 19V5zM16 9.5l5 5M21 9.5l-5 5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M11 5L6.5 9H3.5v6h3L11 19V5z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 8.8a4.8 4.8 0 0 1 0 6.4M18.3 6.2a8.4 8.4 0 0 1 0 11.6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChevronIcon({ direction = 'right' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={direction === 'left' ? 'M15 6L9 12L15 18' : 'M9 6L15 12L9 18'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 6L18 18M18 6L6 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Clock1212Motif({ uid }) {
  const gradId = `${uid}-clock-ring`;
  return (
    <div className="fm-clock-medallion" aria-hidden="true">
      <svg viewBox="0 0 180 180" className="fm-clock-svg">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f3d6ce" />
            <stop offset="55%" stopColor="#d98b99" />
            <stop offset="100%" stopColor="#d9b78a" />
          </linearGradient>
        </defs>
        <circle cx="90" cy="90" r="84" className="fm-clock-orbit" />
        <circle cx="90" cy="90" r="70" fill="#140f1b" stroke={`url(#${gradId})`} strokeWidth="1.4" />
        <circle cx="90" cy="90" r="61" fill="none" stroke="#f2dcd5" strokeOpacity="0.16" strokeWidth="1" />
        <path
          d="M98 52 A36 36 0 1 0 125 111 A29 29 0 1 1 98 52 Z"
          fill="#e59aaa"
          fillOpacity="0.16"
        />
        <g stroke="#f1d7cf" strokeLinecap="round">
          <line x1="90" y1="32" x2="90" y2="41" strokeWidth="2.1" opacity="0.95" />
          <line x1="119" y1="39.8" x2="115.5" y2="45.8" strokeWidth="1.2" opacity="0.5" />
          <line x1="140.2" y1="61" x2="134.2" y2="64.5" strokeWidth="1.2" opacity="0.5" />
          <line x1="148" y1="90" x2="139" y2="90" strokeWidth="1.8" opacity="0.8" />
          <line x1="140.2" y1="119" x2="134.2" y2="115.5" strokeWidth="1.2" opacity="0.5" />
          <line x1="119" y1="140.2" x2="115.5" y2="134.2" strokeWidth="1.2" opacity="0.5" />
          <line x1="90" y1="148" x2="90" y2="139" strokeWidth="1.8" opacity="0.8" />
          <line x1="61" y1="140.2" x2="64.5" y2="134.2" strokeWidth="1.2" opacity="0.5" />
          <line x1="39.8" y1="119" x2="45.8" y2="115.5" strokeWidth="1.2" opacity="0.5" />
          <line x1="32" y1="90" x2="41" y2="90" strokeWidth="1.8" opacity="0.8" />
          <line x1="39.8" y1="61" x2="45.8" y2="64.5" strokeWidth="1.2" opacity="0.5" />
          <line x1="61" y1="39.8" x2="64.5" y2="45.8" strokeWidth="1.2" opacity="0.5" />
        </g>
        <line x1="90" y1="98" x2="94" y2="56" stroke="#f7e8e3" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="90" y1="99" x2="134" y2="76" stroke="#e59aaa" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="90" cy="90" r="4" fill="#d98b99" stroke="#f7e8e3" strokeWidth="1.4" />
        <text
          x="90"
          y="125"
          textAnchor="middle"
          fill="#f2dad2"
          fontFamily="'Courier Prime', monospace"
          fontSize="12"
          letterSpacing="3"
        >
          12:12
        </text>
      </svg>
    </div>
  );
}

function ArchivalDivider() {
  return (
    <div className="fm-divider" aria-hidden="true">
      <span className="fm-divider-line" />
      <span className="fm-divider-star">✦</span>
      <span className="fm-divider-line" />
    </div>
  );
}

export default function FourthMonthsaryPage() {
  const uid = useId();
  const chapters = useMemo(
    () => (Array.isArray(FOURTH_CHAPTERS) ? FOURTH_CHAPTERS : []),
    [],
  );
  const photos = useMemo(
    () => (Array.isArray(FOURTH_PHOTOS) ? FOURTH_PHOTOS : []),
    [],
  );
  const letterParagraphs = useMemo(
    () => (Array.isArray(FOURTH_LETTER) ? FOURTH_LETTER : []),
    [],
  );
  const hopes = useMemo(
    () => (Array.isArray(FOURTH_HOPES) ? FOURTH_HOPES : []),
    [],
  );

  // Month navigation & visited tracking
  const [activeIndex, setActiveIndex] = useState(0);
  const [visitedIds, setVisitedIds] = useState(() => {
    const firstId = chapters[0]?.id;
    return firstId ? [firstId] : [];
  });

  // Progressive December 3 gallery state (initial 6, toggle to show all 25)
  const [showAllGallery, setShowAllGallery] = useState(false);

  // Letter reveal state & post-render keyboard focus management
  const [letterOpen, setLetterOpen] = useState(false);
  const letterSectionRef = useRef(null);
  const letterPaperRef = useRef(null);
  const openLetterBtnRef = useRef(null);
  const pendingLetterFocusRef = useRef(null); // 'open' | 'open-and-scroll' | 'fold' | null

  // Chapter post-render scroll/focus management (only for Prev/Next buttons; circle clicks keep focus on circle)
  const chapterStageRef = useRef(null);
  const chapterHeadingRef = useRef(null);
  const pendingChapterFocusRef = useRef(false);

  // Single exclusive audio player state (shared across Hero + Monthly Soundtrack, zero autoplay)
  const [selectedSongIndex, setSelectedSongIndex] = useState(0);
  const audioRef = useRef(null);
  const audioRequestRef = useRef(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioError, setAudioError] = useState(false);

  // Lightbox modal state
  const [modalState, setModalState] = useState(null);
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);
  const lastTriggerRef = useRef(null);

  const activeChapter = chapters[activeIndex] || null;
  const chapterSongs = useMemo(
    () => (Array.isArray(activeChapter?.songs) ? activeChapter.songs : []),
    [activeChapter],
  );
  const chapterPhotos = useMemo(
    () => (Array.isArray(activeChapter?.photos) ? activeChapter.photos : []),
    [activeChapter],
  );
  const chapterHighlights = useMemo(
    () => (Array.isArray(activeChapter?.highlights) ? activeChapter.highlights : []),
    [activeChapter],
  );

  const activeTrack = useMemo(() => {
    const chosen = chapterSongs[selectedSongIndex] || chapterSongs[0];
    if (chosen?.src) {
      return {
        id: chosen.id || chosen.title,
        title: chosen.title || 'Soundtrack',
        src: chosen.src,
        note: chosen.note || '',
        monthLabel: activeChapter?.label || activeChapter?.month || '',
      };
    }
    if (FOURTH_AUDIO) {
      return {
        id: 'default-audio',
        title: 'Paru-Paro',
        src: FOURTH_AUDIO,
        note: '',
        monthLabel: '',
      };
    }
    return null;
  }, [chapterSongs, selectedSongIndex, activeChapter]);

  const resolvedAudioSrc = useMemo(
    () => (activeTrack?.src ? mediaUrl(activeTrack.src) : ''),
    [activeTrack],
  );

  const resetExclusiveAudio = useCallback(() => {
    audioRequestRef.current += 1;
    const el = audioRef.current;
    if (el) {
      el.pause();
      try {
        el.currentTime = 0;
      } catch {
        // Ignore if metadata not loaded yet
      }
    }
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setAudioError(false);
  }, []);

  // Set page title & clean up on unmount
  useEffect(() => {
    const previousTitle = document.title;
    const previousMargin = document.body.style.margin;
    document.body.style.margin = '0';
    document.title = PAGE_TITLE;
    return () => {
      document.title = previousTitle;
      document.body.style.margin = previousMargin;
    };
  }, []);

  // Mark active chapter visited & handle post-render focus/scroll for Prev/Next navigation
  useEffect(() => {
    const current = chapters[activeIndex];
    if (current?.id) {
      setVisitedIds((prev) =>
        prev.includes(current.id) ? prev : [...prev, current.id],
      );
    }
    if (pendingChapterFocusRef.current) {
      pendingChapterFocusRef.current = false;
      window.requestAnimationFrame(() => {
        chapterStageRef.current?.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        });
        chapterHeadingRef.current?.focus({ preventScroll: true });
      });
    }
  }, [activeIndex, chapters]);

  // Post-render keyboard focus for letter reveal / fold
  useEffect(() => {
    const intent = pendingLetterFocusRef.current;
    if (!intent) return;
    pendingLetterFocusRef.current = null;

    if ((intent === 'open' || intent === 'open-and-scroll') && letterOpen) {
      window.requestAnimationFrame(() => {
        if (intent === 'open-and-scroll') {
          letterSectionRef.current?.scrollIntoView({
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
            block: 'start',
          });
        }
        letterPaperRef.current?.focus({ preventScroll: true });
      });
    } else if (intent === 'fold' && !letterOpen) {
      window.requestAnimationFrame(() => {
        openLetterBtnRef.current?.focus({ preventScroll: true });
      });
    }
  }, [letterOpen]);

  // Select a month chapter: pause/reset exclusive audio and load new month's first song (NO autoplay)
  const selectChapter = useCallback(
    (index, moveFocusAfterRender = false) => {
      if (index < 0 || index >= chapters.length) return;
      if (index !== activeIndex) {
        resetExclusiveAudio();
        setSelectedSongIndex(0);
      }
      pendingChapterFocusRef.current = moveFocusAfterRender;
      setActiveIndex(index);
      const id = chapters[index]?.id;
      if (id) {
        setVisitedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      }
    },
    [chapters, activeIndex, resetExclusiveAudio],
  );

  // Select a song within the active month: pause/reset and load without autoplay
  const selectSong = useCallback(
    (songIdx) => {
      if (songIdx < 0 || songIdx >= chapterSongs.length) return;
      if (songIdx === selectedSongIndex) return;
      resetExclusiveAudio();
      setSelectedSongIndex(songIdx);
    },
    [chapterSongs.length, selectedSongIndex, resetExclusiveAudio],
  );

  // Top bar "Read the Letter" shortcut
  const jumpToLetter = useCallback(() => {
    if (letterOpen) {
      window.requestAnimationFrame(() => {
        letterSectionRef.current?.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        });
        letterPaperRef.current?.focus({ preventScroll: true });
      });
      return;
    }
    pendingLetterFocusRef.current = 'open-and-scroll';
    setLetterOpen(true);
  }, [letterOpen]);

  // Envelope "Open the 12:12 Letter" button
  const handleOpenLetter = useCallback(() => {
    pendingLetterFocusRef.current = 'open';
    setLetterOpen(true);
  }, []);

  // "Fold letter" button
  const handleFoldLetter = useCallback(() => {
    pendingLetterFocusRef.current = 'fold';
    setLetterOpen(false);
  }, []);

  // Audio handlers (explicit Play/Pause, zero autoplay)
  const handleTogglePlay = useCallback(async () => {
    const el = audioRef.current;
    if (!el || !resolvedAudioSrc) return;
    const request = ++audioRequestRef.current;
    setAudioError(false);
    if (el.paused) {
      try {
        await el.play();
        if (request !== audioRequestRef.current) return;
        setIsPlaying(true);
      } catch {
        if (request !== audioRequestRef.current) return;
        setIsPlaying(false);
        setAudioError(true);
      }
    } else {
      el.pause();
      setIsPlaying(false);
    }
  }, [resolvedAudioSrc]);

  const handleToggleMute = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    const nextMuted = !el.muted;
    el.muted = nextMuted;
    setIsMuted(nextMuted);
  }, []);

  const handleSeek = useCallback((event) => {
    const el = audioRef.current;
    const nextTime = Number(event.target.value);
    if (!el || !Number.isFinite(nextTime)) return;
    el.currentTime = nextTime;
    setCurrentTime(nextTime);
  }, []);

  // Open lightbox for a month's photo spread (viewer set = all photos in that month)
  const openChapterPhotoAt = useCallback(
    (index, triggerEl) => {
      if (!chapterPhotos.length) return;
      lastTriggerRef.current = triggerEl || document.activeElement;
      const safeIndex = Math.max(0, Math.min(index, chapterPhotos.length - 1));
      setModalState({
        items: chapterPhotos.map((p) => ({
          src: mediaUrl(p.src),
          alt: p.alt || p.caption || `${activeChapter?.label || 'Month'} photo`,
          caption: p.caption || '',
        })),
        index: safeIndex,
      });
    },
    [chapterPhotos, activeChapter],
  );

  // Open lightbox for December 3 gallery (viewer set = ALL 25 photos even when collapsed to 6)
  const openGalleryAt = useCallback(
    (index, triggerEl) => {
      if (!photos.length) return;
      lastTriggerRef.current = triggerEl || document.activeElement;
      const safeIndex = Math.max(0, Math.min(index, photos.length - 1));
      setModalState({
        items: photos.map((p) => ({
          src: mediaUrl(p.src),
          alt: p.alt || p.caption || 'December 3, 2026 photo',
          caption: p.caption || '',
        })),
        index: safeIndex,
      });
    },
    [photos],
  );

  // Open lightbox for a memory card photo
  const openMemoryPhoto = useCallback(
    (memory, triggerEl) => {
      if (!memory?.image) return;
      const inMonthSpread = chapterPhotos.findIndex((p) => p.src === memory.image);
      if (inMonthSpread >= 0) {
        openChapterPhotoAt(inMonthSpread, triggerEl);
        return;
      }
      const inGallery = photos.findIndex((p) => p.src === memory.image);
      if (inGallery >= 0) {
        openGalleryAt(inGallery, triggerEl);
        return;
      }
      lastTriggerRef.current = triggerEl || document.activeElement;
      setModalState({
        items: [
          {
            src: mediaUrl(memory.image),
            alt: memory.alt || memory.title || 'Memory photo',
            caption: [memory.title, memory.date].filter(Boolean).join(' · '),
          },
        ],
        index: 0,
      });
    },
    [chapterPhotos, photos, openChapterPhotoAt, openGalleryAt],
  );

  const closeModal = useCallback(() => {
    setModalState(null);
    const trigger = lastTriggerRef.current;
    window.requestAnimationFrame(() => {
      if (trigger && typeof trigger.focus === 'function') {
        trigger.focus();
      }
    });
  }, []);

  const stepModal = useCallback((delta) => {
    setModalState((prev) => {
      if (!prev || prev.items.length <= 1) return prev;
      const nextIndex = (prev.index + delta + prev.items.length) % prev.items.length;
      return { ...prev, index: nextIndex };
    });
  }, []);

  // Lightbox keyboard handling, focus trap, and scroll lock
  const modalOpen = Boolean(modalState);
  useEffect(() => {
    if (!modalOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepModal(1);
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepModal(-1);
        return;
      }
      if (event.key === 'Tab' && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [modalOpen, closeModal, stepModal]);

  const visitedCount = visitedIds.length;
  const allVisited = chapters.length > 0 && visitedCount >= chapters.length;
  const visibleGalleryPhotos = showAllGallery
    ? photos
    : photos.slice(0, INITIAL_GALLERY_COUNT);
  const hasMoreGalleryPhotos = photos.length > INITIAL_GALLERY_COUNT;
  const activeModalItem = modalState ? modalState.items[modalState.index] : null;
  const hasMultipleModalItems = Boolean(modalState && modalState.items.length > 1);

  return (
    <div className="fm-page">
      <div className="fm-ambient-glow" aria-hidden="true" />

      {/* Top Sticky Bar */}
      <header className="fm-topbar">
        <div className="fm-topbar-inner">
          <Link to={libraryHref('/four-months')} className="fm-back-link">
            <BackIcon />
            <span>Library</span>
          </Link>

          <div className="fm-topbar-actions">
            <span className="fm-time-stamp" aria-label="12:12 AM Manila">
              12:12 AM
            </span>
            <button
              type="button"
              className="fm-letter-shortcut"
              onClick={jumpToLetter}
            >
              <LetterIcon />
              <span>Read the Letter</span>
            </button>
          </div>
        </div>
      </header>

      <main className="fm-main">
        {/* Hero Masthead */}
        <section className="fm-hero" aria-labelledby="fm-hero-title">
          <p className="fm-eyebrow">
            FOURTH MONTHSARY · DECEMBER 6, 2026 · 12:12 AM MANILA
          </p>

          <Clock1212Motif uid={uid} />

          <h1 id="fm-hero-title" className="fm-title">
            Four Months,{' '}
            <span className="fm-title-italic">A Thousand Little Things</span>
          </h1>

          <p className="fm-subtitle">
            Not just the days we celebrated, but everything that happened in between.
          </p>

          <p className="fm-dedication">
            Para sa aking Chica. With love, always — Chico.
          </p>

          {/* 122 days / 4 months / 1 story ledger */}
          <dl className="fm-ledger" aria-label="Monthsary milestones">
            <div className="fm-ledger-item">
              <dt className="fm-ledger-label">DAYS</dt>
              <dd className="fm-ledger-value">122</dd>
            </div>
            <div className="fm-ledger-item">
              <dt className="fm-ledger-label">MONTHS</dt>
              <dd className="fm-ledger-value">4</dd>
            </div>
            <div className="fm-ledger-item">
              <dt className="fm-ledger-label">STORY</dt>
              <dd className="fm-ledger-value">1</dd>
            </div>
          </dl>

          {/* Single Exclusive Shared Audio Player (No Autoplay) */}
          {resolvedAudioSrc ? (
            <div className="fm-audio-bar" role="region" aria-label="Soundtrack controls">
              <audio
                ref={audioRef}
                src={resolvedAudioSrc}
                preload="metadata"
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
                onEnded={() => setIsPlaying(false)}
                onPause={() => setIsPlaying(false)}
                onPlay={() => setIsPlaying(true)}
                onError={() => {
                  setIsPlaying(false);
                  setAudioError(true);
                }}
              />
              <button
                type="button"
                className={`fm-audio-btn fm-audio-play${isPlaying ? ' is-playing' : ''}`}
                onClick={handleTogglePlay}
                aria-label={isPlaying ? 'Pause music' : 'Play music'}
                aria-pressed={isPlaying}
              >
                {isPlaying ? <PauseIcon /> : <PlayIcon />}
              </button>

              <div className="fm-audio-center">
                <div className="fm-audio-meta">
                  <span className="fm-audio-title">
                    {activeTrack?.monthLabel
                      ? `${activeTrack.monthLabel} · ${activeTrack.title}`
                      : activeTrack?.title}
                  </span>
                  <span className="fm-audio-time">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>
                <input
                  type="range"
                  className="fm-audio-scrubber"
                  min={0}
                  max={duration > 0 ? duration : 100}
                  step={0.1}
                  value={Math.min(currentTime, duration || 100)}
                  onChange={handleSeek}
                  aria-label="Seek soundtrack position"
                  disabled={duration <= 0}
                />
                {audioError ? (
                  <p className="fm-audio-note" role="status">
                    Tap play again to listen with sound.
                  </p>
                ) : null}
              </div>

              <button
                type="button"
                className="fm-audio-btn fm-audio-mute"
                onClick={handleToggleMute}
                aria-label={isMuted ? 'Unmute music' : 'Mute music'}
                aria-pressed={isMuted}
              >
                <VolumeIcon muted={isMuted} />
              </button>
            </div>
          ) : null}
        </section>

        <ArchivalDivider />

        {/* Dynamic Five-Calendar-Month Journey (AUG · SEP · OCT · NOV · DEC) */}
        {chapters.length > 0 ? (
          <section className="fm-journey" aria-labelledby="fm-journey-heading">
            <div className="fm-section-head">
              <p className="fm-section-kicker">
                MONTHLY HIGHLIGHTS · AUGUST TO DECEMBER 2026
              </p>
              <h2 id="fm-journey-heading" className="fm-section-title">
                Every Month Along the Thread
              </h2>
              <p className="fm-visit-status" aria-live="polite">
                {allVisited
                  ? `All ${chapters.length} months visited`
                  : `Visited ${visitedCount} of ${chapters.length} months · tap a month to explore`}
              </p>
            </div>

            {/* Dynamic Linked Month Circles */}
            <nav
              className="fm-month-track"
              aria-label="Choose a calendar month"
              style={{ '--fm-month-count': chapters.length }}
            >
              <div className="fm-month-thread" aria-hidden="true" />
              <ol className="fm-month-list">
                {chapters.map((chapter, idx) => {
                  const isActive = idx === activeIndex;
                  const isVisited = visitedIds.includes(chapter.id);
                  return (
                    <li key={chapter.id || idx} className="fm-month-item">
                      <button
                        type="button"
                        className={`fm-month-circle${isActive ? ' is-active' : ''}${
                          isVisited ? ' is-visited' : ''
                        }`}
                        aria-current={isActive ? 'step' : undefined}
                        aria-controls={`fm-chapter-panel-${chapter.id || idx}`}
                        onClick={() => selectChapter(idx, false)}
                      >
                        <span className="fm-month-num">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="fm-month-short">
                          {shortMonthLabel(chapter.month, idx)}
                        </span>
                        <span
                          className="fm-month-visited-dot"
                          aria-hidden="true"
                        />
                        <span className="fm-sr-only">
                          {chapter.label || chapter.month}: {chapter.title}
                          {isVisited ? ' (visited)' : ''}
                        </span>
                      </button>
                      <span className="fm-month-caption" aria-hidden="true">
                        {chapter.label || chapter.month}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </nav>

            {/* Active Chapter Photo-Led Spread + Highlights + Monthly Songs + Memories */}
            {activeChapter ? (
              <div
                ref={chapterStageRef}
                id={`fm-chapter-panel-${activeChapter.id || activeIndex}`}
                className="fm-chapter-stage"
                key={activeChapter.id || activeIndex}
              >
                <div className="fm-chapter-header">
                  <span className="fm-chapter-badge">
                    {String(activeIndex + 1).padStart(2, '0')} / {String(chapters.length).padStart(2, '0')} · {activeChapter.label || activeChapter.month}
                  </span>
                  <h3
                    ref={chapterHeadingRef}
                    tabIndex={-1}
                    className="fm-chapter-title"
                  >
                    {activeChapter.title}
                  </h3>
                  {activeChapter.intro ? (
                    <p className="fm-chapter-intro">{activeChapter.intro}</p>
                  ) : null}
                </div>

                {/* Three Key Monthly Highlights */}
                {chapterHighlights.length > 0 ? (
                  <div className="fm-highlights-block" aria-label={`Highlights of ${activeChapter.label || activeChapter.month}`}>
                    <p className="fm-subblock-label">HIGHLIGHTS NG {activeChapter.label || activeChapter.month}</p>
                    <ol className="fm-highlights-list">
                      {chapterHighlights.map((item, hIdx) => (
                        <li key={hIdx} className="fm-highlight-item">
                          <span className="fm-highlight-index" aria-hidden="true">
                            {String(hIdx + 1).padStart(2, '0')}
                          </span>
                          <span className="fm-highlight-text">{item}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ) : null}

                {/* Photo-Led Monthly Collage / Spread */}
                {chapterPhotos.length > 0 ? (
                  <div className="fm-spread-block">
                    <div className="fm-spread-head">
                      <p className="fm-subblock-label">
                        MGA LITRATO NG {activeChapter.label || activeChapter.month} · {chapterPhotos.length} FRAMES
                      </p>
                      {activeChapter.albumHref ? (
                        <Link to={activeChapter.albumHref} className="fm-album-link">
                          <span>Buksan ang album</span>
                          <ChevronIcon direction="right" />
                        </Link>
                      ) : null}
                    </div>

                    <div
                      className={`fm-spread-grid fm-spread-count-${Math.min(chapterPhotos.length, 5)}`}
                    >
                      {chapterPhotos.map((photo, pIdx) => (
                        <figure
                          key={`${photo.src}-${pIdx}`}
                          className={`fm-spread-card${pIdx === 0 ? ' is-lead' : ''}`}
                        >
                          <button
                            type="button"
                            className="fm-spread-btn"
                            onClick={(e) => openChapterPhotoAt(pIdx, e.currentTarget)}
                            aria-label={`Open full photo ${pIdx + 1} of ${chapterPhotos.length}: ${photo.caption || photo.alt}`}
                          >
                            <span className="fm-spread-frame">
                              <img
                                src={mediaUrl(photo.src)}
                                alt={photo.alt || photo.caption || `${activeChapter.label} photo ${pIdx + 1}`}
                                loading="lazy"
                              />
                            </span>
                            {photo.caption ? (
                              <span className="fm-spread-caption">{photo.caption}</span>
                            ) : null}
                          </button>
                        </figure>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* Monthly Song Playlist (Connected to Single Exclusive Audio Player) */}
                {chapterSongs.length > 0 ? (
                  <div
                    className="fm-songs-block"
                    role="region"
                    aria-label={`Mga kanta ng ${activeChapter.label || activeChapter.month}`}
                  >
                    <div className="fm-songs-head">
                      <div className="fm-songs-title-wrap">
                        <MusicNoteIcon />
                        <div>
                          <p className="fm-subblock-label">
                            MGA KANTA NG {activeChapter.label || activeChapter.month}
                          </p>
                          <p className="fm-songs-now">
                            {activeTrack?.title}
                            {isPlaying ? ' · Playing' : ' · Ready to play'}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        className={`fm-songs-play-btn${isPlaying ? ' is-playing' : ''}`}
                        onClick={handleTogglePlay}
                        aria-label={
                          isPlaying
                            ? `Pause ${activeTrack?.title || 'song'}`
                            : `Play ${activeTrack?.title || 'song'}`
                        }
                        aria-pressed={isPlaying}
                      >
                        {isPlaying ? <PauseIcon /> : <PlayIcon />}
                        <span>{isPlaying ? 'Pause' : 'Play'}</span>
                      </button>
                    </div>

                    <div className="fm-songs-list" role="group" aria-label="Select a song for this month">
                      {chapterSongs.map((song, sIdx) => {
                        const isSelected = sIdx === selectedSongIndex;
                        return (
                          <button
                            key={song.id || `${song.title}-${sIdx}`}
                            type="button"
                            className={`fm-song-pill${isSelected ? ' is-selected' : ''}`}
                            aria-pressed={isSelected}
                            onClick={() => selectSong(sIdx)}
                          >
                            <span className="fm-song-num">
                              {String(sIdx + 1).padStart(2, '0')}
                            </span>
                            <span className="fm-song-name">{song.title}</span>
                          </button>
                        );
                      })}
                    </div>

                    {activeTrack?.note ? (
                      <p className="fm-song-note">{activeTrack.note}</p>
                    ) : null}
                  </div>
                ) : null}

                {/* Curated Memories & Chica's Exact Words */}
                <div className="fm-memory-list">
                  {(activeChapter.memories || []).map((memory, mIdx) => {
                    const isExternalHref =
                      typeof memory.href === 'string' &&
                      /^https?:\/\//i.test(memory.href);
                    return (
                      <article
                        key={memory.id || mIdx}
                        className="fm-memory-card"
                      >
                        <header className="fm-memory-head">
                          {memory.date ? (
                            <span className="fm-memory-date">{memory.date}</span>
                          ) : null}
                          <h4 className="fm-memory-title">{memory.title}</h4>
                        </header>

                        {memory.image ? (
                          <figure className="fm-memory-figure">
                            <button
                              type="button"
                              className="fm-memory-photo-btn"
                              onClick={(e) =>
                                openMemoryPhoto(memory, e.currentTarget)
                              }
                              aria-label={`View full photo: ${memory.alt || memory.title}`}
                            >
                              <span className="fm-memory-matte">
                                <img
                                  src={mediaUrl(memory.image)}
                                  alt={memory.alt || memory.title}
                                  loading="lazy"
                                />
                              </span>
                              <span className="fm-photo-hint">View full photo</span>
                            </button>
                          </figure>
                        ) : null}

                        {memory.text ? (
                          <p className="fm-memory-text">{memory.text}</p>
                        ) : null}

                        {/* Chica's exact words — prominently highlighted */}
                        {memory.quote?.text ? (
                          <figure className="fm-quote-block">
                            <span className="fm-quote-mark" aria-hidden="true">
                              “
                            </span>
                            <blockquote className="fm-quote-text">
                              {memory.quote.text}
                            </blockquote>
                            {(memory.quote.speaker || memory.quote.date) ? (
                              <figcaption className="fm-quote-meta">
                                {memory.quote.speaker ? (
                                  <span className="fm-quote-speaker">
                                    — {memory.quote.speaker}
                                  </span>
                                ) : null}
                                {memory.quote.date ? (
                                  <span className="fm-quote-date">
                                    {memory.quote.date}
                                  </span>
                                ) : null}
                              </figcaption>
                            ) : null}
                          </figure>
                        ) : null}

                        {memory.href ? (
                          <div className="fm-memory-link-wrap">
                            {isExternalHref ? (
                              <a
                                href={memory.href}
                                className="fm-memory-link"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <span>Revisit this keepsake</span>
                                <ChevronIcon direction="right" />
                              </a>
                            ) : (
                              <Link to={memory.href} className="fm-memory-link">
                                <span>Revisit this keepsake</span>
                                <ChevronIcon direction="right" />
                              </Link>
                            )}
                          </div>
                        ) : null}
                      </article>
                    );
                  })}
                </div>

                {/* Chapter Prev / Next controls (post-render focus to NEW chapter heading) */}
                <div className="fm-chapter-nav">
                  <button
                    type="button"
                    className="fm-chapter-nav-btn"
                    onClick={() => selectChapter(activeIndex - 1, true)}
                    disabled={activeIndex === 0}
                  >
                    <ChevronIcon direction="left" />
                    <span>
                      {activeIndex > 0
                        ? chapters[activeIndex - 1].label || chapters[activeIndex - 1].month
                        : 'Start'}
                    </span>
                  </button>

                  {activeIndex < chapters.length - 1 ? (
                    <button
                      type="button"
                      className="fm-chapter-nav-btn fm-chapter-nav-next"
                      onClick={() => selectChapter(activeIndex + 1, true)}
                    >
                      <span>
                        Next: {chapters[activeIndex + 1].label || chapters[activeIndex + 1].month}
                      </span>
                      <ChevronIcon direction="right" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="fm-chapter-nav-btn fm-chapter-nav-next"
                      onClick={jumpToLetter}
                    >
                      <span>Open the 12:12 Letter</span>
                      <ChevronIcon direction="right" />
                    </button>
                  )}
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        <ArchivalDivider />

        {/* December 3, 2026 · Malate Progressive 25-Photo Gallery */}
        {photos.length > 0 ? (
          <section className="fm-gallery" aria-labelledby="fm-gallery-heading">
            <div className="fm-section-head">
              <p className="fm-section-kicker">
                DECEMBER 3, 2026 · MALATE · {photos.length} PHOTOS
              </p>
              <h2 id="fm-gallery-heading" className="fm-section-title">
                December 3, 2026 · Malate
              </h2>
              <p className="fm-section-sub">
                Tap any photograph to view all {photos.length} frames in full size.
              </p>
            </div>

            <div className="fm-gallery-grid">
              {visibleGalleryPhotos.map((photo, index) => (
                <figure key={`${photo.src}-${index}`} className="fm-gallery-card">
                  <button
                    type="button"
                    className="fm-gallery-btn"
                    onClick={(e) => openGalleryAt(index, e.currentTarget)}
                    aria-label={`Open full photo ${index + 1} of ${photos.length}: ${photo.caption || photo.alt}`}
                  >
                    <span className="fm-gallery-frame">
                      <img
                        src={mediaUrl(photo.src)}
                        alt={photo.alt || photo.caption || `December 3 photo ${index + 1}`}
                        loading="lazy"
                      />
                    </span>
                    <span className="fm-gallery-meta">
                      <span className="fm-gallery-index">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {photo.caption ? (
                        <span className="fm-gallery-caption">{photo.caption}</span>
                      ) : null}
                    </span>
                  </button>
                </figure>
              ))}
            </div>

            {hasMoreGalleryPhotos ? (
              <div className="fm-gallery-more-wrap">
                <button
                  type="button"
                  className="fm-gallery-more-btn"
                  onClick={() => setShowAllGallery((prev) => !prev)}
                  aria-expanded={showAllGallery}
                >
                  {showAllGallery
                    ? 'Show fewer photos'
                    : `Show all ${photos.length} photos`}
                </button>
              </div>
            ) : null}
          </section>
        ) : null}

        {/* Looking Ahead / Hopes */}
        {hopes.length > 0 ? (
          <>
            <ArchivalDivider />
            <section className="fm-hopes" aria-labelledby="fm-hopes-heading">
              <div className="fm-section-head">
                <p className="fm-section-kicker">LOOKING AHEAD</p>
                <h2 id="fm-hopes-heading" className="fm-section-title">
                  What We Keep Choosing
                </h2>
              </div>

              <div className="fm-hopes-grid">
                {hopes.map((hope, idx) => (
                  <article key={hope.title || idx} className="fm-hope-card">
                    <span className="fm-hope-numeral" aria-hidden="true">
                      {ROMAN_NUMERALS[idx] || idx + 1}
                    </span>
                    <h3 className="fm-hope-title">{hope.title}</h3>
                    <p className="fm-hope-text">{hope.text}</p>
                  </article>
                ))}
              </div>
            </section>
          </>
        ) : null}

        <ArchivalDivider />

        {/* Final Substantial 12:12 Letter Reveal (Immediately Accessible, Warm Invitation) */}
        <section
          ref={letterSectionRef}
          id="fourth-letter"
          className="fm-letter-section"
          aria-labelledby="fm-letter-heading"
        >
          <div className="fm-section-head">
            <p className="fm-section-kicker">12:12 AM · DECEMBER 6, 2026</p>
            <h2 id="fm-letter-heading" className="fm-section-title">
              A Letter for Our Fourth Month
            </h2>
            <p className="fm-section-sub">
              Para sa’yo, kapag handa ka nang buksan.
            </p>
          </div>

          {!letterOpen ? (
            <div className="fm-envelope-card">
              <div className="fm-envelope-flap" aria-hidden="true" />
              <div className="fm-envelope-seal" aria-hidden="true">
                <span>12:12</span>
              </div>
              <p className="fm-envelope-to">Para sa aking Chica</p>
              <p className="fm-envelope-hint">
                Four months, a thousand little things.
              </p>
              <button
                ref={openLetterBtnRef}
                type="button"
                className="fm-open-letter-btn"
                onClick={handleOpenLetter}
                aria-expanded={letterOpen}
                aria-controls="fm-letter-body"
              >
                <LetterIcon />
                <span>Open the 12:12 Letter</span>
              </button>
            </div>
          ) : (
            <article
              ref={letterPaperRef}
              id="fm-letter-body"
              tabIndex={-1}
              className="fm-letter-paper"
              aria-label="Fourth monthsary letter for Chica"
            >
              <div className="fm-letter-paper-top">
                <span className="fm-letter-stamp">12:12 AM · MANILA</span>
                <button
                  type="button"
                  className="fm-letter-fold-btn"
                  onClick={handleFoldLetter}
                  aria-expanded={letterOpen}
                  aria-controls="fm-letter-body"
                >
                  Fold letter
                </button>
              </div>

              <div className="fm-letter-paragraphs">
                {letterParagraphs.map((paragraph, idx) => {
                  const isDateline = idx === 0;
                  const isGreeting = idx === 1;
                  const isSignoff =
                    idx === letterParagraphs.length - 1 &&
                    letterParagraphs.length > 2;
                  return (
                    <p
                      key={idx}
                      className={`fm-letter-p${isDateline ? ' is-dateline' : ''}${
                        isGreeting ? ' is-greeting' : ''
                      }${isSignoff ? ' is-signoff' : ''}`}
                    >
                      {paragraph}
                    </p>
                  );
                })}
              </div>

              <footer className="fm-letter-signoff">
                <span className="fm-letter-ledger">
                  122 DAYS · 4 MONTHS · 1 STORY · 12:12 AM
                </span>
              </footer>
            </article>
          )}
        </section>

        {/* Footer Return */}
        <footer className="fm-footer">
          <Link to={libraryHref('/four-months')} className="fm-footer-link">
            <BackIcon />
            <span>Return to the Library</span>
          </Link>
        </footer>
      </main>

      {/* Keyboard-Accessible Full-Photo Lightbox Modal */}
      {modalState && activeModalItem ? (
        <div
          className="fm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeModalItem.caption || activeModalItem.alt}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div ref={modalRef} className="fm-modal-shell">
            <div className="fm-modal-topbar">
              <span className="fm-modal-counter">
                {modalState.index + 1} / {modalState.items.length}
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                className="fm-modal-icon-btn"
                onClick={closeModal}
                aria-label="Close photo viewer"
              >
                <CloseIcon />
              </button>
            </div>

            <div className="fm-modal-stage">
              <img
                src={activeModalItem.src}
                alt={activeModalItem.alt}
                className="fm-modal-img"
              />
            </div>

            <div className="fm-modal-footer">
              {activeModalItem.caption ? (
                <p className="fm-modal-caption">{activeModalItem.caption}</p>
              ) : (
                <p className="fm-modal-caption fm-modal-caption-muted">
                  {activeModalItem.alt}
                </p>
              )}

              {hasMultipleModalItems ? (
                <div className="fm-modal-controls">
                  <button
                    type="button"
                    className="fm-modal-nav-btn"
                    onClick={() => stepModal(-1)}
                    aria-label="Previous photo"
                  >
                    <ChevronIcon direction="left" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    className="fm-modal-nav-btn"
                    onClick={() => stepModal(1)}
                    aria-label="Next photo"
                  >
                    <span>Next</span>
                    <ChevronIcon direction="right" />
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
