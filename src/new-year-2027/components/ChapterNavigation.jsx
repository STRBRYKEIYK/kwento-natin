import { useState } from 'react';
import { CHAPTERS } from '../data/chaptersData.js';
import { useExperience } from '../context/ExperienceProvider.jsx';

export function ChapterNavigation() {
  const { activeAct, scrollToAct, isUnlocked, audio, performance } = useExperience();
  const [showControls, setShowControls] = useState(false);

  return (
    <nav className="ny27-dock" aria-label="Chapter navigation">
      <div className="ny27-dock__inner">
        <div className="ny27-dock__chapters" role="list">
          {CHAPTERS.map(chapter => {
            const locked = chapter.requiresMidnight && !isUnlocked;
            const active = activeAct === chapter.id;
            return (
              <button
                key={chapter.id}
                type="button"
                role="listitem"
                className={`ny27-dock__pill ${active ? 'is-active' : ''} ${locked ? 'is-locked' : ''}`}
                onClick={() => scrollToAct(chapter.id)}
                aria-current={active ? 'step' : undefined}
                aria-label={`Act ${chapter.roman}: ${chapter.title}${locked ? ' (unlocks at midnight)' : ''}`}
                title={`${chapter.roman} · ${chapter.title}`}
              >
                <span className="ny27-dock__roman">{chapter.roman}</span>
                <span className="ny27-dock__label">{chapter.shortTitle}</span>
              </button>
            );
          })}
        </div>

        <div className="ny27-dock__actions">
          <button
            type="button"
            className={`ny27-dock__icon-btn ${audio.enabled ? 'is-on' : ''}`}
            onClick={audio.toggleAudio}
            aria-pressed={audio.enabled}
            aria-label={audio.enabled ? 'Mute ambient sound' : 'Play ambient sound'}
            title={audio.enabled ? 'Sound on' : 'Sound off (optional)'}
          >
            {audio.enabled ? '♪' : '♪̸'}
          </button>

          <button
            type="button"
            className={`ny27-dock__icon-btn ${showControls ? 'is-on' : ''}`}
            onClick={() => setShowControls(v => !v)}
            aria-expanded={showControls}
            aria-label="Reading and audio settings"
            title="Settings"
          >
            ⋯
          </button>
        </div>
      </div>

      {showControls ? (
        <div className="ny27-dock__popover" role="region" aria-label="Reading and sound settings">
          <label className="ny27-dock__control">
            <span>Volume</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={audio.volume}
              onChange={e => audio.setVolume(e.target.value)}
              aria-label="Ambient audio volume"
            />
          </label>
          <button
            type="button"
            className="ny27-dock__toggle-btn"
            aria-pressed={performance.readingMode}
            onClick={() => performance.setReadingMode(v => !v)}
          >
            {performance.readingMode ? 'Calm reading mode: ON' : 'Calm reading mode: OFF'}
          </button>
        </div>
      ) : null}
    </nav>
  );
}
