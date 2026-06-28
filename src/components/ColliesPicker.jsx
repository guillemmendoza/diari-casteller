import { useState } from 'react'
import { totesLesColles } from '../data/collesActives'

// Selector múltiple de colles amb cercador, a l'estil "tria els equips que
// segueixes" d'una app esportiva. value/onChange treballen amb arrays de noms.
export default function ColliesPicker({ value, onChange, placeholder = 'Cerca una colla…' }) {
  const [cerca, setCerca] = useState('')

  const llistaFiltrada = cerca.trim()
    ? totesLesColles.filter((c) => c.toLowerCase().includes(cerca.trim().toLowerCase()))
    : totesLesColles

  function toggle(colla) {
    if (value.includes(colla)) onChange(value.filter((c) => c !== colla))
    else onChange([...value, colla])
  }

  return (
    <div className="colles-picker">
      {value.length > 0 && (
        <div className="colles-row" style={{ marginBottom: '8px' }}>
          {value.map((c) => (
            <div key={c} className="colla-pill colla-pill-removable">
              {c}
              <button type="button" onClick={() => toggle(c)} aria-label={`Treure ${c}`}>
                ×
              </button>
            </div>
          ))}
        </div>
      )}
      <input
        type="text"
        className="colles-picker-cerca"
        placeholder={placeholder}
        value={cerca}
        onChange={(e) => setCerca(e.target.value)}
      />
      <div className="colles-picker-llista">
        {llistaFiltrada.map((c) => (
          <button
            key={c}
            type="button"
            className={`colles-picker-item ${value.includes(c) ? 'selected' : ''}`}
            onClick={() => toggle(c)}
          >
            <span>{c}</span>
            {value.includes(c) && <span className="check">✓</span>}
          </button>
        ))}
        {llistaFiltrada.length === 0 && <p className="empty-msg">Cap colla coincideix amb la cerca.</p>}
      </div>
    </div>
  )
}
