import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from './libraryData.js';
import {
  BOTTOMS,
  CATEGORIES,
  FOOTWEAR,
  HERO_IMAGE,
  PALETTES,
  TOPS,
} from '../ukay-ukay/wardrobeData.js';
import { useFittingRoom } from '../ukay-ukay/useFittingRoom.js';
import LookboardPreview from '../ukay-ukay/components/LookboardPreview.jsx';
import KeepsakeCard from '../ukay-ukay/components/KeepsakeCard.jsx';
import PocketLetter from '../ukay-ukay/components/PocketLetter.jsx';
import './UkayUkayPage.css';

function scrollAndFocus(el) {
  if (!el) return;
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  el.focus?.({ preventScroll: true });
  el.scrollIntoView?.({
    behavior: reduced ? 'auto' : 'smooth',
    block: 'start',
  });
}

function SelectionCheck({ selected }) {
  return (
    <span className={`uk-choice-badge${selected ? ' is-selected' : ''}`} aria-hidden="true">
      {selected ? '✓' : ''}
    </span>
  );
}

function ProductCard({ item, selected, onSelect, aspectClass }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      className={`uk-item-card${selected ? ' is-selected' : ''}`}
      onClick={() => onSelect(item.id)}
    >
      <span className={`uk-item-media ${aspectClass}`}>
        {!imgFailed ? (
          <img
            src={item.image}
            width={item.width}
            height={item.height}
            alt={item.alt}
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <span className="uk-item-fallback">
            <span className="uk-swatch-row" aria-hidden="true">
              {item.swatches.map(hex => (
                <span key={hex} className="uk-swatch-dot" style={{ backgroundColor: hex }} />
              ))}
            </span>
          </span>
        )}
        <SelectionCheck selected={selected} />
      </span>
      <span className="uk-item-meta">
        <span className="uk-item-name">{item.name}</span>
        <span className="uk-item-note">{item.shortNote}</span>
        <span className="uk-item-state">{selected ? 'Selected' : 'Piliin'}</span>
      </span>
    </button>
  );
}

