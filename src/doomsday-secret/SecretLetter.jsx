export default function SecretLetter({ title, paragraphs = [] }) {
  if (!title && !paragraphs.length) return null;

  return (
    <article className="ds-letter" aria-labelledby="ds-letter-heading">
      <div className="ds-letter-corners" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      <p className="ds-letter-eyebrow">A PERSONAL NOTE · 11:11 PM → 2:00 PM</p>
      {title ? (
        <h2 id="ds-letter-heading" className="ds-letter-title">
          {title}
        </h2>
      ) : null}
      <div className="ds-letter-rule" aria-hidden="true" />

      <div className="ds-letter-body">
        {paragraphs.map((item, index) => {
          const text = typeof item === 'string' ? item : item?.text;
          const kind = typeof item === 'string' ? 'body' : item?.kind || 'body';
          if (!text) return null;
          return (
            <p
              key={index}
              className={`ds-letter-p${kind === 'tagline' ? ' is-tagline' : ''}${kind === 'signoff' ? ' is-signoff' : ''}`}
            >
              {text}
            </p>
          );
        })}
      </div>
    </article>
  );
}
