import { useCallback, useEffect, useState } from 'react';
import {
  MANILA_TZ,
  computeRemainingMs,
  deriveMysteryState,
  formatManilaAppointment,
  parseTargetMs,
  splitDuration,
} from '../countdown.js';

const API_BASE = '/date/api/care-package';
const EMPTY_LINK_ROW = { label: '', url: '' };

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

function formatManilaDateTimeLocal(targetAt) {
  const ms = parseTargetMs(targetAt);
  if (ms === null) return '';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: MANILA_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(ms));
  const get = (type) => parts.find((p) => p.type === type)?.value || '';
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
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

function normalizeRevealLinksForView(reveal) {
  if (!reveal || typeof reveal !== 'object') return [];
  const rawList =
    Array.isArray(reveal.trackingLinks) && reveal.trackingLinks.length > 0
      ? reveal.trackingLinks
      : reveal.trackingUrl
        ? [{ url: reveal.trackingUrl, label: reveal.trackingLabel || '' }]
        : [];
  const out = [];
  for (const item of rawList) {
    const parsed = parseSafeTrackingUrl(item?.url);
    if (!parsed) continue;
    out.push({
      parsed,
      href: parsed.toString(),
      label: deriveTrackingLabel(parsed, item?.label),
      host: parsed.hostname,
    });
  }
  return out;
}

