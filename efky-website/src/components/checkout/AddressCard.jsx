import { IconCheck, IconPencil } from './icons'

// One saved address. Radio (select) on the right, "Edit" directly underneath it.
export default function AddressCard({ address, selected, onSelect, onEdit, interactive = true }) {
  const a = address
  return (
    <div
      className={`adr-card${selected ? ' is-selected' : ''}`}
      onClick={interactive ? () => onSelect(a.id) : undefined}
    >
      <div className="adr-main">
        <p className="adr-name">
          {a.name} {a.phone && <span className="adr-phone">· {a.phone}</span>}
        </p>
        <p className="adr-lines">
          {a.house}, {a.area}
          <br />
          {a.city}, {a.state} — {a.pincode}
          {a.landmark && (
            <>
              <br />
              <span className="adr-landmark">Landmark: {a.landmark}</span>
            </>
          )}
        </p>
      </div>

      {interactive && (
        <div className="adr-side">
          <button
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`Use this address: ${a.name}`}
            className={`adr-radio${selected ? ' is-selected' : ''}`}
            onClick={(e) => {
              e.stopPropagation()
              onSelect(a.id)
            }}
          >
            {selected && <IconCheck size={14} />}
          </button>
          {onEdit && (
            <button
              type="button"
              className="adr-edit"
              onClick={(e) => {
                e.stopPropagation()
                onEdit(a)
              }}
            >
              <IconPencil />
              Edit
            </button>
          )}
        </div>
      )}
    </div>
  )
}
