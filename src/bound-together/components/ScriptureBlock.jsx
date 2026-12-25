import { motion } from 'framer-motion';

export function ScriptureBlock({
  eyebrow,
  verse,
  reference,
  contextNote,
  tone = 'dark',
  className = '',
}) {
  return (
    <motion.figure
      className={`bt-scripture bt-scripture--${tone} ${className}`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      {eyebrow ? <p className="bt-eyebrow bt-scripture__eyebrow">{eyebrow}</p> : null}
      <blockquote className="bt-scripture__quote">“{verse}”</blockquote>
      <figcaption className="bt-scripture__ref">
        <span className="bt-scripture__rule" aria-hidden="true" />
        <span>{reference}</span>
        <span className="bt-scripture__rule" aria-hidden="true" />
      </figcaption>
      {contextNote ? <p className="bt-scripture__context">{contextNote}</p> : null}
    </motion.figure>
  );
}
