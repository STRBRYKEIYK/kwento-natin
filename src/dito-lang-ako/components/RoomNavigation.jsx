export function RoomNavigation({ objects, activeObjectId, onSelectObject }) {
  return (
    <nav className="dla-room-dock" aria-label="Anong gusto mong gawin, Asawaaaa?">
      <div className="dla-room-dock-head">
        <p className="dla-room-prompt">Anong gusto mong gawin, Asawaaaa?</p>
        <p className="dla-room-subprompt">
          Pindutin ang alinmang bagay sa larawan o pumili rito — lahat ay bukas kahit kailan.
        </p>
      </div>

      <div className="dla-object-grid">
        {objects.map((obj) => {
          const isActive = activeObjectId === obj.id;
          return (
            <button
              key={obj.id}
              type="button"
              className={`dla-object-card${isActive ? ' is-active' : ''}`}
              onClick={(event) => onSelectObject(obj.id, event.currentTarget)}
              aria-pressed={isActive}
            >
              <span className="dla-object-tag">{obj.shortLabel}</span>
              <span className="dla-object-label">{obj.accessibleLabel}</span>
              <span className="dla-object-hint">{obj.hint}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
