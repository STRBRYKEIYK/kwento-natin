import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from './libraryData.js';
import { calendarDaysUntil, manilaToday } from '../../functions/src/shared/calendar-state.js';
import {
  CINEMA_FORMATS,
  DOOMSDAY_API_PATH,
  DOOMSDAY_CALENDAR_ID,
  DOOMSDAY_MEDIA,
  formatBookingSummary,
  formatIsoLong,
  formatIsoShort,
  isUnavailableDate,
  MOVIE_META,
  parseTimeParts,
  SEAT_PRESETS,
  SEAT_ZONES,
  SHOWTIME_PRESETS,
  SM_BRANCHES,
  SM_CINEMA_URL,
  upcomingDates,
} from '../doomsday/branches.js';
import { InviteGate } from '../doomsday/components/InviteGate.jsx';
import { TicketPreview } from '../doomsday/components/TicketPreview.jsx';
import { SeatZonePreview } from '../doomsday/components/SeatZonePreview.jsx';
import '../styles/doomsday-type.css';
import './DoomsdayDatePage.css';

const HOURS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
const MINUTES = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];

const WIZARD_STEPS = [
  { id: 1, label: '1 · Location' },
  { id: 2, label: '2 · Date & Time' },
  { id: 3, label: '3 · Seats' },
  { id: 4, label: '4 · Lock In' },
];

function countdownLabel(iso) {
  const days = calendarDaysUntil(iso);
  if (!Number.isFinite(days)) return '';
  if (days === 0) return 'NGAYON NA ANG MOVIE DATE NATIN!';
  if (days === 1) return 'BUKAS NA ANG MOVIE DATE NATIN!';
  if (days > 1) return `${days} ARAW NA LANG`;
  return 'NAKALIPAS NA · PWEDE PANG PALITAN';
}

