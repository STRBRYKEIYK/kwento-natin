import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from './libraryData.js';
import { calendarDaysUntil, manilaToday } from '../../functions/src/shared/calendar-state.js';
import {
  CINEMA_FORMATS,
  DOOMSDAY_API_PATH,
  DOOMSDAY_CALENDAR_ID,
  formatBookingSummary,
  formatIsoLong,
  MOVIE_META,
  parseTimeParts,
  SEAT_PRESETS,
  SEAT_ZONES,
  SHOWTIME_PRESETS,
  SM_BRANCHES,
  SM_CINEMA_URL,
  upcomingDates,
} from '../doomsday/branches.js';
import { TicketPreview } from '../doomsday/components/TicketPreview.jsx';
import { SeatZonePreview } from '../doomsday/components/SeatZonePreview.jsx';
import './DoomsdayDatePage.css';

const HOURS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
const MINUTES = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];

function countdownLabel(iso) {
  const days = calendarDaysUntil(iso);
  if (!Number.isFinite(days)) return '';
  if (days === 0) return 'NGAYON NA ANG MOVIE DATE NATIN!';
  if (days === 1) return 'BUKAS NA ANG MOVIE DATE NATIN!';
  if (days > 1) return `${days} ARAW NA LANG`;
  return 'NAKALIPAS NA · PWEDE PANG PALITAN';
}

