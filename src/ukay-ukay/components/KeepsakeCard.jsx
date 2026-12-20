import { useEffect, useMemo, useRef, useState } from 'react';
import { EASTER_EGG, KEEPSAKE_CAPTIONS, KEEPSAKE_THEMES } from '../wardrobeData.js';
import {
  KEEPSAKE_FILENAME,
  canShareKeepsakeFiles,
  shareKeepsakeBlob,
  triggerBlobDownload,
} from '../keepsakeExport.js';

function CardPhoto({ item, className }) {
  const [failedSrc, setFailedSrc] = useState(null);

  useEffect(() => {
    setFailedSrc(null);
  }, [item?.image]);

  if (!item || failedSrc === item.image) {
    return (
      <div className={`uk-card-photo uk-card-photo--fallback ${className}`}>
        <span>{item ? item.name : 'Pili ng top'}</span>
      </div>
    );
  }

  return (
    <div className={`uk-card-photo ${className}`}>
      <img
        src={item.image}
        width={item.width}
        height={item.height}
        alt={item.alt}
        loading="lazy"
        decoding="async"
        onError={() => setFailedSrc(item.image)}
      />
    </div>
  );
}

function EditionStampTile({ palette }) {
  const isDoomsday = palette?.id === 'doomsday-green';
  return (
    <div
      className={`uk-card-swatch-tile uk-card-swatch-tile--edition${isDoomsday ? ' is-doomsday' : ''}`}
      aria-hidden="true"
    >
      <span className="uk-edition-kicker">{isDoomsday ? 'WED · DEC 23' : 'ISSUE NO.'}</span>
      <span className="uk-edition-title">{isDoomsday ? 'DOOMSDAY' : '11:11'}</span>
      <span className="uk-swatch-tile-label">{isDoomsday ? 'Cinema Date' : '20 Dec 2026'}</span>
    </div>
  );
}

function PaletteSwatchTile({ palette }) {
  if (!palette) {
    return (
      <div className="uk-card-swatch-tile uk-card-swatch-tile--mono" aria-hidden="true">
        <span className="uk-swatch-monogram">C &hearts; C</span>
        <span className="uk-swatch-tile-label">11:11 Edition</span>
      </div>
    );
  }
  return (
    <div className="uk-card-swatch-tile" aria-label={`Palette: ${palette.name}`}>
      <div className="uk-swatch-tile-bars" aria-hidden="true">
        {palette.colors.map(color => (
          <span key={color.label} style={{ backgroundColor: color.hex }} />
        ))}
      </div>
      <div className="uk-swatch-tile-meta">
        <span className="uk-swatch-tile-name">{palette.name}</span>
        <span className="uk-swatch-monogram">C &hearts; C</span>
      </div>
    </div>
  );
}

