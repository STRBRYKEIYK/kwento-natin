import { Link } from 'react-router-dom';
import { SCENES, BOOKING, LETTER_PARAGRAPHS } from '../naka-reserve/content.js';
import { useReservationStory } from '../naka-reserve/useReservationStory.js';
import NakaReserveScene from './NakaReserveScene.jsx';
import '../styles/doomsday-type.css';
import './NakaReservePage.css';

export default function NakaReservePage() {
  const story = useReservationStory();
  const { scene, sceneIndex } = story;
  const hasPrevious = sceneIndex > 0;
  const seatsLabel = BOOKING.seats.join(' & ');

  return (
    <div className="nr-page" data-scene={scene.id} lang="tl">
      <div className="nr-ambient" aria-hidden="true">
        <div className="nr-ambient-glow" />
        <div className="nr-film-grain" />
      </div>

      {/* Single persistent audio element kept outside changing scenes */}
      <audio
        ref={story.audio.audioRef}
        src={story.audio.src}
        preload="none"
        onPlay={story.audio.onPlay}
        onPause={story.audio.onPause}
        onEnded={story.audio.onEnded}
        onError={story.audio.onError}
      />

      <header className="nr-topbar">
        <Link to={story.backHref} className="nr-back-link">
          <span aria-hidden="true">←</span>
          <span>Library</span>
        </Link>

        <span className="nr-topbar-stamp">
          <span className="nr-stamp-time">11:11</span>
          <span className="nr-stamp-sep" aria-hidden="true">
            ·
          </span>
          <span className="nr-stamp-label">Private Screening</span>
        </span>

        <button
          type="button"
          className={`nr-audio-btn${story.audio.playing ? ' is-playing' : ''}`}
          onClick={story.audio.toggle}
          aria-pressed={story.audio.playing}
          aria-label={story.audio.playing ? 'I-pause ang musika' : 'Patugtugin ang musika'}
        >
          <span className="nr-audio-icon" aria-hidden="true">
            {story.audio.playing ? '❚❚' : '♪'}
          </span>
          <span className="nr-audio-text">
            {story.audio.playing ? 'Musika · On' : 'Musika · Off'}
          </span>
        </button>
      </header>

      {story.audio.error ? (
        <div className="nr-audio-error-wrap">
          <p className="nr-audio-error" role="status">
            {story.audio.error}
          </p>
        </div>
      ) : null}

      <main className="nr-main">
        <div className="nr-progress-bar">
          <p className="nr-progress-status" role="status" aria-live="polite">
            Eksena {sceneIndex + 1} ng {SCENES.length} · {scene.eyebrow}
          </p>

          <nav className="nr-chapter-nav" aria-label="Mga eksena">
            {SCENES.map((chapter, index) => {
              const isCurrent = index === sceneIndex;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  className={`nr-chapter-btn${isCurrent ? ' is-current' : ''}`}
                  onClick={() => story.go(chapter.id)}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={`Eksena ${index + 1}: ${chapter.title}`}
                >
                  <span className="nr-chapter-dot" aria-hidden="true" />
                  <span className="nr-chapter-num" aria-hidden="true">
                    {index + 1}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Scene 0: The invitation */}
        {scene.id === 'intro' ? (
          <article className="nr-scene nr-scene--intro" key={scene.id}>
            <div className="nr-intro-stage">
              <NakaReserveScene sceneId={scene.id} seats={BOOKING.seats} showPlates={false} />
            </div>

            <div className="nr-intro-copy">
              <p className="nr-meta-line">
                <span className="nr-eyebrow">{scene.eyebrow}</span>
                <span className="nr-meta-dot" aria-hidden="true">
                  ·
                </span>
                <span className="nr-date">{scene.date}</span>
              </p>

              <h1 ref={story.headingRef} tabIndex={-1} className="nr-title nr-title--hero">
                {scene.title}
              </h1>

              <div className="nr-narration nr-narration--centered">
                {scene.narration.map((line, index) => (
                  <p key={index}>{line}</p>
                ))}
              </div>

              <div className="nr-actions nr-actions--centered">
                <button type="button" className="nr-btn nr-btn--primary" onClick={story.next}>
                  <span>{scene.action}</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </article>
        ) : null}

        {/* Scenes 1–3: Memory chapters */}
        {scene.id === 'september-10' ||
        scene.id === 'september-25' ||
        scene.id === 'november-6' ? (
          <article className={`nr-scene nr-scene--narrative nr-scene--${scene.id}`} key={scene.id}>
            <div className="nr-narrative-stage">
              <div className="nr-stage-sticky">
                <NakaReserveScene sceneId={scene.id} seats={BOOKING.seats} showPlates={false} />
                <p className="nr-stage-caption">
                  <span>{scene.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{scene.eyebrow}</span>
                </p>
              </div>
            </div>

            <div className="nr-narrative-copy">
              <header className="nr-scene-header">
                <p className="nr-meta-line">
                  <span className="nr-eyebrow">{scene.eyebrow}</span>
                  <span className="nr-meta-dot" aria-hidden="true">
                    ·
                  </span>
                  <span className="nr-date">{scene.date}</span>
                </p>

                <h1 ref={story.headingRef} tabIndex={-1} className="nr-title">
                  {scene.title}
                </h1>
              </header>

              {scene.messages.length > 0 ? (
                <ol className="nr-messages" aria-label="Mga totoong mensahe">
                  {scene.messages.map((message, index) => {
                    const isChico = message.speaker === 'CHICOOO';
                    return (
                      <li
                        key={`${scene.id}-${index}`}
                        className={`nr-message ${isChico ? 'nr-message--chico' : 'nr-message--chica'}`}
                      >
                        <div className="nr-message-meta">
                          <span className="nr-message-speaker">{message.speaker}</span>
                          <span className="nr-message-time">{message.time}</span>
                        </div>
                        <p className="nr-message-text">{message.text}</p>
                      </li>
                    );
                  })}
                </ol>
              ) : null}

              <div className="nr-narration">
                {scene.narration.map((line, index) => (
                  <p key={index}>{line}</p>
                ))}
              </div>

              <div className="nr-actions">
                {hasPrevious ? (
                  <button
                    type="button"
                    className="nr-btn nr-btn--secondary"
                    onClick={story.previous}
                    aria-label="Nakaraang eksena"
                  >
                    <span aria-hidden="true">←</span>
                    <span>Nakaraan</span>
                  </button>
                ) : null}

                <button type="button" className="nr-btn nr-btn--primary" onClick={story.next}>
                  <span>{scene.action}</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </article>
        ) : null}

        {/* Scene 4: Reservation premiere reveal */}
        {scene.id === 'reserved' ? (
          <article className="nr-scene nr-scene--reserved" key={scene.id}>
            <header className="nr-scene-header nr-scene-header--centered">
              <p className="nr-meta-line">
                <span className="nr-eyebrow">{scene.eyebrow}</span>
                <span className="nr-meta-dot" aria-hidden="true">
                  ·
                </span>
                <span className="nr-date">{scene.date}</span>
              </p>

              <h1 ref={story.headingRef} tabIndex={-1} className="nr-title nr-title--premiere">
                {scene.title}
              </h1>
            </header>

            <div className="nr-reserved-stage">
              <NakaReserveScene
                sceneId={scene.id}
                seats={BOOKING.seats}
                showPlates
                interactive
                onSelectSeat={() => story.go('letter')}
              />
            </div>

            <div className="nr-reserved-spread">
              <section className="nr-programme" aria-label="Mga detalye ng screening">
                <p className="nr-programme-kicker">Screening Programme</p>
                <h2 className="nr-programme-movie">{BOOKING.movie}</h2>

                <dl className="nr-programme-facts">
                  <div className="nr-programme-row">
                    <dt>Petsa</dt>
                    <dd>{BOOKING.date}</dd>
                  </div>
                  <div className="nr-programme-row">
                    <dt>Oras</dt>
                    <dd>{BOOKING.time}</dd>
                  </div>
                  <div className="nr-programme-row">
                    <dt>Lugar</dt>
                    <dd>
                      {BOOKING.venue} · {BOOKING.cinema}
                    </dd>
                  </div>
                  <div className="nr-programme-row">
                    <dt>Mga Upuan</dt>
                    <dd className="nr-programme-seats">{seatsLabel}</dd>
                  </div>
                </dl>

                <ul className="nr-programme-details" aria-label="Mga kasama sa plano">
                  {BOOKING.details.map((detail, index) => (
                    <li key={index}>{detail}</li>
                  ))}
                </ul>

                <p className="nr-countdown" data-arrived={story.countdown.arrived ? 'true' : 'false'}>
                  {story.countdown.label}
                </p>
              </section>

              <div className="nr-reserved-copy">
                <div className="nr-narration">
                  {scene.narration.map((line, index) => (
                    <p key={index}>{line}</p>
                  ))}
                </div>

                <div className="nr-actions">
                  {hasPrevious ? (
                    <button
                      type="button"
                      className="nr-btn nr-btn--secondary"
                      onClick={story.previous}
                      aria-label="Nakaraang eksena"
                    >
                      <span aria-hidden="true">←</span>
                      <span>Nakaraan</span>
                    </button>
                  ) : null}

                  <button
                    type="button"
                    className="nr-btn nr-btn--primary"
                    onClick={() => story.go('letter')}
                  >
                    <span>{scene.action}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </div>
          </article>
        ) : null}

        {/* Scene 5: Finale letter */}
        {scene.id === 'letter' ? (
          <article className="nr-scene nr-scene--letter" key={scene.id}>
            <div className="nr-letter-stage">
              <div className="nr-stage-sticky">
                <NakaReserveScene sceneId={scene.id} seats={BOOKING.seats} showPlates />
                <p className="nr-stage-caption nr-stage-caption--finale">
                  <span>{BOOKING.venue}</span>
                  <span aria-hidden="true">·</span>
                  <span>{BOOKING.cinema}</span>
                  <span aria-hidden="true">·</span>
                  <span>{seatsLabel}</span>
                </p>
              </div>
            </div>

            <section className="nr-letter-folio" aria-label="Liham para kay Chica">
              <p className="nr-meta-line">
                <span className="nr-eyebrow">{scene.eyebrow}</span>
                <span className="nr-meta-dot" aria-hidden="true">
                  ·
                </span>
                <span className="nr-date">{scene.date}</span>
              </p>

              <h1 ref={story.headingRef} tabIndex={-1} className="nr-title nr-title--finale">
                NAKA-RESERVE SA&apos;YO.
              </h1>
              <p className="nr-finale-subtitle">{scene.title}</p>

              <div className="nr-brass-rule" aria-hidden="true" />

              <div className="nr-letter-body">
                {LETTER_PARAGRAPHS.map((paragraph, index) => (
                  <p
                    key={index}
                    className={
                      index === LETTER_PARAGRAPHS.length - 1
                        ? 'nr-letter-signoff'
                        : index >= 3
                          ? 'nr-letter-promise'
                          : undefined
                    }
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <div className="nr-brass-rule" aria-hidden="true" />

              <div className="nr-actions nr-actions--finale">
                <Link to="/doomsday-clock/" className="nr-btn nr-btn--secondary">Tingnan ang Doomsday Clock</Link>
                <Link to="/doomsday-secret/" className="nr-btn nr-btn--secondary">May Munting Surprise</Link>
                <button type="button" className="nr-btn nr-btn--primary" onClick={story.replay}>
                  <span>{scene.action}</span>
                </button>

                {hasPrevious ? (
                  <button
                    type="button"
                    className="nr-btn nr-btn--secondary"
                    onClick={story.previous}
                    aria-label="Nakaraang eksena"
                  >
                    <span aria-hidden="true">←</span>
                    <span>Nakaraan</span>
                  </button>
                ) : null}

                <Link to={story.backHref} className="nr-library-return">
                  Balik sa Library
                </Link>
              </div>
            </section>
          </article>
        ) : null}
      </main>
    </div>
  );
}