export default function UkayUkayPage() {
  const room = useFittingRoom();
  const { selection, resolved, activeCategory, setActiveCategory } = room;

  const fittingHeadingRef = useRef(null);
  const paletteHeadingRef = useRef(null);
  const lookbookHeadingRef = useRef(null);
  const keepsakeHeadingRef = useRef(null);
  const letterHeadingRef = useRef(null);
  const fittingSectionRef = useRef(null);
  const tabRefs = useRef({});
  const [showMobileBar, setShowMobileBar] = useState(false);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Ang Ukay-Ukay ni Chico • 11:11';
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const prevTheme = themeMeta?.getAttribute('content') || null;
    if (themeMeta) themeMeta.setAttribute('content', '#412B2D');
    return () => {
      document.title = prevTitle;
      if (themeMeta && prevTheme !== null) themeMeta.setAttribute('content', prevTheme);
    };
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || !fittingSectionRef.current) return;
    const observer = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        setShowMobileBar(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.12 },
    );
    observer.observe(fittingSectionRef.current);
    return () => observer.disconnect();
  }, []);

  const handleEnterFitting = useCallback(() => {
    scrollAndFocus(fittingHeadingRef.current);
  }, []);

  const handleOpenDirectLetter = useCallback(() => {
    room.openDirectLetter();
    requestAnimationFrame(() => {
      scrollAndFocus(letterHeadingRef.current);
    });
  }, [room]);

  const handleOpenPocket = useCallback(() => {
    room.openPocketLetter();
    requestAnimationFrame(() => {
      scrollAndFocus(letterHeadingRef.current);
    });
  }, [room]);

  const handleGoPalette = useCallback(() => {
    if (!selection.top) return;
    scrollAndFocus(paletteHeadingRef.current);
  }, [selection.top]);

  const handleConfirmPalette = useCallback(() => {
    scrollAndFocus(lookbookHeadingRef.current);
  }, []);

  const handleSkipPalette = useCallback(() => {
    room.selectPalette(null);
    scrollAndFocus(lookbookHeadingRef.current);
  }, [room]);

  const handleGoKeepsake = useCallback(() => {
    scrollAndFocus(keepsakeHeadingRef.current || document.getElementById('keepsakeTitle'));
  }, []);

  const handleBackToLook = useCallback(() => {
    scrollAndFocus(lookbookHeadingRef.current);
  }, []);

  const handleReplay = useCallback(() => {
    room.replayAll();
    requestAnimationFrame(() => {
      scrollAndFocus(fittingHeadingRef.current);
    });
  }, [room]);

  const handleTabKeyDown = useCallback(
    (event, currentIndex) => {
      const total = CATEGORIES.length;
      let nextIndex = null;
      if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % total;
      else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + total) % total;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = total - 1;
      if (nextIndex === null) return;
      event.preventDefault();
      const nextId = CATEGORIES[nextIndex].id;
      setActiveCategory(nextId);
      tabRefs.current[nextId]?.focus();
    },
    [setActiveCategory],
  );

  const selectedLookList = useMemo(() => {
    const items = [];
    if (resolved.top) items.push(resolved.top.name);
    if (resolved.bottom) items.push(resolved.bottom.name);
    if (resolved.finalTouch) items.push(resolved.finalTouch.name);
    if (resolved.palette) items.push(`Our palette: ${resolved.palette.name}`);
    return items;
  }, [resolved]);

  const backHref = libraryHref('/ukay-ukay');
  const activeCatMeta = CATEGORIES.find(cat => cat.id === activeCategory) || CATEGORIES[0];

  const categoryComplete = {
    top: Boolean(selection.top),
    bottom: Boolean(selection.bottom),
    finalTouch: true,
  };

  return (
    <div className="uk-page" lang="tl">
      <div className="uk-grain" aria-hidden="true" />

      <div className="uk-sr-only" aria-live="polite" aria-atomic="true">
        {room.announcement}
      </div>

      {/* Scene A — Fitting-room invitation */}
      <header className="uk-hero" id="invitation">
        <div className="uk-shell">
          <nav className="uk-masthead" aria-label="Page navigation">
            <Link to={backHref} className="uk-back-link">
              <span aria-hidden="true">←</span>
              <span>Library</span>
            </Link>
            <span className="uk-date-stamp">20 December · 11:11 PM</span>
          </nav>

          <div className="uk-hero-grid">
            <div className="uk-hero-copy">
              <p className="uk-hero-eyebrow">Official stylist session</p>
              <h1 className="uk-hero-title">
                Ang Ukay-Ukay
                <em>ni Chico.</em>
              </h1>
              <p className="uk-hero-lead">
                ASAWAAAA KOOOO! MAY ISA PA POO AKONG FITTING SESSION PARA SA&rsquo;YOOO! PERO NGAYONG
                GABI, IKAW NA POO ANG OFFICIAL STYLIST NG CHICOOO MOOOO!
              </p>
              <p className="uk-hero-sub">
                Pili ka po ng isusuot natin sa isang imaginary date — tapos may munting surprise sa
                pocket ko.
              </p>

              <div className="uk-hero-actions">
                <button
                  type="button"
                  className="uk-btn uk-btn--gold"
                  onClick={handleEnterFitting}
                >
                  Pili tayo ng damit
                </button>
                <button
                  type="button"
                  className="uk-hero-direct-link"
                  onClick={handleOpenDirectLetter}
                >
                  Basahin muna ang sulat
                </button>
              </div>
            </div>

            <figure className="uk-hero-visual-wrap">
              <div className="uk-hero-arch">
                <img
                  src={HERO_IMAGE.src}
                  width={HERO_IMAGE.width}
                  height={HERO_IMAGE.height}
                  alt={HERO_IMAGE.alt}
                  fetchPriority="high"
                  decoding="async"
                  className="uk-hero-img"
                />
              </div>
              <figcaption className="uk-hero-caption">
                Isang munting date, tayong dalawa lang.
              </figcaption>
            </figure>
          </div>
        </div>
      </header>

      <main className="uk-main">
        {/* Scene B — Interactive fitting room */}
        <section
          id="fitting"
          ref={fittingSectionRef}
          className="uk-section uk-section--parchment"
          aria-labelledby="fittingTitle"
        >
          <div className="uk-shell">
            <div className="uk-section-head">
              <p className="uk-section-eyebrow">Fitting room</p>
              <h2 id="fittingTitle" ref={fittingHeadingRef} tabIndex={-1} className="uk-section-title">
                Anong bagay kay Chico?
              </h2>
              <p className="uk-section-copy">
                Pili ka po ng top, tapos kumpletuhin natin ang look!
              </p>
            </div>

            <div className="uk-atelier">
              <div className="uk-atelier-controls">
                <div className="uk-tablist" role="tablist" aria-label="Mga kategorya ng damit">
                  {CATEGORIES.map((category, index) => {
                    const isActive = activeCategory === category.id;
                    const done = categoryComplete[category.id];
                    return (
                      <button
                        key={category.id}
                        ref={el => {
                          tabRefs.current[category.id] = el;
                        }}
                        id={`uk-tab-${category.id}`}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-controls={`uk-panel-${category.id}`}
                        tabIndex={isActive ? 0 : -1}
                        className={`uk-tab${isActive ? ' is-active' : ''}`}
                        onClick={() => setActiveCategory(category.id)}
                        onKeyDown={event => handleTabKeyDown(event, index)}
                      >
                        <span>{category.label}</span>
                        {done ? (
                          <span className="uk-tab-dot" aria-hidden="true">
                            ●
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                <p className="uk-category-hint">{activeCatMeta.hint}</p>

                {/* Top panel */}
                <div
                  id="uk-panel-top"
                  role="tabpanel"
                  aria-labelledby="uk-tab-top"
                  hidden={activeCategory !== 'top'}
                >
                  <div className="uk-card-grid uk-card-grid--tops" role="radiogroup" aria-label="Pumili ng top">
                    {TOPS.map(item => (
                      <ProductCard
                        key={item.id}
                        item={item}
                        selected={selection.top === item.id}
                        onSelect={room.selectTop}
                        aspectClass="is-tall"
                      />
                    ))}
                  </div>
                </div>

                {/* Bottom panel */}
                <div
                  id="uk-panel-bottom"
                  role="tabpanel"
                  aria-labelledby="uk-tab-bottom"
                  hidden={activeCategory !== 'bottom'}
                >
                  <div className="uk-card-grid uk-card-grid--three" role="radiogroup" aria-label="Pumili ng bottom">
                    {BOTTOMS.map(item => (
                      <ProductCard
                        key={item.id}
                        item={item}
                        selected={selection.bottom === item.id}
                        onSelect={room.selectBottom}
                        aspectClass="is-portrait"
                      />
                    ))}
                  </div>
                </div>

                {/* Final touch panel */}
                <div
                  id="uk-panel-finalTouch"
                  role="tabpanel"
                  aria-labelledby="uk-tab-finalTouch"
                  hidden={activeCategory !== 'finalTouch'}
                >
                  <div
                    className="uk-card-grid uk-card-grid--shoes"
                    role="radiogroup"
                    aria-label="Pumili ng final touch"
                  >
                    {FOOTWEAR.map(item => (
                      <ProductCard
                        key={item.id}
                        item={item}
                        selected={selection.finalTouch === item.id}
                        onSelect={room.selectFinalTouch}
                        aspectClass="is-square"
                      />
                    ))}
                    <button
                      type="button"
                      role="radio"
                      aria-checked={selection.finalTouch === null}
                      className={`uk-item-card uk-item-card--simple${selection.finalTouch === null ? ' is-selected' : ''}`}
                      onClick={() => room.selectFinalTouch(null)}
                    >
                      <span className="uk-item-media is-square uk-simple-surface">
                        <span className="uk-simple-symbol" aria-hidden="true">
                          —
                        </span>
                        <span className="uk-simple-label">Top &amp; bottom lang</span>
                        <SelectionCheck selected={selection.finalTouch === null} />
                      </span>
                      <span className="uk-item-meta">
                        <span className="uk-item-name">Keep it simple</span>
                        <span className="uk-item-note">No extra footwear piece.</span>
                        <span className="uk-item-state">
                          {selection.finalTouch === null ? 'Selected' : 'Piliin'}
                        </span>
                      </span>
                    </button>
                  </div>
                </div>

                <div className="uk-reaction-box">
                  <div className="uk-reaction-copy">
                    <span className="uk-reaction-label">
                      {resolved.top ? `${resolved.top.name}, approved!` : "Your stylist's note"}
                    </span>
                    <p>
                      {resolved.top
                        ? resolved.top.reaction
                        : 'Walang maling choice po, ASAWAAAA. Pili ka muna ng top para mabuo ang look!'}
                    </p>
                  </div>

                  <div className="uk-utility-actions">
                    <button type="button" className="uk-btn uk-btn--secondary" onClick={room.surpriseLook}>
                      Surprise me
                    </button>
                    <button type="button" className="uk-btn uk-btn--ghost-light" onClick={room.resetLook}>
                      Reset look
                    </button>
                  </div>
                </div>

                <div className="uk-stage-next">
                  <button
                    type="button"
                    className="uk-btn uk-btn--primary"
                    onClick={handleGoPalette}
                    disabled={!selection.top}
                  >
                    Match tayo? <span aria-hidden="true">→</span>
                  </button>
                  <button
                    type="button"
                    className="uk-text-action"
                    onClick={handleOpenDirectLetter}
                  >
                    Basahin muna ang sulat
                  </button>
                </div>
              </div>

              <div className="uk-atelier-preview">
                <LookboardPreview selection={selection} resolved={resolved} variant="studio" />
              </div>
            </div>
          </div>
        </section>

        {/* Scene C — Optional matching-look studio */}
        <section
          id="palette"
          className="uk-section uk-section--cream"
          aria-labelledby="paletteTitle"
        >
          <div className="uk-shell">
            <div className="uk-section-head">
              <p className="uk-section-eyebrow">Optional step</p>
              <h2 id="paletteTitle" ref={paletteHeadingRef} tabIndex={-1} className="uk-section-title">
                Match tayo, ASAWAAAA?
              </h2>
              <p className="uk-section-copy">
                IKAW NA RIN POO ANG PIPILI KUNG ANONG PALETTE NATIN. HSHSHSHHSSH!
              </p>
            </div>

            <div className="uk-palette-grid" role="radiogroup" aria-label="Pumili ng matching color palette">
              {PALETTES.map(palette => {
                const selected = selection.palette === palette.id;
                return (
                  <button
                    key={palette.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`uk-palette-card${selected ? ' is-selected' : ''}`}
                    onClick={() => room.selectPalette(palette.id)}
                  >
                    <span className="uk-palette-swatches" aria-hidden="true">
                      {palette.colors.map(color => (
                        <span
                          key={color.label}
                          className="uk-palette-band"
                          style={{ backgroundColor: color.hex }}
                        />
                      ))}
                    </span>
                    <span className="uk-palette-body">
                      <span className="uk-palette-head">
                        <span className="uk-palette-name">{palette.name}</span>
                        <SelectionCheck selected={selected} />
                      </span>
                      <span className="uk-palette-colors">
                        {palette.colors.map(c => c.label).join(' · ')}
                      </span>
                      <span className="uk-palette-state">{selected ? 'Selected' : 'Piliin'}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {resolved.palette ? (
              <p className="uk-palette-reaction" role="status">
                &ldquo;{resolved.palette.note}&rdquo;
              </p>
            ) : null}

            <div className="uk-stage-next uk-stage-next--centered">
              <button
                type="button"
                className="uk-btn uk-btn--primary"
                onClick={handleConfirmPalette}
                disabled={!selection.top}
              >
                Ito na ang look natin
              </button>
              <button
                type="button"
                className="uk-btn uk-btn--secondary"
                onClick={handleSkipPalette}
                disabled={!selection.top}
              >
                Chico lang muna
              </button>
            </div>
          </div>
        </section>

        {/* Scene D — Mini fashion reveal */}
        <section
          id="lookbook"
          className="uk-section uk-section--parchment"
          aria-labelledby="lookbookTitle"
        >
          <div className="uk-shell">
            <div className="uk-reveal-spread">
              <div className="uk-reveal-board">
                <LookboardPreview selection={selection} resolved={resolved} variant="reveal" />
              </div>

              <div className="uk-reveal-copy">
                <p className="uk-section-eyebrow">The reveal</p>
                <h2 id="lookbookTitle" ref={lookbookHeadingRef} tabIndex={-1} className="uk-section-title">
                  Ready na po ang model mo!
                </h2>
                <p className="uk-reveal-lead">
                  ASAWAAAA KOOOO! ITO NA POO YUNG PINILI MONG LOOK PARA SA CHICOOO MOOOO! YUNG SUSUNOD
                  NA MAGKASAMA TAYO, IKAW NA POO ANG MAG-CHECK KUNG BAGAY BA SA&rsquo;KIN IN PERSON.
                  HSHSHSHHSSH!
                </p>

                {selectedLookList.length > 0 ? (
                  <ul className="uk-selected-list" aria-label="Mga napiling piraso">
                    {selectedLookList.map(line => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                ) : null}

                <div className="uk-reveal-actions">
                  <button
                    type="button"
                    className="uk-btn uk-btn--secondary"
                    onClick={handleEnterFitting}
                  >
                    Balikan ang fitting room
                  </button>
                  <button
                    type="button"
                    className="uk-btn uk-btn--primary"
                    onClick={handleGoKeepsake}
                    disabled={!selection.top}
                  >
                    Gumawa ng lookbook card
                  </button>
                  <button
                    type="button"
                    className="uk-text-action"
                    onClick={handleOpenPocket}
                  >
                    Buksan ang pocket surprise <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Scene E — Chica's Choice keepsake card */}
        <section
          id="keepsake"
          className="uk-section uk-section--cream"
          aria-labelledby="keepsakeTitle"
        >
          <div className="uk-shell">
            <KeepsakeCard
              resolved={resolved}
              exportState={room.exportState}
              onGenerate={room.generateKeepsake}
              onOpenPocket={handleOpenPocket}
              tagOpen={room.tagOpen}
              onToggleTag={room.toggleTag}
            />
          </div>
        </section>

        {/* Scene F — Secret inside the pocket */}
        <section id="pocket" className="uk-section uk-section--pocket" aria-label="Secret pocket letter">
          <div className="uk-shell">
            <PocketLetter
              resolved={resolved}
              letterOpen={room.letterOpen}
              letterHeadingRef={letterHeadingRef}
              onOpenLetter={handleOpenPocket}
              onBackToLook={handleBackToLook}
              onReplay={handleReplay}
            />
          </div>
        </section>
      </main>

      <footer className="uk-footer">
        <div className="uk-shell uk-footer-inner">
          <span>Made with love, for Chica.</span>
          <span>Chico &amp; Chica · 11:11</span>
        </div>
      </footer>

      {showMobileBar && selection.top ? (
        <div className="uk-mobile-bar" role="region" aria-label="Current outfit summary">
          <div className="uk-mobile-bar-text">
            <strong>{resolved.top?.name}</strong>
            <span>{resolved.bottom?.name}</span>
          </div>
          <button type="button" className="uk-btn uk-btn--primary uk-mobile-bar-btn" onClick={handleGoPalette}>
            Ituloy →
          </button>
        </div>
      ) : null}
    </div>
  );
}