function linksToEditorRows(reveal) {
  if (!reveal || typeof reveal !== 'object') return [{ ...EMPTY_LINK_ROW }];
  if (Array.isArray(reveal.trackingLinks) && reveal.trackingLinks.length > 0) {
    return reveal.trackingLinks.map((item) => ({
      label: item?.label || '',
      url: item?.url || '',
    }));
  }
  if (reveal.trackingUrl) {
    return [{ label: reveal.trackingLabel || '', url: reveal.trackingUrl }];
  }
  return [{ ...EMPTY_LINK_ROW }];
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
  const [targetInput, setTargetInput] = useState(() =>
    formatManilaDateTimeLocal(initialRecord?.targetAt)
  );
  const [messageInput, setMessageInput] = useState(() => initialRecord?.publicMessage || '');
  const [scheduleDirty, setScheduleDirty] = useState(false);

  const initialPrefill = initialRecord?.ownerDraft || initialRecord?.reveal;
  const [revealTitleInput, setRevealTitleInput] = useState(
    () => initialPrefill?.title || ''
  );
  const [revealMessageInput, setRevealMessageInput] = useState(
    () => initialPrefill?.message || initialPrefill?.story || ''
  );
  const [contentsTextInput, setContentsTextInput] = useState(() =>
    Array.isArray(initialPrefill?.contents)
      ? initialPrefill.contents.join('\n')
      : ''
  );
  const [trackingLinksInput, setTrackingLinksInput] = useState(() =>
    linksToEditorRows(initialPrefill)
  );
  const [revealDirty, setRevealDirty] = useState(false);

  const [ownerStatus, setOwnerStatus] = useState(initialDispatchMessage);
  const [ownerBusy, setOwnerBusy] = useState(false);

  const applyDraftToForm = useCallback((draft) => {
    if (!draft) return;
    setRevealTitleInput(draft.title || '');
    setRevealMessageInput(draft.message || draft.story || '');
    setContentsTextInput(Array.isArray(draft.contents) ? draft.contents.join('\n') : '');
    setTrackingLinksInput(linksToEditorRows(draft));
    setRevealDirty(false);
  }, []);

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

  useEffect(() => {
    if (!scheduleDirty) {
      setTargetInput(formatManilaDateTimeLocal(record.targetAt));
      setMessageInput(record.publicMessage || '');
    }
  }, [record.targetAt, record.publicMessage, scheduleDirty]);

  useEffect(() => {
    const saved = record.ownerDraft || record.reveal;
    if (!revealDirty && saved) {
      applyDraftToForm(saved);
    }
  }, [record.ownerDraft, record.reveal, revealDirty, applyDraftToForm]);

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

  const buildRevealPayload = (includeEmpty = false) => {
    const payload = {};
    const cleanedLinks = trackingLinksInput
      .map((row) => ({
        label: row.label.trim(),
        url: row.url.trim(),
      }))
      .filter((row) => row.label || row.url);

    if (includeEmpty || revealTitleInput.trim()) {
      payload.revealTitle = revealTitleInput.trim();
    }
    if (includeEmpty || revealMessageInput.trim()) {
      payload.revealMessage = revealMessageInput.trim();
    }
    if (includeEmpty || contentsTextInput.trim()) {
      payload.contentsText = contentsTextInput;
    }
    if (includeEmpty || cleanedLinks.length > 0) {
      payload.trackingLinks = cleanedLinks;
    }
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
          setOwnerStatus('Every tracking link must be a valid https:// URL (e.g. Grab or Lalamove).');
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

      if (endpoint === 'draft') {
        applyDraftToForm(data.draft);
        setTargetInput(formatManilaDateTimeLocal(data.targetAt));
        setMessageInput(data.publicMessage || '');
        setScheduleDirty(false);
        setOwnerStatus('Loaded saved draft & schedule.');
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
      } else if (endpoint === 'schedule') {
        setScheduleDirty(false);
        setOwnerStatus(data.targetAt ? `Updated (${data.state}).` : 'Schedule cleared (UNSCHEDULED).');
      } else if (endpoint === 'reveal-content') {
        if (data.draft) applyDraftToForm(data.draft);
        setOwnerStatus('Private reveal message, items & tracking links saved.');
      } else {
        setRevealDirty(false);
        setOwnerStatus(`Updated (${data.state}).`);
      }
    } catch {
      setOwnerStatus('Network error while contacting server.');
    } finally {
      setOwnerBusy(false);
    }
  };

  const updateLinkRow = (idx, key, value) => {
    setRevealDirty(true);
    setTrackingLinksInput((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [key]: value } : row))
    );
  };

  const addLinkRow = () => {
    setRevealDirty(true);
    setTrackingLinksInput((prev) =>
      prev.length >= 10 ? prev : [...prev, { ...EMPTY_LINK_ROW }]
    );
  };

  const removeLinkRow = (idx) => {
    setRevealDirty(true);
    setTrackingLinksInput((prev) => {
      if (prev.length <= 1) return [{ ...EMPTY_LINK_ROW }];
      return prev.filter((_, i) => i !== idx);
    });
  };

  const revealText = record.reveal?.message || record.reveal?.story || '';
  const revealLinks = normalizeRevealLinksForView(record.reveal);

  const handleCopyCountdownLink = async () => {
    const shareUrl = `${window.location.origin}/care-package/#countdown`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setOwnerStatus(`Copied share link: ${shareUrl}`);
    } catch {
      setOwnerStatus(`Share link: ${shareUrl}`);
    }
  };

  return (
    <section id="countdown" className="cp-mystery-section" aria-labelledby="cp-mystery-title">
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
            {Array.isArray(record.reveal.contents) && record.reveal.contents.length > 0 && (
              <div className="cp-reveal-packing-slip">
                <h4>Inside This Delivery</h4>
                <ul className="cp-reveal-list">
                  {record.reveal.contents.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {revealLinks.length > 0 && (
              <div className="cp-tracking-list">
                {revealLinks.map((link, idx) => (
                  <div key={`${link.href}-${idx}`} className="cp-tracking-box">
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cp-tracking-cta"
                    >
                      {link.label} →
                    </a>
                    <span className="cp-tracking-domain">{link.host}</span>
                  </div>
                ))}
              </div>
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

                <div className="cp-owner-inline-actions">
                  <button
                    type="button"
                    className="cp-btn-secondary"
                    disabled={ownerBusy}
                    onClick={async () => {
                      setScheduleDirty(false);
                      setRevealDirty(false);
                      await fetchState();
                      setOwnerStatus('Reloaded saved details.');
                    }}
                  >
                    Reload Saved Details
                  </button>
                  <button
                    type="button"
                    className="cp-btn-secondary"
                    onClick={handleCopyCountdownLink}
                  >
                    Copy Countdown Link
                  </button>
                </div>

                <label className="cp-owner-field">
                  <span>Comeback date &amp; time (Asia/Manila)</span>
                  <input
                    type="datetime-local"
                    value={targetInput}
                    onChange={(e) => {
                      setScheduleDirty(true);
                      setTargetInput(e.target.value);
                    }}
                  />
                </label>

                <label className="cp-owner-field">
                  <span>Sealed public note (optional)</span>
                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => {
                      setScheduleDirty(true);
                      setMessageInput(e.target.value);
                    }}
                    placeholder="Come back here with Chicooo when it's time."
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
                    className="cp-btn-secondary"
                    disabled={ownerBusy || !passphrase}
                    onClick={() => {
                      setTargetInput('');
                      runOwnerAction('schedule', { targetAt: null });
                    }}
                  >
                    Clear Schedule
                  </button>
                </div>

                <hr className="cp-owner-divider" />

                <label className="cp-owner-field">
                  <span>Reveal heading (shown after reveal)</span>
                  <input
                    type="text"
                    value={revealTitleInput}
                    onChange={(e) => {
                      setRevealDirty(true);
                      setRevealTitleInput(e.target.value);
                    }}
                    placeholder="A Special Delivery Is On Its Way"
                  />
                </label>

                <label className="cp-owner-field">
                  <span>Reveal message for Chica (shown after reveal)</span>
                  <textarea
                    rows={4}
                    value={revealMessageInput}
                    onChange={(e) => {
                      setRevealDirty(true);
                      setRevealMessageInput(e.target.value);
                    }}
                    placeholder="Write your personal message for when she opens this package..."
                  />
                </label>

                <label className="cp-owner-field">
                  <span>What’s inside / bullet points (optional, one per line)</span>
                  <textarea
                    rows={3}
                    value={contentsTextInput}
                    onChange={(e) => {
                      setRevealDirty(true);
                      setContentsTextInput(e.target.value);
                    }}
                    placeholder={'Pocari Sweat 2L\nKoolFever cooling sheets\nWarm hug from Chicooo'}
                  />
                </label>

                <div className="cp-owner-links-group">
                  <span className="cp-owner-group-label">
                    Delivery tracking links (Grab, Lalamove, etc.)
                  </span>
                  {trackingLinksInput.map((row, idx) => (
                    <div key={idx} className="cp-tracking-row">
                      <input
                        type="text"
                        aria-label={`Tracking link ${idx + 1} label`}
                        value={row.label}
                        onChange={(e) => updateLinkRow(idx, 'label', e.target.value)}
                        placeholder="Label (e.g. Grab – Watsons)"
                      />
                      <input
                        type="url"
                        aria-label={`Delivery tracking link ${idx + 1}`}
                        value={row.url}
                        onChange={(e) => updateLinkRow(idx, 'url', e.target.value)}
                        placeholder="https://app.grab.com/s/..."
                      />
                      <button
                        type="button"
                        className="cp-remove-link-btn"
                        aria-label={`Remove tracking link ${idx + 1}`}
                        onClick={() => removeLinkRow(idx)}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  {trackingLinksInput.length < 10 && (
                    <button
                      type="button"
                      className="cp-add-link-btn"
                      onClick={addLinkRow}
                    >
                      + Add another tracking link
                    </button>
                  )}
                </div>

                <div className="cp-owner-actions">
                  <button
                    type="button"
                    disabled={ownerBusy || !passphrase}
                    onClick={() => runOwnerAction('reveal-content', buildRevealPayload(true))}
                  >
                    Save Message &amp; Links
                  </button>
                  <button
                    type="button"
                    disabled={ownerBusy || !passphrase}
                    onClick={() => runOwnerAction('release', buildRevealPayload(false))}
                  >
                    Authorize Reveal
                  </button>
                  <button
                    type="button"
                    className="cp-btn-secondary"
                    disabled={ownerBusy || !passphrase}
                    onClick={() => runOwnerAction('seal')}
                  >
                    Re-seal
                  </button>
                  <button
                    type="button"
                    className="cp-btn-secondary"
                    disabled={ownerBusy || !passphrase}
                    onClick={() => runOwnerAction('trust-ip')}
                  >
                    Trust This IP
                  </button>
                  {record.deviceAuthorized && (
                    <button
                      type="button"
                      className="cp-btn-secondary"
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
