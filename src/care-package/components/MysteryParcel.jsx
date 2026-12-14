import { useCallback, useEffect, useState } from 'react';
import {
  computeRemainingMs,
  deriveMysteryState,
  formatManilaAppointment,
  splitDuration,
} from '../countdown.js';

const API_BASE = '/date/api/care-package';

const DEFAULT_RECORD = {
  id: 'mystery-09',
  title: 'Special Delivery No. ???',
  targetAt: null,
  state: 'UNSCHEDULED',
  publicMessage: 'Our next comeback is being prepared.',
  updatedAt: null,
  serverNow: null,
  canManage: false,
  deviceAuthorized: false,
  ipAuthorized: false,
  hasOwnerConfig: false,
  reveal: null,
};

function toManilaOffsetIso(localDateTime) {
  if (!localDateTime) return null;
  const normalized = localDateTime.length === 16 ? `${localDateTime}:00` : localDateTime;
  return `${normalized}+08:00`;
}

function parseSafeTrackingUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:') return null;
    return parsed;
  } catch {
    return null;
  }
}

function deriveTrackingLabel(parsedUrl, customLabel) {
  if (customLabel && typeof customLabel === 'string' && customLabel.trim()) {
    return customLabel.trim();
  }
  const host = parsedUrl.hostname.toLowerCase();
  if (host.includes('grab')) return 'Track on Grab';
  if (host.includes('lalamove')) return 'Track on Lalamove';
  if (host.includes('foodpanda')) return 'Track on foodpanda';
  return 'Track Your Care Package';
}

