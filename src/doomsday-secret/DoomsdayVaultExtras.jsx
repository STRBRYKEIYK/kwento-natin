import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DAY_START_MS,
  DOSSIER_FILES,
  GUESS_PROMPTS,
  PREDICTION_STORAGE_KEY,
  SHOWTIME_MS,
  UNLOCK_MS,
  WAITING_LETTER,
  formatShortCountdown,
} from './public-config.js';

function readSavedGuess() {
  try {
    return window.localStorage?.getItem(PREDICTION_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

function writeSavedGuess(value) {
  try {
    if (value) window.localStorage?.setItem(PREDICTION_STORAGE_KEY, value);
    else window.localStorage?.removeItem(PREDICTION_STORAGE_KEY);
  } catch {
    // Non-essential local keepsake.
  }
}

export function DoomsdayTimelineBar({ nowMs, secretStatus, variant = 'dark' }) {
  const dayLabel = formatShortCountdown(DAY_START_MS, nowMs, 'Date Day!');
  const secretLabel =
    secretStatus === 'ready'
      ? 'Ready!'
      : secretStatus === 'revealed'
        ? 'Opened!'
        : formatShortCountdown(UNLOCK_MS, nowMs, 'Verifying…');
  const movieLabel = formatShortCountdown(SHOWTIME_MS, nowMs, 'Showtime!');

  const nodes = [
    {
      id: 'day',
      time: '11:00 AM PHT',
      title: 'Date Day Begins',
      status: dayLabel,
      to: '/doomsday-clock/',
      cta: 'Doomsday Clock →',
      active: false,
      done: nowMs >= DAY_START_MS,
    },
    {
      id: 'secret',
      time: '2:00 PM PHT',
      title: 'The Doomsday Secret',
      status: secretLabel,
      to: null,
      cta: secretStatus === 'revealed' ? 'Unlocked below' : secretStatus === 'ready' ? 'Ready to open' : 'Server-locked',
      active: true,
      done: secretStatus === 'ready' || secretStatus === 'revealed',
    },
    {
      id: 'showtime',
      time: '2:45 PM PHT',
      title: 'Avengers: Doomsday',
      status: movieLabel,
      to: '/doomsday-clock/#screening-clock',
      cta: 'Screening Clock →',
      active: false,
      done: nowMs >= SHOWTIME_MS,
    },
  ];

  return (
    <section
      className={`ds-timeline ds-timeline--${variant}`}
      aria-label="December 23 Avengers: Doomsday schedule"
    >
      <div className="ds-timeline-head">
        <p className="ds-section-eyebrow">WEDNESDAY · DECEMBER 23, 2026</p>
        <h2 className="ds-timeline-heading">AVENGERS: DOOMSDAY TIMELINE</h2>
      </div>

      <ol className="ds-timeline-grid">
        {nodes.map(node => (
          <li
            key={node.id}
            className={`ds-timeline-node${node.active ? ' is-active' : ''}${node.done ? ' is-done' : ''}`}
          >
            <div className="ds-timeline-top">
              <span className="ds-timeline-dot" aria-hidden="true" />
              <span className="ds-timeline-time">{node.time}</span>
            </div>
            <strong className="ds-timeline-title">{node.title}</strong>
            <span className="ds-timeline-countdown">{node.status}</span>
            {node.to ? (
              <Link to={node.to} className="ds-timeline-link">
                {node.cta}
              </Link>
            ) : (
              <span className="ds-timeline-tag">{node.cta}</span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function DoomsdayVaultExtras({ clock }) {
  const [activeFileId, setActiveFileId] = useState(DOSSIER_FILES[0].id);
  const [savedGuess, setSavedGuess] = useState(() => readSavedGuess());
  const [draftGuess, setDraftGuess] = useState(() => readSavedGuess());
  const [editing, setEditing] = useState(() => !readSavedGuess());

  const activeFile = DOSSIER_FILES.find(f => f.id === activeFileId) || DOSSIER_FILES[0];

  const handleSaveGuess = event => {
    event.preventDefault();
    const cleaned = draftGuess.trim().slice(0, 140);
    if (!cleaned) return;
    writeSavedGuess(cleaned);
    setSavedGuess(cleaned);
    setEditing(false);
  };

  const handleChip = text => {
    setDraftGuess(text);
    setEditing(true);
  };

  return (
    <div className="ds-extras">
      {/* Synchronized Dec 23 Avengers: Doomsday Timeline */}
      <DoomsdayTimelineBar
        nowMs={clock.nowMs}
        secretStatus={clock.status === 'ready' ? 'ready' : 'locked'}
        variant="dark"
      />

      {/* Interactive Classified Vault Dossier */}
      <section className="ds-dossier" aria-labelledby="ds-dossier-heading">
        <div className="ds-dossier-head">
          <p className="ds-section-eyebrow">LATVERIAN ARCHIVE · SPOILER-FREE</p>
          <h2 id="ds-dossier-heading" className="ds-dossier-title">
            CLASSIFIED VAULT DOSSIER
          </h2>
          <p className="ds-dossier-sub">
            Tatlong munting clues &amp; kwento habang hinihintay ang 2:00 PM unlock.
          </p>
        </div>

        <div className="ds-dossier-tabs" role="tablist" aria-label="Dossier files">
          {DOSSIER_FILES.map(file => {
            const isSelected = file.id === activeFile.id;
            return (
              <button
                key={file.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`ds-dossier-tab${isSelected ? ' is-active' : ''}`}
                onClick={() => setActiveFileId(file.id)}
              >
                <span className="ds-dossier-tab-code">{file.code}</span>
                <span className="ds-dossier-tab-date">{file.date}</span>
              </button>
            );
          })}
        </div>

        <article className="ds-dossier-card" role="tabpanel" aria-label={activeFile.title}>
          <div className="ds-dossier-card-meta">
            <span className="ds-dossier-tag">{activeFile.tag}</span>
            <span className="ds-dossier-stamp">{activeFile.code} · {activeFile.date}</span>
          </div>
          <h3 className="ds-dossier-card-title">{activeFile.title}</h3>
          <p className="ds-dossier-card-body">{activeFile.body}</p>
          <p className="ds-dossier-card-note">{activeFile.note}</p>
        </article>
      </section>

      {/* Playful 11:11 Prediction Seal */}
      <section className="ds-guess-section" aria-labelledby="ds-guess-heading">
        <div className="ds-guess-head">
          <p className="ds-section-eyebrow">11:11 GAME · NO CHEATING</p>
          <h2 id="ds-guess-heading" className="ds-dossier-title">
            GUESS WHAT&apos;S INSIDE?
          </h2>
          <p className="ds-dossier-sub">
            I-seal mo muna yung hula mo, asawaaaa — tingnan natin bukas sa 2:00 PM kung tumama ka!
          </p>
        </div>

        {savedGuess && !editing ? (
          <div className="ds-guess-sealed">
            <span className="ds-guess-seal-badge">SEALED FOR 2:00 PM CHECK</span>
            <p className="ds-guess-saved-text">“{savedGuess}”</p>
            <button
              type="button"
              className="ds-retry-btn"
              onClick={() => {
                setDraftGuess(savedGuess);
                setEditing(true);
              }}
            >
              Change guess
            </button>
          </div>
        ) : (
          <form className="ds-guess-form" onSubmit={handleSaveGuess}>
            <div className="ds-guess-chips" role="group" aria-label="Quick guess ideas">
              {GUESS_PROMPTS.map(prompt => (
                <button
                  key={prompt}
                  type="button"
                  className="ds-guess-chip"
                  onClick={() => handleChip(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>

            <label htmlFor="ds-guess-input" className="ds-sr-only">
              Type your guess for the surprise
            </label>
            <input
              id="ds-guess-input"
              type="text"
              maxLength={140}
              className="ds-guess-input"
              value={draftGuess}
              onChange={event => setDraftGuess(event.target.value)}
              placeholder="Ano kaya sa tingin mo yung nasa loob?"
            />

            <div className="ds-guess-actions">
              <button
                type="submit"
                className="ds-guess-submit"
                disabled={!draftGuess.trim()}
              >
                SEAL MY GUESS
              </button>
              {savedGuess ? (
                <button
                  type="button"
                  className="ds-guess-cancel"
                  onClick={() => setEditing(false)}
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        )}
      </section>

      {/* Warm Night-Before Dispatch */}
      <article className="ds-dispatch" aria-labelledby="ds-dispatch-heading">
        <p className="ds-section-eyebrow">{WAITING_LETTER.eyebrow}</p>
        <h2 id="ds-dispatch-heading" className="ds-dispatch-title">
          {WAITING_LETTER.title}
        </h2>
        <div className="ds-dispatch-rule" aria-hidden="true" />
        <div className="ds-dispatch-body">
          {WAITING_LETTER.paragraphs.map((text, idx) => (
            <p key={idx}>{text}</p>
          ))}
        </div>
      </article>
    </div>
  );
}
