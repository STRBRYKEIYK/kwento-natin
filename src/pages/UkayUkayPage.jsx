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
  WIZARD_STEPS,
  WIZARD_STEP_BY_ID,
  filterByPalette,
} from '../ukay-ukay/wardrobeData.js';
import { useFittingRoom } from '../ukay-ukay/useFittingRoom.js';
import { useUkayUkayAudio } from '../ukay-ukay/useUkayUkayAudio.js';
import LookboardPreview from '../ukay-ukay/components/LookboardPreview.jsx';
import KeepsakeCard from '../ukay-ukay/components/KeepsakeCard.jsx';
import PocketLetter from '../ukay-ukay/components/PocketLetter.jsx';
import './UkayUkayPage.css';

const PROGRESS_STEPS = WIZARD_STEPS.filter(s => s.number > 0);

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
      className={`uk-item-card${selected ? ' is-selected' : ''}${paletteMatch ? ' is-palette-match' : ''}${item.isSquare ? ' is-square-media' : ''}`}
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

function MobileMiniBoard({ resolved, subject, activeCategory, onSelectCategory }) {
  const isChica = subject === 'chica';
  const top = isChica ? resolved.chica.top : resolved.top;
  const bottom = isChica ? resolved.chica.bottom : resolved.bottom;
  const finalTouch = isChica ? resolved.chica.finalTouch : resolved.finalTouch;
  const isOnePiece = isChica && resolved.chica.isOnePiece;

  const slots = [
    { id: 'top', label: isOnePiece ? 'Dress' : 'Top', item: top },
    ...(isOnePiece ? [] : [{ id: 'bottom', label: 'Bottom', item: bottom }]),
    { id: 'finalTouch', label: isChica ? 'Shoes' : 'Touch', item: finalTouch },
  ];

  const summary = top
    ? `${top.name}${bottom ? ` · ${bottom.name}` : ''}`
    : isChica
      ? 'Pili ng top o dress'
      : 'Pili muna ng top';

  return (
    <div
      className="uk-mobile-mini-board"
      role="region"
      aria-label={`${isChica ? "Chica's" : "Chico's"} selected outfit`}
    >
      <div className="uk-mini-slots">
        {slots.map(slot => (
          <button
            key={slot.id}
            type="button"
            className={`uk-mini-slot${activeCategory === slot.id ? ' is-active' : ''}${!slot.item ? ' is-empty' : ''}`}
            aria-label={`${slot.label}: ${slot.item ? slot.item.name : 'wala pa'}`}
            onClick={() => onSelectCategory(slot.id)}
          >
            {slot.item ? (
              <img
                src={slot.item.image}
                width={slot.item.width}
                height={slot.item.height}
                alt=""
                loading="lazy"
                decoding="async"
              />
            ) : (
              <span className="uk-mini-empty-mark" aria-hidden="true">
                +
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="uk-mini-summary">
        <span className="uk-mini-role">{isChica ? 'Para kay Chica' : 'Para kay Chico'}</span>
        <span className="uk-mini-text">{summary}</span>
      </div>
    </div>
  );
}

function MusicButton({ bgm, tone = 'light' }) {
  const label = bgm.playing ? 'I-pause ang tugtog' : 'I-play ang tugtog';
  return (
    <button
      type="button"
      className={`uk-bgm-btn uk-bgm-btn--${tone}${bgm.playing ? ' is-playing' : ''}${bgm.needsUnlock ? ' is-waiting' : ''}`}
      aria-label={label}
      aria-pressed={bgm.playing}
      onClick={bgm.toggle}
    >
      {bgm.playing ? (
        <span className="uk-bgm-bars" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      ) : (
        <span className="uk-bgm-icon" aria-hidden="true">
          ♪
        </span>
      )}
      <span className="uk-label-desktop uk-bgm-text">
        {bgm.playing ? 'Playing' : 'Play music'}
      </span>
    </button>
  );
}

export default function UkayUkayPage() {
  const room = useFittingRoom();
  const bgm = useUkayUkayAudio();
  const {
    step,
    goToStep,
    canVisitStep,
    selection,
    resolved,
    activeCategory,
    setActiveCategory,
    chicaActiveCategory,
    setChicaActiveCategory,
  } = room;

  const headingRef = useRef(null);
  const letterHeadingRef = useRef(null);
  const tabRefs = useRef({});
  const chicaTabRefs = useRef({});
  const hasMountedRef = useRef(false);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Ang Ukay-Ukay ni Chico • 11:11';
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const prevTheme = themeMeta?.getAttribute('content') || null;
    const prevBodyMargin = document.body.style.margin;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.margin = '0';
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    if (themeMeta) themeMeta.setAttribute('content', '#412B2D');
    return () => {
      document.title = prevTitle;
      document.body.style.margin = prevBodyMargin;
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      if (themeMeta && prevTheme !== null) themeMeta.setAttribute('content', prevTheme);
    };
  }, []);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    try {
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch {
      // Fallback for JSDOM or restricted environments.
    }
    requestAnimationFrame(() => {
      const target =
        step === 'pocket' && room.letterOpen
          ? letterHeadingRef.current || headingRef.current
          : headingRef.current || document.getElementById('keepsakeTitle');
      target?.focus?.({ preventScroll: true });
    });
  }, [step, room.letterOpen]);

  const handleAutoMatchFromPalette = useCallback(() => {
    if (!selection.palette) return;
    room.applyPalettePreset(selection.palette);
    goToStep('chico', { force: true });
  }, [room, selection.palette, goToStep]);

  const handleSkipPalette = useCallback(() => {
    room.selectPalette(null);
    goToStep('chico', { force: true });
  }, [room, goToStep]);

  const handleSkipChica = useCallback(() => {
    room.skipChicaLook();
    goToStep('reveal');
  }, [room, goToStep]);

  const handleOpenDirectLetter = useCallback(() => {
    room.openDirectLetter();
  }, [room]);

  const handleOpenPocket = useCallback(() => {
    room.openPocketLetter();
  }, [room]);

  const handleGoPocketClosed = useCallback(() => {
    goToStep('pocket', { force: true });
  }, [goToStep]);

  const handleReplay = useCallback(() => {
    room.replayAll();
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
  const currentStepMeta = WIZARD_STEP_BY_ID[step] || WIZARD_STEPS[0];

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
    const toggleAria = room.showAllClothes
      ? `${resolved.palette.name} lang`
      : 'Tingnan lahat ng damit';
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
          <span className="uk-filter-status-text">
            {room.showAllClothes ? (
              <>
                All clothes · <strong>{resolved.palette.name}</strong>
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
            aria-label={toggleAria}
            aria-pressed={room.showAllClothes}
            onClick={() => room.setShowAllClothes(prev => !prev)}
          >
            <span className="uk-label-desktop">{toggleAria}</span>
            <span className="uk-label-mobile">
              {room.showAllClothes ? 'Filter' : 'Lahat'}
            </span>
          </button>
          <button
            type="button"
            className="uk-filter-change-link"
            onClick={() => goToStep('palette')}
          >
            Palitan ang palette
          </button>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`uk-page${step === 'pocket' ? ' is-pocket-step' : ''}${step === 'invitation' ? ' is-invitation-step' : ' is-wizard-mode'}`}
      lang="tl"
    >
      <div className="uk-grain" aria-hidden="true" />

      <div className="uk-sr-only" aria-live="polite" aria-atomic="true">
        {room.announcement}
      </div>

      {step === 'invitation' ? (
        <header className="uk-hero" id="invitation">
          <div className="uk-shell">
            <nav className="uk-masthead" aria-label="Page navigation">
              <Link to={backHref} className="uk-back-link">
                <span aria-hidden="true">←</span>
                <span>Library</span>
              </Link>
              <div className="uk-masthead-right">
                <span className="uk-date-stamp">20 Dec · 11:11 PM</span>
                <MusicButton bgm={bgm} tone="dark" />
              </div>
            </nav>

            <div className="uk-hero-grid">
              <div className="uk-hero-copy">
                <p className="uk-hero-eyebrow">Official stylist session</p>
                <h1 className="uk-hero-title">
                  Ang Ukay-Ukay
                  <em>ni Chico.</em>
                </h1>
                <p className="uk-hero-lead">
                  ASAWAAAA KOOOO! MAY ISA PA POO AKONG FITTING SESSION PARA SA&rsquo;YOOO! PERO
                  NGAYONG GABI, IKAW NA POO ANG OFFICIAL STYLIST NATING DALAWAAAA!
                </p>
                <p className="uk-hero-sub">
                  Pili muna po tayo ng color palette (lalo na sa Wednesday movie date natin!), tapos
                  i-style mo si Chico at ang sarili mo — may munting surprise din sa pocket ko.
                </p>

                <div className="uk-hero-actions">
                  <button
                    type="button"
                    className="uk-btn uk-btn--gold"
                    onClick={() => goToStep('palette')}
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
      ) : (
        <>
          <header className="uk-wizard-header">
            <div className="uk-shell uk-wizard-header-inner">
              <div className="uk-wizard-topbar">
                <Link to={backHref} className="uk-wizard-back">
                  <span aria-hidden="true">←</span>
                  <span>Library</span>
                </Link>

                <div className="uk-wizard-status">
                  <span className="uk-wizard-brand">Ang Ukay-Ukay ni Chico · 11:11</span>
                  <span className="uk-wizard-step-label">
                    <span className="uk-wizard-step-long">
                      Step {currentStepMeta.number} of 6 · {currentStepMeta.label}
                    </span>
                    <span className="uk-wizard-step-short">
                      Step {currentStepMeta.number}/6
                    </span>
                    <span className="uk-wizard-step-tiny">
                      {currentStepMeta.number}/6
                    </span>
                  </span>
                </div>

                <div className="uk-wizard-topbar-actions">
                  <MusicButton bgm={bgm} tone={step === 'pocket' ? 'dark' : 'light'} />
                  {step !== 'pocket' ? (
                    <button
                      type="button"
                      className="uk-wizard-letter-btn"
                      aria-label="Basahin ang sulat"
                      onClick={handleOpenDirectLetter}
                    >
                      <span className="uk-label-desktop">Basahin ang sulat</span>
                      <span className="uk-label-mobile">Sulat</span>
                    </button>
                  ) : null}
                </div>
              </div>

              <nav aria-label="Wizard steps" className="uk-stepper-nav">
                <ol className="uk-stepper">
                  {PROGRESS_STEPS.map(s => {
                    const isCurrent = step === s.id;
                    const isDone = s.number < currentStepMeta.number;
                    const allowed = canVisitStep(s.id);
                    return (
                      <li key={s.id} className="uk-stepper-item">
                        <button
                          type="button"
                          className={`uk-step-pill${isCurrent ? ' is-current' : ''}${isDone ? ' is-done' : ''}`}
                          aria-current={isCurrent ? 'step' : undefined}
                          aria-label={`Step ${s.number}: ${s.label}`}
                          disabled={!allowed}
                          onClick={() => goToStep(s.id)}
                        >
                          <span className="uk-step-num" aria-hidden="true">
                            {isDone ? '✓' : s.number}
                          </span>
                          <span className="uk-step-text">{s.shortLabel}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </div>
          </header>

          <main className="uk-main uk-wizard-main">
            {/* Step 1 — Color Palette */}
            {step === 'palette' ? (
              <section
                key="palette"
                id="palette"
                className="uk-section uk-section--cream uk-wizard-step"
                aria-labelledby="paletteTitle"
              >
                <div className="uk-shell">
                  <div className="uk-section-head">
                    <p className="uk-section-eyebrow">Step 1 of 6 · Color palette</p>
                    <h1 id="paletteTitle" ref={headingRef} tabIndex={-1} className="uk-section-title">
                      Anong color palette natin, ASAWAAAA?
                    </h1>
                    <p className="uk-section-copy">
                      Pili muna po tayo ng color motif — lalo na sa Wednesday, Avengers: Doomsday
                      cinema date natin! HSHSHSHHSSH!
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
                            {palette.badge ? (
                              <span className="uk-palette-badge">{palette.badge}</span>
                            ) : null}
                            <span className="uk-palette-head">
                              <span className="uk-palette-name">{palette.name}</span>
                              <SelectionCheck selected={selected} />
                            </span>
                            <span className="uk-palette-colors">
                              {palette.colors.map(c => c.label).join(' · ')}
                            </span>
                            <span className="uk-palette-state">
                              {selected ? 'Selected' : 'Piliin'}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="uk-palette-meta-row">
                    {resolved.palette ? (
                      <p className="uk-palette-reaction" role="status">
                        &ldquo;{resolved.palette.note}&rdquo;
                      </p>
                    ) : (
                      <span className="uk-palette-reaction-placeholder">
                        Pumili ng motif sa itaas para ma-filter agad ang rack.
                      </span>
                    )}
                    <button
                      type="button"
                      className="uk-text-action uk-skip-palette-btn"
                      onClick={handleSkipPalette}
                    >
                      Skip palette muna
                    </button>
                  </div>

                  <div className="uk-wizard-nav-footer">
                    <button
                      type="button"
                      className="uk-btn uk-btn--ghost-light"
                      aria-label="Start"
                      onClick={() => goToStep('invitation')}
                    >
                      <span aria-hidden="true">←</span>
                      <span className="uk-label-desktop">Start</span>
                    </button>

                    <div className="uk-wizard-nav-primary">
                      <button
                        type="button"
                        className="uk-btn uk-btn--secondary"
                        aria-label="Sunod: Si Chico"
                        onClick={() => goToStep('chico')}
                      >
                        <span className="uk-label-desktop">Sunod: Si Chico</span>
                        <span className="uk-label-mobile">Sunod</span>
                        <span aria-hidden="true">→</span>
                      </button>
                      <button
                        type="button"
                        className="uk-btn uk-btn--primary"
                        aria-label="Auto-match our outfits"
                        onClick={handleAutoMatchFromPalette}
                        disabled={!selection.palette}
                      >
                        <span className="uk-label-desktop">Auto-match our outfits</span>
                        <span className="uk-label-mobile">Auto-match</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            ) : null}

            {/* Step 2 — Chico's Fitting Room */}
            {step === 'chico' ? (
              <section
                key="chico"
                id="fitting"
                className="uk-section uk-section--parchment uk-wizard-step"
                aria-labelledby="fittingTitle"
              >
                <div className="uk-shell">
                  <div className="uk-section-head">
                    <p className="uk-section-eyebrow">Step 2 of 6 · Para kay Chico</p>
                    <h1 id="fittingTitle" ref={headingRef} tabIndex={-1} className="uk-section-title">
                      Anong bagay kay Chico?
                    </h1>
                    <p className="uk-section-copy">
                      {resolved.palette
                        ? `Naka-filter na sa "${resolved.palette.name}" ang rack.`
                        : 'Pili ka po ng top at kumpletuhin natin ang look ni Chico!'}
                    </p>
                  </div>

                  <MobileMiniBoard
                    resolved={resolved}
                    subject="chico"
                    activeCategory={activeCategory}
                    onSelectCategory={setActiveCategory}
                  />

                  <div className="uk-atelier">
                    <div className="uk-atelier-controls">
                      <div className="uk-controls-toolbar">
                        <div
                          className="uk-tablist"
                          role="tablist"
                          aria-label="Mga kategorya ng damit ni Chico"
                        >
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
                        {renderFilterBar()}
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
                          className="uk-card-grid"
                          data-count={visibleTops.length}
                          role="radiogroup"
                          aria-label="Pumili ng top ni Chico"
                        >
                          {visibleTops.map(item => (
                            <ProductCard
                              key={item.id}
                              item={item}
                              selected={selection.top === item.id}
                              onSelect={room.selectTop}
                              aspectClass={item.isSquare ? 'is-square' : 'is-tall'}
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
                        <div
                          className="uk-card-grid"
                          data-count={visibleBottoms.length}
                          role="radiogroup"
                          aria-label="Pumili ng bottom ni Chico"
                        >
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
                          className="uk-card-grid"
                          data-count={visibleFootwear.length + 1}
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
                              : 'Walang maling choice po, ASAWAAAA. Pili ka muna ng top!'}
                          </p>
                        </div>

                        <div className="uk-utility-actions">
                          <button
                            type="button"
                            className="uk-btn uk-btn--secondary"
                            onClick={room.surpriseLook}
                          >
                            Surprise me
                          </button>
                          <button
                            type="button"
                            className="uk-btn uk-btn--ghost-light"
                            onClick={room.resetLook}
                          >
                            Reset look
                          </button>
                        </div>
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

                  <div className="uk-wizard-nav-footer">
                    <button
                      type="button"
                      className="uk-btn uk-btn--ghost-light"
                      aria-label="Color palette"
                      onClick={() => goToStep('palette')}
                    >
                      <span aria-hidden="true">←</span>
                      <span className="uk-label-desktop">Color palette</span>
                    </button>

                    <div className="uk-wizard-nav-primary">
                      <button
                        type="button"
                        className="uk-btn uk-btn--primary"
                        aria-label="Sunod: Si Chica"
                        onClick={() => goToStep('chica')}
                      >
                        <span className="uk-label-desktop">Sunod: Si Chica</span>
                        <span className="uk-label-mobile">Si Chica</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            ) : null}

            {/* Step 3 — Chica's Own Fitting Room */}
            {step === 'chica' ? (
              <section
                key="chica"
                id="chica-fitting"
                className="uk-section uk-section--cream uk-wizard-step"
                aria-labelledby="chicaTitle"
              >
                <div className="uk-shell">
                  <div className="uk-section-head">
                    <p className="uk-section-eyebrow">Step 3 of 6 · Para kay Chica</p>
                    <h1 id="chicaTitle" ref={headingRef} tabIndex={-1} className="uk-section-title">
                      Ikaw naman, ASAWAAAA!
                    </h1>
                    <p className="uk-section-copy">
                      Piliin din natin ang look ng magandang stylist ko!
                    </p>
                  </div>

                  <MobileMiniBoard
                    resolved={resolved}
                    subject="chica"
                    activeCategory={chicaActiveCategory}
                    onSelectCategory={setChicaActiveCategory}
                  />

                  <div className="uk-atelier">
                    <div className="uk-atelier-controls">
                      <div className="uk-controls-toolbar">
                        <div
                          className="uk-tablist"
                          role="tablist"
                          aria-label="Mga kategorya ng damit ni Chica"
                        >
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
                        {renderFilterBar()}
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
                          className="uk-card-grid"
                          data-count={visibleChicaTops.length}
                          role="radiogroup"
                          aria-label="Pumili ng top o dress ni Chica"
                        >
                          {visibleChicaTops.map(item => (
                            <ProductCard
                              key={item.id}
                              item={item}
                              selected={selection.chicaTop === item.id}
                              onSelect={room.selectChicaTop}
                              aspectClass="is-square"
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
                              Hindi na kailangan ng bottom para sa {resolved.chica.top?.name} — pwede
                              ka nang dumiretso sa Shoes &amp; Bag!
                            </p>
                          </div>
                        ) : null}
                        <div
                          className="uk-card-grid"
                          data-count={visibleChicaBottoms.length}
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
                              aspectClass="is-portrait-tall"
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
                          className="uk-card-grid"
                          data-count={visibleChicaFinalTouch.length + 1}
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
                              : 'Optional lang po ito! Pili ka ng top o dress o pindutin ang “Match kay Chico”.'}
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

                  <div className="uk-wizard-nav-footer">
                    <button
                      type="button"
                      className="uk-btn uk-btn--ghost-light"
                      aria-label="Kay Chico"
                      onClick={() => goToStep('chico')}
                    >
                      <span aria-hidden="true">←</span>
                      <span className="uk-label-desktop">Kay Chico</span>
                    </button>

                    <div className="uk-wizard-nav-primary">
                      <button
                        type="button"
                        className="uk-btn uk-btn--secondary"
                        aria-label="Chico lang muna"
                        onClick={handleSkipChica}
                        disabled={!selection.top}
                      >
                        <span className="uk-label-desktop">Chico lang muna</span>
                        <span className="uk-label-mobile">Chico lang</span>
                      </button>
                      <button
                        type="button"
                        className="uk-btn uk-btn--primary"
                        aria-label="Ito na ang look natin"
                        onClick={() => goToStep('reveal')}
                        disabled={!selection.top}
                      >
                        <span className="uk-label-desktop">Ito na ang look natin</span>
                        <span className="uk-label-mobile">Ito na</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            ) : null}

            {/* Step 4 — Couple (or Solo) Fashion Reveal */}
            {step === 'reveal' ? (
              <section
                key="reveal"
                id="lookbook"
                className="uk-section uk-section--parchment uk-wizard-step"
                aria-labelledby="lookbookTitle"
              >
                <div className="uk-shell">
                  {isCouple ? (
                    <div className="uk-couple-reveal">
                      <div className="uk-section-head uk-couple-reveal-head">
                        <p className="uk-section-eyebrow">Step 4 of 6 · The couple reveal</p>
                        <h1
                          id="lookbookTitle"
                          ref={headingRef}
                          tabIndex={-1}
                          className="uk-section-title"
                        >
                          Ready na po ang couple OOTD natin!
                        </h1>
                        <p className="uk-reveal-lead">
                          ASAWAAAA KOOOO! ITO NA POO YUNG MATCHING LOOK NATING DALAWAAAA!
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

                      <div className="uk-wizard-nav-footer">
                        <button
                          type="button"
                          className="uk-btn uk-btn--ghost-light"
                          aria-label="Kay Chica"
                          onClick={() => goToStep('chica')}
                        >
                          <span aria-hidden="true">←</span>
                          <span className="uk-label-desktop">Kay Chica</span>
                        </button>

                        <div className="uk-wizard-nav-primary">
                          <button
                            type="button"
                            className="uk-btn uk-btn--secondary uk-hide-mobile"
                            onClick={() => goToStep('chico')}
                          >
                            Palitan ang kay Chico
                          </button>
                          <button
                            type="button"
                            className="uk-text-action"
                            aria-label="Buksan ang pocket surprise"
                            onClick={handleOpenPocket}
                          >
                            <span className="uk-label-desktop">Buksan ang pocket surprise</span>
                            <span className="uk-label-mobile">Pocket</span>
                            <span aria-hidden="true">→</span>
                          </button>
                          <button
                            type="button"
                            className="uk-btn uk-btn--primary"
                            aria-label="Gumawa ng lookbook card"
                            onClick={() => goToStep('keepsake')}
                            disabled={!selection.top}
                          >
                            <span className="uk-label-desktop">Gumawa ng lookbook card</span>
                            <span className="uk-label-mobile">Lookbook</span>
                            <span aria-hidden="true">→</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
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
                          <p className="uk-section-eyebrow">Step 4 of 6 · The reveal</p>
                          <h1
                            id="lookbookTitle"
                            ref={headingRef}
                            tabIndex={-1}
                            className="uk-section-title"
                          >
                            Ready na po ang model mo!
                          </h1>
                          <p className="uk-reveal-lead">
                            ASAWAAAA KOOOO! ITO NA POO YUNG PINILI MONG LOOK PARA SA CHICOOO MOOOO!
                          </p>
                          {resolved.palette ? (
                            <p className="uk-reveal-palette-note uk-reveal-palette-note--left">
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
                        </div>
                      </div>

                      <div className="uk-wizard-nav-footer">
                        <button
                          type="button"
                          className="uk-btn uk-btn--ghost-light"
                          aria-label="Kay Chico"
                          onClick={() => goToStep('chico')}
                        >
                          <span aria-hidden="true">←</span>
                          <span className="uk-label-desktop">Kay Chico</span>
                        </button>

                        <div className="uk-wizard-nav-primary">
                          <button
                            type="button"
                            className="uk-btn uk-btn--secondary uk-hide-mobile"
                            onClick={() => goToStep('chica')}
                          >
                            I-style din si Chica
                          </button>
                          <button
                            type="button"
                            className="uk-text-action"
                            aria-label="Buksan ang pocket surprise"
                            onClick={handleOpenPocket}
                          >
                            <span className="uk-label-desktop">Buksan ang pocket surprise</span>
                            <span className="uk-label-mobile">Pocket</span>
                            <span aria-hidden="true">→</span>
                          </button>
                          <button
                            type="button"
                            className="uk-btn uk-btn--primary"
                            aria-label="Gumawa ng lookbook card"
                            onClick={() => goToStep('keepsake')}
                            disabled={!selection.top}
                          >
                            <span className="uk-label-desktop">Gumawa ng lookbook card</span>
                            <span className="uk-label-mobile">Lookbook</span>
                            <span aria-hidden="true">→</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </section>
            ) : null}

            {/* Step 5 — Keepsake Card */}
            {step === 'keepsake' ? (
              <section
                key="keepsake"
                id="keepsake"
                className="uk-section uk-section--cream uk-wizard-step"
                aria-labelledby="keepsakeTitle"
              >
                <div className="uk-shell">
                  <KeepsakeCard
                    resolved={resolved}
                    exportState={room.exportState}
                    onGenerate={room.generateKeepsake}
                    onOpenPocket={handleGoPocketClosed}
                    tagOpen={room.tagOpen}
                    onToggleTag={room.toggleTag}
                    theme={room.keepsakeTheme}
                    onThemeChange={room.setKeepsakeTheme}
                    caption={room.keepsakeCaption}
                    onCaptionChange={room.setKeepsakeCaption}
                  />

                  <div className="uk-wizard-nav-footer">
                    <button
                      type="button"
                      className="uk-btn uk-btn--ghost-light"
                      aria-label="Balikan ang reveal"
                      onClick={() => goToStep('reveal')}
                    >
                      <span aria-hidden="true">←</span>
                      <span className="uk-label-desktop">Balikan ang reveal</span>
                    </button>

                    <div className="uk-wizard-nav-primary">
                      <button
                        type="button"
                        className="uk-btn uk-btn--primary"
                        aria-label="Sunod: Pocket surprise"
                        onClick={handleGoPocketClosed}
                      >
                        <span className="uk-label-desktop">Sunod: Pocket surprise</span>
                        <span className="uk-label-mobile">Pocket surprise</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            ) : null}

            {/* Step 6 — Secret inside the pocket */}
            {step === 'pocket' ? (
              <section
                key="pocket"
                id="pocket"
                className="uk-section uk-section--pocket uk-wizard-step"
                aria-label="Secret pocket letter"
              >
                <div className="uk-shell">
                  <PocketLetter
                    resolved={resolved}
                    letterOpen={room.letterOpen}
                    letterHeadingRef={letterHeadingRef}
                    onOpenLetter={handleOpenPocket}
                    onBackToLook={() => goToStep('reveal')}
                    onReplay={handleReplay}
                  />
                  <Link to="/doomsday-clock/" className="uk-btn uk-btn--primary">Handa na ang outfit? Tingnan ang countdown</Link>
                  <Link to="/doomsday-secret/" className="uk-btn uk-btn--secondary">May Idadagdag na Surprise</Link>
                </div>
              </section>
            ) : null}
          </main>
        </>
      )}
    </div>
  );
}
