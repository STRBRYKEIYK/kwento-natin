import { useState } from 'react';
import { ELEVEN_LETTERS } from '../content/manifest.js';

export function LetterBox({ onClose }) {
  const letters = ELEVEN_LETTERS.filter((item) => item.visible !== false).sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );
  const [selectedId, setSelectedId] = useState(null);
  const [openedIds, setOpenedIds] = useState(() => new Set());

  const activeIndex = letters.findIndex((item) => item.id === selectedId);
  const activeLetter = activeIndex >= 0 ? letters[activeIndex] : null;

  const openLetter = (id) => {
    setSelectedId(id);
    setOpenedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  return (
    <div className="dla-panel-body dla-letters">
      <p className="dla-kicker">11:11 COLLECTION · MGA SULAT</p>
      <h2 id="dla-panel-title" className="dla-panel-title">
        May sulat ba para sa akin?
      </h2>

      {!activeLetter ? (
        <>
          <p className="dla-muted-note">
            Labing-isang selyadong sulat sa kahong ito. Buksan ang kahit alin sa anumang pagkakasunod — walang kailangang tapusin.
          </p>

          <ul className="dla-wooden-box" aria-label="Labing-isang personal na sulat">
            {letters.map((letter) => {
              const wasOpened = openedIds.has(letter.id);
              return (
                <li key={letter.id} className="dla-envelope-item">
                  <button
                    type="button"
                    className={`dla-envelope${wasOpened ? ' is-opened' : ''}`}
                    onClick={() => openLetter(letter.id)}
                  >
                    <span className="dla-envelope-num">{letter.number}</span>
                    <span className="dla-envelope-title">{letter.title}</span>
                    <span className="dla-envelope-seal" aria-hidden="true">
                      {wasOpened ? 'Nabuksan' : 'Buksan'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <article className="dla-letter-sheet" aria-label={`Letter ${activeLetter.number} — ${activeLetter.title}`}>
          <div className="dla-letter-meta">
            <span>SULAT {activeLetter.number} / 11</span>
            <span>{activeLetter.editionDate}</span>
          </div>
          <h3 className="dla-letter-title">{activeLetter.title}</h3>
          <p className="dla-letter-body">{activeLetter.body}</p>
          <p className="dla-letter-sig">{activeLetter.signature}</p>

          <div className="dla-letter-nav">
            <button
              type="button"
              className="dla-btn dla-btn--ghost"
              onClick={() => setSelectedId(null)}
            >
              Balik sa kahon ng mga sulat
            </button>

            <div className="dla-letter-step">
              <button
                type="button"
                className="dla-btn dla-btn--secondary"
                disabled={activeIndex <= 0}
                onClick={() => openLetter(letters[activeIndex - 1].id)}
              >
                Nakaraan
              </button>
              <button
                type="button"
                className="dla-btn dla-btn--secondary"
                disabled={activeIndex >= letters.length - 1}
                onClick={() => openLetter(letters[activeIndex + 1].id)}
              >
                Susunod
              </button>
            </div>
          </div>
        </article>
      )}

      <div className="dla-panel-footer">
        <button type="button" className="dla-btn dla-btn--ghost" onClick={onClose}>
          Balik sa room
        </button>
      </div>
    </div>
  );
}
