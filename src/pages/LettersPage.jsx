import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { mediaUrl } from '../media.js';
import {
  BOARD_PHOTO,
  LETTER_PARAGRAPHS,
  LETTERS,
  PIN_STORAGE_KEY,
} from './lettersData.js';
import '../library/styles.css';
import './LettersPage.css';

const PAGE_TITLE = '11:11 PM · THE LETTERS I NEVER PUT AWAY';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const ZOOM_STEPS = [1, 1.5, 2.25];

const VALID_LETTER_IDS = new Set(LETTERS.map((letter) => letter.id));

const LETTER_META = {
  flower: {
    index: '01',
    kind: 'Sobre na may bulaklak',
    shortDesc: 'Kraft envelope na may puting bulaklak, munting avocado, at buong liham ng monthsary.',
    closedLabel: 'Nakasara · Harap',
    closedNote: 'Ang kraft na sobre na may puting papel na bulaklak at munting tala sa ibaba.',
    backLabel: 'Likod ng sobre',
    backNote: 'Ang likod ng sobre kung saan nakasulat ang mga pangalan natin.',
    stageNotes: [
      'Bukas na ang takip ng sobre at bahagyang sumisilip ang nakatago sa loob.',
      'Ang nakatuping kraft na papel na may munting sticker ng avocado at puso.',
      'Ang buong liham ng monthsary — nakaladlad nang buo para basahin ang bawat sulat-kamay.',
    ],
  },
  scrapbook: {
    index: '02',
    kind: 'Munting kraft scrapbook',
    shortDesc: 'Matangkad na nakatuping kraft scrapbook na may puso, 11:11, mga litrato, at buong liham.',
    closedLabel: 'Nakasara · Pabalat',
    closedNote: 'Ang pabalat ng munting kraft scrapbook na may puso at mga pangalan natin.',
    stageNotes: [
      'Unang buklat — mga litrato natin at ang munting 11:11 sa kaliwang pahina.',
      'Buong pagkakabuklat — tatlong bahagi na may mga litrato, buong liham sa gitna, at kalendaryo ng Agosto.',
    ],
  },
};

function resolveLetterMedia(path) {
  const resolved = mediaUrl(path);
  if (
    import.meta.env.DEV &&
    import.meta.env.MODE !== 'test' &&
    resolved === path &&
    resolved.startsWith('/')
  ) {
    return `/public${resolved}`;
  }
  return resolved;
}

function getLetterMeta(letter) {
  return (
    LETTER_META[letter.id] || {
      index: '01',
      kind: 'Liham na papel',
      shortDesc: letter.title,
      closedLabel: 'Nakasara',
      closedNote: letter.title,
      backLabel: 'Likod',
      backNote: `Likod ng ${letter.title}`,
      stageNotes: letter.labels,
    }
  );
}

function getLetterViews(letter) {
  const meta = getLetterMeta(letter);
  const views = [
    {
      key: 'closed',
      view: 'closed',
      stageIndex: -1,
      shortLabel: 'Nakasara',
      label: meta.closedLabel,
      src: letter.closed,
      note: meta.closedNote,
      alt: `${letter.title} — ${meta.closedLabel}`,
    },
  ];

  if (letter.back) {
    views.push({
      key: 'back',
      view: 'back',
      stageIndex: -1,
      shortLabel: 'Likod',
      label: meta.backLabel,
      src: letter.back,
      note: meta.backNote,
      alt: `${letter.title} — ${meta.backLabel}`,
    });
  }

  letter.stages.forEach((src, index) => {
    const stageLabel = letter.labels[index] || `Yugto ${index + 1}`;
    views.push({
      key: `stage-${index}`,
      view: 'stage',
      stageIndex: index,
      shortLabel: `${index + 1}. ${stageLabel}`,
      label: `Yugto ${index + 1} ng ${letter.stages.length} · ${stageLabel}`,
      stageLabel,
      src,
      note: meta.stageNotes[index] || stageLabel,
      alt: `${letter.title} — ${stageLabel}`,
    });
  });

  return views;
}

function getActiveView(letter, letterState) {
  const views = getLetterViews(letter);
  if (letterState.view === 'back' && letter.back) {
    return views.find((item) => item.view === 'back') || views[0];
  }
  if (letterState.view === 'stage') {
    const safeIndex = Math.max(0, Math.min(letterState.stageIndex, letter.stages.length - 1));
    return views.find((item) => item.view === 'stage' && item.stageIndex === safeIndex) || views[0];
  }
  return views[0];
}

function createInitialLetterStates() {
  return Object.fromEntries(
    LETTERS.map((letter) => [letter.id, { view: 'closed', stageIndex: 0 }])
  );
}

