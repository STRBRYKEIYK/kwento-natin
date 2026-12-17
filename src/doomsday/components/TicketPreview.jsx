import { formatIsoShort } from '../branches.js';

export function TicketPreview({
  branchName,
  area,
  format,
  cinemaScreen,
  date,
  time,
  seats,
  locked = false,
}) {
  const displayBranch = branchName || 'Pumili ng SM Cinema';
  const displayFormat = format || "Director's Club";
  const displayDate = date ? formatIsoShort(date).toUpperCase() : 'PETSA?';
  const displayTime = time || 'ORAS?';
  const displaySeats = seats?.trim() || 'UPUAN NATIN';

  return (
    <div
      className={`dm-ticket-pair${locked ? ' is-locked' : ''}`}
      aria-label="Preview ng ating Avengers: Doomsday movie tickets"
    >
      <div className="dm-ticket-card">
        <div className="dm-ticket-inner">
          <div className="dm-ticket-top">
            <span className="dm-ticket-kicker">
              {locked ? 'LOCKED IN · ADMIT TWO' : 'PREMIERE PASS · ADMIT TWO'}
            </span>
            <span className="dm-ticket-brand">SM CINEMA</span>
          </div>

          <h3 className="dm-ticket-movie">AVENGERS: DOOMSDAY</h3>

          <div className="dm-ticket-venue">
            <strong>{displayBranch}</strong>
            <span>{[displayFormat, cinemaScreen, area].filter(Boolean).join(' · ')}</span>
          </div>

          <div className="dm-ticket-meta-grid">
            <div>
              <span className="dm-ticket-label">DATE</span>
              <span className="dm-ticket-val">{displayDate}</span>
            </div>
            <div>
              <span className="dm-ticket-label">TIME</span>
              <span className="dm-ticket-val">{displayTime}</span>
            </div>
            <div>
              <span className="dm-ticket-label">SEATS</span>
              <span className="dm-ticket-val dm-ticket-seats">{displaySeats}</span>
            </div>
          </div>
        </div>

        <div className="dm-ticket-stub" aria-hidden="true">
          <span className="dm-stub-seal">♡</span>
          <span className="dm-stub-tag">STUB 01 · 02</span>
          <span className="dm-stub-couple">CHICA &amp; CHICO</span>
          <span className="dm-stub-seat">{displaySeats}</span>
          <span className="dm-stub-note">magkatabi sa tabi mo</span>
        </div>
      </div>
    </div>
  );
}
