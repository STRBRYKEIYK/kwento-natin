import { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  LISTENING_NOOK,
  VOICE_RECORDINGS,
  WHATSAPP_CONFIG,
} from '../content/manifest.js';
import { AudioBar } from './AudioBar.jsx';

export function ListeningNook({
  audio,
  onClose,
  onNavigateObject,
  startOnStarters = false,
  registerCloseGuard,
}) {
  const [draft, setDraft] = useState('');
  const [doneShown, setDoneShown] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const [copiedStarterIdx, setCopiedStarterIdx] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [showStarters, setShowStarters] = useState(startOnStarters);

  const textareaId = useId();
  const privacyId = useId();
  const textareaRef = useRef(null);
  const startersRef = useRef(null);
  const clearTimerRef = useRef(null);

  useEffect(() => {
    if (startOnStarters) {
      setShowStarters(true);
      startersRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
    }
  }, [startOnStarters]);

  useEffect(() => {
    return () => {
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    };
  }, []);

  const attemptClose = useCallback(() => {
    if (draft.trim().length > 0 && !confirmClear) {
      setConfirmClear(true);
      return false;
    }
    setDraft('');
    setConfirmClear(false);
    onClose();
    return true;
  }, [confirmClear, draft, onClose]);

  useEffect(() => {
    registerCloseGuard?.(attemptClose);
    return () => registerCloseGuard?.(null);
  }, [attemptClose, registerCloseGuard]);

  const handleChoice = (choice) => {
    if (choice.target === 'pad') {
      textareaRef.current?.focus();
      return;
    }
    if (choice.target === 'talk') {
      if (WHATSAPP_CONFIG.destinationUrl) {
        window.open(WHATSAPP_CONFIG.destinationUrl, '_blank', 'noopener,noreferrer');
      } else {
        setShowStarters(true);
        startersRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
      }
      return;
    }
    onNavigateObject(choice.target);
  };

  const handleCopyDraft = async () => {
    if (!draft.trim()) {
      setCopyStatus('Walang nakasulat na i-ko-copy — okay lang kahit blangko.');
      return;
    }
    try {
      await navigator.clipboard.writeText(draft);
      setCopyStatus('Na-copy na ang draft mo. Ikaw ang bahala kung gusto mong i-send kay Chico.');
    } catch {
      setCopyStatus('Hindi ma-access ang clipboard; pwede mong i-select at i-copy nang mano-mano.');
    }
    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    clearTimerRef.current = setTimeout(() => setCopyStatus(''), 4000);
  };

  const handleCopyStarter = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStarterIdx(index);
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
      clearTimerRef.current = setTimeout(() => setCopiedStarterIdx(null), 3200);
    } catch {
      setCopiedStarterIdx(index);
    }
  };

  const handleClearAndBack = () => {
    if (draft.trim().length > 0 && !confirmClear) {
      setConfirmClear(true);
      return;
    }
    setDraft('');
    setConfirmClear(false);
    onClose();
  };

  return (
    <div className="dla-panel-body dla-listening">
      <div className="dla-two-seat-header" aria-hidden="true">
        <span className="dla-seat-cushion" />
        <span className="dla-seat-divider" />
        <span className="dla-seat-cushion" />
      </div>

      <p className="dla-kicker">SOFA · {LISTENING_NOOK.title.toUpperCase()}</p>
      <h2 id="dla-panel-title" className="dla-panel-title">
        {LISTENING_NOOK.question}
      </h2>

      <div className="dla-choice-row" role="group" aria-label="Mga pwedeng piliin">
        {LISTENING_NOOK.choices.map((choice) => (
          <button
            key={choice.id}
            type="button"
            className={`dla-choice-pill${choice.target === 'talk' && showStarters ? ' is-active' : ''}`}
            onClick={() => handleChoice(choice)}
          >
            {choice.label}
          </button>
        ))}
      </div>

      <div className="dla-listening-card">
        <p className="dla-listening-copy">{LISTENING_NOOK.openingCopy}</p>
        <AudioBar recording={VOICE_RECORDINGS.listening} audio={audio} />

        <div className="dla-pad-group">
          <label htmlFor={textareaId} className="dla-pad-label">
            {LISTENING_NOOK.textareaLabel}
          </label>
          <p id={privacyId} className="dla-privacy-note">
            {LISTENING_NOOK.privacyNote}
          </p>
          <textarea
            ref={textareaRef}
            id={textareaId}
            aria-describedby={privacyId}
            className="dla-thought-pad"
            rows={5}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              if (confirmClear) setConfirmClear(false);
            }}
            placeholder={LISTENING_NOOK.textareaPlaceholder}
          />
        </div>

        {copyStatus && (
          <p className="dla-status-line" role="status">
            {copyStatus}
          </p>
        )}

        {doneShown && (
          <div className="dla-done-callout" role="status">
            <p>{LISTENING_NOOK.doneCopy}</p>
          </div>
        )}

        {confirmClear && (
          <div className="dla-confirm-box" role="alertdialog" aria-label="Kumpirmahin ang pagbura ng draft">
            <p>
              May nakasulat ka pa sa private draft. Sigurado ka bang buburahin ito at babalik sa room?
            </p>
            <div className="dla-confirm-actions">
              <button
                type="button"
                className="dla-btn dla-btn--danger"
                onClick={() => {
                  setDraft('');
                  setConfirmClear(false);
                  onClose();
                }}
              >
                Oo, burahin at bumalik
              </button>
              <button
                type="button"
                className="dla-btn dla-btn--ghost"
                onClick={() => setConfirmClear(false)}
              >
                Ituloy lang ang pagsusulat
              </button>
            </div>
          </div>
        )}

        <div className="dla-pad-actions">
          <button
            type="button"
            className="dla-btn dla-btn--primary"
            onClick={() => setDoneShown(true)}
          >
            {LISTENING_NOOK.doneButtonLabel}
          </button>
          <button
            type="button"
            className="dla-btn dla-btn--secondary"
            onClick={() => void handleCopyDraft()}
          >
            {LISTENING_NOOK.copyButtonLabel}
          </button>
          <button
            type="button"
            className="dla-btn dla-btn--ghost"
            onClick={handleClearAndBack}
          >
            {LISTENING_NOOK.clearButtonLabel}
          </button>
          <button
            type="button"
            className="dla-btn dla-btn--ghost"
            onClick={attemptClose}
          >
            {LISTENING_NOOK.backButtonLabel}
          </button>
        </div>
      </div>

      <div ref={startersRef} className="dla-starters-box">
        <div className="dla-starters-head">
          <h3>{LISTENING_NOOK.startersHeading}</h3>
          <button
            type="button"
            className="dla-text-link"
            onClick={() => setShowStarters((prev) => !prev)}
            aria-expanded={showStarters}
          >
            {showStarters ? 'Itago muna' : 'Tingnan ang mga pwedeng sabihin'}
          </button>
        </div>

        {showStarters && (
          <>
            <p className="dla-starters-note">{LISTENING_NOOK.startersNote}</p>
            <ul className="dla-starters-list">
              {LISTENING_NOOK.starters.map((line, index) => (
                <li key={line} className="dla-starter-item">
                  <span>{line}</span>
                  <button
                    type="button"
                    className="dla-btn dla-btn--mini"
                    onClick={() => void handleCopyStarter(line, index)}
                  >
                    {copiedStarterIdx === index ? 'Na-copy!' : 'Copy'}
                  </button>
                </li>
              ))}
            </ul>
            {WHATSAPP_CONFIG.destinationUrl && (
              <a
                href={WHATSAPP_CONFIG.destinationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="dla-btn dla-btn--primary"
              >
                Buksan ang chat kay Chico
              </a>
            )}
          </>
        )}
      </div>
    </div>
  );
}