export default function DoomsdayDatePage() {
  const backHref = libraryHref('/doomsday-date');
  const todayIso = useMemo(() => manilaToday(), []);
  const dateChips = useMemo(() => upcomingDates(todayIso, 14), [todayIso]);

  const [stage, setStage] = useState('invite'); // 'invite' | 'scheduler' | 'locked'
  const [step, setStep] = useState(1);
  const [savedBooking, setSavedBooking] = useState(null);
  const [lastSubmitMeta, setLastSubmitMeta] = useState(null);

  const [branchGroup, setBranchGroup] = useState('rizal');
  const [branchSearch, setBranchSearch] = useState('');
  const [selectedBranchId, setSelectedBranchId] = useState('sm-marikina');
  const [customBranchName, setCustomBranchName] = useState('');
  const [customArea, setCustomArea] = useState('');

  const [format, setFormat] = useState("Director's Club");
  const [cinemaScreen, setCinemaScreen] = useState('');
  const [date, setDate] = useState(
    () =>
      dateChips.find((d, idx) => idx >= 2 && !d.unavailable)?.iso ||
      dateChips.find((d) => !d.unavailable)?.iso ||
      todayIso,
  );
  const [time, setTime] = useState('6:30 PM');
  const [showExactTime, setShowExactTime] = useState(false);
  const [seats, setSeats] = useState('');
  const [seatZone, setSeatZone] = useState('back');
  const [note, setNote] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [branchCopied, setBranchCopied] = useState(false);
  const [summaryCopied, setSummaryCopied] = useState(false);

  const seatsInputRef = useRef(null);
  const customBranchRef = useRef(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = MOVIE_META.documentTitle;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const prevTheme = themeMeta?.getAttribute('content');
    if (themeMeta) themeMeta.setAttribute('content', MOVIE_META.themeColor);

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(DOOMSDAY_API_PATH, { headers: { Accept: 'application/json' } });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data?.ok && data.booking) {
          applyBookingToForm(data.booking);
          setSavedBooking(data.booking);
          setStage('locked');
        }
      } catch {
        // Keep invite gate interactive when offline
      }
    })();

    return () => {
      cancelled = true;
      document.title = prevTitle;
      if (themeMeta && prevTheme) themeMeta.setAttribute('content', prevTheme);
    };
  }, []);

  function applyBookingToForm(b) {
    if (!b) return;
    const matched = SM_BRANCHES.find((item) => item.id === b.branchId);
    if (matched) {
      setSelectedBranchId(matched.id);
      setBranchGroup(matched.group);
    } else {
      setSelectedBranchId('custom');
      setBranchGroup('custom');
      setCustomBranchName(b.branchName || '');
      setCustomArea(b.area || '');
    }
    if (b.format) setFormat(b.format);
    setCinemaScreen(b.cinemaScreen || '');
    if (b.date) setDate(b.date);
    if (b.time) {
      setTime(b.time);
      if (!SHOWTIME_PRESETS.includes(b.time)) setShowExactTime(true);
    }
    setSeats(b.seats || '');
    if (b.seatZone) setSeatZone(b.seatZone);
    setNote(b.note || '');
  }

  const selectedBranch = useMemo(
    () => SM_BRANCHES.find((b) => b.id === selectedBranchId) || null,
    [selectedBranchId],
  );

  const activeBranchName =
    selectedBranchId === 'custom' ? customBranchName.trim() : selectedBranch?.name || '';
  const activeArea =
    selectedBranchId === 'custom' ? customArea.trim() : selectedBranch?.area || '';

  const filteredBranches = useMemo(() => {
    const q = branchSearch.trim().toLowerCase();
    return SM_BRANCHES.filter((b) => {
      if (!q && branchGroup === 'rizal' && b.group !== 'rizal') return false;
      if (!q && branchGroup === 'metro' && b.group !== 'metro') return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.area.toLowerCase().includes(q) ||
        (b.badge || '').toLowerCase().includes(q)
      );
    });
  }, [branchGroup, branchSearch]);

  const timeParts = useMemo(() => parseTimeParts(time), [time]);
  const minuteOptions = useMemo(() => {
    if (MINUTES.includes(timeParts.minute)) return MINUTES;
    return [...MINUTES, timeParts.minute].sort();
  }, [timeParts.minute]);

  function updateTimePart(part, value) {
    const next = { ...timeParts, [part]: value };
    setTime(`${next.hour}:${next.minute} ${next.period}`);
  }

  async function handleCopyBranch() {
    const text = activeBranchName || 'SM Cinema';
    try {
      await navigator.clipboard?.writeText(text);
      setBranchCopied(true);
      setTimeout(() => setBranchCopied(false), 2200);
    } catch {
      setBranchCopied(false);
    }
  }

  async function handleCopySummary() {
    if (!savedBooking) return;
    try {
      await navigator.clipboard?.writeText(formatBookingSummary(savedBooking));
      setSummaryCopied(true);
      setTimeout(() => setSummaryCopied(false), 2400);
    } catch {
      setSummaryCopied(false);
    }
  }

  function scrollTopSmooth() {
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  }

  function validateStep1() {
    if (!activeBranchName || activeBranchName.length < 2) {
      setErrorMsg('Pumili o ilagay muna ang SM Cinema branch natin, Asawaaaa.');
      customBranchRef.current?.focus();
      return false;
    }
    setErrorMsg('');
    return true;
  }

  function validateStep2() {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setErrorMsg('Pumili ng valid na petsa para sa movie date natin.');
      return false;
    }
    if (isUnavailableDate(date)) {
      setErrorMsg('Hindi available ang December 24–27, Asawaaaa — pumili tayo ng ibang petsa bago o pagkatapos nito ❤️');
      return false;
    }
    if (!/^(1[0-2]|0?[1-9]):[0-5]\d\s*(AM|PM)$/i.test(time.trim())) {
      setErrorMsg('Pumili ng valid na showtime (halimbawa: 6:30 PM).');
      return false;
    }
    setErrorMsg('');
    return true;
  }

  function validateStep3() {
    if (!seats.trim()) {
      setErrorMsg('Ilagay muna ang napiling upuan (ex. E-8 & E-7, o “Likod / Dulo basta magkatabi”).');
      seatsInputRef.current?.focus();
      return false;
    }
    setErrorMsg('');
    return true;
  }

  function goToStep(target) {
    if (target === step) return;
    if (target > 1 && !validateStep1()) return;
    if (target > 2 && !validateStep2()) return;
    if (target > 3 && !validateStep3()) return;
    setErrorMsg('');
    setStep(target);
    scrollTopSmooth();
  }

  function handleEditSaved() {
    if (savedBooking) applyBookingToForm(savedBooking);
    setErrorMsg('');
    setStage('scheduler');
    setStep(1);
    scrollTopSmooth();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateStep1()) {
      setStep(1);
      return;
    }
    if (!validateStep2()) {
      setStep(2);
      return;
    }
    if (!validateStep3()) {
      setStep(3);
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const payload = {
        branchId: selectedBranch ? selectedBranch.id : 'custom',
        branchName: activeBranchName,
        area: activeArea,
        ...(selectedBranch?.address ? { address: selectedBranch.address } : {}),
        ...(selectedBranch?.lat != null ? { lat: selectedBranch.lat, lng: selectedBranch.lng } : {}),
        format,
        cinemaScreen: cinemaScreen.trim(),
        date,
        time: time.trim(),
        seats: seats.trim(),
        seatZone,
        note: note.trim(),
      };

      const res = await fetch(DOOMSDAY_API_PATH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok || !data.booking) {
        if (data?.why === 'date_unavailable') {
          setErrorMsg('Hindi available ang December 24–27, Asawaaaa — pumili tayo ng ibang petsa bago o pagkatapos nito ❤️');
          setStep(2);
          return;
        }
        setErrorMsg('Hindi pa na-save — paki-check lang ang branch, petsa, oras, at upuan tapos subukan ulit.');
        return;
      }

      setSavedBooking(data.booking);
      setLastSubmitMeta({
        calendarSynced: Boolean(data.calendarSynced),
        notified: Boolean(data.notified),
        updated: Boolean(data.updated),
      });
      setStage('locked');
      scrollTopSmooth();
    } catch {
      setErrorMsg('Nagka-problema sa pag-save ngayon. Pwede mo pa ring i-copy ang napili mo o subukan ulit.');
    } finally {
      setSubmitting(false);
    }
  }

  if (stage === 'invite') {
    return (
      <InviteGate
        backHref={backHref}
        hasSavedBooking={Boolean(savedBooking)}
        onViewSaved={() => setStage('locked')}
        onAccept={() => {
          setErrorMsg('');
          setStage('scheduler');
          setStep(1);
          scrollTopSmooth();
        }}
      />
    );
  }

  return (
    <div className="dm-page">
      <div
        className="dm-backdrop-layer"
        aria-hidden="true"
        style={{ backgroundImage: `url(${DOOMSDAY_MEDIA.backdrop})` }}
      />
      <div className="dm-spotlight" aria-hidden="true" />

      <header className="dm-topbar">
        <Link className="dm-back-link" to={backHref}>
          ← Balik sa Library
        </Link>
        <span className="dm-edition-pill">{MOVIE_META.edition}</span>
        <button
          type="button"
          className="dm-memory-link dm-replay-btn"
          onClick={() => {
            setErrorMsg('');
            setStage('invite');
            scrollTopSmooth();
          }}
        >
          Balikan ang Invitation
        </button>
      </header>

      {stage === 'locked' && savedBooking ? (
        <main className="dm-locked-shell">
          <section className="dm-locked-section" aria-live="polite">
            <div className="dm-locked-hero">
              <div className="dm-locked-poster">
                <img
                  src={DOOMSDAY_MEDIA.officialPoster}
                  alt="Avengers: Doomsday official theatrical poster"
                  className="dm-poster-img"
                />
              </div>
              <div className="dm-locked-header">
                <div>
                  <span className="dm-locked-badge">
                    {lastSubmitMeta?.updated
                      ? 'NA-UPDATE NA ANG MOVIE DATE NATIN!'
                      : 'LOCKED IN NA ANG MOVIE DATE NATIN!'}
                  </span>
                  <h1 className="dm-locked-title">AVENGERS: DOOMSDAY</h1>
                  <p className="dm-locked-when">
                    {savedBooking.branchName} · {formatIsoLong(savedBooking.date)} · {savedBooking.time} ·{' '}
                    {savedBooking.format}
                    {savedBooking.cinemaScreen ? ` (${savedBooking.cinemaScreen})` : ''}
                  </p>
                </div>
                {countdownLabel(savedBooking.date) && (
                  <span className="dm-countdown-chip">{countdownLabel(savedBooking.date)}</span>
                )}
              </div>
            </div>

            <TicketPreview
              branchName={savedBooking.branchName}
              area={savedBooking.area}
              format={savedBooking.format}
              cinemaScreen={savedBooking.cinemaScreen}
              date={savedBooking.date}
              time={savedBooking.time}
              seats={savedBooking.seats}
              locked
            />

            {savedBooking.note && (
              <p className="dm-locked-note">
                <strong>Note ni Chica:</strong> “{savedBooking.note}”
              </p>
            )}

            <div className="dm-sync-pills">
              <span className="dm-sync-pill">✓ Naka-save sa Website</span>
              <span className="dm-sync-pill">✓ Nasa Shared Date Calendar</span>
              <span className="dm-sync-pill">
                {lastSubmitMeta
                  ? lastSubmitMeta.notified
                    ? '✓ Na-notify na si Chico sa Telegram'
                    : '✓ Handa nang i-book ni Chico'
                  : '✓ Saved sa Cloud'}
              </span>
            </div>

            <div className="dm-locked-actions">
              <Link className="dm-btn dm-btn-gold" to="/doomsday-clock/">Tingnan ang Doomsday Clock</Link>
              <Link className="dm-btn dm-btn-ghost" to="/doomsday-secret/">May Munting Surprise</Link>
              <a
                className="dm-btn dm-btn-gold"
                href={`/date/api/cal?id=${DOOMSDAY_CALENDAR_ID}&f=google`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Add to Google Calendar ↗
              </a>
              <a
                className="dm-btn dm-btn-ghost"
                href={`/date/?open=dates&id=${DOOMSDAY_CALENDAR_ID}`}
              >
                Tingnan sa Date Calendar
              </a>
              <button type="button" className="dm-btn dm-btn-ghost" onClick={handleCopySummary}>
                {summaryCopied ? '✓ Na-copy na para kay Chico!' : 'Copy Summary para kay Chico'}
              </button>
              <button type="button" className="dm-btn dm-btn-subtle" onClick={handleEditSaved}>
                I-edit / Palitan ang Napili
              </button>
            </div>

            <div className="dm-locked-marquee" aria-hidden="true">
              <img src={DOOMSDAY_MEDIA.marquee} alt="" />
              <span>Sa tabi ko palagi, Asawaaaa. See you sa sinehan! ❤️</span>
            </div>
          </section>
        </main>
      ) : (
        <main className="dm-scheduler-shell">
          <div className="dm-mobile-poster-bar">
            <img
              src={DOOMSDAY_MEDIA.officialPoster}
              alt="Avengers: Doomsday official theatrical poster"
              className="dm-mobile-poster-thumb"
            />
            <div className="dm-mobile-poster-meta">
              <span className="dm-mobile-poster-tag">NOW SHOWING · SM CINEMA</span>
              <strong>Avengers: Doomsday</strong>
              <span>PG · Dec 16, 2026 · Director&apos;s Club &amp; IMAX</span>
            </div>
          </div>

          <div className="dm-scheduler-head">
            <p className="dm-kicker">
              AVENGERS: DOOMSDAY · STEP {step} OF {WIZARD_STEPS.length}
            </p>
            <h1 className="dm-title">Movie Date Wizard ❤️</h1>
          </div>

          <div className="dm-wizard-progress" aria-hidden="true">
            <div className="dm-wizard-progress-fill" style={{ width: `${(step / WIZARD_STEPS.length) * 100}%` }} />
          </div>

          <nav className="dm-stepper dm-stepper-4" aria-label="Mga hakbang sa pagpili ng movie date">
            {WIZARD_STEPS.map((s) => {
              const isCurrent = step === s.id;
              const isDone = step > s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`dm-step-tab${isCurrent ? ' is-current' : ''}${isDone ? ' is-done' : ''}`}
                  onClick={() => goToStep(s.id)}
                >
                  {isDone ? `✓ ${s.label}` : s.label}
                </button>
              );
            })}
          </nav>

          {step > 1 && (
            <div className="dm-mobile-summary" aria-label="Buod ng napili">
              <span>{activeBranchName || 'SM Cinema'}</span>
              <span>·</span>
              <span>{format}</span>
              {step > 2 && (
                <>
                  <span>·</span>
                  <span>{formatIsoShort(date)}</span>
                  <span>·</span>
                  <span>{time}</span>
                </>
              )}
              {step > 3 && seats.trim() && (
                <>
                  <span>·</span>
                  <span>{seats.trim()}</span>
                </>
              )}
            </div>
          )}

          <div className="dm-split-layout">
            <form className="dm-flow-col" onSubmit={handleSubmit} noValidate>
              {step === 1 && (
                <section key="step-1" className="dm-step-card dm-wizard-pane">
                  <div className="dm-step-intro">
                    <h2>Saan tayo manonood?</h2>
                    <p>Pumili ng SM Cinema branch at format na komportable para sa’yo.</p>
                  </div>

                  <div className="dm-branch-controls">
                    <div className="dm-filter-pills" role="tablist" aria-label="Filter ng SM Cinema branches">
                      {[
                        { id: 'rizal', label: 'Malapit sa Rizal' },
                        { id: 'metro', label: 'Metro Manila' },
                        { id: 'all', label: 'Lahat' },
                        { id: 'custom', label: 'Ibang SM Branch' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={branchGroup === tab.id}
                          className={`dm-pill${branchGroup === tab.id ? ' is-active' : ''}`}
                          onClick={() => {
                            setBranchGroup(tab.id);
                            setErrorMsg('');
                            if (tab.id === 'custom') setSelectedBranchId('custom');
                            else if (selectedBranchId === 'custom') {
                              const first = SM_BRANCHES.find((b) =>
                                tab.id === 'all' ? true : b.group === tab.id,
                              );
                              if (first) setSelectedBranchId(first.id);
                            }
                          }}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {branchGroup !== 'custom' && (
                      <label className="dm-search-wrap">
                        <span className="dm-sr-only">Maghanap ng SM Cinema branch</span>
                        <input
                          type="search"
                          className="dm-input"
                          placeholder="Maghanap ng branch (hal. Marikina, Masinag, S Maison, MOA)..."
                          value={branchSearch}
                          onChange={(e) => setBranchSearch(e.target.value)}
                        />
                      </label>
                    )}
                  </div>

                  {branchGroup !== 'custom' ? (
                    <div className="dm-branch-grid">
                      {filteredBranches.map((branch) => {
                        const active = selectedBranchId === branch.id;
                        return (
                          <button
                            key={branch.id}
                            type="button"
                            aria-pressed={active}
                            className={`dm-branch-card${active ? ' is-active' : ''}`}
                            onClick={() => {
                              setSelectedBranchId(branch.id);
                              setErrorMsg('');
                            }}
                          >
                            <div className="dm-branch-top">
                              <span className="dm-branch-name">{branch.name}</span>
                              {active && <span className="dm-check-dot" aria-hidden="true">✓</span>}
                            </div>
                            <span className="dm-branch-area">{branch.area}</span>
                            {branch.badge && <span className="dm-branch-badge">{branch.badge}</span>}
                          </button>
                        );
                      })}
                      {filteredBranches.length === 0 && (
                        <div className="dm-empty-branches">
                          Walang nahanap para sa “{branchSearch}”.{' '}
                          <button
                            type="button"
                            className="dm-inline-link"
                            onClick={() => {
                              setBranchGroup('custom');
                              setSelectedBranchId('custom');
                              setCustomBranchName(branchSearch);
                            }}
                          >
                            Ilagay bilang Ibang SM Branch
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="dm-two-col">
                      <label className="dm-field">
                        <span>Pangalan ng SM Cinema Branch *</span>
                        <input
                          ref={customBranchRef}
                          type="text"
                          className="dm-input"
                          placeholder="Hal. SM City Clark / SM City Bacoor"
                          value={customBranchName}
                          onChange={(e) => setCustomBranchName(e.target.value)}
                          maxLength={120}
                        />
                      </label>
                      <label className="dm-field">
                        <span>Area / City (Optional)</span>
                        <input
                          type="text"
                          className="dm-input"
                          placeholder="Hal. Pampanga / Cavite"
                          value={customArea}
                          onChange={(e) => setCustomArea(e.target.value)}
                          maxLength={80}
                        />
                      </label>
                    </div>
                  )}

                  <div className="dm-subblock">
                    <span className="dm-field-label">Format ng Sinehan</span>
                    <div className="dm-format-chips">
                      {CINEMA_FORMATS.map((f) => {
                        const active = format === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            aria-pressed={active}
                            className={`dm-pill${active ? ' is-active' : ''}`}
                            onClick={() => setFormat(f.id)}
                          >
                            {f.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="dm-error-banner" role="alert">
                      {errorMsg}
                    </div>
                  )}

                  <div className="dm-step-nav">
                    <button
                      type="button"
                      className="dm-btn dm-btn-gold dm-btn-next"
                      onClick={() => goToStep(2)}
                    >
                      Next: Date &amp; Time →
                    </button>
                  </div>
                </section>
              )}

              {step === 2 && (
                <section key="step-2" className="dm-step-card dm-wizard-pane">
                  <div className="dm-step-intro">
                    <h2>Kailan at anong oras?</h2>
                    <p>
                      Silipin muna ang live showtimes sa SM Cinema, tapos piliin dito ang petsa at
                      oras na gusto mo.
                    </p>
                  </div>

                  <div className="dm-bridge-compact">
                    <div className="dm-bridge-info">
                      <span className="dm-bridge-label">Live check para sa:</span>
                      <strong>
                        {activeBranchName} · {format}
                      </strong>
                    </div>
                    <div className="dm-bridge-actions">
                      <button type="button" className="dm-copy-mini" onClick={handleCopyBranch}>
                        {branchCopied ? '✓ Na-copy' : 'Copy Branch'}
                      </button>
                      <a
                        className="dm-btn dm-btn-gold dm-btn-sm"
                        href={SM_CINEMA_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Buksan ang Live SM Cinema ↗
                      </a>
                    </div>
                  </div>

                  <div className="dm-subblock">
                    <span className="dm-field-label">Petsa ng Movie Date *</span>
                    <div className="dm-date-strip">
                      {dateChips.map((d) => {
                        const active = !d.unavailable && date === d.iso;
                        return (
                          <button
                            key={d.iso}
                            type="button"
                            disabled={d.unavailable}
                            aria-disabled={d.unavailable}
                            aria-pressed={active}
                            className={`dm-date-chip${active ? ' is-active' : ''}${d.unavailable ? ' is-unavailable' : ''}`}
                            onClick={() => {
                              if (d.unavailable) return;
                              setDate(d.iso);
                              setErrorMsg('');
                            }}
                          >
                            <span className="dm-date-tag">{d.unavailable ? 'Unavailable' : d.tag}</span>
                            <strong>{d.short}</strong>
                          </button>
                        );
                      })}
                    </div>
                    <p className="dm-date-hint">
                      Paalala: Hindi available ang Dec 24–27 — pili tayo bago o pagkatapos nito ❤️
                    </p>
                    <label className="dm-field dm-inline-date">
                      <span>O pumili ng ibang petsa:</span>
                      <input
                        type="date"
                        className="dm-input"
                        value={date}
                        min="2026-12-16"
                        max="2027-06-30"
                        onChange={(e) => {
                          const val = e.target.value;
                          setDate(val);
                          if (isUnavailableDate(val)) {
                            setErrorMsg(
                              'Hindi available ang December 24–27, Asawaaaa — pumili tayo ng ibang petsa bago o pagkatapos nito ❤️',
                            );
                          } else if (errorMsg) {
                            setErrorMsg('');
                          }
                        }}
                      />
                    </label>
                  </div>

                  <div className="dm-subblock">
                    <div className="dm-label-row">
                      <span className="dm-field-label">Showtime / Oras *</span>
                      <button
                        type="button"
                        className="dm-inline-link dm-toggle-time"
                        onClick={() => setShowExactTime((v) => !v)}
                      >
                        {showExactTime ? 'Itago ang exact time' : 'Ibang eksaktong oras?'}
                      </button>
                    </div>
                    <div className="dm-time-presets">
                      {SHOWTIME_PRESETS.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          aria-pressed={time === slot}
                          className={`dm-pill${time === slot ? ' is-active' : ''}`}
                          onClick={() => setTime(slot)}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>

                    {showExactTime && (
                      <div className="dm-time-exact">
                        <span className="dm-time-exact-label">Eksaktong oras:</span>
                        <div className="dm-time-selects">
                          <label>
                            <span className="dm-sr-only">Hour</span>
                            <select
                              className="dm-select"
                              value={timeParts.hour}
                              onChange={(e) => updateTimePart('hour', e.target.value)}
                            >
                              {HOURS.map((h) => (
                                <option key={h} value={h}>
                                  {h}
                                </option>
                              ))}
                            </select>
                          </label>
                          <span className="dm-colon">:</span>
                          <label>
                            <span className="dm-sr-only">Minute</span>
                            <select
                              className="dm-select"
                              value={timeParts.minute}
                              onChange={(e) => updateTimePart('minute', e.target.value)}
                            >
                              {minuteOptions.map((m) => (
                                <option key={m} value={m}>
                                  {m}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label>
                            <span className="dm-sr-only">AM or PM</span>
                            <select
                              className="dm-select"
                              value={timeParts.period}
                              onChange={(e) => updateTimePart('period', e.target.value)}
                            >
                              <option value="AM">AM</option>
                              <option value="PM">PM</option>
                            </select>
                          </label>
                        </div>
                      </div>
                    )}
                  </div>

                  {errorMsg && (
                    <div className="dm-error-banner" role="alert">
                      {errorMsg}
                    </div>
                  )}

                  <div className="dm-step-nav">
                    <button
                      type="button"
                      className="dm-btn dm-btn-ghost"
                      onClick={() => goToStep(1)}
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      className="dm-btn dm-btn-gold dm-btn-next"
                      onClick={() => goToStep(3)}
                    >
                      Next: Pick Seats →
                    </button>
                  </div>
                </section>
              )}

              {step === 3 && (
                <section key="step-3" className="dm-step-card dm-wizard-pane">
                  <div className="dm-step-intro">
                    <h2>Saan tayo uupo?</h2>
                    <p>
                      Tingnan ang bakanteng seats sa SM Cinema seat map, tapos ilagay ang
                      magkatabing upuan natin.
                    </p>
                  </div>

                  <div className="dm-bridge-compact">
                    <div className="dm-bridge-info">
                      <span className="dm-bridge-label">Live seat map para sa:</span>
                      <strong>
                        {activeBranchName} · {formatIsoShort(date)} · {time}
                      </strong>
                    </div>
                    <a
                      className="dm-btn dm-btn-gold dm-btn-sm"
                      href={SM_CINEMA_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Silipin ang Live Seat Map ↗
                    </a>
                  </div>

                  <div className="dm-two-col dm-subblock">
                    <label className="dm-field">
                      <span>Mga Upuan (mula SM Cinema) *</span>
                      <input
                        ref={seatsInputRef}
                        type="text"
                        className="dm-input"
                        placeholder="Hal. E-8 & E-7, o G-10 & G-11"
                        value={seats}
                        onChange={(e) => {
                          setSeats(e.target.value);
                          if (errorMsg) setErrorMsg('');
                        }}
                        maxLength={80}
                      />
                    </label>

                    <label className="dm-field">
                      <span>Cinema / Screen # (Optional)</span>
                      <input
                        type="text"
                        className="dm-input"
                        placeholder="Hal. Director's Club 1 o Cinema 4"
                        value={cinemaScreen}
                        onChange={(e) => setCinemaScreen(e.target.value)}
                        maxLength={60}
                      />
                    </label>
                  </div>

                  <div className="dm-seat-presets">
                    {SEAT_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        className="dm-seat-preset-btn"
                        onClick={() => {
                          setSeats(preset.value);
                          setSeatZone(preset.zone);
                          setErrorMsg('');
                        }}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div className="dm-subblock">
                    <span className="dm-field-label">Preferred na Pwesto</span>
                    <div className="dm-zone-chips">
                      {SEAT_ZONES.map((z) => (
                        <button
                          key={z.id}
                          type="button"
                          aria-pressed={seatZone === z.id}
                          className={`dm-pill${seatZone === z.id ? ' is-active' : ''}`}
                          onClick={() => setSeatZone(z.id)}
                          title={z.hint}
                        >
                          {z.label}
                        </button>
                      ))}
                    </div>
                    <SeatZonePreview seatZone={seatZone} seatsText={seats} />
                  </div>

                  {errorMsg && (
                    <div className="dm-error-banner" role="alert">
                      {errorMsg}
                    </div>
                  )}

                  <div className="dm-step-nav">
                    <button
                      type="button"
                      className="dm-btn dm-btn-ghost"
                      onClick={() => goToStep(2)}
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      className="dm-btn dm-btn-gold dm-btn-next"
                      onClick={() => goToStep(4)}
                    >
                      Next: Review Tickets →
                    </button>
                  </div>
                </section>
              )}

              {step === 4 && (
                <section key="step-4" className="dm-step-card dm-wizard-pane">
                  <div className="dm-step-intro">
                    <h2>Review &amp; I-lock Na!</h2>
                    <p>
                      Pag-lock mo nito, mase-save agad sa Shared Date Calendar natin at makakatanggap
                      ng Telegram alert si Chico para ma-book agad ang tickets.
                    </p>
                  </div>

                  <div className="dm-mobile-ticket-wrap">
                    <TicketPreview
                      branchName={activeBranchName}
                      area={activeArea}
                      format={format}
                      cinemaScreen={cinemaScreen}
                      date={date}
                      time={time}
                      seats={seats}
                    />
                  </div>

                  <dl className="dm-review-list">
                    <div>
                      <dt>SM Cinema</dt>
                      <dd>{activeBranchName}</dd>
                    </div>
                    <div>
                      <dt>Format</dt>
                      <dd>{[format, cinemaScreen].filter(Boolean).join(' · ')}</dd>
                    </div>
                    <div>
                      <dt>Petsa &amp; Oras</dt>
                      <dd>
                        {formatIsoLong(date)} · {time}
                      </dd>
                    </div>
                    <div>
                      <dt>Mga Upuan</dt>
                      <dd>{seats}</dd>
                    </div>
                  </dl>

                  <label className="dm-field dm-subblock">
                    <span>May snack request o plano after movie? (Optional)</span>
                    <textarea
                      className="dm-input dm-textarea"
                      rows={2}
                      placeholder="Hal. Popcorn + cheese flavor, o kain tayo ng ramen after movie!"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      maxLength={220}
                    />
                  </label>

                  {errorMsg && (
                    <div className="dm-error-banner" role="alert">
                      {errorMsg}
                    </div>
                  )}

                  <div className="dm-step-nav">
                    <button
                      type="button"
                      className="dm-btn dm-btn-ghost"
                      onClick={() => goToStep(3)}
                    >
                      ← Back
                    </button>
                    <button
                      type="submit"
                      className="dm-btn dm-btn-gold dm-btn-next"
                      disabled={submitting}
                    >
                      {submitting
                        ? 'Sine-save at sine-send kay Chico...'
                        : savedBooking
                          ? 'I-update ang Movie Date Natin ❤️'
                          : 'I-lock ang Movie Date Natin ❤️'}
                    </button>
                  </div>
                </section>
              )}
            </form>

            <aside className="dm-sticky-col" aria-label="Live preview ng tickets natin">
              <div className="dm-sticky-panel">
                <div className="dm-sticky-movie-card">
                  <img
                    src={DOOMSDAY_MEDIA.officialPoster}
                    alt="Avengers: Doomsday official theatrical poster"
                    className="dm-sticky-poster"
                  />
                  <div className="dm-sticky-movie-info">
                    <span className="dm-sticky-kicker">NOW SHOWING · SM CINEMA</span>
                    <strong>Avengers: Doomsday</strong>
                    <span>PG · Dec 16, 2026 Release</span>
                    <span>Director&apos;s Club · IMAX · 2D</span>
                  </div>
                </div>

                <p className="dm-sticky-kicker">LIVE TICKET PREVIEW</p>
                <TicketPreview
                  branchName={activeBranchName}
                  area={activeArea}
                  format={format}
                  cinemaScreen={cinemaScreen}
                  date={date}
                  time={time}
                  seats={seats}
                />
                <a
                  className="dm-sticky-sm-link"
                  href={SM_CINEMA_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Silipin ang live seats sa SM Cinema ↗
                </a>

                <div className="dm-sticky-marquee" aria-hidden="true">
                  <img src={DOOMSDAY_MEDIA.marquee} alt="" />
                  <span>Dalawang upuan sa dulo, magkatabi ❤️</span>
                </div>
              </div>
            </aside>
          </div>
        </main>
      )}
    </div>
  );
}
