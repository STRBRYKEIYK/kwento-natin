import { useState } from 'react';
import { QUIET_WINDOW, SCENE_MEDIA, VOICE_RECORDINGS } from '../content/manifest.js';
import { AudioBar } from './AudioBar.jsx';

export function QuietWindow({ audio, onClose }) {
  const [imageReady, setImageReady] = useState(true);

  return (
    <div className="dla-panel-body dla-quiet">
      <p className="dla-kicker">BINTANA · TAHIMIK LANG MUNA</p>
      <h2 id="dla-panel-title" className="dla-panel-title">
        {QUIET_WINDOW.heading}
      </h2>
      <p className="dla-quiet-sub">{QUIET_WINDOW.subheading}</p>

      <div className="dla-window-frame">
        {imageReady ? (
          <img
            src={SCENE_MEDIA.window}
            alt="Tanawin sa labas ng kahoy na bintana sa isang maulan at tahimik na gabi"
            className="dla-window-photo"
            onError={() => setImageReady(false)}
          />
        ) : (
          <div className="dla-window-fallback" aria-hidden="true" />
        )}
        <div className="dla-window-rain" aria-hidden="true" />
        <div className="dla-window-curtain-left" aria-hidden="true" />
        <div className="dla-window-curtain-right" aria-hidden="true" />
      </div>

      <p className="dla-quiet-note">{QUIET_WINDOW.companionNote}</p>
      <AudioBar recording={VOICE_RECORDINGS.quiet} audio={audio} />

      <div className="dla-ambience-box">
        <button
          type="button"
          className={`dla-btn ${audio.ambientEnabled ? 'dla-btn--primary' : 'dla-btn--secondary'}`}
          onClick={() => void audio.toggleAmbient()}
          aria-pressed={audio.ambientEnabled}
        >
          {audio.ambientEnabled ? 'Patayin ang tunog ng ulan' : 'Pakinggan ang marahang ulan'}
        </button>

        {audio.ambientEnabled && (
          <label className="dla-volume-control">
            <span>Lakas ng ulan</span>
            <input
              type="range"
              min="0.05"
              max="1"
              step="0.05"
              value={audio.volume}
              onChange={(event) => audio.setVolume(event.target.value)}
            />
          </label>
        )}
      </div>

      <div className="dla-panel-footer">
        <button type="button" className="dla-btn dla-btn--ghost" onClick={onClose}>
          Balik sa room
        </button>
      </div>
    </div>
  );
}
