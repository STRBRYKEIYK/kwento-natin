import { useEffect, useRef, useState } from 'react';

export default function AuthorizedProductGallery({ items = [], productLabel = '' }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedMap, setFailedMap] = useState({});
  const [retryMap, setRetryMap] = useState({});
  const [zoomOpen, setZoomOpen] = useState(false);
  const zoomBtnRef = useRef(null);
  const closeBtnRef = useRef(null);

  const active = items[activeIndex] || items[0] || null;
  const activeKey = active ? `${active.id}-${retryMap[active.id] || 0}` : '';
  const activeSrc = active
    ? `${active.url}${retryMap[active.id] ? `?r=${retryMap[active.id]}` : ''}`
    : '';
  const isFailed = active ? Boolean(failedMap[active.id]) : false;

  useEffect(() => {
    if (!zoomOpen) return undefined;
    closeBtnRef.current?.focus();
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        setZoomOpen(false);
        zoomBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomOpen]);

  if (!active) return null;

  const markFailed = id => {
    setFailedMap(prev => ({ ...prev, [id]: true }));
  };

  const retryImage = id => {
    setFailedMap(prev => ({ ...prev, [id]: false }));
    setRetryMap(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  return (
    <div className="ds-gallery">
      <div className="ds-gallery-stage">
        {!isFailed ? (
          <button
            ref={zoomBtnRef}
            type="button"
            className="ds-gallery-hero-btn"
            aria-label={`Enlarge ${active.label} photograph`}
            onClick={() => setZoomOpen(true)}
          >
            <img
              key={activeKey}
              src={activeSrc}
              width={active.w || 1024}
              height={active.h || 1024}
              alt={active.alt || `${productLabel} — ${active.label}`}
              className="ds-gallery-hero-img"
              decoding="async"
              onError={() => markFailed(active.id)}
            />
            <span className="ds-gallery-zoom-hint" aria-hidden="true">
              TAP TO ZOOM
            </span>
          </button>
        ) : (
          <div className="ds-gallery-fallback" role="alert">
            <p>HINDI MA-LOAD ANG LARAWAN NGAYON.</p>
            <button type="button" className="ds-retry-btn ds-retry-btn--dark" onClick={() => retryImage(active.id)}>
              SUBUKAN ULIT
            </button>
          </div>
        )}
      </div>

      <div className="ds-gallery-thumbs" role="group" aria-label="Product photo views">
        {items.map((item, idx) => {
          const isSelected = idx === activeIndex;
          const thumbSrc = `${item.url}${retryMap[item.id] ? `?r=${retryMap[item.id]}` : ''}`;
          return (
            <button
              key={item.id}
              type="button"
              className={`ds-thumb-btn${isSelected ? ' is-active' : ''}`}
              aria-pressed={isSelected}
              onClick={() => setActiveIndex(idx)}
            >
              <span className="ds-thumb-frame">
                <img
                  src={thumbSrc}
                  width={item.w || 1024}
                  height={item.h || 1024}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  onError={() => markFailed(item.id)}
                />
              </span>
              <span className="ds-thumb-label">{item.label}</span>
            </button>
          );
        })}
      </div>

      {zoomOpen && !isFailed ? (
        <div
          className="ds-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${active.label} full view`}
          onClick={event => {
            if (event.target === event.currentTarget) {
              setZoomOpen(false);
              zoomBtnRef.current?.focus();
            }
          }}
        >
          <div className="ds-lightbox-inner">
            <button
              ref={closeBtnRef}
              type="button"
              className="ds-lightbox-close"
              onClick={() => {
                setZoomOpen(false);
                zoomBtnRef.current?.focus();
              }}
            >
              CLOSE ×
            </button>
            <img
              src={activeSrc}
              width={active.w || 1024}
              height={active.h || 1024}
              alt={active.alt || `${productLabel} — ${active.label}`}
              className="ds-lightbox-img"
            />
            <p className="ds-lightbox-caption">{active.label}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
