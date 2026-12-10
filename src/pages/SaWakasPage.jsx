import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { libraryHref } from './libraryData.js';
import {
  ARCHIVE_INTRO,
  FUTURE_LETTERS,
  INTERLUDE_MILESTONES,
  ORIGIN_CONTENT,
  PRAYER_DEDICATION,
  PRESENT_REFLECTION,
  PROLOGUE_MEMORY,
  SA_WAKAS_META,
} from './saWakasData.js';
import {
  CupIcon,
  ExpandIcon,
  FlipIcon,
  IndexIcon,
  KeyIcon,
  LetterIllustration,
  OliveSprigDivider,
  PrologueIllustration,
  SoundIcon,
} from './SaWakasIllustrations.jsx';
import { useSaWakasSound } from './useSaWakasSound.js';
import './SaWakasPage.css';

const VALID_STAGES = new Set([
  'envelope',
  'archive',
  'origin',
  'prologue',
  'letter',
  'interlude',
  'present',
  'dedication',
]);

const ORDERED_LETTER_IDS = [
  'farm',
  'pamilya',
  'pagsamba',
  'bahay',
  'kape',
  'kusina',
  'duyan',
  'malengke',
  'biyahe',
  'paresaan',
  'pag-iisang-dibdib',
  'kaklase',
  'tumatanda',
];

const ORDERED_LETTERS = ORDERED_LETTER_IDS.map((id, idx) => {
  const found = FUTURE_LETTERS.find((l) => l.id === id);
  return { ...found, number: String(idx + 1).padStart(2, '0') };
});

const CHAPTERS = [
  { key: 'archive', stage: 'archive', letterIndex: 0, pill: 'NOON', num: 'I', label: 'PROLOGUE · NOON PA MAN', group: 'PROLOGUE' },
  { key: 'origin', stage: 'origin', letterIndex: 0, pill: 'DEC 10', num: 'II', label: 'THE ORIGIN · 12:07 PM', group: 'PROLOGUE' },
  { key: 'prologue', stage: 'prologue', letterIndex: 0, pill: 'ICCT', num: 'III', label: 'YERO LANG ANG NAKITA KO', group: 'ALAALA' },
  { key: 'interlude', stage: 'interlude', letterIndex: 0, pill: 'NANGYARI', num: 'CH I', label: 'MGA SA WAKAS NA NANGYARI NA', group: 'CHAPTER I' },
  ...ORDERED_LETTERS.map((item, idx) => ({
    key: `letter-${item.id}`,
    stage: 'letter',
    letterIndex: idx,
    pill: item.number,
    num: item.number,
    label: item.shortTitle,
    group: 'CHAPTER II',
  })),
  { key: 'present', stage: 'present', letterIndex: ORDERED_LETTERS.length - 1, pill: 'NGAYON', num: 'EP I', label: 'EPILOGUE · SA NGAYON', group: 'EPILOGUE' },
  { key: 'dedication', stage: 'dedication', letterIndex: ORDERED_LETTERS.length - 1, pill: 'AMEN', num: 'EP II', label: 'PANALANGIN AT DEDIKASYON', group: 'EPILOGUE' },
];

const PHOTO_HOTSPOTS = {
  bahay: { left: '34%', top: '62%', type: 'key', label: 'PINDUTIN ANG SUSI SA LARAWAN' },
  kape: { left: '62%', top: '56%', type: 'cup', label: 'PINDUTIN ANG TASA SA LARAWAN' },
};

function getChapterKey(stage, letterIndex) {
  if (stage === 'letter') {
    const item = ORDERED_LETTERS[letterIndex] || ORDERED_LETTERS[0];
    return `letter-${item.id}`;
  }
  return stage;
}

function readSavedProgress() {
  if (typeof window === 'undefined') {
    return { stage: 'envelope', letterIndex: 0, visited: [] };
  }
  try {
    const raw = window.localStorage.getItem(SA_WAKAS_META.storageKey);
    if (!raw) return { stage: 'envelope', letterIndex: 0, visited: [] };
    const parsed = JSON.parse(raw);
    const stage = VALID_STAGES.has(parsed?.stage) ? parsed.stage : 'envelope';
    const rawIdx = Number(parsed?.letterIndex);
    const letterIndex =
      Number.isInteger(rawIdx) && rawIdx >= 0 && rawIdx < FUTURE_LETTERS.length ? rawIdx : 0;
    const visited = Array.isArray(parsed?.visited)
      ? parsed.visited.filter((k) => typeof k === 'string')
      : [];
    return { stage, letterIndex, visited };
  } catch {
    return { stage: 'envelope', letterIndex: 0, visited: [] };
  }
}

