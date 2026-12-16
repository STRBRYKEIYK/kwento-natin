import { useState } from 'react';

function formatClock(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

/**
 * Voice-note player card for authentic owner recordings.
 * Hides controls completely if audioSrc is missing or fails to load.
 */
export function AudioBar({ recording, audio }) {
  const [showScript, setShowScript] = useState(false);

  if (!recording?.audioSrc || audio.failedVoiceIds?.has(recording.id)) {
    return null;
  }

  const isActive = audio.activeVoiceId === recording.id;
  const isPlaying = isActive && audio.voicePlaying;
  const maxDuration = isActive && audio.duration > 0 ? audio.duration : 100;
  const progressValue = isActive && audio.duration > 0 ? audio.currentTime : 0;
  const paragraphs =
    Array.isArray(recording.paragraphs) && recording.paragraphs.length > 0
      ? recording.paragraphs
      : recording.transcript
        ? [recording.transcript]
        : [];

  return (
    <div className={`dla-voice-card${isPlaying ? ' is-playing' : ''}`}>
      <div className="dla-voice-header">
        <div className="dla-voice-title-group">
          <span className="dla-voice-num">BOSES NI CHICO · {recording.number}</span>
          <p className="dla-voice-title">{recording.title}</p>
          {recording.badge && <span className="dla-voice-badge">{recording.badge}</span>}
        </div>

        <span className="dla-voice-time">
          {isActive && audio.duration > 0
            ? `${formatClock(audio.currentTime)} / ${formatClock(audio.duration)}`
            : recording.approxLength}
        </span>
      </div>

      <div className="dla-voice-controls">
        <button
          type="button"
          className={`dla-voice-play${isPlaying ? ' is-playing' : ''}`}
          onClick={() => void audio.toggleVoice(recording.id, recording.audioSrc)}
          aria-pressed={isPlaying}
          aria-label={
            isPlaying
              ? `I-pause: ${recording.label}`
              : `Pakinggan: ${recording.label}`
          }
        >
          <span className="dla-audio-icon" aria-hidden="true">
            {isPlaying ? '❚❚' : '▶'}
          </span>
          <span>{isPlaying ? 'I-pause' : 'Pakinggan'}</span>
        </button>

        <div className="dla-voice-scrub">
          <input
            type="range"
            min="0"
            max={maxDuration}
            step="0.5"
            value={progressValue}
            disabled={!isActive || audio.duration <= 0}
            aria-label={`Audio progress para sa ${recording.title}`}
            className="dla-voice-range"
            onChange={(event) => audio.seekVoice(event.target.value)}
          />
        </div>

        {isPlaying && (
          <span className="dla-voice-wave" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        )}
      </div>

      {paragraphs.length > 0 && (
        <div className="dla-voice-script-wrap">
          <button
            type="button"
            className="dla-voice-script-toggle"
            onClick={() => setShowScript((prev) => !prev)}
            aria-expanded={showScript}
          >
            {showScript ? 'Itago ang buong script' : 'Basahin ang script habang nakikinig'}
          </button>

          {showScript && (
            <div className="dla-voice-script">
              {paragraphs.map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
