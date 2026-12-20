import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from './libraryData.js';
import {
  BOTTOMS,
  CATEGORIES,
  CHICA_BOTTOMS,
  CHICA_CATEGORIES,
  CHICA_FINAL_TOUCH,
  CHICA_TOPS,
  FOOTWEAR,
  HERO_IMAGE,
  PALETTES,
  TOPS,
  filterByPalette,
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

function ProductCard({ item, selected, onSelect, aspectClass, paletteMatch }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      className={`uk-item-card${selected ? ' is-selected' : ''}${paletteMatch ? ' is-palette-match' : ''}`}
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
        {paletteMatch ? <span className="uk-palette-match-pill">Bagay sa palette</span> : null}
        <span className="uk-item-name">{item.name}</span>
        <span className="uk-item-note">{item.shortNote}</span>
        <span className="uk-item-state">{selected ? 'Selected' : 'Piliin'}</span>
      </span>
    </button>
  );
}

export default function UkayUkayPage() {
  const room = useFittingRoom();
  const {
    selection,
    resolved,
    activeCategory,
    setActiveCategory,
    chicaActiveCategory,
    setChicaActiveCategory,
  } = room;

  const paletteHeadingRef = useRef(null);
  const fittingHeadingRef = useRef(null);
  const chicaHeadingRef = useRef(null);
  const lookbookHeadingRef = useRef(null);
  const keepsakeHeadingRef = useRef(null);
  const letterHeadingRef = useRef(null);
  const fittingSectionRef = useRef(null);
  const chicaSectionRef = useRef(null);
  const tabRefs = useRef({});
  const chicaTabRefs = useRef({});
  const [mobileBarContext, setMobileBarContext] = useState(null);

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
    if (typeof IntersectionObserver === 'undefined') return;
    const states = { fitting: false, chica: false };
    const sync = () => {
      if (states.chica) setMobileBarContext('chica');
      else if (states.fitting) setMobileBarContext('chico');
      else setMobileBarContext(null);
    };
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.target === fittingSectionRef.current) states.fitting = entry.isIntersecting;
          if (entry.target === chicaSectionRef.current) states.chica = entry.isIntersecting;
        }
        sync();
      },
      { threshold: 0.14 },
    );
    if (fittingSectionRef.current) observer.observe(fittingSectionRef.current);
    if (chicaSectionRef.current) observer.observe(chicaSectionRef.current);
    return () => observer.disconnect();
  }, []);

  const handleEnterPalette = useCallback(() => {
    scrollAndFocus(paletteHeadingRef.current);
  }, []);

  const handleGoFitting = useCallback(() => {
    scrollAndFocus(fittingHeadingRef.current);
  }, []);

  const handleAutoMatchFromPalette = useCallback(() => {
    if (!selection.palette) return;
    room.applyPalettePreset(selection.palette);
    scrollAndFocus(fittingHeadingRef.current);
  }, [room, selection.palette]);

  const handleSkipPalette = useCallback(() => {
    room.selectPalette(null);
    scrollAndFocus(fittingHeadingRef.current);
  }, [room]);

  const handleGoChica = useCallback(() => {
    scrollAndFocus(chicaHeadingRef.current);
  }, []);

  const handleConfirmLook = useCallback(() => {
    scrollAndFocus(lookbookHeadingRef.current);
  }, []);

  const handleSkipChica = useCallback(() => {
    room.skipChicaLook();
    scrollAndFocus(lookbookHeadingRef.current);
  }, [room]);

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

  const handleGoKeepsake = useCallback(() => {
    scrollAndFocus(keepsakeHeadingRef.current || document.getElementById('keepsakeTitle'));
  }, []);

  const handleBackToLook = useCallback(() => {
    scrollAndFocus(lookbookHeadingRef.current);
  }, []);

  const handleReplay = useCallback(() => {
    room.replayAll();
    requestAnimationFrame(() => {
      scrollAndFocus(paletteHeadingRef.current);
    });
  }, [room]);

  const makeTabKeyHandler = useCallback((categories, setCategory, refsMap) => {
    return (event, currentIndex) => {
      const total = categories.length;
      let nextIndex = null;
      if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % total;
      else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + total) % total;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = total - 1;
      if (nextIndex === null) return;
      event.preventDefault();
      const nextId = categories[nextIndex].id;
      setCategory(nextId);
      refsMap.current[nextId]?.focus();
    };
  }, []);

  const handleTabKeyDown = useMemo(
    () => makeTabKeyHandler(CATEGORIES, setActiveCategory, tabRefs),
    [makeTabKeyHandler, setActiveCategory],
  );

  const handleChicaTabKeyDown = useMemo(
    () => makeTabKeyHandler(CHICA_CATEGORIES, setChicaActiveCategory, chicaTabRefs),
    [makeTabKeyHandler, setChicaActiveCategory],
  );

  const isCouple = resolved.chica.active;

  const chicoLookList = useMemo(() => {
    const items = [];
    if (resolved.top) items.push(resolved.top.name);
    if (resolved.bottom) items.push(resolved.bottom.name);
    if (resolved.finalTouch) items.push(resolved.finalTouch.name);
    return items;
  }, [resolved.top, resolved.bottom, resolved.finalTouch]);

  const chicaLookList = useMemo(() => {
    if (!resolved.chica.active) return [];
    const items = [resolved.chica.top.name];
    if (resolved.chica.bottom) items.push(resolved.chica.bottom.name);
    if (resolved.chica.finalTouch) items.push(resolved.chica.finalTouch.name);
    return items;
  }, [resolved.chica]);

  const backHref = libraryHref('/ukay-ukay');
  const activeCatMeta = CATEGORIES.find(cat => cat.id === activeCategory) || CATEGORIES[0];
  const activeChicaCatMeta =
    CHICA_CATEGORIES.find(cat => cat.id === chicaActiveCategory) || CHICA_CATEGORIES[0];

  const categoryComplete = {
    top: Boolean(selection.top),
    bottom: Boolean(selection.bottom),
    finalTouch: true,
  };

  const chicaCategoryComplete = {
    top: Boolean(selection.chicaTop),
    bottom: Boolean(resolved.chica.isOnePiece || selection.chicaBottom),
    finalTouch: true,
  };

  const matchesPalette = item =>
    Boolean(selection.palette && item.palettes?.includes(selection.palette));

  const visibleTops = useMemo(
    () => filterByPalette(TOPS, selection.palette, room.showAllClothes),
    [selection.palette, room.showAllClothes],
  );
  const visibleBottoms = useMemo(
    () => filterByPalette(BOTTOMS, selection.palette, room.showAllClothes),
    [selection.palette, room.showAllClothes],
  );
  const visibleFootwear = useMemo(
    () => filterByPalette(FOOTWEAR, selection.palette, room.showAllClothes),
    [selection.palette, room.showAllClothes],
  );
  const visibleChicaTops = useMemo(
    () => filterByPalette(CHICA_TOPS, selection.palette, room.showAllClothes),
    [selection.palette, room.showAllClothes],
  );
  const visibleChicaBottoms = useMemo(
    () => filterByPalette(CHICA_BOTTOMS, selection.palette, room.showAllClothes),
    [selection.palette, room.showAllClothes],
  );
  const visibleChicaFinalTouch = useMemo(
    () => filterByPalette(CHICA_FINAL_TOUCH, selection.palette, room.showAllClothes),
    [selection.palette, room.showAllClothes],
  );

  const renderFilterBar = () => {
    if (!resolved.palette) return null;
    return (
      <div className="uk-filter-bar" role="region" aria-label="Palette alignment filter">
        <div className="uk-filter-bar-info">
          <span className="uk-swatch-row" aria-hidden="true">
            {resolved.palette.colors.map(color => (
              <span
                key={color.label}
                className="uk-swatch-dot"
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </span>
          <span>
            {room.showAllClothes ? (
              <>
                Showing all clothes · Palette: <strong>{resolved.palette.name}</strong>
              </>
            ) : (
              <>
                Aligned to <strong>{resolved.palette.name}</strong>
              </>
            )}
          </span>
        </div>
        <div className="uk-filter-bar-actions">
          <button
            type="button"
            className="uk-filter-toggle-btn"
            aria-pressed={room.showAllClothes}
            onClick={() => room.setShowAllClothes(prev => !prev)}
          >
            {room.showAllClothes
              ? `${resolved.palette.name} lang`
              : 'Tingnan lahat ng damit'}
          </button>
          <button
            type="button"
            className="uk-filter-change-link"
            onClick={handleEnterPalette}
          >
            Palitan ang palette
          </button>
        </div>
      </div>
    );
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
                GABI, IKAW NA POO ANG OFFICIAL STYLIST NATING DALAWAAAA!
              </p>
              <p className="uk-hero-sub">
                Pili muna po tayo ng color palette (lalo na sa Wednesday movie date natin!), tapos
                i-style mo si Chico at ang sarili mo — may munting surprise din sa pocket ko.
              </p>

              <div className="uk-hero-actions">
                <button
                  type="button"
                  className="uk-btn uk-btn--gold"
                  onClick={handleEnterPalette}
                >
                  Pili muna ng color palette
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
        {/* Scene B — STEP 1: Color Palette FIRST (Doomsday Green featured!) */}
        <section
          id="palette"
          className="uk-section uk-section--cream"
          aria-labelledby="paletteTitle"
        >
          <div className="uk-shell">
            <div className="uk-section-head">
              <p className="uk-section-eyebrow">Step 1 · Color palette</p>
              <h2 id="paletteTitle" ref={paletteHeadingRef} tabIndex={-1} className="uk-section-title">
                Anong color palette natin, ASAWAAAA?
              </h2>
              <p className="uk-section-copy">
                Pili muna po tayo ng color motif — lalo na sa Wednesday, Avengers: Doomsday cinema
                date natin at napag-usapan na nating green tayong dalawaaa! HSHSHSHHSSH!
              </p>
            </div>

            <div
              className="uk-palette-grid"
              role="radiogroup"
              aria-label="Pumili ng color palette natin"
            >
              {PALETTES.map(palette => {
                const selected = selection.palette === palette.id;
                const isDoomsday = palette.id === 'doomsday-green';
                return (
                  <button
                    key={palette.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`uk-palette-card${selected ? ' is-selected' : ''}${isDoomsday ? ' is-featured' : ''}`}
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
                      {palette.badge ? <span className="uk-palette-badge">{palette.badge}</span> : null}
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
                onClick={handleAutoMatchFromPalette}
                disabled={!selection.palette}
              >
                Auto-match our outfits
              </button>
              <button
                type="button"
                className="uk-btn uk-btn--secondary"
                onClick={handleGoFitting}
              >
                Pili tayo ng damit <span aria-hidden="true">→</span>
              </button>
              <button
                type="button"
                className="uk-text-action"
                onClick={handleSkipPalette}
              >
                Skip palette muna
              </button>
            </div>
          </div>
        </section>

        {/* Scene C — STEP 2: Chico's Fitting Room */}
        <section
          id="fitting"
          ref={fittingSectionRef}
          className="uk-section uk-section--parchment"
          aria-labelledby="fittingTitle"
        >
          <div className="uk-shell">
            <div className="uk-section-head">
              <p className="uk-section-eyebrow">Step 2 · Para kay Chico</p>
              <h2 id="fittingTitle" ref={fittingHeadingRef} tabIndex={-1} className="uk-section-title">
                Anong bagay kay Chico?
              </h2>
              <p className="uk-section-copy">
                {resolved.palette
                  ? `Naka-filter na sa "${resolved.palette.name}" yung rack para swak na swak ang look natin!`
                  : 'Pili ka po ng top, tapos kumpletuhin natin ang look ni Chico!'}
              </p>
            </div>

            <div className="uk-atelier">
              <div className="uk-atelier-controls">
                {renderFilterBar()}
                <div className="uk-tablist" role="tablist" aria-label="Mga kategorya ng damit ni Chico">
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
                  <div
                    className={`uk-card-grid ${visibleTops.length <= 2 ? 'uk-card-grid--two' : 'uk-card-grid--tops'}`}
                    role="radiogroup"
                    aria-label="Pumili ng top ni Chico"
                  >
                    {visibleTops.map(item => (
                      <ProductCard
                        key={item.id}
                        item={item}
                        selected={selection.top === item.id}
                        onSelect={room.selectTop}
                        aspectClass="is-tall"
                        paletteMatch={matchesPalette(item)}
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
                  <div className="uk-card-grid uk-card-grid--two" role="radiogroup" aria-label="Pumili ng bottom ni Chico">
                    {visibleBottoms.map(item => (
                      <ProductCard
                        key={item.id}
                        item={item}
                        selected={selection.bottom === item.id}
                        onSelect={room.selectBottom}
                        aspectClass="is-portrait"
                        paletteMatch={matchesPalette(item)}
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
                    aria-label="Pumili ng final touch ni Chico"
                  >
                    {visibleFootwear.map(item => (
                      <ProductCard
                        key={item.id}
                        item={item}
                        selected={selection.finalTouch === item.id}
                        onSelect={room.selectFinalTouch}
                        aspectClass="is-square"
                        paletteMatch={matchesPalette(item)}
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
                        : 'Walang maling choice po, ASAWAAAA. Pili ka muna ng top para mabuo ang look ni Chico!'}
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
                    onClick={handleGoChica}
                  >
                    Sunod: Para kay Chica naman <span aria-hidden="true">→</span>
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
                <LookboardPreview
                  selection={selection}
                  resolved={resolved}
                  subject="chico"
                  variant="studio"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Scene D — STEP 3: Chica's Own Fitting Room */}
        <section
          id="chica-fitting"
          ref={chicaSectionRef}
          className="uk-section uk-section--cream"
          aria-labelledby="chicaTitle"
        >
          <div className="uk-shell">
            <div className="uk-section-head">
              <p className="uk-section-eyebrow">Step 3 · Para kay Chica</p>
              <h2 id="chicaTitle" ref={chicaHeadingRef} tabIndex={-1} className="uk-section-title">
                Ikaw naman, ASAWAAAA!
              </h2>
              <p className="uk-section-copy">
                Piliin din natin ang look ng magandang stylist ko — para bagay na bagay tayong
                dalawa!
              </p>
            </div>

            <div className="uk-atelier">
              <div className="uk-atelier-controls">
                {renderFilterBar()}
                <div className="uk-tablist" role="tablist" aria-label="Mga kategorya ng damit ni Chica">
                  {CHICA_CATEGORIES.map((category, index) => {
                    const isActive = chicaActiveCategory === category.id;
                    const done = chicaCategoryComplete[category.id];
                    return (
                      <button
                        key={category.id}
                        ref={el => {
                          chicaTabRefs.current[category.id] = el;
                        }}
                        id={`uk-chica-tab-${category.id}`}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-controls={`uk-chica-panel-${category.id}`}
                        tabIndex={isActive ? 0 : -1}
                        className={`uk-tab${isActive ? ' is-active' : ''}`}
                        onClick={() => setChicaActiveCategory(category.id)}
                        onKeyDown={event => handleChicaTabKeyDown(event, index)}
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

                <p className="uk-category-hint">{activeChicaCatMeta.hint}</p>

                {/* Chica Top / Dress panel */}
                <div
                  id="uk-chica-panel-top"
                  role="tabpanel"
                  aria-labelledby="uk-chica-tab-top"
                  hidden={chicaActiveCategory !== 'top'}
                >
                  <div
                    className={`uk-card-grid ${visibleChicaTops.length <= 2 ? 'uk-card-grid--two' : 'uk-card-grid--tops'}`}
                    role="radiogroup"
                    aria-label="Pumili ng top o dress ni Chica"
                  >
                    {visibleChicaTops.map(item => (
                      <ProductCard
                        key={item.id}
                        item={item}
                        selected={selection.chicaTop === item.id}
                        onSelect={room.selectChicaTop}
                        aspectClass="is-tall"
                        paletteMatch={matchesPalette(item)}
                      />
                    ))}
                  </div>
                </div>

                {/* Chica Bottom panel */}
                <div
                  id="uk-chica-panel-bottom"
                  role="tabpanel"
                  aria-labelledby="uk-chica-tab-bottom"
                  hidden={chicaActiveCategory !== 'bottom'}
                >
                  {resolved.chica.isOnePiece ? (
                    <div className="uk-one-piece-banner" role="status">
                      <strong>One-piece dress ang pinili mo!</strong>
                      <p>
                        Hindi na kailangan ng bottom para sa {resolved.chica.top?.name} — pwede ka
                        nang dumiretso sa Shoes &amp; Bag!
                      </p>
                    </div>
                  ) : null}
                  <div
                    className="uk-card-grid uk-card-grid--two"
                    role="radiogroup"
                    aria-label="Pumili ng bottom ni Chica"
                  >
                    {visibleChicaBottoms.map(item => (
                      <ProductCard
                        key={item.id}
                        item={item}
                        selected={!resolved.chica.isOnePiece && selection.chicaBottom === item.id}
                        onSelect={id => {
                          room.selectChicaBottom(id);
                          if (resolved.chica.isOnePiece) {
                            const fallbackTop =
                              visibleChicaTops.find(t => !t.isOnePiece) || CHICA_TOPS[0];
                            room.selectChicaTop(fallbackTop.id);
                          }
                        }}
                        aspectClass="is-portrait"
                        paletteMatch={matchesPalette(item)}
                      />
                    ))}
                  </div>
                </div>

                {/* Chica Shoes & Bag panel */}
                <div
                  id="uk-chica-panel-finalTouch"
                  role="tabpanel"
                  aria-labelledby="uk-chica-tab-finalTouch"
                  hidden={chicaActiveCategory !== 'finalTouch'}
                >
                  <div
                    className={`uk-card-grid ${visibleChicaFinalTouch.length <= 1 ? 'uk-card-grid--two' : 'uk-card-grid--tops'}`}
                    role="radiogroup"
                    aria-label="Pumili ng sapatos o bag ni Chica"
                  >
                    {visibleChicaFinalTouch.map(item => (
                      <ProductCard
                        key={item.id}
                        item={item}
                        selected={selection.chicaFinalTouch === item.id}
                        onSelect={room.selectChicaFinalTouch}
                        aspectClass="is-square"
                        paletteMatch={matchesPalette(item)}
                      />
                    ))}
                    <button
                      type="button"
                      role="radio"
                      aria-checked={selection.chicaFinalTouch === null}
                      className={`uk-item-card uk-item-card--simple${selection.chicaFinalTouch === null ? ' is-selected' : ''}`}
                      onClick={() => room.selectChicaFinalTouch(null)}
                    >
                      <span className="uk-item-media is-square uk-simple-surface">
                        <span className="uk-simple-symbol" aria-hidden="true">
                          —
                        </span>
                        <span className="uk-simple-label">Effortless lang</span>
                        <SelectionCheck selected={selection.chicaFinalTouch === null} />
                      </span>
                      <span className="uk-item-meta">
                        <span className="uk-item-name">Keep it simple</span>
                        <span className="uk-item-note">No extra shoes or bag.</span>
                        <span className="uk-item-state">
                          {selection.chicaFinalTouch === null ? 'Selected' : 'Piliin'}
                        </span>
                      </span>
                    </button>
                  </div>
                </div>

                <div className="uk-reaction-box">
                  <div className="uk-reaction-copy">
                    <span className="uk-reaction-label">
                      {resolved.chica.active
                        ? `${resolved.chica.top.name}, bagay na bagay!`
                        : 'Sabi ni Chico'}
                    </span>
                    <p>
                      {resolved.chica.active
                        ? resolved.chica.top.reaction
                        : 'Optional lang po ito! Pili ka ng top o dress para mabuo ang couple lookbook natin, o pindutin ang “Match kay Chico”.'}
                    </p>
                  </div>

                  <div className="uk-utility-actions">
                    <button
                      type="button"
                      className="uk-btn uk-btn--secondary"
                      onClick={room.matchChicaToChico}
                    >
                      Match kay Chico
                    </button>
                    <button
                      type="button"
                      className="uk-btn uk-btn--ghost-light"
                      onClick={room.surpriseChicaLook}
                    >
                      Surprise look
                    </button>
                  </div>
                </div>

                <div className="uk-stage-next">
                  <button
                    type="button"
                    className="uk-btn uk-btn--primary"
                    onClick={handleConfirmLook}
                    disabled={!selection.top}
                  >
                    Ito na ang look natin
                  </button>
                  <button
                    type="button"
                    className="uk-btn uk-btn--secondary"
                    onClick={handleSkipChica}
                    disabled={!selection.top}
                  >
                    Chico lang muna
                  </button>
                </div>
              </div>

              <div className="uk-atelier-preview">
                <LookboardPreview
                  selection={selection}
                  resolved={resolved}
                  subject="chica"
                  variant="studio"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Scene E — Couple (or Solo) Fashion Reveal */}
        <section
          id="lookbook"
          className="uk-section uk-section--parchment"
          aria-labelledby="lookbookTitle"
        >
          <div className="uk-shell">
            {isCouple ? (
              <div className="uk-couple-reveal">
                <div className="uk-section-head uk-couple-reveal-head">
                  <p className="uk-section-eyebrow">The couple reveal</p>
                  <h2 id="lookbookTitle" ref={lookbookHeadingRef} tabIndex={-1} className="uk-section-title">
                    Ready na po ang couple OOTD natin!
                  </h2>
                  <p className="uk-reveal-lead">
                    ASAWAAAA KOOOO! ITO NA POO YUNG MATCHING LOOK NATING DALAWAAAA! YUNG SUSUNOD NA
                    MAGKASAMA TAYO, IKAW NA POO ANG MAG-CHECK KUNG BAGAY BA SA&rsquo;KIN IN PERSON —
                    PERO SIGURADO AKONG IKAW ANG PINAKAMAGANDA. HSHSHSHHSSH!
                  </p>
                </div>

                <div className="uk-couple-boards">
                  <LookboardPreview
                    selection={selection}
                    resolved={resolved}
                    subject="chico"
                    variant="reveal"
                  />
                  <LookboardPreview
                    selection={selection}
                    resolved={resolved}
                    subject="chica"
                    variant="reveal"
                  />
                </div>

                <div className="uk-couple-summary-lists">
                  <div>
                    <h3>Chico</h3>
                    <ul className="uk-selected-list" aria-label="Mga napiling piraso ni Chico">
                      {chicoLookList.map(line => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3>Chica</h3>
                    <ul className="uk-selected-list" aria-label="Mga napiling piraso ni Chica">
                      {chicaLookList.map(line => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {resolved.palette ? (
                  <p className="uk-reveal-palette-note">
                    <span className="uk-swatch-row" aria-hidden="true">
                      {resolved.palette.colors.map(color => (
                        <span
                          key={color.label}
                          className="uk-swatch-dot"
                          style={{ backgroundColor: color.hex }}
                        />
                      ))}
                    </span>
                    Our palette: <strong>{resolved.palette.name}</strong>
                  </p>
                ) : null}

                <div className="uk-reveal-actions uk-reveal-actions--centered">
                  <button
                    type="button"
                    className="uk-btn uk-btn--secondary"
                    onClick={handleGoFitting}
                  >
                    Palitan ang kay Chico
                  </button>
                  <button
                    type="button"
                    className="uk-btn uk-btn--secondary"
                    onClick={handleGoChica}
                  >
                    Palitan ang kay Chica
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
            ) : (
              <div className="uk-reveal-spread">
                <div className="uk-reveal-board">
                  <LookboardPreview
                    selection={selection}
                    resolved={resolved}
                    subject="chico"
                    variant="reveal"
                  />
                </div>

                <div className="uk-reveal-copy">
                  <p className="uk-section-eyebrow">The reveal</p>
                  <h2 id="lookbookTitle" ref={lookbookHeadingRef} tabIndex={-1} className="uk-section-title">
                    Ready na po ang model mo!
                  </h2>
                  <p className="uk-reveal-lead">
                    ASAWAAAA KOOOO! ITO NA POO YUNG PINILI MONG LOOK PARA SA CHICOOO MOOOO! YUNG
                    SUSUNOD NA MAGKASAMA TAYO, IKAW NA POO ANG MAG-CHECK KUNG BAGAY BA SA&rsquo;KIN
                    IN PERSON. HSHSHSHHSSH!
                  </p>

                  {chicoLookList.length > 0 ? (
                    <ul className="uk-selected-list" aria-label="Mga napiling piraso">
                      {chicoLookList.map(line => (
                        <li key={line}>{line}</li>
                      ))}
                      {resolved.palette ? <li>Our palette: {resolved.palette.name}</li> : null}
                    </ul>
                  ) : null}

                  <div className="uk-reveal-actions">
                    <button
                      type="button"
                      className="uk-btn uk-btn--secondary"
                      onClick={handleGoFitting}
                    >
                      Balikan ang fitting room
                    </button>
                    <button
                      type="button"
                      className="uk-btn uk-btn--secondary"
                      onClick={handleGoChica}
                    >
                      I-style din si Chica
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
            )}
          </div>
        </section>

        {/* Scene F — Chica's Choice / Couple Keepsake Card */}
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

        {/* Scene G — Secret inside the pocket */}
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

      {mobileBarContext === 'chico' && selection.top ? (
        <div className="uk-mobile-bar" role="region" aria-label="Current outfit summary">
          <div className="uk-mobile-bar-text">
            <strong>Chico: {resolved.top?.name}</strong>
            <span>{resolved.bottom?.name}</span>
          </div>
          <button
            type="button"
            className="uk-btn uk-btn--primary uk-mobile-bar-btn"
            onClick={handleGoChica}
          >
            Si Chica →
          </button>
        </div>
      ) : mobileBarContext === 'chica' && resolved.chica.active ? (
        <div className="uk-mobile-bar" role="region" aria-label="Current Chica outfit summary">
          <div className="uk-mobile-bar-text">
            <strong>Chica: {resolved.chica.top?.name}</strong>
            <span>{resolved.chica.bottom ? resolved.chica.bottom.name : 'One-piece dress'}</span>
          </div>
          <button
            type="button"
            className="uk-btn uk-btn--primary uk-mobile-bar-btn"
            onClick={handleConfirmLook}
          >
            Reveal →
          </button>
        </div>
      ) : null}
    </div>
  );
}
