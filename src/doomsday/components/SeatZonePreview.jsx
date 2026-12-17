const PREVIEW_ROWS = [
  { id: 'front', label: 'HARAP', seats: [1, 2, 3, 4, 5, 6] },
  { id: 'middle', label: 'GITNA', seats: [1, 2, 3, 4, 5, 6] },
  { id: 'back', label: 'DULO', seats: [1, 2, 3, 4, 5, 6] },
];

function isHighlightedSeat(rowId, seatNum, zone) {
  if (zone === 'front') return rowId === 'front' && (seatNum === 3 || seatNum === 4);
  if (zone === 'middle') return rowId === 'middle' && (seatNum === 3 || seatNum === 4);
  if (zone === 'aisle') return rowId === 'middle' && (seatNum === 1 || seatNum === 2);
  // 'back' and 'any' highlight our signature cozy back-row pair
  return rowId === 'back' && (seatNum === 5 || seatNum === 6);
}

export function SeatZonePreview({ seatZone = 'back', seatsText = '' }) {
  return (
    <div className="dm-seat-preview" aria-label="Preference preview ng pwesto sa sinehan">
      <div className="dm-seat-preview-head">
        <span className="dm-seat-preview-kicker">Pwesto Preview (Hindi Live SM Seat Map)</span>
        <span className="dm-seat-preview-note">
          Tingnan sa SM Cinema website ang totoong bakanteng upuan
        </span>
      </div>

      <div className="dm-screen-bar" aria-hidden="true">
        <span>SCREEN</span>
      </div>

      <div className="dm-seat-rows" role="img" aria-label={`Highlighted preferred area: ${seatZone}`}>
        {PREVIEW_ROWS.map((row) => (
          <div key={row.id} className="dm-seat-row">
            <span className="dm-seat-row-label">{row.label}</span>
            <div className="dm-seat-cells">
              {row.seats.map((num, idx) => {
                const picked = isHighlightedSeat(row.id, num, seatZone);
                const aisleGap = idx === 2 ? ' has-aisle' : '';
                return (
                  <span
                    key={num}
                    className={`dm-seat-dot${picked ? ' is-picked' : ''}${aisleGap}`}
                  >
                    {picked ? '♡' : ''}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="dm-seat-preview-foot">
        <span>Napiling upuan:</span>
        <strong>{seatsText.trim() || 'Ilagay sa itaas mula sa SM Cinema'}</strong>
      </div>
    </div>
  );
}
