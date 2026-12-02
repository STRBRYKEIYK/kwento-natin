import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from './libraryData.js';
import {
  LETTER_PARAGRAPHS,
  STORY_CHAPTERS,
  TICKET_DETAILS,
} from './ticketsData.js';
import '../library/styles.css';
import './TicketsPage.css';

const PAGE_TITLE = '11:11 PM · TWO TICKETS, ONE LOVE STORY';

const SEAT_NOTES = {
  'E-8': {
    who: 'Chica',
    owner: 'Upuan ni Chica',
    badge: 'LEFT END · DULO SA KALIWA',
    handNote: 'nireserba para sa’yo ♡',
    blurb:
      'Sabi mo kahit saan ka komportable — parang binabalik mo sa’kin ang tiwala na “ikaw na bahala, basta ikaw kasama ko.” Kaya bago ka pa makabalik, may nireserba nang upuan sa tabi ko.',
    tease: '“Ikaw ah gusto mo sa dulo ah”',
  },
  'E-7': {
    who: 'Chico',
    owner: 'Upuan ni Chico',
    badge: 'RIGHT STUB · BESIDE YOU',
    handNote: 'dito ako sa tabi mo ♡',
    blurb:
      'Habang nasa Bicol ka pa noong 28 July 2026, naghahanap na ako ng sinehang komportable para sa ating dalawa — hanggang napili ko ang Director’s Club at ang likod na hilera para hindi masakit sa leeg.',
    tease: 'Nabayaran ko na pala, asawa. HSHSHSHHSSH!',
  },
};

function getSeatMeta(seat, index = 0) {
  return SEAT_NOTES[seat] || (index === 0 ? SEAT_NOTES['E-8'] : SEAT_NOTES['E-7']);
}

const THEATER_ROWS = ['A', 'B', 'C', 'D', 'E'];

const SEAT_BLOCKS = [
  { name: 'Left block', key: 'left', numbers: [8, 7] },
  { name: 'Center block', key: 'center', numbers: [6, 5, 4, 3] },
  { name: 'Right block', key: 'right', numbers: [2, 1] },
];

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

function TicketHeartIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 32 22" fill="none" aria-hidden="true">
      <path
        d="M3 4.5H29V8.5C27.4 8.5 26.2 9.6 26.2 11C26.2 12.4 27.4 13.5 29 13.5V17.5H3V13.5C4.6 13.5 5.8 12.4 5.8 11C5.8 9.6 4.6 8.5 3 8.5V4.5Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M21 5V17"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeDasharray="2 2"
      />
      <path
        d="M12.2 14.3S8.8 12.2 8.8 9.9C8.8 8.3 10.6 7.8 12.2 9.2C13.8 7.8 15.6 8.3 15.6 9.9C15.6 12.2 12.2 14.3 12.2 14.3Z"
        fill="currentColor"
      />
    </svg>
  );
}

function HeartIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 20S3 14.8 3 8.6C3 3.5 9 2.4 12 6.6c3-4.2 9-3.1 9 2C21 14.8 12 20 12 20Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function KeepsakeTicket({
  seat,
  index,
  selected,
  paired,
  visited,
  onSelect,
}) {
  const meta = getSeatMeta(seat, index);
  const rowLabel = seat.split('-')[0] || 'E';
  const seatNumber = seat.split('-')[1] || seat;

  return (
    <button
      type="button"
      className={`tk-ticket tk-ticket-${index === 0 ? 'left' : 'right'}${
        selected ? ' is-selected' : ''
      }${paired ? ' is-paired' : ''}${visited ? ' is-visited' : ''}`}
      aria-pressed={selected || paired}
      aria-label={`Ticket ${seat} · ${meta.owner}`}
      onClick={onSelect}
    >
      <span className="tk-ticket-main">
        <span className="tk-ticket-topline">
          <span className="tk-ticket-kicker">{meta.badge}</span>
          <span className="tk-ticket-stamp">KEEPSAKE</span>
        </span>

        <span className="tk-ticket-cinema">{TICKET_DETAILS.cinema}</span>
        <strong className="tk-ticket-movie">{TICKET_DETAILS.movie}</strong>

        <span className="tk-ticket-grid">
          <span className="tk-ticket-field">
            <span className="tk-field-label">DATE</span>
            <span className="tk-field-value">{TICKET_DETAILS.date}</span>
          </span>
          <span className="tk-ticket-field">
            <span className="tk-field-label">SHOWTIME</span>
            <span className="tk-field-value">{TICKET_DETAILS.time}</span>
          </span>
          <span className="tk-ticket-field">
            <span className="tk-field-label">ROW · SEAT</span>
            <span className="tk-field-value tk-field-seat">{seat}</span>
          </span>
        </span>

        <span className="tk-ticket-foot">
          <span className="tk-ticket-booked">RESERVED {TICKET_DETAILS.booked}</span>
          <span className="tk-ticket-hand">{meta.handNote}</span>
        </span>
      </span>

      <span className="tk-ticket-perforation" aria-hidden="true" />

      <span className="tk-ticket-stub">
        <span className="tk-stub-admit">ADMIT ONE</span>
        <span className="tk-stub-row">ROW {rowLabel}</span>
        <strong className="tk-stub-seat">{seat}</strong>
        <span className="tk-stub-num">SEAT {seatNumber}</span>
        <span className="tk-stub-mark" aria-hidden="true">
          <HeartIcon />
        </span>
        <span className="tk-stub-note">NON-REDEEMABLE</span>
      </span>
    </button>
  );
}

