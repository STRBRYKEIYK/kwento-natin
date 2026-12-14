import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MotionConfig, motion } from 'framer-motion';
import { BackLink } from '../library/BackLink.jsx';
import { libraryHref } from './libraryData.js';
import {
  BONUS_MEMORIES,
  CARE_CHAPTERS,
  NOV_23_INTERLUDE,
} from '../care-package/content/chapters.js';
import { ArrivalParcel } from '../care-package/components/ArrivalParcel.jsx';
import { ParcelCard } from '../care-package/components/ParcelCard.jsx';
import { ParcelModal } from '../care-package/components/ParcelModal.jsx';
import { MysteryParcel } from '../care-package/components/MysteryParcel.jsx';
import './CarePackagePage.css';

const OPENED_KEY = 'chica.carePackage.opened.v1';

function wantsCountdownAnchor() {
  if (typeof window === 'undefined') return false;
  const hash = window.location.hash.toLowerCase();
  if (hash === '#countdown' || hash === '#mystery') return true;
  return new URLSearchParams(window.location.search).get('to') === 'countdown';
}

function readOpenedIds() {
  try {
    const raw = window.sessionStorage.getItem(OPENED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function CarePackagePage() {
  const [archiveEntered, setArchiveEntered] = useState(() => wantsCountdownAnchor());
  const [openingArrival, setOpeningArrival] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const [openedIds, setOpenedIds] = useState(() => readOpenedIds());
  const [enrolledRecord, setEnrolledRecord] = useState(null);
  const [dispatchMessage, setDispatchMessage] = useState('');
  const scrollBeforeModal = useRef(0);

  useEffect(() => {
    document.title = '11:11 PM · ALAGANG CHICOOO — LITTLE PACKAGES, ENDLESS LOVE';
  }, []);

  useEffect(() => {
    const scrollToCountdown = () => {
      if (!wantsCountdownAnchor()) return;
      setArchiveEntered(true);
      const reduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const runScroll = () => {
        const el = document.getElementById('countdown');
        if (el && typeof el.scrollIntoView === 'function') {
          el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
        }
      };
      window.requestAnimationFrame(runScroll);
      window.setTimeout(runScroll, 180);
    };

    scrollToCountdown();
    window.addEventListener('hashchange', scrollToCountdown);
    return () => window.removeEventListener('hashchange', scrollToCountdown);
  }, [archiveEntered]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('dispatch');
    if (!token) return;
    params.delete('dispatch');
    const cleanQuery = params.toString();
    const nextUrl = `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ''}${window.location.hash}`;
    window.history.replaceState({}, '', nextUrl);

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/date/api/care-package/admin/enroll', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });
        const data = await res.json().catch(() => ({}));
        if (!cancelled && res.ok && data?.ok) {
          setEnrolledRecord(data);
          setDispatchMessage('This device is now authorized for Chico’s Dispatch.');
          setArchiveEntered(true);
        }
      } catch {
        // Ignore invalid/offline token cleanly without exposing dispatch UI
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeIndex = useMemo(
    () => CARE_CHAPTERS.findIndex((c) => c.id === activeId),
    [activeId]
  );
  const activeChapter = activeIndex >= 0 ? CARE_CHAPTERS[activeIndex] : null;

  const markOpened = (id) => {
    setOpenedIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        window.sessionStorage.setItem(OPENED_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleEnterArchive = () => {
    setOpeningArrival(true);
    window.setTimeout(() => {
      setArchiveEntered(true);
      setOpeningArrival(false);
    }, 320);
  };

  const handleOpenChapter = (id) => {
    scrollBeforeModal.current = window.scrollY;
    markOpened(id);
    setActiveId(id);
  };

  const handleCloseModal = () => {
    setActiveId(null);
    window.requestAnimationFrame(() => {
      window.scrollTo(0, scrollBeforeModal.current);
    });
  };

  const handlePrevChapter = () => {
    if (activeIndex <= 0) return;
    const prev = CARE_CHAPTERS[activeIndex - 1];
    markOpened(prev.id);
    setActiveId(prev.id);
  };

  const handleNextChapter = () => {
    if (activeIndex < 0 || activeIndex >= CARE_CHAPTERS.length - 1) return;
    const next = CARE_CHAPTERS[activeIndex + 1];
    markOpened(next.id);
    setActiveId(next.id);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="cp-page">
        <div className="cp-paper-grain" aria-hidden="true" />

        {!archiveEntered ? (
          <ArrivalParcel onOpen={handleEnterArchive} opening={openingArrival} />
        ) : (
          <main className="cp-archive-main">
            <header className="cp-archive-header">
              <div className="cp-header-nav">
                <BackLink to={libraryHref('/care-package')} label="Library" />
                <span className="cp-progress-pill" aria-live="polite">
                  {openedIds.length} / {CARE_CHAPTERS.length} parcels opened
                </span>
              </div>

              <motion.div
                className="cp-header-copy"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
              >
                <p className="cp-eyebrow">EXCLUSIVELY FOR MY CHICAAAA · OCTOBER – DECEMBER 2026</p>
                <h1 className="cp-page-title">Alagang Chicooo</h1>
                <p className="cp-page-sub">
                  Little Packages, Endless Love — tap any box below to unbox its photographs, story, and the exact moments we shared.
                </p>
              </motion.div>
            </header>

            {/* Chronological Care Package Shelf */}
            <section className="cp-shelf-section" aria-labelledby="cp-shelf-heading">
              <div className="cp-section-label-row">
                <h2 id="cp-shelf-heading" className="cp-section-heading">
                  Our Little Memories
                </h2>
                <span className="cp-section-dates">OCT 2 – DEC 5, 2026</span>
              </div>

              <div className="cp-parcel-grid">
                {CARE_CHAPTERS.map((chapter, idx) => (
                  <ParcelCard
                    key={chapter.id}
                    chapter={chapter}
                    index={idx}
                    isOpened={openedIds.includes(chapter.id)}
                    onOpen={handleOpenChapter}
                  />
                ))}
              </div>
            </section>

            {/* Quiet Interlude: November 23 */}
            <section className="cp-interlude-section" aria-labelledby="cp-interlude-title">
              <div className="cp-interlude-card">
                <span className="cp-interlude-badge">{NOV_23_INTERLUDE.label}</span>
                <div className="cp-interlude-grid">
                  <div>
                    <p className="cp-interlude-date">{NOV_23_INTERLUDE.dateLabel}</p>
                    <h2 id="cp-interlude-title" className="cp-interlude-title">
                      {NOV_23_INTERLUDE.title}
                    </h2>
                    <p className="cp-interlude-body">{NOV_23_INTERLUDE.story}</p>
                    <div className="cp-interlude-tags">
                      {NOV_23_INTERLUDE.checklist.map((item) => (
                        <span key={item} className="cp-tag-chip">{item}</span>
                      ))}
                    </div>
                  </div>

                  <div className="cp-interlude-quotes">
                    {NOV_23_INTERLUDE.quotes.map((q, idx) => (
                      <div key={idx} className="cp-interlude-quote">
                        <span>{q.speaker} · {q.time}</span>
                        <p>“{q.text}”</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Bonus Sweet Memories */}
            <section className="cp-bonus-section" aria-labelledby="cp-bonus-heading">
              <div className="cp-section-label-row">
                <h2 id="cp-bonus-heading" className="cp-section-heading">
                  {BONUS_MEMORIES.title}
                </h2>
                <span className="cp-section-dates">BONUS KEEPSAKES</span>
              </div>
              <p className="cp-bonus-sub">{BONUS_MEMORIES.subtitle}</p>

              <div className="cp-bonus-grid">
                <article className="cp-bonus-card cp-bonus-card--wide">
                  <div className="cp-bonus-photo">
                    <img
                      src={BONUS_MEMORIES.avocadoria.image}
                      alt={BONUS_MEMORIES.avocadoria.imageAlt}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="cp-bonus-copy">
                    <span className="cp-bonus-badge">{BONUS_MEMORIES.avocadoria.badge}</span>
                    <h3>{BONUS_MEMORIES.avocadoria.title}</h3>
                    <p>{BONUS_MEMORIES.avocadoria.body}</p>
                    <Link to={BONUS_MEMORIES.avocadoria.href} className="cp-bonus-link">
                      {BONUS_MEMORIES.avocadoria.cta} →
                    </Link>
                  </div>
                </article>
              </div>
            </section>

            {/* Closing Mystery Care Package */}
            <MysteryParcel
              initialRecord={enrolledRecord}
              initialDispatchMessage={dispatchMessage}
            />

            <footer className="cp-page-footer">
              <p>Alagang Chicooo · Little Packages, Endless Love · Built to keep growing with us</p>
            </footer>
          </main>
        )}

        <ParcelModal
          chapter={activeChapter}
          chapterIndex={activeIndex}
          totalChapters={CARE_CHAPTERS.length}
          onClose={handleCloseModal}
          onPrevChapter={handlePrevChapter}
          onNextChapter={handleNextChapter}
        />
      </div>
    </MotionConfig>
  );
}
