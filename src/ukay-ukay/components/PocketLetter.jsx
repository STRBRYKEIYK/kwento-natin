import { useEffect, useState } from 'react';
import { LETTER_COPY, NEUTRAL_LETTER_LINE, POCKET_IMAGE } from '../wardrobeData.js';

export default function PocketLetter({
  resolved,
  letterOpen,
  letterHeadingRef,
  onOpenLetter,
  onBackToLook,
  onReplay,
}) {
  const [pocketImgFailed, setPocketImgFailed] = useState(false);

  const { top, palette } = resolved;
  const dynamicLine = top ? top.letterLine : NEUTRAL_LETTER_LINE;

  useEffect(() => {
    setPocketImgFailed(false);
  }, []);

  return (
    <div className={`uk-pocket-inner${letterOpen ? ' is-open' : ''}`}>
      <div className="uk-pocket-header">
        <span className="uk-pocket-eyebrow">Secret inside the pocket</span>
        <h2 className="uk-pocket-prompt-title">
          {letterOpen ? 'Nabuksan mo na po.' : 'May munting nakatago sa pocket ko.'}
        </h2>
        {!letterOpen ? (
          <p className="uk-pocket-prompt-copy">
            Walang kailangang i-reply, walang kailangang madaliin — pindutin lang kapag gusto mo nang
            basahin, ASAWAAAA.
          </p>
        ) : null}
      </div>

      <div className="uk-pocket-visual-wrap">
        <div className="uk-pocket-frame">
          {!pocketImgFailed ? (
            <img
              src={POCKET_IMAGE.src}
              width={POCKET_IMAGE.width}
              height={POCKET_IMAGE.height}
              alt={POCKET_IMAGE.alt}
              loading="lazy"
              decoding="async"
              className="uk-pocket-img"
              onError={() => setPocketImgFailed(true)}
            />
          ) : (
            <div className="uk-pocket-img-fallback" aria-hidden="true">
              <span className="uk-pocket-paper-peek" />
            </div>
          )}
          <div className="uk-pocket-vignette" aria-hidden="true" />
        </div>

        {!letterOpen ? (
          <button
            type="button"
            className="uk-btn uk-btn--gold uk-pocket-open-btn"
            onClick={onOpenLetter}
          >
            Buksan ang munting sulat
          </button>
        ) : null}
      </div>

      <div
        className={`uk-letter-sheet-wrap${letterOpen ? ' is-revealed' : ''}`}
        hidden={!letterOpen}
      >
        <article className="uk-letter-sheet" aria-labelledby="letterTitle">
          <div className="uk-letter-top">
            <span>Para kay Chica</span>
            <span>
              11:11 PM <span className="uk-heart" aria-hidden="true">♥</span>
            </span>
          </div>

          <h2 id="letterTitle" ref={letterHeadingRef} tabIndex={-1} className="uk-letter-title">
            {LETTER_COPY.title}
          </h2>

          <div className="uk-letter-body">
            {LETTER_COPY.opening.map(paragraph => (
              <p key={paragraph.slice(0, 28)}>{paragraph}</p>
            ))}

            <p className="uk-letter-dynamic">{dynamicLine}</p>

            {LETTER_COPY.closing.map(paragraph => (
              <p key={paragraph.slice(0, 28)}>{paragraph}</p>
            ))}
          </div>

          {palette ? (
            <p className="uk-letter-margin-note">
              Noted din po: {palette.name} ang matching color natin!
            </p>
          ) : null}

          <p className="uk-letter-signature">
            {LETTER_COPY.signatureLead}
            <br />
            <span>{LETTER_COPY.signatureName}</span>
          </p>
        </article>

        <div className="uk-letter-actions">
          {top ? (
            <button type="button" className="uk-btn uk-btn--ghost-dark" onClick={onBackToLook}>
              Balikan ang look natin
            </button>
          ) : null}
          <button type="button" className="uk-btn uk-btn--gold" onClick={onReplay}>
            Ulit tayo
          </button>
        </div>
      </div>
    </div>
  );
}
