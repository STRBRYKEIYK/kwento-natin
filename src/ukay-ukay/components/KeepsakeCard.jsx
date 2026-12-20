import { useEffect, useMemo, useRef, useState } from 'react';
import { EASTER_EGG } from '../wardrobeData.js';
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

function MiniColumn({ label, items }) {
  const countClass =
    items.length === 1 ? 'is-one' : items.length === 2 ? 'is-two' : 'is-three';

  return (
    <div className={`uk-couple-card-col ${countClass}`}>
      <span className="uk-couple-card-label">{label}</span>
      <div className="uk-couple-card-grid">
        {items.map((item, idx) => (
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
  ]);

  const chicoItems = useMemo(
    () => [top, bottom, finalTouch].filter(Boolean),
    [top, bottom, finalTouch],
  );

  const chicaItems = useMemo(
    () =>
      isCouple ? [chica.top, chica.bottom, chica.finalTouch].filter(Boolean) : [],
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
        'Sinubukan naming i-save ang PNG. Kung hindi automatic, pindutin ang “Tingnan / I-save ang PNG”.',
      );
      return;
    }
    const result = await onGenerate({ autoDownload: true });
    if (result?.ok) {
      setShareNote(
        'Handa na ang PNG file. Kung hindi nag-save nang kusa sa phone mo, pindutin ang “Tingnan / I-save ang PNG”.',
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

  return (
    <div className="uk-keepsake-layout">
      <div className="uk-keepsake-frame-wrap">
        <article
          className={`uk-keepsake-card${!finalTouch && !isCouple ? ' is-two-piece' : ''}${isCouple ? ' is-couple' : ''}`}
          aria-label={isCouple ? 'Chico and Chica couple keepsake lookbook card' : "Chica's Choice keepsake lookbook card"}
        >
          <div className="uk-keepsake-inner">
            <div className="uk-keepsake-stamp">20 DEC 2026 · 11:11</div>
            <h3 className="uk-keepsake-title">
              {isCouple ? 'CHICO & CHICA' : <>CHICA&rsquo;S CHOICE</>}
            </h3>
            <p className="uk-keepsake-sub">
              {isCouple ? "Chica's Choice · Couple Lookbook" : 'Styled by CHICAAAA'}
            </p>
            <div className="uk-keepsake-rule" aria-hidden="true" />

            {isCouple ? (
              <div className="uk-couple-card-collage">
                <MiniColumn label="Chico" items={chicoItems} />
                <div className="uk-couple-card-divider" aria-hidden="true" />
                <MiniColumn label="Chica" items={chicaItems} />
              </div>
            ) : (
              <div className="uk-keepsake-collage">
                <CardPhoto item={top} className="uk-card-photo--top" />
                <CardPhoto item={bottom} className="uk-card-photo--bottom" />
                {finalTouch ? <CardPhoto item={finalTouch} className="uk-card-photo--shoe" /> : null}
              </div>
            )}

            {isCouple ? (
              <div className="uk-keepsake-items-couple">
                <p>
                  <strong>Chico:</strong> {chicoItems.map(i => i.name).join(' · ')}
                </p>
                <p>
                  <strong>Chica:</strong> {chicaItems.map(i => i.name).join(' · ')}
                </p>
              </div>
            ) : (
              <p className="uk-keepsake-items">{chicoItems.map(i => i.name).join(' · ')}</p>
            )}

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
                <span>Our palette: {palette.name}</span>
              </div>
            ) : null}

            <div className="uk-keepsake-rule" aria-hidden="true" />
            <p className="uk-keepsake-footer">Para sa susunod nating munting gala. — Chico</p>
            <span className="uk-keepsake-brand">ANG UKAY-UKAY NI CHICO · 11:11</span>
          </div>
        </article>

        <button
          type="button"
          className="uk-garment-tag-btn"
          onClick={onToggleTag}
          aria-expanded={tagOpen}
          aria-controls="uk-easter-egg-panel"
        >
          <span>{EASTER_EGG.label}</span>
        </button>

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
        <p className="uk-section-eyebrow">Keepsake card</p>
        <h2 className="uk-section-title" id="keepsakeTitle" tabIndex={-1}>
          {isCouple ? 'Our Couple Lookbook' : <>Chica&rsquo;s Choice</>}
        </h2>
        <p className="uk-section-copy">
          I-save itong munting editorial print kung gusto mo ng souvenir ng napili mong look —
          walang kailangang i-order o ipadala, para lang talaga sa&rsquo;yo.
        </p>

        <div className="uk-keepsake-buttons">
          <button
            type="button"
            className="uk-btn uk-btn--primary"
            onClick={handleSave}
            disabled={!top || exportState.status === 'rendering'}
          >
            {exportState.status === 'rendering' ? 'Inihahanda ang lookbook…' : 'Save lookbook'}
          </button>

          <button
            ref={triggerRef}
            type="button"
            className="uk-btn uk-btn--secondary"
            onClick={handlePreview}
            disabled={!top || exportState.status === 'rendering'}
          >
            Tingnan / I-save ang PNG
          </button>

          {shareSupported ? (
            <button
              type="button"
              className="uk-btn uk-btn--ghost-light"
              onClick={handleShare}
              disabled={!top || exportState.status === 'rendering'}
            >
              Share lookbook
            </button>
          ) : null}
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