export default function TicketsPage() {
  const seats =
    Array.isArray(TICKET_DETAILS?.seats) && TICKET_DETAILS.seats.length >= 2
      ? TICKET_DETAILS.seats.slice(0, 2)
      : ['E-8', 'E-7'];
  const [leftSeat, rightSeat] = seats;
  const defaultSeat = seats.includes('E-8') ? 'E-8' : leftSeat;

  const [selectedSeat, setSelectedSeat] = useState(defaultSeat);
  const [visitedSeats, setVisitedSeats] = useState([defaultSeat]);
  const [seatedTogether, setSeatedTogether] = useState(false);

  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [showAllChapters, setShowAllChapters] = useState(false);

  const [letterOpen, setLetterOpen] = useState(false);

  const letterOpenerRef = useRef(null);
  const lastLetterOpenerRef = useRef(null);
  const letterHeadingRef = useRef(null);
  const letterPanelRef = useRef(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = PAGE_TITLE;
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    if (!letterOpen) return;
    letterHeadingRef.current?.focus({ preventScroll: true });
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    letterPanelRef.current?.scrollIntoView?.({
      block: 'start',
      behavior: reduced ? 'instant' : 'smooth',
    });
  }, [letterOpen]);

  function selectSeat(seat) {
    setSelectedSeat(seat);
    const next = visitedSeats.includes(seat) ? visitedSeats : [...visitedSeats, seat];
    setVisitedSeats(next);
    if (next.length >= 2) setSeatedTogether(true);
  }

  function toggleTogether() {
    if (!seatedTogether) setVisitedSeats([leftSeat, rightSeat]);
    setSeatedTogether(!seatedTogether);
  }

  function openLetter(event) {
    lastLetterOpenerRef.current = event.currentTarget;
    if (letterOpen) {
      letterHeadingRef.current?.focus({ preventScroll: true });
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      letterPanelRef.current?.scrollIntoView?.({
        block: 'start',
        behavior: reduced ? 'instant' : 'smooth',
      });
      return;
    }
    setLetterOpen(true);
  }

  function closeLetter() {
    setLetterOpen(false);
    (lastLetterOpenerRef.current || letterOpenerRef.current)?.focus();
  }

  const activeSeatIndex = selectedSeat === leftSeat ? 0 : 1;
  const activeSeatMeta = getSeatMeta(selectedSeat, activeSeatIndex);

  const safeChapters = Array.isArray(STORY_CHAPTERS) ? STORY_CHAPTERS : [];
  const safeChapterIdx = Math.max(
    0,
    Math.min(activeChapterIndex, Math.max(0, safeChapters.length - 1))
  );
  const activeChapter = safeChapters[safeChapterIdx];

  const safeParagraphs = Array.isArray(LETTER_PARAGRAPHS) ? LETTER_PARAGRAPHS : [];
  const openingGreeting = safeParagraphs[0] || '';
  const bodyParagraphs = safeParagraphs.slice(1, -1);
  const closingSignoff = safeParagraphs.length > 1 ? safeParagraphs[safeParagraphs.length - 1] : '';

  return (
    <div className="tickets-page" lang="tl">
      <div className="tk-projector-glow" aria-hidden="true" />
      <div className="tk-shell">
        <header className="tk-nav">
          <Link to={libraryHref('/tickets')} className="tk-back-link">
            <span className="tk-back-arrow" aria-hidden="true">
              <BackArrowIcon />
            </span>
            <span className="tk-back-text">
              <strong>Balik sa Alaala</strong>
              <span>Library ni Chico</span>
            </span>
          </Link>

          <span className="tk-nav-center">DIRECTOR’S CLUB KEEPSAKE</span>

          <span className="tk-nav-time" aria-label="11:11 PM">
            11:11 PM <TicketHeartIcon />
          </span>
        </header>

        <main>
          <section className="tk-hero" aria-labelledby="tk-hero-title">
            <p className="tk-eyebrow">11:11 PM · TWO TICKETS, ONE LOVE STORY</p>
            <h1 id="tk-hero-title" className="tk-title">
              Two Tickets, <em>One Love Story.</em>
            </h1>
            <p className="tk-lede">
              Kahit nasa Bicol ka pa noong {TICKET_DETAILS.booked}, may dalawang upuan na akong
              nireserba para sa ating dalawa — magkatabi sa {TICKET_DETAILS.cinema} para sa{' '}
              <strong>{TICKET_DETAILS.movie}</strong> sa {TICKET_DETAILS.date},{' '}
              {TICKET_DETAILS.time}.
            </p>
            <p className="tk-hand-whisper">
              hindi lang ’to pang-sine, asawa — pang-tabi ko ’to para sa’yo. ♡
            </p>
          </section>

          <section
            className={`tk-stage${seatedTogether ? ' is-together' : ''}`}
            aria-labelledby="tk-tickets-heading"
          >
            <div className="tk-stage-head">
              <div>
                <p className="tk-section-kicker">ADMIT TWO · KEEPSAKE STUBS</p>
                <h2 id="tk-tickets-heading" className="tk-section-title">
                  Pindutin ang dalawang ticket natin
                </h2>
              </div>
              <p className="tk-stage-meta">
                {TICKET_DETAILS.date} · {TICKET_DETAILS.time} · {leftSeat} &amp; {rightSeat}
              </p>
            </div>

            <div
              className={`tk-ticket-pair${seatedTogether ? ' is-together' : ''}`}
              role="group"
              aria-label="Dalawang keepsake movie tickets"
            >
              {seats.map((seat, idx) => (
                <KeepsakeTicket
                  key={seat}
                  seat={seat}
                  index={idx}
                  selected={selectedSeat === seat}
                  paired={seatedTogether}
                  visited={visitedSeats.includes(seat)}
                  onSelect={() => selectSeat(seat)}
                />
              ))}
            </div>

            <div className="tk-seat-deck">
              <div className="tk-seat-note" role="status" aria-live="polite">
                <div className="tk-seat-note-top">
                  <span className="tk-seat-pill">
                    {seatedTogether
                      ? `MAGKATABI · ${leftSeat} & ${rightSeat}`
                      : `SEAT ${selectedSeat}`}
                  </span>
                  <span className="tk-seat-owner">{activeSeatMeta.owner}</span>
                </div>
                <p className="tk-seat-blurb">{activeSeatMeta.blurb}</p>
                <p className="tk-seat-tease">{activeSeatMeta.tease}</p>
                <div className="tk-seat-actions">
                  <button
                    type="button"
                    className={`tk-pair-btn${seatedTogether ? ' is-active' : ''}`}
                    aria-pressed={seatedTogether}
                    onClick={toggleTogether}
                  >
                    <HeartIcon />
                    {seatedTogether
                      ? `Magkatabi na sa ${leftSeat} at ${rightSeat}`
                      : `Tabi tayo sa ${leftSeat} at ${rightSeat}`}
                  </button>
                  <button
                    type="button"
                    className="tk-jump-letter-btn"
                    onClick={openLetter}
                  >
                    Dumiretso sa 11:11 PM na sulat
                  </button>
                </div>
              </div>

              <div className="tk-theater-map" aria-label="Ilustrasyon ng magkatabing upuan natin">
                <div className="tk-screen-wrap" aria-hidden="true">
                  <div className="tk-screen-trapezoid">
                    <span>{TICKET_DETAILS.cinema}</span>
                  </div>
                  <span className="tk-screen-sub">SCREEN</span>
                </div>

                <div className="tk-auditorium">
                  {THEATER_ROWS.map((row) => {
                    const isRowE = row === 'E';
                    return (
                      <div
                        key={row}
                        className={`tk-seat-row${isRowE ? ' is-row-e' : ''}`}
                        role="group"
                        aria-label={isRowE ? 'Row E recliners' : `Row ${row} seats`}
                      >
                        <span className="tk-row-letter" aria-hidden="true">
                          {row}
                        </span>

                        {SEAT_BLOCKS.map((block) => (
                          <div
                            key={block.key}
                            className={`tk-seat-block tk-seat-block-${block.key}`}
                            role="group"
                            aria-label={block.name}
                          >
                            {block.numbers.map((num) => {
                              const seatCode = `${row}-${num}`;
                              const seatIdx = seats.indexOf(seatCode);
                              if (seatIdx !== -1) {
                                const active = seatedTogether || selectedSeat === seatCode;
                                const { who } = getSeatMeta(seatCode, seatIdx);
                                return (
                                  <button
                                    key={seatCode}
                                    type="button"
                                    data-seat={seatCode}
                                    className={`tk-map-seat tk-recliner-btn${
                                      active ? ' is-active' : ''
                                    }${selectedSeat === seatCode ? ' is-focused' : ''}`}
                                    aria-pressed={active}
                                    aria-label={
                                      seatCode === 'E-8'
                                        ? `Upuan ${seatCode} — ${who} · Dulo sa kaliwa`
                                        : `Upuan ${seatCode} — ${who}`
                                    }
                                    onClick={() => selectSeat(seatCode)}
                                  >
                                    <span className="tk-recliner-code">{seatCode}</span>
                                    <span className="tk-recliner-who">{who}</span>
                                  </button>
                                );
                              }

                              return (
                                <span
                                  key={seatCode}
                                  data-seat={seatCode}
                                  className="tk-map-seat tk-map-seat-neutral"
                                  aria-hidden="true"
                                >
                                  {num}
                                </span>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>

                <div className="tk-map-foot">
                  <p className="tk-back-row-tag">
                    ROW E · E-8 DULO SA KALIWA (CHICA) · E-7 KATABI (CHICO)
                  </p>
                  <p className="tk-map-caption">
                    Ilustrasyon ng magkatabing upuan · {TICKET_DETAILS.cinema}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {safeChapters.length > 0 && (
            <section className="tk-story-section" aria-labelledby="tk-story-heading">
              <div className="tk-story-head">
                <div>
                  <p className="tk-section-kicker">BEHIND THE TICKETS · ANG KWENTO</p>
                  <h2 id="tk-story-heading" className="tk-section-title">
                    Paano nabuo ang dalawang upuan
                  </h2>
                </div>
                <button
                  type="button"
                  className={`tk-mode-btn${showAllChapters ? ' is-active' : ''}`}
                  aria-pressed={showAllChapters}
                  onClick={() => setShowAllChapters((prev) => !prev)}
                >
                  {showAllChapters ? 'Isang kabanata muna' : 'Basahin lahat ng kabanata'}
                </button>
              </div>

              {!showAllChapters && (
                <>
                  <nav className="tk-chapter-tabs" aria-label="Mga kabanata ng kwento">
                    {safeChapters.map((chapter, index) => {
                      const active = index === safeChapterIdx;
                      return (
                        <button
                          key={`${chapter.date}-${chapter.title}`}
                          type="button"
                          className={`tk-chapter-tab${active ? ' is-active' : ''}`}
                          aria-pressed={active}
                          aria-controls="tk-chapter-card"
                          onClick={() => setActiveChapterIndex(index)}
                        >
                          <span className="tk-chapter-num">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="tk-chapter-tab-meta">
                            <small>{chapter.date}</small>
                            <strong>{chapter.title}</strong>
                          </span>
                        </button>
                      );
                    })}
                  </nav>

                  {activeChapter && (
                    <article id="tk-chapter-card" className="tk-chapter-card">
                      <div className="tk-chapter-card-top">
                        <span className="tk-chapter-date">{activeChapter.date}</span>
                        <span className="tk-chapter-count">
                          Kabanata {safeChapterIdx + 1} ng {safeChapters.length}
                        </span>
                      </div>
                      <h3 className="tk-chapter-title">{activeChapter.title}</h3>
                      <p className="tk-chapter-body">{activeChapter.body}</p>

                      {safeChapters.length > 1 && (
                        <div className="tk-chapter-pager">
                          <button
                            type="button"
                            className="tk-pager-btn"
                            disabled={safeChapterIdx === 0}
                            onClick={() =>
                              setActiveChapterIndex((idx) => Math.max(0, idx - 1))
                            }
                          >
                            Nakaraang kabanata
                          </button>
                          <button
                            type="button"
                            className="tk-pager-btn"
                            disabled={safeChapterIdx === safeChapters.length - 1}
                            onClick={() =>
                              setActiveChapterIndex((idx) =>
                                Math.min(safeChapters.length - 1, idx + 1)
                              )
                            }
                          >
                            Susunod na kabanata
                          </button>
                        </div>
                      )}
                    </article>
                  )}
                </>
              )}

              {showAllChapters && (
                <ol className="tk-chapter-list">
                  {safeChapters.map((chapter, index) => (
                    <li key={`${chapter.date}-${chapter.title}`} className="tk-chapter-card">
                      <div className="tk-chapter-card-top">
                        <span className="tk-chapter-date">{chapter.date}</span>
                        <span className="tk-chapter-count">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h3 className="tk-chapter-title">{chapter.title}</h3>
                      <p className="tk-chapter-body">{chapter.body}</p>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          )}

          <section className="tk-letter-section" aria-labelledby="tk-letter-intro-heading">
            <div className="tk-letter-envelope">
              <p className="tk-section-kicker">11:11 PM · LIHAM MULA SA KATABI MO</p>
              <h2 id="tk-letter-intro-heading" className="tk-section-title">
                May sulat na nakaipit sa dalawang ticket
              </h2>
              <p className="tk-letter-tease">
                Walang hinihintay na oras — puwede mong buksan at basahin nang buo kahit kailan mo
                gusto, Chicaaa ko.
              </p>
              <button
                ref={letterOpenerRef}
                type="button"
                className="tk-letter-toggle"
                aria-expanded={letterOpen}
                aria-controls="tk-letter-panel"
                onClick={(event) => (letterOpen ? closeLetter() : openLetter(event))}
              >
                <TicketHeartIcon />
                {letterOpen ? 'Itupi muna ang sulat' : 'Buksan ang 11:11 PM na sulat'}
              </button>
            </div>

            {letterOpen && (
              <article
                id="tk-letter-panel"
                ref={letterPanelRef}
                className="tk-letter-sheet"
                aria-labelledby="tk-letter-heading"
              >
                <div className="tk-letter-bar">
                  <span>11:11 PM · TWO TICKETS, ONE LOVE STORY</span>
                  <span className="tk-letter-stub-tag">
                    {leftSeat} &amp; {rightSeat} · {TICKET_DETAILS.date}
                  </span>
                </div>

                {openingGreeting && (
                  <h3
                    id="tk-letter-heading"
                    ref={letterHeadingRef}
                    tabIndex={-1}
                    className="tk-letter-greeting"
                  >
                    {openingGreeting}
                  </h3>
                )}

                <div className="tk-letter-prose">
                  {bodyParagraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>

                {closingSignoff && <p className="tk-letter-signoff">{closingSignoff}</p>}

                <div className="tk-letter-footer">
                  <span className="tk-letter-signature">Your Chicooo ♡</span>
                  <button
                    type="button"
                    className="tk-fold-btn"
                    onClick={closeLetter}
                  >
                    Itupi ang sulat
                  </button>
                </div>
              </article>
            )}
          </section>
        </main>

        <footer className="tk-footer">
          <Link to={libraryHref('/tickets')} className="tk-footer-link">
            Balik sa Library
          </Link>
          <span>11:11 PM · TWO TICKETS, ONE LOVE STORY</span>
          <span className="tk-footer-sign">
            With love, Your Chicooo <HeartIcon />
          </span>
        </footer>
      </div>
    </div>
  );
}
