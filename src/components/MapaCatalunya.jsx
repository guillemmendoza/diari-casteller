import { useMemo, useState } from 'react'
import { municipisCatalunya, VIEWBOX } from '../data/municipisCatalunya'

// Els noms oficials de l'ICGC fan servir l'article en minúscula quan no va
// al començament ("el Vendrell", "la Seu d'Urgell"...). Comparem en minúscules
// perquè no calgui que les poblacions de les diades coincideixin lletra a
// lletra amb la grafia oficial.
function normalitza(nom = '') {
  return nom.trim().toLowerCase()
}

// poblacions: [{ nom, pinya, total }] — una entrada per població ja visitada
export default function MapaCatalunya({ poblacions }) {
  const [seleccionat, setSeleccionat] = useState(null) // nom oficial del municipi tocat

  const infoPerMunicipi = useMemo(() => {
    const mapa = new Map()
    for (const p of poblacions) mapa.set(normalitza(p.nom), p)
    return mapa
  }, [poblacions])

  const infoSeleccionada = seleccionat ? infoPerMunicipi.get(normalitza(seleccionat)) : null

  function tocar(nomMunicipi) {
    setSeleccionat((actual) => (actual === nomMunicipi ? null : nomMunicipi))
  }

  return (
    <>
      <svg
        viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`}
        className="catalunya-map"
        role="img"
        aria-label="Mapa de Catalunya amb els municipis on has viscut una diada. Toca un municipi per veure'n els detalls."
      >
        {municipisCatalunya.map((m) => {
          const info = infoPerMunicipi.get(normalitza(m.nom))
          const base = info ? (info.pinya ? 'pinya' : 'vist') : ''
          const esSeleccionat = seleccionat === m.nom
          return (
            <path
              key={m.nom}
              d={m.d}
              className={`municipi ${base} ${esSeleccionat ? 'seleccionat' : ''}`}
              onClick={() => tocar(m.nom)}
            />
          )
        })}
      </svg>

      <div className="mapa-info">
        {!seleccionat && (
          <p className="map-caption">
            {poblacions.length === 0
              ? 'Encara no hi ha cap municipi marcat al teu diari.'
              : `${poblacions.length} municipi${poblacions.length === 1 ? '' : 's'} al teu diari. Toca'n un per veure els detalls.`}
          </p>
        )}
        {seleccionat && infoSeleccionada && (
          <p className="map-caption selected">
            <b>{seleccionat}</b> · {infoSeleccionada.total} diad{infoSeleccionada.total === 1 ? 'a' : 'es'} al diari
            {infoSeleccionada.pinya ? ' · hi has fet pinya' : ''}
          </p>
        )}
        {seleccionat && !infoSeleccionada && (
          <p className="map-caption selected">
            <b>{seleccionat}</b> · encara no hi has marcat cap diada
          </p>
        )}
      </div>
    </>
  )
}
