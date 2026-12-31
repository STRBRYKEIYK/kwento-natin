export function InteractiveEnvelope({
  number,
  title,
  subtitle,
  stamp,
  featured = false,
  isRead = false,
  locked = false,
  onOpen,
}) {
  return (
    <button
      type="button"
      className={`ny27-envelope ${featured ? 'is-featured' : ''} ${isRead ? 'is-read' : ''} ${locked ? 'is-locked' : ''}`}
      onClick={onOpen}
      disabled={locked}
      aria-label={`${locked ? 'Locked letter: ' : 'Open letter '}${number}: ${title}`}
    >
      <span className="ny27-envelope__peek" aria-hidden="true" />
      <span className="ny27-envelope__seams" aria-hidden="true" />
      <span className="ny27-envelope__flap" aria-hidden="true" />
      <span className="ny27-envelope__body">
        <span className="ny27-envelope__meta">
          <span>Letter {number}</span>
          <span>{isRead ? 'Opened' : locked ? 'Sealed' : stamp}</span>
        </span>
        <span className="ny27-envelope__seal" aria-hidden="true">
          {featured ? '♥' : '♡'}
        </span>
        <span className="ny27-envelope__title">{title}</span>
        <span className="ny27-envelope__sub">{subtitle}</span>
      </span>
    </button>
  );
}