function readPinnedStorage() {
  try {
    const storage = typeof window !== 'undefined' ? window.localStorage : null;
    if (!storage) {
      return { ids: [], status: 'unavailable' };
    }
    const raw = storage.getItem(PIN_STORAGE_KEY);
    if (raw === null) {
      return { ids: [], status: 'idle' };
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { ids: [], status: 'malformed' };
    }
    const cleaned = [];
    let hadInvalid = false;
    for (const item of parsed) {
      if (typeof item === 'string' && VALID_LETTER_IDS.has(item)) {
        if (!cleaned.includes(item)) cleaned.push(item);
      } else {
        hadInvalid = true;
      }
    }
    return { ids: cleaned, status: hadInvalid ? 'sanitized' : 'saved' };
  } catch (error) {
    if (error instanceof SyntaxError) {
      return { ids: [], status: 'malformed' };
    }
    return { ids: [], status: 'blocked' };
  }
}

function writePinnedStorage(ids) {
  try {
    const storage = typeof window !== 'undefined' ? window.localStorage : null;
    if (!storage) return 'unavailable';
    storage.setItem(PIN_STORAGE_KEY, JSON.stringify(ids));
    return 'saved';
  } catch {
    return 'write-failed';
  }
}

function getStorageStatusCopy(status, pinnedCount) {
  switch (status) {
    case 'saved':
      return pinnedCount > 0
        ? 'Naka-save sa browser na ito lang.'
        : 'Naka-save ang bakanteng corkboard sa browser na ito lang.';
    case 'malformed':
      return 'Hindi mabasa ang lumang tala sa browser; nagsimula nang malinis ang corkboard.';
    case 'sanitized':
      return 'Inayos ang lumang tala sa browser at ibinalik ang mga wastong nakadikit.';
    case 'blocked':
    case 'unavailable':
      return 'Hindi ma-access ang browser storage — pansamantala lang sa sesyong ito ang mga nakadikit.';
    case 'write-failed':
      return 'Na-update ang corkboard sa sesyong ito, pero hindi ma-save sa browser storage.';
    default:
      return 'Ang mga ididikit mo ay naka-save sa browser na ito lang.';
  }
}

function BackArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M19 12H5M11 6L5 12L11 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EnvelopeFlowerEmblem({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 38 28" fill="none" aria-hidden="true">
      <rect
        x="2"
        y="4"
        width="34"
        height="20"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M3 6L19 16.5L35 6"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="19" cy="15.5" r="3" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

function PushpinIcon({ pinned = false }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14.5 4.5L19.5 9.5L16.5 12.5L15 17L11 13L5.5 18.5L11 13L7 9L11.5 7.5L14.5 4.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={pinned ? 'currentColor' : 'none'}
        fillOpacity={pinned ? '0.22' : '0'}
      />
    </svg>
  );
}

function ZoomIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M15.5 15.5L20.5 20.5M10.5 7.5V13.5M7.5 10.5H13.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FlipIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 9C6.2 5.8 9.2 4.5 12.6 4.7C16.4 5 19.3 7.4 20 11M20 11L17 8.8M20 11L21.5 7.6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 15C17.8 18.2 14.8 19.5 11.4 19.3C7.6 19 4.7 16.6 4 13M4 13L7 15.2M4 13L2.5 16.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function LettersPage() {
  const [activeLetterId, setActiveLetterId] = useState(LETTERS[0]?.id || 'flower');
  const [letterStates, setLetterStates] = useState(createInitialLetterStates);
  const [pinStore, setPinStore] = useState(() => readPinnedStorage());
  const [transitionTone, setTransitionTone] = useState('settle');
  const [lightboxState, setLightboxState] = useState(null);
  const [zoomIndex, setZoomIndex] = useState(0);

  const pinnedIds = pinStore.ids;
  const storageStatus = pinStore.status;

  const shellRef = useRef(null);
  const deskSectionRef = useRef(null);
  const deskHeadingRef = useRef(null);
  const boardSectionRef = useRef(null);
  const letterSectionRef = useRef(null);
  const lightboxDialogRef = useRef(null);
  const lightboxViewportRef = useRef(null);
  const lightboxCloseRef = useRef(null);
  const lastLightboxTriggerRef = useRef(null);

  const activeLetter = LETTERS.find((letter) => letter.id === activeLetterId) || LETTERS[0];
  const activeMeta = getLetterMeta(activeLetter);
  const activeState = letterStates[activeLetter.id] || { view: 'closed', stageIndex: 0 };
  const activeViews = getLetterViews(activeLetter);
  const currentView = getActiveView(activeLetter, activeState);
  const isActivePinned = pinnedIds.includes(activeLetter.id);

  const isBack = currentView.view === 'back';
  const isOpenStage = currentView.view === 'stage';
  const hasPrevStage = isOpenStage && currentView.stageIndex > 0;
  const hasNextStage = isOpenStage && currentView.stageIndex < activeLetter.stages.length - 1;
  const nextStageLabel = hasNextStage
    ? activeLetter.labels[currentView.stageIndex + 1]
    : activeLetter.labels[0];

  const isLightboxOpen = lightboxState !== null;
  const zoomScale = ZOOM_STEPS[zoomIndex] || 1;
  const isStorageWarning =
    storageStatus === 'blocked' ||
    storageStatus === 'unavailable' ||
    storageStatus === 'write-failed' ||
    storageStatus === 'malformed';

  const lightboxPayload = (() => {
    if (!lightboxState) return null;
    if (lightboxState.kind === 'board') {
      return {
        kind: 'board',
        kicker: 'AKTWAL NA KUHA · CORKBOARD NI CHICO',
        title: 'Ang aktwal na corkboard sa harap ng desk',
        caption:
          'Kuha ng totoong corkboard kung saan nakadikit ang parehong sulat-kamay — ang sobre na may bulaklak at ang nakabuklat na kraft scrapbook.',
        src: BOARD_PHOTO,
        alt: 'Aktwal na litrato ng corkboard ni Chico kung saan nakadikit ang nakabuklat na kraft scrapbook at ang kraft na sobreng may puting bulaklak.',
      };
    }
    const letter = LETTERS.find((item) => item.id === lightboxState.letterId) || activeLetter;
    const views = getLetterViews(letter);
    const viewPos = Math.max(0, Math.min(lightboxState.viewPos ?? 0, views.length - 1));
    const view = views[viewPos] || views[0];
    return {
      kind: 'letter',
      letter,
      views,
      view,
      viewPos,
      kicker: `${getLetterMeta(letter).index} · ${letter.title}`,
      title: `${letter.title} — ${view.label}`,
      caption: view.note,
      src: view.src,
      alt: view.alt,
    };
  })();

  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    if (!isLightboxOpen) return;

    const shellEl = shellRef.current;
    const prevInert = shellEl ? Boolean(shellEl.inert) : false;
    const prevHadInertAttr = shellEl ? shellEl.hasAttribute('inert') : false;
    const prevAriaHidden = shellEl ? shellEl.getAttribute('aria-hidden') : null;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;

    if (shellEl) {
      shellEl.inert = true;
      shellEl.setAttribute('inert', '');
      shellEl.setAttribute('aria-hidden', 'true');
    }

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    lightboxCloseRef.current?.focus({ preventScroll: true });

    function onWindowKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setLightboxState(null);
        setZoomIndex(0);
      } else if (event.key === 'Tab') {
        const dialogEl = lightboxDialogRef.current;
        if (!dialogEl) return;
        const focusables = Array.from(dialogEl.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
          (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true'
        );
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (event.shiftKey) {
          if (active === first || !dialogEl.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialogEl.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener('keydown', onWindowKeyDown);

    return () => {
      window.removeEventListener('keydown', onWindowKeyDown);

      if (shellEl) {
        shellEl.inert = prevInert;
        if (!prevInert && !prevHadInertAttr) {
          shellEl.removeAttribute('inert');
        }
        if (prevAriaHidden === null) {
          shellEl.removeAttribute('aria-hidden');
        } else {
          shellEl.setAttribute('aria-hidden', prevAriaHidden);
        }
      }

      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;

      const triggerEl = lastLightboxTriggerRef.current;
      if (triggerEl && triggerEl.isConnected) {
        triggerEl.focus({ preventScroll: true });
      }
    };
  }, [isLightboxOpen]);

  function scrollToSection(ref) {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    ref.current?.scrollIntoView?.({
      block: 'start',
      behavior: reduced ? 'instant' : 'smooth',
    });
  }

  function updateLetterState(letterId, nextState, tone = 'unfold') {
    const targetLetter = LETTERS.find((item) => item.id === letterId);
    if (!targetLetter) return;
    if (nextState.view === 'back' && !targetLetter.back) return;
    setTransitionTone(tone);
    setLetterStates((current) => ({
      ...current,
      [letterId]: nextState,
    }));
  }

  function selectLetter(letterId) {
    setTransitionTone('settle');
    setActiveLetterId(letterId);
  }

  function openOrAdvanceActiveLetter() {
    if (!isOpenStage) {
      updateLetterState(activeLetter.id, { view: 'stage', stageIndex: 0 }, 'unfold');
      return;
    }
    if (hasNextStage) {
      updateLetterState(
        activeLetter.id,
        { view: 'stage', stageIndex: currentView.stageIndex + 1 },
        'unfold'
      );
    }
  }

  function stepBackActiveLetter() {
    if (hasPrevStage) {
      updateLetterState(
        activeLetter.id,
        { view: 'stage', stageIndex: currentView.stageIndex - 1 },
        'fold'
      );
    } else if (isOpenStage || isBack) {
      updateLetterState(activeLetter.id, { view: 'closed', stageIndex: 0 }, 'fold');
    }
  }

  function closeActiveLetter() {
    updateLetterState(activeLetter.id, { view: 'closed', stageIndex: 0 }, 'fold');
  }

  function toggleBackView() {
    if (!activeLetter.back) return;
    if (isBack) {
      updateLetterState(activeLetter.id, { view: 'closed', stageIndex: 0 }, 'flip');
    } else {
      updateLetterState(activeLetter.id, { view: 'back', stageIndex: 0 }, 'flip');
    }
  }

  function selectDirectView(viewItem) {
    if (viewItem.view === 'back' && !activeLetter.back) return;
    const tone =
      viewItem.view === 'back' || currentView.view === 'back'
        ? 'flip'
        : viewItem.view === 'closed'
          ? 'fold'
          : 'unfold';
    updateLetterState(
      activeLetter.id,
      {
        view: viewItem.view,
        stageIndex: viewItem.view === 'stage' ? viewItem.stageIndex : 0,
      },
      tone
    );
  }

  function togglePinLetter(letterId) {
    if (!VALID_LETTER_IDS.has(letterId)) return;
    const nextPinned = pinnedIds.includes(letterId)
      ? pinnedIds.filter((id) => id !== letterId)
      : [...pinnedIds, letterId];
    const writeResult = writePinnedStorage(nextPinned);
    setPinStore({ ids: nextPinned, status: writeResult });
  }

  function reopenFromBoard(letterId) {
    setActiveLetterId(letterId);
    setTransitionTone('unfold');
    setLetterStates((current) => {
      const existing = current[letterId] || { view: 'closed', stageIndex: 0 };
      if (existing.view === 'stage') return current;
      return {
        ...current,
        [letterId]: { view: 'stage', stageIndex: 0 },
      };
    });
    scrollToSection(deskSectionRef);
    deskHeadingRef.current?.focus({ preventScroll: true });
  }

  function resetLightboxScroll() {
    if (lightboxViewportRef.current) {
      lightboxViewportRef.current.scrollTop = 0;
      lightboxViewportRef.current.scrollLeft = 0;
    }
  }

  function openLetterLightbox(letterId, triggerEl) {
    const letter = LETTERS.find((item) => item.id === letterId) || activeLetter;
    const state = letterStates[letter.id] || { view: 'closed', stageIndex: 0 };
    const views = getLetterViews(letter);
    const view = getActiveView(letter, state);
    const viewPos = Math.max(0, views.findIndex((item) => item.key === view.key));
    lastLightboxTriggerRef.current = triggerEl || null;
    setZoomIndex(0);
    setLightboxState({ kind: 'letter', letterId: letter.id, viewPos });
  }

  function openBoardLightbox(triggerEl) {
    lastLightboxTriggerRef.current = triggerEl || null;
    setZoomIndex(0);
    setLightboxState({ kind: 'board' });
  }

  function closeLightbox() {
    setLightboxState(null);
    setZoomIndex(0);
  }

  function stepLightboxView(delta) {
    if (!lightboxPayload || lightboxPayload.kind !== 'letter') return;
    const { views, viewPos } = lightboxPayload;
    const nextPos = viewPos + delta;
    if (nextPos < 0 || nextPos >= views.length) return;
    setZoomIndex(0);
    resetLightboxScroll();
    setLightboxState((current) =>
      current && current.kind === 'letter' ? { ...current, viewPos: nextPos } : current
    );
  }

  const salutation = LETTER_PARAGRAPHS[0] || '';
  const bodyParagraphs = LETTER_PARAGRAPHS.slice(1, -1);
  const closingLine = LETTER_PARAGRAPHS[LETTER_PARAGRAPHS.length - 1] || '';

  return (
    <div className="lt-page" lang="tl">
      <div ref={shellRef} className="lt-shell">
        <header className="lt-nav">
          <Link to="/?book=sulat" className="lt-back-link">
            <span className="lt-back-arrow" aria-hidden="true">
              <BackArrowIcon />
            </span>
            <span className="lt-back-text">
              <strong>BALIK SA SULAT</strong>
              <span>LIBRARY NI CHICO</span>
            </span>
          </Link>

          <span className="lt-nav-center">SULAT · THE LETTERS I NEVER PUT AWAY</span>

          <span className="lt-nav-time" aria-label="11:11 PM">
            11:11 PM <EnvelopeFlowerEmblem />
          </span>
        </header>

        <main>
          {/* EDITORIAL INTRO HEADER */}
          <section className="lt-hero" aria-labelledby="lt-hero-title">
            <div className="lt-hero-copy">
              <p className="lt-eyebrow">
                <span className="lt-eyebrow-rule" aria-hidden="true" />
                11:11 PM · MULA SA MESA HANGGANG CORKBOARD
              </p>
              <h1 id="lt-hero-title" className="lt-title">
                The Letters <em>I Never Put Away.</em>
              </h1>
              <p className="lt-lede">
                Dalawang sulat-kamay na ibinigay mo sa akin — dating nakalagay lang sa mesa, ngayo’y
                nakadikit sa corkboard sa harap ko para sa bawat sulyap, may munting paalala agad ng
                pagmamahal mo.
              </p>

              <div className="lt-hero-actions">
                <button
                  type="button"
                  className="lt-primary-btn"
                  onClick={() => scrollToSection(deskSectionRef)}
                >
                  <EnvelopeFlowerEmblem />
                  Buksan ang mga liham
                </button>
                <button
                  type="button"
                  className="lt-ghost-btn"
                  onClick={() => scrollToSection(boardSectionRef)}
                >
                  Corkboard ({pinnedIds.length}/{LETTERS.length})
                </button>
                <button
                  type="button"
                  className="lt-ghost-btn"
                  onClick={() => scrollToSection(letterSectionRef)}
                >
                  Basahin ang 11:11 sulat
                </button>
              </div>
            </div>

            <aside className="lt-postmark-card" aria-label="11:11 keepsake note">
              <div className="lt-postmark-stamp" aria-hidden="true">
                <span>11:11</span>
                <small>PM</small>
              </div>
              <div className="lt-postmark-body">
                <span className="lt-postmark-kicker">KEEPSAKE ARCHIVE · SULAT-KAMAY</span>
                <p>
                  Bawat tupi, sticker, at sulat-kamay — nakatago nang buo, hindi tinatabi sa kahon,
                  kundi laging nakikita.
                </p>
                <div className="lt-postmark-meta">
                  <span>{LETTERS.length} TOTOONG LIHAM</span>
                  <span>1 CORKBOARD</span>
                </div>
              </div>
            </aside>
          </section>

          {/* SECTION 1: INTERACTIVE KEEPSAKE READING DESK */}
          <section
            ref={deskSectionRef}
            id="lt-desk"
            className="lt-desk-section"
            aria-labelledby="lt-desk-heading"
          >
            <div className="lt-section-head">
              <div>
                <p className="lt-section-kicker">MESA NG MGA LIHAM · BUKLATIN ISA-ISA</p>
                <h2
                  id="lt-desk-heading"
                  ref={deskHeadingRef}
                  tabIndex={-1}
                  className="lt-section-title"
                >
                  Pumili ng liham at <em>buksan nang dahan-dahan.</em>
                </h2>
              </div>
              <p className="lt-section-note">
                Pindutin ang bawat yugto para buklatin, isara, silipin ang likod ng sobre, o
                palakihin ang larawan para mabasa ang sulat-kamay.
              </p>
            </div>

            {/* LETTER SELECTOR TRAY */}
            <div className="lt-selector-grid" role="group" aria-label="Pumili ng liham">
              {LETTERS.map((letter) => {
                const meta = getLetterMeta(letter);
                const state = letterStates[letter.id] || { view: 'closed', stageIndex: 0 };
                const view = getActiveView(letter, state);
                const selected = letter.id === activeLetter.id;
                const pinned = pinnedIds.includes(letter.id);

                return (
                  <button
                    key={letter.id}
                    type="button"
                    className={`lt-selector-card${selected ? ' is-selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => selectLetter(letter.id)}
                  >
                    <span className="lt-selector-thumb">
                      <img
                        src={resolveLetterMedia(letter.closed)}
                        alt={letter.title}
                        decoding="async"
                      />
                    </span>
                    <span className="lt-selector-copy">
                      <span className="lt-selector-top">
                        <span className="lt-selector-num">LIHAM {meta.index}</span>
                        <span className={`lt-selector-badge${pinned ? ' is-pinned' : ''}`}>
                          {pinned ? 'Nakadikit sa board' : 'Nasa mesa'}
                        </span>
                      </span>
                      <strong className="lt-selector-title">{letter.title}</strong>
                      <span className="lt-selector-kind">
                        {meta.kind} · {letter.stages.length} yugto
                        {letter.back ? ' + likod' : ''}
                      </span>
                      <span className="lt-selector-state">Kasalukuyan: {view.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* ACTIVE LETTER READING STAGE */}
            <article className="lt-stage-card" aria-label={activeLetter.title}>
              <div className="lt-stage-topbar">
                <div className="lt-stage-identity">
                  <span className="lt-stage-index">LIHAM {activeMeta.index}</span>
                  <h3>{activeLetter.title}</h3>
                </div>

                <div className="lt-stage-top-actions">
                  <span className="lt-stage-status-pill" role="status" aria-live="polite">
                    {currentView.label}
                  </span>

                  <button
                    type="button"
                    className={`lt-pin-btn${isActivePinned ? ' is-pinned' : ''}`}
                    aria-pressed={isActivePinned}
                    onClick={() => togglePinLetter(activeLetter.id)}
                  >
                    <PushpinIcon pinned={isActivePinned} />
                    {isActivePinned ? 'Nakadikit sa corkboard' : 'Idikit sa corkboard'}
                  </button>
                </div>
              </div>

              <div className="lt-stage-body">
                <div className="lt-stage-mat">
                  <button
                    type="button"
                    className="lt-photo-trigger"
                    onClick={(event) => openLetterLightbox(activeLetter.id, event.currentTarget)}
                    aria-label={`Palakihin para basahin: ${activeLetter.title} — ${currentView.label}`}
                  >
                    <span
                      key={`${activeLetter.id}-${currentView.key}`}
                      className={`lt-photo-frame lt-tone-${transitionTone}`}
                    >
                      <img
                        src={resolveLetterMedia(currentView.src)}
                        alt={currentView.alt}
                        loading="eager"
                        decoding="async"
                      />
                    </span>
                    <span className="lt-zoom-pill" aria-hidden="true">
                      <ZoomIcon />
                      Palakihin para basahin
                    </span>
                  </button>

                  <div className="lt-stage-caption">
                    <p>{currentView.note}</p>
                    <span>
                      {isOpenStage
                        ? `Yugto ${currentView.stageIndex + 1} sa ${activeLetter.stages.length}`
                        : isBack
                          ? 'Likod ng sobre'
                          : 'Nakasara'}
                    </span>
                  </div>
                </div>

                <div className="lt-stage-sidebar">
                  <div className="lt-control-group">
                    <span className="lt-control-label">GALAW NG LIHAM</span>

                    <div className="lt-primary-controls">
                      {!isOpenStage ? (
                        <button
                          type="button"
                          className="lt-action-primary"
                          onClick={openOrAdvanceActiveLetter}
                        >
                          Buksan ang liham →
                        </button>
                      ) : hasNextStage ? (
                        <button
                          type="button"
                          className="lt-action-primary"
                          onClick={openOrAdvanceActiveLetter}
                        >
                          Susunod: {nextStageLabel} →
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="lt-action-primary"
                          onClick={(event) =>
                            openLetterLightbox(activeLetter.id, event.currentTarget)
                          }
                        >
                          <ZoomIcon />
                          Basahin nang malapitan
                        </button>
                      )}

                      <div className="lt-secondary-controls">
                        {isOpenStage && (
                          <button
                            type="button"
                            className="lt-action-btn"
                            onClick={stepBackActiveLetter}
                          >
                            {hasPrevStage ? '← Naunang yugto' : '← Itiklop pabalik'}
                          </button>
                        )}

                        {(isOpenStage || isBack) && (
                          <button
                            type="button"
                            className="lt-action-btn"
                            onClick={closeActiveLetter}
                          >
                            Isara ang liham
                          </button>
                        )}

                        {activeLetter.back && (
                          <button
                            type="button"
                            className={`lt-action-btn${isBack ? ' is-active' : ''}`}
                            aria-pressed={isBack}
                            onClick={toggleBackView}
                          >
                            <FlipIcon />
                            {isBack ? 'Balik sa harap' : 'Tingnan ang likod'}
                          </button>
                        )}

                        <button
                          type="button"
                          className="lt-action-btn"
                          onClick={(event) =>
                            openLetterLightbox(activeLetter.id, event.currentTarget)
                          }
                        >
                          <ZoomIcon />
                          Palakihin ang larawan
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="lt-control-group">
                    <span className="lt-control-label">LAHAT NG YUGTO NG LIHAM NA ITO</span>
                    <div
                      className="lt-stepper"
                      role="group"
                      aria-label={`Mga yugto ng ${activeLetter.title}`}
                    >
                      {activeViews.map((viewItem) => {
                        const isCurrent = viewItem.key === currentView.key;
                        return (
                          <button
                            key={viewItem.key}
                            type="button"
                            className={`lt-step-btn${isCurrent ? ' is-current' : ''}`}
                            aria-pressed={isCurrent}
                            onClick={() => selectDirectView(viewItem)}
                          >
                            <span className="lt-step-dot" aria-hidden="true" />
                            <span>{viewItem.shortLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <p className="lt-stage-hint">{activeMeta.shortDesc}</p>
                </div>
              </div>
            </article>
          </section>

          {/* SECTION 2: THE CORKBOARD */}
          <section
            ref={boardSectionRef}
            id="lt-corkboard"
            className="lt-board-section"
            aria-labelledby="lt-board-heading"
          >
            <div className="lt-section-head">
              <div>
                <p className="lt-section-kicker">SA HARAP NG COMPUTER · CORKBOARD</p>
                <h2 id="lt-board-heading" className="lt-section-title">
                  Nasa corkboard na <em>para laging kita.</em>
                </h2>
              </div>

              <div className="lt-board-status-box" role="status" aria-live="polite">
                <strong>
                  {pinnedIds.length === LETTERS.length
                    ? `Lahat ng ${LETTERS.length} liham ay nakadikit sa corkboard.`
                    : `${pinnedIds.length} sa ${LETTERS.length} liham ang nakadikit sa corkboard`}
                </strong>
                <span className={isStorageWarning ? 'is-warning' : undefined}>
                  {getStorageStatusCopy(storageStatus, pinnedIds.length)}
                </span>
              </div>
            </div>

            <div className="lt-corkboard-frame">
              <div className="lt-corkboard-surface">
                <div className="lt-board-grid">
                  {/* LEFT/MAIN ZONE: PINNED LETTERS ON THE BOARD */}
                  <div className="lt-board-pins">
                    <div className="lt-board-zone-head">
                      <span>MGA LIHAM SA BOARD</span>
                      <span>PINDUTIN PARA IDIKIT O BUKSAN ULIT</span>
                    </div>

                    <div className="lt-pin-slots">
                      {LETTERS.map((letter, idx) => {
                        const isPinned = pinnedIds.includes(letter.id);
                        const state = letterStates[letter.id] || { view: 'closed', stageIndex: 0 };
                        const view = getActiveView(letter, state);
                        const meta = getLetterMeta(letter);

                        if (!isPinned) {
                          return (
                            <article key={letter.id} className="lt-pin-slot">
                              <span className="lt-slot-pin-mark" aria-hidden="true" />
                              <span className="lt-slot-kicker">BAKANTENG PWESTO · {meta.index}</span>
                              <h3>{letter.title}</h3>
                              <p>
                                Nasa mesa pa ang liham na ito. Idikit sa corkboard para laging
                                nakikita sa isang sulyap.
                              </p>
                              <button
                                type="button"
                                className="lt-slot-pin-btn"
                                aria-pressed={false}
                                onClick={() => togglePinLetter(letter.id)}
                              >
                                <PushpinIcon pinned={false} />
                                Idikit sa corkboard
                              </button>
                            </article>
                          );
                        }

                        return (
                          <article
                            key={letter.id}
                            className={`lt-pin-card${idx % 2 === 1 ? ' lt-pin-card-alt' : ''}`}
                          >
                            <span
                              className={`lt-pushpin${idx % 2 === 1 ? ' lt-pushpin-moss' : ''}`}
                              aria-hidden="true"
                            />

                            <button
                              type="button"
                              className="lt-pin-thumb-btn"
                              onClick={(event) =>
                                openLetterLightbox(letter.id, event.currentTarget)
                              }
                              aria-label={`Palakihin ang nakadikit na liham: ${letter.title} (${view.label})`}
                            >
                              <img
                                src={resolveLetterMedia(view.src)}
                                alt={`Nakadikit sa corkboard: ${view.alt}`}
                                decoding="async"
                              />
                              <span className="lt-pin-thumb-pill" aria-hidden="true">
                                Palakihin
                              </span>
                            </button>

                            <div className="lt-pin-card-body">
                              <div className="lt-pin-card-meta">
                                <span>LIHAM {meta.index}</span>
                                <span>{view.shortLabel}</span>
                              </div>
                              <h3>{letter.title}</h3>

                              <div className="lt-pin-actions">
                                <button
                                  type="button"
                                  className="lt-pin-reopen-btn"
                                  onClick={() => reopenFromBoard(letter.id)}
                                >
                                  Buksan ulit sa mesa
                                </button>
                                <button
                                  type="button"
                                  className="lt-pin-remove-btn"
                                  aria-pressed={true}
                                  onClick={() => togglePinLetter(letter.id)}
                                >
                                  Alisin sa board
                                </button>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>

                  {/* RIGHT ZONE: ACTUAL CORKBOARD MEMORY PHOTOGRAPH */}
                  <div className="lt-board-memory">
                    <div className="lt-board-zone-head">
                      <span>AKTWAL NA ALAALA</span>
                      <span>TOTOONG KUHA NG CORKBOARD</span>
                    </div>

                    <figure className="lt-memory-print">
                      <span className="lt-tape lt-tape-left" aria-hidden="true" />
                      <span className="lt-tape lt-tape-right" aria-hidden="true" />

                      <button
                        type="button"
                        className="lt-memory-trigger"
                        onClick={(event) => openBoardLightbox(event.currentTarget)}
                        aria-label="Palakihin ang aktwal na litrato ng corkboard ni Chico"
                      >
                        <img
                          src={resolveLetterMedia(BOARD_PHOTO)}
                          alt="Aktwal na litrato ng corkboard ni Chico kung saan nakadikit ang dalawang sulat-kamay mula kay Chica."
                          decoding="async"
                        />
                        <span className="lt-zoom-pill" aria-hidden="true">
                          <ZoomIcon />
                          Palakihin ang kuha
                        </span>
                      </button>

                      <figcaption className="lt-memory-caption">
                        <strong>Ang totoong corkboard sa harap ng computer</strong>
                        <span>
                          Dating simpleng lugar lang para sa mga paalala — ngayon, may mga paalala
                          na rin kung gaano kasarap mahalin ng ikaw.
                        </span>
                      </figcaption>
                    </figure>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 3: READABLE PAPER LETTER (VERBATIM FROM LETTER_PARAGRAPHS) */}
          <section
            ref={letterSectionRef}
            id="lt-letter"
            className="lt-letter-section"
            aria-labelledby="lt-letter-heading"
          >
            <article className="lt-letter-sheet">
              <div className="lt-letter-margin-rule" aria-hidden="true" />

              <header className="lt-letter-header">
                <div className="lt-letter-meta">
                  <span>11:11 PM · SULAT MULA SA CHICOOO MO</span>
                  <span>PARA SA AKING PERSONAL LOVE LETTER WRITER</span>
                </div>
                <span className="lt-letter-time-badge" aria-hidden="true">
                  11:11
                </span>
              </header>

              <h2 id="lt-letter-heading" className="lt-letter-salutation">
                {salutation}
              </h2>

              <div className="lt-letter-body">
                {bodyParagraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <p className="lt-letter-closing">{closingLine}</p>

              <footer className="lt-letter-footer">
                <span>11:11 PM · THE LETTERS I NEVER PUT AWAY</span>
                <span className="lt-letter-signature">With love, your Chicooo</span>
              </footer>
            </article>
          </section>

          {/* SECTION 4: FUTURE MEMORY WALL & QUIET 11:11 SENTIMENT */}
          <section className="lt-memory-wall" aria-labelledby="lt-wall-heading">
            <div className="lt-wall-clock" aria-hidden="true">
              <span>11</span>
              <span className="lt-wall-colon">:</span>
              <span>11</span>
            </div>

            <p className="lt-section-kicker">BALANG ARAW · MEMORY WALL SA TAHANAN NATIN</p>
            <h2 id="lt-wall-heading" className="lt-wall-title">
              Hanggang sa manilaw ang papel at kumupas ang tinta — buhay na buhay pa rin ang
              pagmamahal na nakasulat diyan.
            </h2>
            <p className="lt-wall-copy">
              Someday, magkakaroon tayo ng sariling memory wall sa tahanan natin: kasama ang bawat
              sulat-kamay mo, ang mga litrato natin, at maliliit na bagay na may kwento tungkol sa
              ating dalawa.
            </p>

            <div className="lt-wall-tokens" aria-label="Mga ilalagay sa future memory wall">
              <span>Mga sulat mo</span>
              <span>Mga litrato natin</span>
              <span>Maliliit na alaala nating dalawa</span>
            </div>
          </section>
        </main>

        <footer className="lt-footer">
          <Link to="/?book=sulat" className="lt-footer-back">
            ← BALIK SA SULAT
          </Link>
          <span className="lt-footer-center">11:11 PM · THE LETTERS I NEVER PUT AWAY</span>
          <span className="lt-footer-sign">NASA CORKBOARD NA · LAGING KITA</span>
        </footer>
      </div>

      {/* ACCESSIBLE ZOOMABLE READING LIGHTBOX */}
      {lightboxPayload && (
        <div
          className="lt-lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lt-lightbox-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeLightbox();
          }}
        >
          <div ref={lightboxDialogRef} className="lt-lightbox-dialog">
            <div className="lt-lightbox-bar">
              <span className="lt-lightbox-kicker">{lightboxPayload.kicker}</span>

              <button
                ref={lightboxCloseRef}
                type="button"
                className="lt-lightbox-close"
                onClick={closeLightbox}
              >
                Isara (Esc)
              </button>
            </div>

            <div className="lt-lightbox-zoombar">
              <span className="lt-zoom-hint">
                {zoomScale > 1
                  ? 'I-scroll o hilahin ang larawan para basahin ang bawat detalye'
                  : 'Ilapit para mabasa nang malinaw ang sulat-kamay'}
              </span>
              <div className="lt-zoom-controls" role="group" aria-label="Laki ng larawan">
                <button
                  type="button"
                  className="lt-zoom-btn"
                  disabled={zoomIndex === 0}
                  onClick={() => {
                    setZoomIndex((current) => Math.max(0, current - 1));
                    if (zoomIndex <= 1) resetLightboxScroll();
                  }}
                  aria-label="Ilayo ang larawan"
                >
                  −
                </button>
                <span className="lt-zoom-readout" aria-live="polite">
                  {Math.round(zoomScale * 100)}%
                </span>
                <button
                  type="button"
                  className="lt-zoom-btn"
                  disabled={zoomIndex === ZOOM_STEPS.length - 1}
                  onClick={() =>
                    setZoomIndex((current) => Math.min(ZOOM_STEPS.length - 1, current + 1))
                  }
                  aria-label="Ilapit ang larawan"
                >
                  +
                </button>
                {zoomIndex > 0 && (
                  <button
                    type="button"
                    className="lt-zoom-reset"
                    onClick={() => {
                      setZoomIndex(0);
                      resetLightboxScroll();
                    }}
                  >
                    Sakto
                  </button>
                )}
              </div>
            </div>

            <div
              ref={lightboxViewportRef}
              className={`lt-lightbox-viewport${zoomScale > 1 ? ' is-zoomed' : ''}`}
            >
              <img
                src={resolveLetterMedia(lightboxPayload.src)}
                alt={lightboxPayload.alt}
                className="lt-lightbox-img"
                style={zoomScale > 1 ? { width: `${zoomScale * 100}%` } : undefined}
              />
            </div>

            <div className="lt-lightbox-caption">
              <h3 id="lt-lightbox-title">{lightboxPayload.title}</h3>
              <p>{lightboxPayload.caption}</p>
            </div>

            {lightboxPayload.kind === 'letter' && (
              <div className="lt-lightbox-nav">
                <button
                  type="button"
                  disabled={lightboxPayload.viewPos <= 0}
                  onClick={() => stepLightboxView(-1)}
                >
                  ← Naunang larawan
                </button>
                <span aria-live="polite">
                  {lightboxPayload.viewPos + 1} / {lightboxPayload.views.length}
                </span>
                <button
                  type="button"
                  disabled={lightboxPayload.viewPos >= lightboxPayload.views.length - 1}
                  onClick={() => stepLightboxView(1)}
                >
                  Susunod na larawan →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
