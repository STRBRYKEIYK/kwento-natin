import { motion } from 'framer-motion';

export function HandwrittenSignature({ name = 'Your Chico', signoff, align = 'left', className = '' }) {
  return (
    <div className={`bt-signature bt-signature--${align} ${className}`}>
      {signoff ? <p className="bt-signature__signoff">{signoff}</p> : null}
      <span className="bt-signature__name">{name}</span>
      <svg
        className="bt-signature__flourish"
        viewBox="0 0 220 18"
        fill="none"
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        <motion.path
          d="M6 12 C56 4, 134 16, 214 6"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 0.78 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1.25, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </div>
  );
}