function CreditColumn({ lookLabel, items }) {
  return (
    <div className="uk-credit-col">
      <span className="uk-credit-col-label">{lookLabel}</span>
      <ol className="uk-credit-list">
        {items.map((item, idx) => (
          <li key={item.id}>
            <span className="uk-credit-idx" aria-hidden="true">
              {String(idx + 1).padStart(2, '0')}
            </span>
            <span className="uk-credit-name">{item.name}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function KeepsakeCard({
  resolved,
  exportState,
  onGenerate,
  onOpenPocket,
  tagOpen,
  onToggleTag,
  theme = 'ivory',
  onThemeChange,
  caption = KEEPSAKE_CAPTIONS[0],
  onCaptionChange,
}) {
  const { top, bottom, finalTouch, palette, chica } = resolved;
  const isCouple = Boolean(chica?.active);
  const [shareSupported, setShareSupported] = useState(false);
  const [shareNote, setShareNote] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const triggerRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    setShareSupported(canShareKeepsakeFiles());
  }, []);

  useEffect(() => {
    if (!dialogOpen) return;
    closeBtnRef.current?.focus();
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setDialogOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dialogOpen]);

  useEffect(() => {
    setShareNote('');
  }, [
    top?.id,
    bottom?.id,
    finalTouch?.id,
    palette?.id,
    chica?.top?.id,
    chica?.bottom?.id,
    chica?.finalTouch?.id,
    theme,
    caption,
  ]);

  const chicoItems = useMemo(
    () => [top, bottom, finalTouch].filter(Boolean),
    [top, bottom, finalTouch],
  );

  const chicaItems = useMemo(
    () => (isCouple ? [chica.top, chica.bottom, chica.finalTouch].filter(Boolean) : []),
    [isCouple, chica?.top, chica?.bottom, chica?.finalTouch],
  );

  const allNamesText = useMemo(() => {
    const base = `Chico: ${chicoItems.map(i => i.name).join(', ')}`;
    return isCouple ? `${base} | Chica: ${chicaItems.map(i => i.name).join(', ')}` : base;
  }, [chicoItems, chicaItems, isCouple]);

  const handleSave = async () => {
    setShareNote('');
    if (exportState.status === 'ready' && exportState.url) {
      triggerBlobDownload(exportState.url, KEEPSAKE_FILENAME);
      setShareNote(
        'Sinubukan naming i-save ang PNG. Kung hindi automatic, pindutin ang “PNG”.',
      );
      return;
    }
    const result = await onGenerate({ autoDownload: true });
    if (result?.ok) {
      setShareNote(
        'Handa na ang PNG file. Kung hindi nag-save nang kusa sa phone mo, pindutin ang “PNG”.',
      );
    }
  };

  const handlePreview = async () => {
    setShareNote('');
    if (exportState.status === 'ready' && exportState.url) {
      setDialogOpen(true);
      return;
    }
    const result = await onGenerate({ autoDownload: false });
    if (result?.ok && result.url) {
      setDialogOpen(true);
    }
  };

  const handleShare = async () => {
    setShareNote('');
    try {
      let blob = exportState.blob;
      if (!blob) {
        const result = await onGenerate({ autoDownload: false });
        if (!result?.ok || !result.blob) return;
        blob = result.blob;
      }
      await shareKeepsakeBlob(blob, KEEPSAKE_FILENAME);
      setShareNote('Nabuksan ang share sheet.');
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setShareNote('Hindi natuloy ang sharing. Pwede mo pa ring i-save ang PNG file.');
    }
  };

  const isDoomsday = palette?.id === 'doomsday-green';

  return (
    <div className="uk-keepsake-layout">
      <div className="uk-keepsake-frame-wrap">
        <article
          className={`uk-keepsake-card${!finalTouch && !isCouple ? ' is-two-piece' : ''}${isCouple ? ' is-couple' : ''}`}
          data-theme={theme}
          aria-label={
            isCouple
              ? 'Chico and Chica couple keepsake lookbook card'
              : "Chica's Choice keepsake lookbook card"
          }
        >
          <div className="uk-keepsake-inner">
            <span className="uk-crop-tick is-tl" aria-hidden="true" />
            <span className="uk-crop-tick is-tr" aria-hidden="true" />
            <span className="uk-crop-tick is-bl" aria-hidden="true" />
            <span className="uk-crop-tick is-br" aria-hidden="true" />

            <div className="uk-keepsake-masthead">
              <div className="uk-keepsake-microbar">
                <span>ISSUE NO. 11:11</span>
                <span>20 DEC 2026</span>
                <span>FOR CHICAAAA</span>
              </div>
              <h3 className="uk-keepsake-title">
                {isCouple ? 'CHICO & CHICA' : <>CHICA&rsquo;S CHOICE</>}
              </h3>
              <p className="uk-keepsake-sub">
                {isCouple ? "Chica's Choice · Couple Lookbook" : 'Styled by CHICAAAA'}
              </p>
              {isDoomsday ? (
                <span className="uk-keepsake-event-pill">WED · AVENGERS: DOOMSDAY</span>
              ) : null}
            </div>

            {isCouple ? (
              <div className="uk-couple-card-collage">
                <div
                  className={`uk-couple-card-col${chicoItems[0]?.isSquare ? ' is-square-top-col' : ''} ${
                    chicoItems.length === 1
                      ? 'is-one'
                      : chicoItems.length === 2
                        ? 'is-two'
                        : 'is-three'
                  }`}
                >
                  <span className="uk-couple-card-label">LOOK 01 · CHICO</span>
                  {chicoItems[0]?.isSquare ? (
                    chicoItems.length === 1 ? (
                      <div className="uk-chica-editorial-grid is-one">
                        <CardPhoto item={chicoItems[0]} className="uk-card-photo--chica-top" />
                        <EditionStampTile palette={palette} />
                      </div>
                    ) : chicoItems.length === 2 ? (
                      <div className="uk-chica-editorial-grid is-two">
                        <CardPhoto item={chicoItems[0]} className="uk-card-photo--chica-dress" />
                        <CardPhoto item={chicoItems[1]} className="uk-card-photo--chica-extra" />
                        <EditionStampTile palette={palette} />
                      </div>
                    ) : (
                      <div className="uk-chica-editorial-grid is-three">
                        <CardPhoto item={chicoItems[0]} className="uk-card-photo--chica-top" />
                        <CardPhoto item={chicoItems[1]} className="uk-card-photo--chica-bottom" />
                        <CardPhoto item={chicoItems[2]} className="uk-card-photo--chica-extra" />
                        <EditionStampTile palette={palette} />
                      </div>
                    )
                  ) : (
                    <div className="uk-couple-card-grid">
                      {chicoItems.map((item, idx) => (
                        <CardPhoto
                          key={item.id}
                          item={item}
                          className={
                            idx === 0
                              ? 'uk-card-photo--top'
                              : idx === 1
                                ? 'uk-card-photo--bottom'
                                : 'uk-card-photo--shoe'
                          }
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="uk-couple-card-divider" aria-hidden="true" />

                <div
                  className={`uk-couple-card-col is-chica-col ${
                    chicaItems.length === 1
                      ? 'is-one'
                      : chicaItems.length === 2
                        ? 'is-two'
                        : 'is-three'
                  }`}
                >
                  <span className="uk-couple-card-label">LOOK 02 · CHICA</span>
                  {chicaItems.length === 1 ? (
                    <div className="uk-chica-editorial-grid is-one">
                      <CardPhoto item={chicaItems[0]} className="uk-card-photo--chica-top" />
                      <PaletteSwatchTile palette={palette} />
                    </div>
                  ) : chicaItems.length === 2 ? (
                    <div className="uk-chica-editorial-grid is-two">
                      <CardPhoto item={chicaItems[0]} className="uk-card-photo--chica-dress" />
                      <CardPhoto item={chicaItems[1]} className="uk-card-photo--chica-extra" />
                      <PaletteSwatchTile palette={palette} />
                    </div>
                  ) : (
                    <div className="uk-chica-editorial-grid is-three">
                      <CardPhoto item={chicaItems[0]} className="uk-card-photo--chica-top" />
                      <CardPhoto item={chicaItems[1]} className="uk-card-photo--chica-bottom" />
                      <CardPhoto item={chicaItems[2]} className="uk-card-photo--chica-extra" />
                      <PaletteSwatchTile palette={palette} />
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="uk-keepsake-collage">
                <CardPhoto item={top} className="uk-card-photo--top" />
                <CardPhoto item={bottom} className="uk-card-photo--bottom" />
                {finalTouch ? (
                  <CardPhoto item={finalTouch} className="uk-card-photo--shoe" />
                ) : null}
              </div>
            )}

            {isCouple ? (
              <div className="uk-keepsake-credits">
                <CreditColumn lookLabel="CHICO" items={chicoItems} />
                <div className="uk-credits-divider" aria-hidden="true" />
                <CreditColumn lookLabel="CHICA" items={chicaItems} />
              </div>
            ) : (
              <div className="uk-keepsake-solo-meta">
                <p className="uk-keepsake-items">{chicoItems.map(i => i.name).join(' · ')}</p>
                {palette ? (
                  <div className="uk-keepsake-palette">
                    <div className="uk-swatch-row" aria-hidden="true">
                      {palette.colors.map(color => (
                        <span
                          key={color.label}
                          className="uk-swatch-dot"
                          style={{ backgroundColor: color.hex }}
                        />
                      ))}
                    </div>
                    <span>{palette.name}</span>
                  </div>
                ) : null}
              </div>
            )}

            <div className="uk-keepsake-foot">
              <div className="uk-keepsake-rule" aria-hidden="true" />
              <p className="uk-keepsake-footer">{caption}</p>
              <span className="uk-keepsake-brand">
                ANG UKAY-UKAY NI CHICO · 11:11 · STYLED BY CHICAAAA
              </span>
            </div>
          </div>
        </article>

        {tagOpen ? (
          <aside
            id="uk-easter-egg-panel"
            className="uk-easter-egg"
            role="note"
            aria-label="Munting side note"
          >
            <strong>{EASTER_EGG.headline}</strong>
            <p>{EASTER_EGG.note}</p>
          </aside>
        ) : null}
      </div>

      <div className="uk-keepsake-actions-col">
        <p className="uk-section-eyebrow">Step 5 of 6 · Collector&rsquo;s print</p>
        <h1 className="uk-section-title" id="keepsakeTitle" tabIndex={-1}>
          {isCouple ? 'Our Couple Lookbook' : <>Chica&rsquo;s Choice</>}
        </h1>
        <p className="uk-section-copy">
          Pumili ng paper theme at note, tapos i-save ang HD 1080×1350 keepsake card natin!
        </p>

        {onThemeChange ? (
          <div className="uk-studio-group">
            <span className="uk-studio-label">Paper theme</span>
            <div
              className="uk-theme-pills"
              role="radiogroup"
              aria-label="Pumili ng lookbook paper theme"
            >
              {KEEPSAKE_THEMES.map(item => {
                const selected = theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={item.name}
                    className={`uk-theme-pill${selected ? ' is-selected' : ''}`}
                    onClick={() => onThemeChange(item.id)}
                  >
                    <span
                      className="uk-theme-swatch"
                      style={{ backgroundColor: item.swatch, borderColor: item.accent }}
                      aria-hidden="true"
                    />
                    <span className="uk-label-desktop">{item.name}</span>
                    <span className="uk-label-mobile">{item.shortName}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {onCaptionChange ? (
          <div className="uk-studio-group uk-hide-mobile">
            <span className="uk-studio-label">Print caption</span>
            <div
              className="uk-caption-pills"
              role="radiogroup"
              aria-label="Pumili ng note sa lookbook"
            >
              {KEEPSAKE_CAPTIONS.map(text => {
                const selected = caption === text;
                return (
                  <button
                    key={text}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`uk-caption-pill${selected ? ' is-selected' : ''}`}
                    onClick={() => onCaptionChange(text)}
                  >
                    {text}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="uk-keepsake-buttons">
          <button
            type="button"
            className="uk-btn uk-btn--primary"
            aria-label="Save lookbook"
            onClick={handleSave}
            disabled={!top || exportState.status === 'rendering'}
          >
            <span className="uk-label-desktop">
              {exportState.status === 'rendering' ? 'Inihahanda…' : 'Save lookbook'}
            </span>
            <span className="uk-label-mobile">
              {exportState.status === 'rendering' ? 'Saving…' : 'Save'}
            </span>
          </button>

          <button
            ref={triggerRef}
            type="button"
            className="uk-btn uk-btn--secondary"
            aria-label="Tingnan / I-save ang PNG"
            onClick={handlePreview}
            disabled={!top || exportState.status === 'rendering'}
          >
            <span className="uk-label-desktop">Tingnan / I-save ang PNG</span>
            <span className="uk-label-mobile">PNG</span>
          </button>

          {shareSupported ? (
            <button
              type="button"
              className="uk-btn uk-btn--ghost-light"
              aria-label="Share lookbook"
              onClick={handleShare}
              disabled={!top || exportState.status === 'rendering'}
            >
              <span className="uk-label-desktop">Share lookbook</span>
              <span className="uk-label-mobile">Share</span>
            </button>
          ) : null}

          <button
            type="button"
            className="uk-garment-tag-btn"
            aria-label={EASTER_EGG.label}
            onClick={onToggleTag}
            aria-expanded={tagOpen}
            aria-controls="uk-easter-egg-panel"
          >
            <span className="uk-label-desktop">{EASTER_EGG.label}</span>
            <span className="uk-label-mobile">Tag</span>
          </button>
        </div>

        {exportState.status === 'error' && exportState.error ? (
          <p className="uk-export-error" role="alert">
            {exportState.error}
          </p>
        ) : null}

        {shareNote ? (
          <p className="uk-export-status" role="status" aria-live="polite">
            {shareNote}
          </p>
        ) : null}

        {!top ? (
          <p className="uk-export-status">
            Pili ka muna ng top ni Chico sa Step 2 para makagawa ng personalized lookbook card.
          </p>
        ) : null}

        <div className="uk-keepsake-next">
          <button type="button" className="uk-text-action" onClick={onOpenPocket}>
            Buksan ang pocket surprise <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      {dialogOpen && exportState.url ? (
        <div
          className="uk-modal-backdrop"
          role="presentation"
          onClick={event => {
            if (event.target === event.currentTarget) {
              setDialogOpen(false);
              triggerRef.current?.focus();
            }
          }}
        >
          <div
            className="uk-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="uk-modal-title"
          >
            <div className="uk-modal-head">
              <h3 id="uk-modal-title">
                {isCouple ? 'Chico & Chica Lookbook PNG' : <>Chica&rsquo;s Choice PNG</>}
              </h3>
              <button
                ref={closeBtnRef}
                type="button"
                className="uk-modal-close"
                aria-label="Isara ang preview"
                onClick={() => {
                  setDialogOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                ×
              </button>
            </div>
            <p className="uk-modal-hint">
              Sa iPhone o Android: pindutin nang matagal ang larawan at piliin ang &ldquo;Save Image&rdquo; /
              &ldquo;Download image&rdquo;.
            </p>
            <div className="uk-modal-image-wrap">
              <img
                src={exportState.url}
                alt={`Lookbook card: ${allNamesText}`}
                className="uk-modal-image"
              />
            </div>
            <div className="uk-modal-actions">
              <a
                href={exportState.url}
                download={KEEPSAKE_FILENAME}
                className="uk-btn uk-btn--primary"
              >
                Download PNG
              </a>
              <button
                type="button"
                className="uk-btn uk-btn--secondary"
                onClick={() => {
                  setDialogOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                Tapos na
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