export function MysteryParcel({
  apiBase = API_BASE,
  initialRecord = null,
  initialDispatchMessage = '',
}) {
  const [record, setRecord] = useState(() => initialRecord || DEFAULT_RECORD);
  const [serverOffsetMs, setServerOffsetMs] = useState(() => {
    if (!initialRecord?.serverNow) return 0;
    const parsed = Date.parse(initialRecord.serverNow);
    return Number.isFinite(parsed) ? parsed - Date.now() : 0;
  });
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [loading, setLoading] = useState(!initialRecord);
  const [shakeNotice, setShakeNotice] = useState('');
  const [unboxed, setUnboxed] = useState(false);

  // Owner dispatch controls (rendered ONLY when record.canManage === true)
  const [ownerOpen, setOwnerOpen] = useState(Boolean(initialDispatchMessage));
  const [passphrase, setPassphrase] = useState('');
  const [targetInput, setTargetInput] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [revealTitleInput, setRevealTitleInput] = useState('');
  const [revealMessageInput, setRevealMessageInput] = useState('');
  const [trackingUrlInput, setTrackingUrlInput] = useState('');
  const [trackingLabelInput, setTrackingLabelInput] = useState('');
  const [ownerStatus, setOwnerStatus] = useState(initialDispatchMessage);
  const [ownerBusy, setOwnerBusy] = useState(false);

  useEffect(() => {
    if (initialRecord) {
      setRecord(initialRecord);
      setLoading(false);
    }
    if (initialDispatchMessage) {
      setOwnerOpen(true);
      setOwnerStatus(initialDispatchMessage);
    }
  }, [initialRecord, initialDispatchMessage]);

  const fetchState = useCallback(async () => {
    try {
      const response = await fetch(`${apiBase}/mystery`, {
        method: 'GET',
        cache: 'no-store',
        credentials: 'same-origin',
      });
      if (!response.ok) return;
      const data = await response.json();
      if (!data?.ok) return;
      const parsedServerNow = data.serverNow ? Date.parse(data.serverNow) : Date.now();
      const localNow = Date.now();
      const offset = Number.isFinite(parsedServerNow) ? parsedServerNow - localNow : 0;
      setServerOffsetMs(offset);
      setNowMs(localNow + offset);
      setRecord(data);
    } catch {
      // Keep current state cleanly if offline
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => {
    fetchState();
  }, [fetchState]);

  useEffect(() => {
    const tick = () => setNowMs(Date.now() + serverOffsetMs);
    tick();
    const timer = window.setInterval(tick, 1000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchState();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [serverOffsetMs, fetchState]);

  const effectiveState = deriveMysteryState(
    {
      ...record,
      released: record.released === true || record.state === 'RELEASED',
      archived: record.archived === true || record.state === 'ARCHIVED',
    },
    nowMs
  );
  const remainingMs =
    effectiveState === 'COUNTING_DOWN'
      ? computeRemainingMs(record.targetAt, nowMs)
      : effectiveState === 'AWAITING_CHICO' || effectiveState === 'RELEASED' || effectiveState === 'ARCHIVED'
        ? 0
        : null;
  const digits = splitDuration(remainingMs);
  const appointmentText = formatManilaAppointment(record.targetAt);

  const handleSealedTap = () => {
    if (effectiveState === 'RELEASED') {
      setUnboxed(true);
      setShakeNotice('');
      return;
    }
    if (effectiveState === 'AWAITING_CHICO') {
      setShakeNotice('It’s time, Asawaaaa! Sabay natin itong bubuksan kapag ready na tayo ni Chico.');
      return;
    }
    if (effectiveState === 'COUNTING_DOWN') {
      setShakeNotice('Hindi pa pooo! May nakatakdang oras tayo para sabay natin itong buksan.');
      return;
    }
    setShakeNotice('Our next comeback is still being carefully prepared for you.');
  };

  const buildRevealPayload = () => {
    const payload = {};
    if (revealTitleInput.trim()) payload.revealTitle = revealTitleInput.trim();
    if (revealMessageInput.trim()) payload.revealMessage = revealMessageInput.trim();
    if (trackingUrlInput.trim()) payload.trackingUrl = trackingUrlInput.trim();
    if (trackingLabelInput.trim()) payload.trackingLabel = trackingLabelInput.trim();
    return payload;
  };

  const runOwnerAction = async (endpoint, payload = {}) => {
    setOwnerBusy(true);
    setOwnerStatus('');
    try {
      const response = await fetch(`${apiBase}/admin/${endpoint}`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          endpoint === 'logout-device' ? payload : { passphrase, ...payload }
        ),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.ok) {
        if (data?.error === 'too_early') {
          setOwnerStatus('Hindi pa pooo — cannot release before the scheduled comeback time.');
        } else if (data?.error === 'invalid_tracking_url') {
          setOwnerStatus('Please enter a valid https:// tracking link (e.g. Grab or Lalamove).');
        } else if (data?.error === 'unauthorized') {
          setOwnerStatus('Incorrect passphrase.');
        } else if (data?.error === 'device_not_authorized') {
          setOwnerStatus('This device or IP is not authorized.');
        } else if (data?.error === 'owner_not_configured') {
          setOwnerStatus('Owner passphrase has not been configured yet.');
        } else if (data?.error === 'retry_later') {
          setOwnerStatus('Too many attempts. Please wait 15 minutes.');
        } else {
          setOwnerStatus(data?.error || 'Could not update mystery package.');
        }
        return;
      }
      const parsedServerNow = data.serverNow ? Date.parse(data.serverNow) : Date.now();
      const offset = Number.isFinite(parsedServerNow) ? parsedServerNow - Date.now() : serverOffsetMs;
      setServerOffsetMs(offset);
      setNowMs(Date.now() + offset);
      setRecord(data);
      if (endpoint === 'logout-device') {
        setOwnerOpen(false);
        setOwnerStatus('');
      } else if (endpoint === 'trust-ip') {
        setOwnerStatus('Current IP address added to Chico’s allowlist.');
      } else if (endpoint === 'reveal-content') {
        setOwnerStatus('Private reveal message & tracking link saved.');
      } else {
        setOwnerStatus(`Updated (${data.state}).`);
      }
    } catch {
      setOwnerStatus('Network error while contacting server.');
    } finally {
      setOwnerBusy(false);
    }
  };

  const revealText = record.reveal?.message || record.reveal?.story || '';
  const safeTrackingUrl = parseSafeTrackingUrl(record.reveal?.trackingUrl);

  return (
    <section className="cp-mystery-section" aria-labelledby="cp-mystery-title">
      <div className="cp-mystery-card">
        <div className="cp-mystery-head">
          <span className="cp-mystery-badge">SPECIAL DELIVERY NO. ???</span>
          <h2 id="cp-mystery-title" className="cp-mystery-title">
            {record.title || 'Special Delivery No. ???'}
          </h2>
          <p className="cp-mystery-lead">
            {effectiveState === 'UNSCHEDULED' && 'Our next comeback is being prepared.'}
            {effectiveState === 'COUNTING_DOWN' && 'Something new is waiting for our next moment together.'}
            {effectiveState === 'AWAITING_CHICO' && 'IT’S TIME, ASAWAAAA! SABAY NATIN ITONG BUKSAN KAPAG READY NA TAYO.'}
            {effectiveState === 'RELEASED' && 'Sabay na nating binubuksan ang bagong padala, Asawaaaa!'}
            {effectiveState === 'ARCHIVED' && 'This special delivery has joined our collection.'}
          </p>
        </div>

        {/* Countdown Grid */}
        <div className="cp-countdown-grid" aria-label="Comeback countdown">
          {[
            ['DAYS', digits.days],
            ['HOURS', digits.hours],
            ['MINUTES', digits.minutes],
            ['SECONDS', digits.seconds],
          ].map(([label, val]) => (
            <div key={label} className="cp-count-cell">
              <span className="cp-count-num">{val}</span>
              <span className="cp-count-lbl">{label}</span>
            </div>
          ))}
        </div>

        {appointmentText && (
          <p className="cp-appointment-line">
            Comeback appointment: <strong>{appointmentText}</strong>
          </p>
        )}

        {record.publicMessage && (
          <p className="cp-public-note">{record.publicMessage}</p>
        )}

        {/* Interactive Mystery Parcel */}
        {effectiveState === 'RELEASED' && unboxed && record.reveal ? (
          <div className="cp-reveal-panel">
            <span className="cp-reveal-tag">AUTHORIZED REVEAL · SABAY NATIN BINUKSAN</span>
            <h3>{record.reveal.title}</h3>
            {revealText && (
              <div className="cp-reveal-letter">
                <span className="cp-letter-kicker">FROM CHICOOO</span>
                <p className="cp-reveal-story">{revealText}</p>
              </div>
            )}
            {safeTrackingUrl && (
              <div className="cp-tracking-box">
                <a
                  href={safeTrackingUrl.toString()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cp-tracking-cta"
                >
                  {deriveTrackingLabel(safeTrackingUrl, record.reveal.trackingLabel)} →
                </a>
                <span className="cp-tracking-domain">{safeTrackingUrl.hostname}</span>
              </div>
            )}
            {Array.isArray(record.reveal.contents) && record.reveal.contents.length > 0 && (
              <ul className="cp-reveal-list">
                {record.reveal.contents.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {Array.isArray(record.reveal.photos) && record.reveal.photos.length > 0 && (
              <div className="cp-reveal-photos">
                {record.reveal.photos.map((photo, idx) => (
                  <figure key={photo.src || idx} className="cp-reveal-polaroid">
                    <img src={photo.src} alt={photo.alt || 'New care package memory'} />
                    {photo.caption && <figcaption>{photo.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="cp-mystery-box-wrap">
            <button
              type="button"
              className={`cp-mystery-parcel${shakeNotice ? ' is-nudged' : ''}${effectiveState === 'RELEASED' ? ' is-ready' : ''}`}
              onClick={handleSealedTap}
              aria-label={
                effectiveState === 'RELEASED'
                  ? 'Buksan kasama si Chicooo'
                  : 'Special delivery for my Chicaaa — still sealed'
              }
            >
              <span className="cp-mystery-ribbon-v" aria-hidden="true" />
              <span className="cp-mystery-ribbon-h" aria-hidden="true" />
              <span className="cp-mystery-label">Special delivery for my Chicaaa</span>
              <span className="cp-mystery-wax" aria-hidden="true">
                {effectiveState === 'RELEASED' ? 'OPEN' : 'SEALED'}
              </span>
              <span className="cp-mystery-cta">
                {effectiveState === 'RELEASED'
                  ? 'Buksan kasama si Chicooo'
                  : 'Open my package'}
              </span>
            </button>

            <p className="cp-mystery-footnote">
              {loading
                ? 'Checking appointment clock...'
                : effectiveState === 'AWAITING_CHICO'
                  ? 'The countdown has finished, and the seal stays closed until Chico authorizes opening it together.'
                  : 'Come back here with Chicooo when it’s time.'}
            </p>

            {shakeNotice && (
              <p className="cp-shake-toast" role="status">
                {shakeNotice}
              </p>
            )}
          </div>
        )}

        {/* Owner Dispatch Panel — strictly hidden unless server confirms Keith's device or IP */}
        {record.canManage === true && (
          <div className="cp-owner-wrap">
            <button
              type="button"
              className="cp-owner-toggle"
              onClick={() => setOwnerOpen((prev) => !prev)}
              aria-expanded={ownerOpen}
            >
              {ownerOpen ? 'Hide Chico’s Dispatch' : 'Chico’s Dispatch'}
            </button>

            {ownerOpen && (
              <div className="cp-owner-panel">
                <p className="cp-owner-hint">
                  Owner controls (Asia/Manila) ·{' '}
                  {[
                    record.deviceAuthorized ? 'Authorized device' : null,
                    record.ipAuthorized ? 'Allowlisted IP' : null,
                  ]
                    .filter(Boolean)
                    .join(' · ') || 'Owner session'}
                </p>
                <label className="cp-owner-field">
                  <span>Passphrase</span>
                  <input
                    type="password"
                    value={passphrase}
                    onChange={(e) => setPassphrase(e.target.value)}
                    placeholder="Enter owner passphrase"
                    autoComplete="off"
                  />
                </label>

                <label className="cp-owner-field">
                  <span>Comeback date &amp; time (Asia/Manila)</span>
                  <input
                    type="datetime-local"
                    value={targetInput}
                    onChange={(e) => setTargetInput(e.target.value)}
                  />
                </label>

                <label className="cp-owner-field">
                  <span>Sealed public note (optional)</span>
                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder="Come back here with Chicooo when it's time."
                  />
                </label>

                <hr className="cp-owner-divider" />

                <label className="cp-owner-field">
                  <span>Reveal heading (shown after reveal)</span>
                  <input
                    type="text"
                    value={revealTitleInput}
                    onChange={(e) => setRevealTitleInput(e.target.value)}
                    placeholder="A Special Delivery Is On Its Way"
                  />
                </label>

                <label className="cp-owner-field">
                  <span>Reveal message for Chica (shown after reveal)</span>
                  <textarea
                    rows={4}
                    value={revealMessageInput}
                    onChange={(e) => setRevealMessageInput(e.target.value)}
                    placeholder="Write your personal message for when she opens this package..."
                  />
                </label>

                <label className="cp-owner-field">
                  <span>Delivery tracking link (Grab, Lalamove, etc.)</span>
                  <input
                    type="url"
                    value={trackingUrlInput}
                    onChange={(e) => setTrackingUrlInput(e.target.value)}
                    placeholder="https://app.grab.com/s/..."
                  />
                </label>

                <label className="cp-owner-field">
                  <span>Tracking button label (optional)</span>
                  <input
                    type="text"
                    value={trackingLabelInput}
                    onChange={(e) => setTrackingLabelInput(e.target.value)}
                    placeholder="Track Your Care Package"
                  />
                </label>

                <div className="cp-owner-actions">
                  <button
                    type="button"
                    disabled={ownerBusy || !passphrase}
                    onClick={() =>
                      runOwnerAction('schedule', {
                        targetAt: toManilaOffsetIso(targetInput),
                        ...(messageInput.trim() ? { publicMessage: messageInput.trim() } : {}),
                      })
                    }
                  >
                    Save Schedule
                  </button>
                  <button
                    type="button"
                    disabled={ownerBusy || !passphrase}
                    onClick={() => runOwnerAction('reveal-content', buildRevealPayload())}
                  >
                    Save Message &amp; Link
                  </button>
                  <button
                    type="button"
                    disabled={ownerBusy || !passphrase}
                    onClick={() => runOwnerAction('release', buildRevealPayload())}
                  >
                    Authorize Reveal
                  </button>
                  <button
                    type="button"
                    disabled={ownerBusy || !passphrase}
                    onClick={() => runOwnerAction('seal')}
                  >
                    Re-seal
                  </button>
                  <button
                    type="button"
                    disabled={ownerBusy || !passphrase}
                    onClick={() => runOwnerAction('trust-ip')}
                  >
                    Trust This IP
                  </button>
                  {record.deviceAuthorized && (
                    <button
                      type="button"
                      disabled={ownerBusy}
                      onClick={() => runOwnerAction('logout-device')}
                    >
                      Forget This Device
                    </button>
                  )}
                </div>

                {ownerStatus && (
                  <p className="cp-owner-status" role="status">
                    {ownerStatus}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