function writeSavedProgress(stage, letterIndex, visited) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      SA_WAKAS_META.storageKey,
      JSON.stringify({ stage, letterIndex, visited }),
    );
  } catch {
    // Ignore storage quota / private mode failures
  }
}

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* Realistic Landscape Physical Wax-Sealed Envelope */
function Envelope3D({ headingRef, onOpen, onStartMusic, savedResume, onResume }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [opening, setOpening] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handlePointerMove = (event) => {
    if (opening || event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 9,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const handleTriggerOpen = () => {
    if (opening) return;
    if (typeof onStartMusic === 'function') onStartMusic();
    if (prefersReducedMotion()) {
      onOpen();
      return;
    }
    setOpening(true);
    setTilt({ rx: 0, ry: 0 });
    timerRef.current = setTimeout(() => {
      onOpen();
    }, 620);
  };

  return (
    <div className="sw-envelope-scene">
      <p className="sw-desk-kicker">10 DECEMBER 2026 · 11:11 PM</p>

      <div
        className={`sw-env-stage ${opening ? 'is-opening' : ''}`}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <div
          className="sw-env-body"
          style={{ transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` }}
          onClick={handleTriggerOpen}
        >
          {/* Inner dark-cream envelope lining */}
          <div className="sw-env-interior" aria-hidden="true" />

          {/* Folded ivory letter sliding upward on open */}
          <div className="sw-env-letter-slip" aria-hidden="true">
            <span className="sw-env-slip-kicker">SA WAKAS</span>
            <span className="sw-env-slip-line" />
            <span className="sw-env-slip-line is-short" />
          </div>

          {/* Left, Right, and Bottom physical folded paper pocket */}
          <svg
            viewBox="0 0 520 340"
            className="sw-env-pocket-svg"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {/* Left fold */}
            <polygon points="0,0 260,188 0,340" fill="#F2EBD9" />
            {/* Right fold */}
            <polygon points="520,0 260,188 520,340" fill="#EDE5D2" />
            {/* Bottom fold overlapping */}
            <polygon points="0,340 242,168 278,168 520,340" fill="#F8F3E8" />
            {/* Subtle paper fold creases */}
            <line x1="0" y1="340" x2="242" y2="168" stroke="#D8CEBA" strokeWidth="1" />
            <line x1="520" y1="340" x2="278" y2="168" stroke="#D8CEBA" strokeWidth="1" />
            <line x1="242" y1="168" x2="278" y2="168" stroke="#D8CEBA" strokeWidth="1" />
          </svg>

          {/* Addressee engraved on the lower pocket */}
          <div className="sw-env-address">
            <h1 ref={headingRef} tabIndex={-1} className="sw-env-addressee">
              {SA_WAKAS_META.addressee}
            </h1>
            <span className="sw-env-from">MULA KAY CHICO</span>
          </div>

          {/* 3D Hinged Top Triangular Flap */}
          <div className="sw-env-flap-wrap" aria-hidden="true">
            <svg viewBox="0 0 520 200" className="sw-env-flap-svg" preserveAspectRatio="none">
              <defs>
                <linearGradient id="envFlapGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FCF9F2" />
                  <stop offset="100%" stopColor="#EFE7D6" />
                </linearGradient>
                <filter id="flapShadow" x="-10%" y="-10%" width="120%" height="140%">
                  <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#1A1917" floodOpacity="0.14" />
                </filter>
              </defs>
              <polygon
                points="0,0 520,0 260,182"
                fill="url(#envFlapGrad)"
                stroke="#D7CCB6"
                strokeWidth="1"
                filter="url(#flapShadow)"
              />
            </svg>
          </div>

          {/* Sculpted Crimson Wax Seal pinned right at the flap tip */}
          <div className="sw-env-seal" aria-hidden="true">
            <span className="sw-env-seal-inner">11:11</span>
          </div>
        </div>
      </div>

      <p className="sw-envelope-subtitle">{SA_WAKAS_META.subtitle}</p>

      <div className="sw-env-actions">
        <button
          type="button"
          className="sw-primary-btn sw-open-btn"
          onClick={handleTriggerOpen}
          disabled={opening}
        >
          {opening ? 'BINUBUKSAN ANG SOBRE...' : 'BUKSAN NATIN, ASAWA KO'}
        </button>

        {savedResume && (
          <button
            type="button"
            className="sw-env-resume-btn"
            onClick={() => {
              if (typeof onStartMusic === 'function') onStartMusic();
              onResume();
            }}
          >
            IPAGPATULOY KUNG SAAN KA TUMIGIL →
          </button>
        )}
      </div>

      <p className="sw-envelope-song-note">MAY KASAMANG PLAYLIST · 3 KANTA</p>
      <p className="sw-quiet-note">
        WALANG COUNTDOWN, WALANG KAILANGAN SAGUTIN — BASAHIN MO LANG SA SARILI MONG ORAS.
      </p>
    </div>
  );
}

/* Gallery-Mounted 3D Tilt & 180° Flippable Archival Print */
function Postcard3D({ letter, flipped, onFlip, onExpand }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 40 });
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 40 });
  }, [letter.id]);

  const handlePointerMove = (event) => {
    if (event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 6,
      ry: (px - 0.5) * 8,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 40 });
  };

  const hasPhoto = Boolean(letter.sceneImage) && !imgFailed;
  const hotspot = PHOTO_HOTSPOTS[letter.id] || null;

  return (
    <div className="sw-postcard-block">
      <div
        className="sw-postcard-3d-stage"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <div
          className={`sw-postcard-tilt ${flipped ? 'is-flipped' : ''}`}
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          <div className={`sw-postcard-inner ${flipped ? 'is-flipped' : ''}`}>
            {/* Front: Clean gallery-grade archival print (no cluttered corner stickers) */}
            <div
              className={`sw-postcard-face sw-postcard-front ${letter.atmosphere === 'evening' ? 'is-evening-card' : ''}`}
              onClick={onFlip}
            >
              <div
                className="sw-card-glare"
                aria-hidden="true"
                style={{
                  background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 250, 240, 0.22), transparent 60%)`,
                }}
              />

              {hasPhoto ? (
                <div className="sw-photo-wrap">
                  <img
                    src={letter.sceneImage}
                    alt={letter.sceneAlt || letter.title}
                    className="sw-scene-photo"
                    loading="lazy"
                    decoding="async"
                    onError={() => setImgFailed(true)}
                  />
                  {hotspot && (
                    <button
                      type="button"
                      className="sw-photo-hotspot"
                      style={{ left: hotspot.left, top: hotspot.top }}
                      aria-label={hotspot.label}
                      onClick={(e) => {
                        e.stopPropagation();
                        onFlip();
                      }}
                    >
                      <span className="sw-hotspot-ring" aria-hidden="true" />
                      <span className="sw-hotspot-core" aria-hidden="true">
                        {hotspot.type === 'key' ? <KeyIcon /> : <CupIcon />}
                      </span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="sw-svg-fallback-wrap">
                  <LetterIllustration visualKey={letter.visualKey} />
                </div>
              )}
            </div>

            {/* Back: Lined archival postcard reverse with Chico's note */}
            <div className="sw-postcard-face sw-postcard-back" onClick={onFlip}>
              <div className="sw-postcard-back-head">
                <span className="sw-postcard-back-tag">LIKOD NG LARAWAN · FOLIO {letter.number}</span>
                <span className="sw-postcard-mini-stamp" aria-hidden="true">11:11</span>
              </div>
              <p className="sw-postcard-back-note">“{letter.postcardBackNote}”</p>
              <div className="sw-postcard-back-foot">
                <span className="sw-postcard-back-hint">PINDUTIN PARA BUMALIK</span>
                <p className="sw-postcard-back-sig">— CHICO PARA KAY CHICA · DEC 10, 2026</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="sw-postcard-meta-row">
        <span className="sw-postcard-caption">{letter.sceneCaption}</span>
        <div className="sw-postcard-controls">
          <button
            type="button"
            className={`sw-detail-btn ${flipped ? 'is-revealed' : ''}`}
            onClick={onFlip}
            aria-pressed={flipped}
          >
            {hotspot && !flipped ? (
              hotspot.type === 'key' ? <KeyIcon /> : <CupIcon />
            ) : (
              <FlipIcon />
            )}
            <span>
              {flipped
                ? 'TINGNAN ULIT ANG LARAWAN'
                : letter.optionalDetail
                  ? letter.optionalDetail.prompt
                  : 'BALIKTARIN'}
            </span>
          </button>

          {hasPhoto && !flipped && (
            <button
              type="button"
              className="sw-expand-btn"
              onClick={() =>
                onExpand({ src: letter.sceneImage, alt: letter.sceneAlt, caption: letter.sceneCaption })
              }
            >
              <ExpandIcon />
              <span>PALAKIHIN</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function drawDedicationCardPng() {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#F7F1E5';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#AD895A';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, canvas.width - 112, canvas.height - 112);
  ctx.strokeStyle = 'rgba(173, 137, 90, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(72, 72, canvas.width - 144, canvas.height - 144);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#68735C';
  ctx.font = '600 22px "DM Sans", sans-serif';
  ctx.fillText('11:11 PM SPECIAL · SA WAKAS', 540, 168);

  ctx.fillStyle = '#25241F';
  ctx.font = '600 50px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('BAGO ANG LAHAT NG SA WAKAS,', 540, 290);
  ctx.fillText('MAY SA NGAYON.', 540, 356);

  ctx.strokeStyle = '#AD895A';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(460, 412);
  ctx.lineTo(620, 412);
  ctx.stroke();

  ctx.fillStyle = '#3B3932';
  ctx.font = '500 25px "Cormorant Garamond", Georgia, serif';
  const words = PRAYER_DEDICATION.prayer.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > 820 && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  let y = 490;
  for (const l of lines) {
    ctx.fillText(l, 540, y);
    y += 44;
  }

  ctx.fillStyle = '#68735C';
  ctx.font = '600 22px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`— ${PRAYER_DEDICATION.scriptureRef}`, 540, y + 26);

  const dedY = Math.max(y + 124, 965);
  ctx.fillStyle = '#25241F';
  ctx.font = '600 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(PRAYER_DEDICATION.salutation, 540, dedY);

  ctx.fillStyle = '#4A473E';
  ctx.font = '500 22px "DM Sans", sans-serif';
  ctx.fillText('FROM THE CHICO WHO ONCE SAW ONLY YERO,', 540, dedY + 50);
  ctx.fillText('AND NOW LOOKS FORWARD TO SHARING THE ORDINARY DAYS OF LIFE WITH YOU.', 540, dedY + 86);

  ctx.fillStyle = '#AD895A';
  ctx.font = '600 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(PRAYER_DEDICATION.signOff, 540, dedY + 162);

  ctx.fillStyle = '#68735C';
  ctx.font = '600 20px "DM Sans", sans-serif';
  ctx.fillText(PRAYER_DEDICATION.timestamp, 540, 1235);

  return canvas.toDataURL('image/png');
}

export default function SaWakasPage() {
  const saved = useMemo(() => readSavedProgress(), []);
  // Always open on the sealed envelope first; offer optional Resume if she already read earlier
  const [stage, setStage] = useState('envelope');
  const [letterIndex, setLetterIndex] = useState(saved.letterIndex);
  const [visited, setVisited] = useState(() => Array.from(new Set(saved.visited)));
  const hasSavedResume = saved.stage !== 'envelope';
  const [expandedArchives, setExpandedArchives] = useState({ 'aug-01': true, 'sep-10': true });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [flippedCards, setFlippedCards] = useState({});
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [saveNotice, setSaveNotice] = useState('');

  const headingRef = useRef(null);
  const hasMountedRef = useRef(false);
  const activePillRef = useRef(null);
  const touchStartRef = useRef(null);
  const {
    playing,
    tracks,
    trackIndex,
    currentTrack,
    startMusic,
    toggleMute,
    selectTrack,
    nextTrack,
    playPaperUnfold,
  } = useSaWakasSound();

  const currentChapterKey = getChapterKey(stage, letterIndex);
  const currentChapterIdx = CHAPTERS.findIndex((c) => c.key === currentChapterKey);
  const prevChapter = currentChapterIdx > 0 ? CHAPTERS[currentChapterIdx - 1] : null;
  const nextChapter =
    currentChapterIdx >= 0 && currentChapterIdx < CHAPTERS.length - 1
      ? CHAPTERS[currentChapterIdx + 1]
      : null;

  const progressPercent =
    stage === 'envelope' || currentChapterIdx < 0
      ? 0
      : Math.round(((currentChapterIdx + 1) / CHAPTERS.length) * 100);

  useEffect(() => {
    document.title = SA_WAKAS_META.documentTitle;
    return () => {
      document.title = 'Library ni Chico para kay Chica';
    };
  }, []);

  useEffect(() => {
    writeSavedProgress(stage, letterIndex, visited);
  }, [stage, letterIndex, visited]);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (headingRef.current && typeof headingRef.current.focus === 'function') {
      headingRef.current.focus({ preventScroll: false });
    }
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    if (activePillRef.current && typeof activePillRef.current.scrollIntoView === 'function') {
      activePillRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [stage, letterIndex]);

  const navigateTo = useCallback(
    (nextStage, nextIndex = letterIndex) => {
      playPaperUnfold();
      setStage(nextStage);
      setLetterIndex(nextIndex);
      if (nextStage !== 'envelope') {
        const key = getChapterKey(nextStage, nextIndex);
        setVisited((prev) => (prev.includes(key) ? prev : [...prev, key]));
      }
      setDrawerOpen(false);
      setLightboxPhoto(null);
      setSaveNotice('');
    },
    [letterIndex, playPaperUnfold],
  );

  const handleNext = useCallback(() => {
    if (stage === 'envelope') {
      navigateTo('archive', 0);
    } else if (nextChapter) {
      navigateTo(nextChapter.stage, nextChapter.letterIndex);
    }
  }, [stage, nextChapter, navigateTo]);

  const handleBack = useCallback(() => {
    if (stage === 'archive') {
      navigateTo('envelope', 0);
    } else if (prevChapter) {
      navigateTo(prevChapter.stage, prevChapter.letterIndex);
    }
  }, [stage, prevChapter, navigateTo]);

  const handleRestart = useCallback(() => {
    setFlippedCards({});
    setVisited([]);
    navigateTo('envelope', 0);
  }, [navigateTo]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (lightboxPhoto) {
          setLightboxPhoto(null);
          return;
        }
        if (drawerOpen) {
          setDrawerOpen(false);
          return;
        }
      }
      if (drawerOpen || lightboxPhoto || stage === 'envelope') return;
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.key === 'ArrowRight' && nextChapter) {
        event.preventDefault();
        handleNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, lightboxPhoto, stage, nextChapter, handleNext, handleBack]);

  const handleTouchStart = useCallback((event) => {
    if (event.touches.length !== 1) return;
    const t = event.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  }, []);

  const handleTouchEnd = useCallback(
    (event) => {
      if (!touchStartRef.current || stage === 'envelope' || drawerOpen || lightboxPhoto) return;
      const t = event.changedTouches[0];
      const dx = t.clientX - touchStartRef.current.x;
      const dy = t.clientY - touchStartRef.current.y;
      touchStartRef.current = null;
      if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        if (dx < 0 && nextChapter) {
          handleNext();
        } else if (dx > 0) {
          handleBack();
        }
      }
    },
    [stage, drawerOpen, lightboxPhoto, nextChapter, handleNext, handleBack],
  );

  const toggleFlip = useCallback(
    (letterId) => {
      playPaperUnfold();
      setFlippedCards((prev) => ({ ...prev, [letterId]: !prev[letterId] }));
    },
    [playPaperUnfold],
  );

  const toggleArchiveEntry = useCallback(
    (id) => {
      playPaperUnfold();
      setExpandedArchives((prev) => ({ ...prev, [id]: !prev[id] }));
    },
    [playPaperUnfold],
  );

  const handleSaveDedication = useCallback(() => {
    try {
      const dataUrl = drawDedicationCardPng();
      if (!dataUrl) {
        setSaveNotice('HINDI MA-GENERATE ANG LARAWAN SA BROWSER NA ITO.');
        return;
      }
      const link = document.createElement('a');
      link.download = 'sa-wakas-dedication.png';
      link.href = dataUrl;
      link.click();
      setSaveNotice('NAI-SAVE NA SA DEVICE MO, ASAWA KO.');
    } catch {
      setSaveNotice('HINDI MA-SAVE NGAYON, PERO LAGING NANDITO ANG LIHAM.');
    }
  }, []);

  const activeLetter = ORDERED_LETTERS[letterIndex] || ORDERED_LETTERS[0];
  const isEvening = stage === 'letter' && activeLetter.atmosphere === 'evening';
  const isStillness = stage === 'present' || stage === 'dedication';
  const isReading = stage !== 'envelope';
  const screenKey = stage === 'letter' ? `letter-${activeLetter.id}` : stage;

  const topbarStatus =
    stage === 'letter'
      ? `LIHAM ${letterIndex + 1} / ${FUTURE_LETTERS.length}`
      : stage === 'archive'
        ? 'NOON PA MAN'
        : stage === 'interlude'
          ? 'NANGYARI NA'
          : stage === 'present'
            ? 'SA NGAYON'
            : stage === 'dedication'
              ? 'PANALANGIN'
              : SA_WAKAS_META.dateStamp;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`sw-root ${isEvening ? 'is-evening' : ''} ${isStillness ? 'is-stillness' : ''}`}
      >
        <div className="sw-desk-vignette" aria-hidden="true" />
        <div className="sw-paper-grain" aria-hidden="true" />

        <div className="sw-progress-track" aria-hidden="true">
          <div className="sw-progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>

        <div className="sw-sticky-chrome">
          <header className="sw-topbar">
            <Link to={libraryHref('/sa-wakas')} className="sw-topbar-link">
              <span aria-hidden="true">←</span>
              <span>LIBRARY</span>
            </Link>

            <div className="sw-topbar-center" aria-live="polite">
              <span className="sw-progress-pill">{topbarStatus}</span>
            </div>

            <div className="sw-topbar-actions">
              {isReading && (
                <button
                  type="button"
                  className="sw-icon-btn"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="BUKSAN ANG TALAAN NG MGA LIHAM"
                  aria-haspopup="dialog"
                  aria-expanded={drawerOpen}
                >
                  <IndexIcon />
                  <span className="sw-topbar-btn-label">MGA LIHAM</span>
                </button>
              )}
              <div className="sw-sound-group">
                <button
                  type="button"
                  className={`sw-icon-btn sw-sound-pill ${playing ? 'is-playing' : ''}`}
                  onClick={toggleMute}
                  aria-pressed={playing}
                  aria-label={playing ? 'I-MUTE ANG TUNOG' : 'I-ON ANG MARAHANG TUNOG'}
                >
                  {playing ? (
                    <span className="sw-eq" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                  ) : (
                    <SoundIcon muted />
                  )}
                  <span className="sw-sound-label">
                    {playing ? currentTrack.title : 'PATUGTUGIN'}
                  </span>
                </button>
                <button
                  type="button"
                  className="sw-icon-btn sw-next-track-btn"
                  onClick={nextTrack}
                  aria-label="SUSUNOD NA KANTA"
                  title="SUSUNOD NA KANTA"
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polygon points="2.5,3 9.5,8 2.5,13" fill="currentColor" stroke="none" />
                    <line x1="12.5" y1="3" x2="12.5" y2="13" />
                  </svg>
                </button>
              </div>
            </div>
          </header>

          {isReading && (
            <nav className="sw-chapter-strip" aria-label="MABILIS NA PAGLIPAT NG KABANATA">
              <div className="sw-chapter-strip-inner">
                {CHAPTERS.map((chap) => {
                  const isActive = chap.key === currentChapterKey;
                  const isVisited = visited.includes(chap.key);
                  return (
                    <button
                      key={chap.key}
                      ref={isActive ? activePillRef : null}
                      type="button"
                      className={`sw-strip-pill ${isActive ? 'is-active' : ''} ${isVisited ? 'is-visited' : ''}`}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => navigateTo(chap.stage, chap.letterIndex)}
                    >
                      <span>{chap.pill}</span>
                      {isVisited && !isActive && <span className="sw-visited-dot" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </nav>
          )}
        </div>

        <main
          className="sw-main"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="sw-reading-column">
            <AnimatePresence mode="wait">
              <motion.section
                key={screenKey}
                className="sw-stage"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              >
                {stage === 'envelope' && (
                  <Envelope3D
                    headingRef={headingRef}
                    onOpen={handleNext}
                    onStartMusic={startMusic}
                    savedResume={hasSavedResume}
                    onResume={() => navigateTo(saved.stage, saved.letterIndex)}
                  />
                )}

                {stage === 'archive' && (
                  <article className="sw-letter-sheet">
                    <p className="sw-eyebrow">{ARCHIVE_INTRO.eyebrow}</p>
                    <h1 ref={headingRef} tabIndex={-1} className="sw-sheet-title">
                      {ARCHIVE_INTRO.heading}
                    </h1>

                    <div className="sw-prose">
                      <p>{ARCHIVE_INTRO.narration}</p>
                    </div>

                    <div className="sw-progression-grid" aria-label="ANG PAGLAGO NG MGA SA WAKAS NATIN">
                      {ARCHIVE_INTRO.progression.map((step, i) => (
                        <div key={i} className="sw-progression-item">
                          <span className="sw-progression-date">{step.date}</span>
                          <p className="sw-progression-line">{step.line}</p>
                        </div>
                      ))}
                    </div>

                    <OliveSprigDivider />

                    <div className="sw-archive-list" aria-label="CHRONOLOGICAL ARCHIVE NG MGA USAPAN">
                      {ARCHIVE_INTRO.entries.map((entry) => {
                        const isOpen = Boolean(expandedArchives[entry.id]);
                        return (
                          <div
                            key={entry.id}
                            className={`sw-archive-slip ${isOpen ? 'is-open' : ''} ${entry.achieved ? 'is-achieved' : ''}`}
                          >
                            <button
                              type="button"
                              className="sw-archive-trigger"
                              aria-expanded={isOpen}
                              onClick={() => toggleArchiveEntry(entry.id)}
                            >
                              <span className="sw-archive-date">{entry.shortDate}</span>
                              <span className="sw-archive-meta">
                                <span className="sw-archive-title">{entry.title}</span>
                                <span className="sw-archive-tag">{entry.tag}</span>
                              </span>
                              <span className="sw-archive-chevron" aria-hidden="true">
                                {isOpen ? '−' : '+'}
                              </span>
                            </button>

                            {isOpen && (
                              <div className="sw-archive-body">
                                <p className="sw-archive-full-date">{entry.date}</p>
                                {entry.lines.map((line, i) => (
                                  <div key={i} className="sw-archive-line">
                                    <span className="sw-archive-speaker">{line.speaker}</span>
                                    <p className="sw-archive-quote">{line.text}</p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <nav className="sw-nav-row" aria-label="PAGLIPAT NG PAHINA">
                      <button type="button" className="sw-ghost-btn" onClick={handleBack}>
                        ← SOBRE
                      </button>
                      <button type="button" className="sw-primary-btn" onClick={handleNext}>
                        {ARCHIVE_INTRO.cta} →
                      </button>
                    </nav>
                  </article>
                )}

                {stage === 'origin' && (
                  <article className="sw-letter-sheet">
                    <p className="sw-eyebrow">{ORIGIN_CONTENT.eyebrow}</p>
                    <h1 ref={headingRef} tabIndex={-1} className="sw-sheet-title">
                      {ORIGIN_CONTENT.heading}
                    </h1>

                    <blockquote className="sw-origin-quote">
                      <p>“{ORIGIN_CONTENT.quote}”</p>
                      <footer>— {ORIGIN_CONTENT.attribution}</footer>
                    </blockquote>

                    <OliveSprigDivider />

                    <div className="sw-prose">
                      {ORIGIN_CONTENT.narration.map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>

                    <nav className="sw-nav-row" aria-label="PAGLIPAT NG PAHINA">
                      <button type="button" className="sw-ghost-btn" onClick={handleBack}>
                        ← NOON PA MAN
                      </button>
                      <button type="button" className="sw-primary-btn" onClick={handleNext}>
                        {ORIGIN_CONTENT.cta} →
                      </button>
                    </nav>
                  </article>
                )}

                {stage === 'prologue' && (
                  <article className="sw-letter-sheet">
                    <div className="sw-badge-row">
                      <span className="sw-mode-tag is-memory">{PROLOGUE_MEMORY.label}</span>
                    </div>
                    <p className="sw-eyebrow">{PROLOGUE_MEMORY.eyebrow}</p>
                    <h1 ref={headingRef} tabIndex={-1} className="sw-sheet-title">
                      {PROLOGUE_MEMORY.title}
                    </h1>
                    <p className="sw-source-note">{PROLOGUE_MEMORY.sourceNote}</p>

                    <PrologueIllustration />

                    <div className="sw-prose">
                      {PROLOGUE_MEMORY.body.map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>

                    <nav className="sw-nav-row" aria-label="PAGLIPAT NG PAHINA">
                      <button type="button" className="sw-ghost-btn" onClick={handleBack}>
                        ← THE ORIGIN
                      </button>
                      <button type="button" className="sw-primary-btn" onClick={handleNext}>
                        {PROLOGUE_MEMORY.cta} →
                      </button>
                    </nav>
                  </article>
                )}

                {stage === 'letter' && (
                  <article className="sw-letter-sheet sw-future-sheet">
                    <div className="sw-letter-meta-top">
                      <span className="sw-letter-num">
                        LIHAM {activeLetter.number} NG {String(FUTURE_LETTERS.length).padStart(2, '0')}
                      </span>
                      <span className="sw-mode-tag is-imagined">BALANG ARAW · HINAHARAP</span>
                    </div>

                    <h1 ref={headingRef} tabIndex={-1} className="sw-sheet-title">
                      {activeLetter.title}
                    </h1>
                    <p className="sw-source-note">{activeLetter.sourceNote}</p>

                    <Postcard3D
                      letter={activeLetter}
                      flipped={Boolean(flippedCards[activeLetter.id])}
                      onFlip={() => toggleFlip(activeLetter.id)}
                      onExpand={setLightboxPhoto}
                    />

                    <div className="sw-prose sw-has-dropcap">
                      {activeLetter.body.map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>

                    {activeLetter.sourceQuote && (
                      <aside className="sw-source-inset" aria-label="HANGO SA USAPAN NATIN">
                        <p className="sw-source-inset-quote">“{activeLetter.sourceQuote}”</p>
                        {activeLetter.sourceAttribution && (
                          <p className="sw-source-inset-attr">— {activeLetter.sourceAttribution}</p>
                        )}
                      </aside>
                    )}

                    <nav className="sw-nav-row" aria-label="PAGLIPAT NG MGA LIHAM">
                      <button type="button" className="sw-ghost-btn" onClick={handleBack}>
                        ← {letterIndex === 0 ? 'CHAPTER I' : `LIHAM ${String(letterIndex).padStart(2, '0')}`}
                      </button>
                      <button type="button" className="sw-primary-btn sw-next-rich-btn" onClick={handleNext}>
                        {letterIndex < ORDERED_LETTERS.length - 1 ? (
                          <>
                            <span className="sw-next-kicker">SUSUNOD NA LIHAM →</span>
                            <span className="sw-next-title">{ORDERED_LETTERS[letterIndex + 1].shortTitle}</span>
                          </>
                        ) : (
                          <span>EPILOGUE · SA NGAYON →</span>
                        )}
                      </button>
                    </nav>
                  </article>
                )}

                {stage === 'interlude' && (
                  <article className="sw-letter-sheet">
                    <p className="sw-eyebrow">{INTERLUDE_MILESTONES.eyebrow}</p>
                    <h1 ref={headingRef} tabIndex={-1} className="sw-sheet-title">
                      {INTERLUDE_MILESTONES.heading}
                    </h1>
                    <div className="sw-prose">
                      <p>{INTERLUDE_MILESTONES.intro}</p>
                    </div>

                    <OliveSprigDivider />

                    <section className="sw-milestone-section" aria-label="NANGYARI NA">
                      <h2 className="sw-milestone-label is-achieved">{INTERLUDE_MILESTONES.achievedLabel}</h2>
                      <div className="sw-milestone-grid">
                        {INTERLUDE_MILESTONES.achievedItems.map((item) => (
                          <div key={item.id} className="sw-milestone-card">
                            <p className="sw-milestone-date">{item.date}</p>
                            <h3 className="sw-milestone-title">{item.title}</h3>
                            <blockquote className="sw-milestone-quote">
                              {item.lines.map((l, idx) => (
                                <p key={idx}>{l}</p>
                              ))}
                            </blockquote>
                            <p className="sw-milestone-note">{item.note}</p>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="sw-milestone-section" aria-label="IPINAPANALANGIN PA">
                      <h2 className="sw-milestone-label is-praying">{INTERLUDE_MILESTONES.prayingLabel}</h2>
                      <ul className="sw-praying-list">
                        {INTERLUDE_MILESTONES.prayingItems.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </section>

                    <nav className="sw-nav-row" aria-label="PAGLIPAT NG PAHINA">
                      <button type="button" className="sw-ghost-btn" onClick={handleBack}>
                        ← PROLOGUE
                      </button>
                      <button type="button" className="sw-primary-btn" onClick={handleNext}>
                        {INTERLUDE_MILESTONES.cta} →
                      </button>
                    </nav>
                  </article>
                )}

                {stage === 'present' && (
                  <article className="sw-letter-sheet sw-present-sheet">
                    <p className="sw-eyebrow">{PRESENT_REFLECTION.eyebrow}</p>
                    <h1 ref={headingRef} tabIndex={-1} className="sw-present-headline">
                      {PRESENT_REFLECTION.headline}
                    </h1>

                    <OliveSprigDivider />

                    <div className="sw-prose">
                      {PRESENT_REFLECTION.paragraphs.map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>

                    <p className="sw-hand-sign">{PRESENT_REFLECTION.signOff}</p>

                    <nav className="sw-nav-row" aria-label="PAGLIPAT NG PAHINA">
                      <button type="button" className="sw-ghost-btn" onClick={handleBack}>
                        ← LIHAM 13
                      </button>
                      <button type="button" className="sw-primary-btn" onClick={handleNext}>
                        {PRESENT_REFLECTION.cta} →
                      </button>
                    </nav>
                  </article>
                )}

                {stage === 'dedication' && (
                  <article className="sw-letter-sheet sw-dedication-sheet">
                    <p className="sw-eyebrow">{PRAYER_DEDICATION.eyebrow}</p>
                    <h1 ref={headingRef} tabIndex={-1} className="sw-sheet-title">
                      {PRAYER_DEDICATION.heading}
                    </h1>

                    <div className="sw-prayer-box">
                      <p>{PRAYER_DEDICATION.prayer}</p>
                      <p className="sw-scripture-ref">{PRAYER_DEDICATION.scriptureRef}</p>
                    </div>

                    <OliveSprigDivider />

                    <div className="sw-dedication-block">
                      <p className="sw-dedication-salutation">{PRAYER_DEDICATION.salutation}</p>
                      <p className="sw-dedication-line">{PRAYER_DEDICATION.dedicationLine}</p>
                      <p className="sw-hand-sign">{PRAYER_DEDICATION.signOff}</p>
                      <p className="sw-dedication-time">{PRAYER_DEDICATION.timestamp}</p>
                    </div>

                    <div className="sw-closing-actions">
                      <button type="button" className="sw-primary-btn" onClick={handleRestart}>
                        BASAHIN ULIT
                      </button>
                      <button
                        type="button"
                        className="sw-secondary-btn"
                        onClick={() => setDrawerOpen(true)}
                      >
                        BALIK SA MGA LIHAM
                      </button>
                      <button
                        type="button"
                        className="sw-ghost-btn"
                        onClick={handleSaveDedication}
                      >
                        I-SAVE ANG DEDICATION CARD
                      </button>
                    </div>
                    {saveNotice && (
                      <p className="sw-save-notice" role="status">
                        {saveNotice}
                      </p>
                    )}
                  </article>
                )}
              </motion.section>
            </AnimatePresence>

            {isReading && (
              <p className="sw-swipe-hint" aria-hidden="true">
                I-SWIPE PAKALIWA O PAKANAN PARA LUMIPAT NG LIHAM
              </p>
            )}
          </div>
        </main>

        {isReading && (
          <nav className="sw-mobile-dock" aria-label="MABILIS NA NAKARAAN AT SUSUNOD">
            <button type="button" className="sw-dock-btn" onClick={handleBack}>
              <span className="sw-dock-dir">← NAKARAAN</span>
              <span className="sw-dock-target">
                {prevChapter ? prevChapter.pill : 'SOBRE'}
              </span>
            </button>

            <button
              type="button"
              className="sw-dock-center"
              onClick={() => setDrawerOpen(true)}
              aria-label="BUKSAN ANG TALAAN"
            >
              <span className="sw-dock-step">
                {currentChapterIdx + 1} / {CHAPTERS.length}
              </span>
              <span className="sw-dock-list-label">TALAAN</span>
            </button>

            {nextChapter ? (
              <button type="button" className="sw-dock-btn is-next" onClick={handleNext}>
                <span className="sw-dock-dir">SUSUNOD →</span>
                <span className="sw-dock-target">{nextChapter.pill}</span>
              </button>
            ) : (
              <button type="button" className="sw-dock-btn is-next" onClick={handleRestart}>
                <span className="sw-dock-dir">ULITIN</span>
                <span className="sw-dock-target">SOBRE</span>
              </button>
            )}
          </nav>
        )}

        <AnimatePresence>
          {lightboxPhoto && (
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="LARAWAN NG HINAHARAP"
              className="sw-lightbox-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxPhoto(null)}
            >
              <motion.figure
                className="sw-lightbox-figure"
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.96, opacity: 0 }}
                transition={{ duration: 0.24 }}
                onClick={(e) => e.stopPropagation()}
              >
                <img src={lightboxPhoto.src} alt={lightboxPhoto.alt} className="sw-lightbox-img" />
                <figcaption className="sw-lightbox-cap">
                  <span>{lightboxPhoto.caption}</span>
                  <button
                    type="button"
                    className="sw-lightbox-close"
                    onClick={() => setLightboxPhoto(null)}
                  >
                    ISARA ✕
                  </button>
                </figcaption>
              </motion.figure>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {drawerOpen && (
            <motion.div
              className="sw-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            >
              <motion.aside
                role="dialog"
                aria-modal="true"
                aria-label="TALAAN NG MGA LIHAM"
                className="sw-drawer"
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="sw-drawer-head">
                  <div>
                    <p className="sw-eyebrow">SA WAKAS</p>
                    <h2 className="sw-drawer-title">TALAAN NG MGA LIHAM</h2>
                  </div>
                  <button
                    type="button"
                    className="sw-drawer-close"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="ISARA ANG TALAAN"
                  >
                    ISARA ✕
                  </button>
                </div>

                <div className="sw-drawer-playlist" aria-label="PLAYLIST NG SA WAKAS">
                  <p className="sw-drawer-playlist-head">SOUNDTRACK · 3 KANTA</p>
                  <div className="sw-drawer-tracks">
                    {tracks.map((track, idx) => {
                      const isCurrent = idx === trackIndex;
                      return (
                        <button
                          key={track.id}
                          type="button"
                          className={`sw-drawer-track ${isCurrent ? 'is-active' : ''}`}
                          onClick={() => selectTrack(idx)}
                          aria-pressed={isCurrent && playing}
                        >
                          <span className="sw-drawer-track-num">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="sw-drawer-track-info">
                            <span className="sw-drawer-track-title">{track.title}</span>
                            <span className="sw-drawer-track-artist">{track.artist}</span>
                          </span>
                          {isCurrent && playing && (
                            <span className="sw-eq" aria-hidden="true">
                              <i />
                              <i />
                              <i />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <ul className="sw-drawer-list">
                  {CHAPTERS.map((chap) => {
                    const isActive = chap.key === currentChapterKey;
                    const isVisited = visited.includes(chap.key);
                    return (
                      <li key={chap.key}>
                        <button
                          type="button"
                          className={`sw-drawer-item ${isActive ? 'is-current' : ''}`}
                          onClick={() => navigateTo(chap.stage, chap.letterIndex)}
                        >
                          <span className="sw-drawer-num">{chap.num}</span>
                          <span className="sw-drawer-text">
                            <span className="sw-drawer-label">{chap.label}</span>
                            <span className="sw-drawer-group">{chap.group}</span>
                          </span>
                          {isVisited && !isActive && (
                            <span className="sw-sidebar-dot" aria-hidden="true" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
