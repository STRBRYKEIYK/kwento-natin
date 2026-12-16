import { useState } from 'react';
import {
  FRAMED_PROMISE,
  VOICE_RECORDINGS,
  WHATSAPP_CONFIG,
} from '../content/manifest.js';
import { AudioBar } from './AudioBar.jsx';

export function PromiseFrame({ audio, onClose, onTalkToChico }) {
  const [fullscreen, setFullscreen] = useState(false);
  const [copiedGreeting, setCopiedGreeting] = useState(false);

  const handleTalk = async () => {
    if (WHATSAPP_CONFIG.destinationUrl) {
      window.open(WHATSAPP_CONFIG.destinationUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    try {
      await navigator.clipboard?.writeText(FRAMED_PROMISE.fallbackGreeting);
      setCopiedGreeting(true);
    } catch {
      setCopiedGreeting(false);
    }
    onTalkToChico();
  };

  return (
    <div className={`dla-panel-body dla-promise${fullscreen ? ' is-fullscreen' : ''}`}>
      <div className="dla-promise-topbar">
        <p className="dla-kicker">{FRAMED_PROMISE.editionLabel}</p>
        <button
          type="button"
          className="dla-btn dla-btn--mini"
          onClick={() => setFullscreen((prev) => !prev)}
          aria-pressed={fullscreen}
        >
          {fullscreen ? 'Lumabas sa full-screen' : 'Full-screen reading'}
        </button>
      </div>

      <article className="dla-framed-parchment">
        <h2 id="dla-panel-title" className="dla-promise-heading">
          {FRAMED_PROMISE.heading}
        </h2>

        <AudioBar recording={VOICE_RECORDINGS.promise} audio={audio} />

        <p className="dla-promise-salutation">{FRAMED_PROMISE.salutation}</p>

        <div className="dla-promise-paragraphs">
          {FRAMED_PROMISE.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <div className="dla-promise-signoff">
          <p>{FRAMED_PROMISE.signOff}</p>
          <p className="dla-promise-signature">{FRAMED_PROMISE.signature}</p>
        </div>
      </article>

      <div className="dla-promise-end">
        <p className="dla-promise-end-line">{FRAMED_PROMISE.endLine}</p>
        {copiedGreeting && (
          <p className="dla-status-line" role="status">
            Na-copy na ang mensahe para kay Chico.
          </p>
        )}
        <div className="dla-promise-actions">
          <button type="button" className="dla-btn dla-btn--primary" onClick={onClose}>
            Balik sa ating room
          </button>
          <button
            type="button"
            className="dla-btn dla-btn--secondary"
            onClick={() => void handleTalk()}
          >
            Kausapin si Chico
          </button>
        </div>
      </div>
    </div>
  );
}