export default function DoomsdayDatePage() {
  const todayIso = useMemo(() => manilaToday(), []);
  const dateChips = useMemo(() => upcomingDates(todayIso, 10), [todayIso]);

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [savedBooking, setSavedBooking] = useState(null);
  const [lastSubmitMeta, setLastSubmitMeta] = useState(null);
  const [editing, setEditing] = useState(true);

  const [branchGroup, setBranchGroup] = useState('all');
  const [branchSearch, setBranchSearch] = useState('');
  const [selectedBranchId, setSelectedBranchId] = useState('s-maison');
  const [customBranchName, setCustomBranchName] = useState('');
  const [customArea, setCustomArea] = useState('');

  const [format, setFormat] = useState("Director's Club");
  const [cinemaScreen, setCinemaScreen] = useState('');
  const [date, setDate] = useState(() => dateChips[2]?.iso || todayIso);
  const [time, setTime] = useState('6:30 PM');
  const [seats, setSeats] = useState('');
  const [seatZone, setSeatZone] = useState('back');
  const [note, setNote] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [branchCopied, setBranchCopied] = useState(false);
  const [summaryCopied, setSummaryCopied] = useState(false);

  const formRef = useRef(null);
  const seatsInputRef = useRef(null);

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
          setEditing(false);
        }
      } catch {
        // Offline or API unavailable: keep builder interactive
      } finally {
        if (!cancelled) setLoadingInitial(false);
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
    if (b.time) setTime(b.time);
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
      if (branchGroup === 'rizal' && b.group !== 'rizal') return false;
      if (branchGroup === 'metro' && b.group !== 'metro') return false;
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

  function handleEditSaved() {
    if (savedBooking) applyBookingToForm(savedBooking);
    setEditing(true);
    setErrorMsg('');
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');

    if (!activeBranchName || activeBranchName.length < 2) {
      setErrorMsg('Pumili o ilagay muna ang SM Cinema branch natin, Asawaaaa.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setErrorMsg('Pumili ng valid na petsa para sa movie date natin.');
      return;
    }
    if (!/^(1[0-2]|0?[1-9]):[0-5]\d\s*(AM|PM)$/i.test(time.trim())) {
      setErrorMsg('Pumili ng valid na showtime (halimbawa: 6:30 PM).');
      return;
    }
    if (!seats.trim()) {
      setErrorMsg('Ilagay muna ang napiling upuan (ex. E-8 & E-7, o “Likod / Dulo basta magkatabi”).');
      seatsInputRef.current?.focus();
      return;
    }

    setSubmitting(true);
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
        setErrorMsg('Hindi pa na-save — paki-check lang ang branch, petsa, oras, at upuan tapos subukan ulit.');
        return;
      }

      setSavedBooking(data.booking);
      setLastSubmitMeta({
        calendarSynced: Boolean(data.calendarSynced),
        notified: Boolean(data.notified),
        updated: Boolean(data.updated),
      });
      setEditing(false);
    } catch {
      setErrorMsg('Nagka-problema sa pag-save ngayon. Pwede mo pa ring i-copy ang napili mo o subukan ulit.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="dm-page">
      <div className="dm-spotlight" aria-hidden="true" />

      <header className="dm-topbar">
        <Link className="dm-back-link" to={libraryHref('/doomsday-date')}>
          ← Balik sa Library
        </Link>
        <span className="dm-edition-pill">{MOVIE_META.edition}</span>
        <Link className="dm-memory-link" to="/tickets">
          Unang Movie Date Natin ♡
        </Link>
      </header>

      <main className="dm-shell">
        <section className="dm-hero">
          <p className="dm-kicker">11:11 PM PREMIERE INVITATION · PARA KAY JERSEY ANNE</p>
          <h1 className="dm-title">AVENGERS: DOOMSDAY</h1>
          <p className="dm-subtitle">{MOVIE_META.subtitle}</p>

          <blockquote className="dm-love-note">
            “Noong August 6, ako ang namili ng <strong>S Maison Director’s Club</strong> at ng{' '}
            <strong>E-8 &amp; E-7</strong> sa dulo para magkatabi tayo. Ngayon, para sa{' '}
            <em>Avengers: Doomsday</em>, ikaw naman ang masusunod — piliin mo ang{' '}
            <strong>branch</strong>, <strong>petsa</strong>, <strong>oras</strong>, at{' '}
            <strong>magkatabing upuan</strong> mula sa live SM Cinema, tapos i-lock natin dito para
            ma-book ko agad para sa atin.”
            <footer>— Your Chicooo ❤️</footer>
          </blockquote>

          <div className="dm-premiere-badge">
            <span>{MOVIE_META.premiereNote}</span>
            <span>·</span>
            <span>Automatic sync sa Shared Date Calendar &amp; Telegram ni Chico</span>
          </div>
        </section>

        {!loadingInitial && savedBooking && (
          <section className="dm-locked-section" aria-live="polite">
            <div className="dm-locked-header">
              <div>
                <span className="dm-locked-badge">
                  {lastSubmitMeta?.updated
                    ? 'NA-UPDATE NA ANG MOVIE DATE NATIN!'
                    : 'LOCKED IN NA ANG MOVIE DATE NATIN!'}
                </span>
                <h2>{savedBooking.branchName}</h2>
                <p className="dm-locked-when">
                  {formatIsoLong(savedBooking.date)} · {savedBooking.time} ·{' '}
                  {savedBooking.format}
                  {savedBooking.cinemaScreen ? ` (${savedBooking.cinemaScreen})` : ''}
                </p>
              </div>
              {countdownLabel(savedBooking.date) && (
                <span className="dm-countdown-chip">{countdownLabel(savedBooking.date)}</span>
              )}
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
              <span className="dm-sync-pill is-ok">✓ Naka-save sa Website</span>
              <span className="dm-sync-pill is-ok">✓ Nasa Shared Date Calendar</span>
              <span className="dm-sync-pill is-ok">
                {lastSubmitMeta
                  ? lastSubmitMeta.notified
                    ? '✓ Na-notify na si Chico sa Telegram'
                    : '✓ Handa nang i-book ni Chico'
                  : '✓ Saved sa Cloud'}
              </span>
            </div>

            <div className="dm-locked-actions">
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
              <button
                type="button"
                className="dm-btn dm-btn-ghost"
                onClick={handleCopySummary}
              >
                {summaryCopied ? '✓ Na-copy na para kay Chico!' : 'Copy Summary para kay Chico'}
              </button>
              <button
                type="button"
                className="dm-btn dm-btn-subtle"
                onClick={handleEditSaved}
              >
                I-edit / Palitan ang Napili
              </button>
            </div>
          </section>
        )}

        {editing && (
          <form className="dm-builder" ref={formRef} onSubmit={handleSubmit} noValidate>
            {/* STEP 1 */}
            <section className="dm-step-card">
              <div className="dm-step-head">
                <span className="dm-step-num">STEP 01</span>
                <div>
                  <h2>Pumili ng SM Cinema Branch &amp; Format</h2>
                  <p>
                    Piliin kung saan tayo manonood. May sariling branch list tayo para sa Rizal at
                    Metro Manila, o pwede kang maglagay ng ibang SM branch.
                  </p>
                </div>
              </div>

              <div className="dm-branch-controls">
                <div className="dm-filter-pills" role="tablist" aria-label="Filter ng SM Cinema branches">
                  {[
                    { id: 'all', label: 'Lahat' },
                    { id: 'rizal', label: 'Malapit sa Rizal' },
                    { id: 'metro', label: 'Metro Manila' },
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
                      className="dm-input dm-search-input"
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
                        onClick={() => setSelectedBranchId(branch.id)}
                      >
                        <span className="dm-branch-name">{branch.name}</span>
                        <span className="dm-branch-area">{branch.area}</span>
                        {branch.badge && <span className="dm-branch-badge">{branch.badge}</span>}
                      </button>
                    );
                  })}
                  {filteredBranches.length === 0 && (
                    <div className="dm-empty-branches">
                      Walang nahanap para sa “{branchSearch}”. Pwede mong piliin ang{' '}
                      <button
                        type="button"
                        className="dm-inline-link"
                        onClick={() => {
                          setBranchGroup('custom');
                          setSelectedBranchId('custom');
                          setCustomBranchName(branchSearch);
                        }}
                      >
                        Ibang SM Branch
                      </button>
                      .
                    </div>
                  )}
                </div>
              ) : (
                <div className="dm-custom-branch-fields">
                  <label className="dm-field">
                    <span>Pangalan ng SM Cinema Branch *</span>
                    <input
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
                <div className="dm-format-grid">
                  {CINEMA_FORMATS.map((f) => {
                    const active = format === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        aria-pressed={active}
                        className={`dm-format-pill${active ? ' is-active' : ''}`}
                        onClick={() => setFormat(f.id)}
                      >
                        <strong>{f.label}</strong>
                        <span>{f.note}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* STEP 2 */}
            <section className="dm-step-card dm-live-bridge">
              <div className="dm-step-head">
                <span className="dm-step-num">STEP 02</span>
                <div>
                  <h2>Tingnan ang Live Showtimes &amp; Bakanteng Upuan sa SM Cinema</h2>
                  <p>
                    Hindi nakaka-mirror nang direkta ang SM Cinema seat map sa ibang website dahil sa
                    security nila — kaya buksan natin ang totoong SM Cinema page sa kabilang tab para
                    kita mo nang live ang totoong petsa, oras, at bakanteng upuan para sa{' '}
                    <strong>{activeBranchName || 'napili mong branch'}</strong>.
                  </p>
                </div>
              </div>

              <div className="dm-bridge-box">
                <div className="dm-bridge-target">
                  <span className="dm-bridge-label">Branch na hahanapin sa SM Cinema:</span>
                  <div className="dm-bridge-branch-row">
                    <strong>{activeBranchName || 'Pumili muna sa Step 1'}</strong>
                    <button
                      type="button"
                      className="dm-copy-mini"
                      onClick={handleCopyBranch}
                      disabled={!activeBranchName}
                    >
                      {branchCopied ? '✓ Na-copy' : 'Copy Branch'}
                    </button>
                  </div>
                </div>

                <a
                  className="dm-btn dm-btn-gold dm-btn-live"
                  href={SM_CINEMA_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Buksan ang Live SM Cinema (Avengers: Doomsday) ↗
                </a>

                <ol className="dm-bridge-checklist">
                  <li>
                    Hanapin ang <strong>Avengers: Doomsday</strong> (at format na{' '}
                    <strong>{format}</strong>) sa <strong>{activeBranchName || 'branch natin'}</strong>.
                  </li>
                  <li>Tingnan kung anong <strong>petsa</strong> at <strong>oras</strong> ang gusto mo.</li>
                  <li>
                    Silipin ang <strong>seat map</strong> para makakita ng{' '}
                    <strong>2 magkatabing bakanteng upuan</strong> (tapos balik ka dito para i-lock!).
                  </li>
                </ol>
              </div>
            </section>

            {/* STEP 3 */}
            <section className="dm-step-card">
              <div className="dm-step-head">
                <span className="dm-step-num">STEP 03</span>
                <div>
                  <h2>Ilagay ang Napili Mong Petsa, Oras, at Upuan</h2>
                  <p>Pagbalik mo galing SM Cinema, ilagay mo lang dito ang eksaktong gusto mo.</p>
                </div>
              </div>

              <div className="dm-subblock">
                <span className="dm-field-label">Petsa ng Movie Date *</span>
                <div className="dm-date-chips">
                  {dateChips.map((d) => {
                    const active = date === d.iso;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        aria-pressed={active}
                        className={`dm-date-chip${active ? ' is-active' : ''}`}
                        onClick={() => setDate(d.iso)}
                      >
                        <span className="dm-date-tag">{d.tag}</span>
                        <strong>{d.short}</strong>
                      </button>
                    );
                  })}
                </div>
                <label className="dm-field dm-inline-date">
                  <span>O pumili ng ibang petsa sa calendar:</span>
                  <input
                    type="date"
                    className="dm-input"
                    value={date}
                    min="2026-12-16"
                    max="2027-06-30"
                    onChange={(e) => setDate(e.target.value)}
                  />
                </label>
              </div>

              <div className="dm-subblock">
                <span className="dm-field-label">Showtime / Oras *</span>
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

                <div className="dm-time-exact">
                  <span className="dm-time-exact-label">Eksaktong oras mula sa SM Cinema:</span>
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
              </div>

              <div className="dm-two-col">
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

                <label className="dm-field">
                  <span>Mga Upuan (Exact Seats o Preference) *</span>
                  <input
                    ref={seatsInputRef}
                    type="text"
                    className="dm-input"
                    placeholder="Hal. E-8 & E-7, o G-10 & G-11"
                    value={seats}
                    onChange={(e) => setSeats(e.target.value)}
                    maxLength={80}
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
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="dm-subblock">
                <span className="dm-field-label">Preferred na Pwesto sa Sinehan</span>
                <div className="dm-zone-pills">
                  {SEAT_ZONES.map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      aria-pressed={seatZone === z.id}
                      className={`dm-zone-pill${seatZone === z.id ? ' is-active' : ''}`}
                      onClick={() => setSeatZone(z.id)}
                    >
                      <strong>{z.label}</strong>
                      <span>{z.hint}</span>
                    </button>
                  ))}
                </div>
                <SeatZonePreview seatZone={seatZone} seatsText={seats} />
              </div>

              <label className="dm-field">
                <span>Request o Note para kay Chico (Optional)</span>
                <textarea
                  className="dm-input dm-textarea"
                  rows={2}
                  placeholder="Hal. Popcorn + cheese flavor, o kain tayo ng ramen after movie!"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={220}
                />
              </label>
            </section>

            {/* STEP 4 */}
            <section className="dm-step-card dm-preview-step">
              <div className="dm-step-head">
                <span className="dm-step-num">STEP 04</span>
                <div>
                  <h2>Preview ng Tickets Natin &amp; Lock In</h2>
                  <p>
                    Kapag na-lock mo na ito, awtomatikong maidadagdag sa{' '}
                    <strong>Shared Date Calendar</strong> natin at makakatanggap agad si Chico ng
                    alert sa Telegram para mabili agad ang tickets natin.
                  </p>
                </div>
              </div>

              <TicketPreview
                branchName={activeBranchName}
                area={activeArea}
                format={format}
                cinemaScreen={cinemaScreen}
                date={date}
                time={time}
                seats={seats}
              />

              {errorMsg && (
                <div className="dm-error-banner" role="alert">
                  {errorMsg}
                </div>
              )}

              <div className="dm-submit-row">
                <button type="submit" className="dm-btn dm-btn-gold dm-btn-submit" disabled={submitting}>
                  {submitting
                    ? 'Sine-save at sine-send kay Chico...'
                    : savedBooking
                      ? 'I-update ang Movie Date Natin ❤️'
                      : 'I-lock ang Movie Date Natin ❤️'}
                </button>
                {savedBooking && (
                  <button
                    type="button"
                    className="dm-btn dm-btn-ghost"
                    onClick={() => {
                      setEditing(false);
                      setErrorMsg('');
                    }}
                  >
                    Kanselahin ang pag-edit
                  </button>
                )}
              </div>
            </section>
          </form>
        )}
      </main>
    </div>
  );
}
