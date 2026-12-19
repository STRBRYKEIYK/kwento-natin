export default function NakaReserveScene({
  sceneId,
  seats = ['G1', 'G2'],
  interactive = false,
  showPlates = false,
  onSelectSeat,
}) {
  const isFinale = sceneId === 'letter';

  const renderSeatAnatomy = (seatId, position) => (
    <>
      <span className="nr-seat-halo" aria-hidden="true" />
      <span className="nr-seat-shell" aria-hidden="true">
        <span className="nr-seat-headrest">
          <span className="nr-seat-headrest-seam" />
          <span className="nr-seat-rim" />
        </span>

        {showPlates ? (
          <span className="nr-seat-plate-wrap">
            <span className="nr-seat-plate">{seatId}</span>
          </span>
        ) : null}

        <span className="nr-seat-back">
          <span className="nr-seat-bolster nr-seat-bolster--left" />
          <span className="nr-seat-bolster nr-seat-bolster--right" />
          <span className="nr-seat-lumbar" />
        </span>

        <span className="nr-seat-cushion">
          <span className="nr-seat-cushion-top" />
          <span className="nr-seat-cushion-lip" />
        </span>

        <span className="nr-seat-base" />
      </span>
      <span
        className={`nr-seat-position-shadow nr-seat-position-shadow--${position}`}
        aria-hidden="true"
      />
    </>
  );

  return (
    <div className="nr-stage" data-scene={sceneId}>
      <div className="nr-stage-frame">
        {/* Auditorium architectural shell */}
        <div className="nr-auditorium" aria-hidden="true">
          <div className="nr-ceiling-arch" />
          <div className="nr-wall nr-wall--left">
            <span className="nr-wall-rib" />
            <span className="nr-wall-rib" />
            <span className="nr-wall-rib" />
            <span className="nr-sconce nr-sconce--left" />
          </div>
          <div className="nr-wall nr-wall--right">
            <span className="nr-wall-rib" />
            <span className="nr-wall-rib" />
            <span className="nr-wall-rib" />
            <span className="nr-sconce nr-sconce--right" />
          </div>

          {/* Projection screen & volumetric projector beam */}
          <div className="nr-screen-zone">
            <div className="nr-screen-frame">
              <div className="nr-stage-screen">
                <span className="nr-screen-glow" />
                <span className="nr-screen-scan" />
              </div>
            </div>
            <div className="nr-stage-beam" />
          </div>

          {/* Distant out-of-focus rows for depth */}
          <div className="nr-bg-rows">
            <div className="nr-bg-row nr-bg-row--far">
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="nr-bg-row nr-bg-row--mid">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>

          {/* Twin overhead light pools illuminating both seats equally */}
          <div className="nr-seat-spots">
            <span className="nr-seat-spot nr-seat-spot--left" />
            <span className="nr-seat-spot nr-seat-spot--right" />
          </div>

          {/* Floor carpet riser & warm brass aisle-step strip */}
          <div className="nr-stage-floor">
            <span className="nr-floor-wash" />
            <span className="nr-aisle-strip" />
          </div>
        </div>

        {/* Paired adjacent empty cinema seats */}
        <div
          className={`nr-seat-pair${interactive ? ' is-interactive' : ''}${isFinale ? ' is-finale' : ''}`}
          role={interactive ? 'group' : undefined}
          aria-label={interactive ? 'Dalawang magkatabing upuan sa sinehan' : undefined}
        >
          <span className="nr-armrest nr-armrest--outer" aria-hidden="true">
            <span className="nr-armrest-cap" />
            <span className="nr-cupholder" />
            <span className="nr-armrest-stem" />
          </span>

          {seats.slice(0, 2).map((seatId, index) => {
            const position = index === 0 ? 'left' : 'right';
            const seatNode = interactive ? (
              <button
                key={seatId}
                type="button"
                className={`nr-seat nr-seat--${position} nr-seat--interactive`}
                onClick={() => onSelectSeat?.(seatId)}
                aria-label={`${seatId} — Basahin ang sulat`}
              >
                {renderSeatAnatomy(seatId, position)}
                <span className="nr-seat-cta-label" aria-hidden="true">
                  Buksan ang sulat
                </span>
              </button>
            ) : (
              <div
                key={seatId}
                className={`nr-seat nr-seat--${position}${isFinale ? ' nr-seat--finale' : ''}`}
                aria-label={showPlates ? `Upuang ${seatId}` : undefined}
              >
                {renderSeatAnatomy(seatId, position)}
              </div>
            );

            if (index === 0) {
              return (
                <span key="pair-left-unit" className="nr-seat-pair-unit">
                  {seatNode}
                  <span className="nr-armrest nr-armrest--center" aria-hidden="true">
                    <span className="nr-armrest-cap" />
                    <span className="nr-cupholder nr-cupholder--center" />
                    <span className="nr-armrest-stem" />
                  </span>
                </span>
              );
            }

            return (
              <span key="pair-right-unit" className="nr-seat-pair-unit">
                {seatNode}
              </span>
            );
          })}

          <span className="nr-armrest nr-armrest--outer" aria-hidden="true">
            <span className="nr-armrest-cap" />
            <span className="nr-cupholder" />
            <span className="nr-armrest-stem" />
          </span>
        </div>

        {/* Lower carpet vignette edge */}
        <div className="nr-stage-foreground" aria-hidden="true" />
      </div>

      {interactive ? (
        <p className="nr-stage-hint">Pindutin ang G1 o G2 para basahin ang sulat</p>
      ) : null}
    </div>
  );
}
