import React from 'react';
import { Link } from 'react-router-dom';
import { libraryHref } from '../pages/libraryData.js';
import { KABISADO_META } from './content/scenes.js';

function formatClock(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function TopChrome({ phase, onOpenLetter, onReplay }) {
  return (
    <header className="kb-topbar">
      <Link to={libraryHref('/kabisado')} className="kb-top-link">
        ← Library
      </Link>

      <span className="kb-top-brand" aria-label={KABISADO_META.title}>
        KABISADO
      </span>

      <div className="kb-top-actions">
        {phase !== 'prologue' && (
          <button type="button" className="kb-top-btn" onClick={onOpenLetter}>
            Liham
          </button>
        )}
        {phase !== 'prologue' && (
          <button
            type="button"
            className="kb-top-btn kb-top-btn--subtle"
            onClick={onReplay}
            aria-label="Ulitin mula sa simula"
          >
            ↺
          </button>
        )}
      </div>
    </header>
  );
}

export function SceneControls({
  scenes,
  sceneIndex,
  onSelectScene,
  onPrev,
  onNext,
  audio,
  autoSync,
  onToggleAutoSync,
}) {
  const isFirst = sceneIndex <= 0;
  const isLast = sceneIndex >= scenes.length - 1;
  const current = scenes[sceneIndex] || scenes[0];

  const handleProgressClick = (e) => {
    if (audio.mode !== 'audio') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const fraction = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audio.seekToFraction(fraction);
  };

  return (
    <nav className="kb-dock" aria-label="Kontrol ng eksena at musika">
      <div className="kb-story-bars" aria-hidden="true">
        {scenes.map((scene, idx) => {
          let fill = 0;
          if (audio.mode === 'audio') {
            const span = Math.max(0.01, (scene.endCue ?? 1) - (scene.cue ?? 0));
            if (audio.progress >= (scene.endCue ?? 1)) fill = 100;
            else if (audio.progress > (scene.cue ?? 0)) {
              fill = Math.round(((audio.progress - (scene.cue ?? 0)) / span) * 100);
            }
          } else {
            fill = idx <= sceneIndex ? 100 : 0;
          }
          return (
            <button
              key={scene.id}
              type="button"
              tabIndex={-1}
              className={`kb-story-bar ${idx === sceneIndex ? 'is-current' : ''}`}
              onClick={() => onSelectScene(idx)}
            >
              <span className="kb-story-bar-fill" style={{ width: `${fill}%` }} />
            </button>
          );
        })}
      </div>

      <div className="kb-dock-row">
        <div className="kb-audio-cluster">
          <button
            type="button"
            className="kb-icon-btn"
            onClick={audio.togglePlay}
            aria-label={audio.playing ? 'I-pause ang musika' : 'Patugtugin ang musika'}
            title={audio.playing ? 'I-pause' : 'Patugtugin'}
          >
            {audio.playing ? (
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" />
                <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path d="M8 5.5v13l11-6.5-11-6.5z" fill="currentColor" />
              </svg>
            )}
          </button>

          {audio.mode === 'audio' && (
            <button
              type="button"
              className="kb-icon-btn"
              onClick={audio.toggleMute}
              aria-label={audio.muted ? 'I-unmute ang musika' : 'I-mute ang musika'}
              title={audio.muted ? 'Unmute' : 'Mute'}
            >
              {audio.muted ? (
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor" />
                  <line x1="16" y1="9" x2="21" y2="15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <line x1="21" y1="9" x2="16" y2="15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor" />
                  <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              )}
            </button>
          )}

          <div className="kb-audio-meta">
            {audio.playing && (
              <span className="kb-eq" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            )}
            <span className="kb-audio-label">
              {audio.error
                ? 'Tahimik na pagbabasa'
                : audio.mode === 'silent'
                  ? 'Tahimik'
                  : audio.playing
                    ? `${KABISADO_META.audioTitle} · ${formatClock(audio.currentTime)}`
                    : `${KABISADO_META.audioTitle} · Naka-pause`}
            </span>
            {audio.mode === 'audio' && !audio.error && (
              <button
                type="button"
                className={`kb-sync-pill ${autoSync ? 'is-on' : ''}`}
                onClick={onToggleAutoSync}
                aria-pressed={autoSync}
              >
                {autoSync ? 'Sync: On' : 'Manual'}
              </button>
            )}
          </div>
        </div>

        <div className="kb-nav-cluster">
          <button
            type="button"
            className="kb-nav-btn"
            onClick={onPrev}
            disabled={isFirst}
            aria-label="Nakaraang eksena"
          >
            ←
          </button>

          <div className="kb-chapter-dots" role="tablist" aria-label="Pitong eksena ng Kabisado">
            {scenes.map((scene, idx) => (
              <button
                key={scene.id}
                type="button"
                role="tab"
                aria-selected={idx === sceneIndex}
                aria-label={`${scene.num} — ${scene.title}`}
                title={`${scene.num} — ${scene.title}`}
                className={`kb-chapter-dot ${idx === sceneIndex ? 'is-active' : ''}`}
                onClick={() => onSelectScene(idx)}
              >
                <span className="kb-chapter-pill-text">{scene.shortTitle}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="kb-nav-btn"
            onClick={onNext}
            disabled={isLast}
            aria-label="Susunod na eksena"
          >
            →
          </button>
        </div>
      </div>

      <div className="kb-dock-caption" aria-live="polite">
        <span>{current.num} — {current.title}</span>
      </div>
    </nav>
  );
}
