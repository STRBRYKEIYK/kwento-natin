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

  const { top, palette, chica } = resolved;
  const dynamicLine = top ? top.letterLine : NEUTRAL_LETTER_LINE;

  let marginNote = null;
  if (chica?.active && palette) {
    marginNote =
      palette.id === 'doomsday-green'
        ? `Noted din po: ${chica.top.name} para sa magandang asawa ko · ${palette.name} para sa Wednesday cinema date natin!`
        : `Noted din po: ${chica.top.name} para sa magandang asawa ko · ${palette.name} ang matching color natin!`;
  } else if (chica?.active) {
    marginNote = `Bagay na bagay yung ${chica.top.name} sa magandang asawa ko!`;
  } else if (palette) {
    marginNote =
      palette.id === 'doomsday-green'
        ? `Noted din po: ${palette.name} para sa Wednesday Avengers: Doomsday cinema date natin!`
        : `Noted din po: ${palette.name} ang matching color natin!`;
  }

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

          {marginNote ? <p className="uk-letter-margin-note">{marginNote}</p> : null}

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
