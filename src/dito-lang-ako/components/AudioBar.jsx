import { useState } from 'react';

/**
 * Renders an optional authentic voice recording control when a verified audioSrc exists.
 * Hides the play button completely when audioSrc is missing or fails to load.
 */
export function AudioBar({ recording, audio }) {
  const [showTranscript, setShowTranscript] = useState(false);

  if (!recording?.audioSrc || audio.failedVoiceIds?.has(recording.id)) {
    return null;
  }

  const isPlaying = audio.activeVoiceId === recording.id && audio.voicePlaying;

  return (
    <div className="dla-audio-bar">
      <button
        type="button"
        className={`dla-audio-btn${isPlaying ? ' is-playing' : ''}`}
        onClick={() => void audio.toggleVoice(recording.id, recording.audioSrc)}
        aria-pressed={isPlaying}
      >
        <span className="dla-audio-icon" aria-hidden="true">
          {isPlaying ? '❚❚' : '▶'}
        </span>
        <span>{isPlaying ? 'I-pause ang boses ni Chico' : recording.label}</span>
        {recording.approxLength && (
          <span className="dla-audio-dur">{recording.approxLength}</span>
        )}
      </button>

      {recording.transcript && (
        <div className="dla-transcript-wrap">
          <button
            type="button"
            className="dla-text-link"
            onClick={() => setShowTranscript((prev) => !prev)}
            aria-expanded={showTranscript}
          >
            {showTranscript ? 'Itago ang transcript' : 'Basahin ang transcript'}
          </button>
          {showTranscript && (
            <p className="dla-transcript-text">{recording.transcript}</p>
          )}
        </div>
      )}
    </div>
  );
}
