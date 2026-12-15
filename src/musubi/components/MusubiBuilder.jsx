import React, { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ASSEMBLY_COMPLETE,
  ASSEMBLY_HINTS,
  ASSEMBLY_STEPS,
} from '../content/musubiData.js';

/**
 * Interactive 6-step Spam Musubi builder following Chef Chico's exact bottom-to-top sequence:
 * 1. Nori strip laid flat
 * 2. Rectangular steamed egg
 * 3. Thin glossy teriyaki-style sauce (oyster sauce + ketchup + sugar + black pepper)
 * 4. Molded Japanese rice
 * 5. Glazed Chicken Spam
 * 6. Wrap the nori around the stack, leaving both ends visible
 */
export function MusubiBuilder({ onPlayStep, onPlayHint, onCelebrate }) {
  const [placedCount, setPlacedCount] = useState(0);
  const [feedback, setFeedback] = useState(
    'Tap “Add Next Layer” or choose any layer below — from bottom to top.',
  );
  const [hintActive, setHintActive] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [showPhotoView, setShowPhotoView] = useState(true);

  const isComplete = placedCount >= ASSEMBLY_STEPS.length;
  const nextStep = ASSEMBLY_STEPS[placedCount] || null;
  const progressPercent = Math.round((placedCount / ASSEMBLY_STEPS.length) * 100);
  const hasNori = placedCount >= 1;
  const hasEgg = placedCount >= 2;
  const hasSauce = placedCount >= 3;
  const hasRice = placedCount >= 4;
  const hasSpam = placedCount >= 5;
  const isWrapped = placedCount >= 6;

  const attemptPlaceStep = useCallback(
    (stepId) => {
      if (placedCount >= ASSEMBLY_STEPS.length) return;
      const expected = ASSEMBLY_STEPS[placedCount];
      if (stepId === expected.id) {
        const nextCount = placedCount + 1;
        setPlacedCount(nextCount);
        setHintActive(false);
        onPlayStep?.(stepId);
        if (nextCount === ASSEMBLY_STEPS.length) {
          setShowPhotoView(true);
          setFeedback(ASSEMBLY_COMPLETE.headline);
          onCelebrate?.();
        } else {
          const upcoming = ASSEMBLY_STEPS[nextCount];
          setFeedback(`Placed ${expected.shortLabel}! Next: ${upcoming.shortLabel}.`);
        }
      } else {
        setHintActive(true);
        onPlayHint?.();
        setFeedback(ASSEMBLY_HINTS[expected.id]);
      }
    },
    [onCelebrate, onPlayHint, onPlayStep, placedCount],
  );

  const handleBack = () => {
    if (placedCount <= 0) return;
    const prev = placedCount - 1;
    setPlacedCount(prev);
    setHintActive(false);
    setFeedback(
      prev === 0
        ? 'Back at the wooden board. Start with the crisp nori strip.'
        : `Stepped back. Next layer: ${ASSEMBLY_STEPS[prev].shortLabel}.`,
    );
  };

  const handleReset = () => {
    setPlacedCount(0);
    setHintActive(false);
    setShowPhotoView(true);
    setFeedback('Board cleared! Tap or drag layer 1 (Nori Strip) to build our musubi again.');
  };

  const handleSkip = () => {
    setPlacedCount(ASSEMBLY_STEPS.length);
    setHintActive(false);
    setShowPhotoView(true);
    setFeedback(ASSEMBLY_COMPLETE.headline);
    onCelebrate?.();
  };

  const handleDragStart = (event, stepId) => {
    if (event.dataTransfer) {
      event.dataTransfer.setData('text/plain', stepId);
      event.dataTransfer.effectAllowed = 'move';
    }
  };

  const handleDropOnBoard = (event) => {
    event.preventDefault();
    setDragOver(false);
    const stepId = event.dataTransfer?.getData('text/plain');
    if (stepId) {
      attemptPlaceStep(stepId);
    }
  };

  return (
    <div className="ms-builder" data-testid="musubi-builder">
      <div className="ms-builder-header">
        <div className="ms-builder-status-col">
          <p className="ms-builder-progress" aria-live="polite">
            Step {Math.min(placedCount, ASSEMBLY_STEPS.length)} of {ASSEMBLY_STEPS.length}
            {isComplete ? ' · Completed!' : nextStep ? ` · Next: ${nextStep.shortLabel}` : ''}
          </p>
          <div className="ms-builder-meter" aria-hidden="true">
            <span className="ms-builder-meter-fill" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>
        <div className="ms-builder-controls">
          <button
            type="button"
            className="ms-btn ms-btn-ghost ms-btn-sm"
            onClick={handleBack}
            disabled={placedCount === 0}
          >
            Back
          </button>
          <button
            type="button"
            className="ms-btn ms-btn-ghost ms-btn-sm"
            onClick={handleReset}
            disabled={placedCount === 0}
          >
            Reset
          </button>
          {!isComplete && (
            <button
              type="button"
              className="ms-btn ms-btn-ghost ms-btn-sm"
              onClick={handleSkip}
            >
              Skip to Finished Photo
            </button>
          )}
        </div>
      </div>

      <div className="ms-builder-grid">
        {/* Visual Assembly Stage */}
        <div
          className={`ms-stage-card ${dragOver ? 'is-drag-over' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDropOnBoard}
          aria-label="Musubi assembly wooden board"
        >
          {isComplete && showPhotoView ? (
            <motion.div
              className="ms-complete-reveal"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45 }}
            >
              <div className="ms-complete-photo-frame">
                <img
                  src={ASSEMBLY_COMPLETE.photoSrc}
                  alt={ASSEMBLY_COMPLETE.photoAlt}
                  className="ms-complete-photo"
                  loading="lazy"
                />
                <span className="ms-complete-stamp">{ASSEMBLY_COMPLETE.timestamp}</span>
              </div>
              <p className="ms-complete-headline">{ASSEMBLY_COMPLETE.headline}</p>
              <blockquote className="ms-complete-quote">
                “{ASSEMBLY_COMPLETE.quote}”
              </blockquote>
              <button
                type="button"
                className="ms-btn ms-btn-outline"
                onClick={() => setShowPhotoView(false)}
              >
                Inspect Layered Stack
              </button>
            </motion.div>
          ) : (
            <div className="ms-svg-stage">
              <svg
                viewBox="0 0 440 280"
                className="ms-assembly-svg"
                role="img"
                aria-label={`Musubi assembly preview showing ${placedCount} of 6 layers placed`}
              >
                <defs>
                  <linearGradient id="boardWood" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#DEC09A" />
                    <stop offset="100%" stopColor="#BA9265" />
                  </linearGradient>
                  <linearGradient id="eggRect" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#F8D88A" />
                    <stop offset="100%" stopColor="#E6B654" />
                  </linearGradient>
                  <linearGradient id="glossyGlaze" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#8A3B1B" stopOpacity="0.88" />
                    <stop offset="50%" stopColor="#B85C32" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#7C3216" stopOpacity="0.88" />
                  </linearGradient>
                  <linearGradient id="spamTop" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#C16E44" />
                    <stop offset="55%" stopColor="#AD603B" />
                    <stop offset="100%" stopColor="#7A3B1E" />
                  </linearGradient>
                  <linearGradient id="noriLeaf" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#354B37" />
                    <stop offset="100%" stopColor="#1E2D20" />
                  </linearGradient>
                </defs>

                {/* Wooden Board */}
                <rect x="28" y="212" width="384" height="36" rx="14" fill="url(#boardWood)" stroke="#8E6840" strokeWidth="1.5" />
                <path d="M52 224 Q220 219 388 225" stroke="#8E6840" strokeOpacity="0.28" strokeWidth="1.2" fill="none" />

                {/* 1. Bottom Nori Strip */}
                {hasNori && (
                  <motion.g
                    data-layer="nori"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                  >
                    <rect
                      x={isWrapped ? 96 : 56}
                      y="200"
                      width={isWrapped ? 248 : 328}
                      height="14"
                      rx="5"
                      fill="url(#noriLeaf)"
                    />
                    {!isWrapped && (
                      <text x="220" y="210" textAnchor="middle" fill="#D5E3D6" fontSize="8" fontFamily="sans-serif" letterSpacing="1.5">
                        CRISP NORI STRIP
                      </text>
                    )}
                  </motion.g>
                )}

                {/* 2. Rectangular Steamed Egg (sits directly on nori) */}
                {hasEgg && (
                  <motion.g
                    data-layer="egg"
                    initial={{ opacity: 0, y: -14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                  >
                    <rect x="96" y="158" width="248" height="44" rx="12" fill="url(#eggRect)" stroke="#C69335" strokeWidth="1.4" />
                    <path d="M114 170 H326" stroke="#FFF4D2" strokeOpacity="0.55" strokeWidth="2.5" strokeLinecap="round" />
                  </motion.g>
                )}

                {/* 3. Thin Glossy Teriyaki-Style Sauce between egg and rice */}
                {hasSauce && (
                  <motion.g
                    data-layer="sauce"
                    initial={{ opacity: 0, scaleX: 0.88 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    transition={{ duration: 0.28 }}
                  >
                    <rect x="102" y="152" width="236" height="7" rx="3.5" fill="url(#glossyGlaze)" />
                    <path d="M122 155 H254 M278 155 H316" stroke="#FCE2C2" strokeOpacity="0.72" strokeWidth="1.6" strokeLinecap="round" />
                    <ellipse cx="148" cy="159" rx="4" ry="2.2" fill="#9A4523" />
                    <ellipse cx="294" cy="159" rx="3.5" ry="2" fill="#9A4523" />
                  </motion.g>
                )}

                {/* 4. Molded Japanese Rice (above egg + sauce) */}
                {hasRice && (
                  <motion.g
                    data-layer="rice"
                    initial={{ opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 270, damping: 24 }}
                  >
                    <rect x="92" y="96" width="256" height="58" rx="14" fill="#FFFDF8" stroke="#DDD1BA" strokeWidth="1.5" />
                    <g fill="#293B2B" opacity="0.62">
                      <circle cx="128" cy="116" r="2.2" />
                      <circle cx="156" cy="134" r="1.8" />
                      <circle cx="292" cy="114" r="2.2" />
                      <circle cx="316" cy="136" r="1.9" />
                      <circle cx="144" cy="142" r="1.7" />
                      <circle cx="276" cy="132" r="2.1" />
                    </g>
                    {!isWrapped && (
                      <g stroke="#CBBFA8" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.65">
                        <path d="M170 86 Q164 74 172 64" />
                        <path d="M220 84 Q226 72 218 62" />
                        <path d="M268 86 Q262 74 270 64" />
                      </g>
                    )}
                  </motion.g>
                )}

                {/* 5. Glazed Chicken Spam (top) */}
                {hasSpam && (
                  <motion.g
                    data-layer="spam"
                    initial={{ opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 270, damping: 23 }}
                  >
                    <rect x="98" y="58" width="244" height="40" rx="12" fill="url(#spamTop)" stroke="#6C3318" strokeWidth="1.5" />
                    <path d="M122 69 H252" stroke="#F8CFA9" strokeOpacity="0.48" strokeWidth="3.5" strokeLinecap="round" />
                  </motion.g>
                )}

                {/* 6. Wrapped Nori Band (leaves ends visible!) */}
                {isWrapped && (
                  <motion.g
                    data-layer="wrap"
                    initial={{ opacity: 0, scaleY: 0.72 }}
                    animate={{ opacity: 1, scaleY: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                  >
                    <rect x="172" y="52" width="96" height="162" rx="7" fill="url(#noriLeaf)" stroke="#142015" strokeWidth="1.5" />
                    <path d="M188 68 V198 M206 64 V202 M252 68 V198" stroke="#4F6E52" strokeOpacity="0.34" strokeWidth="1.8" strokeLinecap="round" />
                  </motion.g>
                )}

                {placedCount === 0 && (
                  <text x="220" y="142" textAnchor="middle" fill="#6F5948" fontSize="14" fontFamily="Georgia, serif" fontStyle="italic">
                    Tap “Add Next Layer” or “1. Nori Strip” below...
                  </text>
                )}
              </svg>

              {/* Layer order readout */}
              <div className="ms-layer-badges" aria-label="Placed layers from bottom to top">
                {ASSEMBLY_STEPS.map((step, idx) => {
                  const placed = idx < placedCount;
                  return (
                    <span
                      key={step.id}
                      className={`ms-layer-pill ${placed ? 'is-placed' : ''}`}
                    >
                      {step.stepNum}. {step.shortLabel}
                    </span>
                  );
                })}
              </div>

              {isComplete && !showPhotoView && (
                <button
                  type="button"
                  className="ms-btn ms-btn-primary ms-builder-photo-btn"
                  onClick={() => setShowPhotoView(true)}
                >
                  Show Finished Musubi Photo
                </button>
              )}
            </div>
          )}

          {/* One-thumb Quick Add CTA */}
          {!isComplete && nextStep && (
            <button
              type="button"
              className="ms-btn ms-btn-primary ms-quick-add-btn"
              onClick={() => attemptPlaceStep(nextStep.id)}
            >
              Add Next Layer: {nextStep.stepNum}. {nextStep.shortLabel} →
            </button>
          )}

          <p
            className={`ms-builder-feedback ${hintActive ? 'is-hint' : ''}`}
            role="status"
            aria-live="polite"
          >
            {feedback}
          </p>
        </div>

        {/* Ingredient Tray */}
        <div className="ms-tray" role="group" aria-label="Musubi ingredients in assembly order">
          <div className="ms-tray-head">
            <p className="ms-tray-title">
              Tap or drag in Chef Chico’s exact bottom-to-top order:
            </p>
            {nextStep && (
              <p className="ms-tray-current-desc">
                <strong>Next ({nextStep.shortLabel}):</strong> {nextStep.detail}
              </p>
            )}
          </div>
          <div className="ms-tray-list">
            {ASSEMBLY_STEPS.map((step, index) => {
              const isPlaced = index < placedCount;
              const isNext = index === placedCount;
              return (
                <button
                  key={step.id}
                  type="button"
                  draggable={!isPlaced && !isComplete}
                  onDragStart={(e) => handleDragStart(e, step.id)}
                  onClick={() => attemptPlaceStep(step.id)}
                  disabled={isPlaced}
                  className={`ms-tray-item ${isPlaced ? 'is-done' : ''} ${isNext ? 'is-next' : ''}`}
                  aria-pressed={isPlaced}
                >
                  <span className={`ms-swatch ms-swatch-${step.id}`} aria-hidden="true" />
                  <span className="ms-tray-text">
                    <span className="ms-tray-label">{step.label}</span>
                    <span className="ms-tray-detail">{step.detail}</span>
                    <span className="ms-tray-hint">{step.trayHint}</span>
                  </span>
                  <span className="ms-tray-state" aria-hidden="true">
                    {isPlaced ? '✓' : isNext ? 'Tap' : '+'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
